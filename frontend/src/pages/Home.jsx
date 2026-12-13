import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { images } from "../images";

const SAMPLES_URL = "https://github.com/bhavya1101-cse/cyber-black-box/tree/main/sample_logs";

// Shows a photo; if it fails to load, the gradient behind it stays visible.
function Photo({ src, alt }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />;
}

/* ---------------- Hero: a "recorder" that keeps capturing log lines ---------------- */

const recorderLines = [
  { t: "02:03:41", src: "kernel", msg: "I/O error, dev sdb, sector 918273645", tag: "Failure" },
  { t: "02:07:31", src: "kernel", msg: "Out of memory: Killed process 1544 (postgres)", tag: "Failure" },
  { t: "02:07:53", src: "systemd", msg: "postgresql.service: Start request repeated too quickly", tag: "Failure" },
  { t: "02:10:12", src: "Security", msg: "4625 Failed logon · admin · 185.220.101.4", tag: "Attack" },
  { t: "02:10:16", src: "Security", msg: "4625 Failed logon · administrator · 185.220.101.4", tag: "Attack" },
  { t: "02:13:40", src: "Security", msg: "4624 Successful logon · admin · 185.220.101.4", tag: "Attack" },
  { t: "02:15:44", src: "Security", msg: "4720 User account created · support_tmp", tag: "Attack" },
  { t: "02:18:44", src: "Security", msg: "1102 The audit log was cleared", tag: "Attack" },
  { t: "02:20:05", src: "nginx", msg: "GET /health 200 · 3ms", tag: "Normal" },
];

