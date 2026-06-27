from pathlib import Path

from PIL import Image, ImageDraw, ImageFont
from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "docs" / "output"
QA_DIR = ROOT / "docs" / "qa"
DOCX_PATH = OUT_DIR / "NeuroScan_AI_Technical_Documentation.docx"
DIAGRAM_PATH = QA_DIR / "architecture.png"

NAVY = "12304A"
BLUE = "176B87"
TEAL = "2A9D8F"
PALE = "EAF4F6"
LIGHT = "F4F6F9"
GRAY = "5E6B75"
DARK = "17212B"
RED = "B42318"
WHITE = "FFFFFF"


def set_cell_shading(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_margins(cell, top=90, start=120, bottom=90, end=120):
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for margin, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        element = tc_mar.find(qn(f"w:{margin}"))
        if element is None:
            element = OxmlElement(f"w:{margin}")
            tc_mar.append(element)
        element.set(qn("w:w"), str(value))
        element.set(qn("w:type"), "dxa")


def set_repeat_table_header(row):
    tr_pr = row._tr.get_or_add_trPr()
    tbl_header = OxmlElement("w:tblHeader")
    tbl_header.set(qn("w:val"), "true")
    tr_pr.append(tbl_header)


def set_font(run, size=None, bold=None, color=None, italic=None, name="Calibri"):
    run.font.name = name
    run._element.get_or_add_rPr().rFonts.set(qn("w:ascii"), name)
    run._element.get_or_add_rPr().rFonts.set(qn("w:hAnsi"), name)
    if size is not None:
        run.font.size = Pt(size)
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic
    if color:
        run.font.color.rgb = RGBColor.from_string(color)


def add_page_number(paragraph):
    paragraph.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    run = paragraph.add_run("Page ")
    set_font(run, size=9, color=GRAY)
    fld_char_1 = OxmlElement("w:fldChar")
    fld_char_1.set(qn("w:fldCharType"), "begin")
    instr_text = OxmlElement("w:instrText")
    instr_text.set(qn("xml:space"), "preserve")
    instr_text.text = "PAGE"
    fld_char_2 = OxmlElement("w:fldChar")
    fld_char_2.set(qn("w:fldCharType"), "end")
    run._r.extend([fld_char_1, instr_text, fld_char_2])


def add_title(doc, text, subtitle=None):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(90)
    p.paragraph_format.space_after = Pt(8)
    r = p.add_run(text)
    set_font(r, size=30, bold=True, color=NAVY)
    if subtitle:
        p2 = doc.add_paragraph()
        p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p2.paragraph_format.space_after = Pt(28)
        r2 = p2.add_run(subtitle)
        set_font(r2, size=15, color=BLUE)


def add_heading(doc, text, level=1):
    p = doc.add_paragraph(style=f"Heading {level}")
    p.paragraph_format.keep_with_next = True
    r = p.add_run(text)
    return p


def add_para(doc, text, bold_prefix=None):
    p = doc.add_paragraph()
    if bold_prefix and text.startswith(bold_prefix):
        r1 = p.add_run(bold_prefix)
        set_font(r1, bold=True, color=DARK)
        r2 = p.add_run(text[len(bold_prefix):])
        set_font(r2, color=DARK)
    else:
        r = p.add_run(text)
        set_font(r, color=DARK)
    return p


def add_bullets(doc, items):
    for item in items:
        p = doc.add_paragraph(style="List Bullet")
        p.paragraph_format.keep_together = True
        r = p.add_run(item)
        set_font(r, color=DARK)


def add_numbered(doc, items):
    for index, item in enumerate(items, start=1):
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Inches(0.2)
        p.paragraph_format.first_line_indent = Inches(-0.2)
        p.paragraph_format.keep_together = True
        r = p.add_run(f"{index}.  {item}")
        set_font(r, color=DARK)


def add_callout(doc, title, text, color=BLUE):
    table = doc.add_table(rows=1, cols=1)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    table.columns[0].width = Inches(6.35)
    cell = table.cell(0, 0)
    set_cell_shading(cell, PALE)
    set_cell_margins(cell, 140, 170, 140, 170)
    p = cell.paragraphs[0]
    r = p.add_run(title + "\n")
    set_font(r, bold=True, color=color, size=11)
    r2 = p.add_run(text)
    set_font(r2, color=DARK, size=10)
    doc.add_paragraph().paragraph_format.space_after = Pt(0)


def add_table(doc, headers, rows, widths=None, font_size=9):
    table = doc.add_table(rows=1, cols=len(headers))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    table.style = "Table Grid"
    header = table.rows[0]
    set_repeat_table_header(header)
    for index, text in enumerate(headers):
        cell = header.cells[index]
        set_cell_shading(cell, NAVY)
        set_cell_margins(cell)
        cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p.add_run(text)
        set_font(r, size=font_size, bold=True, color=WHITE)
    for row_index, row in enumerate(rows):
        cells = table.add_row().cells
        for index, text in enumerate(row):
            cell = cells[index]
            set_cell_margins(cell)
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            if row_index % 2:
                set_cell_shading(cell, LIGHT)
            p = cell.paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            r = p.add_run(str(text))
            set_font(r, size=font_size, color=DARK)
    if widths:
        for row in table.rows:
            for index, width in enumerate(widths):
                row.cells[index].width = Inches(width)
    doc.add_paragraph().paragraph_format.space_after = Pt(0)
    return table


def draw_architecture():
    QA_DIR.mkdir(parents=True, exist_ok=True)
    image = Image.new("RGB", (1500, 850), "white")
    draw = ImageDraw.Draw(image)
    try:
        font_title = ImageFont.truetype("arialbd.ttf", 34)
        font = ImageFont.truetype("arial.ttf", 23)
        font_bold = ImageFont.truetype("arialbd.ttf", 23)
        font_small = ImageFont.truetype("arial.ttf", 19)
    except OSError:
        font_title = font = font_bold = font_small = ImageFont.load_default()

    draw.text((750, 35), "NeuroScan AI - System Architecture", anchor="ma", fill=f"#{NAVY}", font=font_title)

    boxes = {
        "frontend": (70, 190, 360, 500, "#E8F3F8", "#176B87"),
        "express": (510, 150, 930, 540, "#EDF7F5", "#2A9D8F"),
        "model": (1080, 105, 1430, 390, "#FFF4E6", "#D97706"),
        "mongo": (1080, 500, 1430, 720, "#F4EEFA", "#7E57C2"),
    }
    for _, (x1, y1, x2, y2, fill, outline) in boxes.items():
        draw.rounded_rectangle((x1, y1, x2, y2), radius=24, fill=fill, outline=outline, width=4)

    draw.text((215, 225), "React Frontend", anchor="ma", fill=f"#{NAVY}", font=font_bold)
    for i, line in enumerate(["Pages and layouts", "Redux Toolkit store", "Axios API calls", "Cookie-based session"]):
        draw.text((105, 285 + i * 46), line, fill="#263746", font=font_small)

    draw.text((720, 185), "Express Backend :5051", anchor="ma", fill=f"#{NAVY}", font=font_bold)
    for i, line in enumerate([
        "User Service",
        "Authentication middleware",
        "Analysis Service",
        "Upload and access control",
        "PDF report generation",
    ]):
        draw.text((555, 245 + i * 48), line, fill="#263746", font=font_small)

    draw.text((1255, 145), "Python AI Service :5001", anchor="ma", fill=f"#{NAVY}", font=font_bold)
    for i, line in enumerate([
        "Model 1: four-class type",
        "Model 2: binary check",
        "NeuroScan region estimate",
        "Annotated image",
    ]):
        draw.text((1115, 205 + i * 42), line, fill="#263746", font=font_small)

    draw.text((1255, 535), "MongoDB :27017", anchor="ma", fill=f"#{NAVY}", font=font_bold)
    for i, line in enumerate(["Users", "Doctors", "Analyses"]):
        draw.text((1140, 590 + i * 42), line, fill="#263746", font=font_small)

    def arrow(x1, y1, x2, y2, label):
        draw.line((x1, y1, x2, y2), fill="#526675", width=5)
        draw.polygon([(x2, y2), (x2 - 18, y2 - 10), (x2 - 18, y2 + 10)], fill="#526675")
        draw.text(((x1 + x2) // 2, y1 - 22), label, anchor="mm", fill="#526675", font=font_small)

    arrow(360, 330, 510, 330, "HTTPS/JSON + multipart")
    arrow(930, 270, 1080, 270, "MRI image / prediction")
    arrow(930, 610, 1080, 610, "MongoDB driver")

    draw.text((750, 790), "Ports: Frontend 5173 | API 5051 | AI 5001 | Database 27017", anchor="ma", fill="#526675", font=font)
    image.save(DIAGRAM_PATH)


def configure_document(doc):
    section = doc.sections[0]
    section.top_margin = Inches(0.8)
    section.bottom_margin = Inches(0.8)
    section.left_margin = Inches(1)
    section.right_margin = Inches(1)
    section.header_distance = Inches(0.35)
    section.footer_distance = Inches(0.35)

    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    normal._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    normal.font.size = Pt(10.5)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.18

    for style_name, size, color, before, after in [
        ("Heading 1", 16, BLUE, 16, 8),
        ("Heading 2", 13, BLUE, 12, 6),
        ("Heading 3", 11.5, NAVY, 8, 4),
    ]:
        style = doc.styles[style_name]
        style.font.name = "Calibri"
        style._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
        style._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = RGBColor.from_string(color)
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)
        style.paragraph_format.keep_with_next = True

    for style_name in ["List Bullet", "List Number"]:
        style = doc.styles[style_name]
        style.font.name = "Calibri"
        style.font.size = Pt(10.5)
        style.paragraph_format.left_indent = Inches(0.38)
        style.paragraph_format.first_line_indent = Inches(-0.18)
        style.paragraph_format.space_after = Pt(4)
        style.paragraph_format.line_spacing = 1.18

    header = section.header
    hp = header.paragraphs[0]
    hp.alignment = WD_ALIGN_PARAGRAPH.LEFT
    hr = hp.add_run("NeuroScan AI  |  Technical Architecture and Backend Reference")
    set_font(hr, size=9, bold=True, color=GRAY)
    footer = section.footer
    add_page_number(footer.paragraphs[0])


def build():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    draw_architecture()
    doc = Document()
    configure_document(doc)

    add_title(
        doc,
        "NeuroScan AI",
        "Technical Architecture, Backend, Frontend and AI Integration Report",
    )
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run("System documentation for developers, reviewers and project presentation")
    set_font(r, size=11, italic=True, color=GRAY)
    doc.add_paragraph()
    cover = add_table(
        doc,
        ["Document", "Value"],
        [
            ["Project", "NeuroScan AI - Brain MRI analysis platform"],
            ["Architecture", "React + Redux, Express, MongoDB, Flask/TensorFlow"],
            ["AI design", "Four-class classification plus binary double verification"],
            ["Version date", "June 20, 2026"],
            ["Status", "Implemented and locally verified"],
        ],
        widths=[1.7, 4.65],
        font_size=10,
    )
    doc.add_paragraph()
    add_callout(
        doc,
        "Medical-use warning",
        "The application is an educational decision-support prototype. AI classifications, confidence values and NeuroScan area estimates are not autonomous medical diagnoses and require qualified clinical validation.",
        RED,
    )
    doc.add_page_break()

    add_heading(doc, "1. Executive Summary", 1)
    add_para(
        doc,
        "NeuroScan AI is a full-stack brain MRI analysis application. A doctor selects a registered patient, uploads a PNG or JPEG MRI image, and receives a combined result from two TensorFlow models. The Express backend controls authentication, authorization, file storage, MongoDB persistence, model-service communication, report validation and PDF export. The React frontend uses Redux Toolkit and Axios to call the backend and present role-specific doctor and patient experiences.",
    )
    add_bullets(doc, [
        "Doctor capabilities: register, sign in, select patients, upload MRI images, review dual-model results, enter a practitioner conclusion, validate reports, export PDFs and manage analysis history.",
        "Patient capabilities: register, sign in, view analyses associated with their account, read validated practitioner conclusions, view source/NeuroScan images and export reports.",
        "AI capabilities: classify glioma, meningioma, no tumor or pituitary tumor; independently confirm tumor/no-tumor; estimate a suspected region; generate an annotated image.",
        "Persistence: user, doctor and analysis records are stored in MongoDB; uploaded source and annotated images are stored on the backend filesystem.",
    ])

    add_heading(doc, "2. System Architecture", 1)
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.add_run().add_picture(str(DIAGRAM_PATH), width=Inches(6.45))
    caption = doc.add_paragraph("Figure 1. Runtime architecture and communication paths")
    caption.alignment = WD_ALIGN_PARAGRAPH.CENTER
    caption.runs[0].italic = True
    caption.runs[0].font.color.rgb = RGBColor.from_string(GRAY)
    add_table(doc, ["Service", "Technology", "Port", "Responsibility"], [
        ["Frontend", "React + Vite", "5173", "UI, routing, Redux state and API requests"],
        ["Backend API", "Node.js + Express", "5051", "Authentication, business rules, files, database and reports"],
        ["AI service", "Python + Flask", "5001", "Image preprocessing, both models and NeuroScan overlay"],
        ["Database", "MongoDB", "27017", "Doctors, patients and analysis metadata"],
    ], widths=[1.1, 1.5, 0.65, 3.1])

    add_heading(doc, "3. End-to-End Communication Flow", 1)
    add_heading(doc, "3.1 Login and session restoration", 2)
    add_numbered(doc, [
        "The user submits email, password and selected role from the React login page.",
        "A Redux async thunk sends the credentials to the doctor or patient login endpoint.",
        "The backend retrieves the account from the corresponding MongoDB collection and compares the password with bcrypt.",
        "On success, the backend signs a JWT containing the account ID and role, then stores it in an HTTP-only cookie.",
        "Redux stores the safe user profile locally for immediate UI rendering. On reload, GET /user/me verifies the cookie and restores the session.",
    ])
    add_heading(doc, "3.2 MRI analysis workflow", 2)
    add_numbered(doc, [
        "The doctor opens New Analysis. Redux retrieves registered patients from GET /user/patients.",
        "The doctor selects a patient and uploads a PNG or JPEG MRI image.",
        "Redux sends multipart/form-data to POST /api/analyses with file, patientId and patientAge.",
        "Express validates the doctor role, patient, MIME type and file size, then saves the source image.",
        "Express forwards the image to Flask POST /predict using an internal multipart request.",
        "Flask resizes and normalizes the image to 224 x 224 RGB and executes both TensorFlow models.",
        "When the binary model detects a tumor, NeuroScan estimates the suspected region and returns an annotated JPEG as base64.",
        "Express decodes and saves the annotated image, stores all result metadata in MongoDB and returns the analysis ID.",
        "The frontend navigates to /results/:id and requests the result, source image and NeuroScan image through protected endpoints.",
    ])
    add_heading(doc, "3.3 Validation and patient visibility", 2)
    add_para(doc, "The report begins with status analysed. A doctor can enter notes and call PATCH /api/analyses/:id/validate. The backend changes the status to validated and stores doctorNotes and validatedAt. Patients do not receive draft notes; they see the conclusion only after validation.")
    add_heading(doc, "3.4 PDF export", 2)
    add_para(doc, "The frontend requests GET /api/analyses/:id/report as a binary blob. Express authorizes access, writes a temporary JSON payload and executes generate_report.py with the project virtual environment. ReportLab creates the PDF, Express downloads it to the browser, and temporary files are removed.")

    add_heading(doc, "4. Backend Structure and Responsibilities", 1)
    add_table(doc, ["File", "Purpose"], [
        ["backend/Config/Server.js", "Creates the shared Express app; configures JSON parsing, cookies and credentialed CORS."],
        ["backend/Config/db.js", "Creates MongoDB client references for Users, medec and analyses collections."],
        ["backend/middleware/auth.js", "Verifies JWT cookies or bearer tokens, loads the account and attaches req.auth and req.user."],
        ["backend/Services/UserService/app.js", "Mounts /user and /api/analyses routers and starts Express on USER_PORT."],
        ["UserService/routes/userRoutes.js", "Declares registration, login, session, patient-list and settings routes."],
        ["UserService/controller/userController.js", "Transforms HTTP requests into model calls and HTTP responses."],
        ["UserService/model/userModel.js", "Implements MongoDB queries, bcrypt operations, JWT creation and profile settings."],
        ["AnalysisService/routes/analysisRoutes.js", "Owns uploads, model calls, analysis persistence, image access, validation, deletion and PDF export."],
        ["model-service/app.py", "Loads both AI models and exposes /health and /predict."],
        ["model-service/generate_report.py", "Creates structured clinical-support PDF reports with ReportLab."],
    ], widths=[2.25, 4.1])

    add_heading(doc, "5. User Service - Function Reference", 1)
    add_table(doc, ["Function", "What it does", "Important behavior"], [
        ["sanitizeUser", "Removes the password before returning an account.", "Adds the account role."],
        ["collectionForRole", "Selects the doctor or patient MongoDB collection.", "Centralizes role-to-collection mapping."],
        ["getPatients", "Lists patient profiles for the doctor upload form.", "Passwords and notification settings are excluded."],
        ["updateProfile", "Updates allowed role-specific profile fields.", "Checks required fields and duplicate email."],
        ["updatePassword", "Verifies current password and hashes the replacement.", "Requires a minimum of eight characters."],
        ["updatePreferences", "Stores analysis-result and system-update preferences.", "Boolean values are normalized."],
        ["patientRegister", "Creates a patient account.", "Checks duplicate email and hashes the password."],
        ["docRegister", "Creates a doctor account.", "Stores specialty and medical order number."],
        ["patientLogin", "Authenticates against Users.", "Creates a one-day JWT with role patient."],
        ["docLogin", "Authenticates against medec.", "Creates a one-day JWT with role medecin."],
        ["auth middleware", "Verifies the JWT and loads the current account.", "Returns 401 for missing, invalid or expired sessions."],
    ], widths=[1.35, 2.65, 2.35], font_size=8.7)

    add_heading(doc, "6. User API Endpoints", 1)
    add_table(doc, ["Method", "Endpoint", "Access", "Purpose"], [
        ["POST", "/user/patient-register", "Public", "Register a patient."],
        ["POST", "/user/doc-register", "Public", "Register a doctor."],
        ["POST", "/user/patient-login", "Public", "Patient authentication."],
        ["POST", "/user/doc-login", "Public", "Doctor authentication."],
        ["POST", "/user/logout", "Session", "Clear authentication cookies."],
        ["GET", "/user/me", "Authenticated", "Return the current safe profile."],
        ["GET", "/user/patients", "Doctor", "List patients for analysis selection."],
        ["PATCH", "/user/profile", "Authenticated", "Update personal and role-specific profile fields."],
        ["PATCH", "/user/password", "Authenticated", "Change password after current-password verification."],
        ["PATCH", "/user/preferences", "Authenticated", "Persist notification preferences."],
    ], widths=[0.65, 1.8, 1.15, 2.75], font_size=8.8)

    add_heading(doc, "7. Analysis Service - Function and Endpoint Reference", 1)
    add_heading(doc, "7.1 Internal functions", 2)
    add_table(doc, ["Function", "Responsibility"], [
        ["callModel(file)", "Reads the saved upload, creates FormData, calls Flask /predict and converts model errors into backend errors."],
        ["canRead(analysis, req)", "Allows the creating doctor or associated patient to access an analysis."],
        ["Multer storage/filter", "Creates unique filenames, limits uploads to 10 MB and accepts JPEG/PNG MIME types."],
    ], widths=[1.7, 4.65])
    add_heading(doc, "7.2 Analysis endpoints", 2)
    add_table(doc, ["Method", "Endpoint", "Access", "Behavior"], [
        ["GET", "/api/analyses/health", "Public", "Checks API and model-service availability."],
        ["POST", "/api/analyses", "Doctor", "Uploads image, calls AI, saves source/overlay and inserts MongoDB analysis."],
        ["GET", "/api/analyses", "Authenticated", "Lists analyses visible to the current user."],
        ["GET", "/api/analyses/:id", "Authorized", "Returns one analysis without filesystem paths."],
        ["GET", "/api/analyses/:id/image", "Authorized", "Streams the original MRI image."],
        ["GET", "/api/analyses/:id/neuroscan-image", "Authorized", "Streams the red annotated NeuroScan image."],
        ["GET", "/api/analyses/:id/report", "Authorized", "Generates and downloads a PDF report."],
        ["PATCH", "/api/analyses/:id/validate", "Doctor owner", "Saves conclusion and validation timestamp."],
        ["DELETE", "/api/analyses/:id", "Doctor owner", "Deletes MongoDB record and both image files."],
    ], widths=[0.55, 2.25, 1.0, 2.55], font_size=8.5)

    add_heading(doc, "8. AI Service and Models", 1)
    add_heading(doc, "8.1 Model 1 - four-class classification", 2)
    add_para(doc, "The primary model is reconstructed from model/config.json and model/model.weights.h5. It uses an EfficientNetB0-based Keras architecture and produces four softmax probabilities.")
    add_table(doc, ["Index", "Class", "Meaning"], [
        ["0", "glioma", "Glioma classification"],
        ["1", "meningioma", "Meningioma classification"],
        ["2", "notumor", "No tumor classification"],
        ["3", "pituitary", "Pituitary tumor classification"],
    ], widths=[0.7, 1.65, 4.0])
    add_heading(doc, "8.2 Model 2 - binary double verification", 2)
    add_para(doc, "The secondary model is loaded from model2/neuroscan_model_inference.keras. It is a seven-layer CNN with a sigmoid output. Values above 0.5 mean tumor detected; values at or below 0.5 mean no tumor. Its confidence is converted to the confidence of the selected binary class.")
    add_heading(doc, "8.3 NeuroScan region estimation", 2)
    add_para(doc, "If Model 2 detects a tumor, estimate_tumor_region applies grayscale conversion, a brain mask, Gaussian blur, intensity thresholding, morphology and largest-contour selection. It calculates pixel area, estimated square millimeters and tumor/brain ratio, then draws a red contour and enclosing circle.")
    add_callout(
        doc,
        "Important limitation",
        "The area estimate assumes pixel_spacing_mm = 0.796 because ordinary PNG/JPEG files do not contain reliable DICOM spacing metadata. It is a brightness-based heuristic, not a trained or medically validated segmentation model.",
        RED,
    )
    add_heading(doc, "8.4 AI service functions", 2)
    add_table(doc, ["Function", "Purpose"], [
        ["load_saved_model", "Rebuilds Model 1 from JSON architecture and loads weights."],
        ["estimate_tumor_region", "Calculates the suspected-region estimate and creates an annotated JPEG."],
        ["predict_image", "Preprocesses one image, executes both models and combines their outputs."],
        ["GET /health", "Reports whether classification and binary models are loaded."],
        ["POST /predict", "Accepts multipart image input and returns JSON prediction, advice, measurement and overlay."],
    ], widths=[1.85, 4.5])
    add_heading(doc, "8.5 Model disagreement", 2)
    add_para(doc, "The frontend compares Model 1's notumor decision with Model 2's tumor_detected value. If they disagree, the result page displays a prominent warning requiring careful medical review. Neither model silently overrides the other.")

    add_heading(doc, "9. MongoDB Data Model", 1)
    add_table(doc, ["Collection", "Representative fields", "Purpose"], [
        ["Users", "_id, nom, prenom, email, password, age, cin, datenaiss, notifications", "Patient accounts."],
        ["medec", "_id, nom, prenom, email, password, specialite, nbrOrdre, notifications", "Doctor accounts."],
        ["analyses", "patientId, patientName, doctorId, source paths, className, confidence, binaryDetection, measurement, status, doctorNotes, timestamps", "MRI analysis records and report workflow."],
    ], widths=[1.0, 3.45, 1.9], font_size=8.5)
    add_callout(
        doc,
        "Filesystem/database split",
        "MongoDB stores metadata and filesystem paths. The actual original and annotated image bytes are stored under backend/uploads. Deleting an analysis removes the record and both files.",
    )

    add_heading(doc, "10. Frontend Architecture", 1)
    add_heading(doc, "10.1 Application routing", 2)
    add_table(doc, ["Route", "Access", "Page"], [
        ["/", "Public", "Landing page"],
        ["/login", "Public", "Role-based login"],
        ["/register", "Public", "Doctor/patient registration"],
        ["/dashboard", "Doctor", "Doctor metrics and recent analyses"],
        ["/dashboard-client", "Patient", "Patient report list"],
        ["/upload", "Doctor", "Patient selection and MRI upload"],
        ["/results/:id", "Authenticated", "Source/NeuroScan images, dual AI result and validation"],
        ["/history", "Authenticated", "Searchable analysis history"],
        ["/settings", "Authenticated", "Profile, password and preferences"],
    ], widths=[1.4, 1.1, 3.85], font_size=8.8)
    add_heading(doc, "10.2 Layout components", 2)
    add_table(doc, ["Component", "Responsibility"], [
        ["ProtectedRoute", "Checks Redux authentication and optional role requirements before rendering a page."],
        ["Header", "Shows public navigation or authenticated workspace/logout actions."],
        ["Sidebar", "Doctor navigation and live doctor identity from Redux."],
        ["ClientSidebar", "Patient navigation and live patient identity from Redux."],
    ], widths=[1.55, 4.8])
    add_heading(doc, "10.3 Main pages", 2)
    add_table(doc, ["Page", "Backend connection"], [
        ["LoginPage", "Dispatches docLogin or patientLogin."],
        ["SignupPage", "Dispatches role-specific registration."],
        ["UploadPage", "Fetches patients and dispatches createAnalysis with FormData."],
        ["ResultsPage", "Fetches analysis; switches source/NeuroScan image; validates; exports PDF."],
        ["Dashboard", "Fetches doctor analysis list and calculates UI metrics."],
        ["ClientDashboard", "Fetches analyses associated with the patient account."],
        ["HistoryPage", "Fetches, filters, opens and optionally deletes analyses."],
        ["SettingsPage", "Updates profile, password and notification preferences."],
    ], widths=[1.55, 4.8])

    add_heading(doc, "11. Redux and API Connection", 1)
    add_para(doc, "Redux Toolkit is the frontend coordination layer. Components do not directly manage backend lifecycle state; async thunks send Axios requests and slices store loading, error, user, patient-list, analysis-list and current-analysis state.")
    add_heading(doc, "11.1 User actions", 2)
    add_table(doc, ["Thunk", "API operation"], [
        ["patientLogin", "POST /user/patient-login"],
        ["docLogin", "POST /user/doc-login"],
        ["patientRegister", "POST /user/patient-register"],
        ["docRegister", "POST /user/doc-register"],
        ["logout", "POST /user/logout"],
        ["restoreSession", "GET /user/me"],
        ["updateProfile", "PATCH /user/profile"],
        ["updatePassword", "PATCH /user/password"],
        ["updatePreferences", "PATCH /user/preferences"],
        ["fetchPatients", "GET /user/patients"],
    ], widths=[2.0, 4.35])
    add_heading(doc, "11.2 Analysis actions", 2)
    add_table(doc, ["Thunk", "API operation"], [
        ["createAnalysis", "POST /api/analyses using FormData"],
        ["fetchAnalyses", "GET /api/analyses"],
        ["fetchAnalysis", "GET /api/analyses/:id"],
        ["validateAnalysis", "PATCH /api/analyses/:id/validate"],
        ["deleteAnalysis", "DELETE /api/analyses/:id"],
    ], widths=[2.0, 4.35])
    add_heading(doc, "11.3 Credentials", 2)
    add_para(doc, "Axios calls use withCredentials: true so the browser sends the HTTP-only JWT cookie to the Express API. The frontend never needs to read the JWT itself.")

    add_heading(doc, "12. Library Reference", 1)
    add_heading(doc, "12.1 Backend Node.js libraries", 2)
    add_table(doc, ["Library", "Role"], [
        ["express", "HTTP server, routers and middleware pipeline."],
        ["mongodb", "MongoDB client, collections, queries and ObjectId."],
        ["bcryptjs", "Password hashing and comparison."],
        ["jsonwebtoken", "JWT signing and verification."],
        ["multer", "Multipart MRI upload handling, filtering and size limits."],
        ["cors", "Allows the configured frontend origin to call the API with credentials."],
        ["cookie-parser", "Reads JWT cookies from requests."],
        ["body-parser", "Parses JSON request bodies with a 2 MB limit."],
        ["dotenv", "Loads environment variables from backend/.env."],
        ["moment", "Formats account creation/update timestamps."],
        ["pm2", "Optional Node.js process manager dependency."],
    ], widths=[1.35, 5.0], font_size=8.8)
    add_heading(doc, "12.2 Python libraries", 2)
    add_table(doc, ["Library", "Role"], [
        ["TensorFlow / Keras", "Loads and executes both neural-network models."],
        ["NumPy", "Array conversion, normalization, batching and morphology kernels."],
        ["OpenCV", "Image loading, resizing, masks, contours, annotation and JPEG encoding."],
        ["Flask", "Hosts the internal AI HTTP service."],
        ["flask-cors", "CORS support for the model service."],
        ["ReportLab", "Creates downloadable PDF reports."],
        ["Pillow", "Image support used by ReportLab and development tooling."],
    ], widths=[1.55, 4.8], font_size=8.8)
    add_heading(doc, "12.3 Frontend libraries", 2)
    add_table(doc, ["Library", "Role"], [
        ["react / react-dom", "Component rendering and browser application runtime."],
        ["react-router-dom", "Public, authenticated and role-protected routes."],
        ["@reduxjs/toolkit", "Slices, store and async thunks."],
        ["react-redux", "Provider, dispatch and selector hooks."],
        ["axios", "Credentialed JSON, multipart and PDF blob requests."],
        ["framer-motion", "Page and component animations."],
        ["lucide-react", "UI icons."],
        ["react-parallax-tilt", "Visual tilt effects on landing/information cards."],
        ["vite", "Development server and production build tool."],
    ], widths=[1.75, 4.6], font_size=8.8)

    add_heading(doc, "13. Security and Access Control", 1)
    add_bullets(doc, [
        "Passwords are hashed with bcrypt and never returned by API projections.",
        "JWTs contain account ID and role, expire after one day and are stored in HTTP-only cookies.",
        "Protected endpoints call auth middleware before business logic.",
        "Doctor-only operations explicitly verify role medecin.",
        "Analysis reads require either the creating doctor or associated patient.",
        "Draft practitioner notes are removed from patient responses before validation.",
        "Uploads are restricted to JPEG/PNG and 10 MB.",
        "Raw filesystem paths are projected out of analysis API responses.",
    ])
    add_callout(
        doc,
        "Production configuration required",
        "Replace SECRET_CODE with a long random secret, enable secure cookies behind HTTPS, restrict CORS to the deployed frontend, use a production WSGI server for Flask, and do not commit .env files.",
        RED,
    )

    add_heading(doc, "14. Error Handling and Cleanup", 1)
    add_bullets(doc, [
        "Redux rejected actions store backend error messages and stop loading states.",
        "The backend returns 400 for invalid input, 401 for missing/expired sessions, 403 for role/access violations, 404 for missing resources, 500 for report errors and 502 for model-service errors.",
        "Failed analysis creation deletes the uploaded source and partially generated overlay.",
        "Analysis deletion removes source and annotated image files.",
        "PDF payloads and generated reports are temporary and removed after download or failure.",
        "Model-service temporary upload files are removed in a finally block.",
    ])

    add_heading(doc, "15. Running and Testing the Application", 1)
    add_heading(doc, "15.1 Startup", 2)
    add_table(doc, ["Terminal", "Directory", "Command"], [
        ["1 - AI", r"C:\neuroscan-ai\backend", "npm run model"],
        ["2 - API", r"C:\neuroscan-ai\backend", "npm start"],
        ["3 - Frontend", r"C:\neuroscan-ai\Frontend", "npm run dev"],
    ], widths=[1.1, 2.55, 2.7])
    add_para(doc, "MongoDB must be available on localhost:27017. Open http://localhost:5173 after all services start.")
    add_heading(doc, "15.2 Recommended functional test", 2)
    add_numbered(doc, [
        "Register one patient and one doctor.",
        "Log in as the doctor and open New Analysis.",
        "Select the patient, upload a valid MRI image and start analysis.",
        "Confirm that classification, double verification, NeuroScan estimate and both image-view buttons appear.",
        "Enter a practitioner conclusion and validate the report.",
        "Export the PDF and inspect its content.",
        "Log in as the patient and verify the validated conclusion and report access.",
        "Delete an analysis as the doctor and confirm it disappears from history.",
    ])
    add_heading(doc, "15.3 Shutdown", 2)
    add_para(doc, "Press Ctrl+C in each visible terminal. If services run in the background, stop the processes listening on ports 5001, 5051 and 5173. MongoDB may remain running.")

    add_heading(doc, "16. Known Limitations and Recommended Improvements", 1)
    add_table(doc, ["Current limitation", "Recommended improvement"], [
        ["PNG/JPEG only; no medical metadata", "Add DICOM parsing and use real PixelSpacing."],
        ["NeuroScan region is brightness-based", "Train and validate a dedicated segmentation model such as U-Net."],
        ["Images stored on local disk", "Use encrypted object storage with retention and audit policies."],
        ["Development Flask server", "Deploy with Waitress/Gunicorn equivalent and reverse proxy."],
        ["Basic JWT session lifecycle", "Add refresh/revocation strategy, CSRF protection and rate limiting."],
        ["No automated test suite", "Add unit, API integration and end-to-end tests."],
        ["No clinical validation", "Perform dataset, bias, calibration and regulatory validation before medical use."],
        ["Original model2 H5 is large", "Keep the inference-only .keras artifact and use Git LFS or artifact storage."],
    ], widths=[2.65, 3.7], font_size=8.8)

    add_heading(doc, "17. Glossary", 1)
    add_table(doc, ["Term", "Definition"], [
        ["API", "Interface through which frontend, backend and model service exchange requests."],
        ["JWT", "Signed token carrying authenticated account identity and role."],
        ["Redux thunk", "Asynchronous frontend action that calls an API and updates Redux state."],
        ["Multipart/form-data", "HTTP format used to upload the MRI image and form fields together."],
        ["Softmax", "Four-class output whose probabilities sum to one."],
        ["Sigmoid", "Binary output between zero and one."],
        ["Confidence", "Model score for the selected output; it is not clinical certainty."],
        ["Contour", "OpenCV boundary around the selected suspected region."],
        ["DICOM", "Medical imaging format that can contain calibrated spacing and acquisition metadata."],
    ], widths=[1.35, 5.0], font_size=8.8)

    add_heading(doc, "18. Conclusion", 1)
    add_para(doc, "NeuroScan AI uses a clear service boundary: React handles presentation and state, Express owns security and business logic, MongoDB stores application records, and Flask/TensorFlow performs image inference. The combined two-model design provides tumor-type classification plus independent binary verification. The NeuroScan overlay improves visual interpretation, while doctor validation controls what becomes visible to patients. This separation makes the application understandable, testable and extensible, while its current medical and deployment limitations remain explicitly documented.")

    props = doc.core_properties
    props.title = "NeuroScan AI Technical Documentation"
    props.subject = "Backend, frontend, database and AI model integration"
    props.author = "NeuroScan AI Project"
    props.keywords = "NeuroScan AI, Express, React, Redux, MongoDB, TensorFlow, Flask"
    doc.save(DOCX_PATH)
    print(DOCX_PATH)


if __name__ == "__main__":
    build()
