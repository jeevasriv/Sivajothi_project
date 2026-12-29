import { useEffect, useRef, useState } from 'react'
import { A } from './asset.js'

export function Gallery({ photos }) {
  const [at, setAt] = useState(0)
  const dialog = useRef(null)
  const step = n => setAt(i => (i + n + photos.length) % photos.length)
  return <>
    <h2>Gallery</h2>
    <div className="masonry">{photos.map(([src, t], i) => <button className="shot" key={src} onClick={() => { setAt(i); dialog.current.showModal() }}>
      <img src={A(src)} alt="" loading="lazy" /><span>{t}</span></button>)}</div>
    <dialog ref={dialog} className="viewer" onKeyDown={e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) }}>
      <img src={A(photos[at][0])} alt={photos[at][1]} />
      <p>{photos[at][1]}</p>
      <button onClick={() => step(-1)}>Previous</button><button onClick={() => step(1)}>Next</button><button onClick={() => dialog.current.close()}>Close</button>
    </dialog>
  </>
}

function Count({ to, unit, label }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    let i = 0
    const t = setInterval(() => { i++; setN(Math.round(to * i / 40)); if (i === 40) clearInterval(t) }, 30)
    return () => clearInterval(t)
  }, [to])
  return <div className="glass stat"><strong>{n}{unit}</strong>{label}</div>
}
export const Stats = () => <div className="stats">
  <Count to={new Date().getFullYear() - 1994} unit=" yrs" label="Experience since 1994" />
  <Count to={3500} unit="+" label="Box sizes" />
  <Count to={1850} unit=" mm" label="5 ply board plant width" />
  <Count to={10} unit="" label="Own delivery vehicles" />
</div>
