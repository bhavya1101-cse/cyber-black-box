import { useEffect, useState } from "react";

const API_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:8000";

const confidenceColors = {
  High: "#3fb950",
  Medium: "#d29922",
  Low: "#f85149",
};

function GeoTrace() {
  const [traces, setTraces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/api/evidence`)
      .then((res) => res.json())
      .then((data) => {
        const withHops = data
          .map((e) => ({
            id: e.id,
            filename: e.filename,
            hops: e.geo_trace || e.ai_analysis?.geo_trace || [],
          }))
          .filter((e) => e.hops.length > 0);
        setTraces(withHops);
      })
      .catch(() => setError("Could not load evidence from the API."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ padding: "2rem", background: "#0d1117", minHeight: "100vh", color: "#c9d1d9" }}>
      <h1 style={{ color: "#58a6ff", marginBottom: "1.5rem" }}>GeoLocation Trace</h1>

      {loading ? (
        <p style={{ color: "#8b949e" }}>Loading…</p>
      ) : error ? (
        <p style={{ color: "#f85149" }}>{error}</p>
      ) : traces.length === 0 ? (
        <p style={{ color: "#8b949e" }}>
          No IP hops traced yet — upload and analyze an .eml file first.
        </p>
      ) : (
        traces.map((t) => (
          <div key={t.id} style={{ marginBottom: "2rem" }}>
            <h3 style={{ color: "#8b949e", marginBottom: "0.75rem" }}>{t.filename}</h3>
            <table style={{ width: "100%", borderCollapse: "collapse", background: "#161b22" }}>
              <thead>
                <tr style={{ textAlign: "left", color: "#8b949e" }}>
                  {["Hop", "IP", "City", "Country", "ISP", "Confidence"].map((h) => (
                    <th key={h} style={{ padding: "0.6rem", borderBottom: "1px solid #30363d" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.hops.map((hop, i) => (
                  <tr key={i}>
                    <td style={cell}>{i + 1}</td>
                    <td style={{ ...cell, fontFamily: "monospace" }}>{hop.ip}</td>
                    <td style={cell}>{hop.city || "Unknown"}</td>
                    <td style={cell}>{hop.country || "Unknown"}</td>
                    <td style={cell}>{hop.isp || "Unknown"}</td>
                    <td style={{ ...cell, color: confidenceColors[hop.confidence] || "#8b949e" }}>
                      {hop.confidence}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))
      )}
    </div>
  );
}

const cell = { padding: "0.6rem", borderBottom: "1px solid #21262d" };

export default GeoTrace;