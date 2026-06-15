import crypto from 'crypto'
import bcrypt from 'bcryptjs'

export function generateOTP(): string {
  return crypto.randomInt(100000, 999999).toString()
}

export async function hashOTP(otp: string): Promise<string> {
  return bcrypt.hash(otp, 10)
}

export async function compareOTP(otp: string, hash: string): Promise<boolean> {
  return bcrypt.compare(otp, hash)
}
