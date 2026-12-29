import { useEffect, useState } from 'react'

async function download(path, token) {
  const response = await fetch('/api' + path, { headers: { Authorization: token } })
  if (!response.ok) throw new Error('Download failed. Refresh and try again.')
  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = path.split('/').pop().split('?')[0] || 'download'
  link.click()
  URL.revokeObjectURL(url)
}

function useRows(api, path) {
  const [rows, setRows] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function reload() {
    setBusy(true)
    setError('')
    try { setRows(await api(path) || []) } catch (e) { setError(e.message) }
    finally { setBusy(false) }
  }
  useEffect(() => { reload() }, [path])
  return { rows, error, setError, busy, reload }
}

function Box({ title, children }) {
  return <section className="admin-card admin-module"><div className="admin-card-head"><h2>{title}</h2></div>{children}</section>
}
function Input({ label, ...props }) {
  return <label className="admin-field">{label}<input {...props} /></label>
}
function Search({ value, onChange, label = 'Search this list' }) {
  return <div className="admin-tools"><input aria-label={label} placeholder={label} value={value} onChange={e => onChange(e.target.value)} /></div>
}
function matches(row, query) {
  return JSON.stringify(row).toLowerCase().includes(query.trim().toLowerCase())
}
function ErrorText({ children }) { return children ? <p role="alert" className="admin-error">{children}</p> : null }

export function AdminModules({ tab, api, token }) {
  if (tab === 'blogs') return <Blogs api={api} />
  if (tab === 'website') return <Website api={api} />
  if (tab === 'customers') return <Customers api={api} />
  if (tab === 'enquiries') return <Enquiries api={api} />
  if (tab === 'quotations') return <Quotations api={api} token={token} />
  if (tab === 'invoices') return <Invoices api={api} token={token} />
  if (tab === 'documents') return <Documents api={api} token={token} />
  if (tab === 'reports') return <Reports api={api} token={token} />
  return null
}

function Blogs({ api }) {
  const data = useRows(api, '/admin/blogs')
  const fresh = { title: '', content: '', category: '', coverImagePath: '', published: false }
  const [form, setForm] = useState(fresh)
  const [editing, setEditing] = useState(null)
  const [search, setSearch] = useState('')
  const visible = data.rows.filter(row => matches(row, search))
  function open(blog) {
    setEditing(blog?.id ?? null)
    setForm(blog ? { title: blog.title, content: blog.content, category: blog.category || '', coverImagePath: blog.coverImagePath || '', published: blog.published, publicationDate: blog.publicationDate } : fresh)
  }
  async function save(event) {
    event.preventDefault()
    try {
      const { coverFile, ...body } = form
      const saved = await api(editing ? `/admin/blogs/${editing}` : '/admin/blogs', editing ? 'PUT' : 'POST', body)
      if (coverFile) { const file = new FormData(); file.append('file', coverFile); await api(`/admin/blogs/${saved.id}/cover`, 'POST', file) }
      setEditing(null); setForm(fresh); await data.reload()
    } catch (e) { data.setError(e.message) }
  }
  async function unpublish(blog) {
    if (!window.confirm(`Unpublish “${blog.title}”?`)) return
    try { await api(`/admin/blogs/${blog.id}`, 'DELETE'); await data.reload() } catch (e) { data.setError(e.message) }
  }
  return <Box title="Blogs">
    <p>Write articles, save drafts, and publish them on the public Blog page.</p>
    <ErrorText>{data.error}</ErrorText><button onClick={() => open(null)}>New blog</button>
    {(editing !== null || form.title !== '') && <form className="admin-form" onSubmit={save}>
      <div className="admin-form-head"><h3>{editing ? 'Edit blog' : 'New blog'}</h3><button type="button" className="quiet" onClick={() => { setEditing(null); setForm(fresh) }}>Close</button></div>
      <Input label="Title" required maxLength="180" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
      <Input label="Category" maxLength="100" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} />
      <label className="admin-field">Article<textarea required rows="10" value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} /></label>
      <Input label="Cover image path" value={form.coverImagePath} onChange={e => setForm({ ...form, coverImagePath: e.target.value })} />
      <label className="admin-field">Upload cover image<input type="file" accept="image/png,image/jpeg" onChange={e => setForm({ ...form, coverFile: e.target.files?.[0] })} /></label>
      <label><input type="checkbox" checked={form.published} onChange={e => setForm({ ...form, published: e.target.checked })} /> Published</label>
      <button>Save blog</button>
    </form>}
    <Search value={search} onChange={setSearch} label="Search blogs" />
    <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Updated</th><th>Actions</th></tr></thead><tbody>
      {visible.map(blog => <tr key={blog.id}><td>{blog.title}</td><td>{blog.category || '—'}</td><td>{blog.published ? 'Published' : 'Draft'}</td><td>{blog.updatedAt ? new Date(blog.updatedAt).toLocaleDateString() : '—'}</td><td><button className="quiet" onClick={() => open(blog)}>Edit</button><button className="danger-link" onClick={() => unpublish(blog)}>Unpublish</button></td></tr>)}
      {!visible.length && <tr><td colSpan="5" className="admin-empty">No blogs found.</td></tr>}
    </tbody></table></div>
  </Box>
}

