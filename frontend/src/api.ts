import axios from "axios";

const getApiBase = () => {
  let url = (import.meta.env.VITE_API_BASE as string) ?? "http://localhost:5000/api/quiz";
  // Remove trailing slash if present
  if (url.endsWith("/")) {
    url = url.slice(0, -1);
  }
  // Append path if not present
  if (!url.endsWith("/api/quiz")) {
    url = `${url}/api/quiz`;
  }
  return url;
};

const API_BASE = getApiBase();

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex?: number;
}

interface QuizResponse {
  quizId: string;
  quiz: {
    questions: QuizQuestion[];
  };
}

interface SubmitAnswer {
  questionId: string;
  selectedIndex: number;
}

interface SubmitResponse {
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

export const generateQuiz = async (topic: string, count: number, difficulty: string = "moderate"): Promise<QuizResponse> => {
  const response = await axios.post(`${API_BASE}/generate`, { topic, numQuestions: count, difficulty });
  return response.data;
};

export const submitQuiz = async (quizId: string, answers: SubmitAnswer[]): Promise<SubmitResponse> => {
  const response = await axios.post(`${API_BASE}/${quizId}/submit`, { answers });
  return response.data;
};