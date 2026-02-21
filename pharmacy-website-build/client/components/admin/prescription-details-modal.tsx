"use client"

import { X, Plus, Trash2, ExternalLink, Search, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { useState, useEffect } from "react"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { useToast } from "@/hooks/use-toast"
import { api } from "@/lib/api"

interface User {
  id: string
  name: string | null
  email: string
  phone: string | null
  address: string | null
  birthday: string | null
}

interface Prescription {
  id: string
  imageUrl: string
  status: "PENDING" | "APPROVED" | "REJECTED"
  notes?: string
  createdAt: string
  updatedAt: string
  user: User
}

interface Product {
  id: string
  name: string
  price: number
  category: string
  stock: number
}

interface OrderItem {
  productId: string
  name: string
  quantity: number
  price: number
}

interface PrescriptionDetailsModalProps {
  isOpen: boolean
  onClose: () => void
  prescription: Prescription | null
}

export function PrescriptionDetailsModal({ isOpen, onClose, prescription }: PrescriptionDetailsModalProps) {
  const { getAccessToken } = useAdminAuth()
  const { toast } = useToast()
  const [items, setItems] = useState<OrderItem[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<Product[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [isCreatingOrder, setIsCreatingOrder] = useState(false)

  useEffect(() => {
    if (searchQuery.length > 2) {
      searchProducts()
    } else {
      setSearchResults([])
    }
  }, [searchQuery])

  const searchProducts = async () => {
    try {
      setIsSearching(true)
      const token = await getAccessToken()
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/products/search?q=${encodeURIComponent(searchQuery)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (response.ok) {
        const products = await response.json()
        const prescriptionDrugs = products.filter(
          (p: Product) => p.category.toLowerCase().includes("prescription") || p.category.toLowerCase().includes("drug")
        )
        setSearchResults(prescriptionDrugs)
      }
    } catch (error) {
      console.error("Error searching products:", error)
    } finally {
      setIsSearching(false)
    }
  }

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product)
    setQuantity(1)
    setSearchQuery("")
    setSearchResults([])
  }

  const handleAddItem = () => {
    if (selectedProduct) {
      const newItem: OrderItem = {
        productId: selectedProduct.id,
        name: selectedProduct.name,
        quantity: quantity,
        price: Number(selectedProduct.price),
      }
      setItems([...items, newItem])
      setSelectedProduct(null)
      setQuantity(1)
    }
  }

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index))
  }

  const handleCreateOrder = async () => {
    if (!prescription) return
    
    setIsCreatingOrder(true)
    try {
      const token = await getAccessToken()
      
      // Create order using the user's auth0Id
      // First, we need to create order items formatted for the API
      const orderItems = items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
      }))
      
      // Create order directly for the prescription user
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: orderItems,
          userId: prescription.user.id, // Send the user ID for admin-created orders
        }),
      })
      
      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to create order: ${response.status} - ${errorText}`)
      }
      
      const order = await response.json()
      
      toast({
        title: "Order created successfully!",
        description: `Order ${order.id.substring(0, 8)} has been created for ${prescription.user.name || prescription.user.email}`,
        duration: 3000,
      })
      
      // Reset items and close modal
      setItems([])
      onClose()
    } catch (error: any) {
      console.error("Failed to create order:", error)
      toast({
        title: "Failed to create order",
        description: error?.message || "There was an error creating the order. Please try again.",
        variant: "destructive",
        duration: 3000,
      })
    } finally {
      setIsCreatingOrder(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const openImageInNewTab = () => {
    if (prescription?.imageUrl) {
      window.open(prescription.imageUrl, "_blank")
    }
  }

  const calculateAge = (birthday: string | null) => {
    if (!birthday) return null
    const today = new Date()
    const birthDate = new Date(birthday)
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    return age
  }

  if (!isOpen || !prescription) return null

  const isPDF = prescription.imageUrl.toLowerCase().endsWith('.pdf')

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
        <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold">Prescription Details</h2>
                <p className="text-gray-600">Review and add medications to order</p>
              </div>
              <button onClick={onClose} className="hover:bg-gray-100 p-1 rounded">
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <h3 className="font-semibold mb-3">Patient Information</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Name:</span>
                    <span className="font-medium">{prescription.user.name || "N/A"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Email:</span>
                    <span className="font-medium">{prescription.user.email}</span>
                  </div>
                  {prescription.user.phone && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Phone:</span>
                      <span className="font-medium">{prescription.user.phone}</span>
                    </div>
                  )}
                  {prescription.user.birthday && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Age:</span>
                      <span className="font-medium">{calculateAge(prescription.user.birthday)} years</span>
                    </div>
                  )}
                  {prescription.user.address && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Address:</span>
                      <span className="font-medium text-right max-w-[60%]">{prescription.user.address}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Prescription ID:</span>
                    <span className="font-medium font-mono text-xs">{prescription.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Upload Date:</span>
                    <span className="font-medium">{formatDate(prescription.createdAt)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status:</span>
                    <span
                      className={`font-medium ${
                        prescription.status === "PENDING"
                          ? "text-yellow-600"
                          : prescription.status === "APPROVED"
                            ? "text-green-600"
                            : "text-red-600"
                      }`}
                    >
                      {prescription.status}
                    </span>
                  </div>
                  {prescription.notes && (
                    <div className="pt-2">
                      <span className="text-gray-600 block mb-1">Notes:</span>
                      <p className="text-sm bg-gray-50 p-2 rounded">{prescription.notes}</p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-3">Prescription {isPDF ? 'Document' : 'Image'}</h3>
                <div className="border rounded-lg overflow-hidden bg-gray-50">
                  {isPDF ? (
                    <div className="relative w-full h-[400px]">
                      <iframe
                        src={`${prescription.imageUrl}#toolbar=0&navpanes=0&scrollbar=1`}
                        className="w-full h-full"
                        title="Prescription PDF"
                        onError={(e) => {
                          // Fallback to Google Docs viewer on error
                          const iframe = e.currentTarget as HTMLIFrameElement
                          iframe.src = `https://docs.google.com/viewer?url=${encodeURIComponent(prescription.imageUrl)}&embedded=true`
                        }}
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-gray-900/20 to-transparent h-12 pointer-events-none" />
                    </div>
                  ) : (
                    <img
                      src={prescription.imageUrl}
                      alt="Prescription"
                      className="w-full h-64 object-contain cursor-pointer hover:opacity-90 transition-opacity"
                      onClick={openImageInNewTab}
                    />
                  )}
                </div>
                <div className="flex gap-2 mt-3">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 bg-transparent"
                    onClick={openImageInNewTab}
                  >
                    <ExternalLink className="h-4 w-4 mr-1" />
                    Open Full Size
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 bg-transparent"
                    onClick={() => window.open(prescription.imageUrl, "_blank")}
                  >
                    Download
                  </Button>
                </div>
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="font-semibold mb-4">Add Medications to Order</h3>

              <div className="space-y-3 mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search for prescription medications..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                  {searchResults.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white border rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      {searchResults.map((product) => (
                        <div
                          key={product.id}
                          className="p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"
                          onClick={() => handleSelectProduct(product)}
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-medium">{product.name}</p>
                              <p className="text-sm text-gray-500">{product.category}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-[oklch(0.65_0.12_185)]">Rs. {Number(product.price).toLocaleString()}</p>
                              <p className="text-xs text-gray-500">Stock: {product.stock}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {selectedProduct && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <p className="font-semibold text-blue-900">{selectedProduct.name}</p>
                        <p className="text-sm text-blue-700">{selectedProduct.category}</p>
                        <p className="text-sm text-blue-600 mt-1">
                          Price per unit: Rs. {Number(selectedProduct.price).toLocaleString()}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setSelectedProduct(null)}
                        className="text-blue-900"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex gap-3 items-end">
                      <div className="flex-1">
                        <label className="text-sm font-medium text-blue-900 block mb-1">Quantity</label>
                        <Input
                          type="number"
                          min="1"
                          max={selectedProduct.stock}
                          value={quantity}
                          onChange={(e) => setQuantity(Math.max(1, Number.parseInt(e.target.value) || 1))}
                          className="bg-white"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="text-sm font-medium text-blue-900 block mb-1">Total Price</label>
                        <div className="h-10 px-3 flex items-center bg-white border rounded-md font-semibold text-[oklch(0.65_0.12_185)]">
                          Rs. {(Number(selectedProduct.price) * quantity).toLocaleString()}
                        </div>
                      </div>
                      <Button
                        onClick={handleAddItem}
                        className="bg-[oklch(0.65_0.12_185)] hover:bg-[oklch(0.55_0.14_185)]"
                        disabled={quantity > selectedProduct.stock}
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add to Order
                      </Button>
                    </div>
                    {quantity > selectedProduct.stock && (
                      <p className="text-red-600 text-sm mt-2">Insufficient stock available</p>
                    )}
                  </div>
                )}
              </div>

              {items.length > 0 && (
                <div className="border rounded-lg p-4 mt-4">
                  <h4 className="font-medium mb-3">Order Items ({items.length})</h4>
                  <div className="space-y-2">
                    {items.map((item, index) => (
                      <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded">
                        <div className="flex-1">
                          <p className="font-medium">{item.name}</p>
                          <div className="flex gap-4 text-sm text-gray-600 mt-1">
                            <span>Quantity: {item.quantity}</span>
                            <span>Unit Price: Rs. {item.price.toLocaleString()}</span>
                            <span className="font-semibold text-[oklch(0.65_0.12_185)]">
                              Total: Rs. {(item.price * item.quantity).toLocaleString()}
                            </span>
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => handleRemoveItem(index)}>
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between items-center mt-4 pt-4 border-t">
                    <span className="font-semibold text-lg">Grand Total:</span>
                    <span className="text-2xl font-bold text-[oklch(0.65_0.12_185)]">
                      Rs.{" "}
                      {items
                        .reduce((sum, item) => sum + item.price * item.quantity, 0)
                        .toLocaleString()}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3 justify-end mt-6 pt-6 border-t">
              <Button variant="outline" onClick={onClose} disabled={isCreatingOrder}>
                Cancel
              </Button>
              <Button
                onClick={handleCreateOrder}
                className="bg-[oklch(0.65_0.12_185)] hover:bg-[oklch(0.55_0.14_185)]"
                disabled={items.length === 0 || isCreatingOrder}
              >
                {isCreatingOrder ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating Order...
                  </>
                ) : (
                  "Create Order"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
