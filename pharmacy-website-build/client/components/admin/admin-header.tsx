"use client"

import { Button } from "@/components/ui/button"
import { LogOut, User } from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import Image from "next/image"

export function AdminHeader() {
  const { user, logout } = useAdminAuth()

  return (
    <header className="bg-white border-b sticky top-0 z-50">
      <div className="px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Image src="/images/logo.png" alt="Kandy Pharmacy" width={120} height={48} className="h-10 w-auto" />
          <span className="text-sm font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded">Admin Portal</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-gray-600" />
            <span className="text-sm font-medium">{user?.name || user?.email || "Admin User"}</span>
          </div>
          <Button variant="outline" size="sm" onClick={logout}>
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>
    </header>
  )
}
