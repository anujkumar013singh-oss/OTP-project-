'use client'

import { Suspense, useState, useEffect, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import gsap from 'gsap'
import AuthLayout from '@/components/AuthLayout'
import OTPInput, { OTPInputHandle } from '@/components/OTPInput'

function VerifyOtpForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const type = searchParams.get('type') || 'signup'
  const email = typeof window !== 'undefined' ? sessionStorage.getItem('otp_email') : null
  const devOtp = typeof window !== 'undefined' ? sessionStorage.getItem('dev_otp') : null

  const otpRef = useRef<OTPInputHandle>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [cooldown, setCooldown] = useState(30)
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle')
  const [resentMsg, setResentMsg] = useState('')
  const [allFilled, setAllFilled] = useState(false)

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(c => c - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [cooldown])

  useEffect(() => {
    if (!email) router.push('/login-signup')
  }, [email, router])

  useEffect(() => {
    const h = document.querySelector('.otp-heading')
    if (h) {
      const chars = h.querySelectorAll('.char')
      gsap.fromTo(chars, { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.03, duration: 0.5, ease: 'power2.out' })
    }
  }, [])

  async function handleVerify(otp: string) {
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, type }),
      })

      const data = await res.json()

      if (!res.ok) {
        setStatus('wrong')
        setError(data.error || 'Invalid OTP')
        return
      }

      setStatus('correct')

      setTimeout(() => {
        if (type === 'signup') {
          router.push('/set-password')
        } else {
          handleLoginComplete()
        }
      }, 900)
    } catch {
      setError('Something went wrong.')
      setStatus('wrong')
    } finally {
      setLoading(false)
    }
  }

  async function handleLoginComplete() {
    try {
      const res = await fetch('/api/auth/login/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      if (res.ok) {
        sessionStorage.removeItem('otp_email')
        sessionStorage.removeItem('dev_otp')
        router.push('/dashboard')
      } else {
        setError('Failed to complete login')
      }
    } catch {
      setError('Something went wrong.')
    }
  }

  async function handleResend() {
    setCooldown(30)
    setError('')
    setResentMsg('')
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, type }),
      })
      const data = await res.json()
      if (res.ok) {
        if (data.devOtp) sessionStorage.setItem('dev_otp', data.devOtp)
        setResentMsg('Code resent ✓')
        setTimeout(() => setResentMsg(''), 2000)
      } else {
        setError(data.error || 'Failed to resend')
        setCooldown(0)
      }
    } catch {
      setError('Failed to resend')
      setCooldown(0)
    }
  }

  function handleButtonVerify() {
    if (otpRef.current) {
      handleVerify(otpRef.current.getOtp())
    }
  }

  const headingText = type === 'signup' ? 'Verify your email.' : "Confirm it's you."

  return (
    <AuthLayout>
      <button onClick={() => router.push('/login-signup')} className="text-sm text-indigo-muted hover:underline mb-6 inline-block">
        ← Back
      </button>

      <h1 className="otp-heading font-space text-4xl font-bold text-foreground tracking-tight mb-1">
        {headingText.split('').map((ch, i) => (
          <span key={i} className="char inline-block">{ch === ' ' ? '\u00A0' : ch}</span>
        ))}
      </h1>
      <p className="text-sm text-gray-500 mb-8 font-inter">
        Enter the 6-digit code sent to{' '}
        <span className="text-indigo-muted">{email}</span>
      </p>

      {devOtp && (
        <div className="bg-amber-500/10 border border-amber-500 text-amber-400 text-sm px-4 py-2.5 rounded-lg text-center mb-6">
          DEV MODE: OTP is <strong className="text-base tracking-widest">{devOtp}</strong>
        </div>
      )}

      <OTPInput
        ref={otpRef}
        onComplete={(otp) => { setAllFilled(true); handleVerify(otp) }}
        onReset={() => { setStatus('idle'); setAllFilled(false) }}
        status={status}
      />

      {error && (
        <div className="bg-red-500/10 border border-red-500 text-red-400 text-sm px-4 py-2.5 rounded-lg text-center mt-5">
          {error}
        </div>
      )}

      <button
        onClick={handleButtonVerify}
        disabled={loading || !allFilled}
        className="w-full py-[14px] mt-6 bg-indigo-primary hover:bg-indigo-hover disabled:opacity-40 disabled:cursor-not-allowed text-navy-950 rounded-xl font-space font-semibold text-[15px] transition-all duration-200 flex items-center justify-center gap-2"
      >
        {loading ? (
          <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          'Verify Code →'
        )}
      </button>

      <div className="text-center mt-5">
        {resentMsg ? (
          <span className="text-sm text-gray-300">{resentMsg}</span>
        ) : (
          <button
            onClick={handleResend}
            disabled={cooldown > 0}
            className="text-sm text-indigo-muted hover:underline disabled:text-gray-600 disabled:no-underline disabled:cursor-not-allowed"
          >
            {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
          </button>
        )}
      </div>
    </AuthLayout>
  )
}

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-navy-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-primary border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <VerifyOtpForm />
    </Suspense>
  )
}
