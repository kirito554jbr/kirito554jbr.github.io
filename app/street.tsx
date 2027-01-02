'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, List, Map } from 'lucide-react'
import { useLanguage } from './language'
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
}

export default function Street({ names, active, select }: StreetProps) {
  const { fr } = useLanguage()
  const viewport = useRef<HTMLDivElement>(null)
  const [left, setLeft] = useState(false)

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
          <Image src="/project-street.webp" width={2172} height={724} alt="" draggable={false}/>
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
      <div className="streetGuide">
        <button aria-label={fr ? 'Projet précédent' : 'Previous project'} onClick={() => travel(active - 1)}><ChevronLeft/></button>
        <span>{fr ? 'Choisissez un bâtiment pour explorer un projet.' : 'Pick a building to explore a project.'}</span>
        <button aria-label={fr ? 'Projet suivant' : 'Next project'} onClick={() => travel(active + 1)}><ChevronRight/></button>
      </div>
    </div>
  )
}
