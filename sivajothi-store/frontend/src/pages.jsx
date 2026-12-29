import { Roadmap } from './roadmap.jsx'
import { Quality } from './quality.jsx'
import { Gallery } from './gallery.jsx'
import { Stats } from './gallery.jsx'
import { Hero } from './hero.jsx'
import { Showcase } from './showcase.jsx'
import { A, products } from './asset.js'
import { FluteLab } from './flutelab.jsx'
import { useEffect, useState } from 'react'
import { contentList, useSiteContent } from './site-content.jsx'

const List = ({ items }) => <ul>{items.map(x => <li key={x}>{x}</li>)}</ul>
const photos = [['factory-floor','Factory floor'],['corrugation-line','Corrugation line'],['printer-slotter','Printer slotter'],['stacker','Stacker'],
  ['converting-machine-feed','Converting machine feed'],['control-panels','Control panels'],['forklift','Forklift'],['boiler-house','Boiler house'],['chimney','Chimney']]

const clients = ['Mr. Gold Oils','Jansons','VV National','Eureka Electrodes and Wires','InVite Health','InterMarket','Star Plastics','Balaji Gold']
const Clients = () => { const content=useSiteContent();const list=contentList(content['gallery.clients'],clients);return <><h2>Major clients</h2><div className="clients">{list.map((item,i)=>{const c=typeof item==='string'?{name:item,image:`photos/client-${i}.jpeg`}:item;return <figure key={c.name||i}><img src={A(c.image||`photos/client-${i}.jpeg`)} alt={c.name+' logo'}/><figcaption>{c.name}</figcaption></figure>})}</div></> }

function ProductCatalog() {
  const [items, setItems] = useState(null)
  useEffect(() => { fetch('/api/products').then(r => r.ok ? r.json() : []).then(setItems).catch(() => setItems([])) }, [])
  const list = items?.length ? items.map(p => ({ ...p, img: p.imagePath })) : products
  return <div className="gallery">{list.map((x, i) => <a href={x.id ? '#product-id-' + x.id : '#product-' + i} key={x.id || x.name}>
    <figure className="card"><img src={A(x.img)} alt="" /><figcaption>{x.name}</figcaption>{x.category && <small>{x.category}</small>}</figure>
  </a>)}</div>
}

export const pages = {
  home: () => { const c=useSiteContent();return <>
    <Hero />
    <Stats />
    <h2>{c['home.headline']||'Corrugated boxes designed for your product'}</h2>
    <p>{c['home.intro']||'We are one of the pioneers of corrugated packaging manufacturing in South India, with 3500+ box sizes.'}</p>
    <p><a className="cta" href="#calculator">Estimate a box</a> <a className="cta" href="#contact">Contact us</a></p>
    <Showcase />
    <h2>Why Sivajothi</h2>
    <List items={['Quick turnaround of orders','Zero inventory at your place for an optimal cost','Value engineering through technical consultancy','Ready-to-sell (store display) packaging','3D view of your box with artwork','Odour-free products','Own fleet of 10 vehicles']} />
    <Clients />
    <h2>Industries we serve</h2>
    <List items={['Automobiles','Electrical and electronics','Oil','Garment exports','Pharma','Confectionery, food and FMCG']} />
  </> },
  about: () => {const c=useSiteContent();return <>
    <h2>About us</h2>
    <p>{c['about.body']||'Sivajothi Packagings, Erode, makes corrugated paperboard boxes and containers. Our planning and logistics team supplies customers at multiple locations across the country.'}</p>
    <h3>Vision</h3><p>100% customer satisfaction through quality products at an affordable cost.</p>
    <h3>Mission</h3><p>Develop cost-effective packaging using appropriate technology, with constant focus on customer needs and dedicated service.</p>
    <h3>Values</h3><List items={['Integrity','Responsibility','Relationship','Innovation','Excellence']} />
    <Clients />
    <Roadmap />
  </> },
  products: () => <>
    <h2>Products</h2>
    <ProductCatalog />
    <FluteLab />
    <h3>Capabilities</h3>
    <List items={['5 ply automatic board plant, 1850 mm, A, B and C flutes','3, 5 and 7 ply, 100 to 330 GSM','Flexo printing up to 2 colours in-house','Offset printing up to 6 colours, in-house and with a partner']} />
  </>,
  quality: Quality,
  gallery: () => {const c=useSiteContent();const fromContent=contentList(c['gallery.photos'],[]);return <Gallery photos={fromContent.length?fromContent:[...photos.map(([f,t])=>[`photos/${f}.jpeg`,t]),...products.map(x=>[x.img,x.name])]} />},
  contact: () => {const c=useSiteContent();return <>
    <h2>Contact us</h2>
    <p>S. Barani Tharan, Executive Director</p>
    <p>{(c['contact.phone']||'9677945146,9842785566,9965525541').split(',').map(n=><a className="cta" key={n} href={'tel:+91'+n.trim()}>+91 {n.trim()}</a>)}</p>
    <p><a href={'mailto:'+(c['contact.email']||'marketing@sivajothipackagings.com')}>{c['contact.email']||'marketing@sivajothipackagings.com'}</a></p>
    <p>{c['contact.address']||'9/1 Kandampalayam Pirivu, Erode Road, Perundurai 638052, Erode, Tamil Nadu'}</p>
    <ContactEnquiry />
  </> },
}

function ContactEnquiry(){const [message,setMessage]=useState('');async function submit(e){e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget));try{const r=await fetch('/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});if(!r.ok)throw new Error('Could not send enquiry. Please try again.');setMessage('Thank you. Your enquiry has been sent.');e.currentTarget.reset()}catch(x){setMessage(x.message)}}return <form className="quote glass" onSubmit={submit}><h3>Send an enquiry</h3><label>Name<input name="name" required maxLength="100"/></label><label>Company<input name="company" maxLength="100"/></label><label>Email<input name="email" type="email" maxLength="100"/></label><label>Phone<input name="phone" required pattern="[0-9+ ()-]{8,24}"/></label><label>Packaging requirements<input name="requirements" maxLength="2000"/></label><label>Details<textarea name="description" required rows="4" maxLength="4000"/></label><button>Send enquiry</button><p role="status">{message}</p></form>}
