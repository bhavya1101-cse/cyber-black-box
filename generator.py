from io import BytesIO
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from app.models import Evidence


def generate_report_pdf(evidence: Evidence) -> BytesIO:
    """Builds a forensic investigation report PDF for one piece of evidence."""
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter)
    styles = getSampleStyleSheet()

    title_style = ParagraphStyle("TitleStyle", parent=styles["Title"], textColor=colors.HexColor("#0f5fa8"))
    heading_style = ParagraphStyle("HeadingStyle", parent=styles["Heading2"], textColor=colors.HexColor("#2a8bd8"))
    body_style = styles["BodyText"]

    elements = []

    elements.append(Paragraph("Cyber Black Box - Investigation Report", title_style))
    elements.append(Spacer(1, 12))

    elements.append(Paragraph("Incident Summary", heading_style))
    summary_data = [
        ["Filename", evidence.filename],
        ["Source", evidence.source],
        ["Status", evidence.status],
        ["Uploaded At", str(evidence.uploaded_at)],
        ["Evidence ID", evidence.id],
    ]
    elements.append(_build_table(summary_data))
    elements.append(Spacer(1, 12))

    elements.append(Paragraph("Evidence Integrity", heading_style))
    elements.append(_build_table([
        ["Hash Algorithm", evidence.hash_algorithm],
        ["SHA-256 Hash", evidence.hash_value or "Not hashed"],
    ]))
    elements.append(Spacer(1, 12))

    if evidence.ai_analysis:
        a = evidence.ai_analysis
        elements.append(Paragraph("AI Analysis Findings", heading_style))
        elements.append(_build_table([
            ["Incident Category", a.incident_category],
            ["Incident Type", a.attack_type],
            ["Severity", a.severity],
            ["Confidence Score", f"{a.confidence_score:.2f}"],
        ]))
        elements.append(Spacer(1, 8))
        elements.append(Paragraph(f"<b>Summary:</b> {a.threat_summary}", body_style))
        elements.append(Spacer(1, 12))

        elements.append(Paragraph("Root Cause Analysis", heading_style))
        elements.append(_build_table([
            ["Entry Point / Trigger", a.entry_point],
            ["Vector / Failing Component", a.attack_vector],
            ["MITRE Technique", a.mitre_technique or "N/A"],
        ]))
        elements.append(Spacer(1, 8))
        elements.append(Paragraph(f"<b>Explanation:</b> {a.root_cause_explanation}", body_style))
        elements.append(Spacer(1, 12))

        elements.append(Paragraph("Affected Assets", heading_style))
        if a.compromised_assets:
            asset_rows = [["Type", "Value", "Severity"]] + [
                [ast.asset_type, ast.value, ast.severity] for ast in a.compromised_assets
            ]
            elements.append(_build_table(asset_rows, header=True))
        else:
            elements.append(Paragraph("No specific assets identified.", body_style))
        elements.append(Spacer(1, 12))

        elements.append(Paragraph("Recommendations", heading_style))
        if evidence.recommendations:
            r = evidence.recommendations
            elements.append(Paragraph("<b>Containment:</b>", body_style))
            for step in r.containment_steps:
                elements.append(Paragraph(f"- {step}", body_style))
            elements.append(Paragraph("<b>Recovery:</b>", body_style))
            for step in r.recovery_steps:
                elements.append(Paragraph(f"- {step}", body_style))
            elements.append(Paragraph("<b>Future Prevention:</b>", body_style))
            for step in r.future_prevention:
                elements.append(Paragraph(f"- {step}", body_style))
        else:
            elements.append(Paragraph(_basic_recommendation(a.attack_type, a.severity), body_style))
    else:
        elements.append(Paragraph("This evidence has not yet been analyzed by AI.", body_style))

    doc.build(elements)
    buffer.seek(0)
    return buffer


_cell_style = ParagraphStyle("Cell", fontSize=9, leading=11)
_head_style = ParagraphStyle("HeadCell", parent=_cell_style, textColor=colors.white)


def _build_table(data, header=False):
    rows = []
    for r, row in enumerate(data):
        style = _head_style if header and r == 0 else _cell_style
        rows.append([Paragraph(str(v), style) for v in row])
    widths = [150, 350] if len(data[0]) == 2 else [500 / len(data[0])] * len(data[0])
    table = Table(rows, colWidths=widths)
    style = [
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#d6e7f7")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ]
    if header:
        style.append(("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#2a8bd8")))
    table.setStyle(TableStyle(style))
    return table


def _basic_recommendation(attack_type: str, severity: str) -> str:
    return (
        f"Given the identified {attack_type} incident at {severity} severity, isolate or stabilise the "
        "affected systems, preserve the original logs, and review related events to confirm the root cause "
        "before restoring normal operation. Use 'Generate Recommendations' for detailed AI guidance."
    )
