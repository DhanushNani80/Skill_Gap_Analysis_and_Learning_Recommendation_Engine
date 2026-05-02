# DevPulse AI (Beginner Friendly README)

## 1. What is this project?

DevPulse AI is a web app that checks a developer's skills.

In simple words:
- User logs in
- User selects technologies (like React, Node.js, MongoDB)
- App asks questions
- App gives score and weak areas
- App saves result in MongoDB

---

## 2. Why we built this

Many students do not know if they are ready for real projects.

This app helps by:
- testing skills with questions
- showing which concepts are weak
- showing readiness for frontend/backend/full-stack
- tracking progress over time

---

## 3. Technologies used

### Frontend
- React
- Vite
- Recharts (for graphs)

### Backend
- Node.js
- Express
- JWT (login token)

### Database
- MongoDB

### Rule engine
- Prolog (`prolog/project.pl`)

---

## 4. Project structure

```text
AI project/
  frontend/   -> user interface
  backend/    -> server and APIs
  prolog/     -> readiness rules
```

---

## 5. How app works (step by step)

1. User registers or logs in.
2. Backend gives JWT token.
3. User enters tech stack (example: `react,nodejs,mongodb`).
4. Backend sends questions for those skills.
5. User answers assessment.
6. Backend checks answers and calculates:
   - score per skill
   - wrong answers
   - concept gaps
7. Frontend shows result dashboard and charts.
8. Backend saves result in MongoDB.
9. Profile page shows all previous attempts and accuracy trend.

---

## 6. Important frontend files

- `frontend/src/App.jsx`  
  Main flow controller (input -> test -> results).

- `frontend/src/context/AuthContext.jsx`  
  Login state and token handling.

- `frontend/src/components/Assessment.jsx`  
  Question screen and timer.

- `frontend/src/components/ResultsDashboard.jsx`  
  Score, readiness, weak concepts, charts.

- `frontend/src/components/Profile.jsx`  
  User history and performance graph.

---

## 7. Important backend files

- `backend/server.js`  
  API routes and main backend logic.

- `backend/db.js`  
  MongoDB connection and database functions.

- `backend/questions.js`  
  Question bank for different skills.

- `backend/prolog-wrapper.js`  
  Connects JavaScript data to Prolog rules.

---

## 8. Database (MongoDB)

Database name (default): `ai_assessment`

Collections:
- `users`
- `results`

### `users` document example
```json
{
  "id": "uuid",
  "username": "abc",
  "passwordHash": "hashed_value",
  "createdAt": "ISO date"
}
```

### `results` document example
```json
{
  "id": "uuid",
  "userId": "uuid",
  "date": "ISO date",
  "scores": {
    "react": 11,
    "nodejs": 9
  }
}
```

---

## 9. API endpoints (easy view)

- `POST /api/register` -> create account
- `POST /api/login` -> login
- `GET /api/profile` -> user stats/history
- `POST /api/start-assessment` -> get questions
- `POST /api/analyze` -> check answers and return analysis
- `POST /api/save-result` -> save result

---

## 10. How to run project

## Start backend
```powershell
cd "C:\Users\asus\Desktop\AI project\backend"
npm install
$env:MONGODB_URI="mongodb://127.0.0.1:27017"
$env:MONGODB_DB_NAME="ai_assessment"
node server.js
```

Backend runs on: `http://localhost:5000`

## Start frontend
```powershell
cd "C:\Users\asus\Desktop\AI project\frontend"
npm install
npm run dev
```

Frontend runs on: `http://localhost:5173`

---

## 11. Simple viva explanation (you can speak this)

"My project is DevPulse AI. It is a full-stack skill assessment system.  
User logs in, selects a tech stack, takes a timed test, and gets analysis of scores and weak concepts.  
Backend checks answers and stores results in MongoDB.  
Frontend shows charts and profile progress.  
I used React for frontend, Node/Express for backend, MongoDB for database, and Prolog for rule-based readiness logic."

---

## 12. Current limitations

- JWT secret is hardcoded (should be in env variable).
- Password hashing uses SHA-256 (bcrypt is better for production).
- Prolog integration exists but analyze route currently returns simplified readiness response.

---

## 13. Future improvements

- Use bcrypt for passwords.
- Move secrets to `.env`.
- Fully enable Prolog in analyze response.
- Add admin panel to manage questions.
- Add automated tests.

---

## 14. Final conclusion

This project helps students and developers check practical readiness in an easy, visual, and trackable way.  
It combines frontend, backend, database, and rule-based AI logic in one complete system.

# DevPulse AI - Full Project Documentation (Viva Ready)

## 1) Project Overview

DevPulse AI is a full-stack web application that evaluates a developer's skills through technology-specific assessments and generates a readiness report for frontend, backend, and full-stack roles.

The project has three major goals:
- Conduct structured skill assessments for a user-selected tech stack.
- Analyze answers to identify strengths, weak concepts, and improvement potential.
- Persist user history so performance can be tracked over time.

