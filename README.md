# AI-Assisted Knowledge Quiz

An interactive web application that generates AI-powered multiple-choice quizzes with personalized feedback using Google Gemini AI.

## 🎥 1. Project Setup & Demo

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

---

## 📝 2. Problem Understanding

### Task Summary
Build an AI-powered MCQ quiz application with the following flow:
1. **Topic Selection Screen** - User selects quiz topic, difficulty, number of questions, and optional timer
2. **Loading Screen** - AI generates questions with loading indicator
3. **Interactive Quiz** - Display questions one-by-one with navigation, progress bar, and timer
4. **Results & Review** - AI-generated personalized feedback based on score, with option to review all answers

### Assumptions Made
- **No Database Required**: Initially designed with MongoDB, but simplified to in-memory storage for easier setup
- **Real-time Generation**: Questions generated on-demand via Gemini AI (no pre-cached questions)
- **Single Session**: Quiz state persists in localStorage for page refreshes, but clears after completion
- **4 Options per Question**: All MCQs have exactly 4 answer choices
- **JSON Format**: AI responses must follow strict JSON schema for consistency

### Additional Features Implemented
- **Difficulty Levels**: Easy, Moderate, Hard modes with tailored AI prompts
- **Total Quiz Timer**: Configurable time limit (2-6 minutes) with visual countdown
- **Dark/Light Theme**: Theme toggle with CSS variables and localStorage persistence
- **Keyboard Navigation**: Arrow keys (←→), number keys (1-4), Enter to submit
- **Progress Persistence**: Quiz state auto-saves to localStorage
- **Review Mode**: View all questions with correct answers and AI explanations
- **Animations**: Smooth transitions, pulse effects, gradient borders

---

## 🤖 3. AI Prompts & Iterations

### Initial Approach
**First Prompt (Quiz Generation):**
```typescript
`Generate ${numQuestions} multiple-choice questions about ${topic}.
Return JSON: { "questions": [{ "question": string, "options": [4 strings], "correctIndex": number }] }`
```

**Issues Faced:**
- ❌ Inconsistent JSON formatting from Gemini (extra text, markdown code blocks)
- ❌ Variable option counts (sometimes 3, sometimes 5 options)
- ❌ Missing explanations for correct answers
- ❌ Generic questions regardless of difficulty

### Refined Prompts

**Current Quiz Generation Prompt (with difficulty):**
```typescript
const difficultyInstructions = {
  easy: "Make questions straightforward with clear, unambiguous answers. Focus on basic concepts.",
  moderate: "Include some nuance in questions. Require understanding of relationships between concepts.",
  hard: "Create challenging questions requiring deep understanding, critical thinking, or multi-step reasoning."
};

const prompt = `Generate ${numQuestions} ${difficulty}-level multiple-choice questions about ${topic}.

${difficultyInstructions[difficulty]}

IMPORTANT: Return ONLY valid JSON, no markdown formatting or code blocks.

{
  "questions": [
    {
      "id": "unique-id",
      "question": "question text",
      "options": ["option1", "option2", "option3", "option4"],
      "correctIndex": 0,
      "explanation": "why this is the correct answer"
    }
  ]
}`;
```

**Feedback Generation Prompt:**
```typescript
const prompt = `The user scored ${score}/${total} on a ${difficulty} ${topic} quiz.
Provide encouraging feedback and 3 personalized tips.

Return ONLY valid JSON:
{
  "feedback": "personalized message",
  "tips": ["tip1", "tip2", "tip3"]
}`;
```

**Key Improvements:**
- ✅ Explicit "ONLY valid JSON" instruction prevents markdown wrapping
- ✅ Fixed schema with required fields eliminates inconsistency
- ✅ Difficulty-specific instructions improve question quality
- ✅ `explanation` field enables review feature
- ✅ Error handling with try-catch and JSON parsing validation

