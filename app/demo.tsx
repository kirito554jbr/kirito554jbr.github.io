'use client'

import { type ReactNode, useEffect, useState } from 'react'
import { ArrowLeft, CodeXml, RotateCcw } from 'lucide-react'
import { LanguageButton, useLanguage } from './language'
import './demo.css'

export function useSample<T>(key: string, initial: T) {
  const [value, setValue] = useState(initial)
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(key)
      if (stored) setValue(JSON.parse(stored))
    } catch {
      // The demo also works with browser storage disabled.
    }
  }, [key])
  function update(next: T) {
    setValue(next)
    try {
      sessionStorage.setItem(key, JSON.stringify(next))
    } catch {
      // Keep changes in memory for this visit.
    }
  }
  return [value, update] as const
}

type DemoProps = {
  name: string
  intro: string
  reset: () => void
  children: ReactNode
  stack: string
  about: string
  repos: Record<string, string>
}

export default function Demo({ name, intro, reset, children, stack, about, repos }: DemoProps) {
  const { fr, t } = useLanguage()
  return (
    <main className="projectDemo wrap" data-project={name}>
      <nav>
        <a href={'/?project=' + name + '#projects'}>
          <ArrowLeft size={18} />
          {t('Projects')}
        </a>
        <LanguageButton />
      </nav>
      <header>
        <h1 className="ts-title">{name}</h1>
        <p>{intro}</p>
      </header>
      <div className="demoMeta">
        <span>
          {fr ? 'Données fictives · Modifications limitées à cet onglet' : 'Sample data · Changes stay in this tab'}
        </span>
        <button onClick={reset}>
          <RotateCcw size={15} />
          {fr ? 'Réinitialiser' : 'Reset demo'}
        </button>
      </div>
      <section className="demoBoard" aria-label={name}>
        {children}
      </section>
      <section className="demoAbout">
        <div>
          <h2 className="ts-title">{fr ? 'Le projet' : 'Behind the project'}</h2>
          <small>{stack}</small>
        </div>
        <div>
          <p>{about}</p>
          <div className="sources">
            {Object.entries(repos).map(([label, repo]) => (
              <a key={repo} href={'https://github.com/kirito554jbr/' + repo} target="_blank" rel="noopener noreferrer">
                <CodeXml size={18} />
                {t(label)}
              </a>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
