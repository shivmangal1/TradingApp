const HARD_CODED_HOLDINGS = [
  {
    instrument: 'BIOCON',
    qty: 100,
    avgCost: 100,
    ltp: 295.0,
    invested: 41820.0,
    currentValue: 29500.0,
    pnl: -12320.0,
    netChangePct: -29.46,
    dayChangePct: 0.0,
  },
  {
    instrument: 'HFCL',
    qty: 500,
    avgCost: 20,
    ltp: 72.0,
    invested: 52292.0,
    currentValue: 36000.0,
    pnl: -16292.0,
    netChangePct: -31.16,
    dayChangePct: 0.0,
  },
  {
    instrument: 'OLECTRA',
    qty: 10,
    avgCost: 200,
    ltp: 980.0,
    invested: 19104.0,
    currentValue: 9800.0,
    pnl: -9304.0,
    netChangePct: -48.70,
    dayChangePct: 0.0,
  },
  {
    instrument: 'PRESTIGE',
    qty: 50,
    avgCost: 100,
    ltp: 1100.0,
    invested: 87869.2,
    currentValue: 55000.0,
    pnl: -32869.2,
    netChangePct: -37.41,
    dayChangePct: 0.0,
  },
  {
    instrument: 'PROTEAN',
    qty: 100,
    avgCost: 100,
    ltp: 430.0,
    invested: 89992.7,
    currentValue: 43000.0,
    pnl: -46992.7,
    netChangePct: -52.22,
    dayChangePct: 0.0,
  },
  {
    instrument: 'YESBANK',
    qty: 2000,
    avgCost: 5,
    ltp: 15.8,
    invested: 45860.0,
    currentValue: 31600.0,
    pnl: -14260.0,
    netChangePct: -31.09,
    dayChangePct: 0.0,
  },
]

const SUMMARY = {
  count: 6,
  totalInvestment: 336937.9,
  currentValue: 204900.0,
  dayPnl: 0.0,
  dayPnlPct: 0.0,
  totalPnl: -132037.9,
  totalPnlPct: -39.19,
}

const POSITIVE_FIG = 2.35

const page = {
  display: 'flex',
  flexDirection: 'column',
  gap: 22,
  background: '#f2f4f7',
  padding: '10px 2px 0',
}

const card = {
  background: '#f8fbff',
  borderRadius: '8px',
  padding: '18px 20px',
  border: '1px solid #d7e2f0',
}

const metricCard = {
  background: '#dfe7f1',
  border: '1px solid #d2dce9',
  borderRadius: '6px',
  padding: '18px 18px 16px',
  minHeight: 154,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
}

const pnlStyle = (value) => ({
  color: value > 0 ? '#059669' : value < 0 ? '#dc2626' : '#5b739d',
  fontWeight: 700,
})

const thStyle = {
  color: '#7a8598',
  fontSize: '0.8rem',
  textTransform: 'none',
  letterSpacing: '0.01em',
  background: '#f1f4f9',
  borderBottom: '1px solid #d8e0ea',
  padding: '12px 12px',
  fontWeight: 500,
}

const tdStyle = {
  color: '#2d3748',
  fontSize: '0.9rem',
  padding: '12px 12px',
  borderBottom: '1px solid #e1e7f0',
}

const iconBubble = {
  width: 44,
  height: 44,
  borderRadius: '50%',
  background: 'rgba(138, 164, 206, 0.35)',
  marginBottom: 10,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: '#001b4d',
  fontSize: '1.1rem',
}

