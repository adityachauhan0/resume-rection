# Resume-rection (Local-Only Stack)

This project is now configured to run fully local with:
- `Next.js` frontend
- `FastAPI` backend
- `Ollama` for local LLM inference
- `SQLite` for daily usage tracking

No Clerk, Supabase, or Gemini calls are used by the app runtime.

## Architecture

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8001`
- Ollama API: internal Docker network only (`http://ollama:11434`)

Frontend API calls use `next.config.ts` rewrites and are proxied to backend.

## Prerequisites

- Docker + Docker Compose

Set the model name with `OLLAMA_MODEL` if needed (default: `llama3.2:1b`).

## Run With Docker Compose

```bash
docker compose up --build
```

Open: `http://localhost:3000`

On first run, `ollama-init` automatically pulls the selected model into an internal Docker volume.

## Environment Variables

Local defaults are in `.env`:

```bash
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=llama3.2:1b
OLLAMA_FALLBACK_MODEL=llama3.2:1b
USAGE_DB_PATH=/tmp/usage.db
DAILY_LIMIT=5
UNLIMITED_USAGE=true
BACKEND_URL=http://127.0.0.1:8001
NEXT_TELEMETRY_DISABLED=1
```

`UNLIMITED_USAGE=true` disables the daily scan cap for local hosting.
`OLLAMA_FALLBACK_MODEL` is used if the primary model cannot run (for example due to memory limits).

Compose overrides backend networking internally to use `http://ollama:11434` and `http://backend:8001`.

## Notes On Offline Operation

- Runtime calls are local-only between Docker services.
- Ollama runs fully inside Docker and is not exposed on a host port.
- The model is stored in the `ollama_data` Docker volume.
- If Docker images, npm/pip artifacts, or the Ollama model are not cached yet, initial setup will need internet once.
