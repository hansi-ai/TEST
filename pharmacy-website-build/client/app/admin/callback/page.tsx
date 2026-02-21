"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import auth0 from "auth0-js"

export default function AdminCallbackPage() {
  const router = useRouter()
  const [isMounted, setIsMounted] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (!isMounted) return

    const webAuth = new auth0.WebAuth({
      domain: process.env.NEXT_PUBLIC_ADMIN_AUTH0_DOMAIN!,
      clientID: process.env.NEXT_PUBLIC_ADMIN_AUTH0_CLIENT_ID!,
      redirectUri: process.env.NEXT_PUBLIC_ADMIN_AUTH0_REDIRECT_URI || `${window.location.origin}/admin/callback`,
      audience: process.env.NEXT_PUBLIC_ADMIN_AUTH0_AUDIENCE,
      responseType: "token id_token",
      scope: "openid profile email",
    })

    // Check if there's a hash in the URL (tokens from Auth0)
    if (window.location.hash) {
      webAuth.parseHash({ hash: window.location.hash }, (err: any, authResult: any) => {
        if (err) {
          console.error("Callback error:", err)
          setError(err.error_description || "Authentication failed")
          setTimeout(() => router.push("/admin/login"), 2000)
          return
        }

        if (authResult && authResult.accessToken && authResult.idToken) {
          // Store tokens in localStorage with admin prefix
          localStorage.setItem("admin.auth0.access_token", authResult.accessToken)
          localStorage.setItem("admin.auth0.id_token", authResult.idToken)
          localStorage.setItem("admin.auth0.expires_at", String(authResult.expiresIn * 1000 + Date.now()))
          
          // Store user info if available
          if (authResult.idTokenPayload) {
            localStorage.setItem("admin.auth0.user", JSON.stringify(authResult.idTokenPayload))
          }

          // Clean up the URL hash
          window.history.replaceState({}, document.title, window.location.pathname)
          
          // Redirect to dashboard
          router.push("/admin/dashboard")
        } else {
          console.error("No tokens received")
          setError("No authentication tokens received")
          setTimeout(() => router.push("/admin/login"), 2000)
        }
      })
    } else {
      // No hash present, redirect to login
      router.push("/admin/login")
    }
  }, [isMounted, router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[oklch(0.65_0.12_185)] to-[oklch(0.55_0.14_185)]">
      <div className="text-center">
        <Loader2 className="h-12 w-12 animate-spin text-white mx-auto mb-4" />
        <p className="text-white text-lg">Completing authentication...</p>
      </div>
    </div>
  )
}
