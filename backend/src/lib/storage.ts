// In-memory storage for quizzes and attempts

interface Question {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

interface Quiz {
  _id: string;
  topic: string;
  questions: Question[];
  createdAt: Date;
}

interface Attempt {
  _id: string;
  quizId: string;
  userId?: string;
  score: number;
  total: number;
  selected: any[];
  feedback?: string;
  createdAt: Date;
}

// In-memory storage
const quizzes = new Map<string, Quiz>();
const attempts = new Map<string, Attempt>();

// Helper to generate IDs
let quizIdCounter = 1;
let attemptIdCounter = 1;

export const storage = {
  // Quiz operations
  createQuiz: (data: { topic: string; questions: Question[] }): Quiz => {
    const id = `quiz_${Date.now()}_${quizIdCounter++}`;
    const quiz: Quiz = {
      _id: id,
      topic: data.topic,
      questions: data.questions,
      createdAt: new Date()
    };
    quizzes.set(id, quiz);
    return quiz;
  },

  getQuizById: (id: string): Quiz | null => {
    return quizzes.get(id) || null;
  },

  getAllQuizzes: (): Quiz[] => {
    return Array.from(quizzes.values());
  },

  // Attempt operations
  createAttempt: (data: {
    quizId: string;
    userId?: string;
    score: number;
    total: number;
    selected: any[];
    feedback?: string;
  }): Attempt => {
    const id = `attempt_${Date.now()}_${attemptIdCounter++}`;
    const attempt: Attempt = {
      _id: id,
      quizId: data.quizId,
      userId: data.userId,
      score: data.score,
      total: data.total,
      selected: data.selected,
      feedback: data.feedback,
      createdAt: new Date()
    };
    attempts.set(id, attempt);
    return attempt;
  },

  getAttemptById: (id: string): Attempt | null => {
    return attempts.get(id) || null;
  },

  getAttemptsByQuizId: (quizId: string): Attempt[] => {
    return Array.from(attempts.values()).filter(a => a.quizId === quizId);
  },

  getAllAttempts: (): Attempt[] => {
    return Array.from(attempts.values());
  },

  // Clear all data (useful for testing)
  clearAll: () => {
    quizzes.clear();
    attempts.clear();
    quizIdCounter = 1;
    attemptIdCounter = 1;
  }
};
