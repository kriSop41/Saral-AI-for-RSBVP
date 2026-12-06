# SARAL AI

SARAL AI is a multilingual document intelligence platform concept for the RSBVP 2026–27 science exhibition theme, **AI for Better Life**. It aims to make important information easier to understand and more accessible across languages.

## Problem

People often face long, complex documents and language barriers when trying to find information they need. SARAL AI explores how document intelligence can make that experience simpler and more inclusive.

## Objectives

- Establish a clear, accessible foundation for a multilingual document workspace.
- Keep the web client and API independently runnable.
- Make text from PDFs and scans easier to review, with optional summaries by request.

## Technology

- **Frontend:** Next.js 16, React 19, TypeScript, App Router, Tailwind CSS 4, ESLint, Lucide React
- **Backend:** Python, FastAPI, Uvicorn, Pydantic, PyMuPDF, RapidOCR (ONNX Runtime)

## Architecture

The Next.js frontend serves the landing page and workspace routes. It communicates with the independent FastAPI backend over HTTP; the API base URL is configured with `NEXT_PUBLIC_API_URL`. Backend API routes are organized under `app/api/v1/`; the health check is available at `/api/health`.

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

Requirements: Node.js 22 or later, npm, and Python 3.11–3.14. The current ONNX Runtime release does not provide a Python 3.15 wheel.

OCR runs locally with English or Hindi (Devanagari) recognition models. RapidOCR downloads its model files the first time OCR is used; OCR requires network access for that first download. Uploads are temporarily buffered for processing and are not saved as project documents.

### Frontend

```bash
cd frontend
npm install
cp -n .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. `NEXT_PUBLIC_API_URL` points to the local backend.

### Backend

From the repository root:

```bash
cd backend
python3.14 -m venv .venv-ocr
# If needed: uv python install 3.14 && uv venv --python 3.14 .venv-ocr
# Activate: source .venv-ocr/bin/activate (Windows: .venv-ocr\Scripts\activate)
pip install -r requirements.txt
cp -n .env.example .env
uvicorn app.main:app --reload --env-file .env
```

Python 3.14 can also be installed with [uv](https://docs.astral.sh/uv/) using the command above. The separate `.venv-ocr` folder avoids replacing an existing environment created with an unsupported Python version.

The health check is at <http://localhost:8000/api/health>; interactive API docs are at <http://localhost:8000/docs>.

### Document processing

The dashboard accepts PDF, PNG, JPG, and JPEG files up to 20 MB. Choose English or Hindi for OCR. PDFs with at least 40 extractable characters on a page use PyMuPDF text extraction; sparse pages and uploaded images use RapidOCR. The API is `POST /api/v1/documents/process` with multipart fields `file` and optional `language` (`en` or `hi`). Documents are limited to 50 pages and rendered pages to 20 megapixels for OCR. Model files are fetched from RapidOCR's configured model host on first OCR use. The response labels Devanagari text as Hindi; other language values are left blank unless detected confidently.

### Optional summaries

After processing, a user can choose **Make a summary** or ask a question in the document chat. Only extracted text (up to 20,000 characters), the question, and a short recent conversation are sent to OpenAI after the user acts; the file itself is not sent. Chat instructions limit answers to the document, including explanations and translations of its content. The selected English or Hindi setting controls response language. OpenAI API use may have a cost. Add `OPENAI_API_KEY` to the local backend `.env` file to enable these tools; the key stays on the server and must never be committed. Without a key, uploads and text extraction continue to work and AI actions explain setup. `SARAL_OPENAI_MODEL` can select a model; the default is `gpt-6-luna`.

Uploaded files are not saved. The recent list contains filenames and page counts only while the dashboard is open. Hindi OCR can make mistakes; check results against the original page.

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

Phase 2 includes temporary document upload, page-level PDF extraction, English and Hindi OCR, page-by-page review, and optional OpenAI summaries after an explicit user action. Files and results are not stored. Hindi OCR may be inaccurate; summaries need the user's OpenAI API key and may incur API charges. Translation, chat, search across documents, and comparison are not implemented.
