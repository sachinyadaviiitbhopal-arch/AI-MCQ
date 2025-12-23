import { GoogleGenAI } from "@google/genai";

const stripMarkdown = (s: string) => {
  return s.replace(/```json|```/g, "").trim();
};

const tryParseJson = (text: string) => {
  try {
    const cleaned = stripMarkdown(text);
    return JSON.parse(cleaned);
  } catch (err) {
    return null;
  }
};

export async function generateQuizFromGemini(apiKey: string, model: string, topic: string, numQuestions = 5, difficulty = "moderate", maxAttempts = 3) {
  const ai = new GoogleGenAI({ apiKey });
  
  const difficultyInstructions = {
    easy: "Keep questions straightforward and basic. Focus on fundamental concepts and common knowledge.",
    moderate: "Make questions moderately challenging. Include some deeper understanding and application of concepts.",
    hard: "Create advanced questions requiring critical thinking, analysis, and detailed knowledge. Include tricky scenarios."
  };
  
  const prompt = `Generate ${numQuestions} multiple-choice questions about "${topic}".

DIFFICULTY LEVEL: ${difficulty.toUpperCase()}
${difficultyInstructions[difficulty as keyof typeof difficultyInstructions]}

Return ONLY a valid JSON object with this exact structure (no markdown, no explanation):

{
  "topic": "${topic}",
  "questions": [
    {
      "id": "q1",
      "question": "Your question here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Brief explanation"
    }
  ]
}

Requirements:
- Exactly 4 options per question
- correctIndex must be 0, 1, 2, or 3
- Make questions ${difficulty} level as specified above
- Provide plausible wrong answers that match the difficulty level
- Add brief explanations for the correct answers`;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      const text = response.text || "";
      console.log('Raw Gemini response:', text.substring(0, 200));

      const parsed = tryParseJson(text);
      if (parsed && parsed.questions && Array.isArray(parsed.questions) && parsed.questions.length > 0) {
        const valid = parsed.questions.every((q: any) =>
          q && typeof q.question === "string" &&
          Array.isArray(q.options) && q.options.length === 4 &&
          Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex <= 3
        );
        if (valid) {
          // Ensure IDs
          parsed.questions = parsed.questions.map((q: any, i: number) => ({
            ...q,
            id: q.id || `q${i + 1}_${Date.now()}`
          }));
          return parsed;
        }
      }

      console.warn(`Attempt ${attempt}: Invalid response format`);
    } catch (err: any) {
      console.error(`Attempt ${attempt} failed:`, err?.message || err);
    }
  }

  throw new Error("Failed to get valid quiz JSON from Gemini after multiple attempts");
}

export async function generateFeedbackFromGemini(apiKey: string, model: string, topic: string, score: number, total: number, maxAttempts = 3) {
  const ai = new GoogleGenAI({ apiKey });
  
  const percentage = Math.round((score / total) * 100);
  const prompt = `Student scored ${score}/${total} (${percentage}%) on a "${topic}" quiz.

Return ONLY valid JSON (no markdown):

{
  "feedback": "Brief encouraging message",
  "tips": ["Tip 1", "Tip 2", "Tip 3"]
}

Provide 2-4 helpful tips based on their score.`;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      const text = response.text || "";
      const parsed = tryParseJson(text);
      if (parsed && typeof parsed.feedback === "string" && Array.isArray(parsed.tips)) {
        return parsed;
      }
      console.warn(`Feedback attempt ${attempt}: Invalid format`);
    } catch (err: any) {
      console.warn(`Feedback attempt ${attempt} failed:`, err?.message);
    }
  }

  // Fallback
  return {
    feedback: percentage >= 80 ? "Excellent work!" : percentage >= 60 ? "Good job!" : "Keep practicing!",
    tips: ["Review the questions you missed", "Study the topic fundamentals", "Practice regularly"]
  };
}