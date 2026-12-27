'use client'

import { useState } from 'react'
import { Boxes, Minus, Plus, ShoppingBag } from 'lucide-react'

const stock = [
  ['Cable reels', 126], ['Steel brackets', 8], ['Copper tubing', 54], ['Safety gloves', 6],
] as const

export function Inventory() {
  const [low, setLow] = useState(false)
  return (
    <div className="preview inventory">
      <div className="panel">
        <div className="panelTitle"><Boxes/> Stock overview <small>Sample data</small></div>
        <div className="filters">
          <button aria-pressed={!low} onClick={() => setLow(false)}>All items</button>
          <button aria-pressed={low} onClick={() => setLow(true)}>Low stock</button>
        </div>
        <table>
          <thead><tr><th>Product</th><th>Units</th><th>Status</th></tr></thead>
          <tbody key={String(low)}>{stock.filter(([, count]) => !low || count < 10).map(([item, count]) => (
            <tr key={item}><td>{item}</td><td>{count}</td>
              <td className={count < 10 ? 'low' : 'good'}>{count < 10 ? 'Low' : 'In stock'}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  )
}

export function Store() {
  const [quantity, setQuantity] = useState(1)
  return (
    <div className="preview store">
      <div className="panel">
        <div className="panelTitle"><ShoppingBag/> Shopping bag <small>Sample cart</small></div>
        <div className="product">
          <div className="swatch" aria-hidden="true"/>
          <div><b>Canvas tote</b><br/>Olive · $24 each</div>
          <div className="quantity">
            <button aria-label="Decrease quantity" disabled={quantity === 0} onClick={() => setQuantity(q => q - 1)}><Minus size={14}/></button>
            {quantity}
            <button aria-label="Increase quantity" onClick={() => setQuantity(q => q + 1)}><Plus size={14}/></button>
          </div>
        </div>
        <div className="total">Subtotal <output aria-live="polite"><span key={quantity}>${quantity * 24}.00</span></output></div>
      </div>
    </div>
  )
}


