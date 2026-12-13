import { useEffect, useState, useCallback } from "react";
import ReactFlow, { Background, Controls, applyNodeChanges, applyEdgeChanges } from "reactflow";
import "reactflow/dist/style.css";

import { API_URL, severityColors, colors } from "../theme";

function nodeStyle(color) {
  return {
    background: "#ffffff",
    color: colors.text,
    border: `2px solid ${color}`,
    borderRadius: "8px",
    padding: "10px",
  };
}

const baseNodes = [
  { id: "attacker", position: { x: 0, y: 0 }, data: { label: "Attacker" }, style: nodeStyle(severityColors.High) },
  { id: "laptop", position: { x: 250, y: 0 }, data: { label: "Employee Laptop" }, style: nodeStyle(severityColors.Medium) },
  { id: "fileserver", position: { x: 500, y: 0 }, data: { label: "File Server" }, style: nodeStyle(severityColors.Medium) },
  { id: "database", position: { x: 750, y: 0 }, data: { label: "Database" }, style: nodeStyle(severityColors.High) },
  { id: "dc", position: { x: 1000, y: 0 }, data: { label: "Domain Controller" }, style: nodeStyle(severityColors.Critical) },
];

const baseEdges = [
  { id: "e1", source: "attacker", target: "laptop", animated: true, style: { stroke: colors.primary } },
  { id: "e2", source: "laptop", target: "fileserver", animated: true, style: { stroke: colors.primary } },
  { id: "e3", source: "fileserver", target: "database", animated: true, style: { stroke: colors.primary } },
  { id: "e4", source: "database", target: "dc", animated: true, style: { stroke: colors.primary } },
];

function NetworkGraph() {
  const [nodes, setNodes] = useState(baseNodes);
  const [edges, setEdges] = useState(baseEdges);
  const [evidenceCount, setEvidenceCount] = useState(0);

  useEffect(() => {
    fetch(`${API_URL}/api/evidence`)
      .then((res) => res.json())
      .then((data) => {
        setEvidenceCount(data.length);
        const analyzed = data.filter((e) => e.ai_analysis);
        if (analyzed.length > 0) {
          const dynamicNodes = [
            { id: "attacker", position: { x: 0, y: 0 }, data: { label: "Attacker" }, style: nodeStyle(severityColors.High) },
            ...analyzed.map((e, i) => ({
              id: e.id,
              position: { x: (i + 1) * 250, y: 0 },
              data: { label: `${e.ai_analysis.entry_point} (${e.filename})` },
              style: nodeStyle(
                e.ai_analysis.severity === "Critical" ? severityColors.Critical :
                e.ai_analysis.severity === "High" ? severityColors.High : severityColors.Medium
              ),
            })),
          ];
          const dynamicEdges = analyzed.map((e, i) => ({
            id: `edge-${i}`,
            source: i === 0 ? "attacker" : analyzed[i - 1].id,
            target: e.id,
            animated: true,
            style: { stroke: colors.primary },
          }));
          setNodes(dynamicNodes);
          setEdges(dynamicEdges);
        }
      })
      .catch(() => console.error("Could not load evidence"));
  }, []);

  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );
  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  return (
    <div className="page">
      <h1 className="page-title">Attack Path — Network Graph</h1>
      <p className="page-subtitle">
        Built from {evidenceCount} pieces of evidence. Drag nodes to rearrange.
      </p>
      <div className="card" style={{ height: "500px", padding: 0, overflow: "hidden" }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          fitView
        >
          <Background color={colors.border} />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  );
}

export default NetworkGraph;
