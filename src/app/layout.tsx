/**
 * app/layout.tsx — RAAH Admin root layout
 * Wraps the entire app in QueryProvider + AuthProvider + Sonner toaster.
 * Inter + Poppins loaded via next/font — applied as CSS variables.
 */

import type { Metadata } from "next"
import { Inter, Poppins } from "next/font/google"
import { Toaster } from "sonner"
import { QueryProvider } from "@/components/providers/QueryProvider"
import { AuthProvider }  from "@/components/providers/AuthProvider"
import "./globals.css"

const inter = Inter({
  subsets:  ["latin"],
  variable: "--font-inter",
  display:  "swap",
})

const poppins = Poppins({
  subsets:  ["latin"],
  weight:   ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display:  "swap",
})

export const metadata: Metadata = {
  title:       "RAAH Admin — Super Admin Portal",
  description: "RAAH Technologies enterprise home health platform management.",
  icons: {
    icon: [
      { url: "/favicon.ico",       sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple:   [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    other:   [
      { rel: "android-chrome", url: "/android-chrome-192x192.png", sizes: "192x192" },
      { rel: "android-chrome", url: "/android-chrome-512x512.png", sizes: "512x512" },
    ],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${poppins.variable} h-full antialiased`}
    >
      <body className="h-full bg-[#dff0df]">
        <QueryProvider>
          <AuthProvider>
            {children}

            {/* Sonner toast portal */}
            <Toaster
              position="top-right"
              richColors
              closeButton
              toastOptions={{
                duration: 4000,
                style: {
                  fontFamily: "var(--font-poppins), sans-serif",
                  fontSize:   "14px",
                },
              }}
            />
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  )
}