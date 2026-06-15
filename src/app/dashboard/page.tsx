'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion } from 'framer-motion'
import SmoothScroll from '@/components/SmoothScroll'

gsap.registerPlugin(ScrollTrigger)

interface User {
  name: string
  email: string
  isVerified: boolean
}

const sliderImages = [
  'https://picsum.photos/seed/auth1/1920/1080',
  'https://picsum.photos/seed/auth2/1920/1080',
  'https://picsum.photos/seed/auth3/1920/1080',
  'https://picsum.photos/seed/auth4/1920/1080',
  'https://picsum.photos/seed/auth5/1920/1080',
  'https://picsum.photos/seed/auth6/1920/1080',
]

const navItems = [
  { label: 'Overview', icon: '🏠', active: true },
  { label: 'Analytics', icon: '📊', active: false },
  { label: 'Users', icon: '👥', active: false },
  { label: 'Settings', icon: '⚙️', active: false },
]

const activityItems = [
  { dot: 'bg-gray-300', text: 'Account created via OTP signup', time: 'Just now' },
  { dot: 'bg-gray-300', text: 'OTP verified for login', time: 'Just now' },
  { dot: 'bg-gray-300', text: 'Password set and activated', time: 'Just now' },
  { dot: 'bg-gray-400', text: 'Email confirmed', time: 'Just now' },
  { dot: 'bg-gray-400', text: 'Session started from this device', time: 'Just now' },
]

