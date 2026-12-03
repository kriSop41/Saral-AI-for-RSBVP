# SARAL AI architecture

## Current implementation

The frontend and backend are separate applications in one repository. The Next.js App Router renders the landing page, dashboard, workspace, and settings screens. The dashboard sends PDF or image files to the FastAPI document-processing endpoint.

The FastAPI application is the HTTP boundary. It exposes `GET /api/health` and `POST /api/v1/documents/process`. Local CORS origins come from `SARAL_CORS_ORIGINS`, and the browser-facing API base URL is configured by `NEXT_PUBLIC_API_URL`.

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
                                          └── Pydantic response schemas
```

Uploads are capped at 20 MB and 50 pages by default. They are buffered temporarily and are not persisted. The dashboard lets the user select English or Hindi OCR; the service labels Devanagari text as Hindi and leaves other language values empty. RapidOCR downloads model files when first needed. The extraction pipeline has unit coverage, but OCR accuracy and Hindi OCR require a compatible ONNX Runtime and model downloads.

## Future AI services

Future API handlers should validate requests with Pydantic schemas and delegate work to focused services. Translation, summarization, and other model integrations can be added behind those services without coupling model code to the UI or HTTP layer. Services should report explicit errors and avoid exposing document contents in logs. Persistent storage, retention, and authentication remain later design decisions.

## Local development

Run the frontend at `http://localhost:3000` and the API at `http://localhost:8000`. The frontend environment example points to the API URL; the backend environment example allows the local frontend origin. Keep secrets and private documents out of version control.
