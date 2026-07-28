const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const { execFile } = require("child_process");
const { promisify } = require("util");
const { ObjectId } = require("mongodb");
const auth = require("../../../middleware/auth");
const { analyses, user } = require("../../../Config/db");
const { logActivity } = require("../../../utils/activity");

const router = express.Router();
const execFileAsync = promisify(execFile);
const classificationClasses = [
  "abscess", "cyst", "ependymoma", "glioma", "meningioma",
  "neurocytoma", "no_tumor", "oligodendroglioma", "pituitary", "schwannoma",
];
const uploadDirectory = path.resolve(__dirname, "../../../uploads");
fs.mkdirSync(uploadDirectory, { recursive: true });

const allowedMimeTypes = new Set(["image/jpeg", "image/png"]);
const storage = multer.diskStorage({
  destination: uploadDirectory,
  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase() || ".img";
    callback(null, `${Date.now()}-${crypto.randomUUID()}${extension}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    callback(
      allowedMimeTypes.has(file.mimetype)
        ? null
        : new Error("Seules les images PNG et JPEG sont acceptées"),
      allowedMimeTypes.has(file.mimetype),
    );
  },
});

const advice = {
  glioma: [
    "Tumeur détectée",
    "Consulter un neurochirurgien",
    "Planifier le traitement",
  ],
  meningioma: [
    "Tumeur potentiellement bénigne",
    "Consulter en neurologie",
    "Surveiller l'évolution",
  ],
  notumor: [
    "Aucune tumeur détectée",
    "Interprétation médicale requise",
    "Poursuivre le suivi habituel",
  ],
  pituitary: [
    "Anomalie hypophysaire détectée",
    "Consulter un endocrinologue",
    "Réaliser un bilan hormonal",
  ],
};

async function callModel(file, userRole) {
  const modelUrl = process.env.MODEL_API_URL || "http://localhost:5001";
  const form = new FormData();
  const bytes = await fs.promises.readFile(file.path);
  form.append(
    "file",
    new Blob([bytes], { type: file.mimetype }),
    file.originalname,
  );
  form.append("language", "fr");
  form.append("user_role", userRole);

  const response = await fetch(`${modelUrl}/predict`, {
    method: "POST",
    body: form,
    signal: AbortSignal.timeout(120000),
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || "Le service IA n'est pas disponible");
  }
  return result;
}

function canRead(analysis, req) {
  if (req.auth.role === "medecin") {
    return analysis.doctorId === req.auth.id;
  }
  const references = [req.auth.id, req.user.cin, req.user.email].filter(
    Boolean,
  );
  return references.includes(analysis.patientId);
}

function auditEvent(action, req, details = {}) {
  return {
    action,
    actorId: req.auth.id,
    actorRole: req.auth.role,
    actorName: `${req.user?.prenom || ""} ${req.user?.nom || ""}`.trim(),
    details,
    createdAt: new Date(),
  };
}

function publicAnalysisProjection() {
  return { imagePath: 0, annotatedImagePath: 0 };
}

function csvCell(value) {
  const text = value === undefined || value === null ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

async function readAnalysisForUser(id, req, projection = publicAnalysisProjection()) {
  if (!ObjectId.isValid(id)) return null;
  const analysis = await analyses.findOne({ _id: new ObjectId(id) }, { projection });
  if (!analysis || !canRead(analysis, req)) return null;
  return analysis;
}

router.get("/health", async (_req, res) => {
  let model = "unavailable";
  try {
    const response = await fetch(
      `${process.env.MODEL_API_URL || "http://localhost:5001"}/health`,
      { signal: AbortSignal.timeout(3000) },
    );
    if (response.ok) model = "ok";
  } catch (_error) {}
  res.json({ status: "ok", model });
});

router.post("/", auth, upload.single("file"), async (req, res) => {
  let annotatedImagePath = null;
  if (req.auth.role !== "medecin") {
    if (req.file) await fs.promises.unlink(req.file.path).catch(() => {});
    return res.status(403).json({ message: "Accès réservé aux médecins" });
  }
  if (!req.file) {
    return res.status(400).json({ message: "Aucune image IRM fournie" });
  }
  if (!req.body.patientId?.trim()) {
    await fs.promises.unlink(req.file.path).catch(() => {});
    return res
      .status(400)
      .json({ message: "L'identifiant patient est requis" });
  }

  try {
    if (!ObjectId.isValid(req.body.patientId)) {
      await fs.promises.unlink(req.file.path).catch(() => {});
      return res.status(400).json({ message: "Patient invalide" });
    }
    const patient = await user.findOne(
      { _id: new ObjectId(req.body.patientId) },
      { projection: { password: 0 } },
    );
    if (!patient) {
      await fs.promises.unlink(req.file.path).catch(() => {});
      return res.status(404).json({ message: "Patient introuvable" });
    }

    const prediction = await callModel(req.file, req.auth.role);
    if (prediction.annotated_image?.data) {
      annotatedImagePath = path.join(
        uploadDirectory,
        `${path.parse(req.file.filename).name}-neuroscan.jpg`,
      );
      await fs.promises.writeFile(
        annotatedImagePath,
        Buffer.from(prediction.annotated_image.data, "base64"),
      );
    }
    const now = new Date();
    const document = {
      patientId: patient._id.toString(),
      patientName: `${patient.prenom || ""} ${patient.nom || ""}`.trim(),
      patientAge: Number(req.body.patientAge) || Number(patient.age) || null,
      doctorId: req.auth.id,
      doctorName: `${req.user.prenom || ""} ${req.user.nom || ""}`.trim(),
      originalFileName: req.file.originalname,
      imagePath: req.file.path,
      imageMimeType: req.file.mimetype,
      annotatedImagePath,
      annotatedImageMimeType: annotatedImagePath ? "image/jpeg" : null,
      hasAnnotatedImage: Boolean(annotatedImagePath),
      className: prediction.class_name,
      confidence: prediction.confidence,
      allPredictions: prediction.all_predictions,
      binaryDetection: prediction.binary_detection,
      measurement: prediction.measurement,
      models: prediction.models,
      advice: prediction.advice || advice[prediction.class_name] || [],
      status: "analysed",
      doctorNotes: "",
      doctorReview: {
        finalClassName: prediction.class_name,
        finalConfidence: prediction.confidence,
        decision: "pending",
        reviewedAt: null,
        reviewedBy: null,
      },
      auditTrail: [
        {
          action: "ANALYSIS_CREATED",
          actorId: req.auth.id,
          actorRole: req.auth.role,
          actorName: `${req.user?.prenom || ""} ${req.user?.nom || ""}`.trim(),
          details: {
            className: prediction.class_name,
            confidence: prediction.confidence,
            patientName: `${patient.prenom || ""} ${patient.nom || ""}`.trim(),
          },
          createdAt: now,
        },
      ],
      validatedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    const inserted = await analyses.insertOne(document);
    res
      .status(201)
      .json({
        analysis: {
          ...document,
          _id: inserted.insertedId,
          imagePath: undefined,
          annotatedImagePath: undefined,
        },
      });
  } catch (error) {
    await fs.promises.unlink(req.file.path).catch(() => {});
    if (annotatedImagePath) {
      await fs.promises.unlink(annotatedImagePath).catch(() => {});
    }
    res.status(502).json({ message: error.message });
  }
});

router.get("/", auth, async (req, res) => {
  const query =
    req.auth.role === "medecin"
      ? { doctorId: req.auth.id }
      : {
          patientId: {
            $in: [req.auth.id, req.user.cin, req.user.email].filter(Boolean),
          },
        };
  const items = await analyses
    .find(query, { projection: { imagePath: 0, annotatedImagePath: 0 } })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();
  if (req.auth.role === "patient") {
    for (const item of items) {
      if (item.status !== "validated") delete item.doctorNotes;
    }
  }
  res.json({ analyses: items });
});

router.get("/stats", auth, async (req, res) => {
  if (req.auth.role !== "medecin") {
    return res.status(403).json({ message: "Accès réservé aux médecins" });
  }
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfWeek = new Date(startOfToday);
  startOfWeek.setDate(startOfWeek.getDate() - 6);
  const baseQuery = { doctorId: req.auth.id };
  const items = await analyses
    .find(baseQuery, {
      projection: {
        imagePath: 0,
        annotatedImagePath: 0,
        auditTrail: 0,
      },
    })
    .sort({ createdAt: -1 })
    .toArray();
  const distribution = Object.fromEntries(
    classificationClasses.map((className) => [className, 0]),
  );
  const status = {
    analysed: 0,
    reviewed: 0,
    validated: 0,
    rejected: 0,
    archived: 0,
  };
  const weekly = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(startOfWeek);
    date.setDate(startOfWeek.getDate() + index);
    return {
      date: date.toISOString().slice(0, 10),
      label: date.toLocaleDateString("fr-FR", { weekday: "short" }),
      count: 0,
    };
  });
  const uniquePatients = new Set();
  let confidenceTotal = 0;
  let highPriority = 0;
  for (const item of items) {
    if (distribution[item.className] !== undefined) distribution[item.className] += 1;
    if (status[item.status] !== undefined) status[item.status] += 1;
    if (item.patientId) uniquePatients.add(item.patientId);
    confidenceTotal += Number(item.confidence) || 0;
    if (item.className !== "notumor" && Number(item.confidence) >= 85) highPriority += 1;
    const created = new Date(item.createdAt);
    const key = created.toISOString().slice(0, 10);
    const day = weekly.find((entry) => entry.date === key);
    if (day) day.count += 1;
  }
  res.json({
    stats: {
      total: items.length,
      today: items.filter((item) => new Date(item.createdAt) >= startOfToday).length,
      week: items.filter((item) => new Date(item.createdAt) >= startOfWeek).length,
      anomalies: items.filter((item) => !["notumor", "no_tumor"].includes(item.className)).length,
      validated: items.filter((item) => item.status === "validated").length,
      patients: uniquePatients.size,
      averageConfidence: items.length ? confidenceTotal / items.length : 0,
      highPriority,
      distribution,
      status,
      weekly,
      recent: items.slice(0, 8),
    },
  });
});

router.get("/export.csv", auth, async (req, res) => {
  const query =
    req.auth.role === "medecin"
      ? { doctorId: req.auth.id }
      : {
          patientId: {
            $in: [req.auth.id, req.user.cin, req.user.email].filter(Boolean),
          },
        };
  if (req.query.status) query.status = req.query.status;
  if (req.query.className) query.className = req.query.className;
  const search = String(req.query.search || "").trim().toLowerCase();
  let items = await analyses
    .find(query, { projection: publicAnalysisProjection() })
    .sort({ createdAt: -1 })
    .toArray();
  if (search) {
    items = items.filter((item) =>
      `${item.patientName || ""} ${item.patientId || ""} ${item.className || ""} ${item._id}`
        .toLowerCase()
        .includes(search),
    );
  }
  const rows = [
    ["ID", "Patient", "Date", "Classe IA", "Confiance IA", "Diagnostic final", "Confiance finale", "Statut", "Médecin"],
    ...items.map((item) => [
      item._id,
      item.patientName || item.patientId,
      item.createdAt ? new Date(item.createdAt).toLocaleString("fr-FR") : "",
      item.className,
      item.confidence,
      item.doctorReview?.finalClassName || item.className,
      item.doctorReview?.finalConfidence || item.confidence,
      item.status,
      item.doctorName,
    ]),
  ];
  await logActivity(req, "EXPORT_CSV", { count: items.length });
  res
    .setHeader("Content-Type", "text/csv; charset=utf-8")
    .setHeader("Content-Disposition", "attachment; filename=neuroscan-analyses.csv")
    .send(`\uFEFF${rows.map((row) => row.map(csvCell).join(";")).join("\n")}`);
});

router.get("/dashboard/report", auth, async (req, res) => {
  if (req.auth.role !== "medecin") {
    return res.status(403).json({ message: "Accès réservé aux médecins" });
  }
  const tempDirectory = path.resolve(__dirname, "../../../tmp/pdfs");
  await fs.promises.mkdir(tempDirectory, { recursive: true });
  const token = crypto.randomUUID();
  const payloadPath = path.join(tempDirectory, `${token}-dashboard.json`);
  const reportPath = path.join(tempDirectory, `${token}-dashboard.pdf`);
  const pythonPath = path.resolve(__dirname, "../../../.venv/Scripts/python.exe");
  const generatorPath = path.resolve(__dirname, "../../../model-service/generate_dashboard_report.py");
  const items = await analyses
    .find({ doctorId: req.auth.id }, { projection: publicAnalysisProjection() })
    .sort({ createdAt: -1 })
    .toArray();
  const distribution = Object.fromEntries(
    classificationClasses.map((className) => [className, 0]),
  );
  for (const item of items) {
    if (distribution[item.className] !== undefined) distribution[item.className] += 1;
  }
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const payload = {
    doctorName: `${req.user.prenom || ""} ${req.user.nom || ""}`.trim(),
    createdAt: new Date().toLocaleString("fr-FR"),
    total: items.length,
    today: items.filter((item) => new Date(item.createdAt) >= start).length,
    anomalies: items.filter((item) => !["notumor", "no_tumor"].includes(item.className)).length,
    validated: items.filter((item) => item.status === "validated").length,
    patients: new Set(items.map((item) => item.patientId)).size,
    averageConfidence: items.length ? items.reduce((sum, item) => sum + Number(item.confidence || 0), 0) / items.length : 0,
    distribution,
    recent: items.slice(0, 12),
  };
  try {
    await fs.promises.writeFile(payloadPath, JSON.stringify(payload), "utf8");
    await execFileAsync(pythonPath, [generatorPath, payloadPath, reportPath], { timeout: 60000 });
    await logActivity(req, "EXPORT_DASHBOARD_PDF", { total: items.length });
    res.download(reportPath, "neuroscan-dashboard.pdf", async () => {
      await Promise.all([
        fs.promises.unlink(payloadPath).catch(() => {}),
        fs.promises.unlink(reportPath).catch(() => {}),
      ]);
    });
  } catch (_error) {
    await Promise.all([
      fs.promises.unlink(payloadPath).catch(() => {}),
      fs.promises.unlink(reportPath).catch(() => {}),
    ]);
    res.status(500).json({ message: "Impossible de générer le rapport dashboard" });
  }
});

router.get("/patients/:patientId/timeline", auth, async (req, res) => {
  const patientId = req.params.patientId;
  if (req.auth.role === "patient" && patientId !== req.auth.id) {
    return res.status(403).json({ message: "Accès refusé" });
  }
  const query =
    req.auth.role === "medecin"
      ? { doctorId: req.auth.id, patientId }
      : {
          patientId: {
            $in: [req.auth.id, req.user.cin, req.user.email].filter(Boolean),
          },
        };
  const patient = ObjectId.isValid(patientId)
    ? await user.findOne({ _id: new ObjectId(patientId) }, { projection: { password: 0 } })
    : null;
  const items = await analyses
    .find(query, { projection: publicAnalysisProjection() })
    .sort({ createdAt: -1 })
    .toArray();
  if (req.auth.role === "patient") {
    for (const item of items) {
      if (item.status !== "validated") delete item.doctorNotes;
    }
  }
  const timeline = items.flatMap((item) => {
    const events = [
      {
        type: "analysis",
        title: "Analyse IA réalisée",
        analysisId: item._id,
        className: item.className,
        confidence: item.confidence,
        createdAt: item.createdAt,
      },
    ];
    if (item.doctorReview?.reviewedAt) {
      events.push({
        type: "review",
        title: "Diagnostic relu par le praticien",
        analysisId: item._id,
        className: item.doctorReview.finalClassName,
        confidence: item.doctorReview.finalConfidence,
        createdAt: item.doctorReview.reviewedAt,
      });
    }
    if (item.validatedAt) {
      events.push({
        type: "validation",
        title: "Rapport validé",
        analysisId: item._id,
        className: item.doctorReview?.finalClassName || item.className,
        createdAt: item.validatedAt,
      });
    }
    return events;
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ patient, analyses: items, timeline });
});

router.get("/:id", auth, async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Identifiant d'analyse invalide" });
  }
  const analysis = await analyses.findOne(
    { _id: new ObjectId(req.params.id) },
    { projection: { imagePath: 0, annotatedImagePath: 0 } },
  );
  if (!analysis)
    return res.status(404).json({ message: "Analyse introuvable" });
  if (!canRead(analysis, req))
    return res.status(403).json({ message: "Accès refusé" });
  if (req.auth.role === "patient" && analysis.status !== "validated") {
    delete analysis.doctorNotes;
  }
  await logActivity(req, "CHECK_RESULT", { analysisId: req.params.id });
  res.json({ analysis });
});

router.get("/:id/image", auth, async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Identifiant d'analyse invalide" });
  }
  const analysis = await analyses.findOne({ _id: new ObjectId(req.params.id) });
  if (!analysis)
    return res.status(404).json({ message: "Analyse introuvable" });
  if (!canRead(analysis, req))
    return res.status(403).json({ message: "Accès refusé" });
  if (!fs.existsSync(analysis.imagePath)) {
    return res.status(404).json({ message: "Image source introuvable" });
  }
  res.type(analysis.imageMimeType).sendFile(analysis.imagePath);
});

router.get("/:id/neuroscan-image", auth, async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Identifiant d'analyse invalide" });
  }
  const analysis = await analyses.findOne({ _id: new ObjectId(req.params.id) });
  if (!analysis) {
    return res.status(404).json({ message: "Analyse introuvable" });
  }
  if (!canRead(analysis, req)) {
    return res.status(403).json({ message: "Accès refusé" });
  }
  if (!analysis.annotatedImagePath || !fs.existsSync(analysis.annotatedImagePath)) {
    return res.status(404).json({
      message: "Visualisation NeuroScan indisponible pour cette analyse",
    });
  }
  res
    .type(analysis.annotatedImageMimeType || "image/jpeg")
    .sendFile(analysis.annotatedImagePath);
});

router.get("/:id/report", auth, async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Identifiant d'analyse invalide" });
  }
  const analysis = await analyses.findOne({ _id: new ObjectId(req.params.id) });
  if (!analysis) {
    return res.status(404).json({ message: "Analyse introuvable" });
  }
  if (!canRead(analysis, req)) {
    return res.status(403).json({ message: "Accès refusé" });
  }

  const tempDirectory = path.resolve(__dirname, "../../../tmp/pdfs");
  await fs.promises.mkdir(tempDirectory, { recursive: true });
  const token = crypto.randomUUID();
  const payloadPath = path.join(tempDirectory, `${token}.json`);
  const reportPath = path.join(tempDirectory, `${token}.pdf`);
  const pythonPath = path.resolve(__dirname, "../../../.venv/Scripts/python.exe");
  const generatorPath = path.resolve(
    __dirname,
    "../../../model-service/generate_report.py",
  );

  const visibleNotes =
    req.auth.role === "medecin" || analysis.status === "validated"
      ? analysis.doctorNotes
      : "";
  const reportPayload = {
    id: analysis._id.toString(),
    patientName: analysis.patientName,
    patientAge: analysis.patientAge,
    doctorName: analysis.doctorName,
    createdAt: new Date(analysis.createdAt).toLocaleString("fr-FR"),
    validatedAt: analysis.validatedAt
      ? new Date(analysis.validatedAt).toLocaleString("fr-FR")
      : "",
    status: analysis.status,
    className: analysis.className,
    confidence: analysis.confidence,
    binaryDetection: analysis.binaryDetection,
    measurement: analysis.measurement,
    advice: analysis.advice,
    doctorNotes: visibleNotes,
    imagePath: analysis.imagePath,
    annotatedImagePath: analysis.annotatedImagePath,
  };

  try {
    await fs.promises.writeFile(payloadPath, JSON.stringify(reportPayload), "utf8");
    await execFileAsync(pythonPath, [generatorPath, payloadPath, reportPath], {
      timeout: 60000,
    });
    await logActivity(req, "EXPORT_PDF", { analysisId: req.params.id });
    const safePatientName = (analysis.patientName || "patient")
      .replace(/[^\p{L}\p{N}-]+/gu, "-")
      .replace(/^-|-$/g, "");
    res.download(
      reportPath,
      `neuroscan-${safePatientName || "patient"}-${analysis._id}.pdf`,
      async () => {
        await Promise.all([
          fs.promises.unlink(payloadPath).catch(() => {}),
          fs.promises.unlink(reportPath).catch(() => {}),
        ]);
      },
    );
  } catch (error) {
    await Promise.all([
      fs.promises.unlink(payloadPath).catch(() => {}),
      fs.promises.unlink(reportPath).catch(() => {}),
    ]);
    res.status(500).json({ message: "Impossible de générer le rapport PDF" });
  }
});

router.patch("/:id/validate", auth, async (req, res) => {
  if (req.auth.role !== "medecin") {
    return res.status(403).json({ message: "Accès réservé aux médecins" });
  }
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Identifiant d'analyse invalide" });
  }
  await logActivity(req, "REPORT_VALIDATED", { analysisId: req.params.id });
  const updated = await analyses.findOneAndUpdate(
    { _id: new ObjectId(req.params.id), doctorId: req.auth.id },
    {
      $set: {
        status: "validated",
        doctorNotes: String(req.body.doctorNotes || "").trim(),
        validatedAt: new Date(),
        updatedAt: new Date(),
      },
      $push: {
        auditTrail: auditEvent("REPORT_VALIDATED", req),
      },
    },
    {
      returnDocument: "after",
      projection: { imagePath: 0, annotatedImagePath: 0 },
    },
  );
  if (!updated) return res.status(404).json({ message: "Analyse introuvable" });
  res.json({ analysis: updated });
});

router.patch("/:id/review", auth, async (req, res) => {
  if (req.auth.role !== "medecin") {
    return res.status(403).json({ message: "Accès réservé aux médecins" });
  }
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Identifiant d'analyse invalide" });
  }
  await logActivity(req, "DIAGNOSIS_REVIEWED", { analysisId: req.params.id });
  const allowedClasses = new Set([...classificationClasses, "notumor"]);
  const finalClassName = String(req.body.finalClassName || "").trim();
  if (!allowedClasses.has(finalClassName)) {
    return res.status(400).json({ message: "Classe médicale invalide" });
  }
  const finalConfidence = Math.max(
    0,
    Math.min(100, Number(req.body.finalConfidence) || 0),
  );
  const decision = String(req.body.decision || "confirmed").trim();
  const now = new Date();
  const review = {
    finalClassName,
    finalConfidence,
    decision,
    reviewedAt: now,
    reviewedBy: req.auth.id,
    reviewerName: `${req.user?.prenom || ""} ${req.user?.nom || ""}`.trim(),
  };
  const updated = await analyses.findOneAndUpdate(
    { _id: new ObjectId(req.params.id), doctorId: req.auth.id },
    {
      $set: {
        status: "reviewed",
        doctorReview: review,
        updatedAt: now,
      },
      $push: {
        auditTrail: auditEvent("DIAGNOSIS_REVIEWED", req, {
          finalClassName,
          finalConfidence,
          decision,
        }),
      },
    },
    {
      returnDocument: "after",
      projection: publicAnalysisProjection(),
    },
  );
  if (!updated) return res.status(404).json({ message: "Analyse introuvable" });
  res.json({ analysis: updated });
});

router.delete("/:id", auth, async (req, res) => {
  if (req.auth.role !== "medecin" || !ObjectId.isValid(req.params.id)) {
    return res.status(403).json({ message: "Suppression non autorisée" });
  }
  const analysis = await analyses.findOne({
    _id: new ObjectId(req.params.id),
    doctorId: req.auth.id,
  });
  if (!analysis)
    return res.status(404).json({ message: "Analyse introuvable" });
  await analyses.deleteOne({ _id: analysis._id });
  await fs.promises.unlink(analysis.imagePath).catch(() => {});
  if (analysis.annotatedImagePath) {
    await fs.promises.unlink(analysis.annotatedImagePath).catch(() => {});
  }
  await logActivity(req, "ANALYSIS_DELETED", { analysisId: req.params.id });
  res.status(204).end();
});

router.use((error, _req, res, _next) => {
  res.status(400).json({ message: error.message || "Fichier invalide" });
});

module.exports = router;
