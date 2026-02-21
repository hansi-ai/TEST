"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Shield, Loader2, Lock, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import Image from "next/image"
import auth0 from "auth0-js"

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loginLoading, setLoginLoading] = useState(false)
  const [error, setError] = useState("")
  const [isMounted, setIsMounted] = useState(false)
  const [checkingAuth, setCheckingAuth] = useState(true)

  // Initialize Auth0 WebAuth on client side only
  const webAuth = isMounted ? new auth0.WebAuth({
    domain: process.env.NEXT_PUBLIC_ADMIN_AUTH0_DOMAIN!,
    clientID: process.env.NEXT_PUBLIC_ADMIN_AUTH0_CLIENT_ID!,
    redirectUri: process.env.NEXT_PUBLIC_ADMIN_AUTH0_REDIRECT_URI || `${typeof window !== "undefined" ? window.location.origin : ""}/admin/callback`,
    audience: process.env.NEXT_PUBLIC_ADMIN_AUTH0_AUDIENCE,
    responseType: "token id_token",
    scope: "openid profile email",
  }) : null

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    // Check if admin is already authenticated
    if (isMounted) {
      const accessToken = localStorage.getItem("admin.auth0.access_token")
      const expiresAt = localStorage.getItem("admin.auth0.expires_at")
      
      if (accessToken && expiresAt) {
        const isExpired = Date.now() > Number.parseInt(expiresAt)
        if (!isExpired) {
          router.push("/admin/dashboard")
          return
        }
      }
      setCheckingAuth(false)
    }
  }, [isMounted, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoginLoading(true)

    if (!webAuth || !isMounted) {
      setError("Authentication not initialized. Please refresh the page.")
      setLoginLoading(false)
      return
    }

    try {
      // Use cross-origin authentication with auth0-js
      webAuth.login(
        {
          realm: "Username-Password-Authentication",
          username: email,
          password: password,
        },
        (err: any, authResult: any) => {
          if (err) {
            setLoginLoading(false)
            console.error("Login error:", err)
            
            // Check if it's a cross-origin error
            if (err.code === "unauthorized" || err.original?.response?.body?.error === "unauthorized") {
              setError("Cross-origin authentication is not enabled. Please contact the administrator.")
            } else {
              setError(err.description || err.error_description || "Invalid email or password. Please try again.")
            }
            return
          }

          // On success, Auth0 will redirect to the callback URL with tokens in the hash
          // The callback page and Auth0Provider will handle the rest
        }
      )
    } catch (err: any) {
      setLoginLoading(false)
      setError(err.description || err.message || "An unexpected error occurred. Please try again.")
      console.error("Login error:", err)
    }
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[oklch(0.65_0.12_185)] to-[oklch(0.55_0.14_185)] flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 pb-6">
            <div className="flex flex-col items-center justify-center py-8">
              <Loader2 className="h-12 w-12 animate-spin text-[oklch(0.65_0.12_185)] mb-4" />
              <p className="text-gray-600">Loading authentication...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[oklch(0.65_0.12_185)] to-[oklch(0.55_0.14_185)] flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center mb-6">
            <div className="bg-[oklch(0.65_0.12_185)] p-4 rounded-full mb-4">
              <Shield className="h-10 w-10 text-white" />
            </div>
            <Image src="/images/logo.png" alt="Kandy Pharmacy" width={150} height={60} className="h-12 w-auto mb-2" />
            <h1 className="text-2xl font-bold">Admin Portal</h1>
            <p className="text-gray-600 text-sm">Authorized personnel only</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-800">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-2">Admin Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="email"
                  placeholder="admin@kandypharmacy.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                  disabled={loginLoading}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                  required
                  disabled={loginLoading}
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-[oklch(0.65_0.12_185)] hover:bg-[oklch(0.55_0.14_185)] text-white h-12"
              disabled={loginLoading}
            >
              {loginLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  Signing in...
                </>
              ) : (
                "Sign In to Admin Portal"
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <a href="/" className="text-sm text-[oklch(0.65_0.12_185)] hover:underline">
              Back to Main Site
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
