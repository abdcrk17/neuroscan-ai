import json
import sys
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    Image,
    KeepTogether,
    ListFlowable,
    ListItem,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

CLASS_LABELS = {
    "glioma": "Gliome",
    "meningioma": "Meningiome",
    "notumor": "Aucune tumeur detectee",
    "pituitary": "Tumeur hypophysaire",
}


def safe(value, fallback="-"):
    text = str(value or "").strip()
    return text if text else fallback


def footer(canvas, document):
    canvas.saveState()
    canvas.setStrokeColor(colors.HexColor("#D9E2EC"))
    canvas.line(18 * mm, 14 * mm, 192 * mm, 14 * mm)
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(colors.HexColor("#64748B"))
    canvas.drawString(18 * mm, 9 * mm, "NeuroScan AI - Rapport d'aide a la decision clinique")
    canvas.drawRightString(192 * mm, 9 * mm, f"Page {document.page}")
    canvas.restoreState()


def create_report(payload, output_path):
    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle(
        name="TitleCenter",
        parent=styles["Title"],
        alignment=TA_CENTER,
        textColor=colors.HexColor("#0F172A"),
        fontSize=22,
        leading=27,
        spaceAfter=6,
    ))
    styles.add(ParagraphStyle(
        name="SubtitleCenter",
        parent=styles["Normal"],
        alignment=TA_CENTER,
        textColor=colors.HexColor("#64748B"),
        fontSize=9,
        leading=13,
        spaceAfter=15,
    ))
    styles.add(ParagraphStyle(
        name="Section",
        parent=styles["Heading2"],
        textColor=colors.HexColor("#0F172A"),
        fontSize=13,
        leading=17,
        spaceBefore=8,
        spaceAfter=8,
    ))
    styles.add(ParagraphStyle(
        name="BodyMuted",
        parent=styles["BodyText"],
        textColor=colors.HexColor("#475569"),
        fontSize=9,
        leading=14,
    ))

    doc = SimpleDocTemplate(
        str(output_path),
        pagesize=A4,
        rightMargin=18 * mm,
        leftMargin=18 * mm,
        topMargin=17 * mm,
        bottomMargin=20 * mm,
        title="Rapport NeuroScan AI",
        author="NeuroScan AI",
    )

    anomaly = payload.get("className") != "notumor"
    status_color = colors.HexColor("#DC2626" if anomaly else "#15803D")
    status_bg = colors.HexColor("#FEF2F2" if anomaly else "#F0FDF4")
    class_label = CLASS_LABELS.get(payload.get("className"), safe(payload.get("className")))

    story = [
        Paragraph("NeuroScan AI", styles["TitleCenter"]),
        Paragraph(
            "Rapport de classification d'image IRM - usage d'aide a la decision uniquement",
            styles["SubtitleCenter"],
        ),
    ]

    metadata = [
        ["Patient", safe(payload.get("patientName"))],
        ["Age", f"{safe(payload.get('patientAge'))} ans"],
        ["Medecin", f"Dr. {safe(payload.get('doctorName'))}"],
        ["Date d'analyse", safe(payload.get("createdAt"))],
        ["Reference", safe(payload.get("id"))],
        ["Statut", "Valide par le praticien" if payload.get("status") == "validated" else "En attente de validation"],
    ]
    info_table = Table(metadata, colWidths=[38 * mm, 135 * mm], hAlign="LEFT")
    info_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#F1F5F9")),
        ("TEXTCOLOR", (0, 0), (0, -1), colors.HexColor("#334155")),
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTNAME", (1, 0), (1, -1), "Helvetica"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
    ]))
    story.extend([info_table, Spacer(1, 12)])

    result_box = Table(
        [[
            Paragraph(
                f"<b>{'Anomalie detectee' if anomaly else 'Aucune tumeur detectee'}</b><br/>"
                f"Classification: <b>{class_label}</b><br/>"
                f"Confiance du modele: <b>{float(payload.get('confidence') or 0):.2f}%</b>",
                styles["BodyText"],
            )
        ]],
        colWidths=[173 * mm],
    )
    result_box.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), status_bg),
        ("BOX", (0, 0), (-1, -1), 1, status_color),
        ("TEXTCOLOR", (0, 0), (-1, -1), status_color),
        ("LEFTPADDING", (0, 0), (-1, -1), 12),
        ("RIGHTPADDING", (0, 0), (-1, -1), 12),
        ("TOPPADDING", (0, 0), (-1, -1), 11),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 11),
    ]))
    story.extend([result_box, Spacer(1, 12)])

    binary_detection = payload.get("binaryDetection") or {}
    if binary_detection:
        binary_detected = bool(binary_detection.get("tumor_detected"))
        binary_confidence = float(binary_detection.get("confidence") or 0)
        confirmation = (
            "Tumeur detectee" if binary_detected else "Aucune tumeur detectee"
        )
        story.extend([
            Paragraph("Double verification IA", styles["Section"]),
            Paragraph(
                f"{confirmation} - confiance: <b>{binary_confidence:.2f}%</b>",
                styles["BodyText"],
            ),
            Spacer(1, 7),
        ])

    measurement = payload.get("measurement") or {}
    if measurement.get("status") == "estimated":
        story.extend([
            Paragraph("Estimation NeuroScan", styles["Section"]),
            Table(
                [
                    ["Aire estimee", f"{float(measurement.get('tumor_area_mm2') or 0):.2f} mm2"],
                    ["Ratio zone/cerveau", f"{float(measurement.get('ratio_percent') or 0):.2f}%"],
                ],
                colWidths=[55 * mm, 118 * mm],
                style=TableStyle([
                    ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#F1F5F9")),
                    ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
                    ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                    ("FONTSIZE", (0, 0), (-1, -1), 9),
                    ("TOPPADDING", (0, 0), (-1, -1), 6),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
                ]),
            ),
            Paragraph(
                "Estimation NeuroScan de la zone suspecte avec un espacement pixel "
                "suppose. Cette mesure reste indicative et ne constitue pas une "
                "segmentation medicale validee.",
                styles["BodyMuted"],
            ),
            Spacer(1, 8),
        ])

    annotated_path = Path(payload.get("annotatedImagePath") or "")
    image_path = (
        annotated_path
        if annotated_path.is_file()
        else Path(payload.get("imagePath") or "")
    )
    if image_path.is_file():
        story.append(
            Paragraph(
                "Visualisation NeuroScan"
                if annotated_path.is_file()
                else "Image source",
                styles["Section"],
            )
        )
        image = Image(str(image_path))
        image._restrictSize(165 * mm, 112 * mm)
        image.hAlign = "CENTER"
        image_table = Table([[image]], colWidths=[173 * mm])
        image_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#0F172A")),
            ("BOX", (0, 0), (-1, -1), 0.7, colors.HexColor("#94A3B8")),
            ("TOPPADDING", (0, 0), (-1, -1), 7),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
        ]))
        story.extend([image_table, PageBreak()])

    advice = payload.get("advice") or []
    story.append(Paragraph("Recommandations automatiques", styles["Section"]))
    if advice:
        story.append(ListFlowable(
            [ListItem(Paragraph(safe(item), styles["BodyText"])) for item in advice],
            bulletType="bullet",
            leftIndent=15,
        ))
    else:
        story.append(Paragraph("Aucune recommandation automatique disponible.", styles["BodyMuted"]))
    story.append(Spacer(1, 12))

    if payload.get("status") == "validated":
        conclusion = safe(
            payload.get("doctorNotes"),
            "Rapport valide sans conclusion complementaire.",
        )
        validation_date = safe(payload.get("validatedAt"))
        story.append(KeepTogether([
            Paragraph("Conclusion du praticien", styles["Section"]),
            Table(
                [[Paragraph(conclusion, styles["BodyText"])]],
                colWidths=[173 * mm],
                style=TableStyle([
                    ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F8FAFC")),
                    ("BOX", (0, 0), (-1, -1), 0.7, colors.HexColor("#CBD5E1")),
                    ("LEFTPADDING", (0, 0), (-1, -1), 10),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                    ("TOPPADDING", (0, 0), (-1, -1), 10),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
                ]),
            ),
            Spacer(1, 5),
            Paragraph(f"Validation: {validation_date}", styles["BodyMuted"]),
        ]))
    else:
        story.extend([
            Paragraph("Conclusion du praticien", styles["Section"]),
            Paragraph("Rapport en attente de validation medicale.", styles["BodyMuted"]),
        ])

    story.extend([
        Spacer(1, 15),
        Table(
            [[Paragraph(
                "<b>Avertissement:</b> ce document ne constitue pas un diagnostic medical autonome. "
                "La classification doit etre interpretee et validee par un professionnel de sante qualifie.",
                styles["BodyMuted"],
            )]],
            colWidths=[173 * mm],
            style=TableStyle([
                ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#FFF7ED")),
                ("BOX", (0, 0), (-1, -1), 0.7, colors.HexColor("#FDBA74")),
                ("LEFTPADDING", (0, 0), (-1, -1), 9),
                ("RIGHTPADDING", (0, 0), (-1, -1), 9),
                ("TOPPADDING", (0, 0), (-1, -1), 8),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
            ]),
        ),
    ])

    doc.build(story, onFirstPage=footer, onLaterPages=footer)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("Usage: generate_report.py payload.json output.pdf")
    payload_path = Path(sys.argv[1])
    output_path = Path(sys.argv[2])
    create_report(json.loads(payload_path.read_text(encoding="utf-8-sig")), output_path)
