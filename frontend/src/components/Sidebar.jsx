import { NavLink } from 'react-router-dom'

const navItems = [
  { to: '/', icon: '📊', label: 'Dashboard' },
  { to: '/products', icon: '📦', label: 'Products' },
  { to: '/customers', icon: '👥', label: 'Customers' },
  { to: '/orders', icon: '🛒', label: 'Orders' },
]

export default function Sidebar({ open, onClose }) {
  return (
    <aside className={`sidebar${open ? ' open' : ''}`}>
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">📦</div>
        <h1>Ethara AI</h1>
        <p>Inventory Management System</p>
      </div>

      <nav className="sidebar-nav">
        <span className="nav-label">Navigation</span>
        {navItems.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            onClick={onClose}
          >
            <span className="nav-icon">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <p>Inventory Management v1.0.0</p>
      </div>
    </aside>
  )
}
