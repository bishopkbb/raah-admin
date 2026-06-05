"use client"

/**
 * app/(dashboard)/layout.tsx — RAAH Admin Dashboard Shell
 *
 * Replaces: src/layouts/DashboardLayout.jsx
 *
 * Features:
 * - Route guard — redirects to /login if not authenticated
 * - Collapsible sidebar (desktop: always visible | mobile: slide-in overlay)
 * - Topbar with bell icon + user avatar dropdown
 * - Change password modal (opens from avatar dropdown)
 * - Active nav item detection via usePathname
 * - Bespoke SVG icons — no heroicons, no headlessui
 * - No framer-motion — CSS transitions only
 */

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  type ReactNode,
} from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useAuth } from "@/components/providers/AuthProvider"
import { FullScreenLoader } from "@/components/ui/Spinner"
import Modal from "@/components/ui/Modal"
import { NAV_ITEMS, type NavItem } from "@/lib/constants"
import { ICON_MAP } from "@/components/icons"
import { initials } from "@/lib/utils"
import {
  MenuIcon,
  XIcon,
  BellIcon,
  LockIcon,
  LogoutIcon,
  ChevronDownIcon,
} from "@/components/icons"

// ─── Nav item groups ──────────────────────────────────────────────────────────

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Overview",
    items: NAV_ITEMS.filter(i => i.group === "Overview"),
  },
  {
    label: "Management",
    items: NAV_ITEMS.filter(i => i.group === "Management" || (!i.group && ["subscriptions","subscription-plans"].some(s => i.href.includes(s)))),
  },
  {
    label: "Leads",
    items: NAV_ITEMS.filter(i => i.group === "Leads" || (!i.group && ["demo-requests","pricing-requests"].some(s => i.href.includes(s)))),
  },
  {
    label: "System",
    items: NAV_ITEMS.filter(i => i.group === "System" || (!i.group && ["users","support","audit-logs","reports","settings"].some(s => i.href.includes(s)))),
  },
]

// ─── Sidebar nav item ─────────────────────────────────────────────────────────

