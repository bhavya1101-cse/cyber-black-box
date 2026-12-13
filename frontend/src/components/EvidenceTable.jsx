import { useEffect, useState } from "react";
import { API_URL, severityColors, SeverityBadge } from "../theme";

function EvidenceTable() {
  const [evidence, setEvidence] = useState([]);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [verifyResults, setVerifyResults] = useState({});
  const [analyzing, setAnalyzing] = useState({});
  const [recommending, setRecommending] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState(null);

  const fetchEvidence = () => {
    fetch(`${API_URL}/api/evidence`)
      .then((res) => res.json())
      .then(setEvidence)
      .catch(() => console.error("Could not load evidence"));
  };

  useEffect(() => {
    fetchEvidence();
  }, []);

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("source", "manual_upload");

    try {
      const res = await fetch(`${API_URL}/api/evidence/upload`, {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const err = await res.json();
        alert(`Upload failed: ${err.detail}`);
      } else {
        fetchEvidence();
        setFile(null);
      }
    } catch (e) {
      alert("Upload failed: backend unreachable");
    }
    setUploading(false);
  };

  const handleVerify = async (id) => {
    const res = await fetch(`${API_URL}/api/evidence/${id}/verify`);
    const data = await res.json();
    setVerifyResults((prev) => ({ ...prev, [id]: data.verified }));
  };

  const handleAnalyze = async (id) => {
    setAnalyzing((prev) => ({ ...prev, [id]: true }));
    try {
      const res = await fetch(`${API_URL}/api/evidence/${id}/analyze`, { method: "POST" });
      if (res.ok) fetchEvidence();
      else alert("Analysis failed");
    } catch (e) {
      alert("Analysis failed: backend unreachable");
    }
    setAnalyzing((prev) => ({ ...prev, [id]: false }));
  };

  const handleRecommend = async (id) => {
    setRecommending((prev) => ({ ...prev, [id]: true }));
    try {
      const res = await fetch(`${API_URL}/api/evidence/${id}/recommend`, { method: "POST" });
      if (res.ok) {
        fetchEvidence();
      } else {
        const err = await res.json();
        alert(`Recommendation failed: ${err.detail}`);
      }
    } catch (e) {
      alert("Recommendation failed: backend unreachable");
    }
    setRecommending((prev) => ({ ...prev, [id]: false }));
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }
    try {
      const res = await fetch(`${API_URL}/api/evidence/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchResults(await res.json());
    } catch (e) {
      alert("Search failed: backend unreachable");
    }
  };

  const handleClearSearch = () => {
    setSearchResults(null);
    setSearchQuery("");
  };

  const displayedEvidence = searchResults ?? evidence;

  return (
    <div className="page">
      <h1 className="page-title">Evidence Collection</h1>
      <p className="page-subtitle">Upload system, security or crash logs, verify integrity and run AI analysis.</p>

      <div className="card toolbar" style={{ justifyContent: "space-between" }}>
        <div className="toolbar">
          <input
            type="file"
            className="input"
            accept=".log,.txt,.csv,.json"
            onChange={(e) => setFile(e.target.files[0])}
          />
          <button className="btn" onClick={handleUpload} disabled={uploading || !file}>
            {uploading ? "Uploading…" : "Upload"}
          </button>
        </div>
        <div className="toolbar">
          <input
            type="text"
            className="input"
            placeholder="Semantic search, e.g. disk failure"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            style={{ width: 280 }}
          />
          <button className="btn btn-ghost" onClick={handleSearch}>Search</button>
          {searchResults && (
            <button className="btn btn-ghost" onClick={handleClearSearch}>Clear</button>
          )}
        </div>
      </div>

      {displayedEvidence.length === 0 ? (
        <div className="empty">
          {searchResults ? "No matching evidence." : "No evidence yet. Upload a file to get started."}
        </div>
      ) : (
        <div className="card table-wrap" style={{ padding: "0.5rem" }}>
          <table className="table">
            <thead>
              <tr>
                <th>File</th>
                <th>Status</th>
                <th>SHA-256</th>
                <th>Integrity</th>
                <th style={{ width: "32%" }}>AI Analysis</th>
                <th>Assets</th>
                <th>Report</th>
              </tr>
            </thead>
            <tbody>
              {displayedEvidence.map((e) => (
                <tr key={e.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{e.filename}</div>
                    <div className="muted small">{e.source}</div>
                  </td>
                  <td><span className="badge">{e.status}</span></td>
                  <td className="mono small muted" title={e.hash_value}>
                    {e.hash_value ? `${e.hash_value.slice(0, 12)}…` : "-"}
                  </td>
                  <td>
                    <button className="btn btn-ghost" onClick={() => handleVerify(e.id)}>Verify</button>
                    {verifyResults[e.id] !== undefined && (
                      <div
                        className="small"
                        style={{
                          marginTop: 6,
                          fontWeight: 600,
                          color: verifyResults[e.id] ? severityColors.Low : severityColors.High,
                        }}
                      >
                        {verifyResults[e.id] ? "✔ Verified" : "✘ Tampered"}
                      </div>
                    )}
                  </td>
                  <td>
                    {e.ai_analysis ? (
                      <div>
                        <div className="small muted" style={{ marginBottom: 2 }}>
                          {e.ai_analysis.incident_category}
                        </div>
                        <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4 }}>
                          <strong>{e.ai_analysis.attack_type}</strong>
                          <SeverityBadge level={e.ai_analysis.severity} />
                        </div>
                        <div className="small muted">{e.ai_analysis.threat_summary}</div>
                        <div className="small" style={{ marginTop: 6 }}>
                          <strong>Trigger:</strong> {e.ai_analysis.entry_point}
                        </div>
                        <div className="small">
                          <strong>Vector:</strong> {e.ai_analysis.attack_vector}
                          {e.ai_analysis.mitre_technique && (
                            <span className="badge" style={{ marginLeft: 6 }}>{e.ai_analysis.mitre_technique}</span>
                          )}
                        </div>
                        <div style={{ marginTop: 8 }}>
                          {e.recommendations ? (
                            <div className="small" style={{ color: severityColors.Low, fontWeight: 600 }}>
                              ✔ Recommendations ready, see report
                            </div>
                          ) : (
                            <button
                              className="btn btn-ghost"
                              onClick={() => handleRecommend(e.id)}
                              disabled={recommending[e.id]}
                            >
                              {recommending[e.id] ? "Generating…" : "Generate Recommendations"}
                            </button>
                          )}
                        </div>
                      </div>
                    ) : (
                      <button className="btn" onClick={() => handleAnalyze(e.id)} disabled={analyzing[e.id]}>
                        {analyzing[e.id] ? "Analyzing…" : "Analyze"}
                      </button>
                    )}
                  </td>
                  <td>
                    {e.ai_analysis?.compromised_assets?.length > 0 ? (
                      e.ai_analysis.compromised_assets.map((a, i) => (
                        <div
                          key={i}
                          className="small"
                          style={{ color: severityColors[a.severity] || "inherit", marginBottom: 3 }}
                        >
                          {a.asset_type}: {a.value}
                        </div>
                      ))
                    ) : (
                      <span className="small muted">{e.ai_analysis ? "None" : "-"}</span>
                    )}
                  </td>
                  <td>
                    <a
                      className="btn btn-ghost"
                      style={{ textDecoration: "none", display: "inline-block" }}
                      href={`${API_URL}/api/evidence/${e.id}/report`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      PDF
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default EvidenceTable;
