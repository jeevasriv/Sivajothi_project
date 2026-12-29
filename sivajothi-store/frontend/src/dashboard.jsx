import { useState } from 'react'
import { Auth } from './auth.jsx'
import { AdminPanel } from './admin.jsx'

const stages = ['PLACED', 'CONFIRMED', 'PRODUCTION', 'DISPATCHED', 'DELIVERED']

export function Dashboard() {
  const [session, setSession] = useState(null)
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [error, setError] = useState('')
  const [expandedOrder, setExpandedOrder] = useState(null)
  const [orderEvents, setOrderEvents] = useState({})

  async function api(path, method = 'GET', body, token = session?.token) {
    let r
    try {
      const multipart = body instanceof FormData
      r = await fetch('/api' + path, { method, body: multipart ? body : body && JSON.stringify(body),
        headers: { Authorization: token, ...(multipart ? {} : { 'Content-Type': 'application/json' }), 'X-Requested-With': 'XMLHttpRequest' } })
    } catch { throw new Error('The server is not running. Start the backend and try again.') }
    if (r.status === 401) throw new Error('Wrong password or account. Check your details.')
    if (r.status === 403) throw new Error('Your role cannot do this')
    if (!r.ok) throw new Error(r.status >= 500 ? 'The server is not running or has an error.' : 'Request failed. Refresh and try again')
    if (r.status === 204) return null
    const type = r.headers.get('content-type') || ''
    if (!type.includes('application/json')) return null
    return r.json()
  }
  async function run(action, next = session) {
    try {
      setError('')
      if (action) await action()
      setProducts(await api('/products', 'GET', null, next.token))
      setOrders(await api('/orders', 'GET', null, next.token))
      setSession(next)
    } catch (e) { setError(e.message) }
  }

  if (!session) return <Auth error={error} onSignIn={(user, pw, role) => run(null, { user, role, token: 'Basic ' + btoa(unescape(encodeURIComponent(user + ':' + pw))) })} />
  if (session.role === 'admin') return <AdminPanel api={api} user={session.user} token={session.token} onLogout={() => { setSession(null); setError('') }} />
  const staff = session.role !== 'customer'
  return (
    <section>
      <p>Signed in as {session.user} <button onClick={() => { setSession(null); setError('') }}>Sign out</button></p>
      <p role="alert" className="err">{error}</p>
      <h2>{staff ? 'Inventory' : 'Order boxes'}</h2>
      <table><tbody>
        {products.map(p => <tr key={p.id} className={staff && p.stock - p.reserved <= p.reorderLevel ? 'low' : ''}>
          <td>{p.name}</td>{staff && <td>{p.stock} in stock, {p.reserved} reserved{p.stock - p.reserved <= p.reorderLevel && ' (low stock)'}</td>}
          <td>{!staff && <button onClick={() => run(() => api('/orders', 'POST', { productId: p.id, quantity: 10 }))}>Order 10</button>}</td>
        </tr>)}
      </tbody></table>
      <h2>Order tracking</h2>
      {!orders.length && <p>No orders yet.</p>}
      {orders.map(o => <div className="order" key={o.id}>
        <span>Order {o.id}, {o.customer}, {o.quantity} units · ₹{Number(o.totalAmount || 0).toLocaleString('en-IN')}</span>
        <progress max="5" value={stages.indexOf(o.status) + 1} />
        <span>{o.status.toLowerCase()}</span>
        <button type="button" onClick={async () => {
          if (expandedOrder === o.id) { setExpandedOrder(null); return }
          try { const events = await api(`/orders/${o.id}/events`); setOrderEvents({ ...orderEvents, [o.id]: events }); setExpandedOrder(o.id) }
          catch (e) { setError(e.message) }
        }}>{expandedOrder === o.id ? 'Hide history' : 'Status history'}</button>
        {expandedOrder === o.id && <ol className="order-history">{(orderEvents[o.id] || []).map(event => <li key={event.id}>{event.status} · {new Date(event.createdAt).toLocaleString()}</li>)}</ol>}
      </div>)}
    </section>
  )
}