The application includes:
- A React frontend (UI + charts + assessment workflow)
- A Node.js/Express backend (authentication + assessment engine + APIs)
- A Prolog rule base (expert-system style readiness logic)
- MongoDB persistence (users and historical results)

---

## 2) Problem Statement

Developers often know "some" technologies but struggle to measure project readiness objectively. This project addresses that by:
- Converting a chosen tech stack into an assessment.
- Scoring answers skill-by-skill.
- Showing concept-level gaps and potential score improvement.
- Persisting all attempts for profile analytics and growth tracking.

---

## 3) Tech Stack

### Frontend
- React (Vite)
- Recharts (visual analytics)
- Lucide React (icons)
- CSS (custom styling)

### Backend
- Node.js
- Express
- JWT authentication
- MongoDB Node Driver (`mongodb`)
- Tau-Prolog wrapper support

### Database
- MongoDB
- Default DB name: `ai_assessment`
- Collections: `users`, `results`

### Knowledge/Rules Layer
- Prolog rules in `prolog/project.pl`

---

## 4) High-Level Architecture

1. User logs in/registers from frontend.
2. Backend authenticates and issues JWT token.
3. User submits tech stack (example: `react, nodejs, mongodb`).
4. Backend returns question set per selected skill.
5. User answers assessment; frontend sends answers to backend.
6. Backend computes:
   - score per skill
   - wrong answers
   - concept gaps
   - prediction (max potential score)
7. Frontend displays result dashboard with charts and actionable insights.
8. Backend stores result in MongoDB.
9. Profile endpoint returns cumulative stats + history trend.

---

## 5) Folder Structure

```text
AI project/
  backend/
    server.js            # Express app and API routes
    db.js                # MongoDB connection + data access functions
    questions.js         # Question bank and question generation logic
    prolog-wrapper.js    # Tau-Prolog runner (expert-system bridge)
  frontend/
    src/
      App.jsx
      context/AuthContext.jsx
      components/
        Auth.jsx
        Navbar.jsx
        TechStackInput.jsx
        Assessment.jsx
        ResultsDashboard.jsx
        Profile.jsx
        Statistics.jsx
  prolog/
    project.pl           # Readiness and weak/strong skill rules
```

---

## 6) Frontend Module Explanation

### `App.jsx`
- Central app orchestration.
- Manages:
  - app view (`assessment`, `profile`, `statistics`)
  - assessment step (`input`, `assessment`, `results`)
- Calls backend APIs:
  - `/api/start-assessment`
  - `/api/analyze`
  - `/api/save-result`

### `AuthContext.jsx`
- Handles auth token lifecycle.
- Stores JWT token in `localStorage`.
- On reload, calls `/api/profile` to restore logged-in user state.

### `Assessment.jsx`
- Presents question-by-question UI.
- Has timer logic (60s per question).
- Records selected options and submits complete answers to parent.

### `ResultsDashboard.jsx`
- Displays:
  - total score
  - readiness badges
  - pass/fail per skill
  - concept gaps and recommendations
  - wrong answer review
  - chart: current vs predicted score

### `Profile.jsx`
- Fetches persistent user profile from backend.
- Shows cumulative stats:
  - total tests
  - correct/wrong count
  - overall accuracy
  - trend chart across attempts

---

## 7) Backend Module Explanation

### `server.js`
- Configures Express and CORS.
- Implements JWT auth middleware.
- Exposes core APIs for registration, login, profile, assessment start, analyze, and save result.
- Connects to MongoDB before starting the server.

### `db.js`
- MongoDB data-access layer.
- Functions:
  - `connectDB()`
  - `createUser(username, password)`
  - `authenticateUser(username, password)`
  - `saveResult(userId, resultData)`
  - `getUserProfile(userId)`
- Uses SHA-256 hashing for stored passwords.
- Creates indexes for performance and uniqueness.

### `questions.js`
- Large technology-wise concept/question bank.
- Returns skill-specific question list for requested stack.
- Each question object includes:
  - id
  - text
  - options
  - correct answer
  - explanation
  - concept label

### `prolog-wrapper.js`
- Converts JS data into Prolog facts.
- Loads rules from `prolog/project.pl`.
- Can infer:
  - weak skills
  - frontend/backend/full-stack readiness
  - recommendations
- Note: current API response in `server.js` uses direct JS-based readiness and marks Prolog integration as temporarily skipped.

---

## 8) Prolog Rule System (`prolog/project.pl`)

Defined rules:
- `threshold(12)` -> pass cutoff out of 15
- `weak_skill/1` and `good_skill/1`
- `frontend_ready`, `backend_ready`, `full_stack_ready`

Interpretation:
- If any skill in a role category is below threshold, that role readiness fails.
- Full-stack readiness requires both frontend and backend readiness.

---

## 9) Authentication and Security Flow

1. User registers/logs in.
2. Backend returns JWT containing user id and username.
3. Frontend sends token in `Authorization: Bearer <token>`.
4. Protected routes:
   - `/api/profile`
   - `/api/save-result`
5. Password storage:
   - stored as hash (`passwordHash`), not plain text.