function Website({ api }) {
  const data = useRows(api, '/admin/website')
  const keys = ['site.name', 'site.tagline', 'site.logo', 'home.headline', 'home.intro', 'about.body', 'quality.body', 'contact.address', 'contact.phone', 'contact.email', 'gallery.photos', 'gallery.clients']
  const [key, setKey] = useState('home.headline')
  const [value, setValue] = useState('')
  const [search, setSearch] = useState('')
  useEffect(() => { setValue(data.rows[key] || '') }, [data.rows, key])
  async function save() {
    try { await api('/admin/website', 'PUT', { key, value }); await data.reload() } catch (e) { data.setError(e.message) }
  }
  async function upload(file) {
    if (!file) return
    const body = new FormData(); body.append('file', file)
    try { const response = await api('/admin/website/media', 'POST', body); setValue(response.url) } catch (e) { data.setError(e.message) }
  }
  const entries = Object.entries(data.rows).filter(([field, content]) => matches({ field, content }, search))
  const options = [...new Set([...keys, ...Object.keys(data.rows)])]
  return <Box title="Website content">
    <p>Edit the public site text and image references. Gallery photos and client logos can be entered as JSON arrays of image paths.</p>
    <ErrorText>{data.error}</ErrorText>
    <label className="admin-field">Content field<select value={key} onChange={e => setKey(e.target.value)}>{options.map(field => <option key={field}>{field}</option>)}</select></label>
    <label className="admin-field">Value<textarea rows="8" value={value} onChange={e => setValue(e.target.value)} /></label>
    <label className="admin-field">Upload image<input type="file" accept="image/png,image/jpeg" onChange={e => upload(e.target.files?.[0])} /></label>
    <button onClick={save}>Save content</button>
    <h3>Current fields</h3><Search value={search} onChange={setSearch} label="Search website fields" />
    <div className="admin-table-wrap"><table className="admin-table"><tbody>{entries.map(([field, content]) => <tr key={field}><th>{field}</th><td>{content}</td><td><button className="quiet" onClick={() => setKey(field)}>Edit</button><button className="danger-link" onClick={async () => { if (!window.confirm(`Remove website field “${field}”?`)) return; try { await api(`/admin/website/${encodeURIComponent(field)}`, 'DELETE'); if (key === field) { setKey('home.headline'); setValue('') }; await data.reload() } catch (e) { data.setError(e.message) } }}>Delete</button></td></tr>)}
      {!entries.length && <tr><td className="admin-empty">No content fields found.</td></tr>}</tbody></table></div>
  </Box>
}

