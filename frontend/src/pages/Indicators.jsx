import { useState, useMemo } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

const SYMBOLS = ['RELIANCE', 'TCS', 'INFY']
const FAST = 5
const SLOW = 20

function calcSMA(prices, window) {
  if (prices.length < window) return null
  const slice = prices.slice(-window)
  return slice.reduce((a, b) => a + b, 0) / window
}

export default function Indicators({ ws }) {
  const [symbol, setSymbol] = useState('RELIANCE')
  const { tickHistory } = ws

  const chartData = useMemo(() => {
    const history = tickHistory[symbol] || []
    return history.map((tick, idx) => {
      const prices = history.slice(0, idx + 1).map((t) => t.price)
      return {
        time: new Date(tick.timestamp).toLocaleTimeString(),
        price: tick.price,
        fastSMA: prices.length >= FAST ? calcSMA(prices, FAST) : null,
        slowSMA: prices.length >= SLOW ? calcSMA(prices, SLOW) : null,
      }
    })
  }, [tickHistory, symbol])

  const latest = chartData[chartData.length - 1]

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24 }}>
        <h1 style={{ color: '#111827', fontSize: '1.5rem' }}>Indicators</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          {SYMBOLS.map((s) => (
            <button
              key={s}
              onClick={() => setSymbol(s)}
              style={{
                padding: '6px 16px',
                borderRadius: 6,
                border: 'none',
                background: symbol === s ? '#e94560' : '#ffffff',
                color: symbol === s ? '#fff' : '#9ba8c5',
                fontWeight: symbol === s ? 600 : 400,
                cursor: 'pointer',
                fontSize: '0.8rem',
                border: symbol === s ? 'none' : '1px solid #d1d5db',
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* SMA stats */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'PRICE', value: latest?.price?.toFixed(2), color: '#111827' },
          { label: `SMA(${FAST})`, value: latest?.fastSMA?.toFixed(2) ?? '—', color: '#e94560' },
          { label: `SMA(${SLOW})`, value: latest?.slowSMA?.toFixed(2) ?? '—', color: '#0096ff' },
          { label: 'DATA POINTS', value: chartData.length, color: '#4b5563' },
        ].map(({ label, value, color }) => (
          <div
            key={label}
            style={{ background: '#ffffff', borderRadius: 8, padding: '14px 20px', border: '1px solid #e5e7eb', minWidth: 110 }}
          >
            <div style={{ color: '#6b7280', fontSize: '0.7rem', letterSpacing: '0.06em', marginBottom: 4 }}>{label}</div>
            <div style={{ color, fontSize: '1.25rem', fontWeight: 700 }}>
              {value != null ? `${value}` : '—'}
            </div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div style={{ background: '#ffffff', borderRadius: 10, padding: '20px 12px', border: '1px solid #e5e7eb' }}>
        {chartData.length < 2 ? (
          <div style={{ textAlign: 'center', color: '#6b7280', padding: 40 }}>
            Waiting for data... ({chartData.length} ticks received)
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={380}>
            <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="time"
                tick={{ fill: '#6b7280', fontSize: 11 }}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={['auto', 'auto']}
                tick={{ fill: '#6b7280', fontSize: 11 }}
                tickFormatter={(v) => v.toFixed(0)}
              />
              <Tooltip
                contentStyle={{ background: '#ffffff', border: '1px solid #d1d5db', borderRadius: 6, color: '#111827' }}
                labelStyle={{ color: '#4b5563' }}
                formatter={(val) => val?.toFixed(2) ?? '—'}
              />
              <Legend wrapperStyle={{ color: '#4b5563', fontSize: '0.8rem' }} />
              <Line
                type="monotone"
                dataKey="price"
                stroke="#111827"
                dot={false}
                strokeWidth={1.5}
                name="Price"
              />
              <Line
                type="monotone"
                dataKey="fastSMA"
                stroke="#e94560"
                dot={false}
                strokeWidth={2}
                name={`Fast SMA(${FAST})`}
                connectNulls
              />
              <Line
                type="monotone"
                dataKey="slowSMA"
                stroke="#0096ff"
                dot={false}
                strokeWidth={2}
                name={`Slow SMA(${SLOW})`}
                connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
