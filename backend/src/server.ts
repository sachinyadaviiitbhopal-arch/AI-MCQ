import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import quizRoutes from "./routes/quiz.js";

// Load environment variables first
dotenv.config();

console.log('🔑 Environment loaded:', {
  PORT: process.env.PORT,
  GEMINI_API_KEY: process.env.GEMINI_API_KEY ? 'Set ✓' : 'Missing ✗'
});

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.use("/api/quiz", quizRoutes);

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`✅ Backend listening on http://localhost:${port}`);
  console.log('💾 Using in-memory storage (data will be lost on restart)');
});
