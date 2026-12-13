import { SeverityBadge } from "../theme";

function TimelineItem({ evidence, index }) {
  const a = evidence.ai_analysis;
  return (
    <div className="timeline-item">
      <div className="card" style={{ marginBottom: 0 }}>
        <div className="small muted" style={{ marginBottom: 4 }}>
          Step {index + 1} · {new Date(evidence.uploaded_at).toLocaleString()}
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <strong>{evidence.filename}</strong>
          {a && <SeverityBadge level={a.severity} />}
        </div>
        <div className="small muted" style={{ marginTop: 4 }}>
          {a ? `${a.incident_category} · ${a.attack_type}: ${a.threat_summary}` : "Not analyzed yet."}
        </div>
      </div>
    </div>
  );
}

export default TimelineItem;
