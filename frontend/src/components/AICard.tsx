import type { AIAnalysis } from "../services/api"
import { Sparkles, ArrowRight } from "lucide-react"
import SecurityScore from "./SecurityScore"

interface AICardProps {
  ai: AIAnalysis
}

export default function AICard({ ai }: AICardProps) {
  const riskStyle = ai.risk_level === "CRITICAL" || ai.risk_level === "HIGH"
    ? "border-red-500/25 text-red-300"
    : "border-[#3f3f46] text-[#d4d4d8]"

  return (
    <div className="p-4 rounded-lg bg-[#141416] border border-[#27272a]">
      <div className="flex items-start gap-4 mb-4">
        <SecurityScore score={ai.security_score} />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#a1a1aa] shrink-0" />
            <span className="text-xs font-semibold text-[#a1a1aa] uppercase tracking-wider">AI analysis</span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-medium border ${riskStyle}`}>{ai.risk_level}</span>
          </div>
          <p className="text-sm text-[#d4d4d8] leading-relaxed mt-2">{ai.executive_summary}</p>
        </div>
      </div>
      {ai.top_recommendations.length > 0 && (
        <div className="pt-3 border-t border-[#27272a]">
          <span className="text-xs font-semibold text-[#6b6b70] uppercase tracking-wider">Recommendations</span>
          <ul className="mt-2 space-y-1.5">
            {ai.top_recommendations.map((r, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-[#d4d4d8]">
                <ArrowRight className="w-3.5 h-3.5 text-[#a1a1aa] mt-0.5 shrink-0" />
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
