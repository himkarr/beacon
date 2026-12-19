# Beacon Frontend

React, TypeScript, Vite, and Tailwind CSS web interface for Beacon.

See the root [README](../README.md) for full project documentation and backend
setup.

## Prerequisites

- Node.js (with `npm`)
- A running Beacon backend at `http://127.0.0.1:8000` (or configured via
  `VITE_API_BASE_URL`)

## Run locally

```bash
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

## Configuration

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://127.0.0.1:8000` | Backend API base URL |

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check (`tsc -b`) and build the production bundle into `dist/` |
| `npm run lint` | Run ESLint across the project |
| `npm run preview` | Preview the production build locally |

## Routes

- `/login` — Sign in with an existing account
- `/register` — Create a new account
- `/` — Start a new scan, view the latest result, and see recent history *(protected)*
- `/history` — Browse past scans *(protected)*
- `/scans/:scanId` — View a full scan report and AI analysis *(protected)*
