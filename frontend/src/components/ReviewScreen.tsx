interface DetailedResult {
  questionId: string;
  question: string;
  options: string[];
  correctIndex: number;
  selectedIndex: number;
  isCorrect: boolean;
  explanation: string;
}

interface ReviewScreenProps {
  detailedResults: DetailedResult[];
  onBack: () => void;
}

export default function ReviewScreen({ detailedResults, onBack }: ReviewScreenProps) {
  return (
    <div style={{
      background: "var(--card-bg)",
      borderRadius: "16px",
      padding: "2rem",
      marginTop: "1.5rem"
    }}>
      <h2 style={{ marginBottom: "1.5rem", textAlign: "center" }}>📝 Review Your Answers</h2>
      
      {detailedResults.map((result, index) => (
        <div 
          key={result.questionId}
          style={{
            background: "var(--input-bg)",
            border: `2px solid ${result.isCorrect ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
            borderRadius: "12px",
            padding: "1.5rem",
            marginBottom: "1.5rem"
          }}
        >
          <div style={{ 
            display: "flex", 
            alignItems: "center", 
            gap: "0.5rem", 
            marginBottom: "1rem" 
          }}>
            <span style={{ 
              fontSize: "1.5em",
              color: result.isCorrect ? '#10b981' : '#ef4444'
            }}>
              {result.isCorrect ? '✓' : '✗'}
            </span>
            <h3 style={{ margin: 0 }}>Question {index + 1}</h3>
          </div>
          
          <p style={{ 
            fontSize: "1.1em", 
            marginBottom: "1rem",
            fontWeight: "500"
          }}>
            {result.question}
          </p>

          <div style={{ marginBottom: "1rem" }}>
            {result.options.map((option, i) => {
              const isCorrect = i === result.correctIndex;
              const isSelected = i === result.selectedIndex;
              
              let backgroundColor = "transparent";
              let borderColor = "var(--border-color)";
              let icon = "";
              
              if (isCorrect) {
                backgroundColor = "rgba(16, 185, 129, 0.1)";
                borderColor = "rgba(16, 185, 129, 0.5)";
                icon = "✓ ";
              } else if (isSelected && !isCorrect) {
                backgroundColor = "rgba(239, 68, 68, 0.1)";
                borderColor = "rgba(239, 68, 68, 0.5)";
                icon = "✗ ";
              }

              return (
                <div
                  key={i}
                  style={{
                    padding: "0.8rem 1rem",
                    margin: "0.5rem 0",
                    background: backgroundColor,
                    border: `2px solid ${borderColor}`,
                    borderRadius: "8px",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem"
                  }}
                >
                  <span style={{ fontWeight: "bold" }}>{icon}</span>
                  <span>{option}</span>
                  {isCorrect && (
                    <span style={{ 
                      marginLeft: "auto", 
                      fontSize: "0.9em",
                      color: "#10b981",
                      fontWeight: "600"
                    }}>
                      Correct Answer
                    </span>
                  )}
                  {isSelected && !isCorrect && (
                    <span style={{ 
                      marginLeft: "auto", 
                      fontSize: "0.9em",
                      color: "#ef4444",
                      fontWeight: "600"
                    }}>
                      Your Answer
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{
            background: "rgba(102, 126, 234, 0.1)",
            border: "2px solid rgba(102, 126, 234, 0.3)",
            borderRadius: "8px",
            padding: "0.8rem",
            marginTop: "1rem"
          }}>
            <strong style={{ color: "#667eea" }}>💡 Explanation: </strong>
            <span style={{ color: "var(--text-secondary)" }}>{result.explanation}</span>
          </div>
        </div>
      ))}

      <button 
        onClick={onBack}
        style={{ 
          width: "100%", 
          marginTop: "1rem",
          padding: "1rem"
        }}
      >
        ← Back to Results
      </button>
    </div>
  );
}
