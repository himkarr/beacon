import { useState, type FormEvent } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import { isAxiosError } from "axios"
import { useAuth } from "../context/AuthContext"
import Logo from "../components/Logo"

export default function RegisterPage() {
  const { user, register } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/" replace />

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)

    if (password.length < 8) {
      setError("Password must be at least 8 characters.")
      return
    }

    if (password !== confirm) {
      setError("Passwords do not match.")
      return
    }

    setLoading(true)

    try {
      await register(email, password)
      navigate("/")
    } catch (err) {
      setError(
        isAxiosError<{ detail?: string }>(err)
          ? err.response?.data?.detail || err.message
          : "Unable to create the account.",
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#070708] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <Logo />
          <h1 className="text-xl font-bold text-white mt-3">Create an account</h1>
          <p className="text-[#6b6b70] text-sm mt-1">Start scanning public repositories</p>
        </div>

        <form onSubmit={submit} className="rounded-xl bg-[#141416] border border-[#27272a] p-5 space-y-4">
          <label className="block">
            <span className="text-xs font-medium text-[#a1a1aa]">Email</span>
            <input
              type="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              className="mt-1.5 w-full px-3 py-2.5 bg-[#0b0b0d] border border-[#27272a] rounded-lg text-sm text-[#d4d4d8] focus:outline-none focus:border-[#71717a]"
              required
              autoFocus
            />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-[#a1a1aa]">Password</span>
            <input
              type="password"
              value={password}
              onChange={event => setPassword(event.target.value)}
              className="mt-1.5 w-full px-3 py-2.5 bg-[#0b0b0d] border border-[#27272a] rounded-lg text-sm text-[#d4d4d8] focus:outline-none focus:border-[#71717a]"
              required
            />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-[#a1a1aa]">Confirm password</span>
            <input
              type="password"
              value={confirm}
              onChange={event => setConfirm(event.target.value)}
              className="mt-1.5 w-full px-3 py-2.5 bg-[#0b0b0d] border border-[#27272a] rounded-lg text-sm text-[#d4d4d8] focus:outline-none focus:border-[#71717a]"
              required
            />
          </label>

          {error && (
            <p className="text-xs text-red-400 bg-red-500/5 border border-red-500/10 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-white text-[#09090b] text-sm font-medium hover:bg-[#e4e4e7] disabled:bg-[#1e1e21] disabled:text-[#52525b] transition-colors cursor-pointer"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="text-center text-xs text-[#6b6b70] mt-4">
          Already have an account?{" "}
          <Link to="/login" className="text-[#d4d4d8] hover:text-white underline underline-offset-2">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
