"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"

interface User {
  uid: string
  email: string
  displayName?: string
}

interface AuthContextType {
  user: User | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedUser = localStorage.getItem("auth_user")
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setLoading(false)
  }, [])

  const signIn = async (email: string, password: string) => {
    // Simple validation - in a real app, this would connect to your backend
    if (!email || !password) {
      throw new Error("Email and password are required")
    }

    // Check if user exists in localStorage
    const users = JSON.parse(localStorage.getItem("registered_users") || "[]")
    const existingUser = users.find((u: any) => u.email === email && u.password === password)

    if (!existingUser) {
      throw new Error("Invalid email or password")
    }

    const user: User = {
      uid: existingUser.uid,
      email: existingUser.email,
      displayName: existingUser.displayName,
    }

    setUser(user)
    localStorage.setItem("auth_user", JSON.stringify(user))
  }

  const signUp = async (email: string, password: string) => {
    if (!email || !password) {
      throw new Error("Email and password are required")
    }

    // Check if user already exists
    const users = JSON.parse(localStorage.getItem("registered_users") || "[]")
    const existingUser = users.find((u: any) => u.email === email)

    if (existingUser) {
      throw new Error("User already exists with this email")
    }

    // Create new user
    const newUser = {
      uid: Date.now().toString(),
      email,
      password, // In a real app, this would be hashed
      displayName: email.split("@")[0],
    }

    users.push(newUser)
    localStorage.setItem("registered_users", JSON.stringify(users))

    const user: User = {
      uid: newUser.uid,
      email: newUser.email,
      displayName: newUser.displayName,
    }

    setUser(user)
    localStorage.setItem("auth_user", JSON.stringify(user))
  }

  const logout = async () => {
    setUser(null)
    localStorage.removeItem("auth_user")
  }

  return <AuthContext.Provider value={{ user, loading, signIn, signUp, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
