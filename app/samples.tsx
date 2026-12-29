'use client'
import { useLanguage } from './language'

import { useState } from 'react'
import { Boxes, Minus, Plus, ShoppingBag } from 'lucide-react'

import { materials } from './supplychainx/materials'

export function Inventory() {
  const { t } = useLanguage()
  const [low, setLow] = useState(false)
  return (
    <div className="preview inventory">
      <div className="panel">
        <div className="panelTitle"><Boxes/> {t("Stock overview")} <small>{t("Sample data")}</small></div>
        <div className="filters">
          <button aria-pressed={!low} onClick={() => setLow(false)}>{t("All items")}</button>
          <button aria-pressed={low} onClick={() => setLow(true)}>{t("Low stock")}</button>
        </div>
        <table>
          <thead><tr><th>{t("Product")}</th><th>{t("Units")}</th><th>{t("Status")}</th></tr></thead>
          <tbody key={String(low)}>{materials.filter(m => !low || m.stock <= m.minimum).map(({name: item, stock: count, minimum, unit}) => (
            <tr key={item}><td>{t(item)}</td><td>{count}{unit}</td>
              <td className={count <= minimum ? 'low' : 'good'}>{t(count <= minimum ? 'Low' : 'In stock')}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  )
}

export function Store() {
  const { t, fr } = useLanguage()
  const [quantity, setQuantity] = useState(1)
  return (
    <div className="preview store">
      <div className="panel">
        <div className="panelTitle"><ShoppingBag/> {t("Shopping bag")} <small>{t("Sample cart")}</small></div>
        <div className="product">
          <div className="swatch" aria-hidden="true"/>
          <div><b>{t("Canvas tote")}</b><br/>{t("Olive · $24 each")}</div>
          <div className="quantity">
            <button aria-label={t("Decrease quantity")} disabled={quantity === 0} onClick={() => setQuantity(q => q - 1)}><Minus size={14}/></button>
            {quantity}
            <button aria-label={t("Increase quantity")} onClick={() => setQuantity(q => q + 1)}><Plus size={14}/></button>
          </div>
        </div>
        <div className="total">{t("Subtotal")} <output aria-live="polite"><span key={quantity}>{new Intl.NumberFormat(fr ? 'fr-FR' : 'en-US', { style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol' }).format(quantity * 24)}</span></output></div>
      </div>
    </div>
  )
}


