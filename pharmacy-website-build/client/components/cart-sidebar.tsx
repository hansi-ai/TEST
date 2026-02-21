"use client"

import { X, ShoppingCart, Plus, Minus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useCart } from "@/contexts/cart-context"
import { api } from "@/lib/api"
import { useAuth0 } from "@auth0/auth0-react"
import { useToast } from "@/hooks/use-toast"
import { useState } from "react"

interface CartSidebarProps {
  isOpen: boolean
  onClose: () => void
  isAuthenticated: boolean
  onLoginClick: () => void
}

export function CartSidebar({ isOpen, onClose, isAuthenticated, onLoginClick }: CartSidebarProps) {
  const { cartItems, updateQuantity, removeFromCart, totalPrice, clearCart } = useCart()
  const { getAccessTokenSilently } = useAuth0()
  const { toast } = useToast()
  const [isCheckingOut, setIsCheckingOut] = useState(false)

  const handleCheckout = async () => {
    if (!isAuthenticated || cartItems.length === 0) return

    setIsCheckingOut(true)
    try {
      const token = await getAccessTokenSilently()
      const items = cartItems.map(item => ({
        productId: item.id,
        quantity: item.quantity,
      }))

      console.log("Creating order with items:", items)
      const result = await api.createOrder(items, token)
      console.log("Order created successfully:", result)
      
      toast({
        title: "Order placed successfully!",
        description: "Your order has been received and is being processed.",
        duration: 3000,
      })

      clearCart()
      onClose()
    } catch (error: any) {
      console.error("Checkout failed:", error)
      const errorMessage = error?.message || "There was an error processing your order. Please try again."
      toast({
        title: "Checkout failed",
        description: errorMessage,
        variant: "destructive",
        duration: 3000,
      })
    } finally {
      setIsCheckingOut(false)
    }
  }

  if (!isOpen) return null

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-50" onClick={onClose} />
      <div className="fixed right-0 top-0 h-full w-full md:w-96 bg-white z-50 shadow-xl flex flex-col">
        <div className="p-4 border-b flex items-center justify-between bg-[oklch(0.65_0.12_185)] text-white">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            <h2 className="text-lg font-semibold">Your Cart</h2>
          </div>
          <button onClick={onClose} className="hover:bg-white/20 p-1 rounded transition-colors">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {!isAuthenticated ? (
            <Card className="border-2 border-[oklch(0.65_0.12_185)]">
              <CardContent className="pt-6 text-center">
                <ShoppingCart className="h-16 w-16 mx-auto mb-4 text-[oklch(0.65_0.12_185)]" />
                <h3 className="text-xl font-semibold mb-2">Please Log In</h3>
                <p className="text-gray-600 mb-6">You need to be logged in to view your cart and make purchases.</p>
                <Button
                  className="w-full bg-[oklch(0.65_0.12_185)] hover:bg-[oklch(0.55_0.14_185)] text-white"
                  onClick={onLoginClick}
                >
                  Log In to Continue
                </Button>
              </CardContent>
            </Card>
          ) : cartItems.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingCart className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-600">Your cart is empty</p>
            </div>
          ) : (
            <div className="space-y-4">
              {cartItems.map((item) => (
                <Card key={item.id}>
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <img
                        src={item.imageUrl || "/placeholder.svg"}
                        alt={item.name}
                        className="w-20 h-20 object-cover rounded"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold mb-1">{item.name}</h3>
                        <p className="text-[oklch(0.65_0.12_185)] font-semibold">Rs. {Number(item.price).toLocaleString()}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Button
                            size="icon"
                            variant="outline"
                            className="h-7 w-7 bg-transparent"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-8 text-center">{item.quantity}</span>
                          <Button
                            size="icon"
                            variant="outline"
                            className="h-7 w-7 bg-transparent"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 ml-auto text-red-500 hover:text-red-700 hover:bg-red-50"
                            onClick={() => removeFromCart(item.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {isAuthenticated && cartItems.length > 0 && (
          <div className="p-4 border-t bg-gray-50">
            <div className="flex justify-between items-center mb-4">
              <span className="font-semibold">Total:</span>
              <span className="text-xl font-bold text-[oklch(0.65_0.12_185)]">Rs. {totalPrice.toLocaleString()}</span>
            </div>
            <Button 
              className="w-full bg-[oklch(0.65_0.12_185)] hover:bg-[oklch(0.55_0.14_185)] text-white"
              onClick={handleCheckout}
              disabled={isCheckingOut}
            >
              {isCheckingOut ? "Processing..." : "Proceed to Checkout"}
            </Button>
          </div>
        )}
      </div>
    </>
  )
}
