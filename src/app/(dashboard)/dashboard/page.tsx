"use client"

/**
 * app/(dashboard)/dashboard/page.tsx — RAAH Admin Dashboard
 * Replaces: src/pages/admin/DashboardPage.jsx
 *
 * APIs:
 *   GET /admin/dashboard            → general stats
 *   GET /admin/demo-requests/statistics → demo funnel stats
 *
 * Layout:
 *   - Page header
 *   - 6 stat cards (2 rows × 3 cols)
 *   - Recent Agencies + Demo Funnel (2-col grid)
 */

import { type ReactElement, type ReactNode } from "react"
import { useQuery } from "@tanstack/react-query"
import api from "@/lib/api"
import { fmtMoney } from "@/lib/utils"
import { PageLoader } from "@/components/ui/Spinner"
import RecentAgencies from "@/components/dashboard/RecentAgencies"
import DemoRequestFunnel, { type DemoStats } from "@/components/dashboard/DemoRequestFunnel"
import {
  BuildingIcon,
  UsersIcon,
  DollarIcon,
  ClockIcon,
  PhoneIcon,
  ActivityIcon,
} from "@/components/icons"

// ─── Types ────────────────────────────────────────────────────────────────────

interface DashStats {
  total_agencies:              number
  active_agencies:             number
  total_users:                 number
  total_revenue_mtd:           number
  subscriptions_expiring_soon: number
  pending_demos?:              number
}

// ─── Stat card ────────────────────────────────────────────────────────────────

interface StatCardProps {
  title:    string
  value:    string | number
  icon:     (p: { size?: number; color?: string; strokeWidth?: number }) => ReactElement
  color:    string
  bg:       string
  subtext?: string
}

function StatCard({ title, value, icon: Icon, color, bg, subtext }: StatCardProps) {
  return (
    <div style={{
      background:   "#ffffff",
      borderRadius: "14px",
      border:       "1px solid rgba(22,163,74,0.10)",
      boxShadow:    "0 2px 12px rgba(5,46,22,0.05)",
      padding:      "20px 22px",
      display:      "flex",
      alignItems:   "flex-start",
      gap:          "16px",
      transition:   "box-shadow 0.2s, transform 0.2s",
    }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = "0 6px 24px rgba(5,46,22,0.10)"
        ;(e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)"
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = "0 2px 12px rgba(5,46,22,0.05)"
        ;(e.currentTarget as HTMLDivElement).style.transform = "translateY(0)"
      }}
    >
      {/* Icon */}
      <div style={{
        width:46, height:46, borderRadius:"12px",
        background:bg, flexShrink:0,
        display:"flex", alignItems:"center", justifyContent:"center",
      }}>
        <Icon size={20} color={color} strokeWidth={1.75} />
      </div>

      {/* Text */}
      <div style={{ flex:1, minWidth:0 }}>
        <p style={{
          fontSize:"12px", fontWeight:600,
          fontFamily:"var(--font-inter), sans-serif",
          color:"#64748b", letterSpacing:"0.04em",
          textTransform:"uppercase", margin:"0 0 6px",
        }}>
          {title}
        </p>
        <p style={{
          fontFamily:"var(--font-inter), sans-serif",
          fontWeight:900, fontSize:"1.75rem",
          letterSpacing:"-0.03em", color:"#0a0a0a",
          margin:0, lineHeight:1,
        }}>
          {value}
        </p>
        {subtext && (
          <p style={{
            fontSize:"11px", color:"#94a3b8",
            fontWeight:400, margin:"5px 0 0",
            fontFamily:"var(--font-poppins), sans-serif",
          }}>
            {subtext}
          </p>
        )}
      </div>
    </div>
  )
}

// ─── Error banner ─────────────────────────────────────────────────────────────

function ErrorBanner({ message }: { message: string }) {
  return (
    <div style={{
      display:"flex", alignItems:"center", gap:"10px",
      background:"#fef2f2", border:"1px solid rgba(220,38,38,0.20)",
      borderRadius:"12px", padding:"14px 18px",
      fontSize:"14px", color:"#dc2626", fontWeight:500,
      fontFamily:"var(--font-poppins), sans-serif",
    }}>
      <svg viewBox="0 0 16 16" fill="none" width="16" height="16" style={{flexShrink:0}}>
        <circle cx="8" cy="8" r="7" stroke="#dc2626" strokeWidth="1.5"/>
        <path d="M8 5v3M8 11h.01" stroke="#dc2626" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
      {message}
    </div>
  )
}

// ─── Section card wrapper ─────────────────────────────────────────────────────