function Customers({ api }) {
  const data = useRows(api, '/admin/customers')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [customer, setCustomer] = useState(null)
  const [orders, setOrders] = useState([])
  const [invoices, setInvoices] = useState([])
  const [payments, setPayments] = useState([])
  const visible = data.rows.filter(row => matches(row, search))
  async function choose(row) {
    setSelected(row); setCustomer({ name: row.name, phone: row.phone || '', address: row.address || '', active: row.active })
    try {
      const path = `/admin/customers/${encodeURIComponent(row.email)}`
      setOrders(await api(`${path}/orders`)); setInvoices(await api(`${path}/invoices`)); setPayments(await api(`${path}/payments`))
    } catch (e) { data.setError(e.message) }
  }
  async function saveCustomer(event) {
    event.preventDefault()
    try {
      await api(`/admin/customers/${encodeURIComponent(selected.email)}`, 'PUT', customer)
      await data.reload(); setSelected({ ...selected, ...customer })
    } catch (e) { data.setError(e.message) }
  }
  async function toggle(row) {
    try { await api(`/admin/customers/${encodeURIComponent(row.email)}`, 'PUT', { name: row.name, phone: row.phone || '', address: row.address || '', active: !row.active }); await data.reload() }
    catch (e) { data.setError(e.message) }
  }
  return <Box title="Customers">
    <ErrorText>{data.error}</ErrorText><Search value={search} onChange={setSearch} label="Search customers" />
    <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Address</th><th>Status</th><th>History</th></tr></thead><tbody>
      {visible.map(row => <tr key={row.email}><td>{row.name}</td><td>{row.email}</td><td>{row.phone || '—'}</td><td>{row.address || '—'}</td><td><button className="quiet" onClick={() => toggle(row)}>{row.active ? 'Deactivate' : 'Activate'}</button></td><td><button className="quiet" onClick={() => choose(row)}>View / edit</button></td></tr>)}
      {!visible.length && <tr><td colSpan="6" className="admin-empty">No customers found.</td></tr>}
    </tbody></table></div>
    {selected && customer && <section className="admin-card"><div className="admin-card-head"><h3>{selected.email}</h3><button className="quiet" onClick={() => setSelected(null)}>Close</button></div>
      <form className="admin-form" onSubmit={saveCustomer}><Input label="Name" required value={customer.name} onChange={e => setCustomer({ ...customer, name: e.target.value })} /><Input label="Phone" value={customer.phone} onChange={e => setCustomer({ ...customer, phone: e.target.value })} /><label className="admin-field">Address<textarea value={customer.address} onChange={e => setCustomer({ ...customer, address: e.target.value })} /></label><label><input type="checkbox" checked={customer.active} onChange={e => setCustomer({ ...customer, active: e.target.checked })} /> Active</label><button>Save customer</button></form>
      <h3>Order history</h3><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Product</th><th>Qty</th><th>Amount</th><th>Status</th></tr></thead><tbody>{orders.map(o => <tr key={o.id}><td>#{o.id}</td><td>{o.productNameSnapshot || `Product ${o.productId}`}</td><td>{o.quantity}</td><td>₹{Number(o.totalAmount || 0).toLocaleString('en-IN')}</td><td>{o.status}</td></tr>)}{!orders.length && <tr><td colSpan="5">No orders.</td></tr>}</tbody></table></div>
      <h3>Invoice history</h3><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Invoice</th><th>Date</th><th>Total</th><th>Status</th></tr></thead><tbody>{invoices.map(i => <tr key={i.id}><td>{i.invoiceNumber}</td><td>{i.invoiceDate}</td><td>₹{i.totalAmount}</td><td>{i.cancelled ? 'Cancelled' : i.paymentStatus}</td></tr>)}{!invoices.length && <tr><td colSpan="4">No invoices.</td></tr>}</tbody></table></div>
      <h3>Payment history</h3><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Date</th><th>Invoice</th><th>Amount</th><th>Method</th><th>Reference</th><th>Status</th></tr></thead><tbody>{payments.map(p => <tr key={p.id}><td>{new Date(p.recordedAt).toLocaleString()}</td><td>{invoices.find(i => i.id === p.invoiceId)?.invoiceNumber || `#${p.invoiceId}`}</td><td>₹{p.amount}</td><td>{p.method}</td><td>{p.reference || '—'}</td><td>{p.cancelled ? 'Cancelled' : 'Recorded'}</td></tr>)}{!payments.length && <tr><td colSpan="6">No payments.</td></tr>}</tbody></table></div>
    </section>}
  </Box>
}

function Enquiries({ api }) {
  const data = useRows(api, '/admin/enquiries')
  const [search, setSearch] = useState('')
  const [draftNotes, setDraftNotes] = useState({})
  const [openNotes, setOpenNotes] = useState(null)
  const [notes, setNotes] = useState([])
  const states = ['NEW', 'CONTACTED', 'QUOTED', 'CLOSED']
  const visible = data.rows.filter(row => matches(row, search))
  async function status(enquiry, value) {
    try { await api(`/admin/enquiries/${enquiry.id}`, 'PATCH', { status: value }); await data.reload() } catch (e) { data.setError(e.message) }
  }
  async function addNote(enquiry) {
    const note = draftNotes[enquiry.id]?.trim()
    if (!note) return
    try { await api(`/admin/enquiries/${enquiry.id}/notes`, 'POST', { note }); setDraftNotes({ ...draftNotes, [enquiry.id]: '' }); if (openNotes === enquiry.id) setNotes(await api(`/admin/enquiries/${enquiry.id}/notes`)) }
    catch (e) { data.setError(e.message) }
  }
  async function showNotes(enquiry) {
    try { setOpenNotes(enquiry.id); setNotes(await api(`/admin/enquiries/${enquiry.id}/notes`)) } catch (e) { data.setError(e.message) }
  }
  async function createQuote(enquiry) {
    const gst = window.prompt('GST rate (%)', '18')
    if (gst === null) return
    const rate = Number(gst)
    if (!Number.isFinite(rate) || rate < 0 || rate > 100) { data.setError('Enter a GST rate from 0 to 100.'); return }
    try { const quote = await api(`/admin/quotations/from-enquiry/${enquiry.id}`, 'POST', { gstRate: rate, terms: 'Valid for 30 days' }); window.alert(`Draft quotation Q-${quote.id} created. Add line items in Quotations.`); await data.reload() }
    catch (e) { data.setError(e.message) }
  }
  return <Box title="Enquiries">
    <ErrorText>{data.error}</ErrorText><Search value={search} onChange={setSearch} label="Search enquiries" />
    <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Contact</th><th>Requirements</th><th>Description</th><th>Status</th><th>Notes</th><th>Actions</th></tr></thead><tbody>
      {visible.map(enquiry => <tr key={enquiry.id}><td>{enquiry.name}<small>{enquiry.email} · {enquiry.phone}</small></td><td>{enquiry.requirements || '—'}</td><td>{enquiry.description}</td><td><select value={enquiry.status} onChange={e => status(enquiry, e.target.value)}>{states.map(value => <option key={value}>{value}</option>)}</select></td><td><input value={draftNotes[enquiry.id] || ''} onChange={e => setDraftNotes({ ...draftNotes, [enquiry.id]: e.target.value })} placeholder="Admin note" /><button className="quiet" onClick={() => addNote(enquiry)}>Save</button><button className="quiet" onClick={() => showNotes(enquiry)}>History</button></td><td><button onClick={() => createQuote(enquiry)}>Create quotation</button>{enquiry.status !== 'CLOSED' && <button className="danger-link" onClick={async () => { if (!window.confirm(`Close enquiry from ${enquiry.name}?`)) return; try { await api(`/admin/enquiries/${enquiry.id}`, 'DELETE'); await data.reload() } catch (e) { data.setError(e.message) } }}>Close</button>}</td></tr>)}
      {!visible.length && <tr><td colSpan="6" className="admin-empty">No enquiries found.</td></tr>}
    </tbody></table></div>
    {openNotes !== null && <section className="admin-card"><div className="admin-card-head"><h3>Enquiry #{openNotes} notes</h3><button className="quiet" onClick={() => setOpenNotes(null)}>Close</button></div>{notes.length ? <ul>{notes.map(note => <li key={note.id}>{note.note} — {note.createdBy}, {new Date(note.createdAt).toLocaleString()}</li>)}</ul> : <p>No notes yet.</p>}</section>}
  </Box>
}

function Quotations({ api, token }) {
  const data = useRows(api, '/admin/quotations')
  const [catalog, setCatalog] = useState([])
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [items, setItems] = useState([])
  const fresh = { productId: '', description: '', quantity: 1, rate: '' }
  const [item, setItem] = useState(fresh)
  const [editingItem, setEditingItem] = useState(null)
  const states = ['NEW', 'DRAFT', 'SENT', 'ACCEPTED', 'REJECTED', 'EXPIRED']
  const visible = data.rows.filter(row => matches(row, search))
  useEffect(() => { api('/admin/products').then(setCatalog).catch(e => data.setError(e.message)) }, [])
  async function open(quote) {
    setSelected(quote); setEditingItem(null); setItem(fresh)
    try { setItems(await api(`/admin/quotations/${quote.id}/items`)) } catch (e) { data.setError(e.message) }
  }
  function editLine(line) { setEditingItem(line.id); setItem({ productId: line.productId || '', description: line.description, quantity: line.quantity, rate: line.rate }) }
  async function saveItem(event) {
    event.preventDefault()
    const body = { ...item, productId: item.productId ? Number(item.productId) : null, quantity: Number(item.quantity), rate: Number(item.rate) }
    try {
      const path = `/admin/quotations/${selected.id}/items${editingItem ? `/${editingItem}` : ''}`
      await api(path, editingItem ? 'PUT' : 'POST', body)
      setItems(await api(`/admin/quotations/${selected.id}/items`)); setItem(fresh); setEditingItem(null); await data.reload()
    } catch (e) { data.setError(e.message) }
  }
  async function removeLine(line) {
    if (!window.confirm(`Remove “${line.description}” from this quotation?`)) return
    try { await api(`/admin/quotations/${selected.id}/items/${line.id}`, 'DELETE'); setItems(await api(`/admin/quotations/${selected.id}/items`)); await data.reload() } catch (e) { data.setError(e.message) }
  }
  return <Box title="Quotations">
    <ErrorText>{data.error}</ErrorText><Search value={search} onChange={setSearch} label="Search quotations" />
    <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Quote</th><th>Customer</th><th>Request</th><th>Subtotal</th><th>GST</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead><tbody>
      {visible.map(quote => <tr key={quote.id}><td>Q-{quote.id}</td><td>{quote.name}<small>{quote.email || quote.phone}</small></td><td>{quote.product}</td><td>₹{Number(quote.subtotal || 0).toFixed(2)}</td><td>₹{Number(quote.gstAmount || 0).toFixed(2)}</td><td>₹{Number(quote.totalAmount || 0).toFixed(2)}</td><td><select value={quote.status || 'NEW'} onChange={async e => { try { await api(`/admin/quotations/${quote.id}`, 'PATCH', { status: e.target.value }); await data.reload() } catch (error) { data.setError(error.message) } }}>{states.map(value => <option key={value}>{value}</option>)}</select></td><td><button className="quiet" onClick={() => open(quote)}>Items</button><button className="quiet" onClick={() => download(`/admin/quotations/${quote.id}/pdf`, token).catch(e => data.setError(e.message))}>PDF</button>{quote.status === 'ACCEPTED' && !quote.convertedOrderId && <button onClick={async () => { try { await api(`/admin/quotations/${quote.id}/convert-order`, 'POST'); await data.reload() } catch (e) { data.setError(e.message) } }}>Convert</button>}{!quote.convertedOrderId && <button className="danger-link" onClick={async () => { if (!window.confirm(`Delete quotation Q-${quote.id}?`)) return; try { await api(`/admin/quotations/${quote.id}`, 'DELETE'); await data.reload() } catch (e) { data.setError(e.message) } }}>Delete</button>}</td></tr>)}
      {!visible.length && <tr><td colSpan="8" className="admin-empty">No quotations found.</td></tr>}
    </tbody></table></div>
    {selected && <section className="admin-card"><div className="admin-card-head"><h3>Quotation Q-{selected.id} items</h3><button className="quiet" onClick={() => setSelected(null)}>Close</button></div>
      <p>Subtotal ₹{Number(selected.subtotal || 0).toFixed(2)} · GST ₹{Number(selected.gstAmount || 0).toFixed(2)} · Total ₹{Number(selected.totalAmount || 0).toFixed(2)}</p>
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Description</th><th>Qty</th><th>Rate</th><th>Amount</th>{!selected.convertedOrderId && <th>Actions</th>}</tr></thead><tbody>{items.map(line => <tr key={line.id}><td>{line.description}</td><td>{line.quantity}</td><td>₹{line.rate}</td><td>₹{line.amount}</td>{!selected.convertedOrderId && <td><button className="quiet" onClick={() => editLine(line)}>Edit</button><button className="danger-link" onClick={() => removeLine(line)}>Remove</button></td>}</tr>)}{!items.length && <tr><td colSpan="5">No line items.</td></tr>}</tbody></table></div>
      {!selected.convertedOrderId && (!items.length || editingItem) && <form className="admin-form" onSubmit={saveItem}><h3>{editingItem ? 'Edit line item' : 'Add line item'}</h3><p>Orders in this website use one catalogue product per order. Set the quoted unit rate here; product prices remain editable under Products.</p><label className="admin-field">Catalogue product<select required value={item.productId} onChange={e => { const product = catalog.find(row => String(row.id) === e.target.value); setItem({ ...item, productId: e.target.value, description: product?.name || item.description }) }}><option value="">Select product</option>{catalog.filter(row => row.active !== false).map(product => <option key={product.id} value={product.id}>{product.name} · {product.stock - product.reserved} available</option>)}</select></label><Input label="Description" required maxLength="180" value={item.description} onChange={e => setItem({ ...item, description: e.target.value })} /><Input label="Quantity" type="number" min="1" value={item.quantity} onChange={e => setItem({ ...item, quantity: e.target.value })} /><Input label="Unit rate (₹)" required type="number" min="0" step="0.01" value={item.rate} onChange={e => setItem({ ...item, rate: e.target.value })} /><button>{editingItem ? 'Save line item' : 'Add line item'}</button>{editingItem && <button type="button" className="quiet" onClick={() => { setEditingItem(null); setItem(fresh) }}>Cancel edit</button>}</form>}
    </section>}
  </Box>
}

function Invoices({ api, token }) {
  const data = useRows(api, '/admin/invoices')
  const [search, setSearch] = useState('')
  const [orders, setOrders] = useState([])
  const [orderId, setOrderId] = useState('')
  const [gstRate, setGstRate] = useState(18)
  const [payment, setPayment] = useState({ amount: '', method: 'CASH', reference: '' })
  const [active, setActive] = useState(null)
  const [payments, setPayments] = useState([])
  const visible = data.rows.filter(row => matches(row, search))
  useEffect(() => { api('/admin/orders').then(setOrders).catch(e => data.setError(e.message)) }, [])
  async function create() {
    if (!orderId) return
    try { await api('/admin/invoices', 'POST', { orderId: Number(orderId), gstRate: Number(gstRate) }); await data.reload() } catch (e) { data.setError(e.message) }
  }
  async function openPayments(invoice) {
    setActive(invoice)
    try { setPayments(await api(`/admin/invoices/${invoice.id}/payments`)) } catch (e) { data.setError(e.message) }
  }
  async function record() {
    try { await api(`/admin/invoices/${active.id}/payments`, 'POST', { ...payment, amount: Number(payment.amount) }); setPayment({ amount: '', method: 'CASH', reference: '' }); await openPayments(active); await data.reload() }
    catch (e) { data.setError(e.message) }
  }
  async function cancelInvoice(invoice) {
    if (!window.confirm(`Cancel invoice ${invoice.invoiceNumber}? It will remain in the invoice history.`)) return
    try { await api(`/admin/invoices/${invoice.id}/cancel`, 'PATCH'); await data.reload() } catch (e) { data.setError(e.message) }
  }
  async function cancelPayment(row) {
    if (!window.confirm(`Cancel this ${row.amount} payment?`)) return
    try { await api(`/admin/payments/${row.id}/cancel`, 'PATCH'); await openPayments(active); await data.reload() } catch (e) { data.setError(e.message) }
  }
  return <Box title="Invoices and payments">
    <ErrorText>{data.error}</ErrorText>
    <div className="admin-inline"><label>Order<select value={orderId} onChange={e => setOrderId(e.target.value)}><option value="">Select order</option>{orders.map(order => <option key={order.id} value={order.id}>#{order.id} · {order.customer} · ₹{order.totalAmount}</option>)}</select></label><label>GST %<input type="number" min="0" max="100" value={gstRate} onChange={e => setGstRate(e.target.value)} /></label><button onClick={create}>Create invoice</button></div>
    <Search value={search} onChange={setSearch} label="Search invoices" />
    <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Invoice</th><th>Customer</th><th>Date</th><th>Total</th><th>Paid state</th><th>Actions</th></tr></thead><tbody>
      {visible.map(invoice => <tr key={invoice.id}><td>{invoice.invoiceNumber}</td><td>{invoice.customerName}</td><td>{invoice.invoiceDate}</td><td>₹{invoice.totalAmount}</td><td>{invoice.cancelled ? 'Cancelled' : invoice.paymentStatus}</td><td><button className="quiet" onClick={() => download(`/admin/invoices/${invoice.id}/pdf`, token).catch(e => data.setError(e.message))}>PDF</button><button className="quiet" onClick={() => openPayments(invoice)}>Payments</button>{!invoice.cancelled && <button className="danger-link" onClick={() => cancelInvoice(invoice)}>Cancel</button>}</td></tr>)}
      {!visible.length && <tr><td colSpan="6" className="admin-empty">No invoices found.</td></tr>}
    </tbody></table></div>
    {active && <section className="admin-card"><div className="admin-card-head"><h3>Invoice {active.invoiceNumber} payments</h3><button className="quiet" onClick={() => setActive(null)}>Close</button></div>
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Date</th><th>Amount</th><th>Method</th><th>Reference</th><th>State</th><th>Action</th></tr></thead><tbody>{payments.map(row => <tr key={row.id}><td>{new Date(row.recordedAt).toLocaleString()}</td><td>₹{row.amount}</td><td>{row.method}</td><td>{row.reference || '—'}</td><td>{row.cancelled ? 'Cancelled' : 'Recorded'}</td><td>{!row.cancelled && !active.cancelled && <button className="danger-link" onClick={() => cancelPayment(row)}>Cancel payment</button>}</td></tr>)}{!payments.length && <tr><td colSpan="6">No payments recorded.</td></tr>}</tbody></table></div>
      {!active.cancelled && <div className="admin-form"><h3>Record payment</h3><Input label="Amount" type="number" min="0.01" step="0.01" value={payment.amount} onChange={e => setPayment({ ...payment, amount: e.target.value })} /><label className="admin-field">Method<select value={payment.method} onChange={e => setPayment({ ...payment, method: e.target.value })}><option value="CASH">Cash</option><option value="UPI">UPI</option><option value="BANK_TRANSFER">Bank transfer</option></select></label><Input label="Reference" value={payment.reference} onChange={e => setPayment({ ...payment, reference: e.target.value })} /><button onClick={record}>Save payment</button></div>}
    </section>}
  </Box>
}

function Documents({ api, token }) {
  const data = useRows(api, '/admin/documents')
  const [search, setSearch] = useState('')
  const [file, setFile] = useState(null)
  const [category, setCategory] = useState('General')
  const [customerEmail, setCustomerEmail] = useState('')
  const [orderId, setOrderId] = useState('')
  const visible = data.rows.filter(row => matches(row, search))
  async function upload() {
    if (!file) { data.setError('Choose a file to upload.'); return }
    const body = new FormData(); body.append('file', file); body.append('category', category)
    if (customerEmail) body.append('customerEmail', customerEmail)
    if (orderId) body.append('orderId', orderId)
    try { await api('/admin/documents', 'POST', body); setFile(null); await data.reload() } catch (e) { data.setError(e.message) }
  }
  async function remove(row) {
    if (!window.confirm(`Delete private document “${row.originalName}”?`)) return
    try { await api(`/admin/documents/${row.id}`, 'DELETE'); await data.reload() } catch (e) { data.setError(e.message) }
  }
  return <Box title="Documents">
    <ErrorText>{data.error}</ErrorText><div className="admin-form"><label className="admin-field">File<input type="file" onChange={e => setFile(e.target.files?.[0])} /></label><Input label="Category" maxLength="80" value={category} onChange={e => setCategory(e.target.value)} /><Input label="Customer email (optional)" type="email" value={customerEmail} onChange={e => setCustomerEmail(e.target.value)} /><Input label="Order ID (optional)" type="number" min="1" value={orderId} onChange={e => setOrderId(e.target.value)} /><button onClick={upload}>Upload document</button></div>
    <Search value={search} onChange={setSearch} label="Search documents" />
    <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>File</th><th>Category</th><th>Linked to</th><th>Size</th><th>Uploaded</th><th>Actions</th></tr></thead><tbody>{visible.map(row => <tr key={row.id}><td>{row.originalName}</td><td>{row.category}</td><td>{row.customerEmail || '—'}{row.orderId ? ` / order ${row.orderId}` : ''}</td><td>{Math.ceil(row.sizeBytes / 1024)} KB</td><td>{new Date(row.uploadedAt).toLocaleString()}</td><td><button className="quiet" onClick={() => download(`/admin/documents/${row.id}/download`, token).catch(e => data.setError(e.message))}>Download</button><button className="danger-link" onClick={() => remove(row)}>Delete</button></td></tr>)}{!visible.length && <tr><td colSpan="6" className="admin-empty">No documents found.</td></tr>}</tbody></table></div>
  </Box>
}

function Reports({ api, token }) {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [report, setReport] = useState(null)
  const [error, setError] = useState('')
  async function load() {
    try { setReport(await api(`/admin/reports/monthly?year=${year}&month=${month}`)); setError('') } catch (e) { setError(e.message) }
  }
  useEffect(() => { load() }, [year, month])
  return <Box title="Monthly reports">
    <ErrorText>{error}</ErrorText><div className="admin-inline"><Input label="Month" type="number" min="1" max="12" value={month} onChange={e => setMonth(e.target.value)} /><Input label="Year" type="number" min="2000" max="2200" value={year} onChange={e => setYear(e.target.value)} /><button onClick={load}>Refresh report</button>{report && <><button className="quiet" onClick={() => download(`/admin/reports/monthly/pdf?year=${year}&month=${month}`, token).catch(e => setError(e.message))}>PDF</button><button className="quiet" onClick={() => download(`/admin/reports/monthly/excel?year=${year}&month=${month}`, token).catch(e => setError(e.message))}>Excel</button></>}</div>
    {report && <><div className="admin-stat-grid">{[['Orders', report.totalOrders], ['Completed', report.completedOrders], ['Pending', report.pendingOrders], ['Cancelled', report.cancelledOrders], ['Sales', `₹${report.totalSales}`], ['Payments', `₹${report.paymentsReceived}`], ['Outstanding', `₹${report.pendingPayments}`], ['Enquiries', report.totalEnquiries], ['Quotations', report.totalQuotations]].map(([label, value]) => <div className="admin-stat" key={label}><small>{label}</small><strong>{value}</strong></div>)}</div>
      <h3>Top-selling products</h3><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Product</th><th>Quantity</th><th>Sales</th></tr></thead><tbody>{report.topProducts.map(product => <tr key={product.product}><td>{product.product}</td><td>{product.quantity}</td><td>₹{product.sales}</td></tr>)}{!report.topProducts.length && <tr><td colSpan="3">No orders this month.</td></tr>}</tbody></table></div></>}
  </Box>
}
