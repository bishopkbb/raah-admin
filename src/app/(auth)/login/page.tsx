"use client"

import { useState, type FormEvent } from "react"
import type { CSSProperties } from "react"
import Image from "next/image"
import Link from "next/link"
import { useAuth } from "@/components/providers/AuthProvider"
import { ApiError } from "@/lib/api"
import { EyeIcon, EyeOffIcon } from "@/components/icons"

export default function LoginPage() {
  const { login } = useAuth()
  const [email,    setEmail]    = useState("")
  const [password, setPassword] = useState("")
  const [showPw,   setShowPw]   = useState(false)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState<string | null>(null)
  const [focused,  setFocused]  = useState<"email"|"password"|null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!email.trim() || !password) { setError("Please enter your email and password."); return }
    setLoading(true); setError(null)
    try {
      await login(email.trim(), password)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Login failed. Please check your credentials.")
      setLoading(false)
    }
  }

  const inputStyle = (field: "email"|"password"): CSSProperties => ({
    width:"100%", height:"54px",
    padding: field==="password" ? "0 52px 0 16px" : "0 16px",
    borderRadius:"10px",
    border:`1.5px solid ${focused===field?"#16a34a":error?"rgba(220,38,38,0.28)":"rgba(22,163,74,0.20)"}`,
    outline:"none", fontSize:"15px",
    fontFamily:"var(--font-poppins), sans-serif", fontWeight:400,
    color:"#0a0a0a",
    background: focused===field ? "#f0fdf4" : "#fafffe",
    boxShadow: focused===field ? "0 0 0 3px rgba(22,163,74,0.10)" : "none",
    transition:"all 0.2s ease", boxSizing:"border-box" as const,
  })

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

      {/* Dot grid overlay */}
      <div aria-hidden style={{
        position:"absolute", inset:0,
        backgroundImage:"radial-gradient(circle,rgba(255,255,255,0.12) 1px,transparent 1px)",
        backgroundSize:"32px 32px", pointerEvents:"none",
      }}/>

      {/* Radial glows */}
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

          <div style={{marginBottom:"34px",textAlign:"center"}}>
            <h2 style={{
              fontFamily:"var(--font-inter),sans-serif",fontWeight:900,
              fontSize:"2rem",letterSpacing:"-0.025em",color:"#0a0a0a",
              marginBottom:"10px",lineHeight:1.1,
            }}>Welcome back</h2>
            <p style={{fontSize:"15px",color:"#64748b",fontWeight:400,lineHeight:1.6,margin:0}}>
              Sign in to your Admin Portal account to continue
            </p>
          </div>

          {error && (
            <div style={{
              display:"flex",alignItems:"flex-start",gap:"10px",
              background:"#fef2f2",border:"1px solid rgba(220,38,38,0.20)",
              borderRadius:"10px",padding:"13px 15px",marginBottom:"24px",
            }}>
              <svg viewBox="0 0 16 16" fill="none" width="16" height="16" style={{flexShrink:0,marginTop:"1px"}}>
                <circle cx="8" cy="8" r="7" stroke="#dc2626" strokeWidth="1.5"/>
                <path d="M8 5v3M8 11h.01" stroke="#dc2626" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              <p style={{fontSize:"13px",color:"#dc2626",fontWeight:500,lineHeight:1.5,margin:0}}>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div style={{marginBottom:"20px"}}>
              <label style={{display:"block",fontSize:"12px",fontWeight:700,
                fontFamily:"var(--font-inter),sans-serif",color:"#374151",
                letterSpacing:"0.06em",textTransform:"uppercase",marginBottom:"8px"}}>
                Email Address
              </label>
              <input type="email" value={email}
                onChange={e=>setEmail(e.target.value)}
                onFocus={()=>setFocused("email")}
                onBlur={()=>setFocused(null)}
                placeholder="you@raahhealth.org"
                autoComplete="email" required
                style={inputStyle("email")}/>
            </div>

            <div style={{marginBottom:"12px"}}>
              <label style={{display:"block",fontSize:"12px",fontWeight:700,
                fontFamily:"var(--font-inter),sans-serif",color:"#374151",
                letterSpacing:"0.06em",textTransform:"uppercase",marginBottom:"8px"}}>
                Password
              </label>
              <div style={{position:"relative"}}>
                <input type={showPw?"text":"password"} value={password}
                  onChange={e=>setPassword(e.target.value)}
                  onFocus={()=>setFocused("password")}
                  onBlur={()=>setFocused(null)}
                  placeholder="Enter your password"
                  autoComplete="current-password" required
                  style={inputStyle("password")}/>
                <button type="button" onClick={()=>setShowPw(v=>!v)}
                  aria-label={showPw?"Hide password":"Show password"}
                  style={{position:"absolute",right:"14px",top:"50%",transform:"translateY(-50%)",
                    background:"none",border:"none",padding:"4px",cursor:"pointer",
                    color:"#94a3b8",display:"flex",alignItems:"center",lineHeight:1}}>
                  {showPw ? <EyeOffIcon size={18} color="currentColor"/> : <EyeIcon size={18} color="currentColor"/>}
                </button>
              </div>
            </div>

            {/* Remember me */}
            <div style={{display:"flex",alignItems:"center",gap:"10px",margin:"16px 0 4px"}}>
              <input type="checkbox" id="remember-me"
                style={{width:"18px",height:"18px",accentColor:"#16a34a",cursor:"pointer",flexShrink:0}}/>
              <label htmlFor="remember-me" style={{fontSize:"14px",fontWeight:500,color:"#374151",
                fontFamily:"var(--font-poppins),sans-serif",cursor:"pointer",userSelect:"none" as const}}>
                Remember me 
              </label>
            </div>

            {/* Submit */}
            <button type="submit" disabled={loading}
              style={{
                width:"100%",height:"52px",borderRadius:"10px",
                background:loading?"#15803d":"linear-gradient(135deg,#16a34a 0%,#15803d 100%)",
                color:"#ffffff",border:"none",fontSize:"16px",fontWeight:700,
                fontFamily:"var(--font-inter),sans-serif",letterSpacing:"0.02em",
                cursor:loading?"not-allowed":"pointer",
                boxShadow:loading?"none":"0 4px 16px rgba(22,163,74,0.38)",
                transition:"all 0.2s ease",
                display:"flex",alignItems:"center",justifyContent:"center",
                marginTop:"24px",
              }}
              onMouseEnter={e=>{if(!loading){const b=e.currentTarget;b.style.background="linear-gradient(135deg,#15803d 0%,#0d7a3e 100%)";b.style.transform="translateY(-1px)";b.style.boxShadow="0 8px 24px rgba(22,163,74,0.44)"}}}
              onMouseLeave={e=>{const b=e.currentTarget;b.style.background=loading?"#15803d":"linear-gradient(135deg,#16a34a 0%,#15803d 100%)";b.style.transform="translateY(0)";b.style.boxShadow=loading?"none":"0 4px 16px rgba(22,163,74,0.38)"}}>
              {loading ? (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                    style={{animation:"raah-spin 0.8s linear infinite",marginRight:"10px"}}>
                    <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.30)" strokeWidth="3"/>
                    <path d="M12 2a10 10 0 0 1 10 10" stroke="#fff" strokeWidth="3" strokeLinecap="round"/>
                  </svg>
                  Signing in…
                </>
              ) : (
                <>Sign In</>
              )}
            </button>

            {/* Forgot password */}
            <div style={{textAlign:"center",marginTop:"20px"}}>
              <Link href="/forgot-password" style={{
                fontSize:"14px",fontWeight:600,color:"#16a34a",
                textDecoration:"none",fontFamily:"var(--font-inter),sans-serif",
                display:"inline-flex",alignItems:"center",gap:"5px",
              }}
                onMouseEnter={e=>(e.currentTarget.style.textDecoration="underline")}
                onMouseLeave={e=>(e.currentTarget.style.textDecoration="none")}
              >
                Forgot your password?
              </Link>
            </div>
          </form>
        </div>
      </div>

      {/* Footer */}
      <p style={{
        position:"relative",zIndex:1,marginTop:"28px",
        fontSize:"12px",color:"rgba(220,252,231,0.55)",textAlign:"center",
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