# SARAL AI

SARAL AI is a multilingual document intelligence platform concept for the RSBVP 2026–27 science exhibition theme, **AI for Better Life**. It aims to make important information easier to understand and more accessible across languages.

## Problem

People often face long, complex documents and language barriers when trying to find information they need. SARAL AI explores how document intelligence can make that experience simpler and more inclusive.

## Objectives

- Establish a clear, accessible foundation for a multilingual document workspace.
- Keep the web client and API independently runnable.
- Add AI capabilities in later phases behind well-defined backend services.

## Technology

- **Frontend:** Next.js 16, React 19, TypeScript, App Router, Tailwind CSS 4, ESLint, Lucide React
- **Backend:** Python, FastAPI, Uvicorn, Pydantic

## Architecture

The Next.js frontend serves the landing page and workspace routes. It communicates with the independent FastAPI backend over HTTP; the API base URL is configured with `NEXT_PUBLIC_API_URL`. Backend API routes are organized under `app/api/v1/` for future versioned endpoints, while the initial health check is available at `/api/health`.

```text
saral-ai/
├── frontend/      # Next.js application
├── backend/       # FastAPI application
├── docs/          # Architecture and project notes
├── .gitignore
├── README.md
└── LICENSE
```

## Setup

Requirements: Node.js 22 or later, npm, and Python 3.11 or later.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. `NEXT_PUBLIC_API_URL` points to the local backend.

### Backend

From the repository root:

```bash
cd backend
python -m venv .venv
# Activate the environment: source .venv/bin/activate (Windows: .venv\Scripts\activate)
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

The health check is at <http://localhost:8000/api/health>; interactive API docs are at <http://localhost:8000/docs>.

## Development checks

```bash
# frontend
cd frontend && npm run lint && npm run build

# backend (with the virtual environment active)
cd backend && pytest
```

## Repository structure

```text
frontend/src/app/       # Landing, dashboard, workspace, and settings routes
frontend/src/components # Shared workspace shell
backend/app/api/        # Versioned API router space
backend/app/core/       # Runtime configuration
backend/app/schemas/    # Pydantic response schemas
backend/app/services/   # Future service layer
backend/app/utils/      # Shared utilities
backend/tests/          # API checks
docs/                   # Architecture documentation
```

## Current status

The project foundation is in place: responsive UI routes, FastAPI health endpoint, local development configuration, and architecture documentation. Document processing, uploads, translation, summarization, persistence, and AI services are not implemented yet.