### Parsing Strategy
```typescript
// Extract JSON from potential markdown code blocks
let jsonStr = text.trim();
if (jsonStr.startsWith('```')) {
  jsonStr = jsonStr.replace(/^```json?\n?/, '').replace(/\n?```$/, '');
}
const parsed = JSON.parse(jsonStr);
```

---

## 🏗️ 4. Architecture & Code Structure

### Technology Stack
**Frontend:**
- React 18.2 with TypeScript
- Vite for build tooling
- Axios for HTTP requests
- CSS with custom properties for theming

**Backend:**
- Express 4.18 with TypeScript
- Google Gemini AI SDK (`@google/genai`)
- In-memory storage (Map-based)
- ES Modules architecture

### Project Structure
```
AI-mcq/
├── frontend/
│   ├── src/
│   │   ├── App.tsx                 # Main app orchestration & state
│   │   ├── App.css                 # Animations, grid layout, theming
│   │   ├── index.css               # Global styles, CSS variables
│   │   ├── api.ts                  # API client (generateQuiz, submitQuiz)
│   │   ├── components/
│   │   │   ├── QuestionCard.tsx    # Individual question display
│   │   │   ├── ProgressBar.tsx     # Quiz progress indicator
│   │   │   ├── ResultScreen.tsx    # Score & feedback display
│   │   │   └── ReviewScreen.tsx    # Detailed answer review
│   │   └── main.tsx                # React entry point
│   ├── package.json
│   └── vite.config.ts
│
├── backend/
│   ├── src/
│   │   ├── server.ts               # Express server setup
│   │   ├── routes/
│   │   │   └── quiz.ts             # Quiz generation & submission
│   │   ├── utils/
│   │   │   └── geminiClient.ts     # Gemini AI integration
│   │   └── lib/
│   │       └── storage.ts          # In-memory data storage
│   ├── .env                        # Environment variables
│   └── package.json
│
└── README.md
```

### Component Responsibilities

**`App.tsx` (Main State Manager)**
- Manages quiz flow: topic → loading → quiz → evaluating → result
- Handles localStorage persistence for quiz state and theme
- Coordinates keyboard shortcuts and timer countdown
- Implements useCallback hooks for optimized re-renders

**`QuestionCard.tsx`**
- Displays question text and 4 options
- Shows keyboard indicators (badges 1-4)
- Highlights selected answer
- Hover animations and transitions

**`ResultScreen.tsx`**
- Shows final score and percentage
- Displays AI-generated feedback and tips
- Buttons for review and retry

**`ReviewScreen.tsx`**
- Lists all questions with user's answers
- Color-codes correct (green) vs incorrect (red)
- Shows AI explanations for each answer

**`ProgressBar.tsx`**
- Visual indicator of quiz completion
- Shows "Question X of Y"

**Backend: `geminiClient.ts`**
```typescript
export async function generateQuizFromGemini(
  topic: string, 
  numQuestions: number, 
  difficulty: 'easy' | 'moderate' | 'hard'
): Promise<Quiz>

export async function generateFeedbackFromGemini(
  score: number, 
  total: number, 
  topic: string, 
  difficulty: string
): Promise<{ feedback: string; tips: string[] }>
```

**Backend: `storage.ts`**
```typescript
// In-memory Maps for quizzes and attempts
const quizzes = new Map<string, Quiz>();
const attempts = new Map<string, Attempt>();

export function createQuiz(quiz: Omit<Quiz, 'id'>): Quiz
export function getQuizById(id: string): Quiz | undefined
export function createAttempt(attempt: Omit<Attempt, 'id'>): Attempt
```

### State Management Flow

```
User Input → App.tsx State → API Call → Backend → Gemini AI
                ↓
         localStorage ← Quiz State
                ↓
         Child Components (props)
