# SmartEdu — Smart Education for Rural Areas

A scalable, low-bandwidth-friendly education platform with AI-driven assistance, offline-first functionality, and resource tracking.

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite, Tailwind CSS 3, Zustand |
| Backend | Node.js + Express.js |
| Database | SQLite via Prisma ORM |
| AI Agent | Ollama (Qwen model) |

## 📋 Features

- **JWT Authentication** — Role-based access (Student, Teacher, Admin)
- **AI Study Assistant** — Chat with Qwen AI via Ollama, with offline fallback
- **Progress Tracker** — Track learning progress across resources
- **Smart Recommendations** — Resources suggested based on what you haven't started
- **Low Internet Mode** — Toggle to reduce bandwidth usage (hides images/videos)
- **Voice Input** — Speak your questions to the AI assistant
- **Teacher Panel** — Upload resources, track students, send announcements
- **Admin Dashboard** — Analytics charts, user management, system stats
- **Simple Mode** — AI responds in very simple language for low literacy learners

## ⚡ Quick Start

### Prerequisites
- Node.js 18+
- (Optional) Ollama with Qwen model for AI features

### 1. Setup Backend

```bash
cd server
npm install
npx prisma db push
node src/seed.js
npm run dev
```

Server runs on `http://localhost:3001`

### 2. Setup Frontend

```bash
cd client
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`

### 3. (Optional) Setup Ollama for AI

```bash
# Install Ollama from https://ollama.ai
ollama pull qwen2.5
ollama serve
```

If Ollama isn't running, the AI assistant will use built-in fallback responses.

## 🔑 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Student | student@school.edu | password123 |
| Teacher | teacher@school.edu | password123 |
| Admin | admin@school.edu | password123 |

## 📁 Project Structure

```
├── client/                  # React frontend (Vite)
│   ├── src/
│   │   ├── api/client.js    # Axios API layer
│   │   ├── store/store.js   # Zustand state management
│   │   ├── components/      # Layout component
│   │   └── pages/           # All page components
│   └── tailwind.config.js
│
├── server/                  # Express backend
│   ├── src/
│   │   ├── routes/          # API routes
│   │   ├── services/        # AI service (Ollama)
│   │   ├── middleware/      # Auth & error handling
│   │   └── seed.js          # Database seeder
│   └── prisma/schema.prisma
```

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| GET | `/api/resources` | List resources |
| POST | `/api/resources` | Create resource |
| PUT | `/api/resources/:id/progress` | Update progress |
| POST | `/api/ai/chat` | Chat with AI |
| GET | `/api/analytics/dashboard` | Admin stats |

## 📱 Low Internet Mode

Toggle "Low Data Mode" in the sidebar to:
- Hide images and videos
- Serve text-only UI
- Reduce bandwidth consumption

## 🤖 AI Agent

The AI assistant uses Ollama's Qwen model with:
- **Education-focused prompts** — Explains using rural life examples
- **Simple Mode** — For low literacy learners (very basic vocabulary)
- **Offline Fallback** — Built-in responses when Ollama is unavailable
- **Voice Input** — Speak questions using device microphone
