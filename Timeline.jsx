import { useEffect, useState } from "react";
import TimelineItem from "../components/TimelineItem";
import { API_URL } from "../theme";

function Timeline() {
  const [evidence, setEvidence] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/api/evidence`)
      .then((res) => res.json())
      .then((data) => {
        setEvidence([...data].sort((a, b) => new Date(a.uploaded_at) - new Date(b.uploaded_at)));
      })
      .catch(() => console.error("Could not load evidence"));
  }, []);

  return (
    <div className="page">
      <h1 className="page-title">Incident Timeline</h1>
      <p className="page-subtitle">Evidence in the order it was collected.</p>
      {evidence.length === 0 ? (
        <div className="empty">No evidence collected yet.</div>
      ) : (
        <div className="timeline">
          {evidence.map((e, i) => (
            <TimelineItem key={e.id} evidence={e} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Timeline;
