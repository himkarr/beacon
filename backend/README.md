# Beacon Backend

FastAPI backend for scanning public GitHub repositories with Semgrep, Gitleaks,
Bandit and Trivy.

## Run locally

```bash
uv sync
uv run uvicorn app.main:app --reload
```

The API runs at `http://127.0.0.1:8000`. Interactive documentation is available at `/docs`.

## Storage

Scans and findings are stored in `backend/beacon.db` (SQLite). The file is
created automatically on first start and is ignored by git.

## Auth

Scan endpoints require a Bearer token.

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

A demo account (`demo@beacon.local` / `demo1234`) is seeded on first start.

## Endpoints

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | no | Health check |
| POST | `/auth/register` | no | Create an account |
| POST | `/auth/login` | no | Get a token |
| GET | `/auth/me` | yes | Current user |
| POST | `/scan/github` | yes | Queue a scan |
| GET | `/scan/job/{job_id}` | yes | Poll a scan |
| GET | `/scans` | yes | Your scan history |

### Scan a repository

```http
POST /scan/github
Authorization: Bearer <token>
Content-Type: application/json

{ "github_url": "https://github.com/owner/repository" }
```

The scan runs in the background. Poll `/scan/job/{job_id}` until `status` is
`COMPLETED` or `FAILED`.

## Notes

- Only public HTTPS GitHub repository URLs are accepted.
- Cloned repositories are deleted after each scan.
- Every scanner has a 600 second timeout.
- Findings are normalized, deduplicated and given a stable fingerprint.
