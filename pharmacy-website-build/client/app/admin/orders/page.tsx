"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { AdminHeader } from "@/components/admin/admin-header"
import { AdminSidebar } from "@/components/admin/admin-sidebar"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Eye, CheckCircle, Package } from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { api } from "@/lib/api"
import { useAuth0 } from "@auth0/auth0-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface OrderItem {
  id: string
  quantity: number
  price: number
  product: {
    id: string
    name: string
    description?: string
    imageUrl?: string
  }
}

interface Order {
  id: string
  status: string
  total: number
  createdAt: string
  user: {
    id: string
    name: string
    email: string
    phone?: string
    address?: string
    birthday?: string
  }
  items: OrderItem[]
}

export default function OrdersManagementPage() {
  const router = useRouter()
  const { isAuthenticated, isLoading } = useAdminAuth()
  const { getAccessTokenSilently } = useAuth0()
  const [searchTerm, setSearchTerm] = useState("")
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/admin/login")
    }
  }, [isLoading, isAuthenticated, router])

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrders()
    }
  }, [isAuthenticated])

  const fetchOrders = async () => {
    try {
      const token = await getAccessTokenSilently()
      const data = await api.getOrders(token)
      setOrders(data)
    } catch (error) {
      console.error("Failed to fetch orders:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (orderId: string, status: string) => {
    try {
      const token = await getAccessTokenSilently()
      await api.updateOrderStatus(orderId, status, token)
      fetchOrders()
    } catch (error) {
      console.error("Failed to update order status:", error)
    }
  }

  const calculateAge = (birthday?: string) => {
    if (!birthday) return "N/A"
    const birthDate = new Date(birthday)
    const today = new Date()
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    return age
  }

  const filteredOrders = orders.filter(
    (order) =>
      order.user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.id.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="flex h-screen bg-gray-100">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminHeader />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold">Order Management</h1>
            <p className="text-gray-600">Manage and process customer orders</p>
          </div>

          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    placeholder="Search orders..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Button variant="outline">Filter</Button>
                <Button variant="outline">Export</Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order #</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Items</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {loading ? (
                      <tr>
                        <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                          Loading orders...
                        </td>
                      </tr>
                    ) : filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                          No orders found
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <p className="font-medium">{order.id.substring(0, 8).toUpperCase()}</p>
                          </td>
                          <td className="px-6 py-4">
                            <div>
                              <p className="font-medium">{order.user.name || "N/A"}</p>
                              <p className="text-sm text-gray-600">{order.user.email}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm">{order.items.length}</td>
                          <td className="px-6 py-4 text-sm font-medium">Rs. {Number(order.total).toLocaleString()}</td>
                          <td className="px-6 py-4 text-sm">{new Date(order.createdAt).toLocaleDateString()}</td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex px-2 py-1 text-xs rounded-full ${
                                order.status === "PENDING"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : order.status === "PROCESSING" || order.status === "CONFIRMED"
                                    ? "bg-blue-100 text-blue-800"
                                    : order.status === "DELIVERED"
                                      ? "bg-green-100 text-green-800"
                                      : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {order.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => {
                                  setSelectedOrder(order)
                                  setIsDetailsOpen(true)
                                }}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              {order.status === "PENDING" && (
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="text-green-600 hover:text-green-700"
                                  onClick={() => handleUpdateStatus(order.id, "CONFIRMED")}
                                >
                                  <CheckCircle className="h-4 w-4" />
                                </Button>
                              )}
                              {order.status === "CONFIRMED" && (
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="text-blue-600 hover:text-blue-700"
                                  onClick={() => handleUpdateStatus(order.id, "PROCESSING")}
                                >
                                  <Package className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
            <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Order Details</DialogTitle>
                <DialogDescription>
                  Order ID: {selectedOrder?.id.substring(0, 8).toUpperCase()}
                </DialogDescription>
              </DialogHeader>
              
              {selectedOrder && (
                <div className="space-y-6">
                  {/* Customer Information */}
                  <div>
                    <h3 className="font-semibold mb-3">Customer Information</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Name</p>
                        <p className="font-medium">{selectedOrder.user.name || "N/A"}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Email</p>
                        <p className="font-medium">{selectedOrder.user.email}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Phone</p>
                        <p className="font-medium">{selectedOrder.user.phone || "N/A"}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Age</p>
                        <p className="font-medium">{calculateAge(selectedOrder.user.birthday)} years</p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-gray-600">Address</p>
                        <p className="font-medium">{selectedOrder.user.address || "N/A"}</p>
                      </div>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div>
                    <h3 className="font-semibold mb-3">Order Items</h3>
                    <div className="space-y-3">
                      {selectedOrder.items.map((item) => (
                        <Card key={item.id}>
                          <CardContent className="p-4">
                            <div className="flex gap-4">
                              <img
                                src={item.product.imageUrl || "/placeholder.svg"}
                                alt={item.product.name}
                                className="w-16 h-16 object-cover rounded"
                              />
                              <div className="flex-1">
                                <p className="font-semibold">{item.product.name}</p>
                                <p className="text-sm text-gray-600">{item.product.description}</p>
                                <div className="flex justify-between items-center mt-2">
                                  <p className="text-sm">Quantity: {item.quantity}</p>
                                  <p className="font-semibold">Rs. {Number(item.price).toLocaleString()}</p>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>

                  {/* Order Summary */}
                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center">
                      <p className="font-semibold">Total Amount</p>
                      <p className="text-xl font-bold text-[oklch(0.65_0.12_185)]">
                        Rs. {Number(selectedOrder.total).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex justify-between items-center mt-2">
                      <p className="text-sm text-gray-600">Order Date</p>
                      <p className="text-sm">{new Date(selectedOrder.createdAt).toLocaleString()}</p>
                    </div>
                    <div className="flex justify-between items-center mt-2">
                      <p className="text-sm text-gray-600">Status</p>
                      <span
                        className={`inline-flex px-2 py-1 text-xs rounded-full ${
                          selectedOrder.status === "PENDING"
                            ? "bg-yellow-100 text-yellow-800"
                            : selectedOrder.status === "PROCESSING" || selectedOrder.status === "CONFIRMED"
                              ? "bg-blue-100 text-blue-800"
                              : selectedOrder.status === "DELIVERED"
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {selectedOrder.status}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </div>
  )
}
