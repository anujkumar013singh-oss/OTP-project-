'use client'

import ImageSlider, { SlideImage } from './ImageSlider'

interface AuthLayoutProps {
  children: React.ReactNode
  images?: SlideImage[]
}

export default function AuthLayout({ children, images }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen">
      <div className="hidden md:block w-1/2 h-screen sticky top-0">
        <ImageSlider images={images} />
      </div>
      <div className="w-full md:w-1/2 min-h-screen bg-navy-950 flex items-center justify-center px-6 py-8">
        <div className="w-full max-w-md">
          {children}
        </div>
      </div>
    </div>
  )
}
