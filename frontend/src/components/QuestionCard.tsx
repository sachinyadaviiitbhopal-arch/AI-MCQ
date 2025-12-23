type Question = {
  id: string;
  question: string;
  options: string[];
};

export default function QuestionCard({
  q,
  selected,
  onSelect
}: {
  q: Question;
  selected: number | null;
  onSelect: (index: number) => void;
}) {
  return (
    <div style={{
      background: "rgba(255, 255, 255, 0.03)",
      border: "1px solid rgba(255, 255, 255, 0.08)",
      padding: "2rem",
      borderRadius: "16px",
      marginTop: "1.5rem"
    }}>
      <h3>{q.question}</h3>
      <div style={{ marginTop: "1.5rem" }}>
        {q.options.map((opt, i) => (
          <label
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "1rem",
              margin: "0.8rem 0",
              background: selected === i ? "rgba(102, 126, 234, 0.15)" : "rgba(255, 255, 255, 0.02)",
              border: selected === i ? "2px solid rgba(102, 126, 234, 0.5)" : "2px solid rgba(255, 255, 255, 0.05)",
              borderRadius: "12px",
              transition: "all 0.3s ease",
              cursor: "pointer",
              transform: selected === i ? "scale(1.02)" : "scale(1)"
            }}
            onMouseEnter={(e) => {
              if (selected !== i) {
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
                e.currentTarget.style.transform = "scale(1.01)";
              }
            }}
            onMouseLeave={(e) => {
              if (selected !== i) {
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.02)";
                e.currentTarget.style.transform = "scale(1)";
              }
            }}
          >
            <input
              type="radio"
              name={q.id}
              checked={selected === i}
              onChange={() => onSelect(i)}
            />
            <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <kbd style={{
                background: "rgba(102, 126, 234, 0.2)",
                padding: "0.2rem 0.5rem",
                borderRadius: "4px",
                fontSize: "0.85em",
                fontWeight: "bold",
                border: "1px solid rgba(102, 126, 234, 0.3)"
              }}>
                {i + 1}
              </kbd>
              {opt}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}