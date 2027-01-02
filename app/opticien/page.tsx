'use client'

import { useEffect, useState } from 'react'
import { CalendarDays, Check, Glasses } from 'lucide-react'
import Demo, { useSample } from '../demo'
import { demos } from '../demo-data'
import { useLanguage } from '../language'
import '../retail.css'

const frames = [
  {
    name: 'Atlas',
    shape: ['Square', 'Carrée'],
    path: 'M37 50 Q47 40 116 42 Q175 42 191 57 Q196 73 184 120 Q177 146 113 146 Q53 145 47 124 Q34 64 37 50 Z',
  },
  { name: 'Médina', shape: ['Round', 'Ronde'], path: 'M48 80 C53 13 188 14 189 83 C192 178 51 184 48 80 Z' },
  { name: 'Bahia', shape: ['Cat-eye', 'Papillon'], path: 'M27 37 Q134 27 191 65 Q196 142 124 145 Q58 151 42 91 Z' },
]
const finishes = [
  ['#26232c', 'Onyx', 'Onyx'],
  ['#884522', 'Amber', 'Ambre'],
  ['#306563', 'Jade', 'Jade'],
]
const times = ['09:30', '11:00', '14:30', '16:00']
type Fitting = { frame: number; finish: number; date: string; time: string }
const initial: Fitting = { frame: 0, finish: 0, date: '', time: '' }

function Eyewear({ frame, finish }: Pick<Fitting, 'frame' | 'finish'>) {
  const color = finishes[finish][0]
  return (
    <svg viewBox="0 0 440 200" aria-hidden="true" className="eyewear">
      <defs>
        <linearGradient id="glass" x2=".4" y2="1">
          <stop stopColor="#bbb3cc" stopOpacity=".58" />
          <stop offset=".47" stopColor="white" stopOpacity=".38" />
          <stop offset="1" stopColor="#b97b89" stopOpacity=".16" />
        </linearGradient>
        <linearGradient id="acetate" x2=".1" y2="1">
          <stop stopColor={color} />
          <stop offset=".18" stopColor={color} stopOpacity=".83" />
          <stop offset=".45" stopColor={color} />
          <stop offset="1" stopColor={color} stopOpacity=".9" />
        </linearGradient>
        <clipPath id="lens">
          <path d={frames[frame].path} />
        </clipPath>
      </defs>
      {[false, true].map((reverse) => (
        <g key={String(reverse)} transform={reverse ? 'translate(440 0) scale(-1 1)' : undefined}>
          <path
            d="M37 62 L262 90 Q280 92 300 112"
            fill="none"
            stroke={color}
            strokeWidth="9"
            strokeLinecap="round"
            opacity=".72"
          />
          <path
            d={frames[frame].path}
            fill="url(#glass)"
            stroke="url(#acetate)"
            strokeWidth={frame === 1 ? 7 : 13}
            strokeLinejoin="round"
          />
          <g clipPath="url(#lens)" fill="#fff" opacity=".35" transform="translate(0 1)">
            <path d="M102 37h26L43 146H17z M143 37h8L66 146h-8z" />
          </g>
          <path d="M188 72 Q204 56 221 60" fill="none" stroke={color} strokeWidth="9" />
          <rect x={frame === 1 ? 37 : 27} y="52" width="21" height="15" rx="4" fill={color} />
          <rect x={frame === 1 ? 41 : 31} y="57" width="11" height="4" rx="2" fill="#f8d19b" />
        </g>
      ))}
    </svg>
  )
}

function nextDays() {
  const result: string[] = []
  const date = new Date()
  date.setHours(12, 0, 0, 0)
  while (result.length < 5) {
    date.setDate(date.getDate() + 1)
    if (date.getDay() !== 0 && date.getDay() !== 6) result.push(date.toISOString())
  }
  return result
}

