"use client"

import { X, Bell, Package, CheckCircle, AlertCircle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"
import { api } from "@/lib/api"
import { useState, useEffect } from "react"

interface Notification {
  id: string
  type: "prescription" | "order"
  title: string
  message: string
  time: string
  date: Date
}

interface NotificationSidebarProps {
  isOpen: boolean
  onClose: () => void
}

export function NotificationSidebar({ isOpen, onClose }: NotificationSidebarProps) {
  const { isAuthenticated, user, getAccessToken } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const fetchNotifications = async () => {
      if (!isAuthenticated || !user?.id || !isOpen) {
        setNotifications([])
        return
      }

      setIsLoading(true)
      try {
        const token = await getAccessToken()
        if (!token) {
          setNotifications([])
          setIsLoading(false)
          return
        }

        const { prescriptions, orders } = await api.getUserNotifications(token, user.id)

        const notificationsList: Notification[] = []

        // Add approved prescriptions as notifications
        prescriptions
          .filter((p: any) => p.status === "APPROVED")
          .forEach((prescription: any) => {
            notificationsList.push({
              id: `prescription-${prescription.id}`,
              type: "prescription",
              title: "Prescription Approved",
              message: "Your prescription has been verified and approved",
              time: formatTimeAgo(new Date(prescription.updatedAt)),
              date: new Date(prescription.updatedAt),
            })
          })

        // Add confirmed/shipped/delivered orders as notifications
        orders
          .filter((o: any) => ["CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"].includes(o.status))
          .forEach((order: any) => {
            let title = ""
            let message = ""
            
            switch (order.status) {
              case "CONFIRMED":
                title = "Order Confirmed"
                message = `Your order #${order.id.slice(0, 8)} has been confirmed`
                break
              case "PROCESSING":
                title = "Order Processing"
                message = `Your order #${order.id.slice(0, 8)} is being processed`
                break
              case "SHIPPED":
                title = "Order Shipped"
                message = `Your order #${order.id.slice(0, 8)} has been shipped`
                break
              case "DELIVERED":
                title = "Order Delivered"
                message = `Your order #${order.id.slice(0, 8)} has been delivered`
                break
            }

            notificationsList.push({
              id: `order-${order.id}`,
              type: "order",
              title,
              message,
              time: formatTimeAgo(new Date(order.updatedAt)),
              date: new Date(order.updatedAt),
            })
          })

        // Sort notifications by date (most recent first)
        notificationsList.sort((a, b) => b.date.getTime() - a.date.getTime())

        setNotifications(notificationsList)
      } catch (error) {
        console.error("Failed to fetch notifications:", error)
        setNotifications([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchNotifications()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user?.id, isOpen])

  const formatTimeAgo = (date: Date): string => {
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

    if (diffInSeconds < 60) return "Just now"
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`
    return date.toLocaleDateString()
  }

  const getIcon = (type: string) => {
    switch (type) {
      case "order":
        return <Package className="h-5 w-5 text-blue-500" />
      case "prescription":
        return <CheckCircle className="h-5 w-5 text-green-500" />
      default:
        return <Bell className="h-5 w-5 text-gray-500" />
    }
  }

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/50 z-50 transition-opacity ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />
      <div
        className={`fixed top-0 right-0 h-full w-full md:w-96 bg-white shadow-xl z-50 transform transition-transform ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b">
            <h2 className="text-xl font-bold">Notifications</h2>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {!isAuthenticated ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-500 p-4">
                <Bell className="h-12 w-12 mb-4 text-gray-300" />
                <p className="text-center">Please log in to see your notifications</p>
              </div>
            ) : isLoading ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-500 p-4">
                <Bell className="h-12 w-12 mb-4 text-gray-300" />
                <p className="text-center">No notifications yet</p>
                <p className="text-sm text-gray-400 mt-2 text-center">
                  You'll receive notifications when your prescriptions are approved or orders are confirmed
                </p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className="p-4 border-b hover:bg-gray-50 cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-1">{getIcon(notification.type)}</div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-sm">{notification.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                      <p className="text-xs text-gray-400 mt-2">{notification.time}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  )
}
