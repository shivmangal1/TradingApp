import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import BrokerConfig from './pages/BrokerConfig'
import StrategyConfig from './pages/StrategyConfig'
import Indicators from './pages/Indicators'
import Orders from './pages/Orders'
import OrderRecords from './pages/OrderRecords'
import Holdings from './pages/Holdings'
import { useWebSocket } from './hooks/useWebSocket'

// Derive WS URL from the current page origin so it works in any environment.
// In development Vite proxies /ws → ws://localhost:8000/ws automatically.
const WS_URL =
  import.meta.env.VITE_WS_URL ||
  `ws://${window.location.host}/ws`

export default function App() {
  const ws = useWebSocket(WS_URL)

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard ws={ws} />} />
          <Route path="broker" element={<BrokerConfig />} />
          <Route path="strategy" element={<StrategyConfig />} />
          <Route path="indicators" element={<Indicators ws={ws} />} />
          <Route path="orders" element={<Orders ws={ws} />} />
          <Route path="holdings" element={<Holdings ws={ws} />} />
          <Route path="order-records" element={<OrderRecords ws={ws} />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
