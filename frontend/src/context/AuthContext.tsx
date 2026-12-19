import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import {
  clearToken,
  getMe,
  getToken,
  loginUser,
  registerUser,
  setToken,
} from "../services/api"
import type { User } from "../services/api"

interface AuthContextValue {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!getToken()) {
      setLoading(false)
      return
    }

    getMe()
      .then(response => setUser(response.data))
      .catch(() => {
        clearToken()
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const login = async (email: string, password: string) => {
    const response = await loginUser(email, password)
    setToken(response.data.access_token)
    setUser(response.data.user)
  }

  const register = async (email: string, password: string) => {
    const response = await registerUser(email, password)
    setToken(response.data.access_token)
    setUser(response.data.user)
  }

  const logout = () => {
    clearToken()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider")
  }
  return context
}
