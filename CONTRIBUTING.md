# Contributing to Beacon

Thank you for considering contributing to Beacon! Whether you are fixing a bug,
adding a test, improving documentation, or proposing a new feature, your help is
appreciated.

By participating in this project, you agree to abide by our
[Code of Conduct](CODE_OF_CONDUCT.md).

## Table of Contents

- [Ways to Contribute](#ways-to-contribute)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Branch Naming Conventions](#branch-naming-conventions)
- [Commit Message Conventions](#commit-message-conventions)
- [Code Quality Expectations](#code-quality-expectations)
- [Testing Requirements](#testing-requirements)
- [Submitting a Pull Request](#submitting-a-pull-request)
- [Review Process](#review-process)
- [Reporting Bugs and Security Issues](#reporting-bugs-and-security-issues)

## Ways to Contribute

- **Report bugs:** Open an issue using the Bug Report template.
- **Suggest features:** Propose improvements using the Feature Request template.
- **Improve docs:** Clarify setup instructions, fix typos, or expand API docs using the Documentation template.
- **Write tests:** Expand `backend/tests/` or introduce frontend tests.
- **Pick up starter issues:** Look for issues labeled `good first issue` or `help wanted`.

## Getting Started

### 1. Fork and clone the repository

1. Click **Fork** on [github.com/himkarr/beacon](https://github.com/himkarr/beacon).
2. Clone your fork locally and add the original repository as `upstream`:

```bash
git clone https://github.com/<your-username>/beacon.git
cd beacon
git remote add upstream https://github.com/himkarr/beacon.git
```

### 2. Set up the development environment

Prerequisites:

- Python 3.12+
- [uv](https://docs.astral.sh/uv/)
- Node.js (with `npm`)
- Git
- Optional for full local scans: `gitleaks` and `trivy` on your `PATH`

Backend:

```bash
cd backend
cp .env.example .env
uv sync
uv run uvicorn app.main:app --reload
```

Frontend (in a second terminal):

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`. AI analysis is optional—you do not need a Groq API
key to work on scanning, normalization, persistence, or UI changes.

## Development Workflow

1. Sync your local `main` branch before starting new work:

```bash
git checkout main
git pull upstream main
```

2. Create a focused feature or fix branch from `main`.
3. Make the smallest change needed to solve the issue. Avoid unrelated
   refactoring in the same pull request.
4. Add or update tests and documentation when behavior changes.
5. Run the verification checks below before pushing.

## Branch Naming Conventions

Use lowercase, hyphen-separated branch names with a clear prefix:

- `feat/<short-description>` — new functionality (e.g., `feat/sarif-export`)
- `fix/<short-description>` — bug fixes (e.g., `fix/trivy-empty-output`)
- `docs/<short-description>` — documentation changes (e.g., `docs/api-examples`)
- `test/<short-description>` — adding or improving tests (e.g., `test/gitleaks-normalizer`)
- `refactor/<short-description>` — code cleanup without behavior changes
- `chore/<short-description>` — maintenance, dependencies, or CI updates

## Commit Message Conventions

Follow [Conventional Commits](https://www.conventionalcommits.org/) style so the
history stays readable:

```text
<type>: <short imperative summary>
```

Common types: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `security`.

Examples:

- `feat: add Gitleaks normalizer unit tests`
- `fix: handle empty stdout from Semgrep gracefully`
- `docs: clarify external scanner prerequisites`

Keep commits focused and avoid committing `.env` files, API keys, local
databases (`*.db`), or build artifacts.

## Code Quality Expectations

- Match the existing style and module organization in `backend/app/` and
  `frontend/src/`.
- **Backend (Python):**
  - Use type annotations for new public functions and Pydantic models for API
    payloads and structured data.
  - Handle external tool and network failures cleanly so one failing scanner or
    AI call does not crash the entire scan job.
  - Never interpolate untrusted input into shell commands; pass argument lists
    to `subprocess.run`.
- **Frontend (TypeScript/React):**
  - Keep TypeScript types in `frontend/src/services/api.ts` in sync with
    backend responses.
  - Ensure `npm run build` (`tsc -b && vite build`) passes cleanly.
  - Do not introduce new ESLint errors. *(Note: `npm run lint` currently has
    pre-existing errors in `AuthContext.tsx`, `DashboardPage.tsx`, and
    `HistoryPage.tsx`; contributions fixing those are welcome.)*
- **Dependencies:** Do not add new packages unless strictly necessary, and
  explain the tradeoff in your pull request description.

## Testing Requirements

Before opening a pull request, run the checks that apply to your changes:

### Backend

```bash
cd backend
uv run pytest -v
```

### Frontend

```bash
cd frontend
npm run build
npm run lint
```

If you change scanner parsing, normalization, deduplication, URL validation, or
authentication logic, include corresponding unit tests in `backend/tests/`.

## Submitting a Pull Request

1. Push your branch to your fork:

```bash
git push origin <your-branch-name>
```

2. Open a pull request against `main` on
   [github.com/himkarr/beacon](https://github.com/himkarr/beacon).
3. Complete the pull request template:
   - Summarize what changed and why.
   - Link any related issue (e.g., `Fixes #12`).
   - List the exact tests and checks you ran.
   - Call out any security considerations (especially for changes touching URL
     validation, git cloning, subprocess execution, auth, or secrets handling).
   - Attach screenshots for UI changes.

## Review Process

- Maintainers aim to review pull requests constructively and promptly, though
  review times vary based on availability.
- A reviewer may ask for smaller commits, added tests, clearer error handling,
  or documentation updates before merging.
- Once approved and automated CI checks pass, a maintainer will merge your pull
  request.

## Reporting Bugs and Security Issues

- **Bugs and feature requests:** Use the appropriate
  [GitHub Issue template](https://github.com/himkarr/beacon/issues/new/choose).
  Include clear reproduction steps, environment details (OS, Python, Node.js,
  scanner versions), and redact any secrets or personal tokens from logs.
- **Security vulnerabilities:** Do **not** open a public issue. Follow
  [SECURITY.md](SECURITY.md) instead.
