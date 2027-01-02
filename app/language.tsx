'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { Globe } from 'lucide-react'
import { demos } from './demo-data'
import translations from './fr.json'

type Language = 'en' | 'fr'
const french: Record<string, string> = translations
const LanguageContext = createContext<Language>('en')

export function useLanguage() {
  const language = useContext(LanguageContext)
  const fr = language === 'fr'
  return { fr, t: (text: string) => fr ? french[text] ?? text : text }
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('en')

  useEffect(() => {
    try {
      if (localStorage.getItem('language') === 'fr') setLanguage('fr')
    } catch {
      // Visitors can still switch languages when browser storage is disabled.
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
    const demo = demos.find(item => location.pathname.startsWith(item.path))
    document.title = demo ? demo.name + ' | Aymen Jebrane' : language === 'fr'
      ? 'Aymen Jebrane | Développeur full-stack'
      : 'Aymen Jebrane | Full-Stack Developer'
  }, [language])

  return (
    <LanguageContext.Provider value={language}>
      <SwitchContext.Provider value={setLanguage}>{children}</SwitchContext.Provider>
    </LanguageContext.Provider>
  )
}

const SwitchContext = createContext<(language: Language) => void>(() => {})

export function LanguageButton() {
  const { fr } = useLanguage()
  const setLanguage = useContext(SwitchContext)
  const next = fr ? 'en' : 'fr'
  const label = fr ? 'Switch to English' : 'Passer en français'

  function switchLanguage() {
    setLanguage(next)
    try {
      localStorage.setItem('language', next)
    } catch {
      // Keep the selection for the current visit.
    }
  }

  return (
    <button className="language" lang={next} aria-label={label} title={label} onClick={switchLanguage}>
      <Globe size={17} aria-hidden/>{next.toUpperCase()}
    </button>
  )
}
