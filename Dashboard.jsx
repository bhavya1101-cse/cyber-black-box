import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import StatCard from "../components/StatCard";
import { API_URL, colors, severityColors } from "../theme";

const severityRank = { Low: 1, Medium: 2, High: 3, Critical: 4 };

function Dashboard() {
  const [evidence, setEvidence] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/api/evidence`)
      .then((res) => res.json())
      .then(setEvidence)
      .catch(() => console.error("Could not load evidence"))
      .finally(() => setLoading(false));
  }, []);

  const analyzed = evidence.filter((e) => e.ai_analysis);
  const attacks = analyzed.filter((e) => e.ai_analysis.incident_category === "Security Attack").length;
  const failures = analyzed.filter((e) => e.ai_analysis.incident_category === "System Failure").length;
  const highest = analyzed.reduce((top, e) => {
    const s = e.ai_analysis.severity;
    return (severityRank[s] || 0) > (severityRank[top] || 0) ? s : top;
  }, null);
  const latest = analyzed.length > 0 ? analyzed[analyzed.length - 1].ai_analysis.attack_type : "None";

  const chartData = evidence.map((e, i) => ({ name: `#${i + 1}`, evidence: i + 1 }));

  return (
    <div className="page">
      <h1 className="page-title">SOC Dashboard</h1>
      <p className="page-subtitle">Attacks and system failures reconstructed from collected logs.</p>

      {loading ? (
        <p className="muted">Loading evidence…</p>
      ) : (
        <>
          <div className="stats">
            <StatCard label="Total Evidence" value={evidence.length} color={colors.primaryDark} />
            <StatCard label="Security Attacks" value={attacks} color={severityColors.High} />
            <StatCard label="System Failures" value={failures} color={severityColors.Medium} />
            <StatCard
              label="Highest Severity"
              value={highest || "None"}
              color={highest ? severityColors[highest] : colors.muted}
            />
            <StatCard label="Latest Incident" value={latest} color={colors.text} />
          </div>

          <div className="card">
            <h3 className="section-title">Evidence Collected Over Time</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={colors.border} vertical={false} />
                <XAxis dataKey="name" stroke={colors.muted} tickLine={false} />
                <YAxis stroke={colors.muted} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: `1px solid ${colors.border}` }} />
                <Line type="monotone" dataKey="evidence" stroke={colors.primary} strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;
