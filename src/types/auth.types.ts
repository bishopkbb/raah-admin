/**
 * types/auth.types.ts — RAAH Admin
 * All TypeScript interfaces for the Auth domain.
 */

export interface AuthUser {
  id:        string
  name:      string   // firstName + lastName joined
  firstName: string
  lastName:  string
  email:     string
  role:      string   // "SUPER_ADMIN" | "AGENCY_ADMIN" | etc.
  agencyId:  string | null
  createdAt: string
}

export interface LoginPayload {
  email:      string
  password:   string
  appContext: "super-admin" | "agency"
}

export interface LoginResponse {
  accessToken:  string
  refreshToken?: string
  user:          AuthUser
  mfaRequired?:  boolean
  mfaToken?:     string
}

export interface MeResponse {
  id:        string
  name:      string
  agencyId:  string | null
  createdAt: string
  // NestJS /auth/me also returns firstName, lastName indirectly via name
  firstName?: string
  lastName?:  string
  email?:     string
  role?:      string
}