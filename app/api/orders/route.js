import { NextResponse } from "next/server"
import connectDB from "@/lib/mongodb"
import Order from "@/models/Order"
import { verifyToken } from "@/lib/auth"

export async function GET(request) {
  try {
    await connectDB()

    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    const decoded = verifyToken(token)

    if (!decoded) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const filter = decoded.role === "admin" ? {} : { user: decoded.userId }
    const orders = await Order.find(filter)
      .populate("user", "name email")
      .populate("items.product")
      .sort({ createdAt: -1 })

    return NextResponse.json({
      success: true,
      orders,
    })
  } catch (error) {
    console.error("[v0] Fetch orders error:", error)
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    await connectDB()

    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    const decoded = verifyToken(token)

    if (!decoded) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const orderData = await request.json()

    const orderNumber = "ORD-" + Date.now() + "-" + Math.floor(Math.random() * 1000)

    const order = await Order.create({
      ...orderData,
      orderNumber,
      user: decoded.userId,
    })

    const populatedOrder = await Order.findById(order._id).populate("user", "name email").populate("items.product")

    return NextResponse.json({
      success: true,
      order: populatedOrder,
    })
  } catch (error) {
    console.error("[v0] Create order error:", error)
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 })
  }
}
