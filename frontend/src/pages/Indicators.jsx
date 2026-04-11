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
        <h1 style={{ color: '#173261', fontSize: '1.5rem' }}>Indicators</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          {SYMBOLS.map((s) => (
            <button
              key={s}
              onClick={() => setSymbol(s)}
              style={{
                padding: '6px 16px',
                borderRadius: 6,
                border: symbol === s ? 'none' : '1px solid #d1dff2',
                background: symbol === s ? '#2d63d6' : '#ffffff',
                color: symbol === s ? '#fff' : '#4d6692',
                fontWeight: symbol === s ? 600 : 400,
                cursor: 'pointer',
                fontSize: '0.8rem',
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
          { label: 'PRICE', value: latest?.price?.toFixed(2), color: '#173261' },
          { label: `SMA(${FAST})`, value: latest?.fastSMA?.toFixed(2) ?? '—', color: '#2d63d6' },
          { label: `SMA(${SLOW})`, value: latest?.slowSMA?.toFixed(2) ?? '—', color: '#0096ff' },
          { label: 'DATA POINTS', value: chartData.length, color: '#4d6692' },
        ].map(({ label, value, color }) => (
          <div
            key={label}
            style={{ background: '#ffffff', borderRadius: 8, padding: '14px 20px', border: '1px solid #dbe6f4', minWidth: 110 }}
          >
            <div style={{ color: '#5b739d', fontSize: '0.7rem', letterSpacing: '0.06em', marginBottom: 4 }}>{label}</div>
            <div style={{ color, fontSize: '1.25rem', fontWeight: 700 }}>
              {value != null ? `${value}` : '—'}
            </div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div style={{ background: '#ffffff', borderRadius: 10, padding: '20px 12px', border: '1px solid #dbe6f4' }}>
        {chartData.length < 2 ? (
          <div style={{ textAlign: 'center', color: '#5b739d', padding: 40 }}>
            Waiting for data... ({chartData.length} ticks received)
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={380}>
            <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#dbe6f4" />
              <XAxis
                dataKey="time"
                tick={{ fill: '#5b739d', fontSize: 11 }}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={['auto', 'auto']}
                tick={{ fill: '#5b739d', fontSize: 11 }}
                tickFormatter={(v) => v.toFixed(0)}
              />
              <Tooltip
                contentStyle={{ background: '#ffffff', border: '1px solid #d1dff2', borderRadius: 6, color: '#173261' }}
                labelStyle={{ color: '#4d6692' }}
                formatter={(val) => val?.toFixed(2) ?? '—'}
              />
              <Legend wrapperStyle={{ color: '#4d6692', fontSize: '0.8rem' }} />
              <Line
                type="monotone"
                dataKey="price"
                stroke="#173261"
                dot={false}
                strokeWidth={1.5}
                name="Price"
              />
              <Line
                type="monotone"
                dataKey="fastSMA"
                stroke="#2d63d6"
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
