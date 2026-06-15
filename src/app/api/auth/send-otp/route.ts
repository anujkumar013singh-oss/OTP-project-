import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Otp } from '@/models/Otp'
import { generateOTP, hashOTP } from '@/lib/otp'
import { sendOTPEmail } from '@/lib/email'

export async function POST(req: NextRequest) {
  try {
    const { email, type } = await req.json()

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Invalid email format' }, { status: 400 })
    }

    if (!['signup', 'login'].includes(type)) {
      return NextResponse.json({ error: 'Invalid OTP type' }, { status: 400 })
    }

    await connectDB()

    const otp = generateOTP()
    const otpHash = await hashOTP(otp)

    await Otp.deleteMany({ email, type, used: false })

    await Otp.create({
      email,
      otpHash,
      type,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    })

    if (process.env.NODE_ENV === 'development') {
      console.log(`\n📧 [DEV] OTP for ${email}: ${otp}\n`)
    }

    let emailSent = true
    try {
      await sendOTPEmail(email, otp)
    } catch (emailError) {
      emailSent = false
      console.error('Email send failed (OTP saved in DB):', emailError)
    }

    return NextResponse.json({
      success: true,
      message: emailSent ? 'OTP sent' : 'OTP generated (email failed - check server console)',
      ...(process.env.NODE_ENV === 'development' && !emailSent ? { devOtp: otp } : {}),
    })
  } catch (error) {
    console.error('Send OTP error:', error)
    return NextResponse.json({ error: 'Failed to send OTP' }, { status: 500 })
  }
}
