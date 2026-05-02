# 🚀 DevPulse AI  
### Skill Gap Analysis & Learning Recommendation Engine

---

## 📌 Overview
DevPulse AI is a full-stack web application that evaluates a developer’s skills and provides a detailed readiness report for frontend, backend, and full-stack roles.

It helps users:
- Identify weak concepts
- Measure skill level
- Track progress over time

---

## 🎯 Key Features
- 🔐 User Authentication (JWT-based)
- 🧠 Skill-based Assessments
- 📊 Visual Dashboard (charts & analytics)
- 📉 Weak Concept Identification
- 📈 Performance Tracking
- 💾 MongoDB Data Persistence
- ⚙️ Rule-based Readiness (Prolog)

---

## 🛠 Tech Stack

### Frontend
- React (Vite)
- Recharts
- CSS

### Backend
- Node.js
- Express.js
- JWT Authentication

### Database
- MongoDB

### AI / Logic Layer
- Prolog (Rule-based reasoning)

---

## 🏗 Project Structure
Full Stack project/
│
├── frontend/ # React UI
├── backend/ # Express server & APIs
├── prolog/ # Rule-based logic

---

## ⚙️ How It Works

1. User registers/logs in
2. Selects tech stack (React, Node.js, MongoDB, etc.)
3. Takes a timed assessment
4. Backend evaluates answers
5. System generates:
   - Skill scores
   - Weak areas
   - Readiness level
6. Results are stored in MongoDB
7. Dashboard shows analytics & history

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|---------|------------|
| POST | /api/register | Create account |
| POST | /api/login | Login |
| GET | /api/profile | User stats |
| POST | /api/start-assessment | Get questions |
| POST | /api/analyze | Analyze answers |
| POST | /api/save-result | Save results |

---

## 🗄 Database Schema

### Users
```json
{
  "id": "uuid",
  "username": "string",
  "passwordHash": "string"
}
{
  "userId": "uuid",
  "scores": {
    "react": 10,
    "nodejs": 8
  }
}