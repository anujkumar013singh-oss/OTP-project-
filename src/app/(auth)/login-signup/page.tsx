'use client'

import { useState, FormEvent, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import gsap from 'gsap'
import AuthLayout from '@/components/AuthLayout'
import type { SlideImage } from '@/components/ImageSlider'
import ForgotPasswordModal from '@/components/ForgotPasswordModal'

const signupImages: SlideImage[] = [
  { url: 'https://www.networkworld.com/wp-content/uploads/2026/04/3609889-0-55696900-1777039903-AI-networking-2-1.jpg?quality=50&strip=all', quote: 'Innovation connects the future.' },
  { url: 'https://aimst.edu.my/wp-content/uploads/2023/04/artificial-intelligence-new-technology-science-futuristic-abstract-human-brain-ai-technology-cpu-central-processor-unit-chipset-big-data-machine-learning-cyber-mind-domination-generative-ai.jpg', quote: 'Intelligence powers every breakthrough.' },
  { url: 'https://cdn.mos.cms.futurecdn.net/VFLt5vHV7aCoLrLGjP9Qwm-1920-80.jpg', quote: 'Technology shapes what comes next.' },
  { url: 'https://www.creative-tim.com/blog/content/images/2022/01/which-development-job-is-right-for-you.jpg', quote: 'Build the world you imagine.' },
  { url: 'https://blog.zegocloud.com/wp-content/uploads/2024/03/types-of-web-development-services.jpg', quote: 'Every line of code tells a story.' },
]

const loginImages: SlideImage[] = [
  { url: 'https://miro.medium.com/1*rGiHBnlqf6-koapA2DzUoA.jpeg', quote: 'Welcome back to the journey.' },
  { url: 'https://argonteq.com/wp-content/uploads/2023/09/web-development.jpg', quote: 'Continuity is the key to mastery.' },
  { url: 'https://miro.medium.com/0*7VyEZgzwUhQMeBqb', quote: 'Every session opens new doors.' },
  { url: 'https://miro.medium.com/v2/resize:fit:1400/1*KnV1cBSw-kWyh7Y6XEEzrA.jpeg', quote: 'Your progress awaits.' },
]

function splitHeading(text: string) {
  return text.split('').map((char, i) => (
    <span key={i} className="char inline-block">{char === ' ' ? '\u00A0' : char}</span>
  ))
}

export default function LoginSignupPage() {
  const router = useRouter()
  const [tab, setTab] = useState<'login' | 'signup'>('login')
  const [forgotOpen, setForgotOpen] = useState(false)

  const rightPanelRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const inputsRef = useRef<HTMLFormElement>(null)

  // Login state
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [showLoginPassword, setShowLoginPassword] = useState(false)

  // Signup state
  const [signupName, setSignupName] = useState('')
  const [signupEmail, setSignupEmail] = useState('')
  const [signupLoading, setSignupLoading] = useState(false)
  const [signupError, setSignupError] = useState('')

  useEffect(() => {
    const tl = gsap.timeline()
    tl.fromTo(rightPanelRef.current, { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8, ease: 'power3.out' })
    if (headingRef.current) {
      const chars = headingRef.current.querySelectorAll('.char')
      tl.fromTo(chars, { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.03, duration: 0.5, ease: 'power2.out' }, '-=0.3')
    }
    if (inputsRef.current) {
      const inputs = inputsRef.current.querySelectorAll('.auth-input')
      tl.fromTo(inputs, { y: 20, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, duration: 0.4, ease: 'power2.out' }, '-=0.2')
    }
  }, [])

  async function handleLogin(e: FormEvent) {
    e.preventDefault()
    setLoginError('')
    setLoginLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      })
      const data = await res.json()
      if (!res.ok) {
        setLoginError(data.error || 'Invalid credentials')
        return
      }
      sessionStorage.setItem('otp_email', loginEmail)
      if (data.devOtp) sessionStorage.setItem('dev_otp', data.devOtp)
      router.push('/verify-otp?type=login')
    } catch {
      setLoginError('Something went wrong.')
    } finally {
      setLoginLoading(false)
    }
  }

  async function handleSignup(e: FormEvent) {
    e.preventDefault()
    setSignupError('')
    setSignupLoading(true)
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: signupEmail, type: 'signup' }),
      })
      const data = await res.json()
      if (!res.ok) {
        setSignupError(data.error || 'Failed to send OTP')
        return
      }
      sessionStorage.setItem('otp_email', signupEmail)
      sessionStorage.setItem('otp_name', signupName)
      if (data.devOtp) sessionStorage.setItem('dev_otp', data.devOtp)
      router.push('/verify-otp?type=signup')
    } catch {
      setSignupError('Something went wrong.')
    } finally {
      setSignupLoading(false)
    }
  }

  return (
    <AuthLayout images={tab === 'signup' ? signupImages : loginImages}>
      <div ref={rightPanelRef}>
        {/* Toggle */}
        <div className="flex items-center bg-navy-800 rounded-full p-1 w-fit mx-auto mb-10">
          <button
            onClick={() => setTab('login')}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
              tab === 'login' ? 'bg-indigo-primary text-navy-950' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            Login
          </button>
          <button
            onClick={() => setTab('signup')}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
              tab === 'signup' ? 'bg-indigo-primary text-navy-950' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            Sign Up
          </button>
        </div>

        <AnimatePresence mode="wait">
          {tab === 'login' ? (
            <motion.div
              key="login"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.35 }}
            >
              <h1 ref={headingRef} className="font-space text-4xl font-bold text-foreground tracking-tight mb-1">
                {splitHeading('Welcome back.')}
              </h1>
              <p className="text-sm text-gray-500 mb-8 font-inter">Sign in to your account</p>

              <form onSubmit={handleLogin} className="space-y-5" ref={inputsRef}>
                <div>
                  <label className="block text-[11px] font-medium text-gray-400 tracking-widest mb-2">
                    EMAIL ADDRESS
                  </label>
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="auth-input w-full px-4 py-[14px] bg-navy-800 border border-white/10 rounded-xl text-foreground placeholder-gray-600 focus:outline-none focus:border-indigo-primary focus:shadow-[0_0_0_3px_rgba(248,250,252,0.15)] transition-all duration-200 text-[15px]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-gray-400 tracking-widest mb-2">
                    PASSWORD
                  </label>
                  <div className="relative">
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={e => setLoginPassword(e.target.value)}
                      placeholder="Your password"
                      required
                      className="auth-input w-full px-4 py-[14px] bg-navy-800 border border-white/10 rounded-xl text-foreground placeholder-gray-600 focus:outline-none focus:border-indigo-primary focus:shadow-[0_0_0_3px_rgba(248,250,252,0.15)] transition-all duration-200 text-[15px] pr-12"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(p => !p)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 text-sm"
                    >
                      {showLoginPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  <div className="flex justify-end mt-1">
                    <span className="text-xs text-indigo-muted cursor-pointer" onClick={() => setForgotOpen(true)}>Forgot password?</span>
                  </div>
                </div>

                {loginError && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-red-500/10 border border-red-500 text-red-400 text-sm px-4 py-2.5 rounded-lg"
                  >
                    {loginError}
                  </motion.div>
                )}

                <button
                  type="submit"
                  disabled={loginLoading || !loginEmail || !loginPassword}
                  className="auth-input w-full py-[14px] bg-indigo-primary hover:bg-indigo-hover disabled:opacity-40 disabled:cursor-not-allowed text-navy-950 rounded-xl font-space font-semibold text-[15px] transition-all duration-200 flex items-center justify-center gap-2"
                >
                  {loginLoading ? (
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    'Continue →'
                  )}
                </button>

                <p className="text-center text-sm text-gray-500">
                  Don&apos;t have an account?{' '}
                  <button type="button" onClick={() => setTab('signup')} className="text-indigo-muted hover:underline">
                    Sign up
                  </button>
                </p>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="signup"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.35 }}
            >
              <h1 ref={headingRef} className="font-space text-4xl font-bold text-foreground tracking-tight mb-1">
                {splitHeading('Create account.')}
              </h1>
              <p className="text-sm text-gray-500 mb-8 font-inter">Join us — it takes 30 seconds</p>

              <form onSubmit={handleSignup} className="space-y-5" ref={inputsRef}>
                <div>
                  <label className="block text-[11px] font-medium text-gray-400 tracking-widest mb-2">
                    FULL NAME
                  </label>
                  <input
                    type="text"
                    value={signupName}
                    onChange={e => setSignupName(e.target.value)}
                    placeholder="John Doe"
                    required
                    className="auth-input w-full px-4 py-[14px] bg-navy-800 border border-white/10 rounded-xl text-foreground placeholder-gray-600 focus:outline-none focus:border-indigo-primary focus:shadow-[0_0_0_3px_rgba(248,250,252,0.15)] transition-all duration-200 text-[15px]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-gray-400 tracking-widest mb-2">
                    EMAIL ADDRESS
                  </label>
                  <input
                    type="email"
                    value={signupEmail}
                    onChange={e => setSignupEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="auth-input w-full px-4 py-[14px] bg-navy-800 border border-white/10 rounded-xl text-foreground placeholder-gray-600 focus:outline-none focus:border-indigo-primary focus:shadow-[0_0_0_3px_rgba(248,250,252,0.15)] transition-all duration-200 text-[15px]"
                  />
                </div>

                {signupError && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-red-500/10 border border-red-500 text-red-400 text-sm px-4 py-2.5 rounded-lg"
                  >
                    {signupError}
                  </motion.div>
                )}

                <button
                  type="submit"
                  disabled={signupLoading || !signupName || !signupEmail}
                  className="auth-input w-full py-[14px] bg-indigo-primary hover:bg-indigo-hover disabled:opacity-40 disabled:cursor-not-allowed text-navy-950 rounded-xl font-space font-semibold text-[15px] transition-all duration-200 flex items-center justify-center gap-2"
                >
                  {signupLoading ? (
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    'Send OTP →'
                  )}
                </button>

                <p className="text-center text-sm text-gray-500">
                  Already have an account?{' '}
                  <button type="button" onClick={() => setTab('login')} className="text-indigo-muted hover:underline">
                    Log in
                  </button>
                </p>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <ForgotPasswordModal open={forgotOpen} onClose={() => setForgotOpen(false)} />
    </AuthLayout>
  )
}
