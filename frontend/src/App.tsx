import { useState } from "react"
import { isAxiosError } from "axios"
import { getScanJob, scanGithubRepository } from "./services/api"
import type { ScanJobResponse } from "./services/api"
import ScanInput from "./components/ScanInput"
import Dashboard from "./components/Dashboard"

const POLL_INTERVAL_MS = 1000
const MAX_SCAN_POLLS = 300

export default function App() {
  const [url, setUrl] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<ScanJobResponse | null>(null)

  const analyze = async () => {
    const trimmed = url.trim()
    if (!trimmed) return
    try {
      setLoading(true)
      setError(null)
      setResult(null)
      const start = await scanGithubRepository(trimmed)
      for (let attempt = 0; attempt < MAX_SCAN_POLLS; attempt++) {
        const job = await getScanJob(start.data.job_id)
        setResult(job.data)
        if (job.data.status === "COMPLETED") return
        if (job.data.status === "FAILED") throw new Error(job.data.error || "Scan failed")
        await new Promise(resolve => setTimeout(resolve, POLL_INTERVAL_MS))
      }
      throw new Error("Scan timed out")
    } catch (err: unknown) {
      const detail = isAxiosError<{ detail?: string }>(err)
        ? err.response?.data?.detail
        : err instanceof Error ? err.message : undefined
      setError(detail || "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#070708]">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <header className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white mb-3">
            <svg className="w-4.5 h-4.5 text-[#09090b]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white">Beacon</h1>
          <p className="text-[#6b6b70] text-sm mt-1">AI-powered security scanner for public repos</p>
        </header>
        <div className="max-w-2xl mx-auto">
          <ScanInput url={url} loading={loading} onUrlChange={setUrl} onAnalyze={analyze} />
        </div>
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
          <section className="mt-10 border-t border-[#27272a] pt-6">
            <Dashboard
              summary={result.result.summary}
              findings={result.result.findings}
              ai={result.result.ai_analysis}
              aiError={result.result.ai_error}
            />
          </section>
        )}
      </div>
    </div>
  )
}
