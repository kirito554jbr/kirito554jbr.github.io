import Orbits from './orbits'
import Skills from './skills'
import Image from 'next/image'
import { Download, Mail } from 'lucide-react'
import Menu from './menu'
import Projects from './projects'

const email = 'aymen.jerbane05@gmail.com'
const cv = '/AYMEN_JEBRANE_CV.pdf'
export default function Portfolio() {
  return (
    <>
      <header id="top">
        <nav className="wrap" aria-label="Main">
          <a className="brand" href="#top" aria-label="Aymen Jebrane home">
            <Image src="/icon.svg" width={52} height={36} alt="" />
          </a>
          <Menu>
            <a href="#projects">Projects</a>
            <a href="#experience">Experience</a>
            <a href="#skills">Skills</a>
            <a href="#contact">Contact</a>
          </Menu>
          <a className="download" href={cv} download><Download size={17}/> Download CV</a>
        </nav>
      </header>
      <main>
        <div className="heroStage">
          <Orbits/>
          <section className="hero wrap">
            <h1 className="ts-title">
              <span>Aymen</span> <Image src="/aymen.jpg" alt="" width={300} height={300} preload/> <span>Jebrane</span>
            </h1>
            <h2>Full-stack developer</h2>
            <p>I build web apps with Java, Angular and React. At Simplon Maghreb, I’m the sole developer on a recruitment platform.</p>
            <div className="actions">
              <a className="ts-button" href="#projects"><span>View my work</span></a>
              <a href={'mailto:' + email}><Mail size={18}/> Email me</a>
            </div>
          </section>
        </div>
        <Projects/>
        <section className="wrap split" id="experience">
          <div className="career">
            <h2 className="ts-title">Experience</h2>
            <div className="projectCount ts-title"><span>20+</span> projects</div>
            <p>I moved from electrical studies to software development at YouCode. Since then, I’ve built tools for retail, logistics and recruitment.</p>
          </div>
          <div className="timeline">
            <article>
              <small>Oct 2026 to present · Internship</small>
              <h3>Simplon Maghreb</h3>
              <p>I handle the recruitment platform’s React interface, NestJS API and PostgreSQL database. I track the work in Jira and use Docker and GitHub Actions for delivery.</p>
            </article>
            <article>
              <small>May to July 2025 · Internship in Rabat</small>
              <h3>Comore Studio</h3>
              <p>I worked on a pharmacy management application using Symfony and PostgreSQL, with Docker for the development environment.</p>
            </article>
          </div>
        </section>
        <Skills/>
        <div className="qualifications">
          <section className="wrap education">
            <h2 className="ts-title">Education</h2>
            <article>
              <small>2024 to present</small>
              <h3>YouCode, UM6P</h3>
              <p>Full-stack development with Java and Angular in Youssoufia.</p>
            </article>
            <article>
              <small>2023 to 2024</small>
              <h3>ACT School</h3>
              <p>Communication and teamwork training.</p>
            </article>
            <article>
              <small>2022 to 2023</small>
              <h3>Jabir Ibn Hayan</h3>
              <p>Technical baccalaureate in electrical science and technology.</p>
            </article>
          </section>
          <section className="wrap languages">
            <h2 className="ts-title">Languages</h2>
            <div><b lang="ar" dir="rtl">مرحباً</b>Arabic · Native</div>
            <div><b className="ts-title">Hello</b>English · B1</div>
            <div><b className="ts-title" lang="fr">Bonjour</b>French · A2</div>
          </section>
        </div>
        <section id="contact" className="wrap">
          <h2 className="ts-title">Get in touch</h2>
          <a href={'mailto:' + email}>{email}</a>
        </section>
      </main>
      <footer className="wrap">
        <small>© {new Date().getFullYear()} Aymen Jebrane</small>
        <a href="https://github.com/kirito554jbr">GitHub</a>
        <a href="https://www.linkedin.com/in/aymen-jebrane/">LinkedIn</a>
        <a href={cv} download>Download CV</a>
        <a href="#top">Back to top</a>
      </footer>
    </>
  )
}
