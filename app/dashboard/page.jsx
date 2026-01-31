"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useAuth } from "@/lib/authContext"
import { apiRequest } from "@/lib/api"
import Navbar from "@/components/navbar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, User, Mail, Phone, Package, ShoppingBag, MapPin, Edit2, Save, X } from "lucide-react"

export default function DashboardPage() {
  const router = useRouter()
  const { user, isAuthenticated, logout } = useAuth()
  const [loading, setLoading] = useState(true)
  const [editMode, setEditMode] = useState(false)
  const [cartCount, setCartCount] = useState(0)
  const [recentOrders, setRecentOrders] = useState([])

  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    phone: "",
    address: {
      street: "",
      city: "",
      state: "",
      zipCode: "",
      country: "",
    },
  })

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login")
      return
    }

    loadDashboardData()
    updateCartCount()
  }, [isAuthenticated, user])

  const loadDashboardData = async () => {
    setLoading(true)
    try {
      if (user) {
        setProfileData({
          name: user.name || "",
          email: user.email || "",
          phone: user.phone || "",
          address: user.address || {
            street: "",
            city: "",
            state: "",
            zipCode: "",
            country: "",
          },
        })
      }

      const ordersData = await apiRequest("/api/orders")
      setRecentOrders(ordersData.orders.slice(0, 3))
    } catch (error) {
      console.error("[v0] Failed to load dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  const updateCartCount = () => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]")
    setCartCount(cart.length)
  }

  const handleSaveProfile = async () => {
    alert("Profile update feature - In a full implementation, this would update the user profile via API")
    setEditMode(false)
  }

  if (!isAuthenticated) {
    return null
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar cartCount={cartCount} />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar cartCount={cartCount} />

      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.name}!</h1>
            <p className="text-muted-foreground">Manage your profile and track your orders</p>
          </div>
          {user?.role === "admin" && (
            <Link href="/admin">
              <Button variant="outline">Go to Admin Dashboard</Button>
            </Link>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Profile Information
                  </CardTitle>
                  {!editMode ? (
                    <Button variant="outline" size="sm" onClick={() => setEditMode(true)}>
                      <Edit2 className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                  ) : (
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={handleSaveProfile}>
                        <Save className="h-4 w-4 mr-2" />
                        Save
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setEditMode(false)}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      {editMode ? (
                        <Input
                          id="name"
                          value={profileData.name}
                          onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                        />
                      ) : (
                        <span className="text-sm">{profileData.name || "Not set"}</span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{profileData.email}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    {editMode ? (
                      <Input
                        id="phone"
                        value={profileData.phone}
                        onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                      />
                    ) : (
                      <span className="text-sm">{profileData.phone || "Not set"}</span>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <div className="flex items-center gap-2 mb-4">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <Label>Address</Label>
                  </div>

                  {editMode ? (
                    <div className="space-y-4">
                      <Input
                        placeholder="Street Address"
                        value={profileData.address.street}
                        onChange={(e) =>
                          setProfileData({
                            ...profileData,
                            address: { ...profileData.address, street: e.target.value },
                          })
                        }
                      />
                      <div className="grid sm:grid-cols-2 gap-4">
                        <Input
                          placeholder="City"
                          value={profileData.address.city}
                          onChange={(e) =>
                            setProfileData({
                              ...profileData,
                              address: { ...profileData.address, city: e.target.value },
                            })
                          }
                        />
                        <Input
                          placeholder="State"
                          value={profileData.address.state}
                          onChange={(e) =>
                            setProfileData({
                              ...profileData,
                              address: { ...profileData.address, state: e.target.value },
                            })
                          }
                        />
                      </div>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <Input
                          placeholder="Zip Code"
                          value={profileData.address.zipCode}
                          onChange={(e) =>
                            setProfileData({
                              ...profileData,
                              address: { ...profileData.address, zipCode: e.target.value },
                            })
                          }
                        />
                        <Input
                          placeholder="Country"
                          value={profileData.address.country}
                          onChange={(e) =>
                            setProfileData({
                              ...profileData,
                              address: { ...profileData.address, country: e.target.value },
                            })
                          }
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="text-sm text-muted-foreground">
                      {profileData.address.street ? (
                        <>
                          <p>{profileData.address.street}</p>
                          <p>
                            {profileData.address.city}, {profileData.address.state} {profileData.address.zipCode}
                          </p>
                          <p>{profileData.address.country}</p>
                        </>
                      ) : (
                        <p>No address saved</p>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Recent Orders
                  </CardTitle>
                  <Link href="/orders">
                    <Button variant="outline" size="sm">
                      View All
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                {recentOrders.length === 0 ? (
                  <div className="text-center py-8">
                    <ShoppingBag className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground mb-4">No orders yet</p>
                    <Link href="/products">
                      <Button>Start Shopping</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentOrders.map((order) => (
                      <div key={order._id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-semibold">Order #{order.orderNumber}</span>
                          <span
                            className={`text-xs px-2 py-1 rounded-full ${
                              order.status === "delivered"
                                ? "bg-green-500/10 text-green-500"
                                : order.status === "shipped"
                                  ? "bg-blue-500/10 text-blue-500"
                                  : "bg-yellow-500/10 text-yellow-500"
                            }`}
                          >
                            {order.status.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">{order.items.length} items</span>
                          <span className="font-semibold text-primary">${order.totalAmount.toFixed(2)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href="/products" className="block">
                  <Button className="w-full bg-transparent" variant="outline">
                    <ShoppingBag className="mr-2 h-4 w-4" />
                    Browse Products
                  </Button>
                </Link>
                <Link href="/cart" className="block">
                  <Button className="w-full bg-transparent" variant="outline">
                    <Package className="mr-2 h-4 w-4" />
                    View Cart ({cartCount})
                  </Button>
                </Link>
                <Link href="/orders" className="block">
                  <Button className="w-full bg-transparent" variant="outline">
                    <Package className="mr-2 h-4 w-4" />
                    My Orders
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Account</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <p className="text-muted-foreground">Member since</p>
                  <p className="font-medium">{new Date(user?.createdAt || Date.now()).toLocaleDateString()}</p>
                </div>
                <Button variant="destructive" className="w-full mt-6" onClick={logout}>
                  Logout
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
