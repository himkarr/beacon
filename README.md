# Beacon

AI-assisted application security scanning and vulnerability remediation platform for public GitHub repositories.

Beacon runs multiple open-source security scanners against an isolated shallow clone of a target repository, normalizes and deduplicates the findings into a single schema, persists scan history in SQLite, and optionally generates plain-English triage summaries and remediation guidance using the Groq API.

> **Project status:** Early-stage open-source project. Automated multi-scanner scanning, finding normalization, deduplication, scan persistence, authentication, and optional AI-assisted triage are implemented. Isolated exploit validation, automated patch generation, regression testing, and exportable reports are planned on the [roadmap](#roadmap).

## Table of Contents

- [The Problem](#the-problem)
- [Overview and Objectives](#overview-and-objectives)
- [Features and Implementation Status](#features-and-implementation-status)
- [Architecture](#architecture)
- [Workflow](#workflow)
- [Technology Stack](#technology-stack)
- [Installation and Setup](#installation-and-setup)
- [Configuration](#configuration)
- [Usage](#usage)
- [Dashboard Preview](#dashboard-preview)
- [Project Structure](#project-structure)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [Security](#security)
- [License](#license)
- [Acknowledgements](#acknowledgements)

## The Problem

Running separate static analysis, secret scanning, and dependency auditing tools produces fragmented output across incompatible schemas, severity scales, and CLI formats. Developers—especially those without dedicated AppSec support—spend significant time deduplicating raw alerts, translating rule IDs into real risk, and deciding what to fix first.

## Overview and Objectives

Beacon aims to consolidate open-source security scanning into a single, developer-friendly web workflow with three primary objectives:

1. **Unified signal:** Run complementary scanners in one job and map all results onto a common schema and severity scale.
2. **Actionable triage:** Use an optional LLM pass to summarize overall risk, prioritize findings, and explain concrete remediation steps.
3. **Foundation for remediation:** Build a clean, extensible architecture that can grow into isolated validation, patch generation, and regression testing.

## Features and Implementation Status

Status reflects what is currently verified in the codebase:

- **Implemented** — working end-to-end in the repository today.
- **Partial** — core foundation exists, with documented limitations or incomplete wiring.
- **Planned** — not yet implemented in code.

| Capability | Status | Details |
| --- | --- | --- |
| Public GitHub URL validation | Implemented | Accepts HTTPS `github.com/<owner>/<repo>` URLs only (`backend/app/repository/parser.py`). |
| Isolated repository cloning | Implemented | Shallow clone (`depth=1`) per job under `backend/uploads/repos/`, removed in a `finally` block (`backend/app/repository/clone.py`). |
| Multi-scanner execution | Implemented | Runs Semgrep, Gitleaks, Bandit, and Trivy sequentially with a 600-second timeout per tool and per-scanner error isolation (`backend/app/scanner/manager.py`). |
| Finding normalization | Implemented | Maps raw JSON output into a unified `Finding` model and `CRITICAL` / `HIGH` / `MEDIUM` / `LOW` / `INFO` severities (`backend/app/scanner/normalizer.py`). |
| Deduplication & fingerprinting | Implemented | Removes duplicate findings using a SHA-1 fingerprint over `tool\|file\|line\|title` (`backend/app/scanner/dedupe.py`). |
| Optional AI triage & fix guidance | Implemented | Calls the Groq chat completions API (`llama-3.1-8b-instant` by default) to produce an executive summary, 0–100 score, risk level, top recommendations, and per-finding explanations (`backend/app/ai/service.py`). Degrades gracefully when unconfigured. |
| Authentication & scan isolation | Implemented | Email/password registration and login with PBKDF2-SHA256 hashing and HS256 JWT Bearer tokens; users can only view their own scans (`backend/app/auth/`). |
| Persistent scan history | Implemented | SQLite database (`backend/beacon.db`) storing users, scans, and findings, with stale `QUEUED`/`RUNNING` recovery on startup (`backend/app/shared/job_store.py`). |
| Web dashboard & history UI | Implemented | React dashboard with scan submission, Overview/Findings tabs, severity and tool breakdowns, AI analysis card, history table, and scan detail views (`frontend/src/`). |
| Background job execution | Partial | Uses in-process FastAPI `BackgroundTasks` rather than a distributed/persistent task queue. |
| Database portability & migrations | Partial | `DATABASE_URL` env var is supported in `backend/app/db.py`, but schema updates currently use a minimal SQLite-only helper rather than Alembic migrations. |
| Security report generation | Planned | In-browser scan viewing is implemented; downloadable PDF/SARIF/JSON exports are not yet built (`reportlab` is listed as a dependency but unused). |
| Isolated finding validation | Planned | Dynamic/sandboxed verification of reported findings is not yet implemented. |
| Automated patch generation | Planned | AI currently provides text remediation guidance; automated code diff/patch generation is not yet implemented. |
| Regression testing | Planned | Automated test execution to verify generated patches is not yet implemented. |
| Private repository scanning | Planned | Only public HTTPS GitHub repositories are currently supported. |

## Architecture

Beacon consists of a React single-page application communicating over HTTP/JSON with a FastAPI backend. Scan jobs execute asynchronously in the backend process, invoke local security scanner binaries against a temporary shallow clone, optionally call the Groq API for triage, and persist results to SQLite.

```mermaid
flowchart LR
    User["User (Browser)"] --> FE["React + Vite Frontend\n(localhost:5173)"]
    FE -- "REST API + JWT Bearer" --> API["FastAPI Backend\n(127.0.0.1:8000)"]

    API --> Auth["Auth Module\n(PBKDF2 + HS256 JWT)"]
    API --> DB[("SQLite Database\nbackend/beacon.db")]
    API --> BG["Background Task\nrun_scan_job"]

    BG --> Clone["GitPython Shallow Clone\nbackend/uploads/repos/"]
    Clone --> SM["ScanManager\n(600s timeout per tool)"]

    subgraph Scanners["Security Scanners"]
        Semgrep["Semgrep (SAST)"]
        Gitleaks["Gitleaks (Secrets)"]
        Bandit["Bandit (Python SAST)"]
        Trivy["Trivy (SCA, Secrets, Misconfig)"]
    end

    SM --> Scanners
    Scanners --> Norm["Normalizer & Deduper\n(SHA-1 Fingerprint)"]
    Norm --> AI["AI Service (Optional)\nGroq Chat Completions API"]
    AI --> DB
    Norm --> DB
```

## Workflow

The end-to-end target lifecycle for Beacon is listed below, with the current status of each stage:

1. **Repository input** *(Implemented)* — Authenticated user submits a public HTTPS GitHub URL via the UI or `POST /scan/github`. `parse_github_url` validates scheme, host (`github.com`), path depth, and allowed characters.
2. **Isolated source copy** *(Implemented)* — `clone_repository` performs a shallow clone (`depth=1`) into a unique directory (`backend/uploads/repos/<owner>-<repo>-<uuid>`). The directory is deleted in a `finally` block once the scan completes or fails.
3. **Security scanning** *(Implemented)* — `ScanManager.run` invokes Semgrep, Gitleaks, Bandit, and Trivy sequentially. Each subprocess has a 600-second timeout; individual scanner errors are captured without aborting the remaining scanners.
4. **Finding normalization** *(Implemented)* — Each scanner's JSON output is converted into the shared `Finding` Pydantic schema, normalized onto `CRITICAL`, `HIGH`, `MEDIUM`, `LOW`, and `INFO`, deduplicated by fingerprint, and summarized by severity and tool.
5. **AI-powered vulnerability triage** *(Implemented, optional)* — If `GROQ_API_KEY` is configured and findings exist, `analyze_findings` sends the findings and summary to Groq and validates the JSON response into `AIAnalysis`. If the key is unset or the provider errors, the scan still completes with `ai_error` recorded.
6. **Validation in an isolated environment** *(Planned)* — Verify exploitability or true-positive status in a sandboxed runtime before remediation.
7. **Patch generation** *(Planned)* — Generate reviewable code patches/diffs addressing confirmed findings.
8. **Regression testing** *(Planned)* — Run the target repository's test suite and re-scan patched code to confirm fixes without regressions.
9. **Security report generation** *(Planned)* — Export persisted findings and remediation status as downloadable reports (e.g., PDF, JSON, SARIF).

> **Note:** Beacon currently provides **read-only analysis and text remediation advice**. It does not modify target repositories, execute target code, or open pull requests.

## Technology Stack

### Application

- **Backend:** Python 3.12+, FastAPI, Uvicorn, SQLAlchemy 2, Pydantic v2, `pydantic-settings`, GitPython, `httpx`, PyJWT, `uv`, `pytest`
- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router v7, Axios, `lucide-react`, ESLint
- **Database:** SQLite by default (overrideable via `DATABASE_URL`)
- **AI provider (optional):** Groq API (`https://api.groq.com/openai/v1/chat/completions`)

### Security Tools

| Tool | Role | Installed via |
| --- | --- | --- |
| [Semgrep](https://semgrep.dev/) | Multi-language static analysis (`--config auto`) | Python dependency (`backend/pyproject.toml`) |
| [Bandit](https://bandit.readthedocs.io/) | Python static security analysis | Python dependency (`backend/pyproject.toml`) |
| [Gitleaks](https://github.com/gitleaks/gitleaks) | Secret detection | **External CLI binary** (must be on `PATH`) |
| [Trivy](https://trivy.dev/) | Dependency vulnerabilities, secrets, and misconfigurations (`vuln,secret,misconfig`) | **External CLI binary** (must be on `PATH`) |

## Installation and Setup

### Prerequisites

- **Python 3.12+**
- **[uv](https://docs.astral.sh/uv/)** (Python package and environment manager)
- **Node.js** (with `npm`)
- **Git** (used by GitPython to clone repositories)
- **Gitleaks** and **Trivy** CLI binaries on your `PATH` (not installed automatically by `uv sync`). Install them using your OS package manager or official release instructions:
  - [Gitleaks installation](https://github.com/gitleaks/gitleaks#installing)
  - [Trivy installation](https://trivy.dev/latest/getting-started/installation/)

If Gitleaks or Trivy is not installed, Beacon still runs Semgrep and Bandit and records the missing tool error in the scan result's `errors` map.

### 1. Clone the repository

```bash
git clone https://github.com/himkarr/beacon.git
cd beacon
```

### 2. Set up and run the backend

```bash
cd backend
cp .env.example .env
uv sync
uv run uvicorn app.main:app --reload
```

- API base URL: `http://127.0.0.1:8000`
- Interactive OpenAPI docs: `http://127.0.0.1:8000/docs`
- SQLite database is created automatically at `backend/beacon.db` on first start.

### 3. Set up and run the frontend

In a second terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

- Web UI: `http://localhost:5173`

> **CORS note:** The backend currently allows requests from `http://localhost:5173` (`backend/app/main.py`). Open the UI at `http://localhost:5173` rather than `http://127.0.0.1:5173` during local development.

## Configuration

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`. All variables have defaults except `GROQ_API_KEY`.

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GROQ_API_KEY` | No | `""` | Groq API key for optional AI analysis. Without it, scanning still works and AI analysis is skipped. |
| `GROQ_MODEL` | No | `llama-3.1-8b-instant` | Model identifier sent to the Groq chat completions endpoint. |
| `GROQ_MAX_TOKENS` | No | `8192` | Maximum completion tokens requested from Groq. |
| `JWT_SECRET` | Recommended | `dev-only-secret-change-me-before-deploying` | Secret key for signing HS256 JWT tokens. **Always replace this outside local development.** |
| `JWT_EXPIRE_DAYS` | No | `7` | Token lifetime in days. |
| `SEED_DEMO_ACCOUNT` | No | `true` | Seeds `demo@beacon.local` / `demo1234` on startup if not already present. Set to `false` to disable. |
| `DATABASE_URL` | No | `sqlite:///<repo>/backend/beacon.db` | SQLAlchemy database URL read directly from the process environment in `backend/app/db.py` (must be exported in the shell/runtime env, not only placed in `backend/.env`). |

### Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env` if your backend runs on a different URL.

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_API_BASE_URL` | No | `http://127.0.0.1:8000` | Base URL used by Axios in `frontend/src/services/api.ts`. |

Never commit `.env` files or API keys. Both `*.env` and `*.db` are excluded in `.gitignore`.

## Usage

### Web UI

1. Open `http://localhost:5173`.
2. Register a new account (passwords must be 8–128 characters), or sign in with the seeded demo account when `SEED_DEMO_ACCOUNT=true`:
   - Email: `demo@beacon.local`
   - Password: `demo1234`
3. Paste a public GitHub repository URL (for example, `https://github.com/himkarr/beacon`) and start a scan.
4. View the **Overview** tab (counts, severity distribution, scanner breakdown, optional AI analysis) and the **Findings** tab (expandable findings with file path, line number, and AI remediation when available).
5. Revisit past scans under **History** (`/history`) or `/scans/<scanId>`.

### API Endpoints

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/` | No | Basic backend running check |
| `GET` | `/health` | No | Health check |
| `POST` | `/auth/register` | No | Create an account and receive a JWT |
| `POST` | `/auth/login` | No | Authenticate and receive a JWT |
| `GET` | `/auth/me` | Bearer | Get current authenticated user |
| `POST` | `/scan/github` | Bearer | Queue a scan for a public GitHub repository |
| `GET` | `/scan/job/{job_id}` | Bearer | Poll scan status (`QUEUED`, `RUNNING`, `COMPLETED`, `FAILED`) and results |
| `GET` | `/scans?limit=20` | Bearer | List current user's scans (`limit` range: `1`–`100`) |

Example API scan request:

```bash
curl -X POST http://127.0.0.1:8000/scan/github \
  -H "Authorization: Bearer <your_jwt_token>" \
  -H "Content-Type: application/json" \
  -d '{"github_url": "https://github.com/himkarr/beacon"}'
```

### Verification Commands

Run backend unit tests:

```bash
cd backend
uv run pytest -v
```

Build the frontend (TypeScript type-check + Vite production bundle):

```bash
cd frontend
npm run build
```

Run frontend linting:

```bash
cd frontend
npm run lint
```

> Note: `npm run lint` currently reports pre-existing React Hooks / Fast Refresh ESLint errors in `AuthContext.tsx`, `DashboardPage.tsx`, and `HistoryPage.tsx`. See [CONTRIBUTING.md](CONTRIBUTING.md) for details.

## Dashboard Preview

![Beacon dashboard preview showing scan summary, scanner counts, and AI analysis](frontend/public/beacon.png)

*Screenshot captured from an earlier single-page UI layout scanning `https://github.com/himkarr/beacon`. The current app adds authentication, navigation, and scan history pages using the same dashboard components.*

## Project Structure

```text
beacon/
├── backend/
│   ├── app/
│   │   ├── ai/             # Groq API client, prompts, and Pydantic output schemas
│   │   ├── auth/           # Registration, login, JWT dependencies, demo seeding
│   │   ├── core/           # pydantic-settings configuration
│   │   ├── models/         # SQLAlchemy ORM models and Finding Pydantic model
│   │   ├── repository/     # GitHub URL parser, shallow clone, scan endpoints
│   │   ├── scanner/        # ScanManager, normalizer, dedupe, summary, tool wrappers
│   │   │   └── tools/      # Bandit, Gitleaks, Semgrep, Trivy subprocess wrappers
│   │   ├── shared/         # SQLite scan job store and stale-scan recovery
│   │   ├── db.py           # Engine, session factory, DB initialization
│   │   └── main.py         # FastAPI app, CORS, lifespan hooks, router wiring
│   ├── tests/              # pytest unit tests (normalizer, parser, security)
│   ├── .env.example        # Backend environment variable template
│   ├── pyproject.toml      # Python dependencies and pytest config
│   └── README.md           # Backend-specific API quick reference
├── frontend/
│   ├── public/             # Static assets including dashboard preview image
│   ├── src/
│   │   ├── components/     # Dashboard, FindingsList, AICard, Layout, Auth guards
│   │   ├── context/        # AuthContext (token state and login/register/logout)
│   │   ├── pages/          # Login, Register, Dashboard, History, ScanDetail
│   │   ├── services/       # Axios API client and TypeScript response types
│   │   └── App.tsx         # Client-side routing
│   ├── .env.example        # Frontend environment variable template
│   ├── package.json        # npm scripts and dependencies
│   └── README.md           # Frontend setup and script reference
├── .github/
│   ├── ISSUE_TEMPLATE/     # Bug report, feature request, and documentation forms
│   ├── workflows/          # GitHub Actions CI (backend tests + frontend build)
│   └── PULL_REQUEST_TEMPLATE.md
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
└── SECURITY.md
```

## Roadmap

Planned improvements based on the current architecture:

- **Code quality & contributor hygiene**
  - Resolve existing ESLint errors in the frontend and enforce linting in CI.
  - Add Python linting/formatting (e.g., Ruff) and expand unit/API test coverage.
  - Audit and prune unused dependencies in `backend/pyproject.toml` and `frontend/package.json`.
  - Remove unused starter template files and legacy commented-out code.
- **Reliability & security hardening**
  - Make CORS origins configurable via environment variables.
  - Enforce a non-default `JWT_SECRET` when running in non-development mode.
  - Harden repository cloning (e.g., disable hooks, enforce size/file limits, timeout handling).
  - Add Alembic migrations and optional PostgreSQL support.
  - Move scan execution from in-process `BackgroundTasks` to a durable worker queue.
- **Reporting & export**
  - Generate downloadable security reports (JSON, SARIF, and PDF).
- **Remediation pipeline (long-term)**
  - Isolated environment validation of findings to reduce false positives.
  - Automated patch generation with reviewable diffs.
  - Regression testing against repository test suites and re-scanning to verify fixes.

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request, and review our [Code of Conduct](CODE_OF_CONDUCT.md).

If you are new to the repository, look for issues labeled `good first issue` or `documentation`.

## Security

Please **do not** report security vulnerabilities through public GitHub issues.

See [SECURITY.md](SECURITY.md) for responsible disclosure guidelines and how to report a vulnerability privately.

## License

No open-source license file has been added to this repository yet. Until the maintainer selects and adds a `LICENSE` file, standard copyright applies and rights to reuse, modify, or distribute the code are not granted by default.

## Acknowledgements

Beacon builds on the following open-source projects and tools:

- [Semgrep](https://semgrep.dev/)
- [Bandit](https://bandit.readthedocs.io/)
- [Gitleaks](https://github.com/gitleaks/gitleaks)
- [Trivy](https://trivy.dev/)
- [FastAPI](https://fastapi.tiangolo.com/) and [SQLAlchemy](https://www.sqlalchemy.org/)
- [React](https://react.dev/), [Vite](https://vite.dev/), and [Tailwind CSS](https://tailwindcss.com/)
- [uv](https://docs.astral.sh/uv/)
