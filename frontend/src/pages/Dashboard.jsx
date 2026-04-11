const card = {
  background: '#16213e',
  borderRadius: '10px',
  padding: '20px 24px',
  border: '1px solid #0f3460',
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
    status === 'FILLED'
      ? '#00c864'
      : status === 'CANCELLED'
      ? '#ff4444'
      : '#ffaa00',
})

export default function Dashboard({ ws }) {
  const { ticks, connected } = ws

  const SYMBOLS = ['RELIANCE', 'TCS', 'INFY']

  const priceDelta = (symbol) => {
    // Compute naive % change from first observed vs latest (tracked externally would be better)
    return null
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
        <h1 style={{ color: '#e0e0e0', fontSize: '1.5rem' }}>Dashboard</h1>
        <span
          style={{
            padding: '3px 12px',
            borderRadius: '12px',
            fontSize: '0.72rem',
            fontWeight: 600,
            background: connected ? 'rgba(0,200,100,0.15)' : 'rgba(200,50,50,0.15)',
            color: connected ? '#00c864' : '#ff4444',
          }}
        >
          {connected ? '● LIVE' : '○ DISCONNECTED'}
        </span>
      </div>

      {/* Live price cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 32 }}>
        {SYMBOLS.map((sym) => {
          const tick = ticks[sym]
          return (
            <div key={sym} style={card}>
              <div style={{ color: '#6b7eb8', fontSize: '0.75rem', marginBottom: 6, letterSpacing: '0.06em' }}>
                {sym}
              </div>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: '#e0e0e0' }}>
                {tick ? `₹${tick.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '—'}
              </div>
              <div style={{ color: '#6b7eb8', fontSize: '0.75rem', marginTop: 6 }}>
                {tick ? new Date(tick.timestamp).toLocaleTimeString() : 'Waiting for data...'}
              </div>
            </div>
          )
        })}
      </div>

      {/* Recent order updates */}
      <div style={card}>
        <h2 style={{ color: '#e94560', fontSize: '0.9rem', marginBottom: 16, letterSpacing: '0.05em' }}>
          RECENT ORDER UPDATES
        </h2>
        {ws.orderUpdates.length === 0 ? (
          <p style={{ color: '#6b7eb8', fontSize: '0.875rem' }}>No orders yet. Start a strategy or place a manual order.</p>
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
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {ws.orderUpdates.slice(0, 10).map((o) => (
                <tr key={o.id}>
                  <td>#{o.id}</td>
                  <td style={{ color: '#e0e0e0', fontWeight: 500 }}>{o.symbol}</td>
                  <td style={{ color: o.order_type === 'BUY' ? '#00c864' : '#e94560' }}>{o.order_type}</td>
                  <td>{o.quantity}</td>
                  <td>₹{o.fill_price?.toFixed(2) ?? '—'}</td>
                  <td><span style={badge(o.status)}>{o.status}</span></td>
                  <td>{new Date(o.created_at).toLocaleTimeString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
