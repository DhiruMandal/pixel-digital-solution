"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import Navbar from "@/components/navbar"
import ProductCard from "@/components/product-card"
import { apiRequest } from "@/lib/api"
import { ArrowRight, Sparkles, Shield, Zap } from "lucide-react"

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([])
  const [cartCount, setCartCount] = useState(0)

  useEffect(() => {
    loadFeaturedProducts()
    updateCartCount()
  }, [])

  const loadFeaturedProducts = async () => {
    try {
      const data = await apiRequest("/api/products?limit=6")
      setFeaturedProducts(data.products.slice(0, 6))
    } catch (error) {
      console.error("Failed to load products:", error)
    }
  }

  const updateCartCount = () => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]")
    setCartCount(cart.length)
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar cartCount={cartCount} />

      <section className="container mx-auto px-4 py-20 md:py-32">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 text-balance">
            Transform Your Ideas Into Custom Products
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-8 text-pretty">
            Create personalized ID cards, cups, t-shirts, hoodies, banners and more. Professional quality printing with
            your unique designs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/products">
              <Button size="lg" className="gap-2">
                Browse Products
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="/register">
              <Button size="lg" variant="outline">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="font-semibold text-lg">Easy Customization</h3>
            <p className="text-sm text-muted-foreground">
              Simple tools to add your text, images, and choose colors for any product
            </p>
          </div>
          <div className="text-center space-y-3">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary">
              <Shield className="h-6 w-6" />
            </div>
            <h3 className="font-semibold text-lg">Quality Guaranteed</h3>
            <p className="text-sm text-muted-foreground">
              Premium materials and professional printing for long-lasting products
            </p>
          </div>
          <div className="text-center space-y-3">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary">
              <Zap className="h-6 w-6" />
            </div>
            <h3 className="font-semibold text-lg">Fast Delivery</h3>
            <p className="text-sm text-muted-foreground">Quick production and reliable delivery right to your door</p>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">Featured Products</h2>
            <p className="text-muted-foreground">Explore our popular customizable items</p>
          </div>
          <Link href="/products">
            <Button variant="outline" className="gap-2 bg-transparent">
              View All
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      <footer className="border-t mt-20">
        <div className="container mx-auto px-4 py-8">
          <p className="text-center text-sm text-muted-foreground">
            © 2025 Pixel Digital Solution. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}
