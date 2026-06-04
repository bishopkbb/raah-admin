"use client"

/**
 * components/providers/AuthProvider.tsx — RAAH Admin
 *
 * Cookie-based auth. The NestJS backend sets an httpOnly session cookie
 * on successful login. We never store the token in JS.
 *
 * On mount: calls GET /auth/me to check if the session cookie is valid.
 * On login:  calls POST /auth/login with appContext: "super-admin".
 * On logout: calls POST /auth/logout to revoke the session server-side.
 *
 * Guards:
 *   - Only SUPER_ADMIN role may access this dashboard.
 *   - Any 401 from api.ts triggers logout automatically (handled here via
 *     a global fetch wrapper in lib/api.ts that throws ApiError(401)).
 */

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react"
import { useRouter, usePathname } from "next/navigation"
import { toast } from "sonner"
import api, { ApiError } from "@/lib/api"
import type { AuthUser, LoginPayload } from "@/types/auth.types"

// ─── Context shape ────────────────────────────────────────────────────────────

interface AuthContextValue {
  user:            AuthUser | null
  isAuthenticated: boolean
  isLoading:       boolean
  login:           (email: string, password: string) => Promise<void>
  logout:          () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

// ─── Mapper ──────────────────────────────────────────────────────────────────

function mapUser(raw: Record<string, unknown>): AuthUser {
  const firstName = String(raw.firstName ?? "")
  const lastName  = String(raw.lastName  ?? "")
  return {
    id:        String(raw.id        ?? ""),
    name:      raw.name ? String(raw.name) : `${firstName} ${lastName}`.trim() || "Admin",
    firstName,
    lastName,
    email:     String(raw.email     ?? ""),
    role:      String(raw.role      ?? "SUPER_ADMIN"),
    agencyId:  raw.agencyId ? String(raw.agencyId) : null,
    createdAt: String(raw.createdAt ?? ""),
  }
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const router   = useRouter()
  const pathname = usePathname()

  const [user,      setUser]      = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // ── Session check on mount ────────────────────────────────────────────────
  // Calls /auth/me — if the httpOnly cookie is valid the backend returns the
  // user profile. If not (401) we redirect to login silently.

  useEffect(() => {
    let cancelled = false

    const checkSession = async () => {
      try {
        const raw = await api.get<Record<string, unknown>>("/auth/me")
        if (cancelled) return
        const u = mapUser(raw)
        if (u.role !== "SUPER_ADMIN") {
          // Wrong role — clear and redirect
          await api.post("/auth/logout").catch(() => {})
          setUser(null)
          router.replace("/login")
          return
        }
        setUser(u)
      } catch (err) {
        if (cancelled) return
        // 401 = no valid session — redirect to login if on a protected route
        if (err instanceof ApiError && err.statusCode === 401) {
          setUser(null)
          if (!pathname.startsWith("/login")) {
            router.replace("/login")
          }
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    checkSession()
    return () => { cancelled = true }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── Login ─────────────────────────────────────────────────────────────────

  const login = useCallback(async (email: string, password: string) => {
    const payload: LoginPayload = {
      email,
      password,
      appContext: "super-admin",
    }

    const raw = await api.post<Record<string, unknown>>("/auth/login", payload)

    // The backend sets an httpOnly cookie automatically.
    // We just need to read the user from the response.
    const userRaw = (raw.user as Record<string, unknown>) ?? raw

    const u = mapUser(userRaw)

    if (u.role !== "SUPER_ADMIN") {
      // Wrong role — attempt to revoke the session immediately
      await api.post("/auth/logout").catch(() => {})
      throw new ApiError("Access denied. Only Super Admins can log in here.", 403)
    }

    setUser(u)
    toast.success(`Welcome back, ${u.firstName || u.name}!`)
    router.push("/admin/dashboard")
  }, [router])

  // ── Logout ────────────────────────────────────────────────────────────────

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout")
    } catch {
      // Swallow — we log out client-side regardless
    }
    setUser(null)
    toast.success("Logged out successfully.")
    router.replace("/login")
  }, [router])

  const value: AuthContextValue = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider")
  return ctx
}