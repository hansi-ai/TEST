"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { Loader2, ShieldAlert } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

export function AdminRouteGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { isAuthenticated, isLoading, isAdmin } = useAdminAuth()
  const [isVerifying, setIsVerifying] = useState(true)

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push("/admin/login")
      } else {
        setIsVerifying(false)
      }
    }
  }, [isAuthenticated, isLoading, router])

  if (isLoading || isVerifying) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[oklch(0.65_0.12_185)] to-[oklch(0.55_0.14_185)]">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 pb-6">
            <div className="flex flex-col items-center justify-center py-8">
              <Loader2 className="h-12 w-12 animate-spin text-[oklch(0.65_0.12_185)] mb-4" />
              <p className="text-gray-600">Verifying admin access...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[oklch(0.65_0.12_185)] to-[oklch(0.55_0.14_185)]">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 pb-6">
            <div className="flex flex-col items-center justify-center py-8">
              <ShieldAlert className="h-12 w-12 text-red-500 mb-4" />
              <h2 className="text-xl font-bold text-gray-900 mb-2">Access Denied</h2>
              <p className="text-gray-600 text-center mb-6">
                You don't have admin privileges to access this area.
              </p>
              <button
                onClick={() => router.push("/")}
                className="px-6 py-2 bg-[oklch(0.65_0.12_185)] hover:bg-[oklch(0.55_0.14_185)] text-white rounded-lg transition-colors"
              >
                Go to Home
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return <>{children}</>
}
