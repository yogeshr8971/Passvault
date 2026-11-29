import {
  FolderOpen,
  KeyRound,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Sliders,
  User,
  Users,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

function NavItem({ to, icon: Icon, label, onClick, end = false }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
          isActive
            ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
        }`
      }
    >
      <Icon className="h-4.5 w-4.5 shrink-0" />
      <span>{label}</span>
    </NavLink>
  );
}

function AdminNavItem({ to, icon: Icon, label, onClick, end = false }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
          isActive
            ? 'bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300'
            : 'text-slate-600 hover:bg-purple-50 hover:text-purple-800 dark:text-slate-400 dark:hover:bg-purple-950/40 dark:hover:text-purple-300'
        }`
      }
    >
      <Icon className="h-4.5 w-4.5 shrink-0" />
      <span>{label}</span>
    </NavLink>
  );
}

export default function Sidebar({ isOpen, onClose }) {
  const { isAdmin } = useAuth();

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white pt-4 transition-transform duration-200 lg:static lg:translate-x-0 dark:border-slate-800 dark:bg-slate-900 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-4 pb-3 lg:hidden">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Navigation</span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-6">
          {isAdmin ? (
            /* ── ADMIN navigation ── */
            <>
              <div>
                <p className="px-3.5 pb-2 text-xs font-semibold uppercase tracking-wider text-purple-500">
                  Administration
                </p>
                <div className="space-y-1">
                  <AdminNavItem to="/admin" icon={ShieldCheck} label="Admin Dashboard" onClick={onClose} end />
                  <AdminNavItem to="/admin/users" icon={Users} label="Users" onClick={onClose} />
                  <AdminNavItem to="/admin/settings" icon={Sliders} label="App Settings" onClick={onClose} />
                </div>
              </div>

              <div>
                <p className="px-3.5 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  My Account
                </p>
                <div className="space-y-1">
                  <NavItem to="/profile" icon={User} label="Profile" onClick={onClose} />
                  <NavItem to="/settings" icon={Settings} label="Security Settings" onClick={onClose} />
                </div>
              </div>
            </>
          ) : (
            /* ── USER navigation ── */
            <>
              <div>
                <p className="px-3.5 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  My Vault
                </p>
                <div className="space-y-1">
                  <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" onClick={onClose} end />
                  <NavItem to="/categories" icon={FolderOpen} label="Categories" onClick={onClose} end />
                  <NavItem to="/platforms" icon={KeyRound} label="All Platforms" onClick={onClose} end />
                </div>
              </div>

              <div>
                <p className="px-3.5 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Account
                </p>
                <div className="space-y-1">
                  <NavItem to="/profile" icon={User} label="Profile" onClick={onClose} />
                  <NavItem to="/settings" icon={Settings} label="Security Settings" onClick={onClose} />
                </div>
              </div>
            </>
          )}
        </nav>

        <div className="border-t border-slate-200 p-4 dark:border-slate-800">
          {isAdmin ? (
            <div className="rounded-xl bg-purple-50 p-3 text-xs text-purple-700 dark:bg-purple-950/40 dark:text-purple-300">
              <p className="font-semibold">Administrator Mode</p>
              <p className="mt-0.5 text-purple-600 dark:text-purple-400">
                Full system access — view all user vaults.
              </p>
            </div>
          ) : (
            <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
              <p className="font-semibold text-slate-700 dark:text-slate-300">AES-256-GCM Encrypted</p>
              <p className="mt-0.5">Vault secrets are isolated per account and encrypted at rest.</p>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
