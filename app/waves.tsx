'use client'
import { useLanguage } from './language'

import { Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

export default function Waves() {
  const { t } = useLanguage()
  const canvas = useRef<HTMLCanvasElement>(null)
  const [paused, setPaused] = useState(true)
  const clock = useRef(0)

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    function syncMotion() {
      setPaused(motion.matches || localStorage.getItem('waves') === 'paused')
    }
    syncMotion()
    motion.addEventListener('change', syncMotion)
    return () => motion.removeEventListener('change', syncMotion)
  }, [])

  useEffect(() => {
    const surface = canvas.current!
    const ctx = surface.getContext('2d')
    if (!ctx) return

    let frame = 0
    let last = 0
    let width = 0
    let height = 0

    function draw() {
      if (!ctx) return
      const time = clock.current
      ctx.clearRect(0, 0, width, height)
      const lines = width < 700 ? 24 : 46
      for (const side of [0, 1]) {
        ctx.save()
        if (side) {
          ctx.translate(width, 0)
          ctx.scale(-1, 1)
        }
        const phase = time * .52 + side * 3.2
        const spread = Math.min(height, width * 1.1)
        const base = height * (side ? .46 : .49)
        const color = ctx.createLinearGradient(0, 0, width * .56, 0)
        color.addColorStop(0, '#97f5c6')
        color.addColorStop(.42, '#72dfbc90')
        color.addColorStop(1, '#64cca900')
        ctx.strokeStyle = color
        ctx.lineWidth = .85
        // Adjacent curves share two moving bends, forming a ribbon that folds over itself.
        for (let i = 0; i < lines; i++) {
          const u = i / (lines - 1)
          const bend = Math.sin(phase + u * 2.2)
          const crest = Math.cos(phase * .81 - u * 2.3)
          ctx.globalAlpha = .12 + .34 * Math.sin(Math.PI * u)
          ctx.beginPath()
          ctx.moveTo(-width * .08, base + spread * (u * .54 - .26 + .13 * bend))
          ctx.bezierCurveTo(
            width * .10, base + spread * (.41 - .65 * u + .22 * crest),
            width * .22, base + spread * (-.26 + .52 * u + .19 * bend),
            width * .58, base + spread * (.16 * crest + .15)
          )
          ctx.stroke()
        }
        ctx.restore()
      }
      ctx.fillStyle = '#bbefbb'
      for (let i = 1; i <= Math.min(100, width / 12); i++) {
        const x = width * ((i * .618034) % 1) + Math.sin(time * .3 + i) * 14
        const y = ((i * .391 + 1) * height - time * (3 + i % 6)) % height
        ctx.globalAlpha = .17 + .14 * Math.sin(time + i)
        ctx.beginPath()
        ctx.arc(x, (y + height) % height, .6 + (i % 4) * .28, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }

    function resize() {
      const scale = Math.min(devicePixelRatio, 1.5)
      width = surface.clientWidth
      height = surface.clientHeight
      surface.width = Math.round(width * scale)
      surface.height = Math.round(height * scale)
      ctx?.setTransform(scale, 0, 0, scale, 0, 0)
      draw()
    }

    function tick(now: number) {
      if (now - last >= 1000 / 30 - 1) {
        clock.current += Math.min(now - last, 80) / 1000
        last = now
        draw()
      }
      frame = requestAnimationFrame(tick)
    }

    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(surface)
    if (!paused) frame = requestAnimationFrame(tick)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [paused])

  const label = t(paused ? 'Play background animation' : 'Pause background animation')
  return (
    <>
      <canvas ref={canvas} className="waves" aria-hidden="true"/>
      <button className="motionToggle" aria-label={label} title={label} onClick={() => {
        setPaused(!paused)
        localStorage.setItem('waves', paused ? 'playing' : 'paused')
      }}>
        {paused ? <Play size={17}/> : <Pause size={17}/>}
      </button>
    </>
  )
}
