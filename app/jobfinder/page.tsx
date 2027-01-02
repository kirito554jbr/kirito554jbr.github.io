'use client'

import { useState } from 'react'
import { Bookmark, BriefcaseBusiness, Check, Search, MapPin, Plus, Trash2 } from 'lucide-react'
import Demo, { useSample } from '../demo'
import { useLanguage } from '../language'

const roles = [
  ['Angular developer', 'Développeur Angular', 'Atlas Cloud', 'Casablanca', 'Angular · RxJS · TypeScript'],
  ['Java engineer', 'Ingénieur Java', 'Riad Labs', 'Rabat', 'Java · Spring Boot · SQL'],
  ['Full-stack developer', 'Développeur full-stack', 'Sirocco', 'Marrakech', 'React · Node.js · PostgreSQL'],
  ['Frontend developer', 'Développeur front-end', 'Medina Studio', 'Rabat', 'Angular · Sass · Figma'],
  ['Java backend developer', 'Développeur back-end Java', 'Atlas Cloud', 'Casablanca', 'Java · Kafka · Docker'],
  ['Full-stack engineer', 'Ingénieur full-stack', 'Palm Systems', 'Tanger', 'Laravel · Vue.js · MySQL'],
]
type Application = { status: number; note: string }
type SearchState = { saved: number[]; applications: Record<number, Application> }
const empty: SearchState = { saved: [], applications: {} }

export default function JobFinder() {
  const { fr } = useLanguage()
  const [data, update] = useSample('demo.jobfinder.v1', empty)
  const { saved, applications } = data
  const [query, search] = useState('')
  const [city, locate] = useState('')
  const [tab, browse] = useState(0)
  const statuses = fr ? ['En attente', 'Accepté', 'Refusé'] : ['Pending', 'Accepted', 'Rejected']
  const tabs = fr ? ['Offres', 'Favoris', 'Candidatures'] : ['Find jobs', 'Saved', 'Applications']
  const counts = [roles.length, saved.length, Object.keys(applications).length]
  function changeTab(i: number) {
    browse(i)
    search('')
    locate('')
  }
  function edit(id: number, changes: Partial<Application>) {
    update({ ...data, applications: { ...applications, [id]: { ...applications[id], ...changes } } })
  }
  const matches = roles
    .map((_, i) => i)
    .filter((i) => {
      if (tab === 2) return !!applications[i]
      if (tab === 1 && !saved.includes(i)) return false
      return (
        (city === '' || city === roles[i][3]) &&
        roles[i].slice(0, 2).some((title) => title.toLowerCase().includes(query.trim().toLowerCase()))
      )
    })
  counts[tab] = matches.length
  return (
    <Demo
      name="JobFinder"
      intro={
        fr
          ? 'Trouvez un poste, gardez vos favoris et suivez vos candidatures. Aucun dossier ne sera envoyé.'
          : 'Find a role, save it and track your application. Nothing is sent to an employer.'
      }
      reset={() => {
        changeTab(0)
        update(empty)
      }}
      stack="Angular · TypeScript · NgRx"
      about={
        fr
          ? 'J’ai regroupé les offres de plusieurs API dans une recherche par titre et lieu. NgRx gère les favoris et évite les doublons. Chaque candidature a son propre statut et ses notes.'
          : 'I brought listings from external APIs into one search by title and location. NgRx manages favorites and prevents duplicates. Each application has its own status and notes.'
      }
      repos={{ 'Source code': 'JobFinder' }}
    >
      <div className="jobTabs">
        {tabs.map((label, i) => (
          <button key={i} aria-pressed={i === tab} onClick={() => changeTab(i)}>
            {label}
            <span>{counts[i]}</span>
          </button>
        ))}
      </div>
      {tab !== 2 && (
        <div className="jobSearch">
          <label>
            <Search size={19} />
            <input
              type="search"
              value={query}
              onChange={(e) => search(e.target.value)}
              aria-label={fr ? 'Intitulé du poste' : 'Job title'}
              placeholder={fr ? 'Rechercher par titre' : 'Search by job title'}
            />
          </label>
          <label>
            <MapPin size={18} />
            <select aria-label={fr ? 'Ville' : 'City'} value={city} onChange={(e) => locate(e.target.value)}>
              <option value="">{fr ? 'Toutes les villes' : 'All cities'}</option>
              {[...new Set(roles.map((job) => job[3]))].map((place) => (
                <option key={place}>{place}</option>
              ))}
            </select>
          </label>
        </div>
      )}
      {!matches.length && (
        <div className="noJobs" role="status">
          <BriefcaseBusiness />
          {query || city
            ? fr
              ? 'Aucune offre avec ces critères.'
              : 'No jobs match those filters.'
            : tab === 1
              ? fr
                ? 'Ajoutez une offre aux favoris pour la retrouver ici.'
                : 'Bookmark a job to see it here.'
              : fr
                ? 'Suivez une offre pour ajouter une note et un statut.'
                : 'Track a job to add a note and set its status.'}
          <button onClick={() => changeTab(0)}>{fr ? 'Voir les offres' : 'Browse all jobs'}</button>
        </div>
      )}
      {matches.map((id) => {
        const [en, french, company, place, skills] = roles[id]
        const title = fr ? french : en
        const favorite = saved.includes(id)
        const application = applications[id]
        return (
          <article className="jobRow" key={id}>
            <div className="jobIdentity">
              <span aria-hidden>{company[0]}</span>
              <div>
                <h2>{title}</h2>
                <p>
                  {company} · {place}
                </p>
              </div>
            </div>
            {tab !== 2 ? (
              <>
                <small>{skills}</small>
                <div className="jobActions">
                  <button
                    className="markJob"
                    aria-pressed={favorite}
                    aria-label={(fr ? 'Favori · ' : 'Save · ') + title}
                    onClick={() =>
                      update({ ...data, saved: favorite ? saved.filter((i) => i !== id) : [...saved, id] })
                    }
                  >
                    <Bookmark size={19} fill={favorite ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    className="trackJob"
                    onClick={() => {
                      if (!application) edit(id, { status: 0, note: '' })
                      changeTab(2)
                    }}
                  >
                    {application ? <Check size={16} /> : <Plus size={16} />}
                    {application ? (fr ? 'Suivie' : 'Tracking') : fr ? 'Suivre' : 'Track job'}
                  </button>
                </div>
              </>
            ) : (
              <div className="jobTracking">
                <select
                  aria-label={(fr ? 'Statut · ' : 'Status · ') + title}
                  value={application.status}
                  onChange={(e) => edit(id, { status: Number(e.target.value) })}
                >
                  {statuses.map((status, i) => (
                    <option key={i} value={i}>
                      {status}
                    </option>
                  ))}
                </select>
                <input
                  value={application.note}
                  maxLength={200}
                  placeholder={fr ? 'Ajouter une note' : 'Add a note'}
                  aria-label={'Note · ' + title}
                  onChange={(e) => edit(id, { note: e.target.value })}
                />
                <button
                  aria-label={(fr ? 'Retirer · ' : 'Remove · ') + title}
                  onClick={() => {
                    const next = { ...applications }
                    delete next[id]
                    update({ ...data, applications: next })
                  }}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            )}
          </article>
        )
      })}
    </Demo>
  )
}
