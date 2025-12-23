export default function ResultScreen({ score, total, feedback, tips, onRetry, onReview }: { score: number; total: number; feedback?: string; tips?: string[]; onRetry: () => void; onReview: () => void }) {
  const percentage = Math.round((score / total) * 100);
  const isExcellent = percentage >= 80;
  const isGood = percentage >= 60;
  
  return (
    <div style={{
      background: "rgba(255, 255, 255, 0.03)",
      borderRadius: "16px",
      padding: "2.5rem",
      marginTop: "1.5rem",
      textAlign: "center"
    }}>
      <h2 style={{ marginBottom: "1.5rem" }}>🎯 Quiz Results</h2>
      <div style={{
        background: isExcellent ? "rgba(16, 185, 129, 0.1)" : isGood ? "rgba(59, 130, 246, 0.1)" : "rgba(245, 158, 11, 0.1)",
        border: isExcellent ? "2px solid rgba(16, 185, 129, 0.3)" : isGood ? "2px solid rgba(59, 130, 246, 0.3)" : "2px solid rgba(245, 158, 11, 0.3)",
        borderRadius: "16px",
        padding: "2rem",
        marginBottom: "2rem"
      }}>
        <p style={{ fontSize: "3em", margin: "0.5rem 0", fontWeight: "bold" }}>
          {score}/{total}
        </p>
        <p style={{ fontSize: "1.5em", color: "rgba(255, 255, 255, 0.8)" }}>
          {percentage}% {isExcellent ? "Excellent! 🌟" : isGood ? "Good Job! 👍" : "Keep Learning! 💪"}
        </p>
      </div>
      {feedback && <div style={{ marginTop: "1.5rem", textAlign: "left" }}>
        <h4 style={{ marginBottom: "1rem" }}>💡 AI Feedback</h4>
        <p style={{
          background: "rgba(255, 255, 255, 0.02)",
          padding: "1rem",
          borderRadius: "12px",
          borderLeft: "4px solid #667eea"
        }}>{feedback}</p>
        {tips && tips.length > 0 && (
          <div style={{ marginTop: "1.5rem" }}>
            <h4 style={{ marginBottom: "1rem" }}>📚 Tips for Improvement</h4>
            <ul style={{
              background: "rgba(255, 255, 255, 0.02)",
              padding: "1.5rem",
              borderRadius: "12px"
            }}>
              {tips.map((t, i) => <li key={i} style={{ margin: "0.8rem 0" }}>{t}</li>)}
            </ul>
          </div>
        )}
      </div>}
      <div style={{ display: "flex", gap: "1rem", marginTop: "2rem", flexWrap: "wrap" }}>
        <button onClick={onReview} style={{ flex: "1", minWidth: "200px" }}>📖 Review Answers</button>
        <button onClick={onRetry} style={{ flex: "1", minWidth: "200px" }}>🔄 Try Another Quiz</button>
      </div>
    </div>
  );
}