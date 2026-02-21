"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Users,
  Package,
  FileText,
  ShoppingBag,
  MessageSquare,
  Star,
  TrendingUp,
  Pill,
  Heart,
  Baby,
  Stethoscope,
  UserCog,
} from "lucide-react"

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/admin/dashboard" },
  { icon: Users, label: "Customer Management", path: "/admin/users" },
  { icon: UserCog, label: "Admin Management", path: "/admin/admin-users" },
  {
    icon: Package,
    label: "Products",
    path: "/admin/products",
    subItems: [
      { icon: Pill, label: "Prescription Drugs", path: "/admin/products/prescription-drugs" },
      { icon: Heart, label: "Wellness", path: "/admin/products/wellness" },
      { icon: Baby, label: "Baby Care", path: "/admin/products/baby-care" },
      { icon: Stethoscope, label: "Medical Devices", path: "/admin/products/medical-devices" },
    ],
  },
  { icon: FileText, label: "Prescriptions", path: "/admin/prescriptions" },
  { icon: ShoppingBag, label: "Orders", path: "/admin/orders" },
  { icon: MessageSquare, label: "Messages", path: "/admin/messages" },
  { icon: Star, label: "Reviews", path: "/admin/reviews" },
  { icon: TrendingUp, label: "Sales", path: "/admin/sales" },
]

export function AdminSidebar() {
  const pathname = usePathname()

  const isActive = (path: string) => pathname === path || pathname.startsWith(path + "/")

  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen">
      <nav className="p-4">
        <div className="space-y-1">
          {menuItems.map((item) => (
            <div key={item.path}>
              <Link
                href={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive(item.path) ? "bg-[oklch(0.65_0.12_185)] text-white" : "text-gray-300 hover:bg-gray-800"
                }`}
              >
                <item.icon className="h-5 w-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
              {item.subItems && isActive(item.path) && (
                <div className="ml-8 mt-1 space-y-1">
                  {item.subItems.map((subItem) => (
                    <Link
                      key={subItem.path}
                      href={subItem.path}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${
                        pathname === subItem.path
                          ? "bg-[oklch(0.55_0.14_185)] text-white"
                          : "text-gray-400 hover:bg-gray-800"
                      }`}
                    >
                      <subItem.icon className="h-4 w-4" />
                      <span>{subItem.label}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </nav>
    </aside>
  )
}
