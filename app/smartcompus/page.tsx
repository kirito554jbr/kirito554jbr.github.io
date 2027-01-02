'use client'

import { useState } from 'react'
import { CalendarDays, Users, Check, MapPin, X } from 'lucide-react'
import Demo, { useSample } from '../demo'
import { days } from '../demo-data'
import { useLanguage } from '../language'

const students = ['Inès Amrani', 'Yassine Alaoui', 'Salma Bennani', 'Mehdi Idrissi', 'Nora Saidi']
const times = ['09:00', '14:00']
const example: Record<number, number[]> = { 0: [1], 3: [0, 4] }

export default function SmartCompus() {
  const { fr, t } = useLanguage()
  const [session, setSession] = useState(0)
  const [register, record] = useSample('demo.smartcompus.v1', example)
  const day = Math.floor(session / 2)
  const slot = session % 2
  const absent = register[session] ?? []
  const recorded = Object.keys(register).length
  const present = students.length - absent.length
  function setAbsent(next: number[]) {
    record({ ...register, [session]: next })
  }
  return (
    <Demo
      name="SmartCompus"
      intro={
        fr
          ? 'Choisissez un cours, vérifiez la salle et faites l’appel pour le groupe.'
          : 'Pick a class, check the room and take attendance for the group.'
      }
      reset={() => {
        record(example)
        setSession(0)
      }}
      stack="Angular · Spring Boot · MySQL"
      about={
        fr
          ? 'J’ai relié le planning aux cours et aux salles. Les enseignants peuvent enregistrer les absences et les étudiants consulter leur emploi du temps et leurs absences.'
          : 'I linked the timetable to courses and rooms. Teachers can record absences, and students can check their schedules and attendance records.'
      }
      repos={{ 'Front end': 'SmartCompus-FrontEnd', 'Back end': 'SmartCompus' }}
    >
      <div className="registerLayout">
        <div className="classSchedule">
          <h2>
            <CalendarDays />
            {fr ? 'Emploi du temps' : 'Weekly timetable'}
          </h2>
          <div className="dayPicker">
            {days.map(([name], i) => (
              <button key={name} onClick={() => setSession(i * 2)} aria-pressed={day === i}>
                {t(name)}
              </button>
            ))}
          </div>
          <div className="lessons">
            {times.map((time, i) => {
              const id = day * 2 + i
              return (
                <button key={time} aria-pressed={i === slot} onClick={() => setSession(id)}>
                  <time>{time}</time>
                  <b>{t(days[day][1 + 2 * i])}</b>
                  <span>
                    <MapPin size={14} />
                    {t(days[day][2 + 2 * i])}
                  </span>
                  {register[id] && (
                    <small>
                      <Check size={14} />
                      {students.length - register[id].length}/{students.length}
                    </small>
                  )}
                </button>
              )
            })}
          </div>
          <div className="weekTotal">
            <progress
              value={recorded}
              max={days.length * 2}
              aria-label={fr ? 'Appels effectués' : 'Registers completed'}
            />
            {fr ? recorded + ' appels sur 10 effectués' : 'Attendance taken for ' + recorded + ' of 10 classes'}
          </div>
        </div>
        <div className="classRoster">
          <h2>
            <Users />
            {fr ? 'Présences' : 'Attendance'}
          </h2>
          <p aria-live="polite">
            {t(days[day][1 + 2 * slot])} · {times[slot]} · {t(days[day][2 + 2 * slot])}
          </p>
          {students.map((name, i) => {
            const away = absent.includes(i)
            return (
              <div className="studentRow" key={name}>
                <b>{name}</b>
                <button
                  aria-label={(fr ? 'Absence de ' : 'Absent · ') + name}
                  aria-pressed={away}
                  onClick={() => setAbsent(away ? absent.filter((id) => id !== i) : [...absent, i])}
                >
                  {away ? <X size={16} /> : <Check size={16} />}
                  {away ? 'Absent' : fr ? 'Présent' : 'Present'}
                </button>
              </div>
            )
          })}
          <div className="registerTotal">
            <output>
              {present}/{students.length} {fr ? 'en classe' : 'present'}
            </output>
            <button
              className="primaryAction"
              onClick={() => setAbsent([])}
              disabled={!!register[session] && !absent.length}
            >
              <Check size={16} />
              {fr ? 'Tous présents' : 'Mark all present'}
            </button>
          </div>
        </div>
      </div>
    </Demo>
  )
}
