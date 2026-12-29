import { useEffect, useState } from 'react'
import { A } from './asset.js'

export function ProductDetail({ id }) {
  const [product, setProduct] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let alive = true
    fetch(`/api/products/${id}`).then(r => { if (!r.ok) throw new Error('Product is unavailable.'); return r.json() })
      .then(p => alive && setProduct(p)).catch(e => alive && setError(e.message))
    return () => { alive = false }
  }, [id])
  if (error) return <section><p><a href="#products">Back to products</a></p><p role="alert">{error}</p></section>
  if (!product) return <p role="status">Loading product…</p>
  return <>
    <p><a href="#products">Back to all products</a></p>
    <section className="calc detail">
      <img src={A(product.imagePath)} alt={product.name} />
      <div><h2>{product.name}</h2><p>{product.description || 'Made to your packaging requirements.'}</p>
        {product.category && <p><strong>Category:</strong> {product.category}</p>}
        <table><tbody>
          <tr><th>Typical build</th><td>3, 5 or 7 ply, made to specification</td></tr>
          <tr><th>Paper</th><td>100 to 330 GSM</td></tr>
          <tr><th>Printing</th><td>Flexo up to 2 colours, offset up to 6 colours</td></tr>
          <tr><th>Testing</th><td>Burst strength, compression and drop tests</td></tr>
        </tbody></table>
        <button onClick={() => { sessionStorage.setItem('quote', product.name + ', size and quantity: '); location.hash = 'quotation' }}>Get a quote</button>
      </div>
    </section>
  </>
}
