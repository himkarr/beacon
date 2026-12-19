import { useCallback, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { isAxiosError } from "axios"
import { listScans } from "../services/api"
import type { ScanSummary } from "../services/api"
import { RefreshCw } from "lucide-react"

const statusStyles: Record<string, string> = {
  COMPLETED: "text-emerald-400",
  RUNNING: "text-amber-400",
  QUEUED: "text-[#a1a1aa]",
  FAILED: "text-red-400",
}

function formatDate(value: string | null) {
  if (!value) return ""
  return new Date(value).toLocaleString()
}

export default function HistoryPage() {
  const navigate = useNavigate()
  const [scans, setScans] = useState<ScanSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await listScans(50)
      setScans(response.data.scans)
    } catch (err) {
      setError(
        isAxiosError<{ detail?: string }>(err)
          ? err.response?.data?.detail || err.message
          : "Unable to load scan history.",
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-white">Scan history</h1>
          <p className="text-sm text-[#6b6b70] mt-1">Every scan you have run, newest first.</p>
        </div>
        <button
          onClick={() => void load()}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#27272a] text-xs text-[#a1a1aa] hover:text-white transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-500/5 border border-red-500/10 text-red-400 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[#6b6b70]">Loading...</p>
      ) : scans.length === 0 ? (
        <div className="rounded-xl bg-[#141416] border border-[#1e1e21] p-8 text-center">
          <p className="text-sm text-[#52525b]">No scans yet. Run one from the dashboard.</p>
        </div>
      ) : (
        <div className="rounded-lg bg-[#141416] border border-[#27272a] overflow-hidden">
          <div className="grid grid-cols-[1fr_auto_auto_auto] gap-4 px-4 py-2.5 border-b border-[#1e1e21] text-[10px] font-semibold uppercase tracking-wider text-[#6b6b70]">
            <span>Repository</span>
            <span>Date</span>
            <span>Findings</span>
            <span>Status</span>
          </div>
          {scans.map(scan => (
            <button
              key={scan.job_id}
              onClick={() => navigate(`/scans/${scan.job_id}`)}
              className="w-full grid grid-cols-[1fr_auto_auto_auto] gap-4 px-4 py-3 text-left border-b border-[#1e1e21] last:border-0 hover:bg-white/[0.02] transition-colors cursor-pointer"
            >
              <span className="text-sm text-[#d4d4d8] truncate">
                {scan.owner}/{scan.repository}
              </span>
              <span className="text-xs text-[#71717a]">{formatDate(scan.created_at)}</span>
              <span className="text-xs text-[#a1a1aa]">{scan.summary?.total ?? "-"}</span>
              <span className={`text-[10px] font-medium uppercase tracking-wide ${statusStyles[scan.status] ?? "text-[#71717a]"}`}>
                {scan.status}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
