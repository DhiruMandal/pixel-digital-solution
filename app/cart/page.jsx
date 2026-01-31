"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Navbar from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useAuth } from "@/lib/authContext"
import { Trash2, ShoppingBag, ArrowRight } from "lucide-react"

export default function CartPage() {
  const router = useRouter()
  const { isAuthenticated } = useAuth()
  const [cart, setCart] = useState([])
  const [totalAmount, setTotalAmount] = useState(0)

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login")
      return
    }
    loadCart()
  }, [isAuthenticated])

  const loadCart = () => {
    const cartData = JSON.parse(localStorage.getItem("cart") || "[]")
    setCart(cartData)
    calculateTotal(cartData)
  }

  const calculateTotal = (cartData) => {
    const total = cartData.reduce((sum, item) => sum + item.price * item.quantity, 0)
    setTotalAmount(total)
  }

  const removeFromCart = (index) => {
    const updatedCart = cart.filter((_, i) => i !== index)
    setCart(updatedCart)
    localStorage.setItem("cart", JSON.stringify(updatedCart))
    calculateTotal(updatedCart)
  }

  const updateQuantity = (index, newQuantity) => {
    if (newQuantity < 1) return
    const updatedCart = [...cart]
    updatedCart[index].quantity = newQuantity
    setCart(updatedCart)
    localStorage.setItem("cart", JSON.stringify(updatedCart))
    calculateTotal(updatedCart)
  }

  const proceedToCheckout = () => {
    router.push("/checkout")
  }

  if (!isAuthenticated) return null

  return (
    <div className="min-h-screen bg-background">
      <Navbar cartCount={cart.length} />

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>

        {cart.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <ShoppingBag className="h-16 w-16 text-muted-foreground mb-4" />
              <h2 className="text-xl font-semibold mb-2">Your cart is empty</h2>
              <p className="text-muted-foreground mb-6">Add some products to get started</p>
              <Button onClick={() => router.push("/products")}>Browse Products</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cart.map((item, index) => (
                <Card key={index}>
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      {/* Product Image */}
                      <div className="w-24 h-24 relative bg-muted rounded-lg overflow-hidden flex-shrink-0">
                        {item.product.images?.front ? (
                          <Image
                            src={item.product.images.front}
                            alt={item.product.name}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                            No Image
                          </div>
                        )}
                      </div>

                      {/* Product Info */}
                      <div className="flex-1">
                        <h3 className="font-semibold mb-1">{item.product.name}</h3>
                        <p className="text-sm text-muted-foreground mb-2">{item.product.category}</p>

                        {/* Customization Info */}
                        <div className="space-y-1 text-sm">
                          {item.customization?.front?.text && (
                            <p>
                              <span className="font-medium">Front Text:</span> {item.customization.front.text}
                            </p>
                          )}
                          {item.customization?.back?.text && (
                            <p>
                              <span className="font-medium">Back Text:</span> {item.customization.back.text}
                            </p>
                          )}
                          {item.customization?.front?.textColor && (
                            <p>
                              <span className="font-medium">Text Color:</span>{" "}
                              <span
                                className="inline-block w-4 h-4 rounded"
                                style={{ backgroundColor: item.customization.front.textColor }}
                              ></span>
                            </p>
                          )}
                        </div>

                        {/* Quantity & Price */}
                        <div className="flex items-center justify-between mt-4">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateQuantity(index, item.quantity - 1)}
                            >
                              -
                            </Button>
                            <span className="w-12 text-center">{item.quantity}</span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateQuantity(index, item.quantity + 1)}
                            >
                              +
                            </Button>
                          </div>

                          <div className="flex items-center gap-4">
                            <span className="font-semibold text-lg">
                              ${(item.price * item.quantity).toFixed(2)}
                            </span>
                            <Button variant="ghost" size="icon" onClick={() => removeFromCart(index)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <Card className="sticky top-20">
                <CardContent className="p-6 space-y-4">
                  <h2 className="text-xl font-semibold">Order Summary</h2>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>${totalAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Shipping</span>
                      <span>Calculated at checkout</span>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex justify-between font-semibold text-lg mb-4">
                      <span>Total</span>
                      <span className="text-primary">${totalAmount.toFixed(2)}</span>
                    </div>

                    <Button className="w-full gap-2" size="lg" onClick={proceedToCheckout}>
                      Proceed to Checkout
                      <ArrowRight className="h-5 w-5" />
                    </Button>
                  </div>

                  <Button
                    variant="outline"
                    className="w-full bg-transparent"
                    onClick={() => router.push("/products")}
                  >
                    Continue Shopping
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
