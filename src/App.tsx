"use client"

import type React from "react"

import {
  useMotionValueEvent,
  useScroll,
  useTransform,
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
} from "framer-motion"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Lenis from "lenis"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import "./App.css"

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger)
}

function App() {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const lenisRef = useRef<Lenis | null>(null)
  const [email, setEmail] = useState("")
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null)
  const [mobileStatIndex, setMobileStatIndex] = useState(0)
  const [mobileTextIndex, setMobileTextIndex] = useState(0)
  const [isImageLoaded, setIsImageLoaded] = useState(false)
  const [isHoveringCanvas, setIsHoveringCanvas] = useState(false)

  // Custom cursor
  const cursorX = useMotionValue(-100)
  const cursorY = useMotionValue(-100)
  const springConfig = { damping: 18, stiffness: 150, mass: 0.8 }
  const cursorXSpring = useSpring(cursorX, springConfig)
  const cursorYSpring = useSpring(cursorY, springConfig)  

  useEffect(() => {
    const moveCursor = (e: MouseEvent) => {
      cursorX.set(e.clientX)
      cursorY.set(e.clientY)
    }
    window.addEventListener("mousemove", moveCursor)
    return () => window.removeEventListener("mousemove", moveCursor)
  }, [cursorX, cursorY])

  useEffect(() => {
    const lenis = new Lenis({
      duration: 0.6, // Shorter duration → quicker response to sudden stops
      easing: (t) => 1 - Math.pow(1 - t, 3), // cubic easeOut (snappier but still smooth)
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 0.8, // slightly lower to reduce overshoot
      touchMultiplier: 2,
      infinite: false,
    })

    lenisRef.current = lenis

    lenis.on("scroll", ScrollTrigger.update)

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000)
    })

    gsap.ticker.lagSmoothing(0)

    

    return () => {
      lenis.destroy()
      gsap.ticker.remove((time) => {
        lenis.raf(time * 1000)
      })
    }
  }, [])

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  })

  const images = useMemo(() => {
    const loadedImages: HTMLImageElement[] = []
    for (let i = 1; i <= 560; i++) {
      const img = new Image()
      img.src = `/images/${i}.webp`
      loadedImages.push(img)
    }
    return loadedImages
  }, [])

  const render = useCallback(
    (index: number) => {
      const img = images[index - 1]
      const canvas = canvasRef.current
      if (!canvas || !img) return
      const ctx = canvas.getContext("2d")
      if (!ctx) return
  
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height)
  
      // Calculate scale to fit canvas while maintaining aspect ratio
      const scale = Math.min(canvas.width / img.width, canvas.height / img.height)
      const imgWidth = img.width * scale
      const imgHeight = img.height * scale
  
      // Calculate top-left coordinates to center image
      const x = (canvas.width - imgWidth) / 2
      const y = (canvas.height - imgHeight) / 2
  
      // Draw the image centered
      ctx.drawImage(img, x, y, imgWidth, imgHeight)
  
      // Mark image as loaded once
      if (!isImageLoaded) setIsImageLoaded(true)
    },
    [images, isImageLoaded]
  )
  

  const currentIndex = useTransform(scrollYProgress, [0, 0.9], [1, 560])

  useMotionValueEvent(currentIndex, "change", (latest) => {
    render(Math.round(latest))
  })

  // Update mobile text and stats indices based on scroll progress
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    // Mobile text rotation (corners text section)
    if (latest >= 0.35 && latest <= 0.51) {
      const progressInRange = (latest - 0.35) / (0.51 - 0.35)
      const textIndex = Math.floor(progressInRange * 4) % 4
      setMobileTextIndex(textIndex)
    }

    // Mobile stats rotation (stats section)
    if (latest >= 0.55 && latest <= 0.71) {
      const progressInRange = (latest - 0.55) / (0.71 - 0.55)
      const statIndex = Math.floor(progressInRange * 4) % 4
      setMobileStatIndex(statIndex)
    }
  })

  useEffect(() => {
    const timer = setTimeout(() => {
      if (images.length > 0 && images[0].complete) {
        render(1)
      }
    }, 100)
    return () => clearTimeout(timer)
  }, [images, render])


  const emailOpacity = useTransform(scrollYProgress, [0, 0.08], [1, 0])
  const cornersTextOpacity = useTransform(scrollYProgress, [0.35, 0.38, 0.48, 0.51], [0, 1, 1, 0])
  const statsOpacity = useTransform(scrollYProgress, [0.55, 0.58, 0.68, 0.71], [0, 1, 1, 0])
  const verticalTextOpacity = useTransform(scrollYProgress, [0.73, 0.76, 0.84, 0.87], [0, 1, 1, 0])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log("Email submitted:", email)
    setEmail("")
  }

  const faqItems = [
    { q: "How long does shipping take?", a: "Standard shipping is 5-7 business days worldwide." },
    { q: "What's your return policy?", a: "30-day money-back guarantee, no questions asked." },
    { q: "Is this product sustainable?", a: "Yes, all materials are ethically sourced and recyclable." },
    { q: "How long does the scent last?", a: "Our formula provides 12+ hours of wear time." },
  ]

  const stats = [
    { value: "ranks", label: "behaviour control" },
    { value: "1000", label: "concurrent players" },
    { value: "100% free", label: "price" },
    { value: "Ready now", label: "Development" },
  ]

  return (
    <div className="bg-transparent text-secondary cursor-none p-0 m-0 ">
      {/* Custom Cursor */}
      <motion.div
        className="fixed top-0 left-0 w-6 h-6 pointer-events-none z-[9999] mix-blend-difference"
        style={{
          x: cursorXSpring,
          y: cursorYSpring,
          translateX: "-50%",
          translateY: "-50%",
        }}
      >
        <motion.div
          className="w-full h-full rounded-full border-4 border-[#ffa781ff] bg-transparent"
          animate={{
            scale: isHoveringCanvas ? 2.5 : 1, // Increased scale for a dramatic, luxurious expansion
            opacity: isHoveringCanvas ? 1 : 0.4, // Lowered base opacity (0.4) for a subtle, ethereal idle state, and full opacity (1) on hover for solid presence
          }}
          transition={{ 
            duration: 0.4, // Increased duration for a slower, smoother, more deliberate transition
            ease: [0.25, 0.1, 0.25, 1.0] // Use a custom easing curve for a high-end feel
          }}
        />
      </motion.div>

      {/* Animation Section */}
      <div ref={containerRef} className="relative min-h-[1000vh] ml-0 mr-0 pl-0 pr-0">
      <div className="sticky top-0 h-screen flex justify-center items-center overflow-hidden px-4 sm:px-0">
          <motion.div
            onHoverStart={() => setIsHoveringCanvas(true)}
            onHoverEnd={() => setIsHoveringCanvas(false)}
            className="relative"
            animate={{
              scale: isHoveringCanvas ? 1.02 : 1,
            }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            <canvas width={800} height={800} ref={canvasRef} className="max-w-full max-h-full" />
            {/* Subtle overlay glow on hover */}
            <motion.div
              className="absolute inset-0 pointer-events-none"
              animate={{
                opacity: isHoveringCanvas ? 0.03 : 0,
              }}
              transition={{ duration: 0.4 }}
              style={{
                background: "radial-gradient(circle at center, rgba(0,0,0,0.1) 0%, transparent 70%)",
              }}
            />
          </motion.div>

          {/* Email Capture */}
          <motion.div
          style={{ opacity: emailOpacity }}
          className="absolute inset-0 flex flex-col items-center md:justify-center sm:justify-around px-6 pointer-events-none"
        >
          <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row gap-4 w-full max-w-md sm:max-w-2xl pointer-events-auto"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              className="flex-1 px-8 py-5 sm:px-10 sm:py-6 bg-primary border-2 border-secondary/20 rounded-full text-secondary text-lg sm:text-xl placeholder:text-secondary/40 focus:outline-none focus:border-secondary transition-colors shadow-xl hover:border-secondary/40 cursor-none min-h-[56px]"
            />
            <button
              type="submit"
              className="px-10 py-5 sm:px-12 sm:py-6 bg-secondary text-primary rounded-full font-semibold hover:opacity-90 transition-opacity text-lg sm:text-xl shadow-xl whitespace-nowrap cursor-none min-h-[56px]"
            >
              Join Waitlist
            </button>
          </form>
        </motion.div>

          {/* Four Corners Text */}
          <motion.div style={{ opacity: cornersTextOpacity }} className="absolute inset-0 pointer-events-none">
            <div className="hidden md:block h-full w-full">
              <div className="absolute top-16 left-16">
                <p className="text-3xl text-secondary max-w-xs leading-relaxed">1000s of live players</p>
              </div>
              <div className="absolute top-16 right-16 text-right">
                <p className="text-3xl text-secondary max-w-xs leading-relaxed">Instant search</p>
              </div>
              <div className="absolute bottom-16 left-16">
                <p className="text-3xl text-secondary max-w-xs leading-relaxed">100% secure</p>
              </div>
              <div className="absolute bottom-16 right-16 text-right">
                <p className="text-3xl text-secondary max-w-xs leading-relaxed">
                  100% private
                </p>
              </div>
            </div>
            <div className="md:hidden flex items-start justify-center pt-20 px-6">
              <AnimatePresence mode="wait">
                <motion.p
                  key={mobileTextIndex}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.1 }}
                  className="text-2xl text-secondary/70 text-center max-w-xs leading-relaxed"
                >
                  {
                    [
                      "1000s of players",
                      "Instant search",
                      "100% secure",
                      "100% private",
                    ][mobileTextIndex]
                  }
                </motion.p>
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Stats with Arrows */}
          <motion.div style={{ opacity: statsOpacity }} className="absolute inset-0 pointer-events-none">
            <div className="hidden md:flex h-full w-full items-center justify-center">
              <div className="absolute top-20 left-20 flex items-start gap-4">
                <div className="text-right">
                  <div className="text-5xl font-bold text-secondary">{stats[0].value}</div>
                  <div className="text-base text-secondary/60 mt-1">{stats[0].label}</div>
                </div>
                <svg width="80" height="80" className="opacity-20">
                  <path
                    d="M 80 0 L 0 80"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    fill="none"
                    className="text-secondary"
                  />
                  <circle cx="0" cy="80" r="3" fill="currentColor" className="text-secondary" />
                </svg>
              </div>
              <div className="absolute top-20 right-20 flex items-start gap-4">
                <svg width="80" height="80" className="opacity-20">
                  <path
                    d="M 0 0 L 80 80"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    fill="none"
                    className="text-secondary"
                  />
                  <circle cx="80" cy="80" r="3" fill="currentColor" className="text-secondary" />
                </svg>
                <div className="text-left">
                  <div className="text-5xl font-bold text-secondary">{stats[1].value}</div>
                  <div className="text-base text-secondary/60 mt-1">{stats[1].label}</div>
                </div>
              </div>
              <div className="absolute bottom-20 left-20 flex items-end gap-4">
                <div className="text-right">
                  <div className="text-5xl font-bold text-secondary">{stats[2].value}</div>
                  <div className="text-base text-secondary/60 mt-1">{stats[2].label}</div>
                </div>
                <svg width="80" height="80" className="opacity-20">
                  <path
                    d="M 80 80 L 0 0"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    fill="none"
                    className="text-secondary"
                  />
                  <circle cx="0" cy="0" r="3" fill="currentColor" className="text-secondary" />
                </svg>
              </div>
              <div className="absolute bottom-20 right-20 flex items-end gap-4">
                <svg width="80" height="80" className="opacity-20">
                  <path
                    d="M 0 80 L 80 0"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    fill="none"
                    className="text-secondary"
                  />
                  <circle cx="80" cy="0" r="3" fill="currentColor" className="text-secondary" />
                </svg>
                <div className="text-left">
                  <div className="text-5xl font-bold text-secondary">{stats[3].value}</div>
                  <div className="text-base text-secondary/60 mt-1">{stats[3].label}</div>
                </div>
              </div>
            </div>
            <div className="md:hidden flex items-start justify-center pt-20 px-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={mobileStatIndex}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="text-center"
                >
                  <div className="text-7xl font-bold mb-4 text-secondary">{stats[mobileStatIndex].value}</div>
                  <div className="text-2xl text-secondary/60">{stats[mobileStatIndex].label}</div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Vertical Text Bars */}
          <motion.div style={{ opacity: verticalTextOpacity }} className="absolute inset-0 pointer-events-none">
            <div className="hidden lg:flex h-full w-full justify-between items-center px-12">
              <div className="h-full flex items-center">
                <p
                  className="text-secondary text-4xl tracking-[0.3em] uppercase"
                  style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
                >
                  Limited Edition 2025
                </p>
              </div>
              <div className="h-full flex items-center">
                <p
                  className="text-secondary text-4xl tracking-[0.3em] uppercase"
                  style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
                >
                  Best Tool for feedback
                </p>
              </div>
            </div>
            <div className="lg:hidden absolute bottom-32 left-0 right-0 flex justify-center gap-8 px-6">
              <p className="text-secondary/50 text-2xl tracking-widest uppercase">Ltd. Edition</p>
              <p className="text-secondary/50 text-2xl tracking-widest uppercase">Handcrafted</p>
            </div>
          </motion.div>

        </div>
      </div>

      {/* Horizontal Scroll Stats Bar */}
      <section className="w-full bg-secondary text-primary py-8 overflow-hidden border-y border-primary/10">
        <div className="flex gap-16 animate-scroll whitespace-nowrap">
          {[...stats, ...stats, ...stats].map((stat, i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="text-3xl font-bold">{stat.value}</span>
              <span className="text-sm opacity-60">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Ingredient Grid */}
      <section className="w-full bg-primary py-16 sm:py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-12 sm:mb-16 text-center text-secondary">Notes</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {[
              { name: "Top", desc: "Bergamot, Lemon, Cardamom" },
              { name: "Heart", desc: "Jasmine, Rose, Lavender" },
              { name: "Base", desc: "Amber, Musk, Sandalwood" },
            ].map((note, i) => (
              <motion.div
                key={i}
                className="border border-primary/10 p-6 sm:p-8 transition-colors cursor-none"
                whileHover={{ borderColor: "rgba(0,0,0,0.3)" }}
              >
                <h3 className="text-2xl sm:text-3xl font-bold mb-3 sm:mb-4 text-secondary">{note.name}</h3>
                <p className="text-base sm:text-lg text-secondary/60 leading-relaxed">{note.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="w-full bg-primary border-t border-secondary/10">
        <div className=" mx-auto py-16 sm:py-24 px-6">
          <h2 className="text-4xl sm:text-5xl md:text-7xl font-bold mb-12 sm:mb-20 text-center text-secondary">FAQ</h2>
          <div className="space-y-0">
            {faqItems.map((item, i) => (
              <div key={i} className="border-b border-secondary/10">
                <button
                  onClick={() => setExpandedFaq(expandedFaq === i ? null : i)}
                  className="w-full py-6 sm:py-10 flex justify-between items-center text-left hover:bg-secondary/5 transition-colors px-4 sm:px-6 cursor-none"
                >
                  <h3 className="text-lg sm:text-2xl md:text-3xl font-semibold text-secondary pr-4 sm:pr-6">{item.q}</h3>
                  <span className="text-2xl sm:text-4xl text-secondary/40 flex-shrink-0">{expandedFaq === i ? "−" : "+"}</span>
                </button>
                <AnimatePresence>
                  {expandedFaq === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <p className="text-base sm:text-xl text-secondary/60 pb-6 sm:pb-10 px-4 sm:px-6 leading-relaxed">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full bg-secondary text-primary border-t border-primary/10">
        <div className="max-w-6xl mx-auto px-6 py-12 sm:py-20">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-6 sm:gap-8 text-sm sm:text-base">
            <div className="opacity-50">© 2025 Essence. All rights reserved.</div>
            <div className="flex gap-6 sm:gap-10">
              <a href="#" className="hover:opacity-70 transition-opacity cursor-none text-sm sm:text-base">
                Privacy
              </a>
              <a href="#" className="hover:opacity-70 transition-opacity cursor-none text-sm sm:text-base">
                Terms
              </a>
              <a href="#" className="hover:opacity-70 transition-opacity cursor-none text-sm sm:text-base">
                Contact
              </a>
            </div>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-33.333%); }
        }
        .animate-scroll {
          animation: scroll 20s linear infinite;
        }
      `}</style>
    </div>
  )
}

export default App
