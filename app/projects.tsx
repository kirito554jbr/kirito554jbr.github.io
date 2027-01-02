'use client'
import { useLanguage } from './language'

import { useRef, useState } from 'react'
import { Bookmark, Boxes, BriefcaseBusiness, CalendarDays, CodeXml, Glasses, GraduationCap, ShoppingBag } from 'lucide-react'
import Street, { BrowseMode } from './street'
import { Inventory, Store } from './samples'

const github = 'https://github.com/kirito554jbr'

const days = [
  ['Mon', 'Algorithms', 'Room 12', 'Web development', 'Lab 3'],
  ['Tue', 'Databases', 'Lab 2', 'Networks', 'Room 18'],
  ['Wed', 'Software design', 'Room 14', 'Java', 'Lab 1'],
  ['Thu', 'Mathematics', 'Room 8', 'Databases', 'Lab 2'],
  ['Fri', 'Web development', 'Lab 3', 'Algorithms', 'Room 12'],
]

function Campus() {
  const { t } = useLanguage()
  const [day, setDay] = useState(0)
  const [, morning, room, afternoon, lab] = days[day]
  return (
    <div className="preview campus">
      <div className="panel">
        <div className="panelTitle"><CalendarDays/>{t("My timetable")}<small>{t("Sample week")}</small></div>
        <div className="week">{days.map(([name], index) =>
          <button key={name} aria-pressed={index === day} onClick={() => setDay(index)}>{t(name)}</button>
        )}</div>
        <div aria-live="polite">
          <div key={day} className="classes">
            <div><time>09:00</time><b>{t(morning)}</b>{t(room)}</div>
            <div><time>14:00</time><b>{t(afternoon)}</b>{t(lab)}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

const jobs = ['Angular developer', 'Java engineer', 'Full-stack developer']

function Jobs() {
  const { t, fr } = useLanguage()
  const [saved, setSaved] = useState<string[]>([])
  return (
    <div className="preview jobs">
      <div className="panel">
        <div className="panelTitle"><BriefcaseBusiness/>{t("Sample jobs")}<small aria-live="polite">{fr ? 'Favoris · ' + saved.length : saved.length + ' saved'}</small></div>
        {jobs.map(job => {
          const selected = saved.includes(job)
          return <button key={job} aria-pressed={selected} aria-label={t('Save ') + t(job)}
            onClick={() => setSaved(selected ? saved.filter(item => item !== job) : [...saved, job])}>
            {t(job)}<Bookmark size={19} fill={selected ? 'currentColor' : 'none'}/>
          </button>
        })}
      </div>
    </div>
  )
}

function Optician() {
  const { t } = useLanguage()
  const [slot, setSlot] = useState('')
  return (
    <div className="preview optical">
      <div className="panel">
        <div className="panelTitle"><Glasses/>{t("Eye appointment")}<small>{t("Sample slots")}</small></div>
        <div className="slots">
          {['09:30', '11:00', '14:30', '16:00'].map(time =>
            <button key={time} aria-pressed={slot === time} onClick={() => setSlot(time)}>{time}</button>
          )}
        </div>
        <output aria-live="polite">{slot ? t('Selected time · ') + slot : t('Choose an appointment time')}</output>
      </div>
    </div>
  )
}

const projects = [
  {
    name: 'SupplyChainX', icon: Boxes, sample: Inventory,
    stack: 'Angular · Java · Spring Boot · Docker',
    description: 'I connected purchasing, production and delivery in one app so teams can track raw materials from supplier orders to finished products.',
    sources: { 'Front end': 'supplyChainX-frontEnd', 'Back end': 'SupplyChainX' },
  },
  {
    name: 'SmartCompus', icon: GraduationCap, sample: Campus,
    stack: 'Angular · Spring Boot · MySQL',
    description: 'I built a campus management app that connects timetables, room assignments and attendance records for students and teachers.',
    sources: { 'Front end': 'SmartCompus-FrontEnd', 'Back end': 'SmartCompus' },
  },
  {
    name: 'JobFinder', icon: BriefcaseBusiness, sample: Jobs,
    stack: 'Angular · TypeScript · NgRx',
    description: 'I brought job listings from external APIs into one search. Applicants can filter by title and location, save openings and track applications.',
    sources: { 'Source code': 'JobFinder' },
  },
  {
    name: 'L’Opticien Créateur', icon: Glasses, sample: Optician,
    stack: 'Laravel · JavaScript · Stripe',
    description: 'I combined eyewear shopping and appointment scheduling so customers can browse frames, pay online and arrange a visit.',
    sources: { 'Source code': 'L-OPTICIEN-CREATEUR' },
  },
  {
    name: 'YouShop', icon: ShoppingBag, sample: Store,
    stack: 'Laravel · JavaScript · Stripe',
    description: 'I built the path from product search to checkout, along with tools for managing the catalog, customers and orders.',
    sources: { 'Source code': 'YouShope_V1.0' },
  },
]

export default function Projects() {
  const { t } = useLanguage()
  const [active, setActive] = useState(0)
  const [street, setStreet] = useState(true)
  const enterWarehouse = useRef<(() => boolean) | null>(null)
  const tabs = useRef<HTMLDivElement>(null)
  return (
    <section id="projects" className="wrap work">
      <div className="workHeading">
        <h2 className="ts-title">{t("Selected projects")}</h2>
        <BrowseMode street={street} change={setStreet}/>
        <a href={github + '?tab=repositories'}>{t("All repositories")}</a>
      </div>
      {street && <Street names={projects.map(project => project.name)} active={active} select={setActive} enterWarehouse={enterWarehouse}/>}
      <div className={street ? 'showcase streetView' : 'showcase'}>
        {!street && <div className="projectList" ref={tabs} role="tablist" aria-label={t("Projects")} aria-orientation="vertical">
          {projects.map(({name, icon: Icon, stack}, index) => (
            <button key={name} role="tab" id={'tab-' + index} aria-selected={index === active}
              aria-controls={'project-' + index} tabIndex={index === active ? 0 : -1}
              onClick={() => setActive(index)}
              onKeyDown={event => {
                const keys: Record<string, number> = {
                  ArrowDown: (index + 1) % projects.length,
                  ArrowUp: (index + projects.length - 1) % projects.length,
                  Home: 0, End: projects.length - 1,
                }
                const next = keys[event.key]
                if (next === undefined) return
                event.preventDefault()
                setActive(next)
                tabs.current?.querySelectorAll('button')[next].focus()
              }}>
              <Icon aria-hidden strokeWidth={1.6}/>
              <span><b>{name}</b><small>{stack}</small></span>
            </button>
          ))}
        </div>}
        {projects.map(({name, sample: Sample, description, sources, stack}, index) => (
          <article role="tabpanel" id={'project-' + index} aria-labelledby={'tab-' + index}
            key={name} hidden={index !== active}>
            <Sample/>
            <div className="projectCopy">
              {street && <div aria-live="polite"><h3 className="ts-title">{name}</h3><small>{stack}</small></div>}
              <p>{t(description)}</p>
              <div className="sources">
                {name === 'SupplyChainX' && <a className="demoLink" href="/supplychainx/" onClick={event => {
                  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return
                  if (enterWarehouse.current?.()) event.preventDefault()
                }}>{t("Try the demo")}</a>}
                {Object.entries(sources).map(([label, repo]) =>
                  <a href={github + '/' + repo} key={repo} target="_blank" rel="noopener noreferrer">
                    <CodeXml size={18} aria-hidden/>{t(label)}
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
