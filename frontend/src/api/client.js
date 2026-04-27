const BASE_URL = '/api'

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || 'Request failed')
  }
  // 204 No Content
  if (res.status === 204) return null
  return res.json()
}

export const api = {
  // Broker
  getBrokerConfig: () => request('/broker/config'),
  saveBrokerConfig: (data) =>
    request('/broker/config', { method: 'POST', body: JSON.stringify(data) }),

  // Strategy
  getStrategyConfig: () => request('/strategy/config'),
  saveStrategyConfig: (data) =>
    request('/strategy/config', { method: 'POST', body: JSON.stringify(data) }),
  startStrategy: () => request('/strategy/start', { method: 'POST' }),
  stopStrategy: () => request('/strategy/stop', { method: 'POST' }),
  getStrategyStatus: () => request('/strategy/status'),

  // Orders
  getOrders: () => request('/orders'),
  placeOrder: (data) =>
    request('/orders', { method: 'POST', body: JSON.stringify(data) }),
  getOrderHistory: () => request('/orders/history'),
}
