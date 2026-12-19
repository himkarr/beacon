import type { ScanSummary } from "../services/api"
import { History, Loader2 } from "lucide-react"

interface ScanHistoryProps {
  scans: ScanSummary[]
  activeId: string | null
  onSelect: (scan: ScanSummary) => void
}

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

export default function ScanHistory({ scans, activeId, onSelect }: ScanHistoryProps) {
  if (scans.length === 0) return null

  return (
    <div className="mt-10 rounded-lg bg-[#141416] border border-[#27272a] overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-[#1e1e21]">
        <History className="w-3.5 h-3.5 text-[#71717a]" />
        <span className="text-xs font-semibold text-[#6b6b70] uppercase tracking-wider">Recent scans</span>
      </div>
      <ul>
        {scans.map(scan => (
          <li key={scan.job_id} className="border-b border-[#1e1e21] last:border-0">
            <button
              onClick={() => onSelect(scan)}
              className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/[0.02] transition-colors cursor-pointer ${
                activeId === scan.job_id ? "bg-white/[0.03]" : ""
              }`}
            >
              <span className="flex-1 min-w-0">
                <span className="block text-sm text-[#d4d4d8] truncate">
                  {scan.owner}/{scan.repository}
                </span>
                <span className="block text-[11px] text-[#52525b]">{formatDate(scan.created_at)}</span>
              </span>
              {scan.summary && (
                <span className="text-xs text-[#71717a] shrink-0">{scan.summary.total} findings</span>
              )}
              <span className={`flex items-center text-[10px] font-medium uppercase tracking-wide shrink-0 ${statusStyles[scan.status] ?? "text-[#71717a]"}`}>
                {scan.status === "RUNNING" && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                {scan.status}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
