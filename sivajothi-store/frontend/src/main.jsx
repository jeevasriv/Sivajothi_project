import { Dashboard } from './dashboard.jsx'
import ReceiptPrintAnimation from './components/ReceiptPrintAnimation.tsx'
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { useEffect } from 'react'
import { pages } from './pages.jsx'
import { Calculator } from './calculator.jsx'
import { A } from './asset.js'
import { Detail } from './detail.jsx'
import { ProductDetail } from './product-detail.jsx'
import { Quotation } from './quote.jsx'
import { SiteContentProvider, useSiteContent } from './site-content.jsx'
import { BlogPage, BlogDetail } from './blog.jsx'
import './style.css'
import './glass.css'

function App() {
  const content = useSiteContent()
  const [hash, setHash] = useState(location.hash)
  useEffect(() => { const f = () => { setHash(location.hash); scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  const all = { home: ['Home', pages.home], about: ['About Us', pages.about], products: ['Products', pages.products], quality: ['Quality & Certifications', pages.quality],
    gallery: ['Gallery', pages.gallery], blogs: ['Blog', BlogPage], calculator: ['Box Calculator', Calculator], quotation: ['Quotations', Quotation], contact: ['Contact Us', pages.contact], dashboard: ['Customer Login', Dashboard] }
  const item = /^#product-([0-8])$/.exec(hash)
  const dbItem = /^#product-id-(\d+)$/.exec(hash)
  const blogItem = /^#blog-id-(\d+)$/.exec(hash)
  const key = item || dbItem ? 'products' : blogItem ? 'blogs' : all[hash.slice(1)] ? hash.slice(1) : 'home'
  const Page = all[key][1]
  return (<div className={key === 'dashboard' ? 'app-dashboard' : ''}>
    <div className="bg" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <svg key={i} viewBox="0 0 48 48" style={{ left: i * 7.1 + '%', width: 34 + (i % 3) * 14, animationDelay: -i * 7.3 + 's', animationDuration: 30 + (i % 4) * 8 + 's' }}>
      <path d={['M6 16L24 8l18 8v20l-18 8-18-8zM6 16l18 8 18-8M24 24v20', 'M8 20h32v20H8zM8 20L2 10h16l6 10 6-10h16l-6 10', 'M14 12a8 12 0 1 0 .1 0zM14 21a2 3 0 1 0 .1 0M14 12h24a8 12 0 0 1 0 24H14', 'M2 14h44M2 34h44M2 30q5.5-24 11 0t11 0 11 0 11 0'][i % 4]} /></svg>)}</div>
    <header><img className="logo" src={A(content['site.logo'] || 'logo.png')} alt="Sivajothi Packagings logo" /><h1>{content['site.name'] || 'Sivajothi Packagings'}</h1><p>{content['site.tagline'] || 'Corrugated boxes since 1994'}</p>
      <nav>{Object.entries(all).map(([k, v]) => <a key={k} href={'#' + k} aria-current={k === key ? 'page' : undefined}>{v[0]}</a>)}</nav></header>
    <main key={hash}>{hash === '#payment-success' ? <ReceiptPrintAnimation /> : dbItem ? <ProductDetail id={dbItem[1]} /> : blogItem ? <BlogDetail id={blogItem[1]} /> : item ? <Detail i={+item[1]} /> : <Page />}</main>
    <footer>{content['contact.address'] || 'Sivajothi Packagings, 9/1 Kandampalayam Pirivu, Erode Road, Perundurai 638052, Erode, Tamil Nadu'}</footer>
  </div>)
}
createRoot(document.getElementById('root')).render(<SiteContentProvider><App /></SiteContentProvider>)