const quickActions = [
  { label: 'Edit Profile', icon: '👤', danger: false },
  { label: 'Change Password', icon: '🔒', danger: false },
  { label: 'View Sessions', icon: '🖥️', danger: false },
  { label: 'Delete Account', icon: '🗑️', danger: true },
]

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const cardsRef = useRef<HTMLDivElement>(null)
  const heroRef = useRef<HTMLDivElement>(null)
  const headlineRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch('/api/auth/me')
        if (!res.ok) { router.push('/login-signup'); return }
        const data = await res.json()
        setUser(data.user)
      } catch { router.push('/login-signup') }
      finally { setLoading(false) }
    }
    fetchUser()
  }, [router])

  useEffect(() => {
    if (!loading && user) {
      gsap.fromTo(cardsRef.current?.children || [], { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.15, ease: 'power3.out', delay: 0.3 })

      if (headlineRef.current) {
        ScrollTrigger.create({
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          onUpdate: (self) => {
            gsap.to(headlineRef.current, { y: -20 * self.progress, duration: 0.1 })
          },
        })
      }
    }
  }, [loading, user])

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    sessionStorage.clear()
    router.push('/login-signup')
  }

  const getGreeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 18) return 'Good afternoon'
    return 'Good evening'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-navy-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) return null

  const firstName = user.name.split(' ')[0]

  return (
    <SmoothScroll>
      <div className="min-h-screen bg-navy-950 flex">
        {/* Sidebar */}
        <aside className="w-[240px] fixed left-0 top-0 h-full bg-navy-900 border-r border-indigo-primary/10 flex flex-col z-30">
          <div className="px-6 py-7">
            <span className="font-space text-xl font-bold text-indigo-primary">◆ Vaultex</span>
          </div>

          <nav className="flex-1 px-3 space-y-1">
            {navItems.map(item => (
              <div
                key={item.label}
                className={`flex items-center gap-3 h-12 px-4 rounded-xl cursor-pointer transition-all duration-200 ${
                  item.active
                    ? 'bg-indigo-primary/15 text-indigo-muted border-l-[3px] border-indigo-primary'
                    : 'text-gray-500 hover:bg-white/[0.04] hover:text-gray-300'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span className="text-sm font-inter">{item.label}</span>
              </div>
            ))}
          </nav>

          <div className="px-4 py-4 border-t border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-primary flex items-center justify-center text-navy-950 text-sm font-semibold">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-space text-sm font-semibold text-gray-300 truncate">{user.name}</p>
                <p className="font-inter text-xs text-gray-500 truncate">{user.email}</p>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                  <span className="text-[11px] text-gray-300 font-medium">Verified</span>
                </div>
              </div>
            </div>
          </div>

          <div className="px-4 pb-4">
            <button
              onClick={handleLogout}
              className="w-full h-10 border border-red-500/20 text-red-400 rounded-xl text-sm font-inter hover:border-red-500/50 hover:bg-red-500/10 transition-all duration-200"
            >
              Logout
            </button>
          </div>
        </aside>

        {/* Main */}
        <div className="ml-[240px] flex-1">
          {/* Top Bar */}
          <header className="h-[72px] bg-navy-900/80 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-8 sticky top-0 z-20">
            <h1 className="font-space text-2xl font-bold text-foreground">{getGreeting()}, {firstName}.</h1>
            <div className="flex items-center gap-4">
              <div className="w-64 h-10 bg-navy-800 border border-white/5 rounded-xl flex items-center px-4 text-sm text-gray-500">
                🔍 Search...
              </div>
              <span className="text-lg text-gray-400 cursor-pointer">🔔</span>
              <div className="w-10 h-10 rounded-full bg-indigo-primary flex items-center justify-center text-navy-950 text-sm font-semibold cursor-pointer">
                {user.name.charAt(0).toUpperCase()}
              </div>
            </div>
          </header>

          <div className="p-8 space-y-8">
            {/* Hero */}
            <div ref={heroRef} className="relative w-full h-[280px] rounded-2xl overflow-hidden">
              <img src={sliderImages[0]} alt="" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-navy-950/65" />
              <div className="relative z-10 p-10 flex flex-col justify-center h-full">
                <span className="text-[10px] tracking-widest text-indigo-primary uppercase font-medium">OVERVIEW</span>
                <h2 ref={headlineRef} className="font-space text-[34px] font-bold text-foreground mt-2">Your account is active and secure.</h2>
                <p className="text-sm text-gray-400 mt-1 font-inter">OTP verified · Email confirmed · Session active</p>
              </div>
            </div>

            {/* Stat Cards */}
            <div ref={cardsRef} className="grid grid-cols-3 gap-6">
              <div className="bg-navy-800 border border-indigo-primary/10 rounded-2xl p-6">
                <span className="text-2xl text-indigo-primary">🛡️</span>
                <p className="text-[10px] tracking-widest text-gray-500 mt-4 mb-1">AUTH METHOD</p>
                <p className="font-space text-xl font-bold text-foreground">OTP + Password</p>
                <p className="text-xs text-gray-300 mt-1">2-factor enabled</p>
              </div>
              <div className="bg-navy-800 border border-indigo-primary/10 rounded-2xl p-6">
                <span className="text-2xl text-gray-300">📈</span>
                <p className="text-[10px] tracking-widest text-gray-500 mt-4 mb-1">ACTIVE SESSIONS</p>
                <p className="font-space text-xl font-bold text-foreground">1</p>
                <p className="text-xs text-gray-400 mt-1">Current device · just now</p>
              </div>
              <div className="bg-navy-800 border border-indigo-primary/10 rounded-2xl p-6">
                <span className="text-2xl text-gray-300">✅</span>
                <p className="text-[10px] tracking-widest text-gray-500 mt-4 mb-1">ACCOUNT STATUS</p>
                <p className="font-space text-xl font-bold text-gray-200">Verified</p>
                <p className="text-xs text-gray-400 mt-1">Email confirmed</p>
              </div>
            </div>

            {/* Bottom Row */}
            <div className="grid grid-cols-[3fr_2fr] gap-6">
              {/* Activity Feed */}
              <div className="bg-navy-800 border border-indigo-primary/10 rounded-2xl p-6">
                <h3 className="font-space text-base font-semibold text-foreground mb-4">Recent Activity</h3>
                <div className="space-y-0">
                  {activityItems.map((item, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.08 }}
                      className="flex items-center gap-3 py-3 border-b border-white/[0.04] last:border-0"
                    >
                      <span className={`w-2 h-2 rounded-full shrink-0 ${item.dot}`} />
                      <p className="flex-1 text-sm text-gray-300 font-inter">{item.text}</p>
                      <span className="text-[11px] text-gray-500 shrink-0">{item.time}</span>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-navy-800 border border-indigo-primary/10 rounded-2xl p-6">
                <h3 className="font-space text-base font-semibold text-foreground mb-4">Quick Actions</h3>
                <div className="space-y-2.5">
                  {quickActions.map((action, i) => (
                    <motion.button
                      key={i}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-inter transition-all duration-200 ${
                        action.danger
                          ? 'border border-red-500/30 text-red-400 hover:bg-red-500/10'
                          : 'border border-white/5 text-gray-300 hover:bg-white/[0.04]'
                      }`}
                    >
                      <span className="text-lg">{action.icon}</span>
                      {action.label}
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SmoothScroll>
  )
}
