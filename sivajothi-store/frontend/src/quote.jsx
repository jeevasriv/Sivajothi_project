import { useEffect, useState } from 'react'
import { products } from './asset.js'

export function Quotation() {
  const spec = JSON.parse(sessionStorage.getItem('spec') || '{}')
  const [status, setStatus] = useState('')
  const [files, setFiles] = useState([])
  async function submit(e) {
    e.preventDefault()
    // a button click, not a form submit: sandboxed previews block form submission
    const form = e.currentTarget.form || e.currentTarget
    if (!form.reportValidity()) return
    const d = Object.fromEntries([...new FormData(form)].filter(([, v]) => typeof v === 'string'))
    setStatus('Sending…')
    try {
      const r = await fetch('/api/quotations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
      if (!r.ok) throw new Error()
      setStatus(`Request received. Reference number ${await r.json()}.`)
    } catch {
      const msg = encodeURIComponent('Quotation request\n' + Object.entries(d).map(([k, v]) => `${k}: ${v}`).join('\n'))
      setStatus(<span ref={el => el?.scrollIntoView({ block: 'center' })}>
        <strong>Not sent yet.</strong> The online server is not reachable. Send your request here:<br />
        <a className="cta" href={'https://wa.me/919677945146?text=' + msg} target="_blank" rel="noreferrer">Send on WhatsApp</a>
        <a className="cta" href={'https://mail.google.com/mail/?view=cm&fs=1&to=marketing@sivajothipackagings.com&su=Quotation%20request&body=' + msg} target="_blank" rel="noreferrer">Send with Gmail</a>
        <a className="cta" href={'mailto:marketing@sivajothipackagings.com?subject=Quotation%20request&body=' + msg}>Open mail app</a>
        <button type="button" onClick={e => { const box = e.currentTarget.parentElement.querySelector('textarea'); box.select(); e.currentTarget.textContent = document.execCommand('copy') ? 'Copied' : 'Press Ctrl+C to copy' }}>Copy request</button><br />
        Email to: marketing@sivajothipackagings.com
        <textarea readOnly rows="6" aria-label="Your request, ready to copy" value={decodeURIComponent(msg)} onFocus={e => e.target.select()} style={{ width: '100%' }} />
      </span>)
    }
  }
  const input = (name, label, props) => <label>{label}<input name={name} defaultValue={spec[name]} {...props} /></label>
  return <>
    <h2>Request a quotation</h2>
    <form className="quote glass" onSubmit={submit} noValidate>
      {input('name', 'Your name', { required: true })}{input('company', 'Company')}
      {input('phone', 'Phone', { type: 'tel', required: true, pattern: '[0-9+ ]{8,20}' })}
      <label>Product<select name="product" defaultValue={spec.product}>{products.map(p => <option key={p.name}>{p.name}</option>)}</select></label>
      {input('size', 'Box dimensions')}{input('flute', 'Flute type')}{input('quantity', 'Quantity', { type: 'number', min: 1, required: true })}
      <label>Printing and customisation<textarea name="details" rows="4" maxLength="1000" defaultValue={sessionStorage.getItem('quote') || ''} /></label>
      <label>Logo or design files<input type="file" multiple accept="image/*,.pdf" onChange={e => setFiles([...e.target.files])} /></label>
      {files.length > 0 && <p>Files are not uploaded yet. Please send {files.map(f => f.name).join(', ')} by WhatsApp or email.</p>}
      {spec.estimate && <p className="total">Estimate: ₹{spec.estimate.toLocaleString('en-IN')}</p>}
      <button type="button" onClick={submit}>Submit quotation request</button>
      <p role="status">{status}</p>
    </form>
  </>
}

export function Quotes({ api }) {
  const [list, setList] = useState([])
  useEffect(() => { api('/quotations').then(setList).catch(() => {}) }, [])
  return list.length > 0 && <>
    <h2>Quotation requests</h2>
    <table><tbody>{list.map(q => <tr key={q.id}><td>{q.id}</td><td>{q.name}<br />{q.phone}</td><td>{q.product}<br />{q.size} {q.flute}</td><td>{q.quantity}</td><td>{q.details}</td></tr>)}</tbody></table>
  </>
}
