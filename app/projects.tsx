'use client'

import { useRef, useState } from 'react'
import { Bookmark, Boxes, BriefcaseBusiness, CalendarDays, CodeXml, Glasses, GraduationCap, ShoppingBag } from 'lucide-react'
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
  const [day, setDay] = useState(0)
  const [, morning, room, afternoon, lab] = days[day]
  return (
    <div className="preview campus">
      <div className="panel">
        <div className="panelTitle"><CalendarDays/>My timetable<small>Sample week</small></div>
        <div className="week">{days.map(([name], index) =>
          <button key={name} aria-pressed={index === day} onClick={() => setDay(index)}>{name}</button>
        )}</div>
        <div aria-live="polite">
          <div key={day} className="classes">
            <div><time>09:00</time><b>{morning}</b>{room}</div>
            <div><time>14:00</time><b>{afternoon}</b>{lab}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

const jobs = ['Angular developer', 'Java engineer', 'Full-stack developer']

function Jobs() {
  const [saved, setSaved] = useState<string[]>([])
  return (
    <div className="preview jobs">
      <div className="panel">
        <div className="panelTitle"><BriefcaseBusiness/>Sample jobs<small aria-live="polite">{saved.length} saved</small></div>
        {jobs.map(job => {
          const selected = saved.includes(job)
          return <button key={job} aria-pressed={selected} aria-label={'Save ' + job}
            onClick={() => setSaved(selected ? saved.filter(item => item !== job) : [...saved, job])}>
            {job}<Bookmark size={19} fill={selected ? 'currentColor' : 'none'}/>
          </button>
        })}
      </div>
    </div>
  )
}

function Optician() {
  const [slot, setSlot] = useState('')
  return (
    <div className="preview optical">
      <div className="panel">
        <div className="panelTitle"><Glasses/>Eye appointment<small>Sample slots</small></div>
        <div className="slots">
          {['09:30', '11:00', '14:30', '16:00'].map(time =>
            <button key={time} aria-pressed={slot === time} onClick={() => setSlot(time)}>{time}</button>
          )}
        </div>
        <output aria-live="polite">{slot ? 'Selected time · ' + slot : 'Choose an appointment time'}</output>
      </div>
    </div>
  )
}

const projects = [
  {
    name: 'SmartCompus', icon: GraduationCap, sample: Campus,
    stack: 'Angular · Spring Boot · MySQL',
    description: 'I built a campus management app that connects timetables, room assignments and attendance records for students and teachers.',
    sources: { 'Front end': 'SmartCompus-FrontEnd', 'Back end': 'SmartCompus' },
  },
  {
    name: 'SupplyChainX', icon: Boxes, sample: Inventory,
    stack: 'Angular · Java · Spring Boot · Docker',
    description: 'I connected purchasing, production and delivery in one app so teams can track raw materials from supplier orders to finished products.',
    sources: { 'Front end': 'supplyChainX-frontEnd', 'Back end': 'SupplyChainX' },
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
  const [active, setActive] = useState(0)
  const tabs = useRef<HTMLDivElement>(null)
  return (
    <section id="projects" className="wrap work">
      <div className="workHeading">
        <h2 className="ts-title">Selected projects</h2>
        <a href={github + '?tab=repositories'}>All repositories</a>
      </div>
      <div className="showcase">
        <div className="projectList" ref={tabs} role="tablist" aria-label="Projects" aria-orientation="vertical">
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
        </div>
        {projects.map(({name, sample: Sample, description, sources}, index) => (
          <article role="tabpanel" id={'project-' + index} aria-labelledby={'tab-' + index}
            key={name} hidden={index !== active}>
            <Sample/>
            <p>{description}</p>
            <div className="sources">
              {Object.entries(sources).map(([label, repo]) =>
                <a href={github + '/' + repo} key={repo} target="_blank" rel="noopener noreferrer">
                  <CodeXml size={18} aria-hidden/>{label}
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
