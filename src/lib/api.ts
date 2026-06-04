/**
 * lib/api.ts — RAAH Admin
 *
 * THE ONLY FILE that calls fetch. Nothing else in the codebase touches fetch directly.
 *
 * Auth: httpOnly cookies — credentials: "include" on EVERY request.
 * No token is ever stored in localStorage, sessionStorage, or JS memory.
 * The browser sends the session cookie automatically on every request.
 *
 * Error shape: all errors normalised to { message: string, statusCode: number }
 * so components never need to write error.response?.data?.message chains.
 */

const BASE = process.env.NEXT_PUBLIC_API_URL ?? ""

if (!BASE && typeof window === "undefined") {
  // Only warn server-side at build time — not in the browser
  console.warn("[RAAH] NEXT_PUBLIC_API_URL is not set.")
}

// ─── Types ────────────────────────────────────────────────────────────────────

type RequestOptions = {
  /** Query params — undefined/null/empty-string values are omitted automatically */
  params?: Record<string, string | number | boolean | undefined | null>
}

export class ApiError extends Error {
  statusCode: number
  constructor(message: string, statusCode: number) {
    super(message)
    this.name  = "ApiError"
    this.statusCode = statusCode
  }
}

// ─── Core request ─────────────────────────────────────────────────────────────

async function request<T>(
  method:  string,
  path:    string,
  body?:   unknown,
  options?: RequestOptions
): Promise<T> {
  const url = new URL(`${BASE}${path}`)

  // Omit params that are empty string, null, or undefined
  if (options?.params) {
    Object.entries(options.params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") {
        url.searchParams.set(k, String(v))
      }
    })
  }

  const isFormData = body instanceof FormData

  const res = await fetch(url.toString(), {
    method,
    credentials: "include",          // ALWAYS — sends httpOnly session cookie
    headers: isFormData
      ? undefined                    // Let browser set multipart boundary
      : { "Content-Type": "application/json", Accept: "application/json" },
    body: body
      ? isFormData
        ? body
        : JSON.stringify(body)
      : undefined,
  })

  // 204 No Content — return empty object
  if (res.status === 204) return {} as T

  // Parse JSON (or fall back to empty object if body is empty)
  let data: unknown
  try {
    data = await res.json()
  } catch {
    data = {}
  }

  if (!res.ok) {
    const d = data as Record<string, unknown>

    // NestJS validation error shape: { message: string[], error, statusCode }
    let message: string
    if (Array.isArray(d?.message)) {
      message = (d.message as string[]).join(" ")
    } else {
      message = (d?.message as string) ?? `HTTP ${res.status}`
    }

    // 401 — handled globally by the AuthProvider listener, but still throw
    throw new ApiError(message, res.status)
  }

  return data as T
}

// ─── Public API surface ───────────────────────────────────────────────────────
// api.ts returns T directly — NEVER response.data

const api = {
  get:        <T>(path: string, opts?: RequestOptions)   => request<T>("GET",    path, undefined, opts),
  post:       <T>(path: string, body?: unknown)          => request<T>("POST",   path, body),
  patch:      <T>(path: string, body?: unknown)          => request<T>("PATCH",  path, body),
  put:        <T>(path: string, body?: unknown)          => request<T>("PUT",    path, body),
  delete:     <T>(path: string, body?: unknown)          => request<T>("DELETE", path, body),
  uploadPost: <T>(path: string, form: FormData)          => request<T>("POST",   path, form),
  uploadPatch:<T>(path: string, form: FormData)          => request<T>("PATCH",  path, form),
}

export default api