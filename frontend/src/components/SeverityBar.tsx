interface SeverityBarProps {
  severity: Record<string, number>
  total: number
}

const sevConfig: Record<string, { color: string; label: string }> = {
  CRITICAL: { color: "#f87171", label: "Critical" },
  HIGH: { color: "#a1a1aa", label: "High" },
  MEDIUM: { color: "#71717a", label: "Medium" },
  LOW: { color: "#52525b", label: "Low" },
}

export default function SeverityBar({ severity, total }: SeverityBarProps) {
  const levels = ["CRITICAL", "HIGH", "MEDIUM", "LOW"].filter(s => severity[s] > 0)

  return (
    <div className="p-3 rounded-lg bg-[#141416] border border-[#27272a]">
      <div className="text-[10px] font-semibold text-[#6b6b70] uppercase tracking-wider">Severity</div>
      <div className="mt-2.5 space-y-2">
        {levels.map(s => {
          const cfg = sevConfig[s]
          return (
            <div key={s}>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-medium" style={{ color: cfg.color }}>{cfg.label}</span>
                <span className="text-[#6b6b70]">{severity[s]}</span>
              </div>
              <div className="h-1.5 rounded-full bg-[#1e1e21] overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{ width: `${(severity[s] / total) * 100}%`, backgroundColor: cfg.color }} />
              </div>
            </div>
          )
        })}
        {levels.length === 0 && (
          <p className="text-xs text-[#52525b] text-center py-2">No severity data</p>
        )}
      </div>
    </div>
  )
}
