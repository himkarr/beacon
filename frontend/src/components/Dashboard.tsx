import { useState } from "react"
import type { Finding, AIAnalysis } from "../services/api"
import AICard from "./AICard"
import StatsGrid from "./StatsGrid"
import SeverityBar from "./SeverityBar"
import ScannerList from "./ScannerList"
import FindingsList from "./FindingsList"

interface DashboardProps {
  summary: { total: number; severity: Record<string, number>; tools: Record<string, number> }
  findings: Finding[]
  ai: AIAnalysis | null
  aiError: string | null
}

export default function Dashboard({ summary, findings, ai, aiError }: DashboardProps) {
  const [tab, setTab] = useState<"overview" | "findings">("overview")

  return (
    <div className="space-y-4">
      <div className="inline-flex gap-1 rounded-lg border border-[#27272a] bg-[#121214] p-1">
        <button
          onClick={() => setTab("overview")}
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
            tab === "overview" ? "bg-[#27272a] text-white" : "text-[#a1a1aa] hover:text-white"
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setTab("findings")}
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
            tab === "findings" ? "bg-[#27272a] text-white" : "text-[#a1a1aa] hover:text-white"
          }`}
        >
          Findings ({findings.length})
        </button>
      </div>
      {tab === "overview" ? (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="space-y-3">
            <StatsGrid total={summary.total} severity={summary.severity} />
            <div className="grid gap-3 sm:grid-cols-2">
              <SeverityBar severity={summary.severity} total={summary.total} />
              <ScannerList tools={summary.tools} />
            </div>
          </div>
          <div>
            {ai && <AICard ai={ai} />}
            {aiError && (
              <div className="p-3 rounded-lg bg-red-500/5 border border-red-500/15 text-red-300 text-xs">
                AI unavailable: {aiError}
              </div>
            )}
          </div>
        </div>
      ) : (
        <FindingsList findings={findings} ai={ai} />
      )}
    </div>
  )
}
