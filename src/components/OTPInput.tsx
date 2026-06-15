'use client'

import { useState, useRef, useEffect, KeyboardEvent, ClipboardEvent, forwardRef, useImperativeHandle } from 'react'
import gsap from 'gsap'

interface OTPInputProps {
  onComplete: (otp: string) => void
  onReset: () => void
  status: 'idle' | 'correct' | 'wrong'
}

export interface OTPInputHandle {
  getOtp: () => string
}

const OTPInput = forwardRef<OTPInputHandle, OTPInputProps>(({ onComplete, onReset, status }, ref) => {
  const [otp, setOtp] = useState<string[]>(Array(6).fill(''))
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])
  const rowRef = useRef<HTMLDivElement>(null)

  useImperativeHandle(ref, () => ({
    getOtp: () => otp.join(''),
  }))

  useEffect(() => {
    if (status === 'wrong') {
      gsap.to(rowRef.current, {
        keyframes: [
          { x: -8, duration: 0.05 },
          { x: 8, duration: 0.05 },
          { x: -6, duration: 0.05 },
          { x: 6, duration: 0.05 },
          { x: -4, duration: 0.05 },
          { x: 4, duration: 0.05 },
          { x: 0, duration: 0.05 },
        ],
        ease: 'power2.inOut',
      })
      setTimeout(() => {
        setOtp(Array(6).fill(''))
        inputRefs.current[0]?.focus()
        onReset()
      }, 600)
    }
  }, [status, onReset])

  useEffect(() => {
    if (status === 'correct' && rowRef.current) {
      const boxes = rowRef.current.querySelectorAll('.otp-box')
      gsap.fromTo(boxes, { borderColor: '#F8FAFC' }, { borderColor: '#F8FAFC', backgroundColor: '#1E2740', color: '#F8FAFC', duration: 0.3, stagger: 0.06, ease: 'power2.out' })
    }
  }, [status])

  function handleChange(index: number, value: string) {
    if (!/^\d*$/.test(value)) return

    const newOtp = [...otp]
    newOtp[index] = value.slice(-1)
    setOtp(newOtp)

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }

    if (newOtp.every(d => d !== '')) {
      onComplete(newOtp.join(''))
    }
  }

  function handleKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  function handlePaste(e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    const newOtp = pasted.split('').concat(Array(6 - pasted.length).fill(''))
    setOtp(newOtp)
    const nextIndex = Math.min(pasted.length, 5)
    inputRefs.current[nextIndex]?.focus()
    if (newOtp.every(d => d !== '')) {
      onComplete(newOtp.join(''))
    }
  }

  function handleFocus(index: number) {
    gsap.to(inputRefs.current[index], { scale: 1.06, duration: 0.15, ease: 'power2.out' })
  }

  function handleBlur(index: number) {
    gsap.to(inputRefs.current[index], { scale: 1, duration: 0.15, ease: 'power2.out' })
  }

  return (
    <div ref={rowRef} className="flex justify-center gap-[10px]">
      {otp.map((digit, index) => (
        <input
          key={index}
          ref={el => { inputRefs.current[index] = el }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit}
          onChange={e => handleChange(index, e.target.value)}
          onKeyDown={e => handleKeyDown(index, e)}
          onPaste={index === 0 ? handlePaste : undefined}
          onFocus={() => handleFocus(index)}
          onBlur={() => handleBlur(index)}
          className={`otp-box w-[52px] h-[60px] text-center font-space text-2xl font-bold bg-navy-800 border-[1.5px] rounded-xl text-foreground focus:outline-none focus:border-indigo-primary transition-colors duration-200 ${
            status === 'wrong' ? 'border-red-500' : status === 'idle' ? 'border-indigo-primary/20' : 'border-gray-400 bg-navy-700 text-gray-200'
          }`}
        />
      ))}
    </div>
  )
})

OTPInput.displayName = 'OTPInput'

export default OTPInput
