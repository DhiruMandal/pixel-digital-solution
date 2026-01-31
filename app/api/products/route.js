import { NextResponse } from "next/server"
import connectDB from "@/lib/mongodb"
import Product from "@/models/Product"

export async function GET(request) {
  try {
    await connectDB()

    const { searchParams } = new URL(request.url)
    const category = searchParams.get("category")

    const filter = { isActive: true }
    if (category && category !== "all") {
      filter.category = category
    }

    const products = await Product.find(filter).sort({ createdAt: -1 })

    return NextResponse.json({
      success: true,
      products,
    })
  } catch (error) {
    console.error("[v0] Fetch products error:", error)
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    await connectDB()

    const productData = await request.json()
    const product = await Product.create(productData)

    return NextResponse.json({
      success: true,
      product,
    })
  } catch (error) {
    console.error("[v0] Create product error:", error)
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 })
  }
}
