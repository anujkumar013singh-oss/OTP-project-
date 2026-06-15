'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface ForgotPasswordModalProps {
  open: boolean
  onClose: () => void
}

export default function ForgotPasswordModal({ open, onClose }: ForgotPasswordModalProps) {
  const [step, setStep] = useState(0)
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState<string[]>(Array(6).fill(''))
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  function resetState() {
    setStep(0)
    setEmail('')
    setOtp(Array(6).fill(''))
    setPassword('')
    setConfirmPassword('')
    setLoading(false)
    setError('')
    setSuccess('')
  }

  function handleClose() {
    resetState()
    onClose()
  }

  async function handleSendOtp() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, type: 'login' }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Failed to send OTP'); return }
      if (data.devOtp) sessionStorage.setItem('dev_otp', data.devOtp)
      setStep(1)
    } catch { setError('Something went wrong') }
    finally { setLoading(false) }
  }

  async function handleVerifyOtp() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: otp.join(''), type: 'login' }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Invalid OTP'); return }
      setStep(2)
    } catch { setError('Something went wrong') }
    finally { setLoading(false) }
  }

  async function handleResetPassword() {
    if (password.length < 6) { setError('Password must be at least 6 characters'); return }
    if (password !== confirmPassword) { setError('Passwords do not match'); return }

    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Failed to reset password'); return }
      setSuccess('Password updated successfully!')
      setTimeout(() => handleClose(), 1500)
    } catch { setError('Something went wrong') }
    finally { setLoading(false) }
  }

  function handleOtpChange(index: number, value: string) {
    if (!/^\d*$/.test(value)) return
    const newOtp = [...otp]
    newOtp[index] = value.slice(-1)
    setOtp(newOtp)
    setError('')
    if (value && index < 5) {
      const next = document.getElementById(`fp-otp-${index + 1}`)
      next?.focus()
    }
  }

  function handleOtpKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prev = document.getElementById(`fp-otp-${index - 1}`)
      prev?.focus()
    }
  }

  const devOtp = typeof window !== 'undefined' ? sessionStorage.getItem('dev_otp') : null

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            onClick={e => e.stopPropagation()}
            className="w-full max-w-md bg-navy-900 border border-white/10 rounded-2xl p-8"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-space text-xl font-bold text-foreground">Reset Password</h2>
              <button onClick={handleClose} className="text-gray-500 hover:text-gray-300 text-lg">✕</button>
            </div>

            {success ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-3">✓</div>
                <p className="text-gray-300 font-space font-semibold">{success}</p>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                {step === 0 && (
                  <motion.div key="step0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                    <p className="text-sm text-gray-400 font-inter">Enter your email and we&apos;ll send you a verification code.</p>
                    <div>
                      <label className="block text-[11px] font-medium text-gray-400 tracking-widest mb-2">EMAIL</label>
                      <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-4 py-3 bg-navy-800 border border-white/10 rounded-xl text-foreground placeholder-gray-600 focus:outline-none focus:border-indigo-primary focus:shadow-[0_0_0_3px_rgba(248,250,252,0.15)] transition-all duration-200 text-[15px]"
                      />
                    </div>
                    {error && <p className="text-sm text-red-400">{error}</p>}
                    <button
                      onClick={handleSendOtp}
                      disabled={loading || !email}
                      className="w-full py-3 bg-indigo-primary hover:bg-indigo-hover disabled:opacity-40 disabled:cursor-not-allowed text-navy-950 rounded-xl font-space font-semibold text-[15px] transition-all duration-200"
                    >
                      {loading ? <span className="w-5 h-5 border-2 border-navy-950/30 border-t-navy-950 rounded-full animate-spin block mx-auto" /> : 'Get OTP →'}
                    </button>
                  </motion.div>
                )}

                {step === 1 && (
                  <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                    <p className="text-sm text-gray-400 font-inter">Enter the 6-digit code sent to <span className="text-gray-200">{email}</span></p>

                    {devOtp && (
                      <div className="bg-white/5 border border-white/10 text-gray-300 text-sm px-3 py-2 rounded-lg text-center">
                        DEV: <strong className="tracking-widest">{devOtp}</strong>
                      </div>
                    )}

                    <div className="flex justify-center gap-2">
                      {otp.map((d, i) => (
                        <input
                          key={i}
                          id={`fp-otp-${i}`}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          value={d}
                          onChange={e => handleOtpChange(i, e.target.value)}
                          onKeyDown={e => handleOtpKeyDown(i, e)}
                          className="w-11 h-12 text-center font-space text-lg font-bold bg-navy-800 border border-white/10 rounded-xl text-foreground focus:outline-none focus:border-indigo-primary transition-colors"
                        />
                      ))}
                    </div>

                    {error && <p className="text-sm text-red-400 text-center">{error}</p>}

                    <button
                      onClick={handleVerifyOtp}
                      disabled={loading || otp.some(d => !d)}
                      className="w-full py-3 bg-indigo-primary hover:bg-indigo-hover disabled:opacity-40 disabled:cursor-not-allowed text-navy-950 rounded-xl font-space font-semibold text-[15px] transition-all duration-200"
                    >
                      {loading ? <span className="w-5 h-5 border-2 border-navy-950/30 border-t-navy-950 rounded-full animate-spin block mx-auto" /> : 'Verify →'}
                    </button>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                    <p className="text-sm text-gray-400 font-inter">Choose a new password for your account.</p>
                    <div>
                      <label className="block text-[11px] font-medium text-gray-400 tracking-widest mb-2">NEW PASSWORD</label>
                      <input
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        placeholder="Min. 6 characters"
                        className="w-full px-4 py-3 bg-navy-800 border border-white/10 rounded-xl text-foreground placeholder-gray-600 focus:outline-none focus:border-indigo-primary focus:shadow-[0_0_0_3px_rgba(248,250,252,0.15)] transition-all duration-200 text-[15px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-gray-400 tracking-widest mb-2">CONFIRM PASSWORD</label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full px-4 py-3 bg-navy-800 border border-white/10 rounded-xl text-foreground placeholder-gray-600 focus:outline-none focus:border-indigo-primary focus:shadow-[0_0_0_3px_rgba(248,250,252,0.15)] transition-all duration-200 text-[15px]"
                      />
                    </div>
                    {error && <p className="text-sm text-red-400">{error}</p>}
                    <button
                      onClick={handleResetPassword}
                      disabled={loading || !password || !confirmPassword}
                      className="w-full py-3 bg-indigo-primary hover:bg-indigo-hover disabled:opacity-40 disabled:cursor-not-allowed text-navy-950 rounded-xl font-space font-semibold text-[15px] transition-all duration-200"
                    >
                      {loading ? <span className="w-5 h-5 border-2 border-navy-950/30 border-t-navy-950 rounded-full animate-spin block mx-auto" /> : 'Reset Password →'}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
