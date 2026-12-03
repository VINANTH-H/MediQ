# MediQ — AI-Powered Medical Appointment & Triage Platform

MediQ is a full-stack healthcare appointment booking platform built with **React**, **Node.js/Express**, and **MongoDB**, featuring an **agentic AI consultation assistant** powered by **Google Gemini**, **LangChain**, the **Model Context Protocol (MCP)**, and **Retrieval-Augmented Generation (RAG)** via **MongoDB Atlas Vector Search**.

Patients can describe their symptoms in natural language, receive intelligent specialty triage, browse real-time available specialists through interactive chat UI components, and complete bookings with Razorpay payment integration—all from a unified conversational interface, alongside dedicated portals for **Patients**, **Doctors**, and **Administrators**.

---

## Table of Contents

- [AI Architecture & Highlights](#-ai-architecture--highlights)
  - [1. Agentic Tool Calling via Model Context Protocol (MCP)](#1-agentic-tool-calling-via-model-context-protocol-mcp)
  - [2. RAG Symptom-to-Specialty Triage (MongoDB Atlas Vector Search)](#2-rag-symptom-to-specialty-triage-mongodb-atlas-vector-search)
  - [3. Conversational Memory & Slot-Filling Engine](#3-conversational-memory--slot-filling-engine)
  - [4. Server-Driven Generative UI Components](#4-server-driven-generative-ui-components)
- [Core Platform Features](#-core-platform-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [API Endpoints](#-api-endpoints)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Environment Variables](#environment-variables)
  - [Installation & Running Locally](#installation--running-locally)
  - [Seeding & Vector Index Setup](#seeding--vector-index-setup)

---

## 🧠 AI Architecture & Highlights

Unlike standard wrapper chatbots, MediQ's AI assistant (`Backend/controllers/ragController.js` + `Backend/mcpServer.js`) operates as a **stateful, tool-using agent** that separates LLM reasoning from database execution through an in-process **MCP Server**.

```
User Message (Natural Language)
       │
       ▼
┌──────────────────────────────────────────────────────────┐
│  Chat Controller (Backend/controllers/ragController.js)  │
│  • Sliding Window Memory (System Prompt + Last 6 msgs)   │
│  • Persistent Slot State (symptom, specialty, date, time)│
│  • LangChain + ChatGoogleGenerativeAI (gemini-flash-lite)│
└─────────────────────────┬────────────────────────────────┘
                          │ Tool Calls (Zod-validated)
                          ▼
┌──────────────────────────────────────────────────────────┐
│  MediQ MCP Server (Backend/mcpServer.js)                 │
│  Connected via InMemoryTransport (or stdio for CLI/IDE)  │
│                                                          │
│  Tools:                                                  │
│  ├─ update_slots           ├─ determine_specialty (RAG)  │
│  ├─ search_doctors         ├─ check_available_slots      │
│  ├─ generate_invoice       └─ book_appointment           │
└─────────────────────────┬────────────────────────────────┘
                          │
            ┌─────────────┴─────────────┐
            ▼                           ▼
┌───────────────────────┐   ┌──────────────────────────────┐
│ RAG Vector Pipeline   │   │ MongoDB (Doctors, Schedules, │
│ • gemini-embedding-2  │   │ Appointments, Conversations) │
│ • Atlas $vectorSearch │   └──────────────────────────────┘
│   (vector_index)      │
└───────────────────────┘
```

### 1. Agentic Tool Calling via Model Context Protocol (MCP)
MediQ implements a dedicated MCP server (`Backend/mcpServer.js`) using `@modelcontextprotocol/sdk`.
- **Dynamic Tool Discovery**: At runtime, the chat controller connects to the MCP server over `InMemoryTransport`, lists available tools, binds them to `ChatGoogleGenerativeAI` (`gemini-flash-lite-latest`) with **Zod** schemas, and dispatches tool executions back through `mcpClient.callTool(...)`.
- **Standalone Stdio Support**: `mcpServer.js` can also be executed directly via `StdioServerTransport` for external MCP-compatible clients.
- **Exposed MCP Tools**:
  - `update_slots` — Persists extracted `symptom`, `date`, and `time` into conversation memory as the user provides them.
  - `determine_specialty` — Invokes the RAG vector search pipeline to map free-text symptoms to the right medical specialty.
  - `search_doctors` — Queries approved doctors matching the specialty, date, and 1-hour time slot availability.
  - `check_available_slots` — Computes open vs. booked 1-hour slots for a specific doctor and date.
  - `generate_invoice` — Builds a consultation fee breakdown (base fee + 18% tax + total) for confirmation.
  - `book_appointment` — Validates slot availability and creates a scheduled appointment record.

### 2. RAG Symptom-to-Specialty Triage (MongoDB Atlas Vector Search)
Instead of brittle keyword `if/else` rules, symptom classification uses semantic vector search:
- **Embeddings**: Patient symptoms are embedded using Google's `gemini-embedding-2` model via `@langchain/google-genai` (`Backend/services/ragService.js`) and `@google/genai` (`Backend/services/embeddingService.js`).
- **Vector Search**: `Backend/services/vectorSearchService.js` runs a MongoDB Atlas `$vectorSearch` aggregation against the `KnowledgeBase` collection (`index: 'vector_index'`, `numCandidates: 10`, `limit: 1`) to find the closest clinical guidance entry and return its mapped specialty (e.g., *Orthopedic*, *Cardiologist*, *Dermatologist*, *ENT Specialist*, *Pediatrician*, *Neurologist*, *General Physician*).
- **Admin-Manageable Knowledge Base**: Admins can manage knowledge base rules directly from `/admin/kb-rules` (`AdminKnowledgeBase.jsx`), keeping triage adaptable without code changes.

### 3. Conversational Memory & Slot-Filling Engine
- **Persistent Conversations**: Every chat session is stored in MongoDB (`Backend/models/Conversation.js`) with `messages`, `slots` (`symptom`, `specialty`, `date`, `time`, `doctorId`), and auto-generated titles.
- **Sliding Window Context**: To keep latency and token usage low, the LLM receives the system prompt (with today's date and currently known `slots`) plus the **last 6 messages**.
- **Natural Date/Time Resolution & Guardrails**: The assistant accepts natural expressions like *"tomorrow"* or *"coming Saturday"* and converts them to `YYYY-MM-DD` and 1-hour slots (e.g., `10:00-11:00`). If a user gives only a broad period (*"morning"*, *"afternoon"*, *"evening"*), the controller detects the lack of a specific hour and prompts the user to pick an exact 1-hour slot before triggering doctor search.

### 4. Server-Driven Generative UI Components
When tool calls produce structured results, the backend attaches a `uiComponent` payload alongside the assistant's text reply so the React frontend (`ChatPage.jsx`, `MessageList.jsx`) renders interactive widgets inline:
- `doctor_carousel` (`DoctorCarousel.jsx`) — Renders matching specialists with ratings, experience, hospital, languages, and fee for one-click selection.
- `booking_invoice` (`BookingInvoice.jsx`) — Renders the itemized consultation summary and booking confirmation action.

---

## ✨ Core Platform Features

- **Patient Portal (`/user/*`)**
  - AI Triage & Booking Chat (`/user/chat`) with persistent conversation history sidebar
  - Doctor Directory & Profiles (`/user/doctors`, `/user/doctors/:id`)
  - Appointment Management (`/user/appointments`), ratings/reviews, and Razorpay payments
  - Profile management (`/user/profile`) and light/dark theme toggle
- **Doctor Portal (`/doctor/*`)**
  - Dashboard (`/doctor/dashboard`) for viewing scheduled appointments
  - Leave & availability management (`/doctor/leave`)
  - Profile & fee configuration (`/doctor/profile`)
- **Admin Portal (`/admin/*`)**
  - Admin Dashboard (`/admin/dashboard`)
  - Doctor onboarding & approval management (`/admin/doctors`)
  - AI RAG Knowledge Base management (`/admin/kb-rules`)
- **Authentication & Security**
  - JWT-based authentication (`protect`) and role-based access control (`restrictTo` for `user`, `doctor`, `admin`)
  - Password hashing with `bcryptjs` and request validation via `express-validator`

---

## 🛠 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **AI & Orchestration** | Google Gemini (`gemini-flash-lite-latest`, `gemini-embedding-2`), LangChain (`@langchain/core`, `@langchain/google-genai`, `@langchain/mongodb`), `@google/genai`, Model Context Protocol (`@modelcontextprotocol/sdk`), Zod |
| **Backend** | Node.js (ESM), Express 5, Mongoose 9, MongoDB Atlas Vector Search, JWT, `bcryptjs`, `express-validator`, Razorpay |
| **Frontend** | React 19, Vite 8, Redux Toolkit, React Router 7, Tailwind CSS 4, Axios |

---

## 📁 Project Structure

```text
MediQ-main/
├── Backend/
│   ├── config/db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── ragController.js          # AI chat loop, sliding window, MCP tool dispatch, UI payloads
│   │   ├── adminController.js        # Admin stats, doctor approval, KB management
│   │   ├── appointmentController.js  # Appointment CRUD & slot checks
│   │   ├── doctorController.js       # Doctor auth, profile, leaves
│   │   ├── paymentController.js      # Razorpay order & verification
│   │   ├── reviewController.js       # Doctor ratings & reviews
│   │   └── userController.js         # Patient auth & profile
│   ├── models/
│   │   ├── Conversation.js           # Chat history, slots, & inline uiComponent storage
│   │   ├── KnowledgeBase.js          # Medical specialty docs + vector embeddings
│   │   ├── Doctor.js                 # Doctor profiles, schedules, fees, status
│   │   ├── Appointment.js            # Bookings & status
│   │   ├── Review.js                 # Patient reviews
│   │   └── User.js                   # Patient/Admin accounts
│   ├── services/
│   │   ├── ragService.js             # Symptom embedding + specialty resolution
│   │   ├── embeddingService.js       # GoogleGenAI gemini-embedding-2 helper
│   │   ├── vectorSearchService.js    # MongoDB Atlas $vectorSearch aggregation
│   │   ├── conversationService.js    # Conversation persistence helpers
│   │   └── doctorService.js          # Specialty & slot availability filtering
│   ├── routes/                       # Express route definitions (/api/*)
│   ├── scripts/                      # seedDoctors.js, seedKnowledgeBase.js
│   ├── mcpServer.js                  # Standalone/in-process MCP Server & tool handlers
│   └── server.js                     # Express app entrypoint
└── Frontend/
    ├── src/
    │   ├── Admin/                    # AdminLayout, AdminDashboard, AdminDoctors, AdminKnowledgeBase
    │   ├── Doctor/                   # DoctorLayout, DoctorDashboard, DoctorProfile, DoctorLeave
    │   ├── User/                     # UserProfile
    │   ├── Components/               # DoctorCarousel, BookingInvoice, BookingModal, SideBar, etc.
    │   ├── Pages/                    # ChatPage, DoctorsPage, MyAppointmentsPage, Login/Signup, etc.
    │   ├── Slices/                   # Redux Toolkit slices (auth, chat, doctor, appointment, admin, user)
    │   └── api/axios.js              # Axios instance with JWT interceptor
    └── vite.config.js
```

---

## 🔌 API Endpoints

All routes are mounted in `Backend/server.js`:

| Prefix | Purpose |
| :--- | :--- |
| `/api/rag` | AI Chat (`POST /chat`) and conversation history (`GET /conversations`, `GET /conversations/:id`, `DELETE /conversations/:id`) |
| `/api/users` | Patient registration, login, and profile endpoints |
| `/api/doctors` | Doctor registration, login, listing, availability, and leave management |
| `/api/appointments` | Appointment booking, listing, and status updates |
| `/api/payments` | Razorpay payment order creation and verification |
| `/api/reviews` | Doctor ratings and reviews |
| `/api/admin` | Doctor approvals, dashboard metrics, and RAG knowledge base management |
| `/health` | Service health check (`GET /health`) |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB Atlas** cluster (required for `$vectorSearch` on the `KnowledgeBase` collection)
- **Google Gemini API Key** (`GEMINI_API_KEY`)
- **Razorpay** test/live credentials (for payment flows)

### Environment Variables

Create `Backend/.env` with:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_google_gemini_api_key
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

Optionally, create `Frontend/.env` to override the backend API base URL (defaults to `http://localhost:5000/api`):

```env
VITE_API_URL=http://localhost:5000/api
```

### Installation & Running Locally

1. **Start the Backend:**
   ```bash
   cd Backend
   npm install
   npm start
   ```

2. **Start the Frontend:**
   ```bash
   cd Frontend
   npm install
   npm run dev
   ```

### Seeding & Vector Index Setup

1. **Seed Doctors & Knowledge Base Embeddings:**
   ```bash
   cd Backend
   node scripts/seedDoctors.js
   node scripts/seedKnowledgeBase.js
   ```
   > `seedKnowledgeBase.js` generates embeddings for each specialty using `gemini-embedding-2` and stores them in the `KnowledgeBase` collection.

2. **Create the MongoDB Atlas Vector Search Index:**
   In MongoDB Atlas, create a Vector Search index named **`vector_index`** on the `knowledgebases` collection targeting the `embedding` field (matching `Backend/services/vectorSearchService.js`).
