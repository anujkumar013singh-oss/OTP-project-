'use client'

import { useState, FormEvent, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import AuthLayout from '@/components/AuthLayout'

function getStrength(pw: string): { label: string; color: string; width: string } {
  if (!pw) return { label: '', color: '', width: '0%' }
  if (pw.length < 6) return { label: 'Weak', color: '#EF4444', width: '33%' }
  if (pw.length < 10) return { label: 'Medium', color: '#F59E0B', width: '66%' }
  return { label: 'Strong', color: '#9CA3AF', width: '100%' }
}

export default function SetPasswordPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const headingRef = useRef<HTMLHeadingElement>(null)

  const strength = getStrength(password)

  useEffect(() => {
    const email = sessionStorage.getItem('otp_email')
    const name = sessionStorage.getItem('otp_name')
    if (!email || !name) router.push('/login-signup')
  }, [router])

  useEffect(() => {
    if (headingRef.current) {
      const chars = headingRef.current.querySelectorAll('.char')
      gsap.fromTo(chars, { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.03, duration: 0.5, ease: 'power2.out' })
    }
  }, [])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')

    if (password.length < 6) { setError('Password must be at least 6 characters'); return }
    if (password !== confirmPassword) { setError('Passwords do not match'); return }

    setLoading(true)
    try {
      const email = sessionStorage.getItem('otp_email')
      const name = sessionStorage.getItem('otp_name')

      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      })

      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Failed to create account'); return }

      sessionStorage.removeItem('otp_email')
      sessionStorage.removeItem('otp_name')
      sessionStorage.removeItem('dev_otp')
      router.push('/dashboard')
    } catch {
      setError('Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <button onClick={() => router.push('/verify-otp?type=signup')} className="text-sm text-indigo-muted hover:underline mb-6 inline-block">
        ← Back
      </button>

      <h1 ref={headingRef} className="font-space text-4xl font-bold text-foreground tracking-tight mb-1">
        {'Set your password.'.split('').map((ch, i) => (
          <span key={i} className="char inline-block">{ch === ' ' ? '\u00A0' : ch}</span>
        ))}
      </h1>
      <p className="text-sm text-gray-500 mb-8 font-inter">Choose something strong and memorable.</p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-[11px] font-medium text-gray-400 tracking-widest mb-2">PASSWORD</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Min. 6 characters"
              required
              minLength={6}
              className="w-full px-4 py-[14px] bg-navy-800 border border-white/10 rounded-xl text-foreground placeholder-gray-600 focus:outline-none focus:border-indigo-primary focus:shadow-[0_0_0_3px_rgba(248,250,252,0.15)] transition-all duration-200 text-[15px] pr-12"
            />
            <button type="button" onClick={() => setShowPassword(p => !p)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 text-sm">
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {password && (
            <div className="mt-2">
              <div className="h-1.5 bg-navy-700 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  animate={{ width: strength.width, backgroundColor: strength.color }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                />
              </div>
              <p className="text-xs mt-1" style={{ color: strength.color }}>{strength.label}</p>
            </div>
          )}
        </div>

        <div>
          <label className="block text-[11px] font-medium text-gray-400 tracking-widest mb-2">CONFIRM PASSWORD</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            placeholder="Re-enter your password"
            required
            minLength={6}
            className="w-full px-4 py-[14px] bg-navy-800 border border-white/10 rounded-xl text-foreground placeholder-gray-600 focus:outline-none focus:border-indigo-primary focus:shadow-[0_0_0_3px_rgba(248,250,252,0.15)] transition-all duration-200 text-[15px]"
          />
        </div>

        {error && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="bg-red-500/10 border border-red-500 text-red-400 text-sm px-4 py-2.5 rounded-lg">
            {error}
          </motion.div>
        )}

        <button
          type="submit"
          disabled={loading || !password || !confirmPassword}
          className="w-full py-[14px] bg-indigo-primary hover:bg-indigo-hover disabled:opacity-40 disabled:cursor-not-allowed text-navy-950 rounded-xl font-space font-semibold text-[15px] transition-all duration-200 flex items-center justify-center gap-2"
        >
          {loading ? (
            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            'Create Account →'
          )}
        </button>
      </form>
    </AuthLayout>
  )
}
