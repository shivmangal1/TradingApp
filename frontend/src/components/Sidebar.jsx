import { NavLink } from 'react-router-dom'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/broker', label: 'Broker', icon: '🔌' },
  { to: '/strategy', label: 'Strategy', icon: '⚙️' },
  { to: '/indicators', label: 'Indicators', icon: '📈' },
  { to: '/orders', label: 'Orders', icon: '📋' },
  { to: '/holdings', label: 'Holdings', icon: '💼' },
  { to: '/order-records', label: 'Order Records', icon: '🗂️' },
]

const styles = {
  sidebar: {
    width: '220px',
    minWidth: '220px',
    background: '#ffffff',
    display: 'flex',
    flexDirection: 'column',
    borderRight: '1px solid #dbe6f4',
    height: '100vh',
    overflowY: 'auto',
  },
  logo: {
    padding: '24px 20px 20px',
    borderBottom: '1px solid #dbe6f4',
  },
  logoText: {
    color: '#173261',
    fontSize: '1.75rem',
    fontWeight: 700,
    letterSpacing: '0.05em',
  },
  logoSub: {
    color: '#5b739d',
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
    borderTop: '1px solid #dbe6f4',
    color: '#5b739d',
    fontSize: '0.7rem',
  },
}

const linkStyle = (isActive) => ({
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  padding: '12px 20px',
  textDecoration: 'none',
  color: isActive ? '#173261' : '#4d6692',
  background: isActive ? 'rgba(45,99,214,0.1)' : 'transparent',
  borderLeft: isActive ? '3px solid #2d63d6' : '3px solid transparent',
  fontSize: '0.875rem',
  fontWeight: isActive ? 600 : 400,
  transition: 'all 0.15s ease',
})

export default function Sidebar() {
  return (
    <aside style={styles.sidebar}>
      <div style={styles.logo}>
        <div style={styles.logoText}>⚡ Trishul</div>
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
