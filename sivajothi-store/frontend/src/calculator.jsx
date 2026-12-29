import { useState, useEffect, useRef } from 'react'
import { A, products } from './asset.js'

const flutes = [['A', 4.7, 'Cushioning and stacking'], ['B', 2.5, 'Print and die cutting'], ['C', 3.6, 'General shipping'], ['E', 1.5, 'Retail cartons'], ['F', 0.8, 'Fine printed cartons']]
const wave = h => 'M0 50' + Array.from({ length: Math.ceil(120 / h / 2) }, () => ` q ${h * 1.5} ${-h * 16} ${h * 3} 0 t ${h * 3} 0`).join('')
export const Flutes = () => <>
  <h3>Flute types</h3>
  <div className="clients">{flutes.map(([n, mm, use]) => <figure key={n}>
    <svg viewBox="0 0 200 70" role="img" aria-label={n + ' flute profile'}>
      <path d={wave(mm)} fill="none" stroke="#8a5a2b" strokeWidth="2" />
      <path d={`M0 ${48 - mm * 8}H200M0 ${52 + mm * 8}H200`} stroke="#8a5a2b" strokeWidth="4" />
    </svg>
    <figcaption>{n} flute, about {mm} mm<br />{use}</figcaption></figure>)}</div>
</>

export function Calculator({ start }) {
  const [d, set] = useState({ product: products[start ?? 2].name, L: 300, W: 200, H: 150, flute: 'B', art: '', gsm: 150, qty: 500, rate: 60, color: '#b98a54', ink: '#013230', text: 'Your brand', design: 'plain', logo: '' })
  const [view, setView] = useState({ x: 60, z: 30 })
  const [spin, setSpin] = useState(true)
  const [open, setOpen] = useState(true)
  const last = useRef(null)
  const stage = useRef(null)
  const [zoom, setZoom] = useState(1)
  const zoomBy = f => setZoom(z => Math.min(2.5, Math.max(0.4, z * f)))
  useEffect(() => {
    const el = stage.current
    const wheel = e => { e.preventDefault(); zoomBy(e.deltaY < 0 ? 1.1 : 0.9) }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [])
  const faces = [['Front', 90, 0], ['Back', 90, 180], ['Left', 90, -90], ['Right', 90, 90], ['Top', 0, 0], ['Bottom', 180, 0], ['Inside', 30, 30]]
  const show = ([name, x, z]) => { setSpin(false); setView({ x, z }); if (name === 'Inside' || name === 'Top') setOpen(true) }
  useEffect(() => {
    if (!spin || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setView(v => ({ ...v, z: (v.z + 1) % 360 })), 40)
    return () => clearInterval(t)
  }, [spin])
  const n = d.flute.length, ply = n * 2 + 1
  const takeup = [...d.flute].reduce((t, f) => t + { A: 1.54, B: 1.32, C: 1.43, E: 1.27, F: 1.25 }[f], 0)
  const area = ((2 * (d.L + d.W) + 40) * (d.W + d.H + 10)) / 1e6
  const kg = (area * d.gsm * (n + 1 + takeup)) / 1000
  const total = Math.round(kg * d.rate * d.qty)
  const k = 180 / Math.max(d.L, d.W, d.H, 1)
  const put = (key, v) => set(o => ({ ...o, [key]: v }))
  const field = (key, label, type = 'number') => <label>{label}
    <input type={type} value={d[key]} onChange={e => put(key, type === 'number' ? Math.max(0, +e.target.value) : e.target.value)} /></label>
  const drag = e => {
    if (!last.current) return
    const [px, py] = last.current
    last.current = [e.clientX, e.clientY]
    setView(v => ({ x: v.x - (e.clientY - py) / 2, z: v.z - (e.clientX - px) / 2 }))
  }
  const quote = () => {
    sessionStorage.setItem('spec', JSON.stringify({ product: d.product, size: `${d.L} x ${d.W} x ${d.H} mm`, flute: d.flute, quantity: d.qty, estimate: total }))
    sessionStorage.setItem('quote', `${d.product}, ${d.L} x ${d.W} x ${d.H} mm, ${d.flute} flute, ${ply} ply, ${d.gsm} GSM, quantity ${d.qty}, box colour ${d.color}, print colour ${d.ink}, design ${d.design}, text "${d.text}"${d.logo ? ', logo to follow' : ''}. Indicative estimate ₹${total}.`)
    location.hash = 'quotation'
  }
  return <>
    <h2>{'Box calculator'}</h2>
    {start === undefined && <div className="clients picker">{products.map(p => <button key={p.name} aria-pressed={d.product === p.name} onClick={() => put('product', p.name)}>
      <img src={A(p.img)} alt="" />{p.name}</button>)}</div>}
    <section className="calc">
      <div>
        {field('L', 'Length (mm)')}{field('W', 'Width (mm)')}{field('H', 'Height (mm)')}
        <label>Flute<select value={d.flute} onChange={e => put('flute', e.target.value)}>{['A','B','C','E','F','AB','BC','AC','ABC'].map(f => <option key={f}>{f}</option>)}</select></label>
        {field('gsm', 'Paper GSM')}{field('qty', 'Quantity')}{field('rate', 'Rate (₹ per kg)')}
        {field('color', 'Box colour', 'color')}{field('ink', 'Print colour', 'color')}{field('text', 'Printed text', 'text')}
        <label>Design<select value={d.design} onChange={e => put('design', e.target.value)}><option>plain</option><option>bands</option><option>stripes</option><option>border</option></select></label>
        <label>Your logo<input type="file" accept="image/*" onChange={e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => put('logo', r.result); r.readAsDataURL(f) }} /></label>
        <label>Your design<input type="file" accept="image/*" onChange={e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => put('art', r.result); r.readAsDataURL(f) }} /></label>
        <p className="total">Estimate: ₹{total.toLocaleString('en-IN')}</p>
        <small>Board {area.toFixed(3)} m² and {kg.toFixed(3)} kg per box. Indicative only, excluding printing, die cutting, freight and GST.</small><br />
        <button onClick={quote}>Request a quotation</button>
      </div>
      <div>
        <div ref={stage} className="stage" onPointerCancel={() => last.current = null} onPointerDown={e => { last.current = [e.clientX, e.clientY]; setSpin(false); e.currentTarget.setPointerCapture(e.pointerId) }} onPointerMove={drag} onPointerUp={() => last.current = null}>
          <div className={open ? 'box open' : 'box'} style={{ '--l': d.L * k + 'px', '--w': d.W * k + 'px', '--h': d.H * k + 'px', '--c': d.color, '--ink': d.ink, '--art': d.art ? `url(${d.art})` : 'none', transform: `scale3d(${zoom},${zoom},${zoom}) rotateX(${view.x}deg) rotateZ(${view.z}deg) translateZ(${-d.H * k / 2}px)` }}>
            <i className="base" />
            {['front', 'back', 'left', 'right'].map(s => <i key={s} className={`wall ${s} ${d.design}`}>
              {(s === 'front' || s === 'back') && <><span>{d.logo && <img src={d.logo} alt="" />}{d.text}</span><b /></>}</i>)}
          </div>
        </div>
        <p>Drag to turn the box any way. Scroll over it to zoom.</p>
        <div>{faces.map(f => <button key={f[0]} onClick={() => show(f)}>{f[0]}</button>)}
          <button aria-label="Zoom in" onClick={() => zoomBy(1.2)}>Zoom in</button><button onClick={() => zoomBy(0.8)}>Zoom out</button></div>
        <button onClick={() => setOpen(!open)}>{open ? 'Close the flaps' : 'Open the flaps'}</button>
        <button onClick={() => setSpin(!spin)}>{spin ? 'Stop turning' : 'Turn automatically'}</button>
      </div>
    </section>
    {start === undefined && <Flutes />}
  </>
}
