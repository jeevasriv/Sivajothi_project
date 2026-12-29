import { useEffect, useMemo, useState } from 'react'
import { AdminModules } from './admin-modules.jsx'

const menu = [
  ['dashboard', 'Dashboard'], ['products', 'Products'], ['blogs', 'Blogs'], ['website', 'Website'],
  ['customers', 'Customers'], ['enquiries', 'Enquiries'], ['quotations', 'Quotations'],
  ['orders', 'Orders'], ['invoices', 'Invoices'], ['documents', 'Documents'], ['reports', 'Reports'],
]
const blankProduct = { name: '', stock: 0, reorderLevel: 10, imagePath: '', category: '', description: '', price: 0, hsnCode: '' }
const stages = ['PLACED', 'CONFIRMED', 'PRODUCTION', 'DISPATCHED', 'DELIVERED', 'CANCELLED']
const quoteStates = ['NEW', 'DRAFT', 'SENT', 'ACCEPTED', 'REJECTED', 'EXPIRED']

export function AdminPanel({ api, onLogout, user, token }) {
  const [tab, setTab] = useState('dashboard')
  const [open, setOpen] = useState(false)
  const [summary, setSummary] = useState(null)
  const [rows, setRows] = useState([])
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(blankProduct)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [historyOrder, setHistoryOrder] = useState(null)
  const [orderEvents, setOrderEvents] = useState([])

  async function load(next = tab) {
    setBusy(true); setError('')
    try {
      if (next === 'dashboard') setSummary(await api('/admin/dashboard'))
      else setRows(await api(`/admin/${next}`) || [])
    } catch (e) { setError(e.message) }
    finally { setBusy(false) }
  }
  useEffect(() => { load(tab) }, [tab])
  const filtered = useMemo(() => rows.filter(row => JSON.stringify(row).toLowerCase().includes(search.toLowerCase())), [rows, search])
  const shown = filtered.slice(page * 10, page * 10 + 10)
  function navigate(next) { setTab(next); setSearch(''); setPage(0); setOpen(false); setEditing(null) }
  function beginEdit(item) {
    setShowForm(true)
    setEditing(item?.id ?? null)
    setForm(item ? { name: item.name || '', stock: item.stock || 0, reorderLevel: item.reorderLevel || 0,
      imagePath: item.imagePath || '', category: item.category || '', description: item.description || '',
      price: item.price || 0, hsnCode: item.hsnCode || '' } : blankProduct)
  }
  async function saveProduct(e) {
    e.preventDefault(); setError('')
    try {
      const path = editing ? `/admin/products/${editing}` : '/admin/products'
      const { imageFile, ...data } = form
      const saved = await api(path, editing ? 'PUT' : 'POST', { ...data, stock: Number(form.stock), reorderLevel: Number(form.reorderLevel), price: Number(form.price) })
      if (imageFile) { const fd = new FormData(); fd.append('file', imageFile); await api(`/admin/products/${saved.id}/image`, 'POST', fd) }
      setEditing(null); setShowForm(false); await load('products')
    } catch (e) { setError(e.message) }
  }
  async function removeProduct(row) {
    if (!window.confirm(`Hide “${row.name}” from the public product page? Existing orders will be kept.`)) return
    try { await api(`/admin/products/${row.id}`, 'DELETE'); await load('products') } catch (e) { setError(e.message) }
  }
  async function restock(row) {
    const value = window.prompt(`Units to add to ${row.name}`, '100')
    if (value === null) return
    const qty = Number(value)
    if (!Number.isInteger(qty) || qty < 1) { setError('Enter a whole number greater than zero.'); return }
    try { await api(`/admin/products/${row.id}/restock?qty=${qty}`, 'PATCH'); await load('products') } catch (e) { setError(e.message) }
  }
  async function setOrderStatus(row, status) {
    try { await api(`/admin/orders/${row.id}/status`, 'PATCH', { status }); await load('orders') } catch (e) { setError(e.message) }
  }
  async function toggleOrderHistory(row) {
    if (historyOrder === row.id) { setHistoryOrder(null); return }
    try { setOrderEvents(await api(`/orders/${row.id}/events`)); setHistoryOrder(row.id) } catch (e) { setError(e.message) }
  }
  async function setQuoteStatus(row, status) {
    try { await api(`/admin/quotations/${row.id}`, 'PATCH', { status }); await load('quotations') } catch (e) { setError(e.message) }
  }

  return <div className="admin-shell">
    {open && <button className="admin-backdrop" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    <aside className={`admin-sidebar ${open ? 'is-open' : ''}`}>
      <div className="admin-brand"><img className="admin-logo" src="/logo.png" alt="Sivajothi Packagings"/><div><strong>Sivajothi</strong><small>Admin workspace</small></div></div>
      <nav aria-label="Admin navigation">
        {menu.map(([key, label]) => <button key={key} className={tab === key ? 'selected' : ''} onClick={() => navigate(key)}>
          <span className="admin-nav-dot" />{label}
        </button>)}
      </nav>
      <button className="admin-logout" onClick={onLogout}>Log out</button>
    </aside>
    <div className="admin-main">
      <div className="admin-topbar">
        <button className="admin-menu-toggle" aria-label="Toggle navigation" onClick={() => setOpen(!open)}>☰</button>
        <img className="admin-top-logo" src="/logo.png" alt="" />
        <div><small>Administration</small><h1>{menu.find(([key]) => key === tab)?.[1]}</h1></div>
        <div className="admin-user"><span className="admin-avatar">A</span><span><strong>Administrator</strong><small>{user}</small></span></div>
      </div>
      <main className="admin-content">
        {error && <div className="admin-error" role="alert">{error}<button onClick={() => setError('')}>Dismiss</button></div>}
        {busy && <p className="admin-muted" role="status">Loading…</p>}
        {tab === 'dashboard' && <DashboardView summary={summary} navigate={navigate} />}
        {tab === 'products' && <>
          <div className="admin-toolbar"><div><h2>Products</h2><p>Inventory and public catalogue</p></div><button onClick={() => beginEdit(null)}>Add product</button></div>
          <div className="admin-tools"><input aria-label="Search products" placeholder="Search products" value={search} onChange={e => { setSearch(e.target.value); setPage(0) }} />
            <span>{filtered.length} products</span></div>
          {showForm ? <form className="admin-form" onSubmit={saveProduct}>
            <div className="admin-form-head"><h3>{editing ? 'Edit product' : 'Add product'}</h3><button type="button" className="quiet" onClick={() => { setEditing(null); setShowForm(false); setForm(blankProduct) }}>Close</button></div>
            <label>Product name<input required maxLength="100" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
            <label>Category<input maxLength="100" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} /></label>
            <label>Image path<input maxLength="500" placeholder="photos/product-0.jpeg" value={form.imagePath} onChange={e => setForm({ ...form, imagePath: e.target.value })} /></label>
            <label>Upload product photo<input type="file" accept="image/png,image/jpeg" onChange={e => setForm({ ...form, imageFile: e.target.files?.[0] })} /></label>
            <label>Description<textarea rows="3" maxLength="4000" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label>
            <div className="admin-form-row"><label>Price<input type="number" min="0" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} /></label>
              <label>Stock<input type="number" min="0" step="1" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} /></label>
              <label>Reorder level<input type="number" min="0" step="1" value={form.reorderLevel} onChange={e => setForm({ ...form, reorderLevel: e.target.value })} /></label>
              <label>HSN code<input maxLength="30" value={form.hsnCode} onChange={e => setForm({ ...form, hsnCode: e.target.value })} /></label></div>
            <button type="submit">Save product</button>
          </form> : null}
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Product</th><th>Price</th><th>Stock</th><th>Reserved</th><th>State</th><th>Actions</th></tr></thead><tbody>
            {shown.map(p => <tr key={p.id}><td><strong>{p.name}</strong><small>{p.category || 'Uncategorised'}</small></td><td>₹{Number(p.price || 0).toLocaleString('en-IN')}</td>
              <td>{p.stock}</td><td>{p.reserved}</td><td><span className={`admin-pill ${(p.stock - p.reserved <= p.reorderLevel) ? 'warn' : 'good'}`}>{(p.stock - p.reserved <= p.reorderLevel) ? 'Low stock' : 'In stock'}</span></td>
              <td className="admin-actions"><button className="quiet" onClick={() => beginEdit(p)}>Edit</button><button className="quiet" onClick={() => restock(p)}>Restock</button><button className="danger-link" onClick={() => removeProduct(p)}>Hide</button></td></tr>)}
            {!shown.length && <tr><td colSpan="6" className="admin-empty">No products found.</td></tr>}
          </tbody></table></div><Pager page={page} pages={Math.ceil(filtered.length / 10)} setPage={setPage} />
        </>}
        {tab === 'orders' && <>
          <div className="admin-toolbar"><div><h2>Orders</h2><p>Order status changes are recorded in the order history.</p></div></div>
          <div className="admin-tools"><input aria-label="Search orders" placeholder="Search orders" value={search} onChange={e => { setSearch(e.target.value); setPage(0) }} /><span>{filtered.length} orders</span></div>
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Product</th><th>Quantity</th><th>Amount</th><th>Status</th><th>History</th></tr></thead><tbody>
            {shown.map(o => <><tr key={o.id}><td>#{o.id}</td><td>{o.customer}</td><td>{o.productNameSnapshot || `Product ${o.productId}`}</td><td>{o.quantity}</td><td>₹{Number(o.totalAmount || 0).toLocaleString('en-IN')}</td>
              <td><select aria-label={`Order ${o.id} status`} value={o.status} onChange={e => setOrderStatus(o, e.target.value)}>{stages.map(s => <option key={s}>{s}</option>)}</select></td><td><button className="quiet" onClick={() => toggleOrderHistory(o)}>{historyOrder === o.id ? 'Hide' : 'View'}</button></td></tr>
              {historyOrder === o.id && <tr key={`${o.id}-history`}><td colSpan="7"><ol className="order-history">{orderEvents.map(event => <li key={event.id}>{event.status} · {new Date(event.createdAt).toLocaleString()} · {event.changedBy}</li>)}</ol></td></tr>}</>)}
            {!shown.length && <tr><td colSpan="6" className="admin-empty">No orders found.</td></tr>}
          </tbody></table></div><Pager page={page} pages={Math.ceil(filtered.length / 10)} setPage={setPage} />
        </>}
        {false && tab === 'quotations' && <>
          <div className="admin-toolbar"><div><h2>Quotation requests</h2><p>Requests submitted through the public quotation form.</p></div></div>
          <div className="admin-tools"><input aria-label="Search quotations" placeholder="Search quotations" value={search} onChange={e => { setSearch(e.target.value); setPage(0) }} /><span>{filtered.length} requests</span></div>
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Reference</th><th>Customer</th><th>Product</th><th>Quantity</th><th>Details</th><th>Status</th></tr></thead><tbody>
            {shown.map(q => <tr key={q.id}><td>Q-{q.id}<small>{q.createdAt ? new Date(q.createdAt).toLocaleDateString() : ''}</small></td><td><strong>{q.name}</strong><small>{q.company || ''} · {q.phone}</small></td>
              <td>{q.product}<small>{q.size || ''} {q.flute || ''}</small></td><td>{q.quantity}</td><td className="admin-description">{q.details || '—'}</td>
              <td><select aria-label={`Quotation ${q.id} status`} value={q.status || 'NEW'} onChange={e => setQuoteStatus(q, e.target.value)}>{quoteStates.map(s => <option key={s}>{s}</option>)}</select></td></tr>)}
            {!shown.length && <tr><td colSpan="6" className="admin-empty">No quotation requests found.</td></tr>}
          </tbody></table></div><Pager page={page} pages={Math.ceil(filtered.length / 10)} setPage={setPage} />
        </>}
        {false && tab === 'customers' && <>
          <div className="admin-toolbar"><div><h2>Customers</h2><p>Registered customer accounts</p></div></div>
          <div className="admin-tools"><input aria-label="Search customers" placeholder="Search customers" value={search} onChange={e => { setSearch(e.target.value); setPage(0) }} /><span>{filtered.length} customers</span></div>
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Customer</th><th>Email</th><th>Phone</th><th>Address</th><th>Account</th></tr></thead><tbody>
            {shown.map(c => <tr key={c.email}><td>{c.name}</td><td>{c.email}</td><td>{c.phone || '—'}</td><td>{c.address || '—'}</td><td><span className={`admin-pill ${c.active ? 'good' : 'muted'}`}>{c.active ? 'Active' : 'Inactive'}</span></td></tr>)}
            {!shown.length && <tr><td colSpan="5" className="admin-empty">No customer accounts found.</td></tr>}
          </tbody></table></div><Pager page={page} pages={Math.ceil(filtered.length / 10)} setPage={setPage} />
        </>}
        {['blogs','website','customers','enquiries','quotations','invoices','documents','reports'].includes(tab) && <AdminModules tab={tab} api={api} token={token} />}
      </main>
    </div>
  </div>
}

