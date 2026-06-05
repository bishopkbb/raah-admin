"use client"

/**
 * components/ui/Modal.tsx — RAAH Admin
 *
 * General-purpose modal.
 * - No framer-motion — CSS keyframe animations
 * - No ReactDOM.createPortal — uses Next.js compatible approach
 * - Scrollable body, fixed header
 * - Closes on backdrop click or Escape key
 * - Sizes: sm (448px) | md (672px) | lg (896px) | xl (1120px)
 *
 * Usage:
 *   <Modal isOpen={open} onClose={() => setOpen(false)} title="Edit Agency">
 *     <YourForm />
 *   </Modal>
 */

import {
  useEffect,
  useCallback,
  type ReactNode,
} from "react"
import { XIcon } from "@/components/icons"

type ModalSize = "sm" | "md" | "lg" | "xl"

interface ModalProps {
  isOpen:   boolean
  onClose:  () => void
  title:    string
  children: ReactNode
  size?:    ModalSize
  /** Prevent closing by clicking backdrop — useful for forms with unsaved data */
  static?:  boolean
}

const MAX_WIDTH: Record<ModalSize, string> = {
  sm:  "448px",
  md:  "672px",
  lg:  "896px",
  xl:  "1120px",
}

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  size   = "md",
  static: isStatic = false,
}: ModalProps) {

  // Close on Escape
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === "Escape" && !isStatic) onClose()
  }, [onClose, isStatic])

  useEffect(() => {
    if (!isOpen) return
    document.addEventListener("keydown", handleKeyDown)
    // Lock body scroll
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
        @keyframes raah-modal-backdrop { from { opacity:0 } to { opacity:1 } }
        @keyframes raah-modal-panel    { from { opacity:0; transform:scale(0.96) translateY(-8px) } to { opacity:1; transform:scale(1) translateY(0) } }
      `}</style>

      {/* Backdrop */}
      <div
        onClick={isStatic ? undefined : onClose}
        style={{
          position:   "fixed",
          inset:      0,
          zIndex:     50,
          background: "rgba(5,46,22,0.55)",
          backdropFilter: "blur(2px)",
          animation:  "raah-modal-backdrop 0.18s ease forwards",
        }}
        aria-hidden
      />

      {/* Scroll container */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        style={{
          position:       "fixed",
          inset:          0,
          zIndex:         51,
          display:        "flex",
          alignItems:     "center",
          justifyContent: "center",
          padding:        "16px",
          overflowY:      "auto",
        }}
      >
        {/* Panel */}
        <div
          style={{
            position:     "relative",
            width:        "100%",
            maxWidth:     MAX_WIDTH[size],
            maxHeight:    "90vh",
            display:      "flex",
            flexDirection:"column",
            background:   "#ffffff",
            borderRadius: "16px",
            border:       "1px solid rgba(22,163,74,0.14)",
            boxShadow:    "0 20px 60px rgba(5,46,22,0.20), 0 4px 16px rgba(5,46,22,0.10)",
            overflow:     "hidden",
            animation:    "raah-modal-panel 0.22s ease forwards",
          }}
          onClick={e => e.stopPropagation()}
        >
          {/* Top accent */}
          <div style={{
            height:     "4px",
            flexShrink: 0,
            background: "linear-gradient(90deg,#0d7a3e 0%,#16a34a 45%,#4ade80 75%,#16a34a 100%)",
          }}/>

          {/* Header */}
          <div style={{
            flexShrink:    0,
            display:       "flex",
            alignItems:    "center",
            justifyContent:"space-between",
            padding:       "20px 24px 18px",
            borderBottom:  "1px solid rgba(22,163,74,0.10)",
          }}>
            <h3
              id="modal-title"
              style={{
                fontFamily:    "var(--font-inter), sans-serif",
                fontWeight:    800,
                fontSize:      "1.125rem",
                letterSpacing: "-0.01em",
                color:         "#0a0a0a",
                margin:        0,
              }}
            >
              {title}
            </h3>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              style={{
                display:       "flex",
                alignItems:    "center",
                justifyContent:"center",
                width:         "32px",
                height:        "32px",
                borderRadius:  "8px",
                border:        "none",
                background:    "transparent",
                color:         "#64748b",
                cursor:        "pointer",
                transition:    "background 0.15s, color 0.15s",
                flexShrink:    0,
              }}
              onMouseEnter={e => {
                const b = e.currentTarget
                b.style.background = "rgba(22,163,74,0.08)"
                b.style.color      = "#16a34a"
              }}
              onMouseLeave={e => {
                const b = e.currentTarget
                b.style.background = "transparent"
                b.style.color      = "#64748b"
              }}
            >
              <XIcon size={18} color="currentColor" />
            </button>
          </div>

          {/* Scrollable body */}
          <div style={{
            flex:       1,
            overflowY:  "auto",
            padding:    "24px",
          }}>
            {children}
          </div>
        </div>
      </div>
    </>
  )
}