"use client"

/**
 * components/ui/Spinner.tsx — RAAH Admin
 *
 * Spinner variants:
 *   - Default: RAAH circular logo image spinning (green bg pages, white cards)
 *   - "white": pure CSS ring spinner for use inside colored buttons
 *
 * Usage:
 *   <Spinner />                          — logo spinner, medium
 *   <Spinner size="lg" />               — logo spinner, large
 *   <Spinner variant="ring" color="white" size="sm" /> — ring for buttons
 *
 * PageLoader: full-height centred logo spinner for page-level loading states
 */

import Image from "next/image"

type Size   = "xs" | "sm" | "md" | "lg" | "xl"
type Color  = "green" | "white"
type Variant = "logo" | "ring"

interface SpinnerProps {
  size?:    Size
  color?:   Color
  variant?: Variant
}

const LOGO_SIZE: Record<Size, number> = {
  xs:  20,
  sm:  28,
  md:  36,
  lg:  52,
  xl:  72,
}

const RING_SIZE: Record<Size, { wh: string; border: string }> = {
  xs:  { wh: "14px", border: "2px" },
  sm:  { wh: "18px", border: "2px" },
  md:  { wh: "24px", border: "2.5px" },
  lg:  { wh: "36px", border: "3px" },
  xl:  { wh: "52px", border: "3.5px" },
}

export default function Spinner({
  size    = "md",
  color   = "green",
  variant = "logo",
}: SpinnerProps) {
  // ── Ring variant — for use inside colored buttons ────────────────────────
  if (variant === "ring") {
    const { wh, border } = RING_SIZE[size]
    const trackColor  = color === "white" ? "rgba(255,255,255,0.25)" : "rgba(22,163,74,0.20)"
    const spinColor   = color === "white" ? "#ffffff" : "#16a34a"
    return (
      <span
        role="status"
        aria-label="Loading"
        style={{
          display:     "inline-block",
          width:       wh,
          height:      wh,
          borderRadius:"50%",
          border:      `${border} solid ${trackColor}`,
          borderTopColor: spinColor,
          animation:   "raah-spin 0.75s linear infinite",
          flexShrink:  0,
        }}
      >
        <style>{`@keyframes raah-spin { to { transform: rotate(360deg); } }`}</style>
        <span style={{ position:"absolute", width:1, height:1, overflow:"hidden", clip:"rect(0,0,0,0)" }}>
          Loading…
        </span>
      </span>
    )
  }

  // ── Logo variant — RAAH circular logo spinning ───────────────────────────
  const px = LOGO_SIZE[size]
  return (
    <span
      role="status"
      aria-label="Loading"
      style={{
        display:    "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        animation:  "raah-spin 1s linear infinite",
        flexShrink: 0,
      }}
    >
      <style>{`@keyframes raah-spin { to { transform: rotate(360deg); } }`}</style>
      <Image
        src="/raah.png"
        alt=""
        width={px}
        height={px}
        style={{ objectFit: "contain", borderRadius: "50%" }}
        priority
      />
      <span style={{ position:"absolute", width:1, height:1, overflow:"hidden", clip:"rect(0,0,0,0)" }}>
        Loading…
      </span>
    </span>
  )
}

// ─── Page-level loader ────────────────────────────────────────────────────────

export function PageLoader() {
  return (
    <div style={{
      display:        "flex",
      flexDirection:  "column",
      alignItems:     "center",
      justifyContent: "center",
      minHeight:      "240px",
      gap:            "16px",
    }}>
      <Spinner size="lg" variant="logo" />
      <p style={{
        fontSize:   "13px",
        color:      "#64748b",
        fontFamily: "var(--font-poppins), sans-serif",
        fontWeight: 500,
      }}>
        Loading…
      </p>
    </div>
  )
}

// ─── Full-screen loader (used by AuthProvider while checking session) ─────────

export function FullScreenLoader() {
  return (
    <div style={{
      position:       "fixed",
      inset:          0,
      display:        "flex",
      flexDirection:  "column",
      alignItems:     "center",
      justifyContent: "center",
      background:     "#16a34a",
      zIndex:         9999,
      gap:            "20px",
    }}>
      <Spinner size="xl" variant="logo" />
      <p style={{
        fontSize:      "14px",
        color:         "rgba(220,252,231,0.80)",
        fontFamily:    "var(--font-inter), sans-serif",
        fontWeight:    600,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
      }}>
        Loading RAAH Admin…
      </p>
    </div>
  )
}