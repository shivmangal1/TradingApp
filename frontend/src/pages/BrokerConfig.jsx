import { useState, useEffect } from 'react'
import { api } from '../api/client'

const card = {
  background: '#ffffff',
  borderRadius: '10px',
  padding: '28px 32px',
  border: '1px solid #e5e7eb',
  maxWidth: '540px',
}

const inputStyle = {
  width: '100%',
  padding: '10px 14px',
  borderRadius: '6px',
  border: '1px solid #d1d5db',
  background: '#ffffff',
  color: '#111827',
  fontSize: '0.875rem',
  marginTop: 6,
}

const labelStyle = {
  display: 'block',
  color: '#4b5563',
  fontSize: '0.8rem',
  marginBottom: 4,
  letterSpacing: '0.04em',
}

const btnStyle = {
  marginTop: 24,
  padding: '11px 28px',
  borderRadius: '6px',
  border: 'none',
  background: '#e94560',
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
      <h1 style={{ color: '#111827', fontSize: '1.5rem', marginBottom: 24 }}>Broker Config</h1>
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
                <div style={{ color: '#6b7280', fontSize: '0.72rem', marginTop: 6 }}>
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
                background: msg.type === 'success' ? 'rgba(0,200,100,0.1)' : 'rgba(233,69,96,0.1)',
                color: msg.type === 'success' ? '#00c864' : '#e94560',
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
