'use client'

import { useEffect, useState } from 'react'
import { Bike, Check, RotateCcw, Truck } from 'lucide-react'
import { useLanguage } from '../language'
import { materials } from './materials'

export default function Planner() {
  const { fr, t } = useLanguage()
  const [batch, setBatch] = useState(10)
  useEffect(() => {
    const requested = Number(new URLSearchParams(location.search).get('batch'))
    if (Number.isInteger(requested) && requested >= 1 && requested <= 20) setBatch(requested)
  }, [])

  const [stock, setStock] = useState(() => materials.map(m => m.stock))
  const [lastOrder, setLastOrder] = useState<number[]>([])
  const lines = materials.map((item, i) => {
    const needed = batch * item.perBike
    return { ...item, needed, available: stock[i], missing: Math.max(0, needed - stock[i]) }
  })
  const capacity = Math.min(...lines.map(line => Math.floor(line.available / line.perBike)))
  const ready = capacity >= batch

  function replenish() {
    setLastOrder(lines.map(line => line.missing))
    setStock(lines.map(line => line.available + line.missing))
  }

  function reset() {
    setBatch(10)
    setStock(materials.map(m => m.stock))
    setLastOrder([])
  }

  return (
    <section className="planner" aria-label={fr ? 'Simulation de production' : 'Production simulation'}>
      <div className="batch">
        <div className="bikeTitle"><Bike size={30}/>{fr ? 'Vélo de ville' : 'City bike'}</div>
        <label htmlFor="batch">{fr ? 'Quantité à produire' : 'Planned batch'}</label>
        <output htmlFor="batch" className="ts-title">{batch}</output>
        <input id="batch" type="range" min="1" max="20" value={batch}
          onChange={event => { setBatch(event.target.valueAsNumber); setLastOrder([]) }}/>
        <div className="limits"><span>1</span><span>20</span></div>
        <div className="capacity" aria-live="polite">
          {fr ? 'Vélos réalisables' : 'Bikes ready to build'}
          <b>{Math.min(capacity, batch)} / {batch}</b>
        </div>
        <div className="fleet" aria-hidden="true">
          {Array.from({ length: batch }, (_, index) => (
            <Bike key={index} size={21} className={index < capacity ? 'built' : ''}/>
          ))}
        </div>
        <button className="reset" onClick={reset}><RotateCcw size={16}/>{fr ? 'Réinitialiser' : 'Reset demo'}</button>
      </div>
      <div className="parts">
        <h2>{fr ? 'Besoins en matières premières' : 'Material requirements'}</h2>
        <table>
          <thead><tr><th>{fr ? 'Pièce' : 'Part'}</th><th>Stock</th><th>{fr ? 'Besoin' : 'Needed'}</th><th>{fr ? 'Manque' : 'Short'}</th></tr></thead>
          <tbody>{lines.map(line => (
            <tr key={line.name}>
              <th scope="row">{t(line.name)}<small>{line.perBike}{line.unit} / {fr ? 'vélo' : 'bike'}</small></th>
              <td>{line.available}{line.unit}</td><td>{line.needed}{line.unit}</td>
              <td className={line.missing ? 'low' : 'good'}>{line.missing ? line.missing + line.unit : '0'}</td>
            </tr>
          ))}</tbody>
        </table>
        <div className="order" aria-live="polite">
          {ready ? <div className="good"><Check size={18}/>{fr ? 'Stock suffisant pour ce lot' : 'Enough stock for this batch'}</div> :
            <button onClick={replenish}><Truck size={18}/>{fr ? 'Commander les pièces manquantes' : 'Order missing parts'}</button>}
          <small>{lastOrder.length ? (fr ? 'Commande simulée · ' : 'Simulated order · ') + lastOrder.map((amount, i) => amount ? t(materials[i].name) + ' +' + amount + materials[i].unit : '').filter(Boolean).join(' · ')
            : fr ? 'Données fictives. Aucune commande réelle.' : 'Sample inventory. No real orders are sent.'}</small>
        </div>
      </div>
    </section>
  )
}
