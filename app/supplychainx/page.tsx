'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ArrowLeft, CodeXml } from 'lucide-react'
import { LanguageButton, useLanguage } from '../language'
import Planner from './planner'
import './study.css'

const repo = 'https://github.com/kirito554jbr/'
const service = repo + 'SupplyChainX/blob/2383ced71f04b32f3fb3e365dd5c9364c411c994/src/main/java/org/example/supplychainx/Service/Approvisionnement/SupplyOrderService.java'

export default function SupplyChain() {
  const { fr, t } = useLanguage()
  const [bom, setBom] = useState(false)
  const screenshot = bom ? '/scx-bom.webp' : '/scx-stock.webp'
  const screens = fr ? ['Matières premières', 'Nomenclature'] : ['Raw materials', 'Bill of materials']
  return (
    <main className="study wrap">
      <nav>
        <a href="/#projects"><ArrowLeft size={18}/> {t('Projects')}</a>
        <LanguageButton/>
      </nav>
      <h1 className="ts-title">SupplyChainX</h1>
      <p className="question">{fr ? 'Combien de vélos peut-on fabriquer avec le stock actuel ?' : 'How many bikes can we build with the parts on hand?'}</p>
      <p>{fr ? 'Modifiez la taille du lot et commandez les pièces manquantes. Cette simulation utilise les règles de stock de SupplyChainX et ajoute un calcul de capacité pour cette démo.' : 'Change the batch size and order the missing parts. This simulation uses SupplyChainX’s stock rules with a capacity calculator built for this demo.'}</p>
      <Planner/>
      <section className="story">
        <h2 className="ts-title">{fr ? 'Du stock à la production' : 'From stock to production'}</h2>
        <div>
          <p>{fr ? 'Un stock de 14 roues suffit pour sept vélos. Pour en produire dix, il manque six roues et deux kits de freinage. La nomenclature précise la quantité de chaque pièce nécessaire par produit.' : 'Fourteen wheels cover seven bikes. For a batch of ten, the starting inventory falls short by six wheels and two brake kits. The bill of materials defines how many of each part one product needs.'}</p>
          <p>{fr ? 'J’ai développé les écrans Angular de gestion des stocks et des nomenclatures ainsi que les services Spring Boot qui relient les fournisseurs, les commandes et les matières premières.' : 'I built the Angular inventory and bill-of-materials screens and the Spring Boot services that connect suppliers, supply orders and raw materials.'}</p>
        </div>
      </section>
      <section className="screens">
        <h2 className="ts-title">{fr ? 'Dans l’application Angular' : 'Inside the Angular app'}</h2>
        <div className="screenChoices">{screens.map((label, index) =>
          <button key={index} aria-pressed={bom === Boolean(index)} onClick={() => setBom(Boolean(index))}>{label}</button>
        )}</div>
        <a href={screenshot} target="_blank" rel="noopener noreferrer">
          <Image src={screenshot} width={1675} height={bom ? 851 : 475} alt={screens[Number(bom)]} />
        </a>
        <small>{fr ? 'Captures des composants Angular du projet avec des données fictives. Cliquez pour agrandir.' : 'Screenshots of the original Angular components with sample data. Select the image to enlarge.'}</small>
      </section>
      <section className="engineering">
        <h2 className="ts-title">{fr ? 'Architecture et données' : 'Architecture and data'}</h2>
        <div className="flow">
          <div>Angular 19<small>TypeScript · RxJS</small></div>
          <span>REST</span>
          <div>Spring Boot<small>Java 17</small></div>
          <span>JPA</span>
          <div>MySQL<small>Docker Compose</small></div>
        </div>
        <div className="schema" aria-label={fr ? 'Relations entre les tables' : 'Table relationships'}>
          <div>Product <span>1 → N</span> BOM <span>N ← 1</span> RawMaterial</div>
          <div>SupplyOrder <span>1 → N</span> SupplyOrderMaterials <span>N ← 1</span> RawMaterial</div>
        </div>
        <h3>{fr ? 'Éviter une mise à jour partielle' : 'Keeping order lines and stock in sync'}</h3>
        <p>{fr ? 'Une commande peut contenir plusieurs matières. Si une référence est introuvable, le service déclenche une exception. La transaction Spring annule alors les modifications précédentes pour éviter un stock incohérent.' : 'A supply order can contain several materials. If a later material ID is missing, the service throws an exception. A Spring transaction rolls back earlier updates so the order and stock stay consistent.'}</p>
        <p>{fr ? 'Dans cette version, la création de la commande augmente immédiatement le stock, même si la commande reste en attente. La simulation reproduit ce comportement.' : 'In this version, saving a supply order increases stock immediately, even while the order is pending. The simulation follows that behavior.'}</p>
        <div className="sources">
          <a href={repo + 'supplyChainX-frontEnd'}><CodeXml/>Angular</a>
          <a href={repo + 'SupplyChainX'}><CodeXml/>Spring Boot</a>
          <a href={service}>{fr ? 'Voir la transaction' : 'View the transaction'}</a>
        </div>
      </section>
      <footer><a href="/#projects"><ArrowLeft size={18}/> {t('Projects')}</a></footer>
    </main>
  )
}
