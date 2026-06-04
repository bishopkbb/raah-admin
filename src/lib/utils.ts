/**
 * lib/utils.ts — RAAH Admin
 *
 * Pure utility functions. No UI, no API calls, no side effects.
 * Exports: unwrap, fmtMoney, fmtDate, fmtTimestamp, fmtRelative,
 *          safeStr, safeCategory, cn, truncate, downloadFile
 */

import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

// ─── Tailwind class merge ─────────────────────────────────────────────────────

/** Merge Tailwind classes safely — use instead of template literals */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ─── API envelope unwrap ──────────────────────────────────────────────────────

/**
 * Unwrap { success, data: T } API envelope.
 * NestJS endpoints return data directly (not wrapped) — handle both shapes.
 */
export function unwrap<T>(raw: unknown): T {
  if (raw === null || raw === undefined) throw new Error("Empty API response")

  // Wrapped: { success: true, data: T }
  if (
    typeof raw === "object" &&
    "data" in (raw as object) &&
    (raw as Record<string, unknown>).success !== false
  ) {
    return (raw as { data: T }).data
  }

  // NestJS direct response — return as-is
  return raw as T
}

// ─── Money ────────────────────────────────────────────────────────────────────

/**
 * Format a number as currency.
 * @example fmtMoney(499) → "$499"
 * @example fmtMoney(1299.5, "USD") → "$1,300"
 */
export function fmtMoney(amount: number | string | undefined | null, currency = "USD"): string {
  const n = Number(amount ?? 0)
  if (isNaN(n)) return "--"
  try {
    return new Intl.NumberFormat("en-US", {
      style:                 "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(n)
  } catch {
    return `$${n.toLocaleString()}`
  }
}

// ─── Dates ────────────────────────────────────────────────────────────────────

/**
 * Format ISO timestamp to "18 May 2026"
 * @example fmtDate("2026-05-18T10:00:00Z") → "18 May 2026"
 */
export function fmtDate(iso: string | null | undefined, fallback = "--"): string {
  if (!iso || iso === "--") return fallback
  try {
    const d = new Date(iso)
    if (isNaN(d.getTime())) return iso
    return d.toLocaleDateString("en-GB", {
      day:   "numeric",
      month: "short",
      year:  "numeric",
    })
  } catch {
    return iso
  }
}

/**
 * Format ISO timestamp to "18 May, 10:30"
 * @example fmtTimestamp("2026-05-18T10:30:00Z") → "18 May, 10:30"
 */
export function fmtTimestamp(iso: string | null | undefined): string {
  if (!iso || iso === "--") return "--"
  try {
    const d = new Date(iso)
    if (isNaN(d.getTime())) return iso
    return d.toLocaleString("en-GB", {
      day:    "numeric",
      month:  "short",
      hour:   "2-digit",
      minute: "2-digit",
    })
  } catch {
    return iso
  }
}

/**
 * Format ISO timestamp as relative time: "2 hours ago", "3 days ago"
 */
export function fmtRelative(iso: string | null | undefined): string {
  if (!iso) return "--"
  try {
    const d    = new Date(iso)
    const diff = Date.now() - d.getTime()
    const mins = Math.floor(diff / 60_000)
    if (mins < 1)   return "just now"
    if (mins < 60)  return `${mins}m ago`
    const hrs = Math.floor(mins / 60)
    if (hrs  < 24)  return `${hrs}h ago`
    const days = Math.floor(hrs / 24)
    if (days < 30)  return `${days}d ago`
    return fmtDate(iso)
  } catch {
    return "--"
  }
}

// ─── String helpers ───────────────────────────────────────────────────────────

/**
 * Safely coerce unknown API value to string.
 * Returns fallback if value is null, undefined, "null", or "undefined".
 */
export function safeStr(v: unknown, fallback = "--"): string {
  const s = String(v ?? "").trim()
  return s && s !== "null" && s !== "undefined" ? s : fallback
}

/**
 * Suppress UUID strings from displaying as category or label names.
 * @example safeCategory("f47ac10b-58cc") → "--"
 * @example safeCategory("Medicare")      → "Medicare"
 */
export function safeCategory(cat?: string | null): string {
  if (!cat || cat === "--") return "--"
  return /^[0-9a-f]{8}-/i.test(cat) ? "--" : cat
}

/**
 * Truncate a string to maxLen characters, appending "…" if truncated.
 */
export function truncate(str: string | null | undefined, maxLen = 60): string {
  if (!str) return "--"
  return str.length <= maxLen ? str : str.slice(0, maxLen).trimEnd() + "…"
}

/**
 * Get initials from a full name (up to 2 characters).
 * @example initials("Jane Smith") → "JS"
 */
export function initials(name: string | null | undefined): string {
  if (!name) return "?"
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join("")
}

/**
 * Format a patient/agency range string for display.
 * @example fmtRange("26-100") → "26 – 100 patients"
 */
export function fmtRange(range: string | null | undefined): string {
  if (!range) return "--"
  if (range.endsWith("+")) return `${range.slice(0, -1)}+ patients`
  return `${range.replace("-", " – ")} patients`
}

// ─── File download ────────────────────────────────────────────────────────────

/**
 * Download a file via link navigation.
 * Detects unsigned S3 URLs and shows a clear error instead of an XML page.
 */
export function downloadFile(url: string | null | undefined, filename: string): void {
  if (!url || url === "--") {
    alert(`No download link available for "${filename}".`)
    return
  }
  try {
    const parsed   = new URL(url)
    const isS3     = parsed.hostname.includes(".amazonaws.com")
    const isSigned = parsed.searchParams.has("X-Amz-Signature") ||
                     parsed.searchParams.has("x-amz-signature")
    if (isS3 && !isSigned) {
      alert(
        `Cannot download "${filename}"\n\n` +
        `The link is unsigned. This is a backend configuration issue.`
      )
      return
    }
  } catch { /* non-standard URL — proceed */ }

  const a = Object.assign(document.createElement("a"), {
    href:     url,
    download: filename,
    target:   "_blank",
    rel:      "noopener noreferrer",
  })
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}

// ─── Number helpers ───────────────────────────────────────────────────────────

/**
 * Format a large number with K/M suffix.
 * @example fmtCount(1420) → "1.4K"
 */
export function fmtCount(n: number | undefined | null): string {
  if (n == null) return "0"
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000)     return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

/**
 * Clamp a number between min and max.
 */
export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n))
}