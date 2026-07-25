interface StatsGridProps {
  total: number
  severity: Record<string, number>
}

export default function StatsGrid({ total, severity }: StatsGridProps) {
  const levels = ["CRITICAL", "HIGH", "MEDIUM", "LOW"]

  return (
    <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-2">
      <div className="rounded-lg bg-[#141416] border border-[#27272a] px-4 py-3 flex flex-col justify-between">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-[#71717a]">Findings</div>
        <div className="mt-3">
          <div className="text-3xl font-semibold tracking-tight text-white">{total}</div>
          <div className="text-xs text-[#a1a1aa] mt-0.5">Total detected</div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {levels.map(sev => {
          const count = severity[sev] ?? 0
          const isCritical = sev === "CRITICAL"
          return (
            <div key={sev} className="rounded-lg bg-[#141416] border border-[#27272a] px-3 py-2">
              <div className={`text-sm font-semibold ${isCritical ? "text-red-400" : "text-[#e4e4e7]"}`}>{count}</div>
              <div className="text-[10px] uppercase tracking-wide text-[#71717a] mt-0.5">{sev}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
