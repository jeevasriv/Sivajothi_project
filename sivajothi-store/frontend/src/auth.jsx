import { useState } from 'react'

export function Auth({ onSignIn, error }) {
  const [create, setCreate] = useState(false)
  const [f, set] = useState({ role: 'admin', name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [note, setNote] = useState('')
  const needsEmail = create || f.role === 'customer' || f.role === 'admin'

  function check() {
    const e = {}
    if (create && !f.name.trim()) e.name = 'Enter your name'
    if (needsEmail && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = f.email ? 'Enter a valid email address' : 'Enter your email'
    if (!f.password) e.password = 'Enter your password'
    else if (create && f.password.length < 8) e.password = 'Use at least 8 characters'
    if (create && f.confirm !== f.password) e.confirm = 'Passwords do not match'
    setErrors(e)
    return !Object.keys(e).length
  }
  async function submit() {
    setNote('')
    if (!check()) return
    if (!create) return onSignIn(f.role === 'customer' || f.role === 'admin' ? f.email.toLowerCase() : f.role, f.password, f.role)
    try {
      const r = await fetch('/api/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: f.name, email: f.email, password: f.password }) })
      if (r.status === 409) return setErrors({ email: 'An account with this email already exists' })
      if (!r.ok) throw new Error()
      setCreate(false); set({ ...f, role: 'customer', password: '', confirm: '' }); setNote('Account created. Sign in with your email and password.')
    } catch { setNote('Could not create the account. The server is not reachable.') }
  }
  const field = (key, label, type = 'text') => <label>{label}
    <input type={type} value={f[key]} aria-invalid={!!errors[key]} onChange={e => set({ ...f, [key]: e.target.value })} onKeyDown={e => e.key === 'Enter' && submit()} />
    {errors[key] && <small className="err">{errors[key]}</small>}</label>
  const swap = () => { setCreate(!create); setErrors({}); setNote(''); set({ ...f, role: 'customer', password: '', confirm: '' }) }

  return <section className="glass auth">
    <h2>{create ? 'Create customer account' : 'Sign in'}</h2>
    {!create && <label>Login as
      <select value={f.role} onChange={e => { set({ ...f, role: e.target.value, password: '' }); setErrors({}) }}>
        <option value="admin">Admin</option><option value="staff">Staff</option><option value="customer">Customer</option></select></label>}
    {create && field('name', 'Full name')}
    {needsEmail && field('email', 'Email')}
    {field('password', 'Password', 'password')}
    {create && field('confirm', 'Confirm password', 'password')}
    <button type="button" onClick={submit}>{create ? 'Create account' : 'Sign in'}</button>
    <p role="alert" className="err">{error}</p>
    <p role="status">{note}</p>
    <button type="button" className="link" onClick={swap}>{create ? 'Back to sign in' : 'New customer? Create an account'}</button>
  </section>
}
