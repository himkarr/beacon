import { useCallback, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { isAxiosError } from "axios"
import { getScanJob, listScans, scanGithubRepository } from "../services/api"
import type { ScanJobResponse, ScanSummary } from "../services/api"
import ScanInput from "../components/ScanInput"
import Dashboard from "../components/Dashboard"
import ScanHistory from "../components/ScanHistory"

const POLL_INTERVAL_MS = 1000
const MAX_SCAN_POLLS = 300

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function errorMessage(err: unknown) {
  if (isAxiosError<{ detail?: string }>(err)) {
    return err.response?.data?.detail || err.message
  }
  return err instanceof Error ? err.message : "Something went wrong"
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const [url, setUrl] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<ScanJobResponse | null>(null)
  const [history, setHistory] = useState<ScanSummary[]>([])
  const [activeJobId, setActiveJobId] = useState<string | null>(null)

  const refreshHistory = useCallback(async () => {
    try {
      const response = await listScans(5)
      setHistory(response.data.scans)
    } catch {
      // History is a convenience. A failure here should not block scanning.
    }
  }, [])

  useEffect(() => {
    void refreshHistory()
  }, [refreshHistory])

  const pollJob = async (jobId: string) => {
    for (let attempt = 0; attempt < MAX_SCAN_POLLS; attempt++) {
      const job = await getScanJob(jobId)
      setResult(job.data)
      if (job.data.status === "COMPLETED") return
      if (job.data.status === "FAILED") throw new Error(job.data.error || "Scan failed")
      await sleep(POLL_INTERVAL_MS)
    }
    throw new Error("Scan timed out")
  }

  const analyze = async () => {
    const trimmed = url.trim()
    if (!trimmed) return

    try {
      setLoading(true)
      setError(null)
      setResult(null)

      const start = await scanGithubRepository(trimmed)
      setActiveJobId(start.data.job_id)
      await refreshHistory()
      await pollJob(start.data.job_id)
      await refreshHistory()
    } catch (err) {
      setError(errorMessage(err))
      await refreshHistory()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-xl font-semibold text-white">New scan</h1>
        <p className="text-sm text-[#6b6b70] mt-1">
          Paste a public GitHub repository URL. Beacon runs Semgrep, Gitleaks, Bandit and Trivy.
        </p>
      </header>

      <ScanInput url={url} loading={loading} onUrlChange={setUrl} onAnalyze={analyze} />

      {error && (
        <div className="mt-4 p-4 rounded-xl bg-red-500/5 border border-red-500/10 text-red-400 text-sm">
          {error}
        </div>
      )}

      {loading && !result && (
        <div className="flex items-center justify-center gap-3 mt-8 text-sm text-[#6b6b70]">
          <div className="w-4 h-4 border-2 border-[#52525b] border-t-white rounded-full animate-spin" />
          Scanning repository...
        </div>
      )}

      {result?.result && result.status === "COMPLETED" && (
        <section className="mt-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium text-[#d4d4d8]">
              {result.owner}/{result.repository}
            </h2>
            <button
              onClick={() => navigate(`/scans/${result.job_id}`)}
              className="text-xs text-[#a1a1aa] hover:text-white transition-colors cursor-pointer"
            >
              Open full scan
            </button>
          </div>
          <Dashboard
            summary={result.result.summary}
            findings={result.result.findings}
            ai={result.result.ai_analysis}
            aiError={result.result.ai_error}
          />
        </section>
      )}

      <ScanHistory
        scans={history}
        activeId={activeJobId}
        onSelect={scan => navigate(`/scans/${scan.job_id}`)}
      />
    </div>
  )
}
