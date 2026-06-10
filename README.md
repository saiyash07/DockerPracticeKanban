# 🗂️ DockerPracticeKanban

A full-stack **Kanban Task Board** built as a Docker learning project. Three services — React frontend, Express backend, and PostgreSQL database — all orchestrated with a single `docker compose` command.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Docker](https://img.shields.io/badge/docker-compose-2496ED?logo=docker&logoColor=white)
![Node](https://img.shields.io/badge/node-20--alpine-339933?logo=node.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/postgresql-15-4169E1?logo=postgresql&logoColor=white)
![Vite](https://img.shields.io/badge/vite-react-646CFF?logo=vite&logoColor=white)

---

## ✨ Features

- 📋 **Kanban Board** — Three columns: To Do, In Progress, Done
- 🖱️ **Drag & Drop** — Move tasks between columns, saves to database instantly
- ✏️ **Full CRUD** — Create, edit, and delete tasks via a glassmorphism modal
- 🎯 **Priority Levels** — High / Medium / Low with colour-coded badges
- 💾 **Data Persistence** — PostgreSQL data survives container restarts via Docker named volume
- 🔥 **Hot Reload** — Edit source code, see changes instantly without rebuilding
- 🌐 **Light Glassmorphism UI** — Frosted glass cards on a soft gradient background

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────────────┐
│                  Docker Network                      │
│                                                      │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  │
│  │  Frontend   │  │   Backend   │  │  Database   │  │
│  │ Vite React  │→ │   Express   │→ │ PostgreSQL  │  │
│  │  :3001      │  │   :5001     │  │   :5432     │  │
│  └─────────────┘  └─────────────┘  └─────────────┘  │
│                                          ↕           │
│                                   Named Volume       │
│                                    (pgdata)          │
└──────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
DockerPracticeKanban/
├── docker-compose.yml          # Orchestrates all 3 services
├── .env.example                # Copy to .env and fill in credentials
├── .gitignore
├── LICENSE
│
├── database/
│   └── init.sql                # Schema + seed data (auto-runs on first boot)
│
├── backend/
│   ├── Dockerfile
│   ├── server.js               # Express app entry point
│   ├── db.js                   # PostgreSQL connection pool
│   ├── routes/
│   │   └── tasks.js            # CRUD API routes
│   └── package.json
│
└── frontend/
    ├── Dockerfile
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── App.jsx             # State, API calls, drag-drop
        ├── index.css           # Glassmorphism design system
        └── components/
            ├── Board.jsx
            ├── Column.jsx      # Droppable column
            ├── TaskCard.jsx    # Draggable card
            └── TaskModal.jsx   # Create / Edit modal
```

---

## 🚀 Quick Start

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/DockerPracticeKanban.git
cd DockerPracticeKanban
```

### 2. Set up environment variables
```bash
cp .env.example .env
# Edit .env if you want to change the default credentials
```

### 3. Boot everything with one command
```bash
docker compose up --build
```

That's it! Open **http://localhost:3001** in your browser.

---

## 🔧 Docker Commands

| Command | What it does |
|---|---|
| `docker compose up --build` | Build images and start all 3 containers |
| `docker compose up --build -d` | Same but runs in background (detached) |
| `docker compose ps` | Check status of all containers |
| `docker compose logs -f` | Stream logs from all services |
| `docker compose logs -f backend` | Stream backend logs only |
| `docker compose stop` | Stop containers (preserves data) |
| `docker compose down` | Stop and remove containers (preserves volume) |
| `docker compose down -v` | ⚠️ Remove containers AND database volume |

---

## 🌐 API Endpoints

Base URL: `http://localhost:5001`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Health check |
| `GET` | `/api/tasks` | Get all tasks |
| `GET` | `/api/tasks/:id` | Get single task |
| `POST` | `/api/tasks` | Create new task |
| `PUT` | `/api/tasks/:id` | Update task (inc. drag & drop) |
| `DELETE` | `/api/tasks/:id` | Delete task |

### Example: Create a task
```bash
curl -X POST http://localhost:5001/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "My new task", "priority": "HIGH", "status": "TODO"}'
```

---

## 🐳 What I Learned (Docker Concepts)

| Concept | Where it's used |
|---|---|
| **Dockerfile** | `frontend/Dockerfile`, `backend/Dockerfile` — builds each service image |
| **docker-compose.yml** | Runs all 3 containers together, wires their network |
| **Named Volume** | `pgdata` — persists PostgreSQL data across restarts |
| **Health Check** | Compose waits for DB to be healthy before starting backend |
| **Service Networking** | Backend reaches DB via hostname `database`, not localhost |
| **Environment Variables** | Credentials passed via `.env` into containers |
| **Layer Caching** | `COPY package*.json` before `npm install` = faster rebuilds |

---

## 📦 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite 5, @hello-pangea/dnd |
| Backend | Node.js 20, Express 4, node-postgres (pg) |
| Database | PostgreSQL 15 (Alpine) |
| Container | Docker, Docker Compose |

---

## 📄 License

MIT © [Saiyash Poojari](https://github.com/YOUR_USERNAME)
