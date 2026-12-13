import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import EvidenceTable from "./components/EvidenceTable";
import Timeline from "./pages/Timeline";
import NetworkGraph from "./pages/NetworkGraph";
import CompromisedAssets from "./pages/CompromisedAssets";

const links = [
  { to: "/", label: "Dashboard" },
  { to: "/evidence", label: "Evidence Collection" },
  { to: "/timeline", label: "Timeline" },
  { to: "/network", label: "Network Graph" },
  { to: "/assets", label: "Compromised Assets" },
];

function App() {
  return (
    <BrowserRouter>
      <nav className="nav">
        <span className="nav-brand">Cyber Black Box</span>
        <div className="nav-links">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end className="nav-link">
              {l.label}
            </NavLink>
          ))}
        </div>
      </nav>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/evidence" element={<EvidenceTable />} />
        <Route path="/timeline" element={<Timeline />} />
        <Route path="/network" element={<NetworkGraph />} />
        <Route path="/assets" element={<CompromisedAssets />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