function NavLink({
  item,
  active,
  onClick,
}: {
  item:    NavItem
  active:  boolean
  onClick: () => void
}) {
  const IconComp = ICON_MAP[item.icon]

  return (
    <Link
      href={item.href}
      onClick={onClick}
      style={{
        display:       "flex",
        alignItems:    "center",
        gap:           "10px",
        padding:       "9px 12px",
        borderRadius:  "9px",
        textDecoration:"none",
        background:    active ? "#16a34a" : "transparent",
        color:         active ? "#ffffff" : "#4b5563",
        fontFamily:    "var(--font-poppins), sans-serif",
        fontSize:      "13.5px",
        fontWeight:    active ? 600 : 500,
        transition:    "all 0.15s",
        position:      "relative",
      }}
      onMouseEnter={e => {
        if (!active) {
          e.currentTarget.style.background = "rgba(22,163,74,0.08)"
          e.currentTarget.style.color      = "#16a34a"
        }
      }}
      onMouseLeave={e => {
        if (!active) {
          e.currentTarget.style.background = "transparent"
          e.currentTarget.style.color      = "#4b5563"
        }
      }}
    >
      {IconComp && (
        <IconComp
          size={18}
          color={active ? "#ffffff" : "currentColor"}
          strokeWidth={active ? 2.2 : 1.75}
        />
      )}
      <span>{item.name}</span>

      {/* Active indicator dot */}
      {active && (
        <span style={{
          marginLeft:  "auto",
          width:       6,
          height:      6,
          borderRadius:"50%",
          background:  "rgba(255,255,255,0.70)",
          flexShrink:  0,
        }}/>
      )}
    </Link>
  )
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

function Sidebar({
  open,
  onClose,
  pathname,
}: {
  open:     boolean
  onClose:  () => void
  pathname: string
}) {
  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          onClick={onClose}
          style={{
            position:"fixed", inset:0, zIndex:40,
            background:"rgba(5,46,22,0.50)",
            backdropFilter:"blur(2px)",
          }}
          aria-hidden
        />
      )}

      {/* Sidebar panel */}
      <aside style={{
        position:  "fixed",
        top:       0,
        left:      0,
        bottom:    0,
        zIndex:    41,
        width:     "248px",
        background:"#ffffff",
        borderRight:"1px solid rgba(22,163,74,0.12)",
        display:   "flex",
        flexDirection:"column",
        transform: open ? "translateX(0)" : "translateX(-100%)",
        transition:"transform 0.28s cubic-bezier(0.4,0,0.2,1)",
        boxShadow: open ? "4px 0 24px rgba(5,46,22,0.12)" : "none",
      }}
        // Desktop: always visible
        className="lg-sidebar"
      >
        {/* Logo area */}
        <div style={{
          padding:      "20px 20px 16px",
          borderBottom: "1px solid rgba(22,163,74,0.10)",
          display:      "flex",
          alignItems:   "center",
          justifyContent:"space-between",
          flexShrink:   0,
        }}>
          <Link href="/admin/dashboard" style={{display:"flex",alignItems:"center"}}>
            <Image
              src="/raah.png"
              alt="RAAH Technologies"
              width={120}
              height={34}
              style={{objectFit:"contain", objectPosition:"left"}}
              priority
            />
          </Link>

          {/* Close button — mobile only */}
          <button
            type="button"
            onClick={onClose}
            className="lg-hide"
            style={{
              display:"flex", alignItems:"center", justifyContent:"center",
              width:32, height:32, borderRadius:"8px",
              border:"none", background:"transparent",
              color:"#64748b", cursor:"pointer",
            }}
          >
            <XIcon size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav style={{
          flex:1, overflowY:"auto",
          padding:"12px 12px 20px",
          display:"flex", flexDirection:"column", gap:"20px",
        }}>
          {NAV_GROUPS.map(group => (
            group.items.length === 0 ? null : (
              <div key={group.label}>
                <p style={{
                  fontSize:"10px", fontWeight:700,
                  fontFamily:"var(--font-inter), sans-serif",
                  color:"#94a3b8", letterSpacing:"0.10em",
                  textTransform:"uppercase",
                  padding:"0 12px", marginBottom:"6px",
                }}>
                  {group.label}
                </p>
                <div style={{display:"flex", flexDirection:"column", gap:"2px"}}>
                  {group.items.map(item => (
                    <NavLink
                      key={item.href}
                      item={item}
                      active={pathname.startsWith(item.href)}
                      onClick={onClose}
                    />
                  ))}
                </div>
              </div>
            )
          ))}
        </nav>

        {/* Sidebar footer */}
        <div style={{
          padding:     "14px 20px",
          borderTop:   "1px solid rgba(22,163,74,0.10)",
          flexShrink:  0,
        }}>
          <div style={{
            display:"flex", alignItems:"center", gap:"8px",
            padding:"8px 10px",
            background:"rgba(22,163,74,0.06)",
            borderRadius:"8px",
          }}>
            <div style={{
              width:7, height:7, borderRadius:"50%",
              background:"#16a34a", flexShrink:0,
              boxShadow:"0 0 0 2px rgba(22,163,74,0.25)",
            }}/>
            <span style={{
              fontSize:"11px", fontWeight:600,
              fontFamily:"var(--font-inter), sans-serif",
              color:"#16a34a", letterSpacing:"0.06em",
              textTransform:"uppercase",
            }}>
              System Online
            </span>
          </div>
        </div>
      </aside>

      <style>{`
        @media (min-width: 1024px) {
          .lg-sidebar {
            position: relative !important;
            transform: translateX(0) !important;
            box-shadow: none !important;
            flex-shrink: 0;
          }
          .lg-hide { display: none !important; }
        }
      `}</style>
    </>
  )
}

// ─── Avatar dropdown ──────────────────────────────────────────────────────────

