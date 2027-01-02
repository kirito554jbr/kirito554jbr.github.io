'use client'

import { useState } from 'react'
import { Check, Minus, Plus, Search, ShoppingBag, Trash2 } from 'lucide-react'
import Demo, { useSample } from '../demo'
import { demos } from '../demo-data'
import { useLanguage } from '../language'
import '../retail.css'

const goods = [
  { en: 'Canvas tote', fr: 'Sac en toile', price: 24, stock: 6, shade: '#e2d9b9' },
  { en: 'Mint tea', fr: 'Thé à la menthe', price: 9, stock: 8, shade: '#c3d6b4' },
  { en: 'Ceramic bowl', fr: 'Bol en céramique', price: 18, stock: 4, shade: '#dec8b6' },
  { en: 'Orange blossom honey', fr: 'Miel de fleur d’oranger', price: 16, stock: 5, shade: '#f0d4a6' },
]

function ProductArt({ id }: { id: number }) {
  return (
    <svg className="productArt" viewBox="0 0 160 112" aria-hidden>
      <defs>
        <linearGradient id={'gloss' + id}>
          <stop stopOpacity=".19" />
          <stop offset=".34" stopColor="#fff" stopOpacity=".17" />
          <stop offset=".73" stopOpacity="0" />
          <stop offset="1" stopOpacity=".28" />
        </linearGradient>
      </defs>
      <ellipse cx="82" cy="99" rx={id === 2 ? 43 : 34} ry="5" opacity=".13" />
      {id === 0 && (
        <>
          <path d="M64 44Q63 10 80 10T96 44" stroke="#394132" strokeWidth="6" fill="none" />
          <path d="M48 34H112L118 94Q80 104 42 94Z" fill="#65774d" />
          <path d="M48 34H112L118 94Q80 104 42 94Z" fill="url(#gloss0)" />
          <path d="M49 38H111M47 90Q80 96 113 90" fill="none" stroke="#c3c999" strokeDasharray="2 2" />
          <path d="M61 49V31Q61 12 80 12T99 31V49" stroke="#a5ae7a" strokeWidth="5" fill="none" />
          <path d="M65 69L80 54L95 69L80 84Z M73 69L80 62L87 69L80 76Z" fillRule="evenodd" fill="#f8eeca" />
        </>
      )}
      {id === 1 && (
        <>
          <rect x="51" y="19" width="58" height="80" rx="6" fill="#184b42" />
          <rect x="51" y="19" width="58" height="80" rx="6" fill="url(#gloss1)" />
          <rect x="50" y="14" width="60" height="13" rx="4" fill="#99713b" />
          <ellipse cx="80" cy="15" rx="30" ry="4" fill="#dfbc71" />
          <path d="M52 34H108M52 88H108" stroke="#dfbc71" strokeWidth="2" />
          <ellipse cx="80" cy="61" rx="20" ry="22" fill="#f0e6bb" />
          <path
            d="M80 76V60Q80 50 93 46Q94 60 82 62V68Q92 57 95 61Q93 73 82 72V76ZM80 66Q65 64 66 51Q79 55 80 66"
            fill="#397047"
          />
        </>
      )}
      {id === 2 && (
        <>
          <path d="M58 89H102V98H58Z" fill="#32455e" />
          <path d="M24 47H136Q131 93 80 95Q29 93 24 47" fill="#faf3e1" />
          <path d="M24 47H136Q131 93 80 95Q29 93 24 47" fill="url(#gloss2)" />
          <ellipse cx="80" cy="46" rx="56" ry="15" fill="#dfd6c4" stroke="#32455e" strokeWidth="4" />
          <ellipse cx="80" cy="47" rx="42" ry="8" fill="none" stroke="#5a798a" strokeWidth="2" />
          <path d="M32 63Q80 78 128 63M46 81Q80 91 114 81" stroke="#32455e" fill="none" strokeWidth="3" />
          {[48, 64, 80, 96, 112].map((x) => (
            <path
              key={x}
              transform={'translate(' + x + ' ' + (78 - Math.abs(x - 80) * 0.17) + ')'}
              d="M-6 0L0 -6L6 0L0 6Z"
              fill="#31727d"
            />
          ))}
        </>
      )}
      {id === 3 && (
        <>
          <rect x="49" y="29" width="62" height="70" rx="11" fill="#b25a13" />
          <rect x="49" y="29" width="62" height="70" rx="11" fill="url(#gloss3)" />
          <rect x="51" y="19" width="58" height="14" rx="4" fill="#62442c" />
          <ellipse cx="80" cy="20" rx="29" ry="4" fill="#865f3b" />
          <path d="M54 49Q80 54 106 49V83Q80 88 54 83Z" fill="#fceec5" />
          <path d="M80 54L92 61V74L80 81L68 74V61Z" fill="#e6a32f" />
          <path d="M80 59Q69 74 80 75Q91 74 80 59" fill="#984f20" />
        </>
      )}
    </svg>
  )
}

