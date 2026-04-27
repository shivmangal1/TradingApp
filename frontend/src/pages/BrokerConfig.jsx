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
  letterSpacing: '0.04em',
}

const btnStyle = {
  marginTop: 24,
  padding: '11px 28px',
  borderRadius: '6px',
  border: 'none',
  background: '#2d63d6',
  color: '#fff',
  fontWeight: 600,
  fontSize: '0.9rem',
  cursor: 'pointer',
}

export default function BrokerConfig() {
  const [brokerName, setBrokerName] = useState('paper')
  const [clientId, setClientId] = useState('')
  const [apiKey, setApiKey] = useState('')
  const [msg, setMsg] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.getBrokerConfig().then((cfg) => {
      if (cfg) {
        setBrokerName(cfg.broker_name)
        setClientId(cfg.client_id || '')
      }
    }).catch(() => {})
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMsg(null)
    try {
      await api.saveBrokerConfig({ broker_name: brokerName, client_id: clientId, api_key: apiKey })
      setMsg({ type: 'success', text: 'Broker config saved successfully!' })
      setApiKey('')
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1 style={{ color: '#173261', fontSize: '1.5rem', marginBottom: 24 }}>Broker Config</h1>
      <div style={card}>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 18 }}>
            <label style={labelStyle}>BROKER</label>
            <select
              style={inputStyle}
              value={brokerName}
              onChange={(e) => setBrokerName(e.target.value)}
            >
              <option value="paper">Paper Trading (Simulated)</option>
              <option value="zerodha">Zerodha (Kite)</option>
              <option value="dhan">Dhan</option>
            </select>
          </div>

          {brokerName !== 'paper' && (
            <>
              <div style={{ marginBottom: 18 }}>
                <label style={labelStyle}>CLIENT ID</label>
                <input
                  style={inputStyle}
                  type="text"
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  placeholder="Your broker client ID"
                />
              </div>
              <div style={{ marginBottom: 18 }}>
                <label style={labelStyle}>API KEY</label>
                <input
                  style={inputStyle}
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Enter API key (stored obfuscated)"
                />
                <div style={{ color: '#5b739d', fontSize: '0.72rem', marginTop: 6 }}>
                  ⚠️ Demo: credentials stored with base64 obfuscation only. Use a secrets manager in production.
                </div>
              </div>
            </>
          )}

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

          <button style={btnStyle} type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save Config'}
          </button>
        </form>
      </div>
    </div>
  )
}