function AvatarDropdown({
  name,
  email,
  onChangePassword,
  onLogout,
}: {
  name:             string
  email:            string
  onChangePassword: () => void
  onLogout:         () => void
}) {
  const [open, setOpen] = useState(false)
  const ref  = useRef<HTMLDivElement>(null)

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  const initStr = initials(name)

  return (
    <div ref={ref} style={{position:"relative"}}>
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        style={{
          display:"flex", alignItems:"center", gap:"8px",
          padding:"4px 8px 4px 4px",
          borderRadius:"999px",
          border:"1.5px solid rgba(22,163,74,0.18)",
          background:"#ffffff",
          cursor:"pointer",
          transition:"all 0.15s",
        }}
        onMouseEnter={e=>{e.currentTarget.style.borderColor="#16a34a";e.currentTarget.style.background="#f0fdf4"}}
        onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(22,163,74,0.18)";e.currentTarget.style.background="#ffffff"}}
      >
        {/* Avatar */}
        <div style={{
          width:32, height:32, borderRadius:"50%",
          background:"linear-gradient(135deg,#16a34a,#15803d)",
          display:"flex", alignItems:"center", justifyContent:"center",
          flexShrink:0,
        }}>
          <span style={{
            fontSize:"12px", fontWeight:700,
            fontFamily:"var(--font-inter), sans-serif",
            color:"#ffffff", letterSpacing:"0.04em",
          }}>
            {initStr}
          </span>
        </div>

        {/* Name — desktop only */}
        <span style={{
          fontSize:"13px", fontWeight:600,
          fontFamily:"var(--font-poppins), sans-serif",
          color:"#374151", maxWidth:"120px",
          overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap",
        }}
          className="lg-show-name"
        >
          {name}
        </span>
        <ChevronDownIcon
          size={14} color="#94a3b8" strokeWidth={2.5}
          style={{ transition:"transform 0.2s", transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div style={{
          position:"absolute", right:0, top:"calc(100% + 8px)",
          width:"220px",
          background:"#ffffff",
          borderRadius:"12px",
          border:"1px solid rgba(22,163,74,0.14)",
          boxShadow:"0 8px 32px rgba(5,46,22,0.14)",
          overflow:"hidden",
          zIndex:100,
          animation:"raah-dropdown 0.15s ease forwards",
        }}>
          <style>{`@keyframes raah-dropdown { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }`}</style>

          {/* User info */}
          <div style={{
            padding:"14px 16px 12px",
            borderBottom:"1px solid rgba(22,163,74,0.08)",
          }}>
            <div style={{display:"flex", alignItems:"center", gap:"10px"}}>
              <div style={{
                width:36, height:36, borderRadius:"50%",
                background:"linear-gradient(135deg,#16a34a,#15803d)",
                display:"flex", alignItems:"center", justifyContent:"center",
                flexShrink:0,
              }}>
                <span style={{fontSize:"13px",fontWeight:700,fontFamily:"var(--font-inter),sans-serif",color:"#ffffff"}}>
                  {initStr}
                </span>
              </div>
              <div style={{minWidth:0}}>
                <p style={{
                  fontSize:"13px", fontWeight:700,
                  fontFamily:"var(--font-inter), sans-serif",
                  color:"#0a0a0a", margin:0,
                  overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap",
                }}>
                  {name}
                </p>
                <p style={{
                  fontSize:"11px", fontWeight:400,
                  fontFamily:"var(--font-poppins), sans-serif",
                  color:"#64748b", margin:0,
                  overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap",
                }}>
                  {email}
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div style={{padding:"6px"}}>
            {[
              {
                icon: <LockIcon size={15} color="currentColor"/>,
                label:"Change Password",
                onClick:() => { setOpen(false); onChangePassword() },
                color:"#374151",
              },
              {
                icon: <LogoutIcon size={15} color="#dc2626"/>,
                label:"Sign Out",
                onClick:() => { setOpen(false); onLogout() },
                color:"#dc2626",
              },
            ].map(item => (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                style={{
                  width:"100%", display:"flex", alignItems:"center", gap:"10px",
                  padding:"9px 12px", borderRadius:"8px",
                  border:"none", background:"transparent",
                  fontSize:"13px", fontWeight:500,
                  fontFamily:"var(--font-poppins), sans-serif",
                  color:item.color, cursor:"pointer",
                  textAlign:"left", transition:"background 0.12s",
                }}
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(22,163,74,0.06)" }}
                onMouseLeave={e => { e.currentTarget.style.background = "transparent" }}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <style>{`
        .lg-show-name { display: none; }
        @media (min-width: 1024px) { .lg-show-name { display: inline !important; } }
      `}</style>
    </div>
  )
}

// ─── Topbar ───────────────────────────────────────────────────────────────────

function Topbar({
  onMenuClick,
  user,
  onChangePassword,
  onLogout,
}: {
  onMenuClick:      () => void
  user:             { name: string; email: string }
  onChangePassword: () => void
  onLogout:         () => void
}) {
  return (
    <header style={{
      height:      "60px",
      flexShrink:  0,
      display:     "flex",
      alignItems:  "center",
      justifyContent:"space-between",
      padding:     "0 20px",
      background:  "#ffffff",
      borderBottom:"1px solid rgba(22,163,74,0.10)",
      boxShadow:   "0 1px 8px rgba(5,46,22,0.05)",
      position:    "sticky",
      top:         0,
      zIndex:      30,
    }}>
      {/* Left — hamburger */}
      <button
        type="button"
        onClick={onMenuClick}
        className="lg-hide-topbar"
        style={{
          display:"flex", alignItems:"center", justifyContent:"center",
          width:36, height:36, borderRadius:"8px",
          border:"1.5px solid rgba(22,163,74,0.16)",
          background:"#ffffff", color:"#374151",
          cursor:"pointer", flexShrink:0,
        }}
        aria-label="Open navigation"
      >
        <MenuIcon size={18} />
      </button>

      {/* Centre — page title placeholder (filled by pages via context if needed) */}
      <div style={{flex:1, padding:"0 16px"}}>
        <div style={{
          display:"inline-flex", alignItems:"center", gap:"8px",
          background:"rgba(22,163,74,0.06)",
          border:"1px solid rgba(22,163,74,0.14)",
          borderRadius:"999px",
          padding:"4px 12px",
        }}>
          <div style={{width:6, height:6, borderRadius:"50%", background:"#16a34a"}}/>
          <span style={{
            fontSize:"11px", fontWeight:700,
            fontFamily:"var(--font-inter), sans-serif",
            color:"#16a34a", letterSpacing:"0.08em",
            textTransform:"uppercase",
          }}>
            Super Admin
          </span>
        </div>
      </div>

      {/* Right — bell + avatar */}
      <div style={{display:"flex", alignItems:"center", gap:"10px"}}>
        {/* Bell */}
        <button
          type="button"
          style={{
            display:"flex", alignItems:"center", justifyContent:"center",
            width:36, height:36, borderRadius:"9px",
            border:"1.5px solid rgba(22,163,74,0.16)",
            background:"#ffffff", color:"#64748b",
            cursor:"pointer", transition:"all 0.15s",
          }}
          onMouseEnter={e=>{e.currentTarget.style.background="#f0fdf4";e.currentTarget.style.borderColor="#16a34a";e.currentTarget.style.color="#16a34a"}}
          onMouseLeave={e=>{e.currentTarget.style.background="#ffffff";e.currentTarget.style.borderColor="rgba(22,163,74,0.16)";e.currentTarget.style.color="#64748b"}}
          aria-label="Notifications"
        >
          <BellIcon size={17} color="currentColor" />
        </button>

        {/* Avatar dropdown */}
        <AvatarDropdown
          name={user.name}
          email={user.email}
          onChangePassword={onChangePassword}
          onLogout={onLogout}
        />
      </div>

      <style>{`
        .lg-hide-topbar { display: flex; }
        @media (min-width: 1024px) { .lg-hide-topbar { display: none !important; } }
      `}</style>
    </header>
  )
}

// ─── Layout ───────────────────────────────────────────────────────────────────

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, isLoading, isAuthenticated, logout } = useAuth()
  const pathname = usePathname()
  const router   = useRouter()

  const [sidebarOpen,      setSidebarOpen]      = useState(false)
  const [pwModalOpen,      setPwModalOpen]       = useState(false)

  // Route guard
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login")
    }
  }, [isLoading, isAuthenticated, router])

  const handleLogout         = useCallback(() => logout(), [logout])
  const handleChangePassword = useCallback(() => setPwModalOpen(true), [])

  // Show full-screen loader while session is being verified
  if (isLoading) return <FullScreenLoader />

  // Prevent flash of dashboard before redirect
  if (!isAuthenticated) return null

  return (
    <div style={{
      display:   "flex",
      height:    "100vh",
      overflow:  "hidden",
      background:"#f0fdf4",
      fontFamily:"var(--font-poppins), sans-serif",
    }}>
      {/* Sidebar */}
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        pathname={pathname}
      />

      {/* Main */}
      <div style={{
        flex:1, display:"flex", flexDirection:"column",
        overflow:"hidden", minWidth:0,
      }}>
        {/* Topbar */}
        <Topbar
          onMenuClick={() => setSidebarOpen(v => !v)}
          user={{ name: user!.name, email: user!.email }}
          onChangePassword={handleChangePassword}
          onLogout={handleLogout}
        />

        {/* Page content */}
        <main style={{
          flex:1, overflowY:"auto",
          padding:"28px 28px 40px",
        }}>
          {children}
        </main>
      </div>

      {/* Change password modal — ChangePasswordForm will be built in settings step */}
      <Modal
        isOpen={pwModalOpen}
        onClose={() => setPwModalOpen(false)}
        title="Change Password"
        size="sm"
      >
        <div style={{
          textAlign:"center", padding:"24px 0",
          color:"#64748b", fontSize:"14px",
          fontFamily:"var(--font-poppins), sans-serif",
        }}>
          Change password form coming soon.
        </div>
      </Modal>
    </div>
  )
}