type Cart = Record<number, number>
type Shop = { cart: Cart; order: Cart | null }
const empty: Shop = { cart: {}, order: null }
export default function YouShop() {
  const { fr } = useLanguage()
  const [{ cart, order }, save] = useSample<Shop>('demo.youshop.v1', empty)
  const [query, search] = useState('')
  const [review, setReview] = useState(false)
  const basket = order ?? cart
  const items = goods.map((_, i) => i).filter((id) => basket[id] > 0)
  const count = items.reduce((sum, id) => sum + basket[id], 0)
  const total = items.reduce((sum, id) => sum + basket[id] * goods[id].price, 0)
  const price = (value: number) => (fr ? value + ' $' : '$' + value)
  const label = (id: number) => (fr ? goods[id].fr : goods[id].en)
  const normalize = (text: string) =>
    text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  const found = goods.map((_, i) => i).filter((id) => normalize(label(id)).includes(normalize(query.trim())))
  function quantity(id: number, value: number) {
    const next = { ...cart }
    if (value > 0) next[id] = Math.min(value, goods[id].stock)
    else delete next[id]
    save({ order: null, cart: next })
  }
  function reset() {
    save(empty)
    search('')
    setReview(false)
  }
  return (
    <Demo
      name={demos[4].name}
      reset={reset}
      stack="Laravel · JavaScript · Stripe"
      repos={{ 'Source code': 'YouShope_V1.0' }}
      intro={
        fr
          ? 'Parcourez le marché et testez la commande. Aucun paiement ni envoi réel.'
          : 'Browse the market and try checkout. No payment or shipping is involved.'
      }
      about={
        fr
          ? 'J’ai développé le catalogue, le panier et le suivi des commandes dans Laravel. Le projet utilise Stripe pour les paiements. Cette démo calcule les totaux dans le navigateur.'
          : 'I built the product catalog, cart and order tracking in Laravel. The full project uses Stripe for payments. This demo calculates totals in the browser.'
      }
    >
      <div className="marketLayout">
        <div className="catalogue">
          <label className="marketSearch">
            <Search size={19} />
            <input
              type="search"
              aria-label={fr ? 'Rechercher un produit' : 'Search products'}
              placeholder={fr ? 'Rechercher un produit' : 'Search products'}
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <div className="marketGoods">
            {found.map((id) => {
              const item = goods[id]
              const full = cart[id] === item.stock
              return (
                <button
                  className="marketItem"
                  key={id}
                  disabled={full || !!order || review}
                  aria-label={(fr ? 'Ajouter · ' : 'Add · ') + label(id)}
                  onClick={() => quantity(id, (cart[id] || 0) + 1)}
                >
                  <span style={{ background: item.shade }}>
                    <ProductArt id={id} />
                    {basket[id] && <strong className="bagCount">× {basket[id]}</strong>}
                  </span>
                  <b>{label(id)}</b>
                  <span>
                    {price(item.price)}
                    {review || order ? null : full ? (
                      <small>{fr ? 'Stock atteint' : 'Stock limit'}</small>
                    ) : (
                      <Plus size={17} />
                    )}
                  </span>
                </button>
              )
            })}
          </div>
          {!found.length && (
            <div className="noJobs" role="status">
              {fr ? 'Aucun produit trouvé.' : 'No products found.'}
              <button onClick={() => search('')}>{fr ? 'Tout afficher' : 'Show all'}</button>
            </div>
          )}
        </div>
        <div className="marketBag">
          <h2 aria-live="polite">
            {order ? <Check /> : <ShoppingBag />}
            {order
              ? fr
                ? 'Commande simulée confirmée'
                : 'Sample order confirmed'
              : review
                ? fr
                  ? 'Vérifier la commande'
                  : 'Review order'
                : fr
                  ? 'Panier'
                  : 'Shopping bag'}
            <output aria-live="polite">{count}</output>
          </h2>
          {!count && (
            <p className="emptyBag">
              {fr ? 'Sélectionnez un produit pour l’ajouter au panier.' : 'Choose a product to add it to your bag.'}
            </p>
          )}
          {items.map((id) => (
            <div key={id} className="bagLine">
              <div>
                <b>{label(id)}</b>
                <small>
                  {price(goods[id].price)} × {basket[id]}
                </small>
              </div>
              {!review && !order && (
                <div className="itemCounter">
                  <button
                    aria-label={(fr ? 'Retirer · ' : 'Decrease · ') + label(id)}
                    onClick={() => quantity(id, basket[id] - 1)}
                  >
                    {basket[id] === 1 ? <Trash2 size={16} /> : <Minus size={16} />}
                  </button>
                  {basket[id]}
                  <button
                    aria-label={(fr ? 'Augmenter · ' : 'Increase · ') + label(id)}
                    disabled={basket[id] >= goods[id].stock}
                    onClick={() => quantity(id, basket[id] + 1)}
                  >
                    <Plus size={16} />
                  </button>
                </div>
              )}
              <strong>{price(goods[id].price * basket[id])}</strong>
            </div>
          ))}
          <div className="bagTotal">
            Total <output aria-live="polite">{price(total)}</output>
          </div>
          {order ? (
            <button className="primaryAction" onClick={reset}>
              {fr ? 'Nouvelle commande' : 'Start another order'}
            </button>
          ) : review ? (
            <>
              <button
                className="primaryAction"
                onClick={() => {
                  save({ order: cart, cart: {} })
                  setReview(false)
                }}
              >
                {fr ? 'Confirmer la commande fictive' : 'Confirm sample order'}
              </button>
              <button className="discard" onClick={() => setReview(false)}>
                {fr ? 'Modifier le panier' : 'Edit bag'}
              </button>
            </>
          ) : (
            <button className="primaryAction" disabled={!count} onClick={() => setReview(true)}>
              {fr ? 'Passer la commande' : 'Checkout'}
            </button>
          )}
        </div>
      </div>
    </Demo>
  )
}
