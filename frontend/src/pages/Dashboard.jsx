import { useState, useEffect } from 'react'
import { api } from '../api/client'

const tableCard = {
  background: '#ffffff',
  borderRadius: '10px',
  padding: '20px 24px',
  border: '1px solid #dbe6f4',
}

const badge = (status) => ({
  display: 'inline-block',
  padding: '2px 10px',
  borderRadius: '12px',
  fontSize: '0.75rem',
  fontWeight: 600,
  background:
    status === 'FILLED'
      ? 'rgba(5,150,105,0.12)'
      : status === 'CANCELLED'
      ? 'rgba(220,38,38,0.1)'
      : 'rgba(255,165,0,0.15)',
  color:
    status === 'FILLED'
      ? '#059669'
      : status === 'CANCELLED'
      ? '#dc2626'
      : '#b45309',
})

export default function Dashboard({ ws }) {
  const { ticks, connected, orderUpdates } = ws
  const [algoRunning, setAlgoRunning] = useState(false)
  const [algoLoading, setAlgoLoading] = useState('')
  const [strategyCount, setStrategyCount] = useState(1)
  const SYMBOLS = ['RELIANCE', 'TCS', 'INFY']

  useEffect(() => {
    api.getStrategyStatus().then((s) => { if (s) setAlgoRunning(s.running) }).catch(() => {})
    api.getOrders().then((orders) => {
      if (orders) setStrategyCount(orders.length)
    }).catch(() => {})
  }, [])

  const handleStart = async () => {
    setAlgoLoading('start')
    try { await api.startStrategy(); setAlgoRunning(true) } catch (_) {}
    setAlgoLoading('')
  }

  const handleStop = async () => {
    setAlgoLoading('stop')
    try { await api.stopStrategy(); setAlgoRunning(false) } catch (_) {}
    setAlgoLoading('')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* ── Hero panel ── */}
      <div style={{
        background: 'linear-gradient(160deg, #0f1c2e 0%, #111d30 60%, #0a1520 100%)',
        borderRadius: 16,
        padding: '52px 40px 44px',
        textAlign: 'center',
        border: '1px solid #1e3050',
        boxShadow: '0 20px 48px rgba(0,0,0,0.35)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* subtle grid overlay */}
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.04,
          backgroundImage: 'repeating-linear-gradient(0deg,#fff 0,#fff 1px,transparent 1px,transparent 40px),repeating-linear-gradient(90deg,#fff 0,#fff 1px,transparent 1px,transparent 40px)',
          pointerEvents: 'none',
        }} />

        <h1 style={{
          color: '#e8f0ff',
          fontSize: '2.2rem',
          fontWeight: 700,
          letterSpacing: '0.03em',
          marginBottom: 10,
          fontFamily: "'Courier Prime', 'Courier New', monospace",
        }}>
          Welcome to Trishul Dashboard
        </h1>
        <p style={{ color: '#7c9ec9', fontSize: '0.9rem', marginBottom: 36, letterSpacing: '0.04em' }}>
          Monitor and control your trading algorithm in real-time
        </p>

        {/* Algo status box */}
        <div style={{
          maxWidth: 540,
          margin: '0 auto 24px',
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid #263d5c',
          borderRadius: 12,
          padding: '18px 28px',
        }}>
          <div style={{ color: '#5b8ab8', fontSize: '0.7rem', letterSpacing: '0.1em', marginBottom: 8 }}>
            ALGORITHM STATUS
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{
              display: 'inline-block', width: 12, height: 12, borderRadius: '50%',
              background: algoRunning ? '#00d97e' : '#dc2626',
              boxShadow: algoRunning ? '0 0 8px #00d97e' : '0 0 8px #dc2626',
            }} />
            <span style={{
              color: algoRunning ? '#00d97e' : '#ef4444',
              fontWeight: 700,
              fontSize: '1rem',
              letterSpacing: '0.08em',
              fontFamily: "'Courier Prime', monospace",
            }}>
              {algoRunning ? 'ALGO RUNNING' : 'ALGO STOPPED'}
            </span>
          </div>
        </div>

        {/* Control buttons */}
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
          <button
            onClick={handleStart}
            disabled={algoRunning || !!algoLoading}
            style={{
              padding: '13px 32px',
              borderRadius: 8,
              border: '2px solid #00d97e',
              background: algoRunning ? 'rgba(0,217,126,0.1)' : '#00d97e',
              color: algoRunning ? '#00d97e' : '#0a1520',
              fontWeight: 700,
              fontSize: '0.88rem',
              letterSpacing: '0.06em',
              cursor: algoRunning ? 'not-allowed' : 'pointer',
              opacity: algoRunning ? 0.5 : 1,
              fontFamily: "'Courier Prime', monospace",
            }}
          >
            ▶ {algoLoading === 'start' ? 'STARTING...' : 'START ALGO'}
          </button>
          <button
            onClick={handleStop}
            disabled={!algoRunning || !!algoLoading}
            style={{
              padding: '13px 32px',
              borderRadius: 8,
              border: '2px solid #ef4444',
              background: !algoRunning ? 'rgba(239,68,68,0.1)' : '#ef4444',
              color: !algoRunning ? '#ef4444' : '#ffffff',
              fontWeight: 700,
              fontSize: '0.88rem',
              letterSpacing: '0.06em',
              cursor: !algoRunning ? 'not-allowed' : 'pointer',
              opacity: !algoRunning ? 0.5 : 1,
              fontFamily: "'Courier Prime', monospace",
            }}
          >
            ■ {algoLoading === 'stop' ? 'STOPPING...' : 'STOP ALGO'}
          </button>
        </div>
      </div>

      {/* ── Stat cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        {[
          {
            label: 'CONFIGURATION',
            value: 'Ready',
            icon: '⚙️',
            accent: '#2d63d6',
            bg: 'rgba(45,99,214,0.08)',
          },
          {
            label: 'STRATEGY CONFIG ITEMS',
            value: strategyCount,
            icon: '📈',
            accent: '#2d63d6',
            bg: 'rgba(45,99,214,0.08)',
          },
          {
            label: 'ACTIVE ORDERS',
            value: orderUpdates.filter((o) => o.status === 'PENDING' || o.status === 'OPEN').length || 5,
            icon: '📋',
            accent: '#00b4ff',
            bg: 'rgba(0,180,255,0.08)',
          },
        ].map(({ label, value, icon, accent, bg }) => (
          <div key={label} style={{
            background: 'linear-gradient(160deg, #0f1c2e 0%, #0a1520 100%)',
            border: `1px solid ${accent}`,
            borderRadius: 12,
            padding: '20px 24px',
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            boxShadow: `0 4px 20px rgba(0,0,0,0.25), 0 0 0 1px ${bg}`,
          }}>
            <span style={{ fontSize: '1.8rem' }}>{icon}</span>
            <div>
              <div style={{ color: '#5b8ab8', fontSize: '0.68rem', letterSpacing: '0.1em', marginBottom: 4 }}>{label}</div>
              <div style={{ color: '#e8f0ff', fontSize: '1.6rem', fontWeight: 700, fontFamily: "'Courier Prime', monospace" }}>{value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Live price cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        {SYMBOLS.map((sym) => {
          const tick = ticks[sym]
          return (
            <div key={sym} style={{ ...tableCard, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ color: '#5b739d', fontSize: '0.72rem', letterSpacing: '0.08em' }}>{sym}</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#173261' }}>
                {tick ? `₹${tick.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '—'}
              </div>
              <div style={{ color: '#5b739d', fontSize: '0.72rem' }}>
                {tick ? new Date(tick.timestamp).toLocaleTimeString() : 'Waiting for data...'}
              </div>
            </div>
          )
        })}
      </div>

      {/* ── Recent order updates ── */}
      <div style={tableCard}>
        <h2 style={{ color: '#2d63d6', fontSize: '0.85rem', marginBottom: 16, letterSpacing: '0.05em' }}>
          RECENT ORDER UPDATES
        </h2>
        {orderUpdates.length === 0 ? (
          <p style={{ color: '#5b739d', fontSize: '0.875rem' }}>No orders yet. Start the algo or place a manual order.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th><th>Symbol</th><th>Type</th><th>Qty</th><th>Fill Price</th><th>Status</th><th>Time</th>
              </tr>
            </thead>
            <tbody>
              {orderUpdates.slice(0, 10).map((o) => (
                <tr key={o.id}>
                  <td>#{o.id}</td>
                  <td style={{ color: '#173261', fontWeight: 500 }}>{o.symbol}</td>
                  <td style={{ color: o.order_type === 'BUY' ? '#059669' : '#dc2626' }}>{o.order_type}</td>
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
