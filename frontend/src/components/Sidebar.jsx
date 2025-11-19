import { Link, useLocation } from 'react-router-dom';
import { useUiStore } from '../store/uiStore';
import {
  Menu,
  X,
  LayoutDashboard,
  TrendingUp,
  Briefcase,
  Star,
  Bell,
} from 'lucide-react';

export function Sidebar() {
  const { sidebarOpen, toggleSidebar } = useUiStore();
  const location = useLocation();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
    { icon: TrendingUp, label: 'Stocks', href: '/stocks' },
    { icon: Briefcase, label: 'Portfolio', href: '/portfolio' },
    { icon: Star, label: 'Watchlist', href: '/watchlist' },
    { icon: Bell, label: 'Alerts', href: '/alerts' },
  ];

  const isActive = (href) => location.pathname === href;

  return (
    <aside
      className={`h-screen bg-white border-r border-slate-200 transition-all duration-200 shadow-sm ${
        sidebarOpen ? 'w-64' : 'w-20'
      }`}
    >
      <div className="flex items-center justify-between h-16 px-4 border-b border-slate-200">
        {sidebarOpen && (
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Trade</p>
            <h1 className="text-lg font-bold text-slate-900">Neon</h1>
          </div>
        )}
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          aria-label="Toggle sidebar"
        >
          {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      <nav className="flex flex-col space-y-2 p-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              to={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all group relative ${
                active
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon size={18} />
              {sidebarOpen && <span>{item.label}</span>}

              {!sidebarOpen && (
                <div className="absolute left-16 bg-slate-900 text-white px-2 py-1 rounded text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow">
                  {item.label}
                </div>
              )}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
