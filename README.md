# 🚀 TaskFlow — Enterprise Team Task Manager

TaskFlow is a production-grade, full-stack management platform engineered for modern teams. It combines **Real-time Collaboration**, **AI-Assisted Task Management**, and **Deep Productivity Analytics** into a sleek, **Glassmorphic UI**.

---

## 🌟 Core Modules & Detailed Features

### 🤖 1. AI Task Orchestration
Leveraging the **Google Gemini Pro** (with a built-in smart mock fallback), TaskFlow automates the most time-consuming part of management: documentation.
- **Smart Autofill**: Type a title like "Implement OAuth" and the AI generates a multi-step checklist, technical description, and acceptance criteria.
- **Contextual Prioritization**: Automatically sets task urgency (Low, Medium, High, Urgent) based on semantic analysis of the title.
- **Async Processing**: Integrated loading states with smooth UI transitions during generation.

### ⏱️ 2. Attendance & Workforce Analytics
A complete module for tracking employee presence and operational efficiency.
- **Bi-modal Attendance**: Simple Check-In/Check-Out flow with timestamp persistence.
- **Productivity Scoring**: Dynamically calculates productivity based on "Time Logged" vs "Tasks Completed" within the shift.
- **Shift Management**: Real-time tracking of active vs. inactive employees for managers.

### 💎 3. Premium Design System (Aesthetic Excellence)
The UI is designed to feel like a high-end SaaS product (Linear/Vercel style).
- **Glassmorphism 2.0**: Frosted glass effects achieved via `backdrop-filter: blur(12px)` and translucent `rgba` borders.
- **Animated Mesh Gradients**: CSS-based background animations that provide a dynamic, premium feel without compromising performance.
- **Framer Motion Orchestration**: Staggered list animations, spring-based modals, and `AnimatePresence` for fluid page routing.

### 📊 4. Real-time Collaboration Engine
Built on **Socket.io** for instant synchronization across team members.
- **Live Kanban**: Drag a task from "Pending" to "Completed", and every other team member sees it move instantly without a refresh.
- **In-App Notifications**: Real-time alerts for task assignments, mentions, and project updates.
- **Presence Indicators**: Visual feedback when tasks are being updated or worked on.

---

## 🛠️ Technical Architecture

### **Backend (Node.js/Express)**
- **Architecture**: Controller-Service-Repository pattern for clean separation of concerns.
- **Security**: 
  - **JWT (JSON Web Token)**: Stateless authentication with secure storage.
  - **RBAC**: Multi-level Role-Based Access Control (Admin, Project Manager, Member).
  - **Data Integrity**: `express-validator` for strict input sanitization.
  - **Security Headers**: `Helmet` and `CORS` protection.
- **Database**: **MongoDB** with optimized indexing on `status`, `dueDate`, and `assignedTo` fields.

### **Frontend (React/Vite)**
- **State Management**: React Context API for Auth, Sockets, and Global UI states.
- **Routing**: `React Router 7` with protected route wrappers.
- **Charts**: `Recharts` for high-performance SVG-based analytics.

---

## 📡 Comprehensive API Documentation

### **🔐 Authentication**
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/v1/auth/signup` | Create a new account | Public |
| `POST` | `/api/v1/auth/login` | Authenticate & get token | Public |
| `GET` | `/api/v1/auth/me` | Get current user profile | Private |

### **📝 AI Assistant**
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/v1/ai/generate-task` | Generate AI task metadata | Private |

### **📅 Attendance**
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/v1/attendance` | Toggle Check-in/Check-out | Private |
| `GET` | `/api/v1/attendance` | View personal history | Private |
| `GET` | `/api/v1/attendance/productivity` | View productivity stats | Private |

### **📁 Projects**
| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| `GET` | `/api/v1/projects` | List all projects | Member+ |
| `POST` | `/api/v1/projects` | Create a project | Admin |
| `PUT` | `/api/v1/projects/:id` | Edit project details | Admin |
| `POST` | `/api/v1/projects/:id/members` | Add user to project | Admin |

### **✅ Tasks**
| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| `GET` | `/api/v1/tasks` | Get tasks with filters | Member+ |
| `POST` | `/api/v1/tasks` | Create task | Admin |
| `PATCH` | `/api/v1/tasks/:id/status` | Update Kanban status | Member+ |
| `POST` | `/api/v1/tasks/:id/toggle-timer` | Track time on task | Member+ |
| `POST` | `/api/v1/tasks/:id/attachments` | Upload file to task | Member+ |

---

## 📦 Project Structure & Organization

```bash
team-task-manager/
├── client/                      # FRONTEND (React 19 + Vite)
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/          # Sidebar, Navbar, Page Containers
│   │   │   └── ui/              # Glass Cards, Buttons, Modals
│   │   ├── context/             # Global State (Auth, WebSockets)
│   │   ├── pages/               # Feature Pages (Kanban, Analytics)
│   │   ├── services/            # Axios API Interceptors
│   │   └── hooks/               # Custom Logic (useTimer, useSocket)
├── server/                      # BACKEND (Node.js + Express)
│   ├── controllers/             # Request Handlers
│   ├── middleware/              # Auth, RBAC, Validation, Error
│   ├── models/                  # Mongoose Schemas (6 Models)
│   ├── routes/                  # API Endpoint Definitions
│   ├── services/                # AI, Attendance, File Upload Logic
│   └── seed.js                  # Database Population Script
```

---

## 👤 Author
**Priyanshu Kumar**

---

## 📄 License
This project is licensed under the MIT License.
