'use client'

import { useEffect, useRef, useCallback } from 'react'
import gsap from 'gsap'

export interface SlideImage {
  url: string
  quote: string
}

const signupDefault: SlideImage[] = [
  { url: 'https://picsum.photos/seed/auth1/1920/1080', quote: 'Security is not a product, but a process.' },
  { url: 'https://picsum.photos/seed/auth2/1920/1080', quote: 'Trust is the bedrock of every system.' },
]

interface ImageSliderProps {
  images?: SlideImage[]
}

export default function ImageSlider({ images }: ImageSliderProps) {
  const resolvedImages = images || signupDefault
  const containerRef = useRef<HTMLDivElement>(null)
  const currentIndex = useRef(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const goToSlide = useCallback((index: number) => {
    if (!containerRef.current) return
    const imgs = containerRef.current.querySelectorAll<HTMLImageElement>('.slider-img')
    const quotes = containerRef.current.querySelectorAll<HTMLDivElement>('.slider-quote')

    const prevIndex = currentIndex.current
    if (prevIndex === index) return
    currentIndex.current = index

    const tl = gsap.timeline()
    tl.to(imgs[prevIndex], { opacity: 0, duration: 1, ease: 'power2.inOut' }, 0)
    tl.to(imgs[index], { opacity: 1, duration: 1, ease: 'power2.inOut' }, 0)
    tl.to(quotes[prevIndex], { y: -10, opacity: 0, duration: 0.4, ease: 'power2.out' }, 0)
    tl.fromTo(quotes[index], { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'power2.out' }, 0.3)
  }, [])

  useEffect(() => {
    currentIndex.current = 0
    const imgs = containerRef.current?.querySelectorAll<HTMLImageElement>('.slider-img')
    const quotes = containerRef.current?.querySelectorAll<HTMLDivElement>('.slider-quote')
    if (imgs && quotes) {
      gsap.set(imgs, { opacity: 0 })
      gsap.set(quotes, { opacity: 0, y: 10 })
      gsap.set(imgs[0], { opacity: 1 })
      gsap.set(quotes[0], { opacity: 1, y: 0 })
    }
  }, [resolvedImages])

  useEffect(() => {
    if (resolvedImages.length <= 1) return
    intervalRef.current = setInterval(() => {
      const next = (currentIndex.current + 1) % resolvedImages.length
      goToSlide(next)
    }, 4000)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [resolvedImages.length, goToSlide])

  return (
    <div ref={containerRef} className="relative w-full h-full overflow-hidden">
      {resolvedImages.map((img, i) => (
        <img
          key={i}
          src={img.url}
          alt=""
          className={`slider-img absolute inset-0 w-full h-full object-cover ${i === 0 ? 'opacity-100' : 'opacity-0'}`}
          style={{ zIndex: i === 0 ? 1 : 0 }}
        />
      ))}
      <div
        className="absolute inset-0 z-10"
        style={{
          background: 'linear-gradient(90deg, rgba(0,0,0,0) 40%, rgba(10,15,30,1) 100%)',
        }}
      />
      {resolvedImages.map((img, i) => (
        <div
          key={i}
          className={`slider-quote absolute bottom-10 left-10 z-20 max-w-xs ${i === 0 ? 'opacity-100' : 'opacity-0'}`}
          style={{ transform: i === 0 ? 'translateY(0)' : 'translateY(10px)' }}
        >
          <p className="text-white/80 text-lg italic leading-relaxed font-space">&ldquo;{img.quote}&rdquo;</p>
        </div>
      ))}
    </div>
  )
}
