"use client"

import { useState, useEffect, useCallback } from "react"
import Navbar from "@/components/navbar"
import ProductCard from "@/components/product-card"
import { apiRequest } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"

const categories = [
  { id: "all", label: "All Products" },
  { id: "id-card", label: "ID Cards" },
  { id: "cup", label: "Cups" },
  { id: "t-shirt", label: "T-Shirts" },
  { id: "hoodie", label: "Hoodies" },
  { id: "banner", label: "Banners" },
  { id: "other", label: "Other" },
]

export default function ProductsPage() {
  const [products, setProducts] = useState([])
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [loading, setLoading] = useState(true)
  const [cartCount, setCartCount] = useState(0)

  /* ---------------- LOAD PRODUCTS ---------------- */
  const loadProducts = useCallback(async () => {
    setLoading(true)
    try {
      const endpoint =
        selectedCategory === "all"
          ? "/api/products"
          : `/api/products?category=${selectedCategory}`

      const data = await apiRequest(endpoint)
      setProducts(data.products || [])
    } catch (error) {
      console.error("Failed to load products:", error)
      setProducts([])
    } finally {
      setLoading(false)
    }
  }, [selectedCategory])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  /* ---------------- CART COUNT ---------------- */
  const updateCartCount = () => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]")
    setCartCount(cart.length)
  }

  useEffect(() => {
    updateCartCount()
    window.addEventListener("storage", updateCartCount)
    return () => window.removeEventListener("storage", updateCartCount)
  }, [])

  /* ---------------- RENDER ---------------- */
  return (
    <div className="min-h-screen bg-background">
      <Navbar cartCount={cartCount} />

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-2">Our Products</h1>
        <p className="text-muted-foreground mb-8">
          Choose from our wide range of customizable products
        </p>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={
                selectedCategory === category.id ? "default" : "outline"
              }
              onClick={() => setSelectedCategory(category.id)}
            >
              {category.label}
            </Button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground">
              No products found in this category.
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
