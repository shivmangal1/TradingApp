import { useState, useEffect } from 'react'
import { api } from '../api/client'

const card = {
  background: '#ffffff',
  borderRadius: '10px',
  padding: '28px 32px',
  border: '1px solid #dbe6f4',
  maxWidth: '540px',
}

const inputStyle = {
  width: '100%',
  padding: '10px 14px',
  borderRadius: '6px',
  border: '1px solid #d1dff2',
  background: '#ffffff',
  color: '#173261',
  fontSize: '0.875rem',
  marginTop: 6,
}

const labelStyle = {
  display: 'block',
  color: '#4d6692',
  fontSize: '0.8rem',
  marginBottom: 4,
}

export default function StrategyConfig() {
  const [config, setConfig] = useState({
    strategy_name: 'SMA Crossover',
    symbol: 'RELIANCE',
    fast_window: 5,
    slow_window: 20,
    quantity: 1,
  })
  const [status, setStatus] = useState(null)
  const [msg, setMsg] = useState(null)
  const [loading, setLoading] = useState('')

  useEffect(() => {
    api.getStrategyConfig().then((cfg) => {
      if (cfg) setConfig(cfg)
    }).catch(() => {})
    refreshStatus()
  }, [])

  const refreshStatus = () => {
    api.getStrategyStatus().then(setStatus).catch(() => {})
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setLoading('save')
    setMsg(null)
    if (Number(config.fast_window) >= Number(config.slow_window)) {
      setMsg({ type: 'error', text: 'Fast window must be less than slow window.' })
      setLoading('')
      return
    }
    try {
      await api.saveStrategyConfig(config)
      setMsg({ type: 'success', text: 'Strategy config saved!' })
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    } finally {
      setLoading('')
    }
  }

  const handleStart = async () => {
    setLoading('start')
    setMsg(null)
    try {
      const res = await api.startStrategy()
      setMsg({ type: 'success', text: `Strategy ${res.status}` })
      setTimeout(refreshStatus, 500)
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    } finally {
      setLoading('')
    }
  }

  const handleStop = async () => {
    setLoading('stop')
    setMsg(null)
    try {
      const res = await api.stopStrategy()
      setMsg({ type: 'success', text: `Strategy ${res.status}` })
      setTimeout(refreshStatus, 500)
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    } finally {
      setLoading('')
    }
  }

  const set = (key) => (e) => setConfig((c) => ({ ...c, [key]: e.target.value }))

  return (
    <div>
      <h1 style={{ color: '#173261', fontSize: '1.5rem', marginBottom: 24 }}>Strategy Config</h1>
      <div style={card}>
        {/* Status banner */}
        {status && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 6,
              marginBottom: 20,
              background: status.running ? 'rgba(5,150,105,0.12)' : 'rgba(245,158,11,0.14)',
              color: status.running ? '#059669' : '#b45309',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <span>{status.running ? '● RUNNING' : '○ STOPPED'}</span>
            {status.running && (
              <span style={{ color: '#5b739d' }}>
                — {status.symbol} | Fast SMA: {status.fast_sma?.toFixed(2) ?? '—'} | Slow SMA: {status.slow_sma?.toFixed(2) ?? '—'}
              </span>
            )}
          </div>
        )}

        <form onSubmit={handleSave}>
          <div style={{ marginBottom: 18 }}>
            <label style={labelStyle}>STRATEGY</label>
            <select style={inputStyle} value={config.strategy_name} onChange={set('strategy_name')}>
              <option value="SMA Crossover">SMA Crossover</option>
            </select>
          </div>
          <div style={{ marginBottom: 18 }}>
            <label style={labelStyle}>SYMBOL</label>
            <select style={inputStyle} value={config.symbol} onChange={set('symbol')}>
              <option value="RELIANCE">RELIANCE</option>
              <option value="TCS">TCS</option>
              <option value="INFY">INFY</option>
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, marginBottom: 18 }}>
            <div>
              <label style={labelStyle}>FAST WINDOW</label>
              <input style={inputStyle} type="number" min={1} value={config.fast_window} onChange={set('fast_window')} />
            </div>
            <div>
              <label style={labelStyle}>SLOW WINDOW</label>
              <input style={inputStyle} type="number" min={2} value={config.slow_window} onChange={set('slow_window')} />
            </div>
            <div>
              <label style={labelStyle}>QUANTITY</label>
              <input style={inputStyle} type="number" min={1} value={config.quantity} onChange={set('quantity')} />
            </div>
          </div>

          {msg && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 6,
                marginBottom: 16,
                background: msg.type === 'success' ? 'rgba(5,150,105,0.12)' : 'rgba(220,38,38,0.1)',
                color: msg.type === 'success' ? '#059669' : '#dc2626',
                fontSize: '0.85rem',
              }}
            >
              {msg.text}
            </div>
          )}

          <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
            <button
              type="submit"
              disabled={!!loading}
              style={{ padding: '10px 22px', borderRadius: 6, border: '1px solid #2d63d6', background: '#2d63d6', color: '#ffffff', fontWeight: 600, cursor: 'pointer' }}
            >
              {loading === 'save' ? 'Saving...' : 'Save Config'}
            </button>
            <button
              type="button"
              onClick={handleStart}
              disabled={!!loading || status?.running}
              style={{ padding: '10px 22px', borderRadius: 6, border: 'none', background: '#059669', color: '#ffffff', fontWeight: 600, cursor: 'pointer', opacity: (loading || status?.running) ? 0.5 : 1 }}
            >
              {loading === 'start' ? 'Starting...' : '▶ Start'}
            </button>
            <button
              type="button"
              onClick={handleStop}
              disabled={!!loading || !status?.running}
              style={{ padding: '10px 22px', borderRadius: 6, border: 'none', background: '#dc2626', color: '#fff', fontWeight: 600, cursor: 'pointer', opacity: (loading || !status?.running) ? 0.5 : 1 }}
            >
              {loading === 'stop' ? 'Stopping...' : '■ Stop'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
