/**
 * lib/constants.ts — RAAH Admin
 *
 * Single source of truth for:
 *   - Design tokens (COLOR, FONT, RADIUS, SHADOW)
 *   - Status labels and colours
 *   - Navigation items
 *   - Terminal status exclusion list
 *
 * RULE: Never hardcode a hex colour in a component file.
 *       Always reference COLOR.* here.
 */

// ─── Design Tokens ────────────────────────────────────────────────────────────

export const COLOR = {
  // Page & card surfaces
  pageBg:     "#dff0df",
  cardBg:     "#ffffff",
  sidebarBg:  "#ffffff",
  headerBg:   "#ffffff",

  // Brand greens
  accent:     "#16a34a",   // primary green — buttons, active states, links
  accentDark: "#0d7a3e",   // hover / gradient dark stop
  accentLight:"#dff0df",   // tinted background on light sections

  // Semantic
  success:    "#16a34a",
  warning:    "#d97706",
  danger:     "#dc2626",
  info:       "#0ea5e9",

  // Text
  textPrimary:   "#0a0a0a",
  textSecondary: "#374151",
  textMuted:     "#64748b",
  textMutedDark: "rgba(255,255,255,0.55)",  // muted text on dark surfaces only

  // Borders
  border:     "rgba(22,163,74,0.14)",
  borderMid:  "rgba(22,163,74,0.22)",
  borderDark: "rgba(255,255,255,0.08)",

  // Status badge colours (background tint = colour + "18" alpha)
  statusActive:    "#16a34a",
  statusPending:   "#d97706",
  statusSuspended: "#dc2626",
  statusCancelled: "#64748b",
  statusGrace:     "#d97706",
  statusReadOnly:  "#0ea5e9",
  statusNew:       "#8b5cf6",
  statusContacted: "#0ea5e9",
  statusDemo:      "#f59e0b",
  statusApproved:  "#16a34a",
  statusRejected:  "#dc2626",
} as const

export const FONT = {
  heading:    { fontFamily: "'Inter', sans-serif",   fontWeight: 900 },
  subheading: { fontFamily: "'Inter', sans-serif",   fontWeight: 700 },
  body:       { fontFamily: "'Poppins', sans-serif", fontWeight: 500 },
  label:      { fontFamily: "'Inter', sans-serif",   fontWeight: 700 },
  mono:       { fontFamily: "ui-monospace, monospace", fontWeight: 400 },
} as const

export const RADIUS = {
  card:   "12px",
  button: "8px",
  badge:  "6px",
  input:  "8px",
  pill:   "999px",
} as const

export const SHADOW = {
  card:   "0 4px 24px rgba(5,46,22,0.08), 0 1px 4px rgba(5,46,22,0.04)",
  cardHover: "0 8px 40px rgba(5,46,22,0.12), 0 2px 8px rgba(5,46,22,0.06)",
  modal:  "0 20px 60px rgba(5,46,22,0.18)",
  button: "0 4px 14px rgba(22,163,74,0.30)",
} as const

// ─── Status Maps ──────────────────────────────────────────────────────────────

/** Human-readable labels for raw API status enums */
export const STATUS_LABEL: Record<string, string> = {
  // Agency status
  PENDING:          "Pending",
  ACTIVE:           "Active",
  SUSPENDED:        "Suspended",
  CANCELLED:        "Cancelled",
  GRACE_PERIOD:     "Grace Period",
  READ_ONLY:        "Read Only",

  // Lead status
  NEW:              "New",
  CONTACTED:        "Contacted",
  DEMO_SCHEDULED:   "Demo Scheduled",
  APPROVED:         "Approved",
  REJECTED:         "Rejected",

  // Subscription status
  TRIAL:            "Trial",
  PAST_DUE:         "Past Due",

  // Support tickets
  OPEN:             "Open",
  IN_PROGRESS:      "In Progress",
  RESOLVED:         "Resolved",
  CLOSED:           "Closed",

  // Document / claim / generic
  COMPLETED:        "Completed",
  ARCHIVED:         "Archived",
  DELETED:          "Deleted",
  DRAFT:            "Draft",
  LOCKED:           "Locked",

  // User
  true:             "Active",
  false:            "Inactive",
}

/** Badge colour keyed by STATUS_LABEL value (the human string, not the raw enum) */
export const STATUS_COLOR: Record<string, string> = {
  "Pending":        COLOR.statusPending,
  "Active":         COLOR.statusActive,
  "Suspended":      COLOR.statusSuspended,
  "Cancelled":      COLOR.statusCancelled,
  "Grace Period":   COLOR.statusGrace,
  "Read Only":      COLOR.statusReadOnly,
  "New":            COLOR.statusNew,
  "Contacted":      COLOR.statusContacted,
  "Demo Scheduled": COLOR.statusDemo,
  "Approved":       COLOR.statusApproved,
  "Rejected":       COLOR.statusRejected,
  "Trial":          COLOR.statusPending,
  "Past Due":       COLOR.danger,
  "Open":           COLOR.statusNew,
  "In Progress":    COLOR.statusContacted,
  "Resolved":       COLOR.statusActive,
  "Closed":         COLOR.statusCancelled,
  "Completed":      COLOR.statusActive,
  "Draft":          COLOR.textMuted,
  "Inactive":       COLOR.statusCancelled,
}

/**
 * Terminal statuses — items in these states are NOT counted as "active".
 * Use EXCLUSION not whitelist — new statuses auto-count as active.
 */
export const TERMINAL_STATUSES = [
  "COMPLETED", "CANCELLED", "ARCHIVED", "DELETED", "REJECTED", "CLOSED",
] as const

/** Convert raw API status enum to display label */
export function toStatusLabel(raw: string | boolean | undefined | null): string {
  if (raw === undefined || raw === null) return "--"
  const key = String(raw)
  return STATUS_LABEL[key] ?? key.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, c => c.toUpperCase())
}

/** Get badge colour for a raw status enum */
export function toStatusColor(raw: string | boolean | undefined | null): string {
  const label = toStatusLabel(raw)
  return STATUS_COLOR[label] ?? COLOR.textMuted
}

// ─── Navigation ───────────────────────────────────────────────────────────────

export type NavItem = {
  name:  string
  href:  string
  icon:  string   // icon key — matches bespoke SVG icon component names in components/icons/
  group?: string  // optional group label for section separators
}

export const NAV_ITEMS: NavItem[] = [
  { name: "Dashboard",          href: "/admin/dashboard",          icon: "home",          group: "Overview" },
  { name: "Agencies",           href: "/admin/agencies",           icon: "building",      group: "Management" },
  { name: "Subscriptions",      href: "/admin/subscriptions",      icon: "creditcard" },
  { name: "Subscription Plans", href: "/admin/subscription-plans", icon: "ticket" },
  { name: "Demo Requests",      href: "/admin/demo-requests",      icon: "phone",         group: "Leads" },
  { name: "Pricing Requests",   href: "/admin/pricing-requests",   icon: "dollar" },
  { name: "System Users",       href: "/admin/users",              icon: "users",         group: "System" },
  { name: "Support Tickets",    href: "/admin/support",            icon: "lifebuoy" },
  { name: "Audit Logs",         href: "/admin/audit-logs",         icon: "document" },
  { name: "Reports",            href: "/admin/reports",            icon: "chart" },
  { name: "Settings",           href: "/admin/settings",           icon: "cog" },
]

// ─── Pagination ───────────────────────────────────────────────────────────────

export const DEFAULT_PAGE_SIZE = 20