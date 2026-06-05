"use client"

import { type ReactElement } from "react"

/**
 * components/dashboard/DemoRequestFunnel.tsx — RAAH Admin
 * Replaces: src/components/admin/DemoRequestFunnel.jsx
 *
 * Receives demoStats from DashboardPage (already fetched).
 * Shows pending/scheduled/completed/converted/lost + conversion rate.
 */

import Link from "next/link"
import { ArrowRightIcon } from "@/components/icons"

// ─── Types ────────────────────────────────────────────────────────────────────

export interface DemoStats {
  pending:         number
  scheduled:       number
  completed:       number
  converted:       number
  lost:            number
  conversion_rate: number
}

// ─── Funnel step icons (bespoke SVG) ─────────────────────────────────────────

function InboxSVG()    { return <svg viewBox="0 0 20 20" fill="none" width="18" height="18"><path d="M2 13h3l2 3h6l2-3h3V5a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v8Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg> }
function CalSVG()      { return <svg viewBox="0 0 20 20" fill="none" width="18" height="18"><rect x="2" y="4" width="16" height="14" rx="2" stroke="currentColor" strokeWidth="1.5"/><path d="M2 8h16M6 2v4M14 2v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg> }
function CheckSVG()    { return <svg viewBox="0 0 20 20" fill="none" width="18" height="18"><circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5"/><path d="m7 10 2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg> }
function StarSVG()     { return <svg viewBox="0 0 20 20" fill="none" width="18" height="18"><path d="M10 2l2.4 5h5.3l-4.3 3.1 1.6 5.2L10 12.3l-5 2.9 1.6-5.2L2.3 7h5.3L10 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg> }
function XCircleSVG()  { return <svg viewBox="0 0 20 20" fill="none" width="18" height="18"><circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5"/><path d="m7 7 6 6M13 7l-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg> }

const STEPS: {
  key:   keyof DemoStats
  label: string
  icon:  () => ReactElement
  color: string
  bg:    string
}[] = [
  { key:"pending",   label:"Pending",   icon:InboxSVG,   color:"#64748b", bg:"rgba(100,116,139,0.10)" },
  { key:"scheduled", label:"Scheduled", icon:CalSVG,     color:"#0ea5e9", bg:"rgba(14,165,233,0.10)"  },
  { key:"completed", label:"Completed", icon:CheckSVG,   color:"#16a34a", bg:"rgba(22,163,74,0.10)"   },
  { key:"converted", label:"Converted", icon:StarSVG,    color:"#d97706", bg:"rgba(217,119,6,0.10)"   },
  { key:"lost",      label:"Lost",      icon:XCircleSVG, color:"#dc2626", bg:"rgba(220,38,38,0.10)"   },
]

// ─── Component ────────────────────────────────────────────────────────────────

export default function DemoRequestFunnel({ stats }: { stats: DemoStats | null }) {
  if (!stats) return null

  const rate = Number(stats.conversion_rate ?? 0)

  return (
    <div>
      {/* Header */}
      <div style={{
        display:"flex", alignItems:"center",
        justifyContent:"space-between", marginBottom:"20px",
      }}>
        <div>
          <h3 style={{
            fontFamily:"var(--font-inter), sans-serif", fontWeight:800,
            fontSize:"1rem", letterSpacing:"-0.01em",
            color:"#0a0a0a", margin:0,
          }}>
            Demo Request Funnel
          </h3>
          <p style={{ fontSize:"12px", color:"#94a3b8", margin:"2px 0 0", fontWeight:400 }}>
            Leads pipeline overview
          </p>
        </div>
        <Link href="/admin/demo-requests" style={{
          display:"inline-flex", alignItems:"center", gap:"4px",
          fontSize:"12px", fontWeight:600, color:"#16a34a",
          textDecoration:"none", fontFamily:"var(--font-inter), sans-serif",
        }}
          onMouseEnter={e => (e.currentTarget.style.textDecoration = "underline")}
          onMouseLeave={e => (e.currentTarget.style.textDecoration = "none")}
        >
          View all
          <ArrowRightIcon size={12} color="currentColor" strokeWidth={2.5} />
        </Link>
      </div>

      {/* Funnel steps */}
      <ul style={{ listStyle:"none", margin:0, padding:0 }}>
        {STEPS.map((step, idx) => (
          <li key={step.key} style={{
            display:      "flex",
            alignItems:   "center",
            justifyContent:"space-between",
            padding:      "11px 0",
            borderBottom: idx < STEPS.length - 1
              ? "1px solid rgba(22,163,74,0.08)"
              : "none",
          }}>
            <div style={{ display:"flex", alignItems:"center", gap:"12px" }}>
              <div style={{
                width:34, height:34, borderRadius:"9px",
                background:step.bg,
                display:"flex", alignItems:"center", justifyContent:"center",
                color:step.color, flexShrink:0,
              }}>
                <step.icon />
              </div>
              <span style={{
                fontSize:"13px", fontWeight:500,
                fontFamily:"var(--font-poppins), sans-serif",
                color:"#374151",
              }}>
                {step.label}
              </span>
            </div>
            <span style={{
              fontFamily:"var(--font-inter), sans-serif",
              fontWeight:800, fontSize:"1.25rem",
              letterSpacing:"-0.02em", color:"#0a0a0a",
            }}>
              {stats[step.key]}
            </span>
          </li>
        ))}
      </ul>

      {/* Conversion rate card */}
      <div style={{
        marginTop:"16px",
        background:"linear-gradient(135deg,rgba(22,163,74,0.08) 0%,rgba(22,163,74,0.04) 100%)",
        border:"1px solid rgba(22,163,74,0.16)",
        borderRadius:"12px",
        padding:"16px 20px",
        display:"flex",
        alignItems:"center",
        justifyContent:"space-between",
        gap:"12px",
      }}>
        <div>
          <p style={{
            fontSize:"12px", fontWeight:700,
            fontFamily:"var(--font-inter), sans-serif",
            color:"#16a34a", letterSpacing:"0.05em",
            textTransform:"uppercase", margin:"0 0 4px",
          }}>
            Conversion Rate
          </p>
          <p style={{
            fontSize:"11px", color:"#64748b", fontWeight:400,
            fontFamily:"var(--font-poppins), sans-serif", margin:0,
          }}>
            Based on completed, converted &amp; lost leads
          </p>
        </div>

        <div style={{ textAlign:"right", flexShrink:0 }}>
          <p style={{
            fontFamily:"var(--font-inter), sans-serif",
            fontWeight:900, fontSize:"2rem",
            letterSpacing:"-0.03em", color:"#16a34a",
            margin:0, lineHeight:1,
          }}>
            {rate.toFixed(1)}%
          </p>
        </div>
      </div>
    </div>
  )
}