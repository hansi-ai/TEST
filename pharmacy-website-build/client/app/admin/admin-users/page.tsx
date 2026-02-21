"use client"

import { useState, useEffect } from "react"
import { AdminSidebar } from "@/components/admin/admin-sidebar"
import { AdminHeader } from "@/components/admin/admin-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Search, UserCheck, Shield, Loader2, AlertCircle } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { useRouter } from "next/navigation"
import { api } from "@/lib/api"

interface User {
  id: string
  auth0Id: string
  email: string
  name?: string
  role: "CUSTOMER" | "ADMIN" | "PHARMACIST"
  createdAt: string
  updatedAt: string
}

export default function AdminUsersPage() {
  const router = useRouter()
  const { isAuthenticated, isLoading: authLoading, isAdmin, getAccessToken, makeAdmin } = useAdminAuth()
  const [searchQuery, setSearchQuery] = useState("")
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false)
  const [isCreateAdminModalOpen, setIsCreateAdminModalOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [newRole, setNewRole] = useState<"CUSTOMER" | "ADMIN" | "PHARMACIST">("CUSTOMER")
  const [newAdminEmail, setNewAdminEmail] = useState("")
  const [isUpdating, setIsUpdating] = useState(false)
  const [isCreatingAdmin, setIsCreatingAdmin] = useState(false)
  const [successMessage, setSuccessMessage] = useState("")

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/admin/login")
    }
  }, [isAuthenticated, authLoading, router])

  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      loadUsers()
    }
  }, [isAuthenticated, isAdmin])

  const loadUsers = async () => {
    try {
      setIsLoading(true)
      setError("")
      const token = await getAccessToken()
      if (!token) {
        setError("Not authenticated")
        return
      }
      const usersData = await api.getUsers(token)
      // Filter to show only admin and pharmacist users
      const adminUsers = usersData.filter((user: User) => 
        user.role === "ADMIN" || user.role === "PHARMACIST"
      )
      setUsers(adminUsers)
    } catch (err: any) {
      console.error("Failed to load users:", err)
      setError(err.message || "Failed to load users")
    } finally {
      setIsLoading(false)
    }
  }

  const handleChangeRole = async () => {
    if (!selectedUser) return

    try {
      setIsUpdating(true)
      setError("")
      const token = await getAccessToken()
      if (!token) {
        setError("Not authenticated")
        return
      }

      await api.updateUserRole(selectedUser.id, newRole, token)
      setSuccessMessage(`Successfully updated ${selectedUser.email} to ${newRole}`)
      setIsRoleModalOpen(false)
      setSelectedUser(null)
      
      // Reload users
      await loadUsers()
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(""), 3000)
    } catch (err: any) {
      console.error("Failed to update role:", err)
      setError(err.message || "Failed to update user role")
    } finally {
      setIsUpdating(false)
    }
  }

  const openRoleModal = (user: User) => {
    setSelectedUser(user)
    setNewRole(user.role)
    setIsRoleModalOpen(true)
    setError("")
  }

  const handleCreateAdmin = async () => {
    if (!newAdminEmail || !newAdminEmail.includes('@')) {
      setError("Please enter a valid email address")
      return
    }

    try {
      setIsCreatingAdmin(true)
      setError("")
      
      await makeAdmin(newAdminEmail)
      setSuccessMessage(`Successfully made ${newAdminEmail} an admin`)
      setIsCreateAdminModalOpen(false)
      setNewAdminEmail("")
      
      // Reload users
      await loadUsers()
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(""), 3000)
    } catch (err: any) {
      console.error("Failed to create admin:", err)
      setError(err.message || "Failed to create admin user")
    } finally {
      setIsCreatingAdmin(false)
    }
  }

  const filteredUsers = users.filter(
    (user) =>
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.role.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "ADMIN":
        return "bg-red-100 text-red-800"
      case "PHARMACIST":
        return "bg-blue-100 text-blue-800"
      case "CUSTOMER":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (authLoading || isLoading) {
    return (
      <div className="flex h-screen bg-gray-50">
        <AdminSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <AdminHeader />
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 flex items-center justify-center">
            <div className="text-center">
              <Loader2 className="h-12 w-12 animate-spin text-[oklch(0.65_0.12_185)] mx-auto mb-4" />
              <p className="text-gray-600">Loading users...</p>
            </div>
          </main>
        </div>
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="flex h-screen bg-gray-50">
        <AdminSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <AdminHeader />
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 flex items-center justify-center">
            <Card className="p-6 max-w-md text-center">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
              <p className="text-gray-600">You need admin privileges to access this page.</p>
            </Card>
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminHeader />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50">
          <div className="container mx-auto px-6 py-8">
            <div className="mb-6">
              <h1 className="text-3xl font-semibold text-gray-800">Admin Management</h1>
              <p className="text-gray-600 mt-2">Manage admin and pharmacist users</p>
            </div>

            {successMessage && (
              <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-green-600" />
                <p className="text-green-800">{successMessage}</p>
              </div>
            )}

            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-red-600" />
                <p className="text-red-800">{error}</p>
              </div>
            )}

            <Card className="mb-6 p-4">
              <div className="flex gap-4 items-center">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    placeholder="Search by email, name, or role..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Button
                  onClick={() => setIsCreateAdminModalOpen(true)}
                  className="bg-[oklch(0.65_0.12_185)] hover:bg-[oklch(0.55_0.14_185)]"
                >
                  <Shield className="h-4 w-4 mr-2" />
                  Make User Admin
                </Button>
                <Button
                  onClick={loadUsers}
                  variant="outline"
                  disabled={isLoading}
                >
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Refresh"}
                </Button>
              </div>
            </Card>

            <Card>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        User
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Role
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Joined
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                          No users found
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="h-10 w-10 rounded-full bg-[oklch(0.65_0.12_185)] flex items-center justify-center text-white font-semibold">
                                {user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">
                                  {user.name || "No name"}
                                </div>
                                <div className="text-sm text-gray-500">{user.id.substring(0, 8)}...</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{user.email}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getRoleBadgeColor(user.role)}`}
                            >
                              {user.role}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(user.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openRoleModal(user)}
                              className="text-[oklch(0.65_0.12_185)] hover:text-[oklch(0.55_0.14_185)]"
                            >
                              <Shield className="h-4 w-4 mr-1" />
                              Change Role
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </main>
      </div>

      {/* Change Role Modal */}
      <Dialog open={isRoleModalOpen} onOpenChange={setIsRoleModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change User Role</DialogTitle>
            <DialogDescription>
              Update the role for {selectedUser?.email}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Current Role</Label>
              <div className="text-sm text-gray-600">
                <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getRoleBadgeColor(selectedUser?.role || "CUSTOMER")}`}>
                  {selectedUser?.role}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="newRole">New Role</Label>
              <Select value={newRole} onValueChange={(value: any) => setNewRole(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CUSTOMER">Customer</SelectItem>
                  <SelectItem value="PHARMACIST">Pharmacist</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-gray-500">
                {newRole === "ADMIN" && "Full access to all admin features"}
                {newRole === "PHARMACIST" && "Access to prescription management"}
                {newRole === "CUSTOMER" && "Regular customer access"}
              </p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-800">
                {error}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsRoleModalOpen(false)
                setSelectedUser(null)
                setError("")
              }}
              disabled={isUpdating}
            >
              Cancel
            </Button>
            <Button
              onClick={handleChangeRole}
              disabled={isUpdating || newRole === selectedUser?.role}
              className="bg-[oklch(0.65_0.12_185)] hover:bg-[oklch(0.55_0.14_185)]"
            >
              {isUpdating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Updating...
                </>
              ) : (
                "Update Role"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Admin Modal */}
      <Dialog open={isCreateAdminModalOpen} onOpenChange={setIsCreateAdminModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Make User Admin</DialogTitle>
            <DialogDescription>
              Enter the email address of an existing user to grant them admin privileges
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="adminEmail">User Email</Label>
              <Input
                id="adminEmail"
                type="email"
                placeholder="user@example.com"
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleCreateAdmin()
                  }
                }}
              />
              <p className="text-sm text-gray-500">
                The user must already have an account in the system
              </p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-800">
                {error}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsCreateAdminModalOpen(false)
                setNewAdminEmail("")
                setError("")
              }}
              disabled={isCreatingAdmin}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateAdmin}
              disabled={isCreatingAdmin || !newAdminEmail}
              className="bg-[oklch(0.65_0.12_185)] hover:bg-[oklch(0.55_0.14_185)]"
            >
              {isCreatingAdmin ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Making Admin...
                </>
              ) : (
                <>
                  <Shield className="h-4 w-4 mr-2" />
                  Make Admin
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
