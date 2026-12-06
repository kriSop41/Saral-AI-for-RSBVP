# SARAL AI architecture

## Current implementation

The frontend and backend are separate applications in one repository. The Next.js App Router renders the landing page, dashboard, workspace, and settings screens. The dashboard sends PDF or image files to the FastAPI document-processing endpoint.

The FastAPI application is the HTTP boundary. It exposes `GET /api/health`, `POST /api/v1/documents/process`, `POST /api/v1/documents/summarize`, and `POST /api/v1/documents/chat`. Local CORS origins come from `SARAL_CORS_ORIGINS`, and the browser-facing API base URL is configured by `NEXT_PUBLIC_API_URL`.

```text
Browser
  │ HTTPS / JSON
  ▼
Next.js frontend ── multipart upload ──► FastAPI backend
   ▲                                      │
   └──────── page-level JSON result ─────┤
                                          ├── versioned API route and validation
                                          ├── document processing service
                                          │    ├── PyMuPDF page text extraction
                                          │    └── RapidOCR for sparse pages/images
                                          ├── Pydantic request/response schemas
                                          └── optional summary service ──► OpenAI Responses API
```

Uploads are capped at 20 MB and 50 pages by default. They are buffered temporarily and are not persisted. The dashboard lets the user select English or Hindi OCR; the service labels Devanagari text as Hindi and leaves other language values empty. RapidOCR downloads model files when first needed. Hindi OCR can be inaccurate and should be checked against the original. The summary endpoint accepts extracted text only (maximum 20,000 characters), runs after the user requests it, and needs a server-side `OPENAI_API_KEY`. The app does not store documents or summary results.

## Future AI services

Future AI handlers should validate requests with Pydantic schemas and delegate work to focused services. Keep provider keys server-side and avoid logging document contents. Persistent storage, retention, authentication, translation, chat, and search remain later design decisions.

## Local development

Run the frontend at `http://localhost:3000` and the API at `http://localhost:8000`. The frontend environment example points to the API URL; the backend environment example allows the local frontend origin. Keep secrets and private documents out of version control.
