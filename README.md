# Beacon

![Beacon dashboard](frontend/public/beacon.png)

Beacon scans public GitHub repositories for security findings. It combines results from several scanners into one dashboard, groups them by severity, and can generate an AI summary with suggested fixes.

## Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS
- Backend: Python, FastAPI, Uvicorn
- Security tools: Semgrep, Gitleaks, Bandit, Trivy
- AI summary: Groq API (optional)

## Run locally

You need Node.js, Python 3.12+, and [uv](https://docs.astral.sh/uv/). The security tools are installed with the backend dependencies.

Start the backend in one terminal:

```bash
cd backend
uv sync
uv run uvicorn app.main:app --reload
```

The API runs at `http://127.0.0.1:8000`. API docs are available at `http://127.0.0.1:8000/docs`.

Start the frontend in another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` and paste a public GitHub repository URL.

## AI analysis

AI analysis is optional. To enable it, create `backend/.env` and add your Groq key:

```env
GROQ_API_KEY=your_key_here
```

Scanning still works without a key; only the AI summary is skipped.
