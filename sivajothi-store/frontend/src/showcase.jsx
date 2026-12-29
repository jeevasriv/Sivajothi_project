import { useEffect, useRef } from 'react'
import { A, products } from './asset.js'

export function Showcase() {
  const box = useRef(null), view = useRef(null), track = useRef(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const s = box.current
    s.classList.add('pinned')
    let dist = 0
    const move = () => { track.current.style.transform = `translateX(${-Math.min(dist, Math.max(0, (parseFloat(getComputedStyle(view.current).top) || 0) - s.getBoundingClientRect().top))}px)` }
    const size = () => { dist = Math.max(0, track.current.scrollWidth - view.current.clientWidth); s.style.height = dist + view.current.offsetHeight + 'px'; move() }
    const watch = new ResizeObserver(size)
    watch.observe(view.current); watch.observe(track.current)
    addEventListener('scroll', move, { passive: true })
    return () => { watch.disconnect(); removeEventListener('scroll', move) }
  }, [])
  const quote = name => { sessionStorage.setItem('quote', name + ', size and quantity: '); location.hash = 'quotation' }
  return (
    <section ref={box} className="show">
      <div ref={view} className="show-view">
        <h2>Our products</h2>
        <p>Keep scrolling to see the range.</p>
        <div ref={track} className="track">
          {products.map((p, i) => <figure key={p.name}>
            <a href={'#product-' + i}><img src={A(p.img)} alt={'View ' + p.name} /></a>
            <figcaption>{p.name}</figcaption>
            <button onClick={() => quote(p.name)}>Get a quote</button>
          </figure>)}
        </div>
      </div>
    </section>
  )
}
