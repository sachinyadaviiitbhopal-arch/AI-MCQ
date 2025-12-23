export default function ProgressBar({ current, total }: { current: number; total: number }) {
  const pct = Math.round((current / total) * 100);
  return (
    <div style={{ margin: "1rem 0" }}>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "0.8rem"
      }}>
        <span style={{ fontSize: "0.95em", color: "rgba(255, 255, 255, 0.8)", fontWeight: 500 }}>
          Question {current} of {total}
        </span>
        <span style={{ fontSize: "0.95em", color: "rgba(102, 126, 234, 0.9)", fontWeight: 600 }}>
          {pct}%
        </span>
      </div>
      <div style={{
        height: 8,
        background: "rgba(255, 255, 255, 0.05)",
        borderRadius: 10,
        overflow: "hidden",
        border: "1px solid rgba(255, 255, 255, 0.05)"
      }}>
        <div style={{
          width: `${pct}%`,
          height: "100%",
          background: "linear-gradient(90deg, #667eea 0%, #764ba2 100%)",
          transition: "width 0.4s ease",
          boxShadow: "0 0 10px rgba(102, 126, 234, 0.5)"
        }} />
      </div>
    </div>
  );
}