```

### API Endpoints

**POST `/api/quiz/generate`**
```typescript
Request: { topic: string, numQuestions: number, difficulty: string }
Response: { quizId: string, quiz: { questions: [...] } }
```

**POST `/api/quiz/:quizId/submit`**
```typescript
Request: { answers: [{ questionId: string, selectedIndex: number }] }
Response: { 
  score: number, 
  total: number, 
  feedback: string, 
  tips: string[],
  detailedResults: [...] 
}
```

---

## 📸 5. Screenshots / Features

### Application Screenshots

**Topic Configuration Screen**

![Topic Configuration Screen](./screenshots/1-topic-configuration.png)

**Quiz Configuration with Difficulty Selection**

![Quiz Configuration](./screenshots/2-difficulty-selection.png)

**Loading Screen - Generating Quiz**

![Loading Screen](./screenshots/3-loading-screen.png)

**Quiz Screen - Question 1**

![Quiz Question](./screenshots/4-quiz-question-1.png)

**Quiz Screen - Question Progress**

![Question Progress](./screenshots/5-quiz-progress.png)

**Evaluating Screen**

![Evaluating Screen](./screenshots/6-evaluating-screen.png)

**Results Screen with Feedback**

![Results Screen](./screenshots/7-results-screen.png)

**Review Screen - Correct/Incorrect Answers**

![Review Screen](./screenshots/8-review-screen.png)

**Light Theme Mode**

![Light Theme](./screenshots/9-light-theme.png)

---

## ⚠️ 6. Known Issues / Improvements

### Current Limitations

**1. In-Memory Storage**
- Issue: Quiz data lost on server restart
- Impact: Cannot retrieve past quiz attempts
- Solution: Implement persistent database (MongoDB/PostgreSQL)

**2. AI Response Variability**
- Issue: Occasionally Gemini returns malformed JSON despite prompts
- Current Fix: Regex cleaning of markdown code blocks
- Better Solution: Use Gemini's `response_mime_type: "application/json"` parameter

**3. Timer Precision**
- Issue: JavaScript timers can drift slightly (not frame-perfect)
- Impact: Timer may be off by 1-2 seconds over long durations
- Solution: Use `Date.now()` comparisons instead of `setInterval` decrements

**4. No User Authentication**
- Issue: Cannot track individual user progress
- Impact: No personalized history or analytics
- Solution: Add JWT-based auth with user profiles

**5. Single Concurrent Session**
- Issue: Opening multiple tabs causes localStorage conflicts
- Impact: Quiz state can get corrupted
- Solution: Use sessionStorage or generate unique session IDs

**6. Limited Error Recovery**
- Issue: Failed API calls show generic error messages
- Impact: Poor UX when network issues occur
- Solution: Implement retry logic with exponential backoff

### Potential Improvements

**Performance:**
- Lazy load ReviewScreen component
- Memoize expensive calculations (score percentage)
- Virtual scrolling for long review lists
- Code splitting for faster initial load

**Features:**
- Export quiz results as PDF
- Share quiz via URL
- Leaderboard for competitive mode
- Question categories/tags
- Image-based questions
- Multi-language support
- Accessibility improvements (screen reader support)
- Audio cues for timer warnings
- Confetti animation on high scores

**UX Enhancements:**
- Skip to specific question
- Flag questions for review
- Show confidence level selector
- Progress chart visualization
- Estimated time remaining per question
- Pause/resume timer functionality
- Hint system (deduct points)

---

## ⭐ 7. Bonus Work

### Implemented Extras Beyond Requirements

**1. Advanced Timer System**
- Configurable total quiz time (not just per-question)
- Visual countdown with MM:SS format
- Color-coded warnings (red at 30s, pulse at 10s)
- Auto-submit when time expires
- Positioned in top-left for constant visibility

**2. Difficulty System**
- Three levels: Easy, Moderate, Hard
- AI prompts customized per difficulty
- Affects question complexity and reasoning required

**3. Dark/Light Theme Toggle**
- Smooth CSS transitions
- Theme persists across sessions
- Custom CSS variables for maintainability
- Gradient backgrounds with `@property` animations

**4. Keyboard Navigation**
- Full keyboard control for accessibility
- Visual indicators (kbd badges on options)
- No mouse required to complete quiz

**5. Progress Persistence**
- Auto-saves quiz state to localStorage
- Survives page refreshes mid-quiz
- Smart cleanup on completion

**6. Polish & Animations**
- **@keyframes animations:**
  - `slideIn`: Smooth entrance for quiz screen
  - `pulse`: Attention-grabbing for low timer
  - `border-rotate`: 8s gradient border animation
- **Hover effects:** Scale transform on options
- **Transitions:** 0.3s ease for all interactive elements
- **Gradient borders:** Animated using CSS `@property`

**7. Review Feature**
- Not in original requirements
- Shows all questions with correct answers
- AI-generated explanations for learning
- Color-coded correctness indicators

**8. Smart Answer Validation**
- Prevents submission with unanswered questions
- Alert notification for incomplete quizzes
- Visual feedback on selection

**9. Responsive Design**
- Works on desktop and mobile
- Flexbox/Grid layout for adaptability
- Touch-friendly button sizes

**10. Developer Experience**
- TypeScript throughout (type safety)
- ESLint with React hooks rules
- Hot module replacement (Vite HMR)
- Clean component separation
- Detailed error messages in console

---

## 🛠️ Technical Highlights

### AI Integration Best Practices
- **Prompt Engineering**: Explicit JSON schema in prompts
- **Error Handling**: Try-catch with fallback messages
- **Response Cleaning**: Regex to remove markdown artifacts
- **Retry Logic**: Could add exponential backoff for failures

### React Optimization
- `useCallback` for function stability (prevents unnecessary re-renders)
- Lazy initialization with localStorage
- Dependency arrays carefully managed
- No prop drilling (flat component hierarchy)

### CSS Architecture
- CSS Custom Properties for theming
- `@property` for animatable custom properties
- BEM-like naming convention
- Mobile-first responsive approach

### TypeScript Benefits
- Compile-time error catching (fixed 7 errors before runtime)
- IntelliSense for better DX
- Type safety across API boundaries
- Interface definitions for data contracts

---

## 📚 Dependencies

**Frontend:**
```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "axios": "^1.4.0",
  "vite": "^7.2.4",
  "typescript": "~5.9.3"
}
```

**Backend:**
```json
{
  "express": "^4.18.2",
  "@google/genai": "^1.31.0",
  "axios": "^1.6.0",
  "cors": "^2.8.5",
  "dotenv": "^16.3.1",
  "tsx": "^4.7.0",
  "typescript": "^5.3.3"
}
```

---

## 🎯 Conclusion

This project demonstrates a complete AI-powered quiz application with:
- ✅ Clean separation of concerns (frontend/backend)
- ✅ Robust AI integration with error handling
- ✅ Polished UX with animations and themes
- ✅ Accessibility features (keyboard nav)
- ✅ State persistence and recovery
- ✅ TypeScript for type safety

**Total Development Features:**
- 4 main screens + 2 loading states
- 5 React components
- 3 difficulty levels
- 8+ animations/transitions
- 6 keyboard shortcuts
- 2 themes
- 1 AI service (Google Gemini)
- 0 database dependencies (in-memory)

Built with modern web standards and best practices for maintainability and scalability.