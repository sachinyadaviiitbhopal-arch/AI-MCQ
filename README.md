# AI-Assisted Knowledge Quiz

An interactive web application that generates AI-powered multiple-choice quizzes with personalized feedback using Google Gemini AI.

## 🎥  Project Setup & Demo

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation & Running

**Backend Setup:**
```bash
cd backend
npm install
npm run dev
```
Backend runs on: http://localhost:5000

**Frontend Setup:**
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on: http://localhost:5173

**Environment Variables:**
The backend `.env` file is already configured with:
- `PORT=5000`
- `GEMINI_API_KEY` (Google Gemini API key)
- `GEMINI_MODEL=gemini-2.5-flash`

### Quick Start
```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend  
cd frontend && npm run dev
```

Visit http://localhost:5173 to start the quiz!

