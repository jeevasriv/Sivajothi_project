import { A, products } from './asset.js'
import { Calculator } from './calculator.jsx'

// description, suited for, typical build (same order as products)
const info = [
  ['Two-piece box where one part slides over the other, made to your size.', 'Long, tall or adjustable-height goods', '3 or 5 ply'],
  ['Large, strong carton with a lid, shown here on a pallet.', 'Machinery parts, bulk and export loads', '5 or 7 ply'],
  ['Carton printed with your brand and handling marks.', 'Shipping cartons that carry your identity', '3 or 5 ply'],
  ['Open-front display trays that move straight to the shelf.', 'Retail and FMCG displays', '3 ply'],
  ['Cut and creased to shape, with hand holes and locking tabs.', 'Retail, e-commerce and carry packs', '3 ply'],
  ['Flexible fluted paper supplied in rolls.', 'Wrapping and surface protection', '2 ply'],
  ['Shallow open box.', 'Garments, food packs and stacked goods', '3 or 5 ply'],
  ['Interlocking dividers that keep items apart inside a carton.', 'Bottles, jars and engineering parts', '3 ply'],
  ['Multi-colour printed cartons for oil packs.', 'Edible oil bottles and pouches', '5 ply'],
]
const noBox = [5, 7]

export function Detail({ i }) {
  const p = products[i], [text, use, ply] = info[i]
  return <>
    <p><a href="#products">Back to all products</a></p>
    <section className="calc detail">
      <img src={A(p.img)} alt={p.name} />
      <div>
        <h2>{p.name}</h2>
        <p>{text}</p>
        <table><tbody>
          {[['Suited for', use], ['Typical build', ply], ['Flute types', ply.startsWith('5') ? 'AB, BC, AC' : 'A, B, C, E, F'], ['Paper', '100 to 330 GSM'], ['Printing', 'Flexo up to 2 colours, offset up to 6 colours'], ['Testing', 'Burst strength, compression and drop tests']]
            .filter((_, r) => !(noBox.includes(i) && r > 2)).map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}
        </tbody></table>
        <button onClick={() => { sessionStorage.setItem('quote', p.name + ', size and quantity: '); location.hash = 'quotation' }}>Get a quote</button>
      </div>
    </section>
    {!noBox.includes(i) && <Calculator key={i} start={i} />}
  </>
}
