import json
import sys
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle


LABELS = {
    "glioma": "Gliome",
    "meningioma": "Meningiome",
    "pituitary": "Tumeur hypophysaire",
    "notumor": "Aucune tumeur",
}


def safe(value, default=""):
    return default if value is None else str(value)


def create_report(payload, output_path):
    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle(name="TitleMain", parent=styles["Title"], fontSize=22, textColor=colors.HexColor("#0F172A"), spaceAfter=10))
    styles.add(ParagraphStyle(name="Section", parent=styles["Heading2"], fontSize=14, textColor=colors.HexColor("#1E40AF"), spaceBefore=12, spaceAfter=8))
    styles.add(ParagraphStyle(name="Muted", parent=styles["BodyText"], fontSize=9, textColor=colors.HexColor("#64748B")))

    doc = SimpleDocTemplate(str(output_path), pagesize=A4, rightMargin=18 * mm, leftMargin=18 * mm, topMargin=18 * mm, bottomMargin=18 * mm)
    story = [
        Paragraph("Rapport Dashboard NeuroScan AI", styles["TitleMain"]),
        Paragraph(f"Medecin: {safe(payload.get('doctorName'), 'Non renseigne')}", styles["BodyText"]),
        Paragraph(f"Genere le: {safe(payload.get('createdAt'))}", styles["Muted"]),
        Spacer(1, 10),
    ]

    kpis = [
        ["Total analyses", safe(payload.get("total", 0)), "Analyses aujourd'hui", safe(payload.get("today", 0))],
        ["Anomalies detectees", safe(payload.get("anomalies", 0)), "Rapports valides", safe(payload.get("validated", 0))],
        ["Patients suivis", safe(payload.get("patients", 0)), "Confiance moyenne IA", f"{float(payload.get('averageConfidence') or 0):.2f}%"],
    ]
    table = Table(kpis, colWidths=[45 * mm, 38 * mm, 45 * mm, 38 * mm])
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F8FAFC")),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
        ("FONTNAME", (0, 0), (-1, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
    ]))
    story.extend([Paragraph("Indicateurs principaux", styles["Section"]), table])

    distribution = payload.get("distribution") or {}
    distribution_rows = [["Diagnostic", "Nombre"]] + [[LABELS.get(key, key), value] for key, value in distribution.items()]
    dist_table = Table(distribution_rows, colWidths=[110 * mm, 55 * mm])
    dist_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#DBEAFE")),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
    ]))
    story.extend([Paragraph("Repartition des diagnostics", styles["Section"]), dist_table])

    recent = payload.get("recent") or []
    recent_rows = [["Patient", "Date", "Classe", "Confiance", "Statut"]]
    for item in recent:
        recent_rows.append([
            safe(item.get("patientName") or item.get("patientId")),
            safe(item.get("createdAt", ""))[:10],
            LABELS.get(item.get("className"), safe(item.get("className"))),
            f"{float(item.get('confidence') or 0):.2f}%",
            safe(item.get("status")),
        ])
    recent_table = Table(recent_rows, colWidths=[45 * mm, 30 * mm, 35 * mm, 28 * mm, 28 * mm])
    recent_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#DCFCE7")),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    story.extend([Paragraph("Analyses recentes", styles["Section"]), recent_table])
    doc.build(story)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("Usage: generate_dashboard_report.py payload.json output.pdf")
    payload_path = Path(sys.argv[1])
    output_path = Path(sys.argv[2])
    create_report(json.loads(payload_path.read_text(encoding="utf-8-sig")), output_path)
