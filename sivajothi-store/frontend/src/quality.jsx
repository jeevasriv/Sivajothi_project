const groups = [
  ['Paper testing', [
    ['Ring crush test', 'Compressive strength of a ring of paper.'], ['Burst strength test', 'Pressure the paper takes before it bursts.'],
    ['Moisture test', 'Water content of the paper.'], ['Grammage test', 'Weight per square metre (GSM).'],
    ['Cobb test', 'Water the paper surface absorbs.']]],
  ['Board testing', [
    ['Edgewise crush test', 'Load the board takes standing on its edge.'], ['Burst strength test', 'Puncture resistance of the board.'],
    ['Cobb test', 'Water absorption of the board surface.'], ['Moisture test', 'Water content of the board.']]],
  ['Box testing', [
    ['Compression strength test', 'Stacking load a finished box can carry.'],
    ['Drop test', 'How a packed box survives a fall.']]],
]
const certs = [['ISO 9001:2015', 'Quality management system', true], ['FSC-CoC', 'Chain of custody', true], ['Sedex', 'Ethical trade', false], ['Global Recycled Standard', 'Recycled content', false]]

export const Quality = () => {const content=useSiteContent();return <>
  <h2>Quality and certifications</h2>
  <p>{content['quality.body']||'Every batch is checked at three stages: the paper, the board and the finished box. We also have a conditioning chamber for testing.'}</p>
  <div className="certs">{certs.map(([n, t, done]) => <div key={n} className={'glass cert' + (done ? '' : ' pending')}>
    <strong>{n}</strong><span>{t}</span><em>{done ? 'Certified' : 'Certification ongoing'}</em></div>)}</div>
  {groups.map(([title, tests], g) => <section key={title} className="glass stage-card">
    <div className="stage-head"><span>Stage {g + 1}</span><h3>{title}</h3></div>
    <div className="test-rows">{tests.map(([n, t]) => <div key={n}><strong>{n}</strong><p>{t}</p></div>)}</div>
  </section>)}
</>}
import { useSiteContent } from './site-content.jsx'
