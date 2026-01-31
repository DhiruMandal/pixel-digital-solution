import { NextResponse } from "next/server"
import connectDB from "@/lib/mongodb"
import User from "@/models/User"
import { hashPassword, generateOTP } from "@/lib/auth"
import { sendOTPEmail } from "@/lib/email"

export async function POST(request) {
  try {
    await connectDB()

    const { name, email, password, phone } = await request.json()

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Please provide all required fields" }, { status: 400 })
    }

    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return NextResponse.json({ error: "User with this email already exists" }, { status: 400 })
    }

    const hashedPassword = await hashPassword(password)
    const otp = generateOTP()
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000)

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      otp: {
        code: otp,
        expiresAt: otpExpiresAt,
      },
    })

    await sendOTPEmail(email, otp, name)

    return NextResponse.json({
      success: true,
      message: "Registration successful! Please check your email for OTP verification.",
      userId: user._id,
    })
  } catch (error) {
    console.error("[v0] Registration error:", error)
    return NextResponse.json({ error: "Registration failed. Please try again." }, { status: 500 })
  }
}
