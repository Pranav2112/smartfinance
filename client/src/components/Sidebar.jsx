import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: '▦' },
  { path: '/transactions', label: 'Transactions', icon: '↕' },
  { path: '/budget', label: 'Budget', icon: '◎' },
  { path: '/goals', label: 'Goals', icon: '◈' },
  { path: '/insights', label: 'Insights', icon: '∿' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = user?.is_admin
    ? [...NAV_ITEMS, { path: '/admin', label: 'Admin', icon: '⚙' }]
    : NAV_ITEMS;

  return (
    <>
      <button className="hamburger" onClick={() => setCollapsed(!collapsed)} aria-label="Toggle menu">
        ☰
      </button>
      <aside className={`sidebar${collapsed ? ' collapsed' : ''}`}>
        <div className="sidebar-header">
          <span className="logo">💰 SmartFinance</span>
          <button className="sidebar-close" onClick={() => setCollapsed(true)} aria-label="Close sidebar">
            ✕
          </button>
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              onClick={() => setCollapsed(true)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <div className="user-details">
              <span className="user-name">{user?.name}</span>
              <span className="user-email">{user?.email}</span>
            </div>
          </div>
          <button className="btn-logout" onClick={handleLogout}>Sign Out</button>
        </div>
      </aside>
      {!collapsed && <div className="sidebar-overlay" onClick={() => setCollapsed(true)} />}
    </>
  );
}
