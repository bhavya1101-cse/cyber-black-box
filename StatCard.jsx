function StatCard({ label, value, color }) {
  return (
    <div className="card" style={{ marginBottom: 0 }}>
      <div className="stat-label">{label}</div>
      <div className="stat-value" style={{ color }} title={String(value)}>
        {value}
      </div>
    </div>
  );
}

export default StatCard;
