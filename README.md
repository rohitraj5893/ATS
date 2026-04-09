<div align="center">

# 🤖 ATS Resume Analyzer & Job Matcher

### AI-Powered Resume Analysis SaaS Platform

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![Express](https://img.shields.io/badge/Express-4.x-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)

**Analyze your resume against ATS standards, get an ATS score, extract skills, receive actionable improvement suggestions, and discover matching job opportunities — all powered by AI.**

[Features](#-features) • [Tech Stack](#-tech-stack) • [Getting Started](#-getting-started) • [API Reference](#-api-reference) • [Architecture](#-architecture) • [Contributing](#-contributing)

</div>

---

## 📋 About The Project

**ATS Resume Analyzer** is a full-stack SaaS application that helps job seekers optimize their resumes for Applicant Tracking Systems (ATS). Most companies use ATS software to filter resumes before a human ever sees them — this tool helps you beat that filter.

Upload your resume (PDF or DOCX), and the platform will:
- 📊 Calculate your **ATS compatibility score** (0-100)
- 🛠️ Extract your **technical & soft skills** automatically
- ✅ Identify your resume's **strengths**
- ⚠️ Highlight **weaknesses** that could get you filtered out
- 💡 Provide **actionable suggestions** to improve your score
- 🎯 **Match you with relevant jobs** based on your skill profile

The AI analysis is powered by **OpenRouter** (supporting models like Qwen, Gemini, etc.), with a **smart local fallback** that ensures users always get results — even when the AI API is unavailable.

---

## ✨ Features

### 🔐 Authentication & Security
- JWT-based authentication with secure token management
- Password hashing with bcrypt (12 salt rounds)
- Protected API routes with middleware guards
- Helmet.js for HTTP security headers
- CORS configuration for cross-origin safety

### 📄 Resume Management
- Upload resumes in **PDF** or **DOCX** format (up to 10MB)
- Automatic text extraction using `pdf-parse` and `mammoth`
- View, manage, and delete uploaded resumes
- Unique file naming to prevent conflicts

### 🤖 AI-Powered Analysis
- **Dual-mode analysis**: AI API (OpenRouter) + Smart Local Fallback
- **ATS Score** (0-100) with detailed scoring breakdown
- **Skill Extraction** from 200+ tech skills across 10 categories
- **Strengths & Weaknesses** detection with specific examples
- **Personalized Suggestions** — not generic advice, tailored to YOUR resume
- **Per-user rate limiting** (5 AI calls/hour) to manage API costs
- **Response caching** — same resume won't be re-analyzed for 1 hour
- **Retry logic** with exponential backoff for API failures

### 🎯 Job Matching
- Skill-based job matching algorithm
- Relevance score calculation (skill overlap percentage)
- Job board with search, filter, and pagination
- Category and type filtering (Full-time, Remote, Internship, etc.)

### 📱 Responsive UI
- Modern dark theme with glassmorphism design
- Fully responsive — works on mobile, tablet, and desktop
- Hamburger menu for mobile navigation
- Animated score gauge component
- Toast notifications for user feedback
- Loading states and skeleton screens

---

## 🛠️ Tech Stack

### Backend
| Technology | Purpose |
|-----------|---------|
| **Node.js** | JavaScript runtime |
| **Express.js** | Web framework |
| **MongoDB Atlas** | Cloud database (Mongoose ODM) |
| **JWT** | Authentication tokens |
| **bcryptjs** | Password hashing |
| **Multer** | File upload handling |
| **pdf-parse** | PDF text extraction |
| **mammoth** | DOCX text extraction |
| **OpenAI SDK** | OpenRouter AI API client |
| **Helmet** | Security headers |
| **Morgan** | HTTP request logging |

### Frontend
| Technology | Purpose |
|-----------|---------|
| **React 19** | UI library |
| **Vite 8** | Build tool & dev server |
| **React Router v7** | Client-side routing |
| **Axios** | HTTP client |
| **React Hot Toast** | Toast notifications |
| **React Icons** | Icon library |
| **Vanilla CSS** | Custom styling (no framework) |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18 or higher — [Download](https://nodejs.org/)
- **MongoDB Atlas** account (free tier works) — [Sign Up](https://www.mongodb.com/atlas)
- **OpenRouter API key** (free, optional) — [Get Key](https://openrouter.ai/keys)

### Installation

**1. Clone the repository**
```bash
git clone https://github.com/YOUR_USERNAME/ats-resume-analyzer.git
cd ats-resume-analyzer
```

**2. Setup Backend**
```bash
cd server
npm install
```

**3. Configure Environment Variables**

Copy the example file and fill in your values:
```bash
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/ats-resume-analyzer
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRES_IN=7d
OPENROUTER_API_KEY=your-openrouter-api-key-here    # Optional — app works without it
OPENROUTER_MODEL=qwen/qwen3.6-plus:free
CLIENT_URL=http://localhost:5173
MAX_FILE_SIZE=10485760
```

> **Note:** The app works without `OPENROUTER_API_KEY` — it will use the smart local fallback analyzer. For enhanced AI-powered analysis, get a free key from [OpenRouter](https://openrouter.ai/keys).

**4. Seed the Job Database**
```bash
npm run seed
```

**5. Start the Backend Server**
```bash
npm start
# or for development with auto-reload:
npm run dev
```

**6. Setup Frontend** (in a new terminal)
```bash
cd client
npm install
npm run dev
```

**7. Open in Browser**
```
Frontend:  http://localhost:5173
Backend:   http://localhost:5000
Health:    http://localhost:5000/api/health
```

---

## 📡 API Reference

### Base URL: `http://localhost:5000/api`

### Authentication
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/auth/register` | Create new account | ❌ |
| `POST` | `/auth/login` | Login & get JWT token | ❌ |
| `GET` | `/auth/me` | Get current user profile | ✅ |
| `POST` | `/auth/logout` | Logout | ✅ |

### Resumes
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/resumes/upload` | Upload resume (PDF/DOCX) | ✅ |
| `GET` | `/resumes` | Get all my resumes | ✅ |
| `GET` | `/resumes/:id` | Get single resume | ✅ |
| `DELETE` | `/resumes/:id` | Delete resume + analysis | ✅ |

### Analysis
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/analysis/:resumeId` | Trigger AI analysis | ✅ |
| `GET` | `/analysis/:resumeId` | Get analysis for resume | ✅ |
| `GET` | `/analysis` | Get all my analyses | ✅ |
| `POST` | `/analysis/:resumeId/reanalyze` | Force re-analysis | ✅ |

### Jobs
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/jobs` | List all jobs (paginated) | ❌ |
| `GET` | `/jobs/:id` | Get single job | ❌ |
| `GET` | `/jobs/match/:analysisId` | Get matched jobs for analysis | ✅ |

### Example Request
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name": "Rohit", "email": "rohit@example.com", "password": "password123"}'

# Upload Resume
curl -X POST http://localhost:5000/api/resumes/upload \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "resume=@./my-resume.pdf"

# Analyze Resume
curl -X POST http://localhost:5000/api/analysis/RESUME_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### API Response Format
All API responses follow a consistent format:
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Descriptive message",
  "data": { }
}
```

---

## 🏗️ Architecture

```
ATS Project/
├── server/                          # ⚙️ Backend (Express.js + MongoDB)
│   ├── server.js                    # Entry point — starts server, connects DB
│   ├── seed.js                      # Seed job listings into database
│   ├── .env.example                 # Environment variables template
│   └── src/
│       ├── app.js                   # Express app (middleware + routes)
│       ├── config/
│       │   ├── env.js               # Environment config + validation
│       │   └── db.js                # MongoDB connection with retry
│       ├── models/
│       │   ├── User.model.js        # User schema (auth, bcrypt, JWT)
│       │   ├── Resume.model.js      # Resume metadata schema
│       │   ├── AnalysisResult.model.js  # AI analysis result schema
│       │   └── Job.model.js         # Job listing schema
│       ├── middleware/
│       │   ├── auth.middleware.js    # JWT authentication guard
│       │   ├── error.middleware.js   # Global error handler
│       │   ├── upload.middleware.js  # Multer file upload config
│       │   └── validate.middleware.js  # Request validation
│       ├── routes/
│       │   ├── auth.routes.js       # /api/auth/*
│       │   ├── resume.routes.js     # /api/resumes/*
│       │   ├── analysis.routes.js   # /api/analysis/*
│       │   └── job.routes.js        # /api/jobs/*
│       ├── controllers/             # Thin request handlers
│       │   ├── auth.controller.js
│       │   ├── resume.controller.js
│       │   ├── analysis.controller.js
│       │   └── job.controller.js
│       ├── services/                # Business logic layer
│       │   ├── ai.service.js        # AI analysis + smart fallback
│       │   ├── auth.service.js      # Register/Login logic
│       │   ├── resume.service.js    # PDF/DOCX parsing
│       │   └── job.service.js       # Job matching algorithm
│       ├── utils/
│       │   ├── ApiError.js          # Custom error class
│       │   ├── ApiResponse.js       # Standardized responses
│       │   └── cache.js             # In-memory TTL cache
│       └── data/
│           └── jobs.json            # Seed data for job board
│
├── client/                          # 🖥️ Frontend (React + Vite)
│   └── src/
│       ├── main.jsx                 # React entry point
│       ├── App.jsx                  # Router + providers
│       ├── index.css                # Design system + global styles
│       ├── api/
│       │   └── axios.js             # API client + interceptors
│       ├── context/
│       │   └── AuthContext.jsx      # Auth state management
│       ├── components/
│       │   ├── AppLayout.jsx        # Sidebar + Navbar layout
│       │   ├── Navbar.jsx           # Top navigation bar
│       │   ├── Sidebar.jsx          # Side navigation
│       │   ├── PrivateRoute.jsx     # Auth route guard
│       │   └── ScoreGauge.jsx       # Circular score display
│       └── pages/
│           ├── Landing.jsx          # Public homepage
│           ├── Login.jsx            # Login page
│           ├── Register.jsx         # Registration page
│           ├── Dashboard.jsx        # User dashboard
│           ├── Upload.jsx           # Resume upload
│           ├── Analyses.jsx         # Analysis history
│           ├── AnalysisDetail.jsx   # Detailed analysis view
│           └── Jobs.jsx             # Job board
│
└── .gitignore
```

### Design Pattern

The backend follows a **layered architecture**:

```
Request → Middleware → Route → Controller → Service → Model → Database
```

- **Controllers** are thin — they only handle HTTP request/response
- **Services** contain all business logic
- **Models** define data structure and database interactions
- **Middleware** handles cross-cutting concerns (auth, validation, errors)

---

## 🔑 Key Design Decisions

| Decision | Why |
|----------|-----|
| **Smart Local Fallback** | Users always get results even when AI API is down. The fallback uses regex-based skill extraction and heuristic scoring — not random numbers. |
| **Per-User Rate Limiting** | Free AI APIs have tight limits. 5 calls/user/hour prevents any single user from burning the quota. |
| **In-Memory Caching** | Same resume analysis is cached for 1 hour. Prevents redundant API calls and gives instant results on re-visits. |
| **Fat Services, Thin Controllers** | All business logic lives in services. Controllers just wire HTTP to services. Makes testing and maintenance easier. |
| **Standardized API Responses** | Every endpoint returns `{ success, statusCode, message, data }`. Frontend can handle all responses uniformly. |
| **Cascade Deletes** | Deleting a resume also deletes its analysis results. No orphaned data in the database. |

---

## 🌍 Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | `5000` | Server port |
| `NODE_ENV` | No | `development` | Environment mode |
| `MONGODB_URI` | **Yes** | — | MongoDB connection string |
| `JWT_SECRET` | **Yes** | — | Secret key for JWT signing |
| `JWT_EXPIRES_IN` | No | `7d` | JWT token expiry duration |
| `OPENROUTER_API_KEY` | No | — | OpenRouter API key (optional) |
| `OPENROUTER_MODEL` | No | `qwen/qwen3.6-plus:free` | AI model to use |
| `CLIENT_URL` | No | `http://localhost:5173` | Frontend URL for CORS |
| `MAX_FILE_SIZE` | No | `10485760` (10MB) | Max upload file size in bytes |

---

## 📜 Available Scripts

### Server (`/server`)
```bash
npm start          # Start production server
npm run dev        # Start dev server with nodemon (auto-reload)
npm run seed       # Seed job listings into MongoDB
```

### Client (`/client`)
```bash
npm run dev        # Start Vite dev server (port 5173)
npm run build      # Build for production
npm run preview    # Preview production build
npm run lint       # Run ESLint
```

---

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

---

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

---

## 👨‍💻 Author

**Rohit Kumar**

- GitHub: [@rohitkumars45124](https://github.com/rohitkumars45124)

---

<div align="center">

⭐ **If you found this project helpful, give it a star!** ⭐

</div>
