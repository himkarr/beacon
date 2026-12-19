interface LogoProps {
  size?: "sm" | "md"
}

export default function Logo({ size = "md" }: LogoProps) {
  const box = size === "sm" ? "w-6 h-6 rounded-md" : "w-9 h-9 rounded-lg"
  const icon = size === "sm" ? "w-3.5 h-3.5" : "w-4.5 h-4.5"

  return (
    <div className={`inline-flex items-center justify-center bg-white ${box}`}>
      <svg className={`${icon} text-[#09090b]`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    </div>
  )
}
