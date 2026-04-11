import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'

const styles = {
  wrapper: {
    display: 'flex',
    height: '100vh',
    width: '100vw',
    overflow: 'hidden',
    background: '#ffffff',
  },
  main: {
    flex: 1,
    overflowY: 'auto',
    padding: '28px 32px',
    background: '#ffffff',
  },
}

export default function Layout() {
  return (
    <div style={styles.wrapper}>
      <Sidebar />
      <main style={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
