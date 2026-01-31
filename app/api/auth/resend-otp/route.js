import { NextResponse } from "next/server"
import connectDB from "@/lib/mongodb"
import User from "@/models/User"
import { generateOTP } from "@/lib/auth"
import { sendOTPEmail } from "@/lib/email"

export async function POST(request) {
  try {
    await connectDB()

    const { email } = await request.json()

    const user = await User.findOne({ email })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    if (user.isVerified) {
      return NextResponse.json({ error: "Email already verified" }, { status: 400 })
    }

    const otp = generateOTP()
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000)

    user.otp = {
      code: otp,
      expiresAt: otpExpiresAt,
    }
    await user.save()

    await sendOTPEmail(email, otp, user.name)

    return NextResponse.json({
      success: true,
      message: "OTP resent successfully! Please check your email.",
    })
  } catch (error) {
    console.error("[v0] Resend OTP error:", error)
    return NextResponse.json({ error: "Failed to resend OTP. Please try again." }, { status: 500 })
  }
}
