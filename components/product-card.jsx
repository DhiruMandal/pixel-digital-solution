"use client"

import Link from "next/link"
import Image from "next/image"
import {
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function ProductCard({ product }) {
  const isCustomizable = product.category !== "id-card"

  const handleOrderNow = () => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]")
    cart.push({
      productId: product._id,
      product,
      quantity: 1,
      price: product.basePrice,
    })
    localStorage.setItem("cart", JSON.stringify(cart))
    alert(`${product.name} added to cart!`)
  }

  return (
    <Card className="group overflow-hidden transition-shadow hover:shadow-xl">
      {/* IMAGE */}
      <CardHeader className="p-0">
        <div className="relative aspect-square overflow-hidden bg-muted">
          {/* BACK IMAGE */}
          {product.images?.back && (
            <Image
              src={product.images.back}
              alt={`${product.name} back`}
              fill
              className="
                object-contain
                opacity-0
                transition-opacity duration-300
                group-hover:opacity-100
                z-10
              "
            />
          )}

          {/* FRONT IMAGE */}
          {product.images?.front ? (
            <Image
              src={product.images.front}
              alt={product.name}
              fill
              className="
                object-contain
                opacity-100
                transition-opacity duration-300
                group-hover:opacity-0
                z-20
              "
            />
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              No Image
            </div>
          )}
        </div>
      </CardHeader>

      {/* INFO */}
      <CardContent className="p-4">
        <CardTitle className="mb-1 line-clamp-1">
          {product.name}
        </CardTitle>

        <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
          {product.description}
        </p>

        <div className="flex justify-between items-center">
          <span className="text-lg font-bold text-primary">
            ${product.basePrice.toFixed(2)}
          </span>
          <span className="text-xs capitalize text-muted-foreground">
            {product.category.replace("-", " ")}
          </span>
        </div>
      </CardContent>

      {/* ACTION */}
      <CardFooter className="p-4 pt-0">
        {isCustomizable ? (
          <Link href={`/products/${product._id}`} className="w-full">
            <Button className="w-full">Customize & Order</Button>
          </Link>
        ) : (
          <Button className="w-full" onClick={handleOrderNow}>
            Order Now
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
