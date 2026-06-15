import { NextRequest, NextResponse } from 'next/server'
import { verifyJWT } from '@/lib/jwt'
import { connectDB } from '@/lib/mongodb'
import { User } from '@/models/User'

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payload = await verifyJWT(token)
    await connectDB()

    const user = await User.findById(payload.userId).select('name email isVerified')
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 401 })
    }

    return NextResponse.json({ user: { name: user.name, email: user.email, isVerified: user.isVerified } })
  } catch (error) {
    console.error('Me error:', error)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}
