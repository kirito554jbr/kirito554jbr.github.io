'use client'

import { useState } from 'react'
import { AppWindow, Boxes, BriefcaseBusiness, CodeXml, Database, GraduationCap, Server, ShoppingBag, Workflow } from 'lucide-react'
import { useLanguage } from './language'

const projects = [
  {
    name: 'Simplon Maghreb',
    icon: BriefcaseBusiness,
    tools: ['React', 'TypeScript', 'NestJS', 'PostgreSQL', 'Prisma', 'Docker · GitHub Actions'],
    detail: 'I build the recruitment interface in React and use Prisma to connect the NestJS API to PostgreSQL.',
  },
  {
    name: 'SupplyChainX',
    icon: Boxes,
    tools: ['Angular', 'TypeScript', 'Java · Spring Boot', 'Stock records', 'NgRx', 'Docker'],
    detail: 'I used Java and Spring Boot to connect stock, orders and deliveries in SupplyChainX.',
  },
  {
    name: 'SmartCompus',
    icon: GraduationCap,
    tools: ['Angular', 'TypeScript', 'Java · Spring Boot', 'MySQL', 'Spring Data JPA', 'Docker'],
    detail: 'I connected the Angular timetable to a Spring Boot API that manages courses, teachers and rooms.',
  },
  {
    name: 'YouShop',
    icon: ShoppingBag,
    tools: ['HTML · CSS', 'JavaScript', 'PHP · Laravel', 'Product catalog', 'Stripe', 'Git'],
    detail: 'I used Laravel to manage products and orders and integrated Stripe for checkout.',
  },
]

const nodes = [
  { label: 'Interface', icon: AppWindow },
  { label: 'Browser code', icon: CodeXml },
  { label: 'Back end', icon: Server },
  { label: 'Data', icon: Database },
  { label: 'Integration', icon: Workflow },
  { label: 'Tooling', icon: Boxes },
]

export default function Skills() {
  const { t } = useLanguage()
  const [active, setActive] = useState(0)
  const project = projects[active]
  const Icon = project.icon

  return (
    <section id="skills" className="wrap" aria-labelledby="skills-title">
      <h2 id="skills-title" className="ts-title">{t('Technical skills')}</h2>
      <div className="stackPicker" role="group" aria-label={t('Explore technologies by project')}>
        {projects.map(({ name }, index) => (
          <button key={name} aria-pressed={active === index} aria-controls="stackMap"
            onClick={() => setActive(index)}>{name}</button>
        ))}
      </div>
      <div id="stackMap" aria-live="polite" aria-atomic="true">
        <div className="circuit" key={project.name}>
          <svg className="traces" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
            {[1, -1].map(direction => (
              <g key={direction} transform={direction === 1 ? undefined : 'translate(1000 0) scale(-1 1)'}>
                <path pathLength="1" d="M500 130 H425 C365 130 375 50 305 50 H220"/>
                <path pathLength="1" d="M500 150 H220"/>
                <path pathLength="1" d="M500 170 H425 C365 170 375 250 305 250 H220"/>
              </g>
            ))}
          </svg>
          <h3><Icon size={38} strokeWidth={1.5} aria-hidden/>{project.name}</h3>
          {nodes.map(({ label, icon: Symbol }, index) => (
            <div key={label} className="node">
              <Symbol size={21} aria-hidden/>
              <div><small>{t(label)}</small><b>{t(project.tools[index])}</b></div>
            </div>
          ))}
        </div>
        <p>{t(project.detail)}</p>
      </div>
    </section>
  )
}
