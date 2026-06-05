"use client"

/**
 * components/dashboard/RecentAgencies.tsx — RAAH Admin
 * Replaces: src/components/admin/RecentAgencies.jsx
 *
 * API: GET /admin/agencies?limit=5&page=1
 * Shows the 5 most recently signed-up agencies with plan badge + link to full list.
 */

import { useQuery } from "@tanstack/react-query"
import Link from "next/link"
import api from "@/lib/api"
import { toStatusLabel, toStatusColor } from "@/lib/constants"
import Spinner from "@/components/ui/Spinner"
import { BuildingIcon, ArrowRightIcon } from "@/components/icons"

// ─── Types ────────────────────────────────────────────────────────────────────

interface Agency {
  id:          string
  agency_name: string
  status:      string
  createdAt:   string
  users?:      { email: string }[]
  subscription?: {
    plan?: { name: string; code: string }
  }
}

interface AgenciesResponse {
  data:  Agency[]
  total: number
}

// ─── Plan badge ───────────────────────────────────────────────────────────────

function PlanBadge({ plan }: { plan?: { name: string; code: string } }) {
  const label = plan?.name ?? "No Plan"
  const color = plan
    ? plan.code === "trial"
      ? "#d97706"
      : "#16a34a"
    : "#94a3b8"
  const bg = plan
    ? plan.code === "trial"
      ? "rgba(217,119,6,0.10)"
      : "rgba(22,163,74,0.10)"
    : "rgba(148,163,184,0.12)"

  return (
    <span style={{
      display:      "inline-flex",
      alignItems:   "center",
      padding:      "2px 10px",
      borderRadius: "999px",
      fontSize:     "11px",
      fontWeight:   600,
      fontFamily:   "var(--font-inter), sans-serif",
      color,
      background:   bg,
      border:       `1px solid ${color}22`,
      whiteSpace:   "nowrap",
    }}>
      {label}
    </span>
  )
}

// ─── Status badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const label = toStatusLabel(status)
  const color = toStatusColor(status)
  return (
    <span style={{
      display:      "inline-flex",
      alignItems:   "center",
      padding:      "2px 8px",
      borderRadius: "999px",
      fontSize:     "10px",
      fontWeight:   600,
      fontFamily:   "var(--font-inter), sans-serif",
      color,
      background:   `${color}14`,
      border:       `1px solid ${color}22`,
      whiteSpace:   "nowrap",
    }}>
      {label}
    </span>
  )
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function RecentAgencies() {
  const { data, isLoading, isError } = useQuery<AgenciesResponse>({
    queryKey: ["recent-agencies"],
    queryFn:  () => api.get("/admin/agencies", { params: { limit: 5, page: 1 } }),
  })

  const raw2      = data as Record<string, unknown> | undefined
  const agencies: Agency[] = (raw2?.data as Agency[]) ?? (raw2?.agencies as Agency[]) ?? []

  return (
    <div>
      {/* Header */}
      <div style={{
        display:       "flex",
        alignItems:    "center",
        justifyContent:"space-between",
        marginBottom:  "20px",
      }}>
        <div>
          <h3 style={{
            fontFamily:    "var(--font-inter), sans-serif",
            fontWeight:    800,
            fontSize:      "1rem",
            letterSpacing: "-0.01em",
            color:         "#0a0a0a",
            margin:        0,
          }}>
            Recent Agency Signups
          </h3>
          <p style={{ fontSize:"12px", color:"#94a3b8", margin:"2px 0 0", fontWeight:400 }}>
            Latest 5 onboarded agencies
          </p>
        </div>
        <Link href="/admin/agencies" style={{
          display:       "inline-flex",
          alignItems:    "center",
          gap:           "4px",
          fontSize:      "12px",
          fontWeight:    600,
          color:         "#16a34a",
          textDecoration:"none",
          fontFamily:    "var(--font-inter), sans-serif",
        }}
          onMouseEnter={e => (e.currentTarget.style.textDecoration = "underline")}
          onMouseLeave={e => (e.currentTarget.style.textDecoration = "none")}
        >
          View all
          <ArrowRightIcon size={12} color="currentColor" strokeWidth={2.5} />
        </Link>
      </div>

      {/* Loading */}
      {isLoading && (
        <div style={{ display:"flex", justifyContent:"center", padding:"40px 0" }}>
          <Spinner size="md" />
        </div>
      )}

      {/* Error */}
      {isError && (
        <div style={{
          background:"#fef2f2", border:"1px solid rgba(220,38,38,0.20)",
          borderRadius:"10px", padding:"14px 16px",
          fontSize:"13px", color:"#dc2626", fontWeight:500,
        }}>
          Could not load recent agencies.
        </div>
      )}

      {/* List */}
      {!isLoading && !isError && (
        agencies.length === 0 ? (
          <div style={{
            textAlign:"center", padding:"40px 0",
            color:"#94a3b8", fontSize:"13px",
            fontFamily:"var(--font-poppins), sans-serif",
          }}>
            No agencies have signed up yet.
          </div>
        ) : (
          <ul style={{ listStyle:"none", margin:0, padding:0 }}>
            {agencies.map((agency, idx) => {
              const adminEmail = agency.users?.[0]?.email ?? "No admin email"
              const plan       = agency.subscription?.plan
              return (
                <li key={agency.id} style={{
                  display:      "flex",
                  alignItems:   "center",
                  gap:          "12px",
                  padding:      "12px 0",
                  borderBottom: idx < agencies.length - 1
                    ? "1px solid rgba(22,163,74,0.08)"
                    : "none",
                }}>
                  {/* Icon */}
                  <div style={{
                    width:40, height:40, borderRadius:"10px",
                    background:"rgba(22,163,74,0.08)",
                    border:"1px solid rgba(22,163,74,0.15)",
                    display:"flex", alignItems:"center", justifyContent:"center",
                    flexShrink:0,
                  }}>
                    <BuildingIcon size={18} color="#16a34a" strokeWidth={1.75} />
                  </div>

                  {/* Info */}
                  <div style={{ flex:1, minWidth:0 }}>
                    <p style={{
                      fontSize:"13px", fontWeight:600,
                      fontFamily:"var(--font-inter), sans-serif",
                      color:"#0a0a0a", margin:0,
                      overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap",
                    }}>
                      {agency.agency_name}
                    </p>
                    <p style={{
                      fontSize:"11px", color:"#64748b", margin:"2px 0 0",
                      fontFamily:"var(--font-poppins), sans-serif",
                      overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap",
                    }}>
                      {adminEmail}
                    </p>
                  </div>

                  {/* Right badges */}
                  <div style={{
                    display:"flex", flexDirection:"column",
                    alignItems:"flex-end", gap:"4px", flexShrink:0,
                  }}>
                    <PlanBadge plan={plan} />
                    <StatusBadge status={agency.status} />
                  </div>
                </li>
              )
            })}
          </ul>
        )
      )}
    </div>
  )
}