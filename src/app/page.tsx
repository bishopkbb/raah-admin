import { redirect } from "next/navigation"

/**
 * app/page.tsx — root redirect
 * Sends "/" → "/admin/dashboard" (AuthProvider handles the auth check)
 */
export default function RootPage() {
  redirect("/admin/dashboard")
}