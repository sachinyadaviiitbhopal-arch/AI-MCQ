import { useState, useEffect, useCallback } from "react";
import { generateQuiz, submitQuiz } from "./api";
import ProgressBar from "./components/ProgressBar";
import QuestionCard from "./components/QuestionCard";
import ResultScreen from "./components/ResultScreen";
import ReviewScreen from "./components/ReviewScreen";
import "./App.css";

type Q = {
  id: string;
  question: string;
  options: string[];
  // correctIndex intentionally not sent to client normally, but for this demo backend returns it (we won't reveal)
};

interface QuizResult {
  score: number;
  total: number;
  feedback?: string;
  tips?: string[];
  detailedResults?: Array<{
    questionId: string;
    question: string;
    options: string[];
    correctIndex: number;
    selectedIndex: number;
    isCorrect: boolean;
    explanation: string;
  }>;
}

export default function App() {
  // Initialize state from localStorage
  const getInitialState = () => {
    const saved = localStorage.getItem('quizState');
    if (saved) {
      try {
        const state = JSON.parse(saved);
        if (state.screen === 'quiz' && state.questions && state.quizId) {
          return state;
        }
      } catch {
        console.error('Failed to restore quiz state');
      }
    }
    return null;
  };

  const initialState = getInitialState();
  const [screen, setScreen] = useState<"topic" | "loading" | "quiz" | "evaluating" | "result">(initialState?.screen || "topic");
  const [topic, setTopic] = useState<string>(initialState?.topic || "Wellness");
  const [difficulty, setDifficulty] = useState<"easy" | "moderate" | "hard">("moderate");
  const [numQuestions, setNumQuestions] = useState<number>(5);
  const [totalTime, setTotalTime] = useState<number>(0); // 0 = no timer, in seconds
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [quizId, setQuizId] = useState<string | null>(initialState?.quizId || null);
  const [questions, setQuestions] = useState<Q[]>(initialState?.questions || []);
  const [currentIndex, setCurrentIndex] = useState(initialState?.currentIndex || 0);
  const [answers, setAnswers] = useState<Record<string, number>>(initialState?.answers || {});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    return (localStorage.getItem('theme') as "dark" | "light") || "dark";
  });
  const [showReview, setShowReview] = useState(false);

  // Apply theme on mount
  useEffect(() => {
    document.body.setAttribute("data-theme", theme);
  }, [theme]);

  // Save quiz state to localStorage whenever it changes
  useEffect(() => {
    if (screen === 'quiz' && questions.length > 0) {
      localStorage.setItem('quizState', JSON.stringify({
        screen,
        quizId,
        questions,
        currentIndex,
        answers,
        topic
      }));
    } else if (screen === 'topic' || screen === 'result') {
      localStorage.removeItem('quizState');
    }
  }, [screen, quizId, questions, currentIndex, answers, topic]);

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    document.body.setAttribute("data-theme", newTheme);
    localStorage.setItem('theme', newTheme);
  };

  const handleSelect = useCallback((questionId: string, idx: number) => {
    setAnswers(prev => ({ ...prev, [questionId]: idx }));
  }, []);

  const goNext = useCallback(() => {
    if (currentIndex < questions.length - 1) setCurrentIndex(currentIndex + 1);
  }, [currentIndex, questions.length]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  }, [currentIndex]);

  const handleSubmit = useCallback(async () => {
    if (!quizId) return;
    // ensure all questions answered
    if (questions.some(q => typeof answers[q.id] !== "number")) {
      alert("Please answer all questions.");
      return;
    }
    setScreen("evaluating");
    try {
      const answerArray = questions.map(q => ({ questionId: q.id, selectedIndex: answers[q.id] }));
      const res = await submitQuiz(quizId, answerArray);
      setResult(res);
      setScreen("result");
    } catch (err) {
      const error = err as { response?: { data?: { error?: string } }; message?: string };
      setError(error?.response?.data?.error || error?.message || "Submission failed");
      setScreen("quiz");
    }
  }, [quizId, questions, answers]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (screen === 'quiz') {
        // Arrow keys for navigation
        if (e.key === 'ArrowLeft' && currentIndex > 0) {
          goPrev();
        } else if (e.key === 'ArrowRight' && currentIndex < questions.length - 1) {
          goNext();
        }
        // Number keys 1-4 for selecting options
        else if (['1', '2', '3', '4'].includes(e.key)) {
          const optionIndex = parseInt(e.key) - 1;
          if (optionIndex < 4) {
            handleSelect(questions[currentIndex].id, optionIndex);
          }
        }
        // Enter to submit (only on last question)
        else if (e.key === 'Enter' && currentIndex === questions.length - 1) {
          handleSubmit();
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [screen, currentIndex, questions, handleSelect, goNext, goPrev, handleSubmit]);

  // Timer countdown
  useEffect(() => {
    if (screen === 'quiz' && timeRemaining > 0) {
      const timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            // Time's up - auto submit
            handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [screen, timeRemaining, handleSubmit]);

  const start = async () => {
    setError(null);
    setScreen("loading");
    try {
      const data = await generateQuiz(topic, numQuestions, difficulty);
      setQuizId(data.quizId);
      // map backend quiz to client
      const qs = data.quiz.questions.map((q) => ({ id: q.id, question: q.question, options: q.options }));
      
      setQuestions(qs);
      setCurrentIndex(0);
      setAnswers({});
      setTimeRemaining(totalTime); // Initialize timer
      setScreen("quiz");
    } catch (err) {
      const error = err as { response?: { data?: { error?: string } }; message?: string };
      setError(error?.response?.data?.error || error?.message || "Failed to generate quiz");
      setScreen("topic");
    }
  };

  const handleRetry = () => {
    setScreen("topic");
    setTopic("Wellness");
    setDifficulty("moderate");
    setNumQuestions(5);
    setTotalTime(0);
    setTimeRemaining(0);
    setQuizId(null);
    setQuestions([]);
    setAnswers({});
    setResult(null);
    setShowReview(false);
  };

  return (
    <div className="app-container">
      <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
        {theme === "dark" ? "☀️" : "🌙"}
      </button>
      <h1>AI-Powered MCQ Quiz</h1>
      {screen === "topic" && (
        <div className="content-section">
          <div className="topic-selector">
            <h2 style={{ textAlign: "center", marginBottom: "1.5rem" }}>Configure Your Quiz</h2>
            
            <div className="quiz-config-grid">
              {/* First Row */}
              <div className="config-item">
                <label>📚 Topic</label>
                <select value={topic} onChange={e => setTopic(e.target.value)}>
                  <option>Wellness</option>
                  <option>Tech Trends</option>
                  <option>Mathematics</option>
                  <option>History</option>
                  <option>Science</option>
                  <option>Geography</option>
                  <option>Literature</option>
                  <option>Programming</option>
                </select>
              </div>
              
              <div className="config-item">
                <label>⚡ Difficulty</label>
                <select value={difficulty} onChange={e => setDifficulty(e.target.value as "easy" | "moderate" | "hard")}>
                  <option value="easy">🟢 Easy</option>
                  <option value="moderate">🟡 Moderate</option>
                  <option value="hard">🔴 Hard</option>
                </select>
              </div>
              
              {/* Second Row */}
              <div className="config-item">
                <label>🔢 Number of Questions</label>
                <select value={numQuestions} onChange={e => setNumQuestions(Number(e.target.value))}>
                  <option value="3">3 Questions</option>
                  <option value="4">4 Questions</option>
                  <option value="5">5 Questions</option>
                  <option value="6">6 Questions</option>
                  <option value="7">7 Questions</option>
                  <option value="8">8 Questions</option>
                  <option value="9">9 Questions</option>
                  <option value="10">10 Questions</option>
                </select>
              </div>
              
              <div className="config-item">
                <label>⏱️ Total Quiz Time</label>
                <select value={totalTime} onChange={e => setTotalTime(Number(e.target.value))}>
                  <option value="0">No Timer</option>
                  <option value="120">2 minutes</option>
                  <option value="180">3 minutes</option>
                  <option value="240">4 minutes</option>
                  <option value="300">5 minutes</option>
                  <option value="360">6 minutes</option>
                </select>
              </div>
            </div>
            
            <button onClick={start} style={{ marginTop: "2rem", width: "100%", padding: "1rem", fontSize: "1.1em" }}>
              🚀 Generate {numQuestions} Question{numQuestions > 1 ? 's' : ''}
            </button>
          </div>
          {error && <div className="error-message">{error}</div>}
        </div>
      )}

      {screen === "loading" && (
        <div className="content-section loading-container">
          <div className="loading-spinner"></div>
          <h2>Generating Quiz...</h2>
          <p>AI is crafting personalized questions about "{topic}"</p>
        </div>
      )}

      {screen === "evaluating" && (
        <div className="content-section loading-container">
          <div className="loading-spinner"></div>
          <h2>Evaluating Your Answers...</h2>
          <p>AI is analyzing your performance and preparing personalized feedback</p>
        </div>
      )}

      {screen === "quiz" && questions.length > 0 && (
        <div className="content-section quiz-slide-in">
          {totalTime > 0 && (
            <div style={{
              position: "absolute",
              top: "1.5rem",
              left: "1.5rem",
              background: timeRemaining <= 30 ? "rgba(239, 68, 68, 0.2)" : "rgba(102, 126, 234, 0.2)",
              border: `2px solid ${timeRemaining <= 30 ? "#ef4444" : "#667eea"}`,
              borderRadius: "12px",
              padding: "0.8rem 1.2rem",
              fontWeight: "bold",
              fontSize: "1.1em",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              animation: timeRemaining <= 10 ? "pulse 1s infinite" : "none",
              color: timeRemaining <= 30 ? "#ef4444" : "var(--text-primary)",
              zIndex: 5
            }}>
              ⏱️ {Math.floor(timeRemaining / 60)}:{String(timeRemaining % 60).padStart(2, '0')}
            </div>
          )}
          <ProgressBar current={currentIndex + 1} total={questions.length} />
          <div className="keyboard-hint" style={{ 
            textAlign: "center", 
            fontSize: "0.85em", 
            color: "var(--text-secondary)", 
            marginBottom: "1rem",
            opacity: 0.7 
          }}>
            💡 Use arrow keys to navigate • Press 1-4 to select options • Enter to submit
          </div>
          <QuestionCard
            q={questions[currentIndex]}
            selected={typeof answers[questions[currentIndex].id] === "number" ? answers[questions[currentIndex].id] : null}
            onSelect={(idx: number) => handleSelect(questions[currentIndex].id, idx)}
          />
          <div className="button-group">
            <button onClick={goPrev} disabled={currentIndex === 0}>← Previous (←)</button>
            {currentIndex < questions.length - 1 ? (
              <button onClick={goNext}>Next (→)</button>
            ) : (
              <button onClick={handleSubmit}>Submit Quiz (Enter) ✓</button>
            )}
          </div>
        </div>
      )}

      {screen === "result" && result && (
        <>
          {!showReview ? (
            <ResultScreen
              score={result.score}
              total={result.total}
              feedback={result.feedback}
              tips={result.tips}
              onRetry={handleRetry}
              onReview={() => setShowReview(true)}
            />
          ) : (
            <ReviewScreen
              detailedResults={result.detailedResults || []}
              onBack={() => setShowReview(false)}
            />
          )}
        </>
      )}
    </div>
  );
}