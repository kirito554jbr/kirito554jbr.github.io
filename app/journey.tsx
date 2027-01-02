'use client'

import { useEffect, useRef, useState } from 'react'
import { Bike, Minus, Plus, AudioLines, Braces } from 'lucide-react'
import { useLanguage } from './language'
import { materials } from './supplychainx/materials'
import './journey.css'

const target = 10
const capacity = Math.min(...materials.map(item => Math.floor(item.stock / item.perBike)))
const barsPerBike = 10
const bars = Array.from({ length: target * barsPerBike }, (_, i) => {
  const envelope = .48 + .29 * Math.sin(i * .28) + .18 * Math.cos(i * .69)
  return Math.round(7 + 86 * envelope * (.72 + .28 * Math.sin(i * 2.05)))
})

export default function Journey() {
  const { fr } = useLanguage()
  const scene = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const [batch, setBatch] = useState(target)
  const coding = progress >= .5
  const ready = Math.min(batch, capacity)

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    function update() {
      frame = 0
      const section = scene.current!
      const panel = stage.current!
      const distance = section.clientHeight - panel.clientHeight
      if (distance <= 1) return
      const start = parseFloat(getComputedStyle(panel).top)
      const value = (start - section.getBoundingClientRect().top) / distance
      const fraction = Math.min(1, Math.max(0, (value - .13) / .74))
      setProgress(motion.matches ? Number(fraction >= .5) : fraction)
    }
    function requestUpdate() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const observer = new ResizeObserver(requestUpdate)
    observer.observe(stage.current!)
    observer.observe(document.body)
    window.addEventListener('scroll', requestUpdate, { passive: true })
    motion.addEventListener('change', requestUpdate)
    update()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', requestUpdate)
      motion.removeEventListener('change', requestUpdate)
      cancelAnimationFrame(frame)
    }
  }, [])

  function seek(end: boolean) {
    const section = scene.current!
    const panel = stage.current!
    const start = parseFloat(getComputedStyle(panel).top)
    const distance = section.clientHeight - panel.clientHeight
    if (distance < 2) {
      setProgress(Number(end))
      return
    }
    window.scrollTo({ top: window.scrollY + section.getBoundingClientRect().top - start + (end ? distance : 0) })
  }

  return (
    <section id="journey" className="journey wrap" ref={scene} aria-label={fr ? 'Mon parcours' : 'My journey'}>
      <div className="journeyStage" ref={stage}>
        <div className="schools">
          <button aria-pressed={!coding} onClick={() => seek(false)}><AudioLines size={18}/>ACT School</button>
          <div className="track"><i style={{ transform: 'scaleX(' + progress + ')' }}/></div>
          <button aria-pressed={coding} onClick={() => seek(true)}><Braces size={19}/>YouCode</button>
        </div>
        <div className="journeyBody">
          <div className="narrative" key={String(coding)}>
            <small>{coding ? (fr ? 'Depuis 2024 · YouCode, UM6P' : '2024 to present · YouCode, UM6P') : '2023 / 2024 · ACT School'}</small>
            <h2 className="ts-title">{coding
              ? (fr ? 'Traduire la question en code.' : 'Turning the question into code.')
              : (fr ? 'Trouver la bonne question.' : 'Finding the right question.')}</h2>
            <p>{coding
              ? (fr ? 'À YouCode, je transforme ces échanges en applications. Pour SupplyChainX, je relie chaque produit aux pièces nécessaires à sa fabrication.' : 'At YouCode, I turn those conversations into working software. In SupplyChainX, I linked each product to the parts needed to make it.')
              : (fr ? 'À ACT School, j’ai appris à écouter mes coéquipiers, à reformuler leurs besoins et à expliquer mes idées au groupe.' : 'At ACT School, I learned to listen to teammates, put their needs into words and explain my ideas to the group.')}</p>
          </div>
          <div className="signal">
            <small>{fr ? 'Exemple tiré de la démo SupplyChainX' : 'Example from the SupplyChainX demo'}</small>
            <div className="brief">
              {fr ? 'Peut-on assembler ' : 'Can we build '}
              <b>{batch} {fr ? 'vélos' : 'bikes'}</b>{fr ? ' avec ce stock ?' : ' with this stock?'}
            </div>
            <div className="voice" aria-hidden="true">
              {Array.from({ length: batch }, (_, i) => (
                <Bike key={i} style={{
                  left: (i * 10 + 1) + '%',
                  opacity: Math.max(0, progress * 4 - 3),
                  color: i >= ready ? '#ffbd8c' : undefined,
                }}/>
              ))}
              {bars.map((height, i) => {
                const bike = Math.floor(i / barsPerBike)
                const phase = Math.min(1, Math.max(0, progress * 1.4 - bike * .04))
                const gap = i % barsPerBike === barsPerBike - 1
                const finalHeight = gap ? 0 : bike < batch ? 48 : 6
                return <i key={i} style={{
                  height: (height + phase * (finalHeight - height)) + '%',
                  backgroundColor: bike >= ready && bike < batch && coding ? '#ffbd8c' : undefined,
                  opacity: coding && bike >= batch ? .3 : 1,
                }}/>
              })}
            </div>
            {coding ? (
              <div className="answer">
                <div className="adjust">
                  <button aria-label={fr ? 'Retirer un vélo' : 'Remove a bike'} disabled={batch === 1} onClick={() => setBatch(batch - 1)}><Minus size={18}/></button>
                  <Bike aria-hidden/>
                  <button aria-label={fr ? 'Ajouter un vélo' : 'Add a bike'} disabled={batch === target} onClick={() => setBatch(batch + 1)}><Plus size={18}/></button>
                </div>
                <output>{ready} / {batch} {fr ? 'réalisables' : 'can be built'}</output>
              </div>
            ) : (
              <button className="revealCode" onClick={() => seek(true)}>
                <Braces size={19}/>{fr ? 'Découvrir ma réponse' : 'See how I solved it'}
              </button>
            )}
          </div>
        </div>
        <div className="journeyFoot">
          {coding && <a href={'/supplychainx/?batch=' + batch}>{fr ? 'Voir les pièces et ajuster le stock' : 'See the parts and adjust stock'}</a>}
        </div>
      </div>
    </section>
  )
}
