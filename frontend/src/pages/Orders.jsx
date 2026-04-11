import { useState, useEffect } from 'react'
import { api } from '../api/client'

const card = {
  background: '#ffffff',
  borderRadius: '10px',
  padding: '24px 28px',
  border: '1px solid #e5e7eb',
}

const inputStyle = {
  width: '100%',
  padding: '9px 13px',
  borderRadius: '6px',
  border: '1px solid #d1d5db',
  background: '#ffffff',
  color: '#111827',
  fontSize: '0.875rem',
  marginTop: 5,
}

const labelStyle = {
  display: 'block',
  color: '#4b5563',
  fontSize: '0.78rem',
  letterSpacing: '0.04em',
}

const badge = (type) => ({
  display: 'inline-block',
  padding: '2px 10px',
  borderRadius: '12px',
  fontSize: '0.75rem',
  fontWeight: 600,
  background: type === 'BUY' ? 'rgba(0,200,100,0.15)' : 'rgba(233,69,96,0.15)',
  color: type === 'BUY' ? '#00c864' : '#e94560',
})

export default function Orders({ ws }) {
  const [form, setForm] = useState({ symbol: 'RELIANCE', order_type: 'BUY', quantity: 1, price: '' })
  const [orders, setOrders] = useState([])
  const [msg, setMsg] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadOrders()
  }, [])

  // Refresh when new order updates arrive via WebSocket
  useEffect(() => {
    if (ws.orderUpdates.length > 0) {
      setOrders(ws.orderUpdates)
    }
  }, [ws.orderUpdates])

  const loadOrders = () => {
    api.getOrders().then(setOrders).catch(() => {})
  }

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMsg(null)
    try {
      const payload = {
        symbol: form.symbol,
        order_type: form.order_type,
        quantity: Number(form.quantity),
        price: form.price ? Number(form.price) : null,
      }
      await api.placeOrder(payload)
      setMsg({ type: 'success', text: 'Order placed and filled!' })
      loadOrders()
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1 style={{ color: '#111827', fontSize: '1.5rem', marginBottom: 24 }}>Orders</h1>

      {/* Place order form */}
      <div style={{ ...card, maxWidth: 500, marginBottom: 28 }}>
        <h2 style={{ color: '#e94560', fontSize: '0.85rem', letterSpacing: '0.06em', marginBottom: 18 }}>
          PLACE PAPER ORDER
        </h2>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
            <div>
              <label style={labelStyle}>SYMBOL</label>
              <select style={inputStyle} value={form.symbol} onChange={set('symbol')}>
                <option>RELIANCE</option>
                <option>TCS</option>
                <option>INFY</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>ORDER TYPE</label>
              <select style={inputStyle} value={form.order_type} onChange={set('order_type')}>
                <option value="BUY">BUY</option>
                <option value="SELL">SELL</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>QUANTITY</label>
              <input style={inputStyle} type="number" min={1} value={form.quantity} onChange={set('quantity')} required />
            </div>
            <div>
              <label style={labelStyle}>LIMIT PRICE (optional)</label>
              <input style={inputStyle} type="number" step="0.01" value={form.price} onChange={set('price')} placeholder="Market price" />
            </div>
          </div>

          {msg && (
            <div
              style={{
                padding: '9px 13px',
                borderRadius: 6,
                marginBottom: 14,
                background: msg.type === 'success' ? 'rgba(0,200,100,0.1)' : 'rgba(233,69,96,0.1)',
                color: msg.type === 'success' ? '#00c864' : '#e94560',
                fontSize: '0.83rem',
              }}
            >
              {msg.text}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{ padding: '10px 24px', borderRadius: 6, border: 'none', background: '#e94560', color: '#fff', fontWeight: 600, cursor: 'pointer', opacity: loading ? 0.6 : 1 }}
          >
            {loading ? 'Placing...' : 'Place Order'}
          </button>
        </form>
      </div>

      {/* Orders table */}
      <div style={card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ color: '#e94560', fontSize: '0.85rem', letterSpacing: '0.06em' }}>OPEN ORDERS</h2>
          <button onClick={loadOrders} style={{ padding: '5px 14px', borderRadius: 5, border: '1px solid #d1d5db', background: 'transparent', color: '#4b5563', cursor: 'pointer', fontSize: '0.78rem' }}>
            Refresh
          </button>
        </div>
        {orders.length === 0 ? (
          <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>No orders yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Symbol</th>
                <th>Type</th>
                <th>Qty</th>
                <th>Fill Price</th>
                <th>Status</th>
                <th>Strategy</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>#{o.id}</td>
                  <td style={{ color: '#111827', fontWeight: 500 }}>{o.symbol}</td>
                  <td><span style={badge(o.order_type)}>{o.order_type}</span></td>
                  <td>{o.quantity}</td>
                  <td>₹{o.fill_price?.toFixed(2) ?? '—'}</td>
                  <td style={{ color: '#00c864' }}>{o.status}</td>
                  <td style={{ color: '#6b7280' }}>{o.strategy ?? 'Manual'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
