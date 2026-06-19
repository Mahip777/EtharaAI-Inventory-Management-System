import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import StatCard from '../components/StatCard'
import { getProducts } from '../api/products'
import { getCustomers } from '../api/customers'
import { getOrders } from '../api/orders'

export default function Dashboard() {
  const [products, setProducts]   = useState([])
  const [customers, setCustomers] = useState([])
  const [orders, setOrders]       = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState('')

  useEffect(() => {
    Promise.all([getProducts(), getCustomers(), getOrders()])
      .then(([p, c, o]) => { setProducts(p); setCustomers(c); setOrders(o) })
      .catch(() => setError('Failed to load dashboard data. Is the backend running?'))
      .finally(() => setLoading(false))
  }, [])

  const lowStockProducts   = products.filter(p => p.quantity_in_stock > 0 && p.quantity_in_stock <= 10)
  const outOfStockProducts = products.filter(p => p.quantity_in_stock === 0)
  const totalRevenue = orders.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0)

  const recentOrders = [...orders].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5)

  if (loading) return (
    <div>
      <div className="page-header"><h2>Dashboard</h2></div>
      <div className="spinner" />
    </div>
  )

  return (
    <div className="fade-in-up">
      <div className="page-header">
        <h2>Dashboard</h2>
        <p>Welcome back — here's your business overview.</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Stats */}
      <div className="stats-grid">
        <StatCard
          label="Total Products"
          value={products.length}
          icon="📦"
          sub={`${outOfStockProducts.length} out of stock`}
        />
        <StatCard
          label="Total Customers"
          value={customers.length}
          icon="👥"
          sub="Registered accounts"
        />
        <StatCard
          label="Total Orders"
          value={orders.length}
          icon="🛒"
          sub="All time"
        />
        <StatCard
          label="Total Revenue"
          value={`$${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          icon="💰"
          sub="From all orders"
        />
      </div>

      <div className="dashboard-panels" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        {/* Low Stock Alerts */}
        <div className="card">
          <div className="card-header">
            <h3>⚠️ Stock Alerts</h3>
            <Link to="/products" className="btn btn-ghost btn-sm">View All</Link>
          </div>
          <div className="card-body">
            {outOfStockProducts.length === 0 && lowStockProducts.length === 0 ? (
              <div className="empty-state" style={{ padding: '32px' }}>
                <div className="empty-state-icon">✅</div>
                <h4>All stock levels healthy</h4>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>SKU</th>
                      <th>Stock</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {outOfStockProducts.map(p => (
                      <tr key={p.id}>
                        <td>{p.name}</td>
                        <td><span className="td-mono">{p.sku}</span></td>
                        <td className="no-stock">0</td>
                        <td><span className="badge badge-red">Out of Stock</span></td>
                      </tr>
                    ))}
                    {lowStockProducts.map(p => (
                      <tr key={p.id}>
                        <td>{p.name}</td>
                        <td><span className="td-mono">{p.sku}</span></td>
                        <td className="low-stock">{p.quantity_in_stock}</td>
                        <td><span className="badge badge-orange">Low Stock</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="card">
          <div className="card-header">
            <h3>🕐 Recent Orders</h3>
            <Link to="/orders" className="btn btn-ghost btn-sm">View All</Link>
          </div>
          <div className="card-body">
            {recentOrders.length === 0 ? (
              <div className="empty-state" style={{ padding: '32px' }}>
                <div className="empty-state-icon">🛒</div>
                <h4>No orders yet</h4>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Customer</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map(o => (
                      <tr key={o.id}>
                        <td style={{ fontWeight: 600 }}>#{o.id}</td>
                        <td className="td-secondary">{o.customer?.full_name ?? '—'}</td>
                        <td style={{ fontWeight: 600 }}>${parseFloat(o.total_amount).toFixed(2)}</td>
                        <td><span className="badge badge-grey">{o.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
