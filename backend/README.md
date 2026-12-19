# Beacon Backend

FastAPI backend for scanning public GitHub repositories with Semgrep, Gitleaks,
Bandit, and Trivy, normalizing and deduplicating findings, persisting scan
history in SQLite, and generating optional AI triage via the Groq API.

See the root [README](../README.md) for full architecture, workflow status, and
configuration details.

## Prerequisites

- Python 3.12+
- [uv](https://docs.astral.sh/uv/)
- Git
- External CLI binaries on `PATH`: **Gitleaks** and **Trivy** (`Semgrep` and
  `Bandit` are installed as Python dependencies via `uv sync`).

## Run locally

```bash
cp .env.example .env
uv sync
uv run uvicorn app.main:app --reload
```

The API runs at `http://127.0.0.1:8000`. Interactive documentation is available at
`http://127.0.0.1:8000/docs`.

## Run tests

```bash
uv run pytest -v
```

## Storage

Scans, findings, and users are stored in `backend/beacon.db` (SQLite) by default.
Override the connection string with the `DATABASE_URL` environment variable.
Local `.db` files are ignored by git.

## Auth

Scan endpoints require a Bearer token:

```http
POST /auth/register
POST /auth/login
GET  /auth/me
```

Both register and login accept:

```json
{ "email": "you@example.com", "password": "at-least-8-chars" }
```

and return:

```json
{
  "access_token": "...",
  "token_type": "bearer",
  "user": { "id": "...", "email": "you@example.com" }
}
```

A demo account (`demo@beacon.local` / `demo1234`) is seeded on first start when
`SEED_DEMO_ACCOUNT=true`. Always set a strong `JWT_SECRET` and disable demo
seeding outside local development.

## Endpoints

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/` | no | Basic status check |
| `GET` | `/health` | no | Health check |
| `POST` | `/auth/register` | no | Create an account |
| `POST` | `/auth/login` | no | Get a JWT token |
| `GET` | `/auth/me` | yes | Current user |
| `POST` | `/scan/github` | yes | Queue a scan |
| `GET` | `/scan/job/{job_id}` | yes | Poll a scan job |
| `GET` | `/scans` | yes | Current user's scan history (`limit`: 1–100, default 20) |

### Scan a repository

```http
POST /scan/github
Authorization: Bearer <token>
Content-Type: application/json

{ "github_url": "https://github.com/owner/repository" }
```

The scan runs in the background via FastAPI `BackgroundTasks`. Poll
`/scan/job/{job_id}` until `status` is `COMPLETED` or `FAILED`.

## Notes

- Only public HTTPS GitHub repository URLs are accepted.
- Cloned repositories are deleted after each scan in a `finally` block.
- Every scanner has a 600-second timeout (`SCAN_TIMEOUT_SECONDS`).
- Findings are normalized, deduplicated, and given a stable SHA-1 fingerprint.
- AI analysis is skipped gracefully if `GROQ_API_KEY` is unset or returns an error.
