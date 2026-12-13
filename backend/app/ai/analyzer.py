import json
import os
import google.generativeai as genai
from app.models import AIAnalysis, CompromisedAsset, Recommendations

genai.configure(api_key=os.environ.get("GEMINI_API_KEY"))
model = genai.GenerativeModel("gemini-3.1-flash-lite")

ANALYSIS_PROMPT = """You are the analysis engine of Cyber Black Box, a digital forensics tool that works like an aircraft black box for computer systems. Investigators upload system, security, application, firewall and crash logs after something goes wrong. Your job is to reconstruct what happened.

First decide the incident_category:
- "Security Attack": signs of malicious activity (brute force, unauthorized access, privilege escalation, malware, port scans, data exfiltration, log tampering).
- "System Failure": crashes or breakdowns without clear malicious intent (kernel panic, blue screen / bugcheck, out-of-memory kills, disk or hardware errors, service crashes and restart loops, failed updates, resource exhaustion).
- "Normal Activity": routine operation with only harmless warnings.

Respond ONLY with valid JSON, no other text, in exactly this shape:

{{
  "incident_category": "<Security Attack, System Failure, or Normal Activity>",
  "attack_type": "<short incident label, e.g. Brute Force, Privilege Escalation, Kernel Panic, Out of Memory, Disk Failure, Service Crash, Routine Operation>",
  "severity": "<Low, Medium, High, or Critical>",
  "confidence_score": <number between 0 and 1>,
  "threat_summary": "<2-3 sentence plain-English summary of what happened and its impact>",
  "entry_point": "<for attacks: how the attacker got in; for failures: the first event that triggered the problem>",
  "attack_vector": "<for attacks: the method or channel used; for failures: the failing component, e.g. memory, disk, driver, service name>",
  "mitre_technique": "<a MITRE ATT&CK technique ID only for security attacks, e.g. 'T1110', otherwise null>",
  "root_cause_explanation": "<2-3 sentences explaining WHY this happened, citing specific log events>",
  "compromised_assets": [
    {{"asset_type": "<Server, User, Endpoint, IP Address, Service, Process, or Disk>", "value": "<specific identifier from the log>", "severity": "<Low, Medium, High, or Critical>"}}
  ]
}}

compromised_assets lists systems that were attacked or affected by the failure. Use an empty array for Normal Activity or when nothing specific is identifiable. Never invent identifiers that are not in the log.

Log excerpt:
{log_content}
"""

RECOMMENDATION_PROMPT = """You are an incident responder for Cyber Black Box. The incident may be a security attack or a system failure such as a crash. Based on this analysis, respond ONLY with valid JSON in exactly this shape:

{{
  "containment_steps": ["<short actionable step to stop the damage or stabilise the system>", "..."],
  "recovery_steps": ["<short actionable step to restore normal operation>", "..."],
  "future_prevention": ["<short actionable step to stop it happening again>", "..."]
}}

Provide 2-4 items per list. Be specific to this incident, not generic.

Incident details:
Category: {incident_category}
Incident Type: {attack_type}
Severity: {severity}
Entry Point / Trigger: {entry_point}
Vector / Failing Component: {attack_vector}
Root Cause: {root_cause_explanation}
"""


def _parse_json(raw: str) -> dict:
    """Extracts the JSON object from the model reply, even if wrapped in code fences."""
    start, end = raw.find("{"), raw.rfind("}")
    if start == -1 or end == -1:
        raise ValueError("No JSON object in AI response")
    return json.loads(raw[start:end + 1])


def analyze_log(log_content: str) -> AIAnalysis:
    prompt = ANALYSIS_PROMPT.format(log_content=log_content[:3000])

    try:
        response = model.generate_content(prompt)
        data = _parse_json(response.text)

        assets = [
            CompromisedAsset(
                asset_type=a.get("asset_type", "Unknown"),
                value=a.get("value", "Unknown"),
                severity=a.get("severity", "Low"),
            )
            for a in data.get("compromised_assets", [])
        ]

        return AIAnalysis(
            incident_category=data.get("incident_category", "Unknown"),
            attack_type=data.get("attack_type", "Unknown"),
            severity=data.get("severity", "Low"),
            confidence_score=float(data.get("confidence_score", 0.0)),
            threat_summary=data.get("threat_summary", "No summary available."),
            entry_point=data.get("entry_point", "Unknown"),
            attack_vector=data.get("attack_vector", "Unknown"),
            mitre_technique=data.get("mitre_technique"),
            root_cause_explanation=data.get("root_cause_explanation", "No root cause identified."),
            compromised_assets=assets,
        )
    except Exception as e:
        return AIAnalysis(
            attack_type="Unknown",
            severity="Low",
            confidence_score=0.0,
            threat_summary=f"AI response could not be parsed or generated. Error: {str(e)[:200]}",
            entry_point="Unknown",
            attack_vector="Unknown",
            mitre_technique=None,
            root_cause_explanation="Analysis failed to parse.",
            compromised_assets=[],
        )


def generate_recommendations(analysis: AIAnalysis) -> Recommendations:
    """Generates containment/recovery/prevention guidance for a given analysis."""
    prompt = RECOMMENDATION_PROMPT.format(
        incident_category=analysis.incident_category,
        attack_type=analysis.attack_type,
        severity=analysis.severity,
        entry_point=analysis.entry_point,
        attack_vector=analysis.attack_vector,
        root_cause_explanation=analysis.root_cause_explanation,
    )

    try:
        response = model.generate_content(prompt)
        data = _parse_json(response.text)
        return Recommendations(
            containment_steps=data.get("containment_steps", []),
            recovery_steps=data.get("recovery_steps", []),
            future_prevention=data.get("future_prevention", []),
        )
    except Exception:
        return Recommendations(
            containment_steps=["Isolate affected systems pending manual review."],
            recovery_steps=["Manual investigation required - AI recommendation generation failed."],
            future_prevention=["Review incident manually to determine prevention steps."],
        )