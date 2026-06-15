import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Otp } from '@/models/Otp'
import { compareOTP } from '@/lib/otp'

export async function POST(req: NextRequest) {
  try {
    const { email, otp, type } = await req.json()

    if (!email || !otp || !type) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    await connectDB()

    const otpDoc = await Otp.findOne({
      email,
      type,
      used: false,
      expiresAt: { $gt: new Date() },
    })

    if (!otpDoc) {
      return NextResponse.json({ error: 'OTP expired or not found' }, { status: 400 })
    }

    const isValid = await compareOTP(otp, otpDoc.otpHash)
    if (!isValid) {
      return NextResponse.json({ error: 'Incorrect OTP' }, { status: 400 })
    }

    otpDoc.used = true
    await otpDoc.save()

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Verify OTP error:', error)
    return NextResponse.json({ error: 'Failed to verify OTP' }, { status: 500 })
  }
}
