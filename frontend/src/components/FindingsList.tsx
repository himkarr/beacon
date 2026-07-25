import { useState } from "react"
import type { Finding, AIAnalysis, AIFindingExplanation } from "../services/api"
import { ChevronDown, FileText } from "lucide-react"

interface FindingsListProps {
  findings: Finding[]
  ai: AIAnalysis | null
}

function severityValue(s: string): number {
  const order: Record<string, number> = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 }
  return order[s] ?? 99
}

function FindingRow({ finding, ai }: { finding: Finding; ai?: AIFindingExplanation }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="border-b border-[#1e1e21] last:border-0">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-white/[0.02] transition-colors cursor-pointer"
      >
        <span className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
          finding.severity === "CRITICAL" ? "border-red-500/30 bg-red-500/10 text-red-300" : "border-[#3f3f46] text-[#a1a1aa]"
        }`}>
          {finding.severity}
        </span>
        <span className="text-[10px] font-medium text-[#71717a] capitalize">
          {finding.tool}
        </span>
        <span className="flex-1 text-sm text-[#d4d4d8] truncate">{finding.title}</span>
        <span className="text-xs text-[#52525b] font-mono hidden md:block truncate max-w-[180px]">
          {finding.file}:{finding.line ?? "-"}
        </span>
        <ChevronDown className={`w-4 h-4 text-[#52525b] shrink-0 transition-transform ${expanded ? "rotate-180" : ""}`} />
      </button>
      {expanded && (
        <div className="px-4 pb-4 pt-0 pl-[76px] space-y-2">
          <p className="text-sm text-[#a1a1aa] leading-relaxed">{finding.message}</p>
          <div className="flex items-center gap-1.5 text-xs text-[#52525b] font-mono">
            <FileText className="w-3.5 h-3.5" />
            {finding.file}{finding.line ? `:${finding.line}` : ""}
          </div>
          {ai && (
            <div className="mt-3 pt-3 border-t border-[#1e1e21] space-y-2">
              <div>
                <span className="text-[10px] font-semibold text-[#a1a1aa] uppercase tracking-wider">Analysis</span>
                <p className="text-sm text-[#d4d4d8] mt-1 leading-relaxed">{ai.explanation}</p>
              </div>
              <div>
                <span className="text-[10px] font-semibold text-[#a1a1aa] uppercase tracking-wider">Fix</span>
                <p className="text-sm text-[#d4d4d8] mt-1 leading-relaxed">{ai.remediation}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-semibold text-[#6b6b70] uppercase tracking-wider">Priority</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#27272a] text-[#d4d4d8]">P{ai.priority}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function FindingsList({ findings, ai }: FindingsListProps) {
  const sorted = findings
    .map((finding, index) => ({ finding, index }))
    .sort((a, b) => severityValue(a.finding.severity) - severityValue(b.finding.severity))

  if (sorted.length === 0) {
    return (
      <div className="rounded-xl bg-[#141416] border border-[#1e1e21] p-8 text-center">
        <p className="text-sm text-[#52525b]">No findings detected</p>
      </div>
    )
  }

  return (
    <div className="rounded-lg bg-[#141416] border border-[#27272a] overflow-hidden">
      <div className="px-4 py-3 border-b border-[#1e1e21]">
        <span className="text-xs font-semibold text-[#6b6b70] uppercase tracking-wider">Findings ({findings.length})</span>
      </div>
      <div>
        {sorted.map(({ finding, index }) => (
          <FindingRow key={`${finding.file}:${finding.line}:${finding.title}`} finding={finding} ai={ai?.findings.find(a => a.finding_index === index)} />
        ))}
      </div>
    </div>
  )
}
