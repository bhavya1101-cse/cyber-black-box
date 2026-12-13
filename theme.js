export const API_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:8000";

export const colors = {
  primary: "#2a8bd8",
  primaryDark: "#0f5fa8",
  border: "#d6e7f7",
  text: "#17324d",
  muted: "#5f7c99",
};

export const severityColors = {
  Low: "#1a7f4b",
  Medium: "#b4690e",
  High: "#d1342f",
  Critical: "#a3122a",
};

export function SeverityBadge({ level }) {
  if (!level) return null;
  return <span className={`badge sev-${level}`}>{level}</span>;
}
