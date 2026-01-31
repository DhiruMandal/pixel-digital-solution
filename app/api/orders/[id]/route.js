import { NextResponse } from "next/server"
import connectDB from "@/lib/mongodb"
import Order from "@/models/Order"
import User from "@/models/User" // Make sure User schema is imported
import { verifyToken } from "@/lib/auth"
import mongoose from "mongoose"

export async function GET(request, context) {
  try {
    await connectDB()

    const params = await context.params // unwrap promise if needed
    const orderId = params?.id

    if (!orderId) {
      return NextResponse.json({ error: "Order ID is missing" }, { status: 400 })
    }

    // log to debug
    console.log("Fetching order with ID:", orderId)

    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    const decoded = verifyToken(token)

    if (!decoded) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const order = await Order.findById(orderId)
      .populate("user", "name email phone")
      .populate("items.product")

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    if (decoded.role !== "admin" && order.user._id.toString() !== decoded.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    return NextResponse.json({ success: true, order })
  } catch (error) {
    console.error("Fetch order error:", error)
    return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 })
  }
}

export async function PATCH(request, context) {
  try {
    await connectDB()

    const params = await context.params // unwrap promise if needed
    const orderId = params?.id

    if (!orderId) {
      return NextResponse.json({ error: "Order ID is missing" }, { status: 400 })
    }

    // log to debug
    console.log("Updating order with ID:", orderId)

    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    const decoded = verifyToken(token)

    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { status } = await request.json()

    const order = await Order.findByIdAndUpdate(
      orderId,
      { status, updatedAt: new Date() },
      { new: true }
    )
      .populate("user", "name email")
      .populate("items.product")

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, order })
  } catch (error) {
    console.error("Update order error:", error)
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 })
  }
}
