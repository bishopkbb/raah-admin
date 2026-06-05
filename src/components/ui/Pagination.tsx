"use client"

/**
 * components/ui/Pagination.tsx — RAAH Admin
 *
 * Full-featured pagination component.
 * - Page numbers with ellipsis for large ranges
 * - Previous / Next with bespoke SVG chevrons
 * - "Page X of Y" count on the left
 * - Active page highlighted in RAAH green
 * - No heroicons, no external deps
 *
 * Usage:
 *   <Pagination
 *     currentPage={page}
 *     totalPages={Math.ceil(total / pageSize)}
 *     onPageChange={setPage}
 *   />
 */

import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons"

interface PaginationProps {
  currentPage:  number
  totalPages:   number
  onPageChange: (page: number) => void
}

// ─── Page number generator with ellipsis ─────────────────────────────────────

function getPageNumbers(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)

  const pages: (number | "…")[] = [1]

  if (current > 3)           pages.push("…")
  if (current > 2)           pages.push(current - 1)
  if (current !== 1 && current !== total) pages.push(current)
  if (current < total - 1)   pages.push(current + 1)
  if (current < total - 2)   pages.push("…")

  pages.push(total)
  // Dedupe while preserving order
  return pages.filter((p, i, arr) => arr.indexOf(p) === i)
}

// ─── Page button ──────────────────────────────────────────────────────────────

function PageBtn({
  page,
  active,
  onClick,
}: {
  page:    number
  active:  boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      style={{
        width:        "36px",
        height:       "36px",
        borderRadius: "8px",
        border:       active ? "none" : "1.5px solid rgba(22,163,74,0.18)",
        background:   active
          ? "linear-gradient(135deg,#16a34a 0%,#15803d 100%)"
          : "#ffffff",
        color:        active ? "#ffffff" : "#374151",
        fontSize:     "13px",
        fontWeight:   active ? 700 : 500,
        fontFamily:   "var(--font-inter), sans-serif",
        cursor:       "pointer",
        boxShadow:    active ? "0 2px 8px rgba(22,163,74,0.30)" : "none",
        transition:   "all 0.15s",
        display:      "flex",
        alignItems:   "center",
        justifyContent:"center",
        flexShrink:   0,
      }}
      onMouseEnter={e => {
        if (!active) {
          e.currentTarget.style.background    = "#f0fdf4"
          e.currentTarget.style.borderColor   = "#16a34a"
          e.currentTarget.style.color         = "#16a34a"
        }
      }}
      onMouseLeave={e => {
        if (!active) {
          e.currentTarget.style.background    = "#ffffff"
          e.currentTarget.style.borderColor   = "rgba(22,163,74,0.18)"
          e.currentTarget.style.color         = "#374151"
        }
      }}
    >
      {page}
    </button>
  )
}

// ─── Nav button (prev / next) ─────────────────────────────────────────────────

function NavBtn({
  onClick,
  disabled,
  label,
  dir,
}: {
  onClick:  () => void
  disabled: boolean
  label:    string
  dir:      "prev" | "next"
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      style={{
        height:        "36px",
        padding:       "0 14px",
        borderRadius:  "8px",
        border:        "1.5px solid rgba(22,163,74,0.18)",
        background:    "#ffffff",
        color:         disabled ? "#cbd5e1" : "#374151",
        fontSize:      "13px",
        fontWeight:    600,
        fontFamily:    "var(--font-inter), sans-serif",
        cursor:        disabled ? "not-allowed" : "pointer",
        display:       "flex",
        alignItems:    "center",
        gap:           "6px",
        transition:    "all 0.15s",
        opacity:       disabled ? 0.45 : 1,
      }}
      onMouseEnter={e => {
        if (!disabled) {
          e.currentTarget.style.background  = "#f0fdf4"
          e.currentTarget.style.borderColor = "#16a34a"
          e.currentTarget.style.color       = "#16a34a"
        }
      }}
      onMouseLeave={e => {
        if (!disabled) {
          e.currentTarget.style.background  = "#ffffff"
          e.currentTarget.style.borderColor = "rgba(22,163,74,0.18)"
          e.currentTarget.style.color       = "#374151"
        }
      }}
    >
      {dir === "prev" && <ChevronLeftIcon  size={14} color="currentColor" strokeWidth={2.5} />}
      <span className="hidden sm:inline">{dir === "prev" ? "Previous" : "Next"}</span>
      {dir === "next" && <ChevronRightIcon size={14} color="currentColor" strokeWidth={2.5} />}
    </button>
  )
}

// ─── Pagination ───────────────────────────────────────────────────────────────

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) return null

  const pages = getPageNumbers(currentPage, totalPages)

  return (
    <div style={{
      display:        "flex",
      alignItems:     "center",
      justifyContent: "space-between",
      flexWrap:       "wrap",
      gap:            "12px",
      padding:        "16px 0 4px",
      borderTop:      "1px solid rgba(22,163,74,0.10)",
      marginTop:      "16px",
    }}>
      {/* Left — page count */}
      <p style={{
        fontSize:   "13px",
        color:      "#64748b",
        fontWeight: 500,
        fontFamily: "var(--font-poppins), sans-serif",
        margin:     0,
        flexShrink: 0,
      }}>
        Page{" "}
        <span style={{ fontWeight:700, color:"#16a34a" }}>{currentPage}</span>
        {" "}of{" "}
        <span style={{ fontWeight:700, color:"#374151" }}>{totalPages}</span>
      </p>

      {/* Right — navigation */}
      <div style={{
        display:    "flex",
        alignItems: "center",
        gap:        "6px",
        flexWrap:   "wrap",
      }}>
        <NavBtn
          dir="prev"
          label="Previous page"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
        />

        {/* Page numbers */}
        <div style={{ display:"flex", alignItems:"center", gap:"4px" }}>
          {pages.map((p, i) =>
            p === "…" ? (
              <span
                key={`ellipsis-${i}`}
                style={{
                  width:"36px", textAlign:"center",
                  fontSize:"13px", color:"#94a3b8",
                  fontFamily:"var(--font-inter), sans-serif",
                  userSelect:"none",
                }}
              >
                …
              </span>
            ) : (
              <PageBtn
                key={p}
                page={p}
                active={p === currentPage}
                onClick={() => onPageChange(p)}
              />
            )
          )}
        </div>

        <NavBtn
          dir="next"
          label="Next page"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        />
      </div>
    </div>
  )
}