export default function Opticien() {
  const { fr } = useLanguage()
  const [booking, save] = useSample<Fitting | null>('demo.opticien.v1', null)
  const [editing, setEditing] = useState(false)
  const [dates, setDates] = useState<string[]>([])
  const [draft, setDraft] = useState(initial)
  useEffect(() => {
    setDates(nextDays())
  }, [])
  const current = booking && !editing ? booking : draft
  const { frame, finish, date, time } = current
  const locale = fr ? 'fr-FR' : 'en-GB'
  const model = frames[frame]
  const confirmed = booking && !editing
  function reset() {
    save(null)
    setEditing(false)
    setDraft(initial)
  }
  function change(update: Partial<Fitting>) {
    setDraft({ ...current, ...update })
    setEditing(true)
  }
  return (
    <Demo
      name={demos[3].name}
      reset={reset}
      stack="Laravel · JavaScript · Stripe"
      repos={{ 'Source code': 'L-OPTICIEN-CREATEUR' }}
      intro={
        fr
          ? 'Choisissez une monture et réservez un essayage fictif. Aucun rendez-vous réel ne sera pris.'
          : 'Choose a frame and schedule a sample fitting. No real appointment will be made.'
      }
      about={
        fr
          ? 'J’ai réuni le catalogue de lunettes, le panier et la prise de rendez-vous dans une application Laravel. Ici, vous pouvez modifier ou annuler un essayage.'
          : 'I built a Laravel storefront that connects the eyewear catalog, shopping cart and appointment calendar. This demo lets you book, reschedule or cancel a fitting.'
      }
    >
      <div className="opticalLayout">
        <div className="frameStudio">
          <h2>
            <Glasses />
            {fr ? 'Montures' : 'Frames'}
          </h2>
          <div className="frameStage">
            <Eyewear key={frame} frame={frame} finish={finish} />
          </div>
          <div className="frameInfo">
            <b>{model.name}</b>
            <span>
              {model.shape[Number(fr)]} · {finishes[finish][fr ? 2 : 1]}
            </span>
          </div>
          <div className="frameChoices" aria-label={fr ? 'Modèle' : 'Model'} role="group">
            {frames.map((item, i) => (
              <button key={i} aria-pressed={frame === i} onClick={() => change({ frame: i })}>
                {item.name}
              </button>
            ))}
          </div>
          <div className="finishChoices" role="group" aria-label={fr ? 'Couleur' : 'Color'}>
            {finishes.map(([color, en, french], i) => (
              <button key={i} aria-pressed={finish === i} onClick={() => change({ finish: i })}>
                <i style={{ background: color }} />
                {fr ? french : en}
              </button>
            ))}
          </div>
        </div>
        <div className="fitting">
          {confirmed ? (
            <div className="receipt" role="status">
              <Check size={34} />
              <h2>{fr ? 'Essayage simulé confirmé' : 'Sample fitting confirmed'}</h2>
              <p>
                {new Date(date).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })} · {time}
              </p>
              <p>
                {model.name} · {finishes[finish][fr ? 2 : 1]}
              </p>
              <button
                className="primaryAction"
                onClick={() => change({ date: dates.includes(date) ? date : '', time: '' })}
              >
                {fr ? 'Modifier le créneau' : 'Reschedule'}
              </button>
              <button
                onClick={() => {
                  setDraft({ ...current, date: '', time: '' })
                  save(null)
                }}
              >
                {fr ? 'Annuler le rendez-vous' : 'Cancel appointment'}
              </button>
            </div>
          ) : (
            <>
              <h2>
                <CalendarDays />
                {fr ? 'Essayage en boutique' : 'In-store fitting'}
              </h2>
              <h3>{fr ? 'Choisir le jour' : 'Choose a day'}</h3>
              <div className="fittingDays">
                {dates.map((day) => (
                  <button
                    key={day}
                    aria-pressed={date === day}
                    aria-label={new Date(day).toLocaleDateString(locale, { dateStyle: 'full' })}
                    onClick={() => change({ date: day, time: '' })}
                  >
                    {new Date(day).toLocaleDateString(locale, { weekday: 'short' })}
                    <strong>{new Date(day).getDate()}</strong>
                    {new Date(day).toLocaleDateString(locale, { month: 'short' })}
                  </button>
                ))}
              </div>
              <h3>{fr ? 'Choisir l’heure' : 'Choose a time'}</h3>
              <div className="fittingSlots">
                {times.map((slot) => (
                  <button
                    key={slot}
                    disabled={!date}
                    aria-pressed={slot === time}
                    onClick={() => change({ time: slot })}
                  >
                    {slot}
                  </button>
                ))}
              </div>
              <button
                className="primaryAction"
                disabled={!date || !time}
                onClick={() => {
                  save(current)
                  setEditing(false)
                }}
              >
                {booking
                  ? fr
                    ? 'Enregistrer les modifications'
                    : 'Save changes'
                  : fr
                    ? 'Confirmer l’essayage fictif'
                    : 'Confirm sample fitting'}
              </button>
              {booking && (
                <button className="discard" onClick={() => setEditing(false)}>
                  {fr ? 'Ignorer les modifications' : 'Discard changes'}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </Demo>
  )
}
