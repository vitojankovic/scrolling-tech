// src/Layout.tsx
import { motion } from "framer-motion"
import React, { useEffect, useState } from "react"

export default function Layout({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState(0)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const total = 400
    let loaded = 0

    const handleLoad = () => {
      loaded++
      setProgress(Math.round((loaded / total) * 100))
      if (loaded === total) setIsLoaded(true)
    }

    for (let i = 1; i <= total; i++) {
      const img = new Image()
      img.src = `/images/${i}.webp`
      img.onload = handleLoad
      img.onerror = handleLoad
    }
  }, [])

  if (!isLoaded) {
    return (
      <div className="bg-primary text-primary min-h-screen flex items-center justify-center relative overflow-hidden">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute top-12 left-12 text-2xl tracking-[0.3em] uppercase text-secondary/60"
      >
        loading
      </motion.div>
    
      {/* Fragrance Bottle Blueprint SVG */}
      <div className="relative">
        {/* Blueprint Grid Background */}
        <motion.svg
          width="400"
          height="600"
          viewBox="0 0 400 600"
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.1 }}
          transition={{ duration: 0.8 }}
        >
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-secondary" />
            </pattern>
          </defs>
          <rect width="400" height="600" fill="url(#grid)" />
        </motion.svg>
    
        {/* Main Bottle SVG */}
        <svg width="400" height="600" viewBox="0 0 400 600" className="relative z-10">
          {/* Bottle Cap */}
          <motion.g
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          >
            <rect x="160" y="80" width="80" height="40" fill="none" stroke="currentColor" strokeWidth="2" className="text-secondary" />
            <line x1="160" y1="80" x2="240" y2="120" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2,2" className="text-secondary/40" />
            <line x1="160" y1="120" x2="240" y2="80" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2,2" className="text-secondary/40" />
          </motion.g>
    
          {/* Neck */}
          <motion.g
            initial={{ scaleY: 0, opacity: 0 }}
            animate={{ scaleY: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
            style={{ transformOrigin: "200px 120px" }}
          >
            <rect x="170" y="120" width="60" height="80" fill="none" stroke="currentColor" strokeWidth="2" className="text-secondary" />
          </motion.g>
    
          {/* Main Bottle Body */}
          <motion.g
            initial={{ scaleY: 0, opacity: 0 }}
            animate={{ scaleY: 1, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
            style={{ transformOrigin: "200px 200px" }}
          >
            <path
              d="M 140 200 L 120 450 Q 120 480 140 490 L 260 490 Q 280 480 280 450 L 260 200 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-secondary"
            />
          </motion.g>
    
          {/* Liquid Inside - Fills Up */}
          <motion.path
            d="M 142 450 Q 122 475 142 487 L 258 487 Q 278 475 258 450 L 242 250 L 158 250 Z"
            fill="currentColor"
            className="text-secondary/10"
            initial={{ scaleY: 0, opacity: 0 }}
            animate={{ scaleY: 1, opacity: 1 }}
            transition={{ duration: 1.2, delay: 0.8, ease: "easeInOut" }}
            style={{ transformOrigin: "200px 487px" }}
          />
    
          {/* Blueprint Dimension Lines */}
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 1.2 }}
          >
            {/* Height dimension */}
            <line x1="290" y1="120" x2="290" y2="490" stroke="currentColor" strokeWidth="0.5" className="text-secondary/60" />
            <line x1="285" y1="120" x2="295" y2="120" stroke="currentColor" strokeWidth="0.5" className="text-secondary/60" />
            <line x1="285" y1="490" x2="295" y2="490" stroke="currentColor" strokeWidth="0.5" className="text-secondary/60" />
            <text x="305" y="310" fill="currentColor" className="text-secondary/60" fontSize="12">370mm</text>
    
            {/* Width dimension */}
            <line x1="120" y1="510" x2="280" y2="510" stroke="currentColor" strokeWidth="0.5" className="text-secondary/60" />
            <line x1="120" y1="505" x2="120" y2="515" stroke="currentColor" strokeWidth="0.5" className="text-secondary/60" />
            <line x1="280" y1="505" x2="280" y2="515" stroke="currentColor" strokeWidth="0.5" className="text-secondary/60" />
            <text x="185" y="530" fill="currentColor" className="text-secondary/60" fontSize="12">160mm</text>
          </motion.g>
    
          {/* Spray Mist Effect */}
          <motion.g
            initial={{ opacity: 0, y: 0 }}
            animate={{ opacity: [0, 0.6, 0], y: -30 }}
            transition={{ duration: 1.5, delay: 1.4, ease: "easeOut" }}
          >
            <circle cx="200" cy="70" r="3" fill="currentColor" className="text-secondary/40" />
            <circle cx="190" cy="60" r="2" fill="currentColor" className="text-secondary/30" />
            <circle cx="210" cy="65" r="2" fill="currentColor" className="text-secondary/30" />
            <circle cx="195" cy="50" r="1.5" fill="currentColor" className="text-secondary/20" />
            <circle cx="205" cy="55" r="1.5" fill="currentColor" className="text-secondary/20" />
          </motion.g>
    
          {/* Corner Registration Marks */}
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 1.6 }}
          >
            <line x1="20" y1="30" x2="40" y2="30" stroke="currentColor" strokeWidth="1" className="text-secondary/60" />
            <line x1="30" y1="20" x2="30" y2="40" stroke="currentColor" strokeWidth="1" className="text-secondary/60" />
            
            <line x1="360" y1="30" x2="380" y2="30" stroke="currentColor" strokeWidth="1" className="text-secondary/60" />
            <line x1="370" y1="20" x2="370" y2="40" stroke="currentColor" strokeWidth="1" className="text-secondary/60" />
            
            <line x1="20" y1="570" x2="40" y2="570" stroke="currentColor" strokeWidth="1" className="text-secondary/60" />
            <line x1="30" y1="560" x2="30" y2="580" stroke="currentColor" strokeWidth="1" className="text-secondary/60" />
            
            <line x1="360" y1="570" x2="380" y2="570" stroke="currentColor" strokeWidth="1" className="text-secondary/60" />
            <line x1="370" y1="560" x2="370" y2="580" stroke="currentColor" strokeWidth="1" className="text-secondary/60" />
          </motion.g>
    
          {/* Blueprint Label */}
          <motion.text
            x="200"
            y="550"
            textAnchor="middle"
            fill="currentColor"
            className="text-secondary/50"
            fontSize="10"
            letterSpacing="2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 1.8 }}
          >
            ESSENCE — 2025 LIMITED EDITION
          </motion.text>
        </svg>
      </div>
    
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="fixed bottom-12 right-12 font-bold leading-none text-secondary text-[clamp(8rem,20vw,15rem)]"
      >
        {progress}%
      </motion.div>
    </div>
    )
  }

  return <>{children}</>
}