Security note for viva:
- Current JWT secret is hard-coded and should be moved to environment variables in production.
- SHA-256 is functional but bcrypt/argon2 is recommended for stronger password protection in real deployments.

---

## 10) MongoDB Data Model

### `users` collection
```json
{
  "id": "uuid",
  "username": "string",
  "passwordHash": "string",
  "createdAt": "ISO date"
}
```

### `results` collection
```json
{
  "id": "uuid",
  "userId": "uuid",
  "date": "ISO date",
  "scores": {
    "react": 11,
    "nodejs": 9
  }
}
```

Indexes used:
- `users.username` unique
- `results.userId + date` compound index

---

## 11) API Endpoints

### `POST /api/register`
- Input: `{ username, password }`
- Output: `{ token, username }`

### `POST /api/login`
- Input: `{ username, password }`
- Output: `{ token, username }`

### `GET /api/profile` (protected)
- Output:
  - username
  - aggregated stats
  - historical accuracy timeline

### `POST /api/start-assessment`
- Input: `{ techStack }`
- Output:
  - normalized skills array
  - assessment questions grouped by skill

### `POST /api/analyze`
- Input: `{ answers, assessmentData }`
- Output:
  - scores
  - breakdown
  - concept gaps
  - predictions
  - wrong answer explanations
  - readiness value/object (implementation currently returns placeholder readiness value in response)

### `POST /api/save-result` (protected)
- Input: result payload (current frontend sends `scores`)
- Output: `{ success: true }`

---

## 12) End-to-End Execution Flow (for viva explanation)

1. User creates account/login.
2. JWT token stored in browser.
3. User enters tech stack.
4. Backend maps each skill to questions.
5. User completes timed test.
6. Backend evaluates every answer:
   - increments score for correct answers
   - records wrong answers with explanation
   - tracks concept-wise misses
7. Frontend renders dashboard with chart and skill guidance.
8. Backend stores scores in MongoDB.
9. Profile page reads historical results and computes overall analytics.

---

## 13) How to Run Locally

## Prerequisites
- Node.js + npm
- MongoDB running locally (`mongodb://127.0.0.1:27017`)

### Backend
```powershell
cd "C:\Users\asus\Desktop\AI project\backend"
npm install
$env:MONGODB_URI="mongodb://127.0.0.1:27017"
$env:MONGODB_DB_NAME="ai_assessment"
node server.js
```

Backend URL: `http://localhost:5000`

### Frontend
```powershell
cd "C:\Users\asus\Desktop\AI project\frontend"
npm install
npm run dev
```

Frontend URL (default): `http://localhost:5173`

---

## 14) Major Features

- User authentication and session persistence.
- Dynamic assessment by user-selected technologies.
- Timed question workflow.
- Skill-wise scoring and detailed correctness breakdown.
- Concept-level gap identification.
- Readiness badges (frontend/backend/full-stack).
- Downloadable report from result dashboard.
- User profile analytics and performance trend chart.
- MongoDB-based persistence for historical tracking.

---

## 15) Current Limitations

- JWT secret is hardcoded (should be env-based).
- Password hashing uses SHA-256 (bcrypt/argon2 preferred).
- `/api/analyze` currently returns a placeholder readiness value in response instead of full Prolog-driven output.
- Input validation and rate limiting can be strengthened for production.

---

## 16) Future Enhancements

- Replace SHA-256 with bcrypt/argon2.
- Add role-based admin dashboard to manage questions.
- Fully integrate Prolog inference in live `/api/analyze` response.
- Add adaptive difficulty (question selection based on previous performance).
- Add CI tests for API and frontend components.
- Dockerize full stack for easy deployment.

---

## 17) Viva Quick Questions and Model Answers

### Q1: Why did you choose MongoDB?
Because assessment data is semi-structured and can vary by selected skills; document schema in MongoDB handles this naturally and supports fast iteration.

### Q2: How is authentication implemented?
JWT-based stateless auth; token issued at login/register and verified in protected APIs.

### Q3: How do you identify skill gaps?
By checking wrong/unanswered questions concept-wise and aggregating missed concepts per skill.

### Q4: Where is business logic implemented?
Scoring and concept-gap logic is in backend `server.js`; persistence logic is isolated in `db.js`; expert rules are in Prolog `project.pl`.

### Q5: What is the role of Prolog here?
Prolog models readiness logic declaratively (`weak_skill`, `good_skill`, `full_stack_ready`) and can infer outcome using rule-based reasoning.

### Q6: How is profile analytics generated?
Historical results are fetched from MongoDB and aggregated into totals, accuracy percentage, and timeline points for charting.

---

## 18) Conclusion

DevPulse AI combines web development, database design, analytics, and expert-system concepts into one practical project. It not only evaluates developer knowledge but also gives actionable improvement guidance and tracks growth over time. This makes it a strong, explainable, and demo-friendly full-stack academic project.

#   S k i l l _ G a p _ A n a l y s i s _ a n d _ L e a r n i n g _ R e c o m m e n d a t i o n _ E n g i n e  
 