function DashboardView({ summary, navigate }) {
  if (!summary) return <div className="admin-empty">Dashboard data will appear when the API is available.</div>
  const cards = [
    ['Total orders', summary.totalOrders, 'orders'], ['Open orders', summary.pendingOrders, 'orders'],
    ['New enquiries', summary.newEnquiries, 'enquiries'], ['Revenue this month', `₹${Number(summary.revenueThisMonth || 0).toLocaleString('en-IN')}`, 'orders'],
    ['Unpaid invoices', summary.unpaidInvoices ?? '—', 'invoices'], ['Low stock items', summary.lowStockProducts, 'products'],
  ]
  const statuses = ['PLACED', 'CONFIRMED', 'PRODUCTION', 'DISPATCHED', 'DELIVERED', 'CANCELLED']
  return <>
    <div className="admin-welcome"><div><p className="admin-eyebrow">OVERVIEW</p><h2>Welcome back</h2><p>Here’s what’s happening across your store.</p></div><button onClick={() => navigate('products')}>Manage products</button></div>
    <div className="admin-stat-grid">{cards.map(([label, value, target]) => <button className="admin-stat" key={label} onClick={() => navigate(target)}><small>{label}</small><strong>{value ?? 0}</strong><span>View details →</span></button>)}</div>
    <div className="admin-dashboard-grid"><section className="admin-card"><div className="admin-card-head"><div><h3>Recent orders</h3><small>Latest activity</small></div><button className="quiet" onClick={() => navigate('orders')}>All orders</button></div>
      {(summary.recentOrders || []).length ? <div className="admin-activity">{summary.recentOrders.map(o => <div key={o.id}><span className="admin-activity-mark">↗</span><div><strong>Order #{o.id}</strong><small>{o.customer} · {o.productNameSnapshot || `Product ${o.productId}`}</small></div><span className="admin-pill">{o.status}</span></div>)}</div> : <p className="admin-muted">No orders yet.</p>}
    </section><section className="admin-card"><div className="admin-card-head"><div><h3>Low stock</h3><small>Needs attention</small></div><button className="quiet" onClick={() => navigate('products')}>Inventory</button></div>
      {(summary.lowStockItems || []).length ? <div className="admin-activity">{summary.lowStockItems.map(p => <div key={p.id}><span className="admin-activity-mark warn-mark">!</span><div><strong>{p.name}</strong><small>{p.stock - p.reserved} available · reorder at {p.reorderLevel}</small></div><span className="admin-pill warn">Low</span></div>)}</div> : <p className="admin-muted">All active catalogue items are above their reorder levels.</p>}
    </section></div>
    <section className="admin-card admin-quick"><div className="admin-card-head"><div><h3>Order status overview</h3><small>Current orders by stage</small></div></div><div className="admin-status-grid">{statuses.map(s => {
      const count = summary.orderStatusCounts?.[s] || 0
      return <div key={s}><span>{s}</span><strong>{count}</strong></div>
    })}</div></section>
    <section className="admin-card"><div className="admin-card-head"><div><h3>Recent enquiries</h3><small>Incoming quotation requests</small></div><button className="quiet" onClick={() => navigate('enquiries')}>View requests</button></div>
      {(summary.recentEnquiries || []).length ? <div className="admin-activity">{summary.recentEnquiries.map(q => <div key={q.id}><span className="admin-activity-mark">✉</span><div><strong>{q.name} · {q.company || q.phone}</strong><small>{q.requirements || q.description}</small></div><span className="admin-pill">{q.status || 'NEW'}</span></div>)}</div> : <p className="admin-muted">No enquiries received yet.</p>}
    </section>
    <section className="admin-card"><div className="admin-card-head"><div><h3>Recent admin activity</h3><small>Latest changes made in this panel</small></div></div>
      {(summary.recentActivities || []).length ? <div className="admin-activity">{summary.recentActivities.map(a => <div key={a.id}><span className="admin-activity-mark">•</span><div><strong>{a.action.replaceAll('.', ' ')}</strong><small>{a.target} · {a.administrator}</small></div><span className="admin-pill">{new Date(a.createdAt).toLocaleString()}</span></div>)}</div> : <p className="admin-muted">No admin changes recorded yet.</p>}
    </section>
  </>
}

function Pager({ page, pages, setPage }) {
  return pages > 1 && <div className="admin-pager"><button disabled={!page} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page + 1} of {pages}</span><button disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Next</button></div>
}
