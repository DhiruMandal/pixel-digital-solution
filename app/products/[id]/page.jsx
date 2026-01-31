"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import Image from "next/image"
import Navbar from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { apiRequest } from "@/lib/api"
import { useAuth } from "@/lib/authContext"
import { Loader2, ShoppingCart, RotateCcw } from "lucide-react"

export default function ProductDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const { isAuthenticated } = useAuth()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [cartCount, setCartCount] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [totalPrice, setTotalPrice] = useState(0)
  const [view, setView] = useState("front")

  const containerRef = useRef(null)
  const dragging = useRef(null)
  const resizing = useRef(null)
  const resizingType = useRef(null)

  const [design, setDesign] = useState({
    front: { text: "", textColor: "#000000", imageUrl: "", textPos: { x: 50, y: 50 }, imagePos: { x: 50, y: 50 }, textSize: 22, imageSize: 40 },
    back: { text: "", textColor: "#000000", imageUrl: "", textPos: { x: 50, y: 50 }, imagePos: { x: 50, y: 50 }, textSize: 22, imageSize: 40 },
  })

  const activeDesign = design[view]

  const loadProduct = useCallback(async () => {
    try {
      const data = await apiRequest(`/api/products/${id}`)
      setProduct(data?.product || null)
    } catch {
      setProduct(null)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { loadProduct() }, [loadProduct])
  useEffect(() => { setTotalPrice(product?.basePrice * quantity || 0) }, [product, quantity])
  useEffect(() => { setCartCount(JSON.parse(localStorage.getItem("cart") || "[]").length) }, [])

  const handleAddToCart = () => {
    if (!isAuthenticated) return router.push("/login")
    const cart = JSON.parse(localStorage.getItem("cart") || "[]")
    cart.push({ productId: product._id, product, quantity, customization: design, price: totalPrice / quantity })
    localStorage.setItem("cart", JSON.stringify(cart))
    setCartCount(cart.length)
    alert("Added to cart!")
  }

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      setDesign(prev => ({
        ...prev,
        [view]: { ...prev[view], imageUrl: ev.target.result }
      }))
    }
    reader.readAsDataURL(file)
  }

  const startDrag = (type) => () => { dragging.current = type }
  const startResize = (type) => () => { resizing.current = type }
  const stopDrag = () => { dragging.current = null; resizing.current = null; resizingType.current = null }

  const onMove = (e) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100

    if (dragging.current) {
      setDesign(prev => ({
        ...prev,
        [view]: {
          ...prev[view],
          ...(dragging.current === "image" ? { imagePos: { x, y } } : { textPos: { x, y } }),
        }
      }))
    }

    if (resizing.current) {
      setDesign(prev => ({
        ...prev,
        [view]: {
          ...prev[view],
          ...(resizing.current === "image"
            ? { imageSize: Math.max(20, Math.min(100, ((x + y) / 2))) }
            : { textSize: Math.max(12, Math.min(100, ((x + y) / 2))) }),
        }
      }))
    }
  }

  if (loading) return <div className="min-h-screen"><Navbar cartCount={cartCount} /><div className="flex justify-center py-20"><Loader2 className="animate-spin h-8 w-8" /></div></div>
  if (!product) return <div className="min-h-screen"><Navbar cartCount={cartCount} /><p className="text-center py-20">Product not found</p></div>

  return (
    <div className="min-h-screen bg-background">
      <Navbar cartCount={cartCount} />

      <div className="container mx-auto px-4 py-8 grid lg:grid-cols-2 gap-12">

        {/* ---------------- LIVE PREVIEW ---------------- */}
        <div
          ref={containerRef}
          className="relative aspect-square bg-white rounded-lg overflow-hidden border border-muted"
          onMouseMove={onMove} onMouseUp={stopDrag} onMouseLeave={stopDrag}
        >
          {/* PRODUCT IMAGE */}
          {product.images?.[view] || product.images?.front ? (
            <Image
              src={product.images?.[view] || product.images.front}
              alt={product.name}
              fill
              className="object-cover"
            />
          ) : <div className="flex items-center justify-center h-full text-muted-foreground">No Image</div>}

          {/* DESIGN IMAGE */}
          {activeDesign.imageUrl && (
            <img
              src={activeDesign.imageUrl}
              alt="Design"
              onMouseDown={startDrag("image")}
              onDoubleClick={startResize("image")}
              className="absolute cursor-move object-contain"
              style={{
                width: `${activeDesign.imageSize}%`,
                height: `${activeDesign.imageSize}%`,
                left: `${activeDesign.imagePos.x}%`,
                top: `${activeDesign.imagePos.y}%`,
                transform: "translate(-50%, -50%)",
              }}
            />
          )}

          {/* DESIGN TEXT */}
          {activeDesign.text && (
            <div
              onMouseDown={startDrag("text")}
              onDoubleClick={startResize("text")}
              className="absolute font-bold cursor-move select-none transition-colors duration-150"
              style={{
                left: `${activeDesign.textPos.x}%`,
                top: `${activeDesign.textPos.y}%`,
                transform: "translate(-50%, -50%)",
                color: activeDesign.textColor,
                fontSize: `${activeDesign.textSize}px`,
                textAlign: "center",
              }}
            >
              {activeDesign.text}
            </div>
          )}
        </div>

        {/* ---------------- CONTROLS ---------------- */}
        <Card>
          <CardContent className="p-6 space-y-5">
            <div className="flex justify-between items-center">
              <h1 className="text-3xl font-bold">{product.name}</h1>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setView(v => (v === "front" ? "back" : "front"))}
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                {view === "front" ? "Back View" : "Front View"}
              </Button>
            </div>

            <p className="text-muted-foreground">{product.description}</p>
            <div className="text-3xl font-bold text-primary">${totalPrice.toFixed(2)}</div>

            <Label>Quantity</Label>
            <Input type="number" min="1" value={quantity} onChange={e => setQuantity(Number(e.target.value) || 1)} />

            <Label>Custom Text ({view})</Label>
            <Input
              value={activeDesign.text}
              onChange={e => setDesign(prev => ({ ...prev, [view]: { ...prev[view], text: e.target.value } }))}
            />

            <Label>Text Color</Label>
            <input
              type="color"
              value={activeDesign.textColor}
              onChange={e => setDesign(prev => ({ ...prev, [view]: { ...prev[view], textColor: e.target.value } }))}
              className="w-16 h-10 border rounded transition-colors duration-150"
            />

            <Label>Upload Design ({view})</Label>
            <Input type="file" accept="image/*" onChange={handleImageUpload} />

            <Button size="lg" className="w-full gap-2" onClick={handleAddToCart}>
              <ShoppingCart className="h-5 w-5" /> Add to Cart
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
