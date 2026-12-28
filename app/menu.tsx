'use client'
import { useLanguage } from './language'
import { Menu as Bars, X } from 'lucide-react'
import { useState, useRef } from 'react'

export default function Menu({children}: {children: React.ReactNode}) {
  const { t } = useLanguage()
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  return <div className="menu"
    onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }}
    onKeyDown={event => {
      if (event.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }}>
    <button ref={toggle} aria-label={t("Navigation menu")} aria-expanded={open}
      aria-controls="links" onClick={() => setOpen(!open)}>
      {open ? <X/> : <Bars/>}
    </button>
    <div id="links" className={open ? 'open' : ''} onClick={() => setOpen(false)}>
      {children}
    </div>
  </div>
}
