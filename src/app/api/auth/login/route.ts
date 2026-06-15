import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { connectDB } from '@/lib/mongodb'
import { User } from '@/models/User'
import { Otp } from '@/models/Otp'
import { generateOTP, hashOTP } from '@/lib/otp'
import { sendOTPEmail } from '@/lib/email'

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json()

    if (!email || !password) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    await connectDB()

    const user = await User.findOne({ email })
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash)
    if (!isValidPassword) {
      return NextResponse.json({ error: 'Invalid password' }, { status: 401 })
    }

    const otp = generateOTP()
    const otpHash = await hashOTP(otp)

    await Otp.deleteMany({ email, type: 'login', used: false })

    await Otp.create({
      email,
      otpHash,
      type: 'login',
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    })

    let emailSent = true
    try {
      await sendOTPEmail(email, otp)
    } catch (emailError) {
      emailSent = false
      console.error('Login email send failed (OTP saved in DB):', emailError)
    }

    return NextResponse.json({
      success: true,
      message: emailSent ? 'OTP sent for login' : 'OTP generated (email failed - check console)',
      ...(process.env.NODE_ENV === 'development' && !emailSent ? { devOtp: otp } : {}),
    })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ error: 'Failed to login' }, { status: 500 })
  }
}
