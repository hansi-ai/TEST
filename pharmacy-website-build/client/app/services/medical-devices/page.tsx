"use client"

import { Header } from "@/components/header"
import { ServiceSubnav } from "@/components/service-subnav"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ShoppingCart, Search } from "lucide-react"
import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Product } from "@/lib/api"
import { useCart } from "@/contexts/cart-context"
import { useToast } from "@/hooks/use-toast"

export default function MedicalDevicesPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const { addToCart } = useCart()
  const { toast } = useToast()

  const handleAddToCart = (product: Product) => {
    addToCart(product)
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
      duration: 1000,
    })
  }

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"}/products?category=Medical Devices`
        )
        if (response.ok) {
          const data = await response.json()
          setProducts(data)
        }
      } catch (error) {
        console.error("Failed to fetch products:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [])

  const filteredDevices = products.filter(
    (device) =>
      device.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (device.description && device.description.toLowerCase().includes(searchQuery.toLowerCase())),
  )

  return (
    <div className="min-h-screen">
      <Header />
      <ServiceSubnav />

      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-3 text-balance">All Products</h1>
            <p className="text-gray-600">
              Browse our complete collection of medical devices and supplies for all your healthcare needs
            </p>
          </div>

          <div className="mb-8 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Search medical devices..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {loading && (
            <div className="text-center py-12">
              <p className="text-gray-500">Loading devices...</p>
            </div>
          )}

          {!loading && (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredDevices.map((device) => (
              <Card
                key={device.id}
                className="relative overflow-hidden group hover:shadow-lg transition-shadow bg-white"
              >
                <CardContent className="pt-6">
                  <div className="bg-gradient-to-br from-gray-50 to-gray-100 h-48 rounded-lg mb-4 flex items-center justify-center">
                    {device.imageUrl ? (
                      <img src={device.imageUrl} alt={device.name} className="w-full h-full object-cover rounded-lg" />
                    ) : (
                      <div className="text-6xl">🏥</div>
                    )}
                  </div>

                  <h3 className="font-semibold text-lg mb-1">{device.name}</h3>
                  <p className="text-sm text-gray-600 mb-4 min-h-[40px]">{device.description}</p>

                  <div className="flex items-center justify-between mt-4">
                    <span className="text-xl font-bold text-[oklch(0.65_0.12_185)]">LKR {Number(device.price).toFixed(2)}</span>
                    <Button 
                      className="bg-[oklch(0.65_0.12_185)] hover:bg-[oklch(0.55_0.14_185)] rounded-full h-10 w-10 p-0"
                      onClick={() => handleAddToCart(device)}
                    >
                      <ShoppingCart className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          )}

          {filteredDevices.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No devices found matching your search.</p>
            </div>
          )}

          <div className="flex justify-center gap-2 mt-8">
            <Button variant="outline" size="icon">
              «
            </Button>
            <Button className="bg-[oklch(0.65_0.12_185)]">1</Button>
            <Button variant="outline">2</Button>
            <Button variant="outline">3</Button>
            <Button variant="outline">...</Button>
            <Button variant="outline">8</Button>
            <Button variant="outline" size="icon">
              »
            </Button>
          </div>
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </div>
  )
}
