'use client'

import { Pause, Play } from 'lucide-react'
import { useEffect, useState } from 'react'

const rings = [
  { radius: 140, seconds: 46, angles: [26, 165, 294] },
  { radius: 230, seconds: 61, angles: [117, 202, 297] },
  { radius: 340, seconds: 68, angles: [106, 161, 227, 342] },
  { radius: 470, seconds: 78, angles: [81, 122, 177, 258] },
  { radius: 620, seconds: 71, angles: [146, 187, 242] },
  { radius: 790, seconds: 83, angles: [104, 156, 213] },
  { radius: 980, seconds: 92, angles: [129, 151, 196, 255] },
  { radius: 1200, seconds: 106, angles: [100, 147, 189, 231] },
]

export default function Orbits() {
  const [paused, setPaused] = useState(true)

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    function syncMotion() {
      setPaused(motion.matches || localStorage.getItem('waves') === 'paused')
    }
    syncMotion()
    motion.addEventListener('change', syncMotion)
    return () => motion.removeEventListener('change', syncMotion)
  }, [])

  const label = paused ? 'Play background animation' : 'Pause background animation'
  return (
    <>
      <div className="orbits" aria-hidden="true">
        <svg viewBox="-1200 -1200 2400 2400">
          <defs>
            <radialGradient id="ember">
              <stop stopColor="#ffbc8e"/>
              <stop offset=".29" stopColor="#ff9965"/>
              <stop offset=".38" stopColor="#ff8045" stopOpacity=".32"/>
              <stop offset="1" stopColor="#ff712b" stopOpacity="0"/>
            </radialGradient>
          </defs>
          {rings.map(({radius, seconds, angles}, index) => (
            <g key={radius}>
              <circle r={radius} fill="none" stroke="#e9b097"
                strokeOpacity={.19 - index * .014} strokeDasharray={index % 2 ? '4 6' : undefined}
                vectorEffect="non-scaling-stroke"/>
              <g className="orbitLights" style={{
                animationDuration: seconds + 's',
                animationDirection: index % 2 ? 'normal' : 'reverse',
                animationPlayState: paused ? 'paused' : 'running',
              }}>
                {angles.map(angle => (
                  <circle key={angle} transform={'rotate(' + angle + ')'} cx={radius}
                    r={index < 2 ? 10 : 12} fill="url(#ember)"/>
                ))}
              </g>
            </g>
          ))}
        </svg>
      </div>
      <button className="motionToggle" aria-label={label} title={label} onClick={() => {
        setPaused(!paused)
        localStorage.setItem('waves', paused ? 'playing' : 'paused')
      }}>
        {paused ? <Play size={17}/> : <Pause size={17}/>}
      </button>
    </>
  )
}
