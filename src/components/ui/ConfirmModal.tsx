"use client"

/**
 * components/ui/ConfirmModal.tsx — RAAH Admin
 *
 * Confirmation dialog for destructive or important actions.
 * - No framer-motion, no heroicons, no ReactDOM.createPortal
 * - Three confirm colour variants: red (danger), green (positive), yellow (warning)
 * - Shows RAAH logo ring spinner inside confirm button while loading
 *
 * Usage:
 *   <ConfirmModal
 *     isOpen={open}
 *     onClose={() => setOpen(false)}
 *     onConfirm={handleDelete}
 *     title="Delete Agency"
 *     message="This action cannot be undone. The agency and all its data will be permanently removed."
 *     confirmText="Yes, delete"
 *     confirmColor="red"
 *     isLoading={deleting}
 *   />
 */

import { useEffect, useCallback } from "react"
import Spinner from "@/components/ui/Spinner"

type ConfirmColor = "red" | "green" | "yellow"

interface ConfirmModalProps {
  isOpen:        boolean
  onClose:       () => void
  onConfirm:     () => void
  title:         string
  message:       string
  confirmText?:  string
  cancelText?:   string
  confirmColor?: ConfirmColor
  isLoading?:    boolean
}

// ─── Icon variants ────────────────────────────────────────────────────────────

function WarningIcon({ color }: { color: ConfirmColor }) {
  const c = color === "red" ? "#dc2626" : color === "yellow" ? "#d97706" : "#16a34a"
  const bg = color === "red" ? "rgba(220,38,38,0.10)" : color === "yellow" ? "rgba(217,119,6,0.10)" : "rgba(22,163,74,0.10)"
  return (
    <div style={{
      width:52, height:52, borderRadius:"50%",
      background:bg, flexShrink:0,
      display:"flex", alignItems:"center", justifyContent:"center",
    }}>
      <svg viewBox="0 0 24 24" fill="none" width="24" height="24">
        <path
          d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"
          stroke={c} strokeWidth="1.75" strokeLinejoin="round"
        />
        <line x1="12" y1="9" x2="12" y2="13" stroke={c} strokeWidth="1.75" strokeLinecap="round"/>
        <line x1="12" y1="17" x2="12.01" y2="17" stroke={c} strokeWidth="2" strokeLinecap="round"/>
      </svg>
    </div>
  )
}

// ─── Button colours ───────────────────────────────────────────────────────────

