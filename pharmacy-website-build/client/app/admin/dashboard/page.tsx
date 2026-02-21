"use client"

import { AdminHeader } from "@/components/admin/admin-header"
import { AdminSidebar } from "@/components/admin/admin-sidebar"
import { AdminRouteGuard } from "@/components/admin/admin-route-guard"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, ShoppingBag, FileText, TrendingUp, Loader2 } from "lucide-react"
import { useEffect, useState } from "react"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { api } from "@/lib/api"

export default function AdminDashboardPage() {
  const { getAccessToken } = useAdminAuth()
  const [stats, setStats] = useState<any>(null)
  const [recentOrders, setRecentOrders] = useState<any[]>([])
  const [pendingPrescriptions, setPendingPrescriptions] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = await getAccessToken()
        if (!token) return

        const [dashboardStats, orders, prescriptions] = await Promise.all([
          api.getDashboardStats(token),
          api.getRecentOrders(token),
          api.getPendingPrescriptions(token),
        ])

        setStats(dashboardStats)
        setRecentOrders(orders)
        setPendingPrescriptions(prescriptions)
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const statsData = stats ? [
    { 
      title: "Total Users", 
      value: stats.totalUsers?.toLocaleString() || "0", 
      icon: Users, 
      change: "" 
    },
    { 
      title: "Total Orders", 
      value: stats.totalOrders?.toLocaleString() || "0", 
      icon: ShoppingBag, 
      change: "" 
    },
    { 
      title: "Prescriptions", 
      value: stats.totalPrescriptions?.toLocaleString() || "0", 
      icon: FileText, 
      change: "" 
    },
    { 
      title: "Revenue", 
      value: `Rs. ${(stats.totalRevenue || 0).toLocaleString()}`, 
      icon: TrendingUp, 
      change: "" 
    },
  ] : []

  if (isLoading) {
    return (
      <AdminRouteGuard>
        <div className="flex h-screen bg-gray-100">
          <AdminSidebar />
          <div className="flex-1 flex flex-col overflow-hidden">
            <AdminHeader />
            <main className="flex-1 overflow-y-auto p-6 flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </main>
          </div>
        </div>
      </AdminRouteGuard>
    )
  }

  return (
    <AdminRouteGuard>
      <div className="flex h-screen bg-gray-100">
        <AdminSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <AdminHeader />
          <main className="flex-1 overflow-y-auto p-6">
            <div className="mb-6">
              <h1 className="text-3xl font-bold">Dashboard</h1>
              <p className="text-gray-600">Welcome to Kandy Pharmacy Admin Portal</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              {statsData.map((stat) => (
                <Card key={stat.title}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">{stat.title}</p>
                        <p className="text-2xl font-bold mt-1">{stat.value}</p>
                        {stat.change && <p className="text-sm text-green-600 mt-1">{stat.change}</p>}
                      </div>
                      <div className="bg-[oklch(0.65_0.12_185)] p-3 rounded-lg">
                        <stat.icon className="h-6 w-6 text-white" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Orders</CardTitle>
                </CardHeader>
                <CardContent>
                  {recentOrders.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No orders yet</p>
                  ) : (
                    <div className="space-y-3">
                      {recentOrders.map((order) => (
                        <div key={order.id} className="flex items-center justify-between py-2 border-b">
                          <div>
                            <p className="font-medium">Order #{order.id.slice(0, 8)}</p>
                            <p className="text-sm text-gray-600">{order.user?.name || order.user?.email || "Unknown"}</p>
                          </div>
                          <span className="text-sm font-medium text-[oklch(0.65_0.12_185)]">
                            Rs. {Number(order.total).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Pending Prescriptions</CardTitle>
                </CardHeader>
                <CardContent>
                  {pendingPrescriptions.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No pending prescriptions</p>
                  ) : (
                    <div className="space-y-3">
                      {pendingPrescriptions.map((prescription) => (
                        <div key={prescription.id} className="flex items-center justify-between py-2 border-b">
                          <div>
                            <p className="font-medium">Prescription #{prescription.id.slice(0, 8)}</p>
                            <p className="text-sm text-gray-600">{prescription.user?.name || prescription.user?.email || "Unknown"}</p>
                          </div>
                          <span className="text-sm bg-yellow-100 text-yellow-800 px-2 py-1 rounded">Pending</span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    </AdminRouteGuard>
  )
}
