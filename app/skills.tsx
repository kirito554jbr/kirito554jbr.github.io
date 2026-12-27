'use client'

import { useState } from 'react'
import { AppWindow, Database, Server, GitBranch } from 'lucide-react'

const layers = [
  { title: 'Front end', tools: 'Angular, React, TypeScript, JavaScript, HTML, CSS', icon: AppWindow, example: 'I build the recruitment interface at Simplon Maghreb with React and TypeScript.' },
  { title: 'Back end', tools: 'Java, Spring Boot, NestJS, PHP, Laravel, Symfony', icon: Server, example: 'I used Java and Spring Boot to connect stock, orders and deliveries in SupplyChainX.' },
  { title: 'Data', tools: 'PostgreSQL, MySQL, SQL, Prisma', icon: Database, example: 'I use Prisma to work with the recruitment platform’s PostgreSQL database.' },
  { title: 'Delivery', tools: 'Docker, Git, GitHub Actions, Jira, Scrum', icon: GitBranch, example: 'At Simplon Maghreb, I track tasks in Jira and use Docker and GitHub Actions for delivery.' },
]

export default function Skills() {
  const [active, setActive] = useState(0)
  return (
    <section id="skills" className="wrap">
      <h2 className="ts-title">Technical skills</h2>
      <div className="explorer">
        <div className="layers" aria-hidden="true">
          {layers.map(({title, icon: Icon}, index) => (
            <div key={title} className={index === active ? 'lit' : ''}><Icon strokeWidth={1.3}/></div>
          ))}
        </div>
        <div>
          {layers.map(({title, tools, icon: Icon}, index) => (
            <button key={title} aria-pressed={index === active} aria-controls="example"
              onClick={() => setActive(index)}>
              <Icon aria-hidden/>
              <span><b>{title}</b>{tools}</span>
            </button>
          ))}
          <div id="example" aria-live="polite"><p key={active}>{layers[active].example}</p></div>
        </div>
      </div>
    </section>
  )
}
