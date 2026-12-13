import { useEffect, useState } from "react";
import { API_URL, SeverityBadge } from "../theme";

function CompromisedAssets() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/api/evidence`)
      .then((res) => res.json())
      .then((data) => {
        setAssets(
          data.flatMap((e) =>
            (e.ai_analysis?.compromised_assets || []).map((a) => ({ ...a, fromFile: e.filename }))
          )
        );
      })
      .catch(() => console.error("Could not load evidence"))
      .finally(() => setLoading(false));
  }, []);

  const grouped = assets.reduce((acc, a) => {
    acc[a.asset_type] = acc[a.asset_type] || [];
    acc[a.asset_type].push(a);
    return acc;
  }, {});

  return (
    <div className="page">
      <h1 className="page-title">Compromised Assets</h1>
      <p className="page-subtitle">Servers, users, services and devices hit by an attack or failure.</p>

      {loading ? (
        <p className="muted">Loading…</p>
      ) : assets.length === 0 ? (
        <div className="empty">
          No affected assets yet. They appear when analyzed logs show an attack or a failure.
        </div>
      ) : (
        Object.entries(grouped).map(([type, items]) => (
          <div key={type} className="card">
            <h3 className="section-title">{type}</h3>
            <div className="chips">
              {items.map((a, i) => (
                <div key={i} className="chip">
                  <div style={{ fontWeight: 600, marginBottom: 6 }}>{a.value}</div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <SeverityBadge level={a.severity} />
                    <span className="small muted">{a.fromFile}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default CompromisedAssets;
