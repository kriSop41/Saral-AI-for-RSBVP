# SARAL AI architecture

## Current foundation

The frontend and backend are separate applications in one repository. The Next.js App Router renders the landing page and the initial dashboard, workspace, and settings screens. The UI is a product foundation only; it does not claim that document or AI operations are available.

The FastAPI application is the HTTP boundary. It currently exposes `GET /api/health` and has a versioned API router location at `app/api/v1/`. Local CORS origins come from `SARAL_CORS_ORIGINS`, and the browser-facing API base URL is configured by `NEXT_PUBLIC_API_URL`.

```text
Browser
  │ HTTPS / JSON
  ▼
Next.js frontend ───── HTTP ─────► FastAPI backend
                                      │
                                      ├── API routes (versioned)
                                      ├── Pydantic schemas
                                      ├── Services (future)
                                      └── Utilities and configuration
```

## Future AI services

Future API handlers should validate requests with Pydantic schemas and delegate work to focused services. Document extraction, language processing, and other model integrations can then be added behind those services without coupling model code to the UI or HTTP layer. Services should report explicit errors and avoid exposing document contents in logs. Upload storage, retention, authentication, model providers, and processing flows remain design decisions for later phases.

## Local development

Run the frontend at `http://localhost:3000` and the API at `http://localhost:8000`. The frontend environment example points to the API URL; the backend environment example allows the local frontend origin. Keep secrets and private documents out of version control.
