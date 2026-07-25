interface SecurityScoreProps {
  score: number
}

export default function SecurityScore({ score }: SecurityScoreProps) {
  const r = 30
  const circumference = 2 * Math.PI * r
  const offset = circumference * (1 - score / 100)
  const color = score < 40 ? "#f87171" : "#d4d4d8"

  return (
    <div className="shrink-0 flex flex-col items-center">
      <div className="relative w-20 h-20">
        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 72 72">
          <circle cx="36" cy="36" r={r} fill="none" stroke="#1e1e21" strokeWidth="4" />
          <circle cx="36" cy="36" r={r} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round"
            strokeDasharray={circumference} strokeDashoffset={offset} />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-white">{score}</span>
      </div>
      <span className="text-[10px] text-[#6b6b70] mt-1">Score</span>
    </div>
  )
}
