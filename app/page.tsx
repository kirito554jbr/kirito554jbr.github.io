'use client'
import { useLanguage, LanguageButton } from './language'
import Waves from './waves'
import Skills from './skills'
import Image from 'next/image'
import { Download, Mail } from 'lucide-react'
import Menu from './menu'
import Projects from './projects'
import Journey from './journey'

const email = 'aymen.jerbane05@gmail.com'
const cv = '/AYMEN_JEBRANE_CV.pdf'
export default function Portfolio() {
  const { t } = useLanguage()
  return (
    <>
      <Waves/>
      <header id="top">
        <nav className="wrap" aria-label={t("Main")}>
          <a className="brand" href="#top" aria-label={t("Aymen Jebrane home")}>
            <Image src="/icon.svg" width={52} height={36} alt="" />
          </a>
          <Menu>
            <a href="#projects">{t("Projects")}</a>
            <a href="#experience">{t("Experience")}</a>
            <a href="#skills">{t("Skills")}</a>
            <a href="#contact">Contact</a>
          </Menu>
          <LanguageButton/>
          <a className="download" href={cv} download><Download size={17}/> {t("Download CV")}</a>
        </nav>
      </header>
      <main>
        <section className="hero wrap">
          <h1 className="ts-title">
            <span>Aymen</span> <Image src="/aymen.jpg" alt="" width={300} height={300} preload/> <span>Jebrane</span>
          </h1>
          <h2>{t("Full-stack developer")}</h2>
          <p>{t("I build web apps with Java, Angular and React. At Simplon Maghreb, I’m the sole developer on a recruitment platform.")}</p>
          <div className="actions">
            <a className="ts-button" href="#projects"><span>{t("View my work")}</span></a>
            <a href={'mailto:' + email}><Mail size={18}/> {t("Email me")}</a>
          </div>
        </section>
        <Journey/>
        <Projects/>
        <section className="wrap split" id="experience">
          <div className="career">
            <h2 className="ts-title">{t("Experience")}</h2>
            <div className="projectCount ts-title"><span>20+</span> {t("projects")}</div>
            <p>{t("I moved from electrical studies to software development at YouCode. Since then, I’ve built tools for retail, logistics and recruitment.")}</p>
          </div>
          <div className="timeline">
            <article>
              <small>{t("Oct 2026 to present · Internship")}</small>
              <h3>Simplon Maghreb</h3>
              <p>{t("I handle the recruitment platform’s React interface, NestJS API and PostgreSQL database. I track the work in Jira and use Docker and GitHub Actions for delivery.")}</p>
            </article>
            <article>
              <small>{t("May to July 2025 · Internship in Rabat")}</small>
              <h3>Comore Studio</h3>
              <p>{t("I worked on a pharmacy management application using Symfony and PostgreSQL, with Docker for the development environment.")}</p>
            </article>
          </div>
        </section>
        <Skills/>
        <div className="qualifications">
          <section className="wrap education">
            <h2 className="ts-title">{t("Education")}</h2>
            <article>
              <small>{t("2024 to present")}</small>
              <h3>YouCode, UM6P</h3>
              <p>{t("At the Youssoufia campus, I turn project briefs into full-stack web applications with Java and Angular, and more. I research solutions independently, build features with teammates and refine my code after project reviews.")}</p>
            </article>
            <article>
              <small>{t("2023 to 2024")}</small>
              <h3>ACT School</h3>
              <p>{t("Theatre, public speaking and group activities focused on listening and teamwork.")}</p>
            </article>
            <article>
              <small>{t("2022 to 2023")}</small>
              <h3>Jabir Ibn Hayan</h3>
              <p>{t("Technical baccalaureate in electrical science and technology.")}</p>
            </article>
          </section>
          <section className="wrap languages">
            <h2 className="ts-title">{t("Languages")}</h2>
            <div><b lang="ar" dir="rtl">مرحباً</b>{t("Arabic · Native")}</div>
            <div><b className="ts-title" lang="en">Hello</b>{t("English · B1")}</div>
            <div><b className="ts-title" lang="fr">Bonjour</b>{t("French · A2")}</div>
          </section>
        </div>
        <section id="contact" className="wrap">
          <h2 className="ts-title">{t("Get in touch")}</h2>
          <a href={'mailto:' + email}>{email}</a>
        </section>
      </main>
      <footer className="wrap">
        <small>© {new Date().getFullYear()} Aymen Jebrane</small>
        <a href="https://github.com/kirito554jbr">GitHub</a>
        <a href="https://www.linkedin.com/in/aymen-jebrane/">LinkedIn</a>
        <a href={cv} download>{t("Download CV")}</a>
        <a href="#top">{t("Back to top")}</a>
      </footer>
    </>
  )
}
