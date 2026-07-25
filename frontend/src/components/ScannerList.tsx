interface ScannerListProps {
  tools: Record<string, number>
}

export default function ScannerList({ tools }: ScannerListProps) {
  return (
    <div className="p-3 rounded-lg bg-[#141416] border border-[#27272a]">
      <div className="text-[10px] font-semibold text-[#6b6b70] uppercase tracking-wider">Scanners</div>
      <div className="mt-2.5 space-y-2">
        {Object.entries(tools).sort(([a], [b]) => a.localeCompare(b)).map(([tool, count]) => (
          <div key={tool} className="flex items-center justify-between">
            <span className="text-xs text-[#a1a1aa] capitalize">
              {tool}
            </span>
            <span className="text-sm font-medium text-[#d4d4d8]">{count}</span>
          </div>
        ))}
        {Object.keys(tools).length === 0 && (
          <p className="text-xs text-[#52525b] text-center py-2">No scanner data</p>
        )}
      </div>
    </div>
  )
}