const formatInr = (value) => {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

const formatPct = (value) => `${value.toFixed(2)}%`

export default function Holdings() {

  return (
    <div style={page}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <h1 style={{ color: '#001b4d', fontSize: '2.1rem', fontWeight: 500, letterSpacing: '-0.02em', margin: 0 }}>Holdings ({SUMMARY.count})</h1>
          <span
            style={{
              background: 'rgba(5,150,105,0.12)',
              color: '#059669',
              border: '1px solid rgba(5,150,105,0.28)',
              borderRadius: 999,
              fontSize: '0.74rem',
              fontWeight: 700,
              padding: '4px 10px',
            }}
          >
            +{formatPct(POSITIVE_FIG)}
          </span>
        </div>
        <p style={{ color: '#35517f', fontSize: '0.95rem' }}>
          Hardcoded sample data matching the shared holdings snapshot.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
        <div style={metricCard}>
          <div>
            <div style={iconBubble}>💰</div>
            <div style={{ color: '#001b4d', fontSize: '0.7rem', letterSpacing: '0.09em', marginBottom: 7 }}>TOTAL INVESTMENT</div>
          </div>
          <div style={{ color: '#001b4d', fontSize: '1.65rem', lineHeight: 1.1 }}>{formatInr(SUMMARY.totalInvestment)}</div>
        </div>
        <div style={metricCard}>
          <div>
            <div style={iconBubble}>📊</div>
            <div style={{ color: '#001b4d', fontSize: '0.7rem', letterSpacing: '0.09em', marginBottom: 7 }}>CURRENT VALUE</div>
          </div>
          <div style={{ color: '#001b4d', fontSize: '1.65rem', lineHeight: 1.1 }}>{formatInr(SUMMARY.currentValue)}</div>
        </div>
        <div style={metricCard}>
          <div>
            <div style={iconBubble}>📅</div>
            <div style={{ color: '#001b4d', fontSize: '0.7rem', letterSpacing: '0.09em', marginBottom: 7 }}>DAY'S P&L</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ ...pnlStyle(SUMMARY.dayPnl), fontSize: '1.65rem', lineHeight: 1.1 }}>{formatInr(SUMMARY.dayPnl)}</div>
            <span style={{ color: '#35517f', fontSize: '0.82rem' }}>{formatPct(SUMMARY.dayPnlPct)}</span>
          </div>
        </div>
        <div style={metricCard}>
          <div>
            <div style={iconBubble}>📉</div>
            <div style={{ color: '#001b4d', fontSize: '0.7rem', letterSpacing: '0.09em', marginBottom: 7 }}>TOTAL P&L</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ ...pnlStyle(SUMMARY.totalPnl), fontSize: '1.65rem', lineHeight: 1.1 }}>{formatInr(SUMMARY.totalPnl)}</div>
            <span style={{ color: '#dc2626', fontSize: '0.82rem' }}>{formatPct(SUMMARY.totalPnlPct)}</span>
          </div>
        </div>
      </div>

      <div style={card}>
        <div style={{ overflowX: 'auto' }}>
          <table>
          <thead>
            <tr>
              <th style={thStyle}>Instrument</th>
              <th style={thStyle}>Qty.</th>
              <th style={thStyle}>Avg. cost</th>
              <th style={thStyle}>LTP</th>
              <th style={thStyle}>Invested</th>
              <th style={thStyle}>Cur. val</th>
              <th style={thStyle}>P&L</th>
              <th style={thStyle}>Net chg.</th>
              <th style={thStyle}>Day chg.</th>
            </tr>
          </thead>
          <tbody>
            {HARD_CODED_HOLDINGS.map((row) => (
              <tr key={row.instrument}>
                <td style={{ ...tdStyle, color: '#001b4d', fontWeight: 500 }}>{row.instrument}</td>
                <td style={tdStyle}>{row.qty}</td>
                <td style={tdStyle}>{formatInr(row.avgCost)}</td>
                <td style={tdStyle}>{formatInr(row.ltp)}</td>
                <td style={tdStyle}>{formatInr(row.invested)}</td>
                <td style={tdStyle}>{formatInr(row.currentValue)}</td>
                <td style={{ ...tdStyle, ...pnlStyle(row.pnl) }}>{formatInr(row.pnl)}</td>
                <td style={{ ...tdStyle, color: '#dc2626' }}>{formatPct(row.netChangePct)}</td>
                <td style={tdStyle}>{formatPct(row.dayChangePct)}</td>
              </tr>
            ))}
            <tr>
              <td style={{ ...tdStyle, color: '#001b4d', fontWeight: 700 }}>Total</td>
              <td style={tdStyle} />
              <td style={tdStyle} />
              <td style={tdStyle} />
              <td style={{ ...tdStyle, color: '#001b4d', fontWeight: 700 }}>{formatInr(SUMMARY.totalInvestment)}</td>
              <td style={{ ...tdStyle, color: '#001b4d', fontWeight: 700 }}>{formatInr(SUMMARY.currentValue)}</td>
              <td style={{ ...tdStyle, ...pnlStyle(SUMMARY.totalPnl), fontWeight: 700 }}>{formatInr(SUMMARY.totalPnl)}</td>
              <td style={{ ...tdStyle, color: '#dc2626', fontWeight: 700 }}>{formatPct(SUMMARY.totalPnlPct)}</td>
              <td style={{ ...tdStyle, color: '#001b4d', fontWeight: 700 }}>{formatInr(SUMMARY.dayPnl)} ({formatPct(SUMMARY.dayPnlPct)})</td>
            </tr>
          </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
