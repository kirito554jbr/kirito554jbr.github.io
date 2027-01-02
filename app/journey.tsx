'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { ArrowDown, CodeXml, Play, Theater } from 'lucide-react'
import { useLanguage } from './language'
import './journey.css'

const clamp = (n: number) => Math.max(0, Math.min(n, 1))
function ease(n: number) {
  const t = clamp(n)
  return t * t * (3 - 2 * t)
}

function geometry(section: HTMLElement, stage: HTMLElement) {
  return {
    travel: section.clientHeight - stage.clientHeight,
    offset: section.getBoundingClientRect().top - parseFloat(getComputedStyle(stage).top),
  }
}

function Theatre({ progress }: { progress: number }) {
  const { fr } = useLanguage()
  const close = ease((progress - .07) / .27)
  const open = ease((progress - .66) / .27)
  const curtain = close - open
  const darkness = ease((progress - .32) / .14)
  const text = clamp((progress - .41) / .12)
  const light = ease((progress - .29) / .05) - ease((progress - .65) / .06)
  const slit = 1 - ease((progress - .33) / .08)
  const greeting = fr ? 'Bonjour, monde !' : 'Hello, world.'

  return (
    <div className="theatre" aria-hidden="true">
      <Image src="/act-scene.webp" alt="" fill />
      <Image src="/code-scene.webp" alt="" fill style={{ opacity: progress >= .5 ? 1 : 0 }} />
      <div className="drape left" style={{ transform: 'translateX(' + (curtain - 1) * 100 + '%)' }}/>
      <div className="drape right" style={{ transform: 'translateX(' + (1 - curtain) * 100 + '%) scaleX(-1)' }}/>
      <div className="blackout" style={{ opacity: darkness * curtain }}/>
      <div className="firstLine" style={{ opacity: light, color: darkness > .5 ? 'var(--mint)' : '#ffd191' }}>
        {greeting.slice(0, Math.round(text * greeting.length))}
        <i style={{ height: 'calc(1em + ' + slit * 100 + '%)' }}/>
      </div>
    </div>
  )
}

export default function Journey() {
  const { fr } = useLanguage()
  const scene = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const playback = useRef(0)
  const [progress, setProgress] = useState(0)
  const coding = progress >= .5

  useEffect(() => {
    let frame = 0
    function update() {
      frame = 0
      const { travel, offset } = geometry(scene.current!, stage.current!)
      if (travel > 1) setProgress(clamp(-offset / travel))
    }
    function requestUpdate() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    function stop() {
      cancelAnimationFrame(playback.current)
    }
    const observer = new ResizeObserver(requestUpdate)
    observer.observe(stage.current!)
    observer.observe(document.body)
    window.addEventListener('scroll', requestUpdate, { passive: true })
    window.addEventListener('wheel', stop, { passive: true })
    window.addEventListener('touchstart', stop, { passive: true })
    window.addEventListener('keydown', stop)
    update()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', requestUpdate)
      window.removeEventListener('wheel', stop)
      window.removeEventListener('touchstart', stop)
      window.removeEventListener('keydown', stop)
      cancelAnimationFrame(frame)
      stop()
    }
  }, [])

  function seek(end: boolean) {
    cancelAnimationFrame(playback.current)
    const { travel, offset } = geometry(scene.current!, stage.current!)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setProgress(Number(end))
      return
    }
    const from = window.scrollY
    const pinned = travel > 1
    const delta = pinned ? offset + (end ? travel : 0) : Number(end) - progress
    const duration = 2800 * Math.min(1, Math.abs(delta) / (pinned ? travel : 1))
    if (duration < 1) return
    const start = performance.now()
    function animate(now: number) {
      const t = clamp((now - start) / duration)
      const step = delta * (t * .7 + ease(t) * .3)
      if (pinned) window.scrollTo({ top: from + step, behavior: 'instant' })
      else setProgress(progress + step)
      if (t < 1) playback.current = requestAnimationFrame(animate)
    }
    playback.current = requestAnimationFrame(animate)
  }

  const chapters = [
    {
      date: '2023 – 2024',
      title: fr ? 'Trouver ma voix' : 'Finding my voice',
      copy: fr
        ? 'À ACT School, le théâtre m’a appris à prendre la parole devant un public. Dans les activités de groupe, j’ai appris à écouter les autres et à leur faire une place.'
        : 'At ACT School, theatre taught me to speak in front of an audience. Group activities taught me to listen and make room for other people’s ideas.',
    },
    {
      date: fr ? 'Depuis 2024' : '2024 – Present',
      title: fr ? 'Coder ensemble' : 'Building together',
      copy: fr
        ? 'À YouCode, je retrouve ce travail d’équipe dans nos projets web. On discute des solutions, je développe avec Java et Angular et j’explique mes choix en revue de projet.'
        : 'I brought those habits to YouCode. We talk through solutions as a team, then I build features with Java and Angular and explain my choices in project reviews.',
    },
  ]

  return (
    <section id="journey" className="journey wrap" ref={scene} aria-labelledby="journeyTitle" data-coding={coding}>
      <div className="journeyStage" ref={stage}>
        <div className="journeyHeading">
          <h2 className="ts-title" id="journeyTitle">{fr ? 'De la scène à l’écran' : 'From stage to screen'}</h2>
          <div className="schools">
            <button aria-pressed={!coding} onClick={() => seek(false)}><Theater size={20} aria-hidden/>ACT School</button>
            <div className="journeyTrack"><i style={{ transform: 'scaleX(' + progress + ')' }}/></div>
            <button aria-pressed={coding} onClick={() => seek(true)}><CodeXml size={20} aria-hidden/>YouCode</button>
          </div>
        </div>
        <Theatre progress={progress}/>
        <div className="journeyCaption" aria-live="polite">
          {chapters.map(({ date, title, copy }, i) => (
            <div className="chapter" key={i} aria-hidden={i !== Number(coding)}>
              <div><small>{date}</small><h3>{title}</h3></div>
              <p>{copy}</p>
            </div>
          ))}
          {coding
            ? <a className="journeyAction" href="#projects">{fr ? 'Mes projets' : 'My projects'}<ArrowDown size={17} aria-hidden/></a>
            : <button className="journeyAction" onClick={() => seek(true)}><Play size={14} fill="currentColor" aria-hidden/>{fr ? 'La suite' : 'Next scene'}</button>}
        </div>
      </div>
    </section>
  )
}
