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

const router = express.Router();
const execFileAsync = promisify(execFile);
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

async function callModel(file) {
  const modelUrl = process.env.MODEL_API_URL || "http://localhost:5001";
  const form = new FormData();
  const bytes = await fs.promises.readFile(file.path);
  form.append(
    "file",
    new Blob([bytes], { type: file.mimetype }),
    file.originalname,
  );
  form.append("language", "fr");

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

    const prediction = await callModel(req.file);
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
  const updated = await analyses.findOneAndUpdate(
    { _id: new ObjectId(req.params.id), doctorId: req.auth.id },
    {
      $set: {
        status: "validated",
        doctorNotes: String(req.body.doctorNotes || "").trim(),
        validatedAt: new Date(),
        updatedAt: new Date(),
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
  res.status(204).end();
});

router.use((error, _req, res, _next) => {
  res.status(400).json({ message: error.message || "Fichier invalide" });
});

module.exports = router;
