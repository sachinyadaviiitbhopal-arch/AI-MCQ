# AI MCQ Quiz Backend

Backend API for the AI-powered MCQ quiz application.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Configure your AI API credentials in `.env`

## Development

```bash
npm run dev
```

Server will run on `http://localhost:5000`

## Build

```bash
npm run build
npm start
```

## API Endpoints

### POST /api/generate-quiz
Generate a new quiz with AI-generated questions.

**Request:**
```json
{
  "topic": "Wellness",
  "count": 5
}
```

**Response:**
```json
{
  "quizId": "quiz_123456",
  "quiz": {
    "questions": [
      {
        "id": "q1",
        "question": "Question text?",
        "options": ["A", "B", "C", "D"]
      }
    ]
  }
}
```

### POST /api/submit-quiz
Submit quiz answers and get results.

**Request:**
```json
{
  "quizId": "quiz_123456",
  "answers": [
    {
      "questionId": "q1",
      "selectedIndex": 0
    }
  ]
}
```

**Response:**
```json
{
  "score": 4,
  "total": 5,
  "percentage": 80,
  "feedback": "Great job!",
  "tips": ["Keep learning!", "Try harder topics"]
}
```

### GET /api/quiz/:id
Get quiz details by ID.

## Project Structure

```
backend/
├── src/
│   ├── controllers/     # Request handlers
│   ├── models/         # Data models
│   ├── routes/         # API routes
│   ├── services/       # Business logic (AI integration)
│   ├── types/          # TypeScript types
│   └── server.ts       # Entry point
├── dist/               # Compiled JavaScript
├── .env.example        # Environment variables template
├── package.json
└── tsconfig.json
```

## TODO

- [ ] Implement actual AI API integration (OpenAI/Anthropic)
- [ ] Add database for persistent storage
- [ ] Implement user authentication
- [ ] Add rate limiting
- [ ] Add request validation middleware
- [ ] Add comprehensive error handling
- [ ] Add unit tests
