'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, List, Map } from 'lucide-react'
import { useLanguage } from './language'
import { demos } from './demo-data'
import './street.css'

// Door positions in the panoramic street illustration, as percentages.
const doors = [9.5, 29.7, 52.5, 75.4, 87.6]

export function BrowseMode({ street, change }: { street: boolean, change: (value: boolean) => void }) {
  const { fr } = useLanguage()
  return (
    <div className="browseMode" role="group" aria-label={fr ? 'Affichage' : 'Project view'}>
      <button aria-pressed={street} onClick={() => change(true)}><Map size={16}/>{fr ? 'Rue' : 'Street'}</button>
      <button aria-pressed={!street} onClick={() => change(false)}><List size={17}/>{fr ? 'Liste' : 'List'}</button>
    </div>
  )
}

type StreetProps = {
  names: string[]
  active: number
  select: (index: number) => void
  enterBuilding: RefObject<((index: number) => boolean) | null>
}

export default function Street({ names, active, select, enterBuilding }: StreetProps) {
  const { fr } = useLanguage()
  const viewport = useRef<HTMLDivElement>(null)
  const [left, setLeft] = useState(false)
  const activeProject = useRef(active)
  useEffect(() => {
    activeProject.current = active
  }, [active])
  const entrance = useRef<HTMLDialogElement>(null)
  const illustration = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const windowEl = viewport.current!
    const image = illustration.current!
    const dialog = entrance.current!
    let disposed = false
    let model: ReturnType<typeof import('./street-model').createStreet> | undefined
    let cancel: (() => void) | undefined
    let timeout = 0
    let pending: number | null = null
    let destination = 0
    function reset() {
      pending = null
      cancel?.()
      clearTimeout(timeout)
      if (dialog.open) dialog.close()
      if (!model || disposed || !cancel) return
      cancel = undefined
      const canvas = model.canvas
      canvas.removeAttribute('style')
      image.after(canvas)
      model.rest()
    }
    function finish() {
      pending = null
      clearTimeout(timeout)
      if (destination !== activeProject.current) return
      window.location.assign(demos[destination].path)
    }
    function start(index: number) {
      if (motion.matches || !dialog.showModal || dialog.open) return false
      destination = index
      // Give a cold cache a short head start, then let the visitor straight through.
      if (!model) {
        if (pending === null) timeout = window.setTimeout(finish, 1600)
        pending = index
        return true
      }
      pending = null
      clearTimeout(timeout)
      const {canvas} = model
      const bounds = windowEl.getBoundingClientRect()
      if (bounds.top < 0 || bounds.bottom > innerHeight) {
        windowEl.scrollIntoView({block:'center',behavior:'instant'})
      }
      windowEl.scrollTo({left:windowEl.scrollWidth * doors[index] / 100 - windowEl.clientWidth / 2,behavior:'instant'})
      const clip = windowEl.getBoundingClientRect()
      if (clip.width === 0) return false
      dialog.append(canvas)
      dialog.showModal()
      timeout = window.setTimeout(finish, 4500)
      cancel = model.enter(index,image.getBoundingClientRect(),clip,finish)
      return true
    }
    async function load() {
      enterBuilding.current = start
      try {
        const [{ createStreet }] = await Promise.all([import('./street-model'), image.decode()])
        if (disposed) return
        model = createStreet(image)
        model.rest()
        image.after(model.canvas)
        model.canvas.addEventListener('webglcontextlost', () => {
          enterBuilding.current = null
          if (dialog.open) finish()
          model?.canvas.remove()
        })
      } catch {
        // The original illustration and native demo link work without WebGL.
        if (disposed) return
        enterBuilding.current = null
        model?.dispose()
        model = undefined
      }
      if (pending !== null && pending !== activeProject.current) {
        clearTimeout(timeout)
        pending = null
      }
      if (pending !== null && (!model || !start(pending))) finish()
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      if (!disposed && !motion.matches) load()
    },{rootMargin:'400px'})
    observer.observe(windowEl)
    dialog.addEventListener('cancel',reset)
    window.addEventListener('pagehide',reset)
    return () => {
      disposed = true
      observer.disconnect()
      dialog.removeEventListener('cancel',reset)
      window.removeEventListener('pagehide',reset)
      enterBuilding.current = null
      reset()
      model?.dispose()
    }
  }, [enterBuilding])

  useEffect(() => {
    const scene = viewport.current!
    function centerDoor() {
      scene.scrollTo({ left: scene.scrollWidth * doors[active] / 100 - scene.clientWidth / 2 })
    }
    centerDoor()
    const observer = new ResizeObserver(centerDoor)
    observer.observe(scene)
    return () => observer.disconnect()
  }, [active])

  function travel(destination: number, focus = false) {
    const index = (destination + names.length) % names.length
    setLeft(index < active)
    select(index)
    if (focus) viewport.current?.querySelectorAll('button')[index].focus({preventScroll:true})
  }

  return (
    <div className="street">
      <div className="streetWindow" ref={viewport}>
        <div className="streetScene" role="tablist" aria-label={fr ? 'Rue des projets' : 'Project street'}>
          <Image ref={illustration} src="/project-street.webp" width={2172} height={724} alt="" draggable={false}/>
          {names.map((name, index) => (
            <button key={name} id={'tab-' + index} role="tab" aria-selected={index === active}
              aria-controls={'project-' + index} tabIndex={active === index ? 0 : -1}
              onClick={() => travel(index)}
              onKeyDown={event => {
                const keys: Record<string, number> = {
                  ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: names.length - 1,
                }
                if (!(event.key in keys)) return
                event.preventDefault()
                travel(keys[event.key], true)
              }}>
              <span>{name}</span>
            </button>
          ))}
          <div aria-hidden="true" className="walker" style={{left: doors[active] + '%'}}>
            <div key={active} className={left ? 'facingLeft' : ''}>
              <img src="/walker.svg" alt="" width="16" height="22"/>
            </div>
          </div>
        </div>
      </div>
      <dialog className="buildingEntrance" ref={entrance} aria-label={(fr ? 'Entrée de ' : 'Entering ') + names[active]}>
        <a href={demos[active]?.path}>{fr ? 'Passer' : 'Skip'} <ChevronRight size={16}/></a>
      </dialog>
      <div className="streetGuide">
        <button aria-label={fr ? 'Projet précédent' : 'Previous project'} onClick={() => travel(active - 1)}><ChevronLeft/></button>
        <span>{fr ? 'Choisissez un bâtiment pour explorer un projet.' : 'Pick a building to explore a project.'}</span>
        <button aria-label={fr ? 'Projet suivant' : 'Next project'} onClick={() => travel(active + 1)}><ChevronRight/></button>
      </div>
    </div>
  )
}
