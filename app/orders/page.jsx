"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Navbar from "@/components/navbar"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/authContext"
import { apiRequest } from "@/lib/api"
import { Loader2, Package, X } from "lucide-react"

const statusColors = {
  pending: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  confirmed: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  processing: "bg-purple-500/10 text-purple-500 border-purple-500/20",
  shipped: "bg-cyan-500/10 text-cyan-500 border-cyan-500/20",
  delivered: "bg-green-500/10 text-green-500 border-green-500/20",
  cancelled: "bg-red-500/10 text-red-500 border-red-500/20",
}

export default function OrdersPage() {
  const router = useRouter()
  const { isAuthenticated } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [cartCount, setCartCount] = useState(0)

  // For Modal
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalImage, setModalImage] = useState("")

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login")
      return
    }
    loadOrders()
    updateCartCount()
  }, [isAuthenticated])

  const loadOrders = async () => {
    try {
      const data = await apiRequest("/api/orders")
      setOrders(data.orders)
    } catch (error) {
      console.error("[v0] Failed to load orders:", error)
    } finally {
      setLoading(false)
    }
  }

  const updateCartCount = () => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]")
    setCartCount(cart.length)
  }

  const openModal = (img) => {
    setModalImage(img)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setModalImage("")
  }

  if (!isAuthenticated) return null

  return (
    <div className="min-h-screen bg-background">
      <Navbar cartCount={cartCount} />

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">My Orders</h1>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : orders.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Package className="h-16 w-16 text-muted-foreground mb-4" />
              <h2 className="text-xl font-semibold mb-2">No orders yet</h2>
              <p className="text-muted-foreground">Start shopping to see your orders here</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order._id} className="cursor-pointer hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                    <div>
                      <h3 className="font-semibold text-lg mb-1">Order #{order.orderNumber}</h3>
                      <p className="text-sm text-muted-foreground">
                        Placed on {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge className={statusColors[order.status]}>{order.status.toUpperCase()}</Badge>
                  </div>

                  {/* Order Items with Clickable Images */}
                  <div className="space-y-4 mb-4">
                    {order.items.map((item, index) => (
                      <div key={index} className="flex gap-4 items-center">
                        {/* Product Images */}
                        <div className="flex gap-2">
                          {item.product?.images?.front && (
                            <div
                              onClick={() => openModal(item.product.images.front)}
                              className="w-16 h-16 relative rounded-lg overflow-hidden border hover:scale-105 transition-transform cursor-pointer"
                            >
                              <Image
                                src={item.product.images.front}
                                alt={item.product.name + " front"}
                                fill
                                className="object-cover"
                              />
                            </div>
                          )}
                          {item.product?.images?.back && (
                            <div
                              onClick={() => openModal(item.product.images.back)}
                              className="w-16 h-16 relative rounded-lg overflow-hidden border hover:scale-105 transition-transform cursor-pointer"
                            >
                              <Image
                                src={item.product.images.back}
                                alt={item.product.name + " back"}
                                fill
                                className="object-cover"
                              />
                            </div>
                          )}
                        </div>

                        {/* Product Details */}
                        <div className="flex-1 flex justify-between items-center">
                          <span>
                            {item.product?.name || "Product"} x {item.quantity}
                          </span>
                          <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t">
                    <span className="text-sm text-muted-foreground">Total Amount</span>
                    <span className="text-xl font-bold text-primary">${order.totalAmount.toFixed(2)}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Modal Popup */}
      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
          onClick={closeModal}
        >
          <div className="relative max-w-3xl w-full mx-4">
            <button
              onClick={closeModal}
              className="absolute top-2 right-2 text-white bg-black/50 rounded-full p-1 hover:bg-black/70 transition"
            >
              <X className="h-5 w-5" />
            </button>
            <Image
              src={modalImage}
              alt="Product Full View"
              width={800}
              height={800}
              className="object-contain rounded-lg"
            />
          </div>
        </div>
      )}
    </div>
  )
}
