import { useState, useEffect } from 'react'
import { api } from '../api/client'

const card = {
  background: '#ffffff',
  borderRadius: '10px',
  padding: '24px 28px',
  border: '1px solid #e5e7eb',
}

const badge = (status) => ({
  display: 'inline-block',
  padding: '2px 10px',
  borderRadius: '12px',
  fontSize: '0.75rem',
  fontWeight: 600,
  background:
    status === 'FILLED'
      ? 'rgba(0,200,100,0.15)'
      : status === 'CANCELLED'
      ? 'rgba(200,50,50,0.15)'
      : 'rgba(255,165,0,0.15)',
  color:
    status === 'FILLED' ? '#00c864' : status === 'CANCELLED' ? '#ff4444' : '#ffaa00',
})

const typeBadge = (type) => ({
  display: 'inline-block',
  padding: '2px 10px',
  borderRadius: '12px',
  fontSize: '0.75rem',
  fontWeight: 600,
  background: type === 'BUY' ? 'rgba(0,200,100,0.15)' : 'rgba(233,69,96,0.15)',
  color: type === 'BUY' ? '#00c864' : '#e94560',
})

export default function OrderRecords({ ws }) {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadHistory()
  }, [])

  // Reload when new orders come in via WebSocket
  useEffect(() => {
    if (ws.orderUpdates.length > 0) {
      loadHistory()
    }
  }, [ws.orderUpdates.length])

  const loadHistory = () => {
    setLoading(true)
    api.getOrderHistory()
      .then(setRecords)
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  const stats = {
    total: records.length,
    filled: records.filter((o) => o.status === 'FILLED').length,
    buy: records.filter((o) => o.order_type === 'BUY').length,
    sell: records.filter((o) => o.order_type === 'SELL').length,
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ color: '#111827', fontSize: '1.5rem' }}>Order Records</h1>
        <button
          onClick={loadHistory}
          style={{ padding: '7px 16px', borderRadius: 6, border: '1px solid #d1d5db', background: 'transparent', color: '#4b5563', cursor: 'pointer', fontSize: '0.8rem' }}
        >
          Refresh
        </button>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'TOTAL ORDERS', value: stats.total, color: '#e0e0e0' },
          { label: 'FILLED', value: stats.filled, color: '#00c864' },
          { label: 'BUY ORDERS', value: stats.buy, color: '#00c864' },
          { label: 'SELL ORDERS', value: stats.sell, color: '#e94560' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background: '#ffffff', borderRadius: 8, padding: '14px 18px', border: '1px solid #e5e7eb' }}>
            <div style={{ color: '#6b7280', fontSize: '0.7rem', letterSpacing: '0.06em', marginBottom: 4 }}>{label}</div>
            <div style={{ color, fontSize: '1.6rem', fontWeight: 700 }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Records table */}
      <div style={card}>
        {loading ? (
          <p style={{ color: '#6b7280' }}>Loading...</p>
        ) : records.length === 0 ? (
          <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>No order records yet. Place an order or start a strategy.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Symbol</th>
                <th>Type</th>
                <th>Qty</th>
                <th>Order Price</th>
                <th>Fill Price</th>
                <th>Status</th>
                <th>Strategy</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {records.map((o) => (
                <tr key={o.id}>
                  <td>#{o.id}</td>
                  <td style={{ color: '#111827', fontWeight: 500 }}>{o.symbol}</td>
                  <td><span style={typeBadge(o.order_type)}>{o.order_type}</span></td>
                  <td>{o.quantity}</td>
                  <td>{o.price ? `₹${o.price.toFixed(2)}` : '—'}</td>
                  <td style={{ color: '#111827' }}>{o.fill_price ? `₹${o.fill_price.toFixed(2)}` : '—'}</td>
                  <td><span style={badge(o.status)}>{o.status}</span></td>
                  <td style={{ color: '#6b7280' }}>{o.strategy ?? 'Manual'}</td>
                  <td style={{ color: '#6b7280', fontSize: '0.8rem' }}>{new Date(o.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
