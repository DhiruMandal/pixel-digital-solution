"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { apiRequest } from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2 } from "lucide-react"

const statusColors = {
  pending: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  confirmed: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  processing: "bg-purple-500/10 text-purple-500 border-purple-500/20",
  shipped: "bg-cyan-500/10 text-cyan-500 border-cyan-500/20",
  delivered: "bg-green-500/10 text-green-500 border-green-500/20",
  cancelled: "bg-red-500/10 text-red-500 border-red-500/20",
}

export default function AdminOrders({ onUpdate }) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [expandedOrder, setExpandedOrder] = useState(null)

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalImage, setModalImage] = useState("")

  useEffect(() => {
    loadOrders()
  }, [])

  const loadOrders = async () => {
    setLoading(true)
    try {
      const data = await apiRequest("/api/orders")
      setOrders(data.orders)
    } catch (error) {
      console.error("[v0] Failed to load orders:", error)
    } finally {
      setLoading(false)
    }
  }

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await apiRequest(`/api/orders/${orderId}`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus }),
      })
      await loadOrders()
      if (onUpdate) onUpdate()
      alert("Order status updated successfully!")
    } catch (error) {
      alert(error.message || "Failed to update order status")
    }
  }

  const openModal = (img) => {
    setModalImage(img)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setModalImage("")
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {orders.length === 0 ? (
        <Card>
          <CardContent className="flex items-center justify-center py-16">
            <p className="text-muted-foreground">No orders found</p>
          </CardContent>
        </Card>
      ) : (
        orders.map((order) => (
          <Card key={order._id}>
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-lg mb-1">Order #{order.orderNumber}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Customer: {order.user?.name || "Unknown"} ({order.user?.email || "N/A"})
                  </p>
                  <p className="text-sm text-muted-foreground">Placed: {new Date(order.createdAt).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-4">
                  <Badge className={statusColors[order.status]}>{order.status.toUpperCase()}</Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setExpandedOrder(expandedOrder === order._id ? null : order._id)}
                  >
                    {expandedOrder === order._id ? "Hide Details" : "Show Details"}
                  </Button>
                </div>
              </div>
            </CardHeader>

            {expandedOrder === order._id && (
              <CardContent className="space-y-4">
                {/* Items with images */}
                <div>
                  <h4 className="font-semibold mb-2">Items</h4>
                  <div className="space-y-2">
                    {order.items.map((item, index) => (
                      <div key={index} className="flex justify-between text-sm bg-muted p-3 rounded-lg">
                        <div className="flex-1 flex items-center gap-4">
                          {/* Images */}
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

                          <div>
                            <p className="font-medium">{item.product?.name || "Product"}</p>
                            <p className="text-muted-foreground">Quantity: {item.quantity}</p>
                            {item.customization && (
                              <div className="text-xs text-muted-foreground mt-1">
                                {item.customization.text && <p>Text: {item.customization.text}</p>}
                                {item.customization.size && <p>Size: {item.customization.size}</p>}
                                {item.customization.color && <p>Color: {item.customization.color}</p>}
                                {item.customization.notes && <p>Notes: {item.customization.notes}</p>}
                              </div>
                            )}
                          </div>
                        </div>
                        <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Shipping Address */}
                <div>
                  <h4 className="font-semibold mb-2">Shipping Address</h4>
                  <div className="bg-muted p-3 rounded-lg text-sm">
                    <p>{order.shippingAddress.name}</p>
                    <p>{order.shippingAddress.phone}</p>
                    <p>{order.shippingAddress.street}</p>
                    <p>
                      {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
                    </p>
                    <p>{order.shippingAddress.country}</p>
                  </div>
                </div>

                {/* Notes */}
                {order.notes && (
                  <div>
                    <h4 className="font-semibold mb-2">Order Notes</h4>
                    <p className="text-sm bg-muted p-3 rounded-lg">{order.notes}</p>
                  </div>
                )}

                {/* Update Status & Total */}
                <div className="flex items-center justify-between pt-4 border-t">
                  <div>
                    <h4 className="font-semibold mb-2">Update Status</h4>
                    <Select value={order.status} onValueChange={(value) => updateOrderStatus(order._id, value)}>
                      <SelectTrigger className="w-[200px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="shipped">Shipped</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total Amount</p>
                    <p className="text-2xl font-bold text-primary">${order.totalAmount.toFixed(2)}</p>
                  </div>
                </div>
              </CardContent>
            )}
          </Card>
        ))
      )}

      {/* Modal */}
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
              ✕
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
