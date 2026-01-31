"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { apiRequest } from "@/lib/api"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Switch } from "@/components/ui/switch"
import { Loader2, Plus, Edit, Trash2 } from "lucide-react"

export default function AdminProducts({ onUpdate }) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)

  const [formData, setFormData] = useState({
    name: "",
    category: "other",
    description: "",
    basePrice: 0,
    stock: 0,
    isActive: true,
    images: {
      front: "",
      back: "",
    },
    customizationOptions: {
      allowText: true,
      allowImage: true,
      allowColor: false,
    },
  })

  /* ---------------- LOAD PRODUCTS ---------------- */
  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true)
      try {
        const data = await apiRequest("/api/products?category=all")
        setProducts(data.products || [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    loadProducts()
  }, [])

  /* ---------------- IMAGE UPLOAD (BASE64) ---------------- */
  const handleImageUpload = (side) => (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (ev) => {
      setFormData((prev) => ({
        ...prev,
        images: {
          ...prev.images,
          [side]: ev.target.result,
        },
      }))
    }
    reader.readAsDataURL(file)
  }

  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      if (editingProduct) {
        await apiRequest(`/api/products/${editingProduct._id}`, {
          method: "PUT",
          body: JSON.stringify(formData),
        })
        alert("Product updated successfully!")
      } else {
        await apiRequest("/api/products", {
          method: "POST",
          body: JSON.stringify(formData),
        })
        alert("Product created successfully!")
      }

      setDialogOpen(false)
      resetForm()
      reloadProducts()
      onUpdate?.()
    } catch (err) {
      alert(err.message || "Failed to save product")
    }
  }

  const reloadProducts = async () => {
    const data = await apiRequest("/api/products?category=all")
    setProducts(data.products || [])
  }

  const handleEdit = (product) => {
    setEditingProduct(product)
    setFormData({
      name: product.name,
      category: product.category,
      description: product.description,
      basePrice: product.basePrice,
      stock: product.stock,
      isActive: product.isActive,
      images: product.images || { front: "", back: "" },
      customizationOptions: product.customizationOptions,
    })
    setDialogOpen(true)
  }

  const handleDelete = async (id) => {
    if (!confirm("Delete this product?")) return
    await apiRequest(`/api/products/${id}`, { method: "DELETE" })
    reloadProducts()
    onUpdate?.()
  }

  const resetForm = () => {
    setEditingProduct(null)
    setFormData({
      name: "",
      category: "other",
      description: "",
      basePrice: 0,
      stock: 0,
      isActive: true,
      images: { front: "", back: "" },
      customizationOptions: {
        allowText: true,
        allowImage: true,
        allowColor: false,
      },
    })
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin h-8 w-8" />
      </div>
    )
  }

  return (
    <div>
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Products</h2>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Add Product
            </Button>
          </DialogTrigger>

          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingProduct ? "Edit Product" : "Add Product"}
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Label>Product Name</Label>
              <Input
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
              />

              <Label>Category</Label>
              <Select
                value={formData.category}
                onValueChange={(v) =>
                  setFormData({ ...formData, category: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="t-shirt">T-Shirt</SelectItem>
                  <SelectItem value="id-card">ID Card</SelectItem>
                  <SelectItem value="hoodie">Hoodie</SelectItem>
                  <SelectItem value="cup">Cup</SelectItem>
                  <SelectItem value="banner">Banner</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>

              <Label>Description</Label>
              <Textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Base Price</Label>
                  <Input
                    type="number"
                    value={formData.basePrice}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        basePrice: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div>
                  <Label>Stock</Label>
                  <Input
                    type="number"
                    value={formData.stock}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        stock: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>

              {/* FRONT IMAGE */}
              <Label>Front View Image</Label>
              <Input type="file" accept="image/*" onChange={handleImageUpload("front")} />
              {formData.images.front && (
                <img src={formData.images.front} className="h-32 rounded mt-2 object-contain" />
              )}

              {/* BACK IMAGE */}
              <Label>Back View Image</Label>
              <Input type="file" accept="image/*" onChange={handleImageUpload("back")} />
              {formData.images.back && (
                <img src={formData.images.back} className="h-32 rounded mt-2 object-contain" />
              )}

              <div className="flex items-center gap-2">
                <Switch
                  checked={formData.isActive}
                  onCheckedChange={(v) =>
                    setFormData({ ...formData, isActive: v })
                  }
                />
                <Label>Active</Label>
              </div>

              <Button className="w-full">
                {editingProduct ? "Update Product" : "Create Product"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* PRODUCT LIST */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((p) => (
          <Card key={p._id} className="group">
            <CardHeader className="p-0">
              <div className="relative aspect-square overflow-hidden bg-muted group">
                {/* BACK IMAGE */}
                {p.images?.back && (
                  <Image
                    src={p.images.back}
                    alt={`${p.name} back`}
                    fill
                    className="
                      object-contain
                      opacity-0
                      transition-all duration-300
                      group-hover:opacity-100
                      z-10
                    "
                  />
                )}

                {/* FRONT IMAGE */}
                {p.images?.front ? (
                  <Image
                    src={p.images.front}
                    alt={p.name}
                    fill
                    className="
                      object-contain
                      opacity-100
                      transition-all duration-300
                      group-hover:opacity-0
                      z-20
                    "
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    No Image
                  </div>
                )}
              </div>
            </CardHeader>

            <CardContent>
              <CardTitle>{p.name}</CardTitle>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {p.description}
              </p>
            </CardContent>

            <CardFooter className="gap-2">
              <Button variant="outline" onClick={() => handleEdit(p)}>
                <Edit className="h-4 w-4 mr-1" /> Edit
              </Button>
              <Button
                variant="outline"
                onClick={() => handleDelete(p._id)}
              >
                <Trash2 className="h-4 w-4 mr-1" /> Delete
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  )
}
