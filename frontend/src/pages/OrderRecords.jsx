import { useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const HARD_CODED_RECORDS = [
  {
    id: 1203001,
    symbol: 'NIFTY 24600 CE',
    order_type: 'BUY',
    quantity: 50,
    price: 1214.0,
    fill_price: 1356.24,
    status: 'FILLED',
    strategy: 'Momentum Breakout',
    created_at: '2026-03-12T09:18:20',
  },
  {
    id: 1203002,
    symbol: 'BANKNIFTY 53000 PE',
    order_type: 'BUY',
    quantity: 15,
    price: 342.0,
    fill_price: 58.0,
    status: 'FILLED',
    strategy: 'Reversal Scout',
    created_at: '2026-03-12T09:31:10',
  },
  {
    id: 1203003,
    symbol: 'FINNIFTY 24300 PE',
    order_type: 'SELL',
    quantity: 40,
    price: 236.0,
    fill_price: 64.0,
    status: 'FILLED',
    strategy: 'SMA Crossover',
    created_at: '2026-03-12T09:55:00',
  },
  {
    id: 1203004,
    symbol: 'NIFTY 24500 CE',
    order_type: 'BUY',
    quantity: 25,
    price: 188.0,
    fill_price: 251.5,
    status: 'FILLED',
    strategy: 'SMA Crossover',
    created_at: '2026-03-12T10:04:40',
  },
  {
    id: 1203005,
    symbol: 'RELIANCE',
    order_type: 'SELL',
    quantity: 10,
    price: 2938.35,
    fill_price: 2929.1,
    status: 'FILLED',
    strategy: 'Manual',
    created_at: '2026-03-12T10:11:05',
  },
  {
    id: 1203006,
    symbol: 'TCS',
    order_type: 'BUY',
    quantity: 8,
    price: 4165.0,
    fill_price: 4178.6,
    status: 'FILLED',
    strategy: 'Manual',
    created_at: '2026-03-12T10:16:35',
  },
  {
    id: 1203007,
    symbol: 'INFY',
    order_type: 'BUY',
    quantity: 30,
    price: 1510.0,
    fill_price: null,
    status: 'PENDING',
    strategy: 'SMA Crossover',
    created_at: '2026-03-12T10:18:52',
  },
  {
    id: 1203008,
    symbol: 'BANKNIFTY 52900 CE',
    order_type: 'SELL',
    quantity: 20,
    price: 274.0,
    fill_price: null,
    status: 'CANCELLED',
    strategy: 'Risk Guard',
    created_at: '2026-03-12T10:22:03',
  },
]

const FONT = {
  xs: '0.72rem',
  sm: '0.82rem',
  md: '0.92rem',
  lg: '1.1rem',
  xl: '1.45rem',
  title: '2.2rem',
}

const shell = {
  background: 'linear-gradient(180deg, #f7f9fd 0%, #edf2f9 100%)',
  border: '1px solid #dce4f2',
  borderRadius: 16,
  padding: '18px',
  boxShadow: '0 12px 28px rgba(25, 55, 110, 0.08)',
  fontFamily: 'Manrope, Avenir Next, Segoe UI, sans-serif',
}

const sectionCard = {
  background: '#ffffff',
  border: '1px solid #d8e3f3',
  borderRadius: 12,
  padding: '16px',
}

const badge = (status) => ({
  display: 'inline-block',
  padding: '3px 10px',
  borderRadius: '12px',
  fontSize: FONT.xs,
  fontWeight: 600,
  background:
    status === 'FILLED'
      ? 'rgba(4, 179, 125, 0.12)'
      : status === 'CANCELLED'
      ? 'rgba(224, 62, 89, 0.12)'
      : 'rgba(245, 158, 11, 0.14)',
  color:
    status === 'FILLED' ? '#059669' : status === 'CANCELLED' ? '#dc2626' : '#b45309',
  border: '1px solid rgba(23, 50, 97, 0.15)',
})

const typeBadge = (type) => ({
  display: 'inline-block',
  padding: '3px 10px',
  borderRadius: '12px',
  fontSize: FONT.xs,
  fontWeight: 600,
  background: type === 'BUY' ? 'rgba(4, 179, 125, 0.12)' : 'rgba(233, 69, 96, 0.12)',
  color: type === 'BUY' ? '#059669' : '#be123c',
  border: '1px solid rgba(23, 50, 97, 0.15)',
})

const actionBtn = {
  padding: '8px 14px',
  borderRadius: 8,
  border: '1px solid #d1dff2',
  background: '#ffffff',
  color: '#173261',
  fontSize: FONT.xs,
  letterSpacing: '0.03em',
  cursor: 'pointer',
  fontWeight: 600,
}

const metricCard = (accent) => ({
  background: '#ffffff',
  border: `1px solid ${accent}`,
  borderRadius: 10,
  padding: '14px 16px',
  boxShadow: '0 6px 18px rgba(19, 49, 94, 0.06)',
})

const thStyle = {
  color: '#335086',
  fontSize: FONT.xs,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  borderBottom: '1px solid #dbe6f4',
  padding: '11px 12px',
}

const tdStyle = {
  color: '#1e3a68',
  borderBottom: '1px solid #e6edf8',
  padding: '11px 12px',
  fontSize: FONT.sm,
}

const formatInr = (value) => {
  if (value == null) return '—'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(value)
}

const getPnl = (order) => {
  if (order.price == null || order.fill_price == null || order.status !== 'FILLED') return null
  const perUnit = order.order_type === 'BUY' ? order.fill_price - order.price : order.price - order.fill_price
  return perUnit * order.quantity
}

export default function OrderRecords() {
  const [records] = useState(HARD_CODED_RECORDS)
  const [lastSync, setLastSync] = useState(new Date())
  const [showTrajectory, setShowTrajectory] = useState(false)
  const [chartMode, setChartMode] = useState('line')
  const [symbolFilter, setSymbolFilter] = useState('ALL')

  const refreshMockData = () => {
    setLastSync(new Date())
  }

  const trajectoryData = useMemo(() => {
    const filtered = records
      .filter((o) => o.status === 'FILLED')
      .filter((o) => (symbolFilter === 'ALL' ? true : o.symbol.includes(symbolFilter)))
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))

    let running = 0
    return filtered.map((order, idx) => {
      const pnl = getPnl(order) ?? 0
      running += pnl

      return {
        t: `T${idx + 1}`,
        trade: order.symbol,
        pnl,
        cumulative: running,
        profitPoint: pnl >= 0 ? running : null,
        lossPoint: pnl < 0 ? running : null,
      }
    })
  }, [records, symbolFilter])

  const stats = useMemo(() => {
    const total = records.length
    const filled = records.filter((o) => o.status === 'FILLED').length
    const buy = records.filter((o) => o.order_type === 'BUY').length
    const sell = records.filter((o) => o.order_type === 'SELL').length
    const active = records.filter((o) => o.status !== 'FILLED' && o.status !== 'CANCELLED').length
    const grossPnl = records.reduce((sum, order) => sum + (getPnl(order) ?? 0), 0)

    return {
      total,
      filled,
      buy,
      sell,
      active,
      fillRate: total ? `${Math.round((filled / total) * 100)}%` : '0%',
      grossPnl,
    }
  }, [records])

  return (
    <div style={shell}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', marginBottom: 14, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ color: '#0f2b5c', fontSize: FONT.title, marginBottom: 4, letterSpacing: '-0.01em', lineHeight: 1.05 }}>Order Records</h1>
          <p style={{ color: '#49638f', fontSize: FONT.sm }}>Execution history with live refresh from your strategy and manual orders.</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" style={actionBtn} onClick={() => setShowTrajectory(true)}>P&L TRAJECTORY</button>
          <button type="button" style={actionBtn}>EXPORT TODAY</button>
          <button type="button" style={actionBtn}>EXPORT THIS WEEK</button>
          <button type="button" style={actionBtn}>EXPORT THIS MONTH</button>
          <button
            onClick={refreshMockData}
            style={{
              ...actionBtn,
              border: '1px solid #2d63d6',
              color: '#ffffff',
              background: 'linear-gradient(180deg, #2f66df 0%, #2958bf 100%)',
            }}
          >
            REFRESH
          </button>
        </div>
      </div>

      {showTrajectory && (
        <div style={{ ...sectionCard, marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
            <div>
              <div style={{ color: '#13315f', fontSize: FONT.lg, fontWeight: 700 }}>P&L Trajectory</div>
              <div style={{ color: '#5b739d', fontSize: FONT.xs, letterSpacing: '0.05em' }}>CUMULATIVE CLOSED TRADES • TODAY</div>
            </div>
            <button
              type="button"
              onClick={() => setShowTrajectory(false)}
              style={{
                ...actionBtn,
                border: '1px solid #e7b2ba',
                color: '#b42336',
                background: '#fff8f8',
              }}
            >
              CLOSE
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <select
                value={symbolFilter}
                onChange={(e) => setSymbolFilter(e.target.value)}
                style={{
                  background: '#ffffff',
                  color: '#1e3a68',
                  border: '1px solid #cddcf1',
                  borderRadius: 8,
                  padding: '7px 10px',
                  fontSize: FONT.xs,
                }}
              >
                <option value="ALL">All Indices</option>
                <option value="NIFTY">NIFTY</option>
                <option value="BANKNIFTY">BANKNIFTY</option>
                <option value="FINNIFTY">FINNIFTY</option>
                <option value="RELIANCE">RELIANCE</option>
                <option value="TCS">TCS</option>
              </select>
              <select
                value="TODAY"
                disabled
                style={{
                  background: '#f3f6fc',
                  color: '#5b739d',
                  border: '1px solid #d6e3f6',
                  borderRadius: 8,
                  padding: '7px 10px',
                  fontSize: FONT.xs,
                }}
              >
                <option>TODAY</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                onClick={() => setChartMode('line')}
                style={{
                  ...actionBtn,
                  border: chartMode === 'line' ? '1px solid #2d63d6' : '1px solid #d1dff2',
                  color: chartMode === 'line' ? '#ffffff' : '#335086',
                  background: chartMode === 'line' ? 'linear-gradient(180deg, #2f66df 0%, #2958bf 100%)' : '#ffffff',
                }}
              >
                LINE
              </button>
              <button
                type="button"
                onClick={() => setChartMode('bar')}
                style={{
                  ...actionBtn,
                  border: chartMode === 'bar' ? '1px solid #2d63d6' : '1px solid #d1dff2',
                  color: chartMode === 'bar' ? '#ffffff' : '#335086',
                  background: chartMode === 'bar' ? 'linear-gradient(180deg, #2f66df 0%, #2958bf 100%)' : '#ffffff',
                }}
              >
                BAR
              </button>
            </div>
          </div>

          <div style={{ background: '#f9fbff', border: '1px solid #dbe6f4', borderRadius: 10, padding: '12px 12px 2px' }}>
            <div style={{ width: '100%', height: 320 }}>
              <ResponsiveContainer>
                {chartMode === 'line' ? (
                  <AreaChart data={trajectoryData} margin={{ top: 16, right: 16, left: 0, bottom: 10 }}>
                    <defs>
                      <linearGradient id="cumPnlGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2d63d6" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#2d63d6" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#dbe6f4" />
                    <XAxis dataKey="t" tick={{ fill: '#5b739d', fontSize: 11 }} />
                    <YAxis
                      tick={{ fill: '#5b739d', fontSize: 11 }}
                      tickFormatter={(v) => `${(v / 1000).toFixed(1)}k`}
                    />
                    <Tooltip
                      contentStyle={{
                        background: '#ffffff',
                        border: '1px solid #d5e2f4',
                        borderRadius: 8,
                        color: '#13315f',
                      }}
                      formatter={(value, name) => [formatInr(value), name]}
                      labelFormatter={(label, payload) => `${label} • ${payload?.[0]?.payload?.trade ?? ''}`}
                    />
                    <Legend wrapperStyle={{ color: '#335086', fontSize: FONT.xs }} />
                    <Area
                      type="monotone"
                      dataKey="cumulative"
                      name="Cumulative P&L"
                      stroke="#2d63d6"
                      strokeWidth={2}
                      fill="url(#cumPnlGradient)"
                      dot={{ r: 3, stroke: '#ffffff', strokeWidth: 2, fill: '#2d63d6' }}
                    />
                    <Area
                      type="monotone"
                      dataKey="profitPoint"
                      name="Profit trade"
                      stroke="transparent"
                      fill="transparent"
                      dot={{ r: 4, fill: '#059669', stroke: '#ffffff', strokeWidth: 2 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="lossPoint"
                      name="Loss trade"
                      stroke="transparent"
                      fill="transparent"
                      dot={{ r: 4, fill: '#dc2626', stroke: '#ffffff', strokeWidth: 2 }}
                    />
                  </AreaChart>
                ) : (
                  <BarChart data={trajectoryData} margin={{ top: 16, right: 16, left: 0, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#dbe6f4" />
                    <XAxis dataKey="t" tick={{ fill: '#5b739d', fontSize: 11 }} />
                    <YAxis
                      tick={{ fill: '#5b739d', fontSize: 11 }}
                      tickFormatter={(v) => `${(v / 1000).toFixed(1)}k`}
                    />
                    <Tooltip
                      contentStyle={{
                        background: '#ffffff',
                        border: '1px solid #d5e2f4',
                        borderRadius: 8,
                        color: '#13315f',
                      }}
                      formatter={(value, name) => [formatInr(value), name]}
                      labelFormatter={(label, payload) => `${label} • ${payload?.[0]?.payload?.trade ?? ''}`}
                    />
                    <Legend wrapperStyle={{ color: '#335086', fontSize: FONT.xs }} />
                    <Bar dataKey="pnl" name="Trade P&L" fill="#6aa8ff" radius={[5, 5, 0, 0]} />
                    <Bar dataKey="cumulative" name="Cumulative P&L" fill="#2d63d6" radius={[5, 5, 0, 0]} />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 14 }}>
        {[
          { label: 'TOTAL ORDERS', value: stats.total, color: '#173261', border: '#cfe0f6' },
          { label: 'FILLED', value: stats.filled, color: '#059669', border: '#c5eddc' },
          { label: 'ACTIVE', value: stats.active, color: '#2d63d6', border: '#c9dcff' },
          { label: 'WIN RATE', value: stats.fillRate, color: '#b45309', border: '#f5e4c6' },
          { label: 'BUY ORDERS', value: stats.buy, color: '#059669', border: '#c5eddc' },
          { label: 'SELL ORDERS', value: stats.sell, color: '#be123c', border: '#f3c7d2' },
          { label: 'GROSS P&L', value: formatInr(stats.grossPnl), color: stats.grossPnl >= 0 ? '#059669' : '#dc2626', border: stats.grossPnl >= 0 ? '#c5eddc' : '#f6cbd4' },
        ].map(({ label, value, color, border }) => (
          <div key={label} style={metricCard(border)}>
            <div style={{ color: '#49638f', fontSize: FONT.xs, letterSpacing: '0.07em', marginBottom: 5 }}>{label}</div>
            <div style={{ color, fontSize: FONT.xl, fontWeight: 700 }}>{value}</div>
          </div>
        ))}
      </div>

      <div style={sectionCard}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 10, flexWrap: 'wrap' }}>
          <div style={{ color: '#173261', fontSize: FONT.sm, letterSpacing: '0.05em', fontWeight: 700 }}>ORDER HISTORY TABLE</div>
          <div style={{ color: '#49638f', fontSize: FONT.xs }}>Rows: {records.length} • Last Sync: {lastSync.toLocaleTimeString()}</div>
        </div>
        {records.length === 0 ? (
          <p style={{ color: '#49638f', fontSize: FONT.md }}>No order records yet. Place an order or start a strategy.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ minWidth: 900, width: '100%', borderCollapse: 'collapse' }}>
              <thead>
              <tr>
                <th style={thStyle}>ID</th>
                <th style={thStyle}>Symbol</th>
                <th style={thStyle}>Type</th>
                <th style={thStyle}>Qty</th>
                <th style={thStyle}>Order Price</th>
                <th style={thStyle}>Fill Price</th>
                <th style={thStyle}>Status</th>
                <th style={thStyle}>Strategy</th>
                <th style={thStyle}>Time</th>
                <th style={thStyle}>P&L</th>
              </tr>
              </thead>
              <tbody>
              {records.map((o) => (
                <tr key={o.id}>
                  <td style={{ ...tdStyle, color: '#4d6692' }}>#{o.id}</td>
                  <td style={{ ...tdStyle, color: '#173261', fontWeight: 700 }}>{o.symbol}</td>
                  <td style={tdStyle}><span style={typeBadge(o.order_type)}>{o.order_type}</span></td>
                  <td style={tdStyle}>{o.quantity}</td>
                  <td style={tdStyle}>{formatInr(o.price)}</td>
                  <td style={{ ...tdStyle, color: '#173261' }}>{formatInr(o.fill_price)}</td>
                  <td style={tdStyle}><span style={badge(o.status)}>{o.status}</span></td>
                  <td style={{ ...tdStyle, color: '#4d6692' }}>{o.strategy ?? 'Manual'}</td>
                  <td style={{ ...tdStyle, color: '#5b739d', fontSize: FONT.xs }}>{new Date(o.created_at).toLocaleString()}</td>
                  <td
                    style={{
                      ...tdStyle,
                      color: getPnl(o) == null ? '#5b739d' : getPnl(o) >= 0 ? '#059669' : '#dc2626',
                      fontWeight: 600,
                    }}
                  >
                    {formatInr(getPnl(o))}
                  </td>
                </tr>
              ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
