import { Link, NavLink, useNavigate } from "react-router-dom"
import { LogOut } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import Logo from "./Logo"

const navLink = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-1.5 rounded-md text-sm transition-colors ${
    isActive ? "bg-[#27272a] text-white" : "text-[#a1a1aa] hover:text-white"
  }`

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const signOut = () => {
    logout()
    navigate("/login")
  }

  return (
    <header className="border-b border-[#1e1e21] bg-[#0b0b0d]">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center gap-6">
        <Link to="/" className="flex items-center gap-2 text-white font-semibold">
          <Logo size="sm" />
          Beacon
        </Link>
        <nav className="flex items-center gap-1">
          <NavLink to="/" end className={navLink}>Dashboard</NavLink>
          <NavLink to="/history" className={navLink}>History</NavLink>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <span className="text-xs text-[#71717a] hidden sm:block">{user?.email}</span>
          <button
            onClick={signOut}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs text-[#a1a1aa] hover:text-white hover:bg-[#1e1e21] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </div>
    </header>
  )
}
