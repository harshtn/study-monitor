# 📚 StudyPulse — Student Study Monitoring System

**Developed By:** Shubham Baxla & Harsh Raj

A full-stack MERN application to track study sessions, manage subjects, organize tasks, and visualize learning progress.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) + bcrypt |
| Styling | Custom CSS Design System (dark theme) |

---

## 📁 Project Structure

```
study-monitor/
├── backend/
│   ├── models/         # Mongoose schemas
│   │   ├── User.js
│   │   ├── Subject.js
│   │   ├── StudySession.js
│   │   └── Task.js
│   ├── routes/         # Express API routes
│   │   ├── auth.js
│   │   ├── subjects.js
│   │   ├── sessions.js
│   │   ├── tasks.js
│   │   ├── stats.js
│   │   └── students.js
│   ├── middleware/
│   │   └── auth.js     # JWT middleware
│   ├── server.js       # Express app entry point
│   └── .env            # Environment variables
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── context/
│       │   └── AuthContext.js
│       ├── pages/
│       │   ├── Login.js
│       │   ├── Register.js
│       │   ├── Dashboard.js
│       │   ├── Sessions.js
│       │   ├── Subjects.js
│       │   ├── Tasks.js
│       │   └── Analytics.js
│       ├── components/
│       │   └── Layout.js
│       ├── App.js
│       ├── index.js
│       └── index.css
│
└── README.md
```

---

## ⚡ Quick Setup

### Prerequisites
- Node.js 16+
- MongoDB (local or MongoDB Atlas)

### 1. Clone / set up the project
```bash
cd study-monitor
```

### 2. Backend Setup
```bash
cd backend
npm install

# Edit .env with your MongoDB URI
# MONGO_URI=mongodb://localhost:27017/study-monitor
# JWT_SECRET=your_secret_key
# PORT=5000

npm run dev  # or npm start
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm start
```

The app will run at **http://localhost:3000** (frontend) proxied to **http://localhost:5000** (backend).

---

## 🔌 API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register new student |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |

### Subjects
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/subjects` | Get all subjects |
| POST | `/api/subjects` | Create subject |
| PUT | `/api/subjects/:id` | Update subject |
| DELETE | `/api/subjects/:id` | Delete subject |

### Study Sessions
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/sessions` | Get sessions (filterable) |
| POST | `/api/sessions/start` | Start a session |
| PUT | `/api/sessions/:id/stop` | End a session |
| GET | `/api/sessions/active` | Get active session |
| DELETE | `/api/sessions/:id` | Delete session |

### Tasks
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/tasks` | Get all tasks |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update / complete task |
| DELETE | `/api/tasks/:id` | Delete task |

### Stats
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/stats/dashboard` | Dashboard stats (streak, weekly, subjects) |

### Members
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/members` | Retrieves all team members |
| GET | `/api/members/:id` | Fetch details of a single member using ID |
| POST | `/api/members` | Add a new member (with image upload) |

---

## 🎨 Features

### 👥 Team Members Management
- Built-in `/home` landing page serving as application entry point
- Add team members with profile images (stored locally in `backend/uploads`)
- View detailed list of all team members
- Dedicated Detail Page to view full profile data

### 🏠 Dashboard
- Greeting with today's study time
- 4-stat summary: today's hours, streak, tasks done, total hours
- Weekly bar chart progress
- Live study timer widget
- Subject breakdown with progress bars
- Pending task checklist

### ⏱️ Study Sessions
- Start/stop sessions with real-time timer
- Assign to subject
- End-of-session mood & productivity rating
- Session history with duration display
- Delete sessions

### 📚 Subjects
- Create subjects with icon, color, name, target hours
- Progress bar toward target hours
- Edit and delete subjects

### ✅ Tasks
- Create tasks with subject, priority, due date
- Filter by status (todo / in-progress / done / overdue)
- One-click toggle complete
- Overdue highlighting

### 📊 Analytics
- Weekly hours trend (area chart)
- Time allocation pie chart by subject
- Average study by day of week
- Productivity trend over sessions

---

## 🌐 Using MongoDB Atlas (Cloud)

1. Create a free cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Get your connection string
3. Update `.env`:
```
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/study-monitor
```

---

## 🔒 Security Notes

- Passwords hashed with bcrypt (salt rounds: 10)
- JWT tokens expire in 7 days
- All routes protected with auth middleware
- CORS configured for localhost:3000

---

## 🚢 Production Deployment

### Backend (e.g., Railway, Render)
```bash
# Set environment variables:
# NODE_ENV=production
# MONGO_URI=<your-atlas-uri>
# JWT_SECRET=<strong-secret>
npm start
```

### Frontend (e.g., Vercel, Netlify)
```bash
npm run build
# Set REACT_APP_API_URL if deploying separately
```

---

Built with ❤️ — StudyPulse helps you study smarter, not harder.
