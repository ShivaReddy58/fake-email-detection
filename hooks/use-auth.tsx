"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

interface User {
  id: string
  email: string
  fullName?: string
}

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  signup: (email: string, password: string, fullName: string) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
  token: string | null
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedUser = localStorage.getItem("user")
    const storedToken = localStorage.getItem("token")
    if (storedUser && storedToken) {
      try {
        setUser(JSON.parse(storedUser))
        setToken(storedToken)
      } catch (err) {
        console.error("[v0] Failed to parse stored user:", err)
        localStorage.removeItem("user")
        localStorage.removeItem("token")
      }
    }
    setLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    if (!email || !password) {
      throw new Error("Email and password are required")
    }

    try {
      console.log("[v0] Logging in user:", email)
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Login failed")
      }

      const data = await response.json()
      const userData: User = {
        id: data.user.id,
        email: data.user.email,
        fullName: data.user.fullName,
      }
      
      setUser(userData)
      setToken(data.token)
      localStorage.setItem("user", JSON.stringify(userData))
      localStorage.setItem("token", data.token)
      console.log("[v0] User logged in successfully")
    } catch (err) {
      console.error("[v0] Login error:", err)
      throw err
    }
  }

  const signup = async (email: string, password: string, fullName: string) => {
    if (!email || !password || !fullName) {
      throw new Error("Email, password, and full name are required")
    }

    try {
      console.log("[v0] Registering user:", email)
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password, fullName }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Registration failed")
      }

      const data = await response.json()
      const userData: User = {
        id: data.userId,
        email: data.email,
        fullName: data.fullName,
      }
      
      // Register endpoint already returns token, no need to login again
      setUser(userData)
      setToken(data.token)
      localStorage.setItem("user", JSON.stringify(userData))
      localStorage.setItem("token", data.token)
      console.log("[v0] User registered and logged in successfully")
    } catch (err) {
      console.error("[v0] Signup error:", err)
      throw err
    }
  }

  const logout = () => {
    console.log("[v0] User logging out")
    setUser(null)
    setToken(null)
    localStorage.removeItem("user")
    localStorage.removeItem("token")
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
        isAuthenticated: !!user,
        token,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
