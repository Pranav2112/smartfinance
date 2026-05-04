import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const TITLES = {
  '/dashboard': 'Dashboard',
  '/transactions': 'Transactions',
  '/budget': 'Budget',
  '/goals': 'Savings Goals',
  '/insights': 'Insights',
  '/admin': 'Admin Panel',
};

export default function Navbar() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const title = TITLES[pathname] || 'SmartFinance';

  return (
    <header className="topbar">
      <h1 className="page-title">{title}</h1>
      <div className="topbar-right">
        <span className="topbar-greeting">Hello, {user?.name?.split(' ')[0]}</span>
        {user?.is_admin && <span className="admin-badge">Admin</span>}
      </div>
    </header>
  );
}
