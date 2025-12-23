import express from "express";
import { storage } from "../lib/storage.js";
import { generateQuizFromGemini, generateFeedbackFromGemini } from "../utils/geminiClient.js";

const router = express.Router();

router.post("/generate", async (req, res) => {
  try {
    const { topic, numQuestions = 5, difficulty = "moderate" } = req.body;
    if (!topic) return res.status(400).json({ error: "Missing topic" });

    const apiKey = process.env.GEMINI_API_KEY || "";
    const model = process.env.GEMINI_MODEL || "gemini-1.0";

    const parsed = await generateQuizFromGemini(apiKey, model, topic, numQuestions, difficulty);
    const questions = parsed.questions.map((q: any, i: number) => ({
      id: q.id || `q${Date.now()}_${i}`,
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation || ""
    }));

    const quizDoc = storage.createQuiz({ topic: parsed.topic || topic, questions });
    res.json({ quizId: quizDoc._id, quiz: quizDoc });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: err?.message || "Server error" });
  }
});

router.get("/:quizId", async (req, res) => {
  try {
    const quiz = storage.getQuizById(req.params.quizId);
    if (!quiz) return res.status(404).json({ error: "Quiz not found" });
    res.json(quiz);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Server error" });
  }
});

router.post("/:quizId/submit", async (req, res) => {
  try {
    const { answers = [], userId } = req.body; // answers: [{ questionId, selectedIndex }]
    const quiz = storage.getQuizById(req.params.quizId);
    if (!quiz) return res.status(404).json({ error: "Quiz not found" });

    let score = 0;
    const selected = answers.map((a: any) => {
      const q = quiz.questions.find((qq: any) => qq.id === a.questionId);
      const isCorrect = q ? q.correctIndex === a.selectedIndex : false;
      if (isCorrect) score++;
      return { questionId: a.questionId, selectedIndex: a.selectedIndex, isCorrect };
    });

    const apiKey = process.env.GEMINI_API_KEY || "";
    const model = process.env.GEMINI_MODEL || "gemini-1.0";
    const feedbackObj = await generateFeedbackFromGemini(apiKey, model, quiz.topic, score, quiz.questions.length);

    const attempt = storage.createAttempt({
      quizId: quiz._id,
      userId,
      score,
      total: quiz.questions.length,
      selected,
      feedback: feedbackObj.feedback
    });

    // Return detailed results with correct answers
    const detailedResults = quiz.questions.map((q: any) => {
      const userAnswer = answers.find((a: any) => a.questionId === q.id);
      return {
        questionId: q.id,
        question: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        selectedIndex: userAnswer?.selectedIndex ?? -1,
        isCorrect: userAnswer?.selectedIndex === q.correctIndex,
        explanation: q.explanation || "No explanation provided."
      };
    });

    res.json({ 
      score, 
      total: quiz.questions.length, 
      selected, 
      feedback: feedbackObj.feedback,
      tips: feedbackObj.tips,
      detailedResults
    });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: err?.message || "Server error" });
  }
});

export default router;
