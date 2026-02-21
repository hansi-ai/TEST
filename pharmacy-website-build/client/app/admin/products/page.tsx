"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { AdminHeader } from "@/components/admin/admin-header"
import { AdminSidebar } from "@/components/admin/admin-sidebar"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { Pill, Heart, Baby, Stethoscope, ArrowRight, Loader2 } from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { api } from "@/lib/api"

export default function ProductsPage() {
  const router = useRouter()
  const { isAuthenticated, isLoading } = useAdminAuth()
  const [productCounts, setProductCounts] = useState<Record<string, number>>({})
  const [isLoadingCounts, setIsLoadingCounts] = useState(true)

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/admin/login")
    }
  }, [isLoading, isAuthenticated, router])

  useEffect(() => {
    if (isAuthenticated) {
      loadProductCounts()
    }
  }, [isAuthenticated])

  const loadProductCounts = async () => {
    try {
      setIsLoadingCounts(true)
      const allProducts = await api.getProducts()
      
      // Count products by category
      const counts: Record<string, number> = {
        "prescription-drugs": 0,
        "wellness": 0,
        "baby-care": 0,
        "medical-devices": 0,
      }

      allProducts.forEach((product) => {
        const category = product.category.toLowerCase().replace(/\s+/g, "-")
        if (counts[category] !== undefined) {
          counts[category]++
        }
      })

      setProductCounts(counts)
    } catch (error) {
      console.error("Failed to load product counts:", error)
    } finally {
      setIsLoadingCounts(false)
    }
  }

  const categories = [
    {
      title: "Prescription Drugs",
      icon: Pill,
      path: "/admin/products/prescription-drugs",
      categoryKey: "prescription-drugs",
      color: "bg-blue-500",
    },
    { 
      title: "Wellness", 
      icon: Heart, 
      path: "/admin/products/wellness", 
      categoryKey: "wellness",
      color: "bg-green-500" 
    },
    { 
      title: "Baby Care", 
      icon: Baby, 
      path: "/admin/products/baby-care", 
      categoryKey: "baby-care",
      color: "bg-pink-500" 
    },
    {
      title: "Medical Devices",
      icon: Stethoscope,
      path: "/admin/products/medical-devices",
      categoryKey: "medical-devices",
      color: "bg-purple-500",
    },
  ]

  return (
    <div className="flex h-screen bg-gray-100">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminHeader />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold">Product Categories</h1>
            <p className="text-gray-600">Select a category to manage products</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category) => (
              <Link key={category.path} href={category.path}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardContent className="pt-6">
                    <div className={`${category.color} p-4 rounded-lg w-fit mb-4`}>
                      <category.icon className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">{category.title}</h3>
                    <p className="text-gray-600 mb-4">
                      {isLoadingCounts ? (
                        <span className="flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Loading...
                        </span>
                      ) : (
                        `${productCounts[category.categoryKey] || 0} products`
                      )}
                    </p>
                    <div className="flex items-center text-[oklch(0.65_0.12_185)] font-medium">
                      Manage Products
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </main>
      </div>
    </div>
  )
}