function SectionCard({ children }: { children: ReactNode }) {
  return (
    <div style={{
      background:   "#ffffff",
      borderRadius: "14px",
      border:       "1px solid rgba(22,163,74,0.10)",
      boxShadow:    "0 2px 12px rgba(5,46,22,0.05)",
      padding:      "24px",
    }}>
      {children}
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { data: dashData, isLoading: dashLoading, isError: dashError } =
    useQuery<DashStats>({
      queryKey: ["dashboard-stats"],
      queryFn:  () => api.get("/admin/dashboard"),
    })

  const { data: demoData, isLoading: demoLoading, isError: demoError } =
    useQuery<DemoStats>({
      queryKey: ["demo-stats"],
      queryFn:  () => api.get("/admin/demo-requests/statistics"),
    })

  const isLoading = dashLoading || demoLoading
  const isError   = dashError   || demoError

  if (isLoading) return <PageLoader />

  // Normalise — API may return wrapped or direct
  const raw       = dashData as Record<string, unknown> | undefined
  const rawDemo   = demoData as Record<string, unknown> | undefined
  const stats: DashStats | null     = (raw?.data as DashStats) ?? (dashData as DashStats) ?? null
  const demoStats: DemoStats | null = (rawDemo?.data as DemoStats) ?? (demoData as DemoStats) ?? null

  const statCards: StatCardProps[] = stats ? [
    {
      title:   "Total Agencies",
      value:   stats.total_agencies ?? 0,
      icon:    BuildingIcon,
      color:   "#0ea5e9",
      bg:      "rgba(14,165,233,0.10)",
      subtext: "All registered agencies",
    },
    {
      title:   "Active Agencies",
      value:   stats.active_agencies ?? 0,
      icon:    ActivityIcon,
      color:   "#16a34a",
      bg:      "rgba(22,163,74,0.10)",
      subtext: "Currently active",
    },
    {
      title:   "Total Users",
      value:   stats.total_users ?? 0,
      icon:    UsersIcon,
      color:   "#8b5cf6",
      bg:      "rgba(139,92,246,0.10)",
      subtext: "Across all agencies",
    },
    {
      title:   "Revenue (MTD)",
      value:   fmtMoney(stats.total_revenue_mtd ?? 0),
      icon:    DollarIcon,
      color:   "#d97706",
      bg:      "rgba(217,119,6,0.10)",
      subtext: "Month to date",
    },
    {
      title:   "Pending Demos",
      value:   demoStats?.pending ?? stats.pending_demos ?? 0,
      icon:    PhoneIcon,
      color:   "#ec4899",
      bg:      "rgba(236,72,153,0.10)",
      subtext: "Awaiting scheduling",
    },
    {
      title:   "Expiring Soon",
      value:   stats.subscriptions_expiring_soon ?? 0,
      icon:    ClockIcon,
      color:   "#dc2626",
      bg:      "rgba(220,38,38,0.10)",
      subtext: "Subscriptions within 30 days",
    },
  ] : []

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:"28px" }}>

      {/* Page header */}
      <div style={{
        display:"flex", alignItems:"flex-end",
        justifyContent:"space-between", flexWrap:"wrap", gap:"12px",
      }}>
        <div>
          <h1 style={{
            fontFamily:"var(--font-inter), sans-serif",
            fontWeight:900, fontSize:"1.625rem",
            letterSpacing:"-0.025em", color:"#0a0a0a",
            margin:"0 0 4px", lineHeight:1.1,
          }}>
            Dashboard
          </h1>
          <p style={{
            fontSize:"14px", color:"#64748b",
            fontFamily:"var(--font-poppins), sans-serif",
            fontWeight:400, margin:0,
          }}>
            Welcome back — here&apos;s what&apos;s happening across RAAH.
          </p>
        </div>

        {/* Live indicator */}
        <div style={{
          display:"inline-flex", alignItems:"center", gap:"7px",
          background:"rgba(22,163,74,0.08)",
          border:"1px solid rgba(22,163,74,0.18)",
          borderRadius:"999px", padding:"6px 14px",
        }}>
          <div style={{
            width:7, height:7, borderRadius:"50%",
            background:"#16a34a",
            boxShadow:"0 0 0 3px rgba(22,163,74,0.25)",
            animation:"raah-pulse 2s ease-in-out infinite",
          }}/>
          <span style={{
            fontSize:"11px", fontWeight:700,
            fontFamily:"var(--font-inter), sans-serif",
            color:"#16a34a", letterSpacing:"0.08em",
            textTransform:"uppercase",
          }}>
            Live Data
          </span>
        </div>
      </div>

      {/* Error */}
      {isError && (
        <ErrorBanner message="Failed to load dashboard statistics. Please refresh the page." />
      )}

      {/* Stat cards */}
      {statCards.length > 0 && (
        <div style={{
          display:"grid",
          gridTemplateColumns:"repeat(auto-fit, minmax(220px, 1fr))",
          gap:"16px",
        }}>
          {statCards.map(card => (
            <StatCard key={card.title} {...card} />
          ))}
        </div>
      )}

      {/* Bottom section — Recent Agencies + Demo Funnel */}
      <div style={{
        display:"grid",
        gridTemplateColumns:"repeat(auto-fit, minmax(320px, 1fr))",
        gap:"20px",
      }}>
        <SectionCard>
          <RecentAgencies />
        </SectionCard>
        <SectionCard>
          <DemoRequestFunnel stats={demoStats} />
        </SectionCard>
      </div>

      <style>{`
        @keyframes raah-pulse {
          0%, 100% { box-shadow: 0 0 0 3px rgba(22,163,74,0.25); }
          50%       { box-shadow: 0 0 0 6px rgba(22,163,74,0.10); }
        }
      `}</style>
    </div>
  )
}