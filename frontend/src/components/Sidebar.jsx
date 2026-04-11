import { NavLink } from 'react-router-dom'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/broker', label: 'Broker Config', icon: '🔌' },
  { to: '/strategy', label: 'Strategy', icon: '⚙️' },
  { to: '/indicators', label: 'Indicators', icon: '📈' },
  { to: '/orders', label: 'Orders', icon: '📋' },
  { to: '/order-records', label: 'Order Records', icon: '🗂️' },
]

const styles = {
  sidebar: {
    width: '220px',
    minWidth: '220px',
    background: '#16213e',
    display: 'flex',
    flexDirection: 'column',
    borderRight: '1px solid #0f3460',
    height: '100vh',
    overflowY: 'auto',
  },
  logo: {
    padding: '24px 20px 20px',
    borderBottom: '1px solid #0f3460',
  },
  logoText: {
    color: '#e94560',
    fontSize: '1.25rem',
    fontWeight: 700,
    letterSpacing: '0.05em',
  },
  logoSub: {
    color: '#6b7eb8',
    fontSize: '0.7rem',
    marginTop: 2,
    letterSpacing: '0.08em',
  },
  nav: {
    padding: '16px 0',
    flex: 1,
  },
  footer: {
    padding: '16px 20px',
    borderTop: '1px solid #0f3460',
    color: '#6b7eb8',
    fontSize: '0.7rem',
  },
}

const linkStyle = (isActive) => ({
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  padding: '12px 20px',
  textDecoration: 'none',
  color: isActive ? '#e94560' : '#9ba8c5',
  background: isActive ? 'rgba(233,69,96,0.08)' : 'transparent',
  borderLeft: isActive ? '3px solid #e94560' : '3px solid transparent',
  fontSize: '0.875rem',
  fontWeight: isActive ? 600 : 400,
  transition: 'all 0.15s ease',
})

export default function Sidebar() {
  return (
    <aside style={styles.sidebar}>
      <div style={styles.logo}>
        <div style={styles.logoText}>⚡ TradingApp</div>
        <div style={styles.logoSub}>REALTIME ALGO TRADING</div>
      </div>
      <nav style={styles.nav}>
        {NAV_ITEMS.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            style={({ isActive }) => linkStyle(isActive)}
          >
            <span>{icon}</span>
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div style={styles.footer}>Paper Trading Mode</div>
    </aside>
  )
}
