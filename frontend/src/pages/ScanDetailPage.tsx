import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { isAxiosError } from "axios"
import { getScanJob } from "../services/api"
import type { ScanJobResponse } from "../services/api"
import Dashboard from "../components/Dashboard"
import { ArrowLeft } from "lucide-react"

const POLL_INTERVAL_MS = 1000
const MAX_SCAN_POLLS = 300

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export default function ScanDetailPage() {
  const { scanId } = useParams()
  const [result, setResult] = useState<ScanJobResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!scanId) return

    let cancelled = false

    const load = async () => {
      try {
        setLoading(true)

        for (let attempt = 0; attempt < MAX_SCAN_POLLS; attempt++) {
          const job = await getScanJob(scanId)
          if (cancelled) return

          setResult(job.data)
          if (job.data.status === "COMPLETED" || job.data.status === "FAILED") return

          await sleep(POLL_INTERVAL_MS)
        }

        throw new Error("Scan timed out")
      } catch (err) {
        if (cancelled) return
        setError(
          isAxiosError<{ detail?: string }>(err)
            ? err.response?.data?.detail || err.message
            : err instanceof Error
              ? err.message
              : "Unable to load the scan.",
        )
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()

    return () => {
      cancelled = true
    }
  }, [scanId])

  return (
    <div>
      <Link
        to="/history"
        className="inline-flex items-center gap-1.5 text-xs text-[#a1a1aa] hover:text-white transition-colors mb-5"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to history
      </Link>

      <header className="mb-6">
        <h1 className="text-xl font-semibold text-white">
          {result?.owner && result?.repository
            ? `${result.owner}/${result.repository}`
            : "Scan"}
        </h1>
        <p className="text-sm text-[#6b6b70] mt-1">Scan report and AI analysis.</p>
      </header>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/10 text-red-400 text-sm">
          {error}
        </div>
      )}

      {loading && !result && (
        <div className="flex items-center gap-3 text-sm text-[#6b6b70]">
          <div className="w-4 h-4 border-2 border-[#52525b] border-t-white rounded-full animate-spin" />
          Loading scan...
        </div>
      )}

      {result?.status === "FAILED" && (
        <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/10 text-red-400 text-sm">
          {result.error || "This scan failed."}
        </div>
      )}

      {result?.result && result.status === "COMPLETED" && (
        <Dashboard
          summary={result.result.summary}
          findings={result.result.findings}
          ai={result.result.ai_analysis}
          aiError={result.result.ai_error}
        />
      )}
    </div>
  )
}
