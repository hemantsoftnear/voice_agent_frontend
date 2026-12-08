import { NavLink, Outlet } from 'react-router-dom';
import {
  Bot,
  Phone,
  History,
  Database,
  BarChart3,
  Webhook,
  Settings,
  LayoutDashboard,
} from 'lucide-react';

const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/agents', label: 'Agents', icon: Bot },
  { to: '/calls', label: 'Calls', icon: Phone },
  { to: '/executions', label: 'Executions', icon: History },
  { to: '/knowledge-bases', label: 'Knowledge', icon: Database },
  { to: '/usage', label: 'Usage', icon: BarChart3 },
  { to: '/webhooks', label: 'Webhooks', icon: Webhook },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Layout() {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="border-b border-[var(--color-panel-border)] bg-[var(--color-panel)]/80 p-4 lg:min-h-screen lg:border-b-0 lg:border-r">
        <div className="mb-6 px-2">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-100">Bolna</div>
          <h2 className="mt-1 text-lg font-semibold text-white">Voice Call Console</h2>
        </div>
        <nav className="space-y-1">
          {nav.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-brand-500/20 text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="p-4 pb-10 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}