const CONFIRM_BG: Record<ConfirmColor, string> = {
  red:    "linear-gradient(135deg,#dc2626 0%,#b91c1c 100%)",
  green:  "linear-gradient(135deg,#16a34a 0%,#15803d 100%)",
  yellow: "linear-gradient(135deg,#d97706 0%,#b45309 100%)",
}
const CONFIRM_SHADOW: Record<ConfirmColor, string> = {
  red:    "0 4px 14px rgba(220,38,38,0.35)",
  green:  "0 4px 14px rgba(22,163,74,0.35)",
  yellow: "0 4px 14px rgba(217,119,6,0.35)",
}
const CONFIRM_HOVER: Record<ConfirmColor, string> = {
  red:    "linear-gradient(135deg,#b91c1c 0%,#991b1b 100%)",
  green:  "linear-gradient(135deg,#15803d 0%,#0d7a3e 100%)",
  yellow: "linear-gradient(135deg,#b45309 0%,#92400e 100%)",
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText  = "Confirm",
  cancelText   = "Cancel",
  confirmColor = "red",
  isLoading    = false,
}: ConfirmModalProps) {

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === "Escape" && !isLoading) onClose()
  }, [onClose, isLoading])

  useEffect(() => {
    if (!isOpen) return
    document.addEventListener("keydown", handleKeyDown)
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = prev
    }
  }, [isOpen, handleKeyDown])

  if (!isOpen) return null

  return (
    <>
      <style>{`
        @keyframes raah-confirm-backdrop { from { opacity:0 } to { opacity:1 } }
        @keyframes raah-confirm-panel { from { opacity:0; transform:translateY(-16px) scale(0.97) } to { opacity:1; transform:translateY(0) scale(1) } }
      `}</style>

      {/* Backdrop */}
      <div
        onClick={isLoading ? undefined : onClose}
        style={{
          position:  "fixed", inset:0, zIndex:60,
          background:"rgba(5,46,22,0.60)",
          backdropFilter:"blur(3px)",
          animation: "raah-confirm-backdrop 0.18s ease forwards",
        }}
        aria-hidden
      />

      {/* Panel container */}
      <div style={{
        position:"fixed", inset:0, zIndex:61,
        display:"flex", alignItems:"center", justifyContent:"center",
        padding:"16px",
      }}>
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
          aria-describedby="confirm-message"
          style={{
            width:"100%", maxWidth:"440px",
            background:"#ffffff", borderRadius:"16px",
            border:"1px solid rgba(22,163,74,0.12)",
            boxShadow:"0 20px 60px rgba(5,46,22,0.22), 0 4px 16px rgba(5,46,22,0.10)",
            overflow:"hidden",
            animation:"raah-confirm-panel 0.22s ease forwards",
          }}
          onClick={e => e.stopPropagation()}
        >
          {/* Top accent */}
          <div style={{
            height:"4px",
            background: confirmColor === "red"
              ? "linear-gradient(90deg,#dc2626,#ef4444,#dc2626)"
              : confirmColor === "yellow"
              ? "linear-gradient(90deg,#d97706,#f59e0b,#d97706)"
              : "linear-gradient(90deg,#0d7a3e,#16a34a,#4ade80,#16a34a)",
          }}/>

          {/* Body */}
          <div style={{padding:"28px 28px 24px"}}>
            <div style={{display:"flex", alignItems:"flex-start", gap:"16px"}}>
              <WarningIcon color={confirmColor}/>

              <div style={{flex:1}}>
                <h3
                  id="confirm-title"
                  style={{
                    fontFamily:    "var(--font-inter), sans-serif",
                    fontWeight:    800,
                    fontSize:      "1.0625rem",
                    letterSpacing: "-0.01em",
                    color:         "#0a0a0a",
                    marginBottom:  "8px",
                    lineHeight:    1.3,
                  }}
                >
                  {title}
                </h3>
                <p
                  id="confirm-message"
                  style={{
                    fontSize:   "14px",
                    fontWeight: 400,
                    color:      "#64748b",
                    lineHeight: 1.65,
                    margin:     0,
                    fontFamily: "var(--font-poppins), sans-serif",
                  }}
                >
                  {message}
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div style={{
            display:       "flex",
            alignItems:    "center",
            justifyContent:"flex-end",
            gap:           "10px",
            padding:       "16px 28px 24px",
            background:    "#fafffe",
            borderTop:     "1px solid rgba(22,163,74,0.08)",
          }}>
            {/* Cancel */}
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              style={{
                height:"40px", padding:"0 20px",
                borderRadius:"8px",
                border:"1.5px solid rgba(22,163,74,0.20)",
                background:"#ffffff",
                fontSize:"14px", fontWeight:600,
                fontFamily:"var(--font-inter), sans-serif",
                color:"#374151", cursor: isLoading ? "not-allowed" : "pointer",
                opacity: isLoading ? 0.55 : 1,
                transition:"all 0.15s",
              }}
              onMouseEnter={e => { if (!isLoading) { e.currentTarget.style.background = "#f0fdf4"; e.currentTarget.style.borderColor = "#16a34a" }}}
              onMouseLeave={e => { e.currentTarget.style.background = "#ffffff"; e.currentTarget.style.borderColor = "rgba(22,163,74,0.20)" }}
            >
              {cancelText}
            </button>

            {/* Confirm */}
            <button
              type="button"
              onClick={onConfirm}
              disabled={isLoading}
              style={{
                height:"40px", padding:"0 20px",
                borderRadius:"8px", border:"none",
                background: CONFIRM_BG[confirmColor],
                color:"#ffffff",
                fontSize:"14px", fontWeight:700,
                fontFamily:"var(--font-inter), sans-serif",
                cursor: isLoading ? "not-allowed" : "pointer",
                boxShadow: CONFIRM_SHADOW[confirmColor],
                transition:"all 0.15s",
                display:"flex", alignItems:"center", gap:"8px",
                minWidth:"100px", justifyContent:"center",
              }}
              onMouseEnter={e => { if (!isLoading) { e.currentTarget.style.background = CONFIRM_HOVER[confirmColor]; e.currentTarget.style.transform = "translateY(-1px)" }}}
              onMouseLeave={e => { e.currentTarget.style.background = CONFIRM_BG[confirmColor]; e.currentTarget.style.transform = "translateY(0)" }}
            >
              {isLoading
                ? <Spinner variant="ring" size="sm" color="white" />
                : confirmText
              }
            </button>
          </div>
        </div>
      </div>
    </>
  )
}