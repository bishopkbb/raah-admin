"use client"

import { useState, type FormEvent } from "react"
import type { CSSProperties } from "react"
import Image from "next/image"
import Link from "next/link"
import api from "@/lib/api"

function MailSentIllustration() {
  return (
    <svg viewBox="0 0 80 80" fill="none" width="80" height="80" aria-hidden>
      <circle cx="40" cy="40" r="38" fill="rgba(22,163,74,0.08)" stroke="rgba(22,163,74,0.16)" strokeWidth="1"/>
      <circle cx="40" cy="40" r="28" fill="rgba(22,163,74,0.12)"/>
      <rect x="20" y="28" width="40" height="28" rx="4" fill="#ffffff" stroke="#16a34a" strokeWidth="1.5"/>
      <path d="M20 28l20 16 20-16" stroke="#16a34a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="56" cy="52" r="10" fill="#16a34a"/>
      <path d="M52 52l3 3 5-5" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

export default function ForgotPasswordPage() {
  const [email,   setEmail]   = useState("")
  const [loading, setLoading] = useState(false)
  const [sent,    setSent]    = useState(false)
  const [error,   setError]   = useState<string | null>(null)
  const [focused, setFocused] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = email.trim()
    if (!trimmed) { setError("Please enter your email address."); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError("Please enter a valid email address.")
      return
    }
    setLoading(true); setError(null)
    try {
      await api.post("/auth/forgot-password", { email: trimmed, appContext: "super-admin" })
      setSent(true)
    } catch {
      setError("Something went wrong. Please try again or contact support.")
    } finally {
      setLoading(false)
    }
  }

  const inputStyle: CSSProperties = {
    width:"100%", height:"54px", padding:"0 16px",
    borderRadius:"10px",
    border:`1.5px solid ${focused?"#16a34a":error?"rgba(220,38,38,0.28)":"rgba(22,163,74,0.20)"}`,
    outline:"none", fontSize:"15px",
    fontFamily:"var(--font-poppins), sans-serif", fontWeight:400,
    color:"#0a0a0a",
    background: focused ? "#f0fdf4" : "#fafffe",
    boxShadow: focused ? "0 0 0 3px rgba(22,163,74,0.10)" : "none",
    transition:"all 0.2s ease", boxSizing:"border-box",
  }

  const btnStyle: CSSProperties = {
    width:"100%", height:"52px", borderRadius:"10px",
    background: loading ? "#15803d" : "linear-gradient(135deg,#16a34a 0%,#15803d 100%)",
    color:"#ffffff", border:"none", fontSize:"16px", fontWeight:700,
    fontFamily:"var(--font-inter),sans-serif", letterSpacing:"0.02em",
    cursor: loading ? "not-allowed" : "pointer",
    boxShadow: loading ? "none" : "0 4px 16px rgba(22,163,74,0.38)",
    transition:"all 0.2s ease",
    display:"flex", alignItems:"center", justifyContent:"center", gap:"10px",
  }

  return (
    <div style={{
      minHeight:"100vh",
      background:"#16a34a",
      display:"flex", flexDirection:"column",
      alignItems:"center", justifyContent:"center",
      padding:"40px 24px",
      fontFamily:"var(--font-poppins), sans-serif",
      position:"relative", overflow:"hidden",
    }}>

      {/* Dot grid */}
      <div aria-hidden style={{
        position:"absolute", inset:0,
        backgroundImage:"radial-gradient(circle,rgba(255,255,255,0.12) 1px,transparent 1px)",
        backgroundSize:"32px 32px", pointerEvents:"none",
      }}/>
      <div aria-hidden style={{position:"absolute",top:"-120px",right:"-120px",width:500,height:500,
        borderRadius:"50%",background:"radial-gradient(circle,rgba(255,255,255,0.10) 0%,transparent 70%)",pointerEvents:"none"}}/>
      <div aria-hidden style={{position:"absolute",bottom:"-100px",left:"-100px",width:400,height:400,
        borderRadius:"50%",background:"radial-gradient(circle,rgba(255,255,255,0.08) 0%,transparent 70%)",pointerEvents:"none"}}/>



      {/* Card */}
      <div style={{
        position:"relative", zIndex:1,
        width:"100%", maxWidth:"560px",
        background:"#ffffff", borderRadius:"20px",
        border:"1px solid rgba(22,163,74,0.16)",
        boxShadow:"0 8px 40px rgba(0,0,0,0.20)",
        overflow:"hidden",
      }}>
        <div style={{height:"5px",
          background:"linear-gradient(90deg,#0d7a3e 0%,#16a34a 45%,#4ade80 75%,#16a34a 100%)"}}/>

        <div style={{padding:"56px 56px 52px"}}>
          {/* Logo inside card — centred */}
          <div style={{display:"flex",justifyContent:"center",marginBottom:"32px"}}>
            <Image src="/raah.png" alt="RAAH Technologies" width={200} height={58}
              style={{objectFit:"contain",display:"block"}} priority/>
          </div>

          {/* ── STATE 1 — Email form ────────────────────────────────────────── */}
          {!sent && (
            <>
              <Link href="/login" style={{
                display:"inline-flex", alignItems:"center", gap:"6px",
                fontSize:"13px", fontWeight:600, color:"#64748b",
                textDecoration:"none", fontFamily:"var(--font-inter),sans-serif",
                marginBottom:"32px", transition:"color 0.15s",
              }}
                onMouseEnter={e=>(e.currentTarget.style.color="#16a34a")}
                onMouseLeave={e=>(e.currentTarget.style.color="#64748b")}
              >
                <svg viewBox="0 0 16 16" fill="none" width="14" height="14">
                  <path d="M13 8H3M7 4l-4 4 4 4" stroke="currentColor"
                    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Back to Sign In
              </Link>

              <div style={{
                width:52, height:52, borderRadius:"14px",
                background:"rgba(22,163,74,0.08)",
                border:"1px solid rgba(22,163,74,0.18)",
                display:"flex", alignItems:"center", justifyContent:"center",
                marginBottom:"24px",
              }}>
                <svg viewBox="0 0 24 24" fill="none" width="24" height="24">
                  <rect x="2" y="4" width="20" height="16" rx="3" stroke="#16a34a" strokeWidth="1.75"/>
                  <path d="M2 8l10 7 10-7" stroke="#16a34a" strokeWidth="1.75"
                    strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>

              <div style={{marginBottom:"32px",textAlign:"center"}}>
                <h2 style={{
                  fontFamily:"var(--font-inter),sans-serif", fontWeight:900,
                  fontSize:"2rem", letterSpacing:"-0.025em", color:"#0a0a0a",
                  marginBottom:"10px", lineHeight:1.1, textAlign:"center",
                }}>
                  Forgot your password?
                </h2>
                <p style={{fontSize:"15px", color:"#64748b", fontWeight:400,
                  lineHeight:1.65, margin:"0 auto", maxWidth:"380px", textAlign:"center"}}>
                  No problem. Enter your admin email address and we will send you a secure link to reset your password.
                </p>
              </div>

              {error && (
                <div style={{
                  display:"flex", alignItems:"flex-start", gap:"10px",
                  background:"#fef2f2", border:"1px solid rgba(220,38,38,0.20)",
                  borderRadius:"10px", padding:"13px 15px", marginBottom:"24px",
                }}>
                  <svg viewBox="0 0 16 16" fill="none" width="16" height="16"
                    style={{flexShrink:0, marginTop:"1px"}}>
                    <circle cx="8" cy="8" r="7" stroke="#dc2626" strokeWidth="1.5"/>
                    <path d="M8 5v3M8 11h.01" stroke="#dc2626" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  <p style={{fontSize:"13px", color:"#dc2626", fontWeight:500,
                    lineHeight:1.5, margin:0}}>{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div style={{marginBottom:"24px"}}>
                  <label style={{
                    display:"block", fontSize:"12px", fontWeight:700,
                    fontFamily:"var(--font-inter),sans-serif", color:"#374151",
                    letterSpacing:"0.06em", textTransform:"uppercase", marginBottom:"8px",
                  }}>
                    Email Address
                  </label>
                  <input type="email" value={email}
                    onChange={e=>setEmail(e.target.value)}
                    onFocus={()=>setFocused(true)}
                    onBlur={()=>setFocused(false)}
                    placeholder="you@raahhealth.org"
                    autoComplete="email" required
                    style={inputStyle}/>
                </div>

                <button type="submit" disabled={loading} style={btnStyle}
                  onMouseEnter={e=>{if(!loading){const b=e.currentTarget;b.style.background="linear-gradient(135deg,#15803d 0%,#0d7a3e 100%)";b.style.transform="translateY(-1px)";b.style.boxShadow="0 8px 24px rgba(22,163,74,0.44)"}}}
                  onMouseLeave={e=>{const b=e.currentTarget;b.style.background=loading?"#15803d":"linear-gradient(135deg,#16a34a 0%,#15803d 100%)";b.style.transform="translateY(0)";b.style.boxShadow=loading?"none":"0 4px 16px rgba(22,163,74,0.38)"}}>
                  {loading ? (
                    <>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                        style={{animation:"raah-spin 0.8s linear infinite"}}>
                        <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.30)" strokeWidth="3"/>
                        <path d="M12 2a10 10 0 0 1 10 10" stroke="#fff" strokeWidth="3" strokeLinecap="round"/>
                      </svg>
                      Sending reset link…
                    </>
                  ) : (
                    <>Send Reset Link</>
                  )}
                </button>

                <div style={{textAlign:"center", marginTop:"20px"}}>
                  <span style={{fontSize:"13px", color:"#94a3b8",
                    fontFamily:"var(--font-inter),sans-serif"}}>
                    Remember your password?{" "}
                  </span>
                  <Link href="/login" style={{
                    fontSize:"13px", fontWeight:600, color:"#16a34a",
                    textDecoration:"none", fontFamily:"var(--font-inter),sans-serif",
                  }}
                    onMouseEnter={e=>(e.currentTarget.style.textDecoration="underline")}
                    onMouseLeave={e=>(e.currentTarget.style.textDecoration="none")}
                  >
                    Sign In
                  </Link>
                </div>
              </form>
            </>
          )}

          {/* ── STATE 2 — Success ───────────────────────────────────────────── */}
          {sent && (
            <div style={{textAlign:"center"}}>
              <div style={{display:"flex", justifyContent:"center", marginBottom:"28px"}}>
                <MailSentIllustration/>
              </div>

              <h2 style={{
                fontFamily:"var(--font-inter),sans-serif", fontWeight:900,
                fontSize:"2rem", letterSpacing:"-0.025em", color:"#0a0a0a",
                marginBottom:"12px", lineHeight:1.1,
              }}>
                Check your email
              </h2>

              <p style={{fontSize:"15px", color:"#64748b", fontWeight:400,
                lineHeight:1.70, marginBottom:"8px"}}>
                If{" "}
                <span style={{fontWeight:600, color:"#374151"}}>{email}</span>
                {" "}is registered, we have sent a password reset link to that address.
              </p>
              <p style={{fontSize:"13px", color:"#94a3b8", fontWeight:400,
                lineHeight:1.65, marginBottom:"36px"}}>
                The link expires in 15 minutes. Check your spam folder if you do not see it.
              </p>

              <div style={{
                background:"#f0fdf4", border:"1px solid rgba(22,163,74,0.18)",
                borderRadius:"10px", padding:"16px 20px", marginBottom:"32px",
                textAlign:"left", display:"flex", gap:"14px", alignItems:"flex-start",
              }}>
                <div style={{
                  width:32, height:32, borderRadius:"8px",
                  background:"rgba(22,163,74,0.10)", border:"1px solid rgba(22,163,74,0.18)",
                  display:"flex", alignItems:"center", justifyContent:"center",
                  flexShrink:0, marginTop:"1px",
                }}>
                  <svg viewBox="0 0 16 16" fill="none" width="14" height="14">
                    <circle cx="8" cy="8" r="7" stroke="#16a34a" strokeWidth="1.4"/>
                    <path d="M8 7v4M8 5h.01" stroke="#16a34a" strokeWidth="1.4" strokeLinecap="round"/>
                  </svg>
                </div>
                <div>
                  <p style={{fontSize:"13px", fontWeight:600, color:"#0a0a0a",
                    marginBottom:"4px", fontFamily:"var(--font-inter),sans-serif"}}>
                    Did not receive the email?
                  </p>
                  <p style={{fontSize:"13px", color:"#64748b", fontWeight:400,
                    lineHeight:1.60, margin:0}}>
                    Check your spam folder, or{" "}
                    <button onClick={()=>{setSent(false);setError(null)}}
                      style={{background:"none",border:"none",padding:0,
                        fontSize:"13px",fontWeight:600,color:"#16a34a",
                        cursor:"pointer",textDecoration:"underline",
                        fontFamily:"var(--font-poppins),sans-serif"}}>
                      try a different email
                    </button>.
                  </p>
                </div>
              </div>

              <Link href="/login" style={{
                display:"flex", alignItems:"center", justifyContent:"center",
                gap:"8px", width:"100%", height:"52px", borderRadius:"10px",
                background:"linear-gradient(135deg,#16a34a 0%,#15803d 100%)",
                color:"#ffffff", textDecoration:"none",
                fontSize:"16px", fontWeight:700,
                fontFamily:"var(--font-inter),sans-serif", letterSpacing:"0.02em",
                boxShadow:"0 4px 16px rgba(22,163,74,0.38)", transition:"all 0.2s ease",
              }}
                onMouseEnter={e=>{const a=e.currentTarget as HTMLAnchorElement;a.style.background="linear-gradient(135deg,#15803d 0%,#0d7a3e 100%)";a.style.transform="translateY(-1px)";a.style.boxShadow="0 8px 24px rgba(22,163,74,0.44)"}}
                onMouseLeave={e=>{const a=e.currentTarget as HTMLAnchorElement;a.style.background="linear-gradient(135deg,#16a34a 0%,#15803d 100%)";a.style.transform="translateY(0)";a.style.boxShadow="0 4px 16px rgba(22,163,74,0.38)"}}
              >
                <svg viewBox="0 0 16 16" fill="none" width="14" height="14">
                  <path d="M13 8H3M7 4l-4 4 4 4" stroke="currentColor"
                    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Back to Sign In
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <p style={{
        position:"relative", zIndex:1, marginTop:"28px",
        fontSize:"12px", color:"rgba(220,252,231,0.55)", textAlign:"center",
        fontFamily:"var(--font-inter),sans-serif",
      }}>
        © {new Date().getFullYear()} RAAH Technologies · All rights reserved
      </p>

      <style>{`
        @keyframes raah-spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}