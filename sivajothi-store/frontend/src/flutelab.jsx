import { useState } from 'react'

// approximate flute height and pitch in mm
const F = { A: [4.7, 8.7], B: [2.5, 6.5], C: [3.6, 7.5], E: [1.5, 3.5], F: [0.8, 2.4] }
const boards = { A: 'Cushioning and stacking', B: 'Printing and die cutting', C: 'General shipping', E: 'Retail cartons', F: 'Fine printed cartons',
  AB: 'Double wall: cushioning with a firm face', BC: 'Double wall: heavy shipping cartons', AC: 'Double wall: tall stacks and export loads' }
const S = 20

const wave = (top, h, pitch) => 'M' + Array.from({ length: Math.ceil((600 + pitch * S * 2) / 3) }, (_, i) =>
  `${i * 3} ${(top + (h * S / 2) * (1 - Math.cos((2 * Math.PI * i * 3) / (pitch * S)))).toFixed(1)}`).join(' L')

export function FluteLab() {
  const [pick, setPick] = useState('BC')
  const layers = [...pick]
  const mm = layers.reduce((t, k) => t + F[k][0], 0) + 0.25 * (layers.length + 1)
  let y = (220 - mm * S) / 2
  const liner = key => { const el = <rect key={key} x="0" y={y} width="600" height={0.25 * S} fill="#e2bd8a" />; y += 0.25 * S; return el }
  const parts = [liner('top')]
  layers.forEach((k, i) => {
    const [h, p] = F[k]
    parts.push(<path key={pick + i} className="roll" style={{ '--p': -p * S + 'px' }} d={wave(y, h, p)} fill="none" stroke="#cd9f68" strokeWidth="4" />)
    y += h * S
    parts.push(liner('l' + i))
  })
  return (
    <section className="lab">
      <h2>Look inside the board</h2>
      <p>Choose a flute or a double wall to see its cross-section.</p>
      <div>{Object.keys(boards).map(k => <button key={k} aria-pressed={k === pick} onClick={() => setPick(k)}>{k}</button>)}</div>
      <svg viewBox="0 0 600 220" role="img" aria-label={pick + ' flute board cross-section'}>{parts}</svg>
      <h3>{pick} flute, about {mm.toFixed(1)} mm thick</h3>
      <p>{boards[pick]}</p>
    </section>
  )
}
