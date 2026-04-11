import { useState, useEffect, useRef, useCallback } from 'react'

const MAX_TICKS = 100

export function useWebSocket(url) {
  const [ticks, setTicks] = useState({})          // { symbol: latestTick }
  const [tickHistory, setTickHistory] = useState({}) // { symbol: [tick, ...] }
  const [orderUpdates, setOrderUpdates] = useState([])
  const [connected, setConnected] = useState(false)
  const wsRef = useRef(null)
  const reconnectTimer = useRef(null)

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return

    const ws = new WebSocket(url)
    wsRef.current = ws

    ws.onopen = () => {
      setConnected(true)
      if (reconnectTimer.current) {
        clearTimeout(reconnectTimer.current)
        reconnectTimer.current = null
      }
    }

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data)
        if (msg.type === 'tick') {
          setTicks((prev) => ({ ...prev, [msg.symbol]: msg }))
          setTickHistory((prev) => {
            const history = prev[msg.symbol] || []
            const updated = [...history, msg].slice(-MAX_TICKS)
            return { ...prev, [msg.symbol]: updated }
          })
        } else if (msg.type === 'order_update') {
          setOrderUpdates((prev) => [msg.order, ...prev].slice(0, 200))
        }
      } catch (_) {}
    }

    ws.onclose = () => {
      setConnected(false)
      // Auto-reconnect after 3 seconds
      reconnectTimer.current = setTimeout(connect, 3000)
    }

    ws.onerror = () => {
      ws.close()
    }
  }, [url])

  useEffect(() => {
    connect()
    return () => {
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current)
      wsRef.current?.close()
    }
  }, [connect])

  return { ticks, tickHistory, orderUpdates, connected }
}