function Recorder() {
  const [count, setCount] = useState(4);
  useEffect(() => {
    const id = setInterval(() => setCount((c) => c + 1), 1600);
    return () => clearInterval(id);
  }, []);
  const visible = Array.from({ length: 5 }, (_, i) => recorderLines[(count - 5 + i + recorderLines.length * 10) % recorderLines.length]);

  return (
    <div className="recorder" aria-label="Example of logs being recorded">
      <div className="recorder-head">
        <span className="rec-dot" /> Recording · prod-db-01
        <span className="recorder-hash">SHA-256 sealed</span>
      </div>
      <div className="recorder-body">
        {visible.map((l, i) => (
          <div key={`${count}-${i}`} className={`rec-line ${i === 4 ? "rec-new" : ""}`}>
            <span className="rec-time">{l.t}</span>
            <span className="rec-msg"><b>{l.src}</b> {l.msg}</span>
            <span className={`rec-tag tag-${l.tag}`}>{l.tag}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section className="home-hero" style={{ backgroundImage: `url(${images.hero})` }}>
      <div className="home-container hero-grid">
        <div>
          <span className="hero-chip">AI-powered digital forensics</span>
          <h1>
            Every crash and cyberattack leaves a trail. <span>We read it back.</span>
          </h1>
          <p className="hero-lead">
            Like an aircraft's black box, Cyber Black Box records the evidence, keeps it
            tamper-proof and replays what happened, so you know how an incident started,
            what it hit and how to stop it happening again.
          </p>
          <div className="hero-actions">
            <Link to="/evidence" className="cta cta-primary">Investigate a log file</Link>
            <a href="#how" className="cta cta-light">See how it works</a>
          </div>
        </div>
        <Recorder />
      </div>
    </section>
  );
}

/* ---------------- The black box idea: aviation vs computing ---------------- */

const analogy = {
  aviation: {
    img: images.cockpit,
    alt: "Illuminated aircraft cockpit at night",
    title: "The flight recorder",
    rows: [
      ["Records everything", "Flight data and cockpit audio, every second of the flight."],
      ["Survives the crash", "A sealed, crash-proof case keeps the data intact."],
      ["Explains the accident", "Investigators replay the recording to find the cause."],
    ],
  },
  computing: {
    img: images.serverRack,
    alt: "Rack of servers in a data center",
    title: "Cyber Black Box",
    rows: [
      ["Records everything", "System, security, firewall and crash logs from your machines."],
      ["Stays tamper-proof", "Every file is sealed with a SHA-256 fingerprint you can re-verify."],
      ["Explains the incident", "AI rebuilds the timeline, root cause and affected assets."],
    ],
  },
};

function Analogy() {
  const [mode, setMode] = useState("computing");
  const a = analogy[mode];
  return (
    <section className="home-band band-white" id="idea">
      <div className="home-container split-grid">
        <div className="analogy-photo">
          <Photo key={mode} src={a.img} alt={a.alt} />
          <span className="photo-caption">{a.title}</span>
        </div>
        <div>
          <p className="kicker">The idea</p>
          <h2 className="band-title">A black box, but for computers</h2>
          <p className="band-lead">
            When a plane crashes, investigators don't guess. They open the black box. We bring the
            same idea to servers and networks.
          </p>
          <div className="toggle" role="tablist">
            <button role="tab" aria-selected={mode === "aviation"} className={mode === "aviation" ? "on" : ""} onClick={() => setMode("aviation")}>
              ✈ In aviation
            </button>
            <button role="tab" aria-selected={mode === "computing"} className={mode === "computing" ? "on" : ""} onClick={() => setMode("computing")}>
              🖥 In computing
            </button>
          </div>
          <ul className="analogy-list">
            {a.rows.map(([title, text]) => (
              <li key={title}>
                <b>{title}</b>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------------- How it works: clickable 6-stage pipeline ---------------- */

const stages = [
  { title: "Collect", img: images.collect, alt: "Rows of server racks", text: "Upload logs from servers, endpoints and firewalls: .log, .txt, .csv or .json files.", link: "/evidence", linkText: "Open Evidence Collection" },
  { title: "Preserve", img: images.preserve, alt: "Padlock on a keyboard", text: "Each file gets a SHA-256 fingerprint. Click Verify any time to prove nothing was changed.", link: "/evidence", linkText: "Verify integrity" },
  { title: "Analyze", img: images.analyze, alt: "Code on a screen", text: "AI reads the log and decides: security attack, system failure or normal activity.", link: "/evidence", linkText: "Run an analysis" },
  { title: "Reconstruct", img: images.reconstruct, alt: "Analysts in front of monitors", text: "Events are put back in order on a timeline and drawn as an attack path.", link: "/timeline", linkText: "View the timeline" },
  { title: "Identify", img: images.identify, alt: "Person working across several monitors", text: "See which servers, users, services, disks and IP addresses were affected.", link: "/assets", linkText: "See affected assets" },
  { title: "Report", img: images.report, alt: "Laptop on a desk", text: "Download a forensic PDF with the root cause and steps to contain, recover and prevent.", link: "/evidence", linkText: "Generate a report" },
];

function Pipeline() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => setActive((a) => (a + 1) % stages.length), 4500);
    return () => clearInterval(id);
  }, [auto]);
  const s = stages[active];
  const choose = (i) => {
    setAuto(false);
    setActive(i);
  };

  return (
    <section className="home-band" id="how">
      <div className="home-container">
        <p className="kicker">How it works</p>
        <h2 className="band-title">From raw logs to a clear answer in six steps</h2>
        <p className="band-lead">Click a step to see what happens.</p>

        <div className="stage-rail">
          <div className="stage-progress" style={{ width: `${(active / (stages.length - 1)) * 100}%` }} />
          {stages.map((st, i) => (
            <button
              key={st.title}
              className={`stage-btn ${i === active ? "is-active" : ""} ${i < active ? "is-done" : ""}`}
              onClick={() => choose(i)}
            >
              <span className="stage-num">{i + 1}</span>
              <span className="stage-name">{st.title}</span>
            </button>
          ))}
        </div>

        <div className="stage-panel">
          <div className="stage-photo">
            <Photo key={s.title} src={s.img} alt={s.alt} />
          </div>
          <div className="stage-copy">
            <span className="stage-count">Step {active + 1} of {stages.length}</span>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
            <Link to={s.link} className="text-link">{s.linkText} →</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Replay an incident: interactive demo ---------------- */

const scenarios = {
  attack: {
    label: "Brute-force break-in",
    file: "attack_brute_force.log",
    events: [
      { t: "02:10:04", text: "First failed RDP login for 'admin' from 185.220.101.4", sev: "Medium" },
      { t: "02:12:58", text: "48 failed logins in 3 minutes across admin, administrator, svc_backup", sev: "High" },
      { t: "02:13:02", text: "Successful login as 'admin' from the same IP", sev: "Critical" },
      { t: "02:15:04", text: "New account 'support_tmp' created", sev: "High" },
      { t: "02:15:24", text: "'support_tmp' added to Administrators", sev: "Critical" },
      { t: "02:18:04", text: "Security audit log cleared", sev: "Critical" },
    ],
    verdict: {
      category: "Security Attack",
      type: "Brute Force → Privilege Escalation",
      severity: "Critical",
      cause: "Password guessing over exposed RDP succeeded on a weak 'admin' password; the attacker then created a backdoor admin and wiped the logs.",
      assets: ["FIN-SRV-01", "admin", "185.220.101.4"],
    },
  },
  crash: {
    label: "Database server crash",
    file: "system_crash.log",
    events: [
      { t: "02:03:41", text: "Disk read errors on /dev/sdb", sev: "Medium" },
      { t: "02:04:10", text: "PostgreSQL cannot read a data block (I/O error)", sev: "High" },
      { t: "02:07:31", text: "Out of memory: kernel kills the postgres process", sev: "High" },
      { t: "02:07:44", text: "Database fails to restart: write-ahead log unreadable", sev: "Critical" },
      { t: "02:08:05", text: "API cannot reach the database; users get errors", sev: "High" },
      { t: "02:09:17", text: "Filesystem remounted read-only", sev: "Critical" },
    ],
    verdict: {
      category: "System Failure",
      type: "Disk Failure → Database Crash",
      severity: "Critical",
      cause: "A failing disk corrupted PostgreSQL's files; a memory-heavy report job then killed the database, and it could not recover.",
      assets: ["prod-db-01", "/dev/sdb", "postgresql.service"],
    },
  },
};

function Replay() {
  const [key, setKey] = useState("attack");
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef(null);
  const sc = scenarios[key];
  const finished = shown >= sc.events.length;

  useEffect(() => {
    if (!playing) return;
    if (finished) {
      setPlaying(false);
      return;
    }
    timer.current = setTimeout(() => setShown((n) => n + 1), 900);
    return () => clearTimeout(timer.current);
  }, [playing, shown, finished]);

  const pick = (k) => {
    setKey(k);
    setShown(0);
    setPlaying(false);
  };
  const play = () => {
    if (finished) setShown(0);
    setPlaying(true);
  };

  return (
    <section className="home-band band-white" id="replay">
      <div className="home-container">
        <p className="kicker">Try it</p>
        <h2 className="band-title">Replay an incident</h2>
        <p className="band-lead">Pick a scenario and press play to watch Cyber Black Box rebuild what happened.</p>

        <div className="replay">
          <div className="replay-controls">
            <div className="toggle">
              <button className={key === "attack" ? "on" : ""} onClick={() => pick("attack")}>🛡 Cyberattack</button>
              <button className={key === "crash" ? "on" : ""} onClick={() => pick("crash")}>💥 System crash</button>
            </div>
            <div className="replay-buttons">
              <button className="play-btn" onClick={play} disabled={playing}>
                {playing ? "Replaying…" : finished ? "↻ Replay again" : "▶ Play"}
              </button>
              <a className="text-link" href={`${SAMPLES_URL}/${sc.file}`} target="_blank" rel="noopener noreferrer">
                View the real log
              </a>
            </div>
          </div>

          <div className="replay-grid">
            <div className="replay-timeline">
              <div className="replay-file">{sc.file}</div>
              {sc.events.map((ev, i) => (
                <div key={i} className={`ev ${i < shown ? "ev-in" : ""}`}>
                  <span className={`ev-dot dot-${ev.sev}`} />
                  <span className="ev-time">{ev.t}</span>
                  <span className="ev-text">{ev.text}</span>
                </div>
              ))}
              {shown === 0 && !playing && <div className="ev-empty">Press play to start the replay.</div>}
            </div>

            <div className={`verdict-card ${finished ? "verdict-in" : ""}`}>
              {finished ? (
                <>
                  <span className="verdict-cat">{sc.verdict.category}</span>
                  <h3>{sc.verdict.type}</h3>
                  <span className={`sev-pill sev-${sc.verdict.severity}`}>{sc.verdict.severity}</span>
                  <p><b>Root cause:</b> {sc.verdict.cause}</p>
                  <div className="verdict-assets">
                    {sc.verdict.assets.map((a) => <span key={a}>{a}</span>)}
                  </div>
                </>
              ) : (
                <div className="verdict-wait">
                  <div className="verdict-ring" style={{ "--p": `${(shown / sc.events.length) * 100}%` }}>
                    {Math.round((shown / sc.events.length) * 100)}%
                  </div>
                  <span>AI verdict appears when the replay finishes</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Incident types + CTA ---------------- */

function IncidentTypes() {
  const types = [
    { img: images.attack, alt: "Padlock with light trails on a laptop", title: "Security attacks", text: "Brute force, unauthorized access, privilege escalation, malware, port scans and log tampering, mapped to MITRE ATT&CK." },
    { img: images.failure, alt: "Server equipment in a dark room", title: "System failures", text: "Kernel panics, blue screens, out-of-memory kills, disk errors and service crash loops, traced to the first failing event." },
  ];
  return (
    <section className="home-band">
      <div className="home-container">
        <p className="kicker">What it investigates</p>
        <h2 className="band-title">Attacks and crashes, in one place</h2>
        <div className="types-grid">
          {types.map((t) => (
            <article key={t.title} className="type-card">
              <div className="type-photo"><Photo src={t.img} alt={t.alt} /></div>
              <div className="type-body">
                <h3>{t.title}</h3>
                <p>{t.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="final-cta">
      <div className="home-container final-inner">
        <div>
          <h2>Have a log file from an incident?</h2>
          <p>Upload it and get a forensic report in seconds. No sign-up needed.</p>
        </div>
        <div className="hero-actions">
          <Link to="/evidence" className="cta cta-primary">Upload a log</Link>
          <a href={SAMPLES_URL} target="_blank" rel="noopener noreferrer" className="cta cta-light">Get sample logs</a>
        </div>
      </div>
    </section>
  );
}

function Home() {
  return (
    <>
      <Hero />
      <Analogy />
      <Pipeline />
      <Replay />
      <IncidentTypes />
      <FinalCta />
    </>
  );
}

export default Home;
