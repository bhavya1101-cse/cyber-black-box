import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, NavLink, Link, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import EvidenceTable from "./components/EvidenceTable";
import Timeline from "./pages/Timeline";
import NetworkGraph from "./pages/NetworkGraph";
import CompromisedAssets from "./pages/CompromisedAssets";
import { API_URL } from "./theme";

const GITHUB_URL = "https://github.com/bhavya1101-cse/cyber-black-box";

const links = [
  { to: "/", label: "Home" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/evidence", label: "Evidence" },
  { to: "/timeline", label: "Timeline" },
  { to: "/network", label: "Network Graph" },
  { to: "/assets", label: "Assets" },
];

// Scrolls to the top on page change, or to #section when the link has one.
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function useBackendStatus() {
  const [status, setStatus] = useState("checking");
  useEffect(() => {
    let cancelled = false;
    fetch(`${API_URL}/`)
      .then((r) => !cancelled && setStatus(r.ok ? "online" : "offline"))
      .catch(() => !cancelled && setStatus("offline"));
    return () => {
      cancelled = true;
    };
  }, []);
  return status;
}

function Header() {
  const [open, setOpen] = useState(false);
  const status = useBackendStatus();
  const location = useLocation();
  useEffect(() => setOpen(false), [location]);
  const statusText = { online: "Online", offline: "Waking up", checking: "Connecting" }[status];

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="brand">
          <span className="brand-box" aria-hidden="true"><span /></span>
          <span className="brand-name">Cyber Black Box</span>
        </Link>
        <nav className={`site-nav ${open ? "open" : ""}`}>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end className="site-link">
              {l.label}
            </NavLink>
          ))}
        </nav>
        <span className={`status status-${status}`} title="Backend status">
          <i /> {statusText}
        </span>
        <Link to="/evidence" className="cta cta-primary cta-small header-cta">Upload logs</Link>
        <button className="menu-btn" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          ☰
        </button>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <div className="footer-brand">
            <span className="brand-box" aria-hidden="true"><span /></span> Cyber Black Box
          </div>
          <p>
            AI-powered digital forensics. Reconstruct every attack and system failure from the logs
            it leaves behind.
          </p>
        </div>
        <div>
          <h4>Investigate</h4>
          <Link to="/evidence">Upload logs</Link>
          <Link to="/timeline">Timeline</Link>
          <Link to="/network">Network graph</Link>
          <Link to="/assets">Affected assets</Link>
        </div>
        <div>
          <h4>Learn</h4>
          <Link to="/#idea">The black box idea</Link>
          <Link to="/#how">How it works</Link>
          <Link to="/#replay">Replay an incident</Link>
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub</a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Cyber Black Box</span>
        <span>Photos: Unsplash</span>
      </div>
    </footer>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
      <Header />
      <main className="site-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/evidence" element={<EvidenceTable />} />
          <Route path="/timeline" element={<Timeline />} />
          <Route path="/network" element={<NetworkGraph />} />
          <Route path="/assets" element={<CompromisedAssets />} />
        </Routes>
      </main>
      <Footer />
    </BrowserRouter>
  );
}

export default App;
