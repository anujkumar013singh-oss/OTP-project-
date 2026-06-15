import mongoose, { Schema, Document } from 'mongoose'

export interface IOtp extends Document {
  email: string
  otpHash: string
  type: 'signup' | 'login'
  expiresAt: Date
  used: boolean
}

const OtpSchema = new Schema<IOtp>({
  email: { type: String, required: true },
  otpHash: { type: String, required: true },
  type: { type: String, enum: ['signup', 'login'], required: true },
  expiresAt: { type: Date, required: true },
  used: { type: Boolean, default: false },
})

export const Otp = mongoose.models.Otp || mongoose.model<IOtp>('Otp', OtpSchema)
