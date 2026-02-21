"use client"

import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useAuth } from "@/hooks/use-auth"
import { useEffect } from "react"

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { login, signup, isAuthenticated, isLoading } = useAuth()

  useEffect(() => {
    if (isAuthenticated && isOpen) {
      onClose()
    }
  }, [isAuthenticated, isOpen, onClose])

  const handleLogin = async () => {
    try {
      await login()
    } catch (error) {
      console.error("Login failed:", error)
    }
  }

  const handleSignup = async () => {
    try {
      await signup()
    } catch (error) {
      console.error("Signup failed:", error)
    }
  }

  if (!isOpen) return null

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
        <Card className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Welcome to Kandy Pharmacy</h2>
              <button onClick={onClose} className="hover:bg-gray-100 p-1 rounded transition-colors">
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-gray-600 text-center mb-6">
                Sign in to access your account, or create a new account to get started.
              </p>

              <Button
                onClick={handleLogin}
                disabled={isLoading}
                className="w-full bg-[oklch(0.65_0.12_185)] hover:bg-[oklch(0.55_0.14_185)] text-white h-12"
              >
                {isLoading ? "Loading..." : "Sign In"}
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-gray-500">Or</span>
                </div>
              </div>

              <Button
                onClick={handleSignup}
                disabled={isLoading}
                variant="outline"
                className="w-full h-12 border-[oklch(0.65_0.12_185)] text-[oklch(0.65_0.12_185)] hover:bg-[oklch(0.65_0.12_185)] hover:text-white"
              >
                {isLoading ? "Loading..." : "Create New Account"}
              </Button>

              <p className="text-xs text-gray-500 text-center mt-4">
                By continuing, you agree to our Terms of Service and Privacy Policy.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
