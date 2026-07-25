import { Search, ArrowRight, Loader2 } from "lucide-react"

interface ScanInputProps {
  url: string
  loading: boolean
  onUrlChange: (url: string) => void
  onAnalyze: () => void
}

export default function ScanInput({ url, loading, onUrlChange, onAnalyze }: ScanInputProps) {
  return (
    <div className="flex gap-2">
      <div className="relative flex-1">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#52525b] pointer-events-none" />
        <input
          value={url}
          onChange={e => onUrlChange(e.target.value)}
          onKeyDown={e => e.key === "Enter" && !loading && onAnalyze()}
          placeholder="https://github.com/user/repository"
          className="w-full pl-10 pr-4 py-3 bg-[#141416] border border-[#27272a] rounded-lg text-[#d4d4d8] placeholder-[#52525b] focus:outline-none focus:border-[#71717a] transition-colors text-sm"
          disabled={loading}
          autoFocus
        />
      </div>
      <button
        onClick={onAnalyze}
        disabled={loading || !url.trim()}
        className="px-5 py-3 bg-white hover:bg-[#e4e4e7] disabled:bg-[#1e1e21] disabled:text-[#52525b] text-[#09090b] font-medium rounded-lg transition-all text-sm cursor-pointer disabled:cursor-not-allowed flex items-center gap-2 shrink-0"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
        {loading ? "Scanning" : "Analyze"}
      </button>
    </div>
  )
}
