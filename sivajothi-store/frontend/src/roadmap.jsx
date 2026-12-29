const steps = [
  ['1994', 'Sivajothi Packaging starts in Erode with a 2 ply manual plant'],
  ['1997', '2, 3 and 5 ply manual plant with 2 colour paper printing'],
  ['2000', 'Barani Paper and Packs, Erode, starts as traders'],
  ['2004', 'Own property: manual plant with 2 colour board printing'],
  ['2010', 'Barani Paper and Packs manual plant in Erode'],
  ['2013', 'Expanded by an additional 10,000 sq ft'],
  ['2018', '2 colour fully automatic printing and slotting'],
  ['2025', 'Automatic plant with digital printing and sample cutter; warehouse in Hosur', true],
  ['2026', 'Venturing into offset and mono cartons', true],
]

export const Roadmap = () => <>
  <h2>Our road map</h2>
  <ol className="roadmap">{steps.map(([year, text, plan]) => <li key={year} className={plan ? 'plan' : ''}>
    <b>{year}</b><div className="glass">{plan && <em>Future plan</em>}<span>{text}</span></div></li>)}</ol>
</>
