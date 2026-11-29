import { Edit, Eye, Power, Shield, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate } from '../../utils/formatters';

export default function UserCard({ user, currentAdminId, onEdit, onToggleStatus, onDelete }) {
  const isSelf = String(user.id) === String(currentAdminId);
  const isActive = user.status === 'ACTIVE';

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link
              to={`/admin/users/${user.id}`}
              className="text-base font-semibold text-slate-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-400"
            >
              {user.name}
            </Link>
            <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isActive
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
            }`}
          >
            {user.status === 'ACTIVE' ? 'Active' : 'Disabled'}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60">
          <div>
            <p className="text-slate-400">Role</p>
            <p className="mt-0.5 inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200">
              {user.role === 'ADMIN' && <Shield className="h-3 w-3 text-purple-500" />}
              {user.role}
            </p>
          </div>
          <div>
            <p className="text-slate-400">Categories</p>
            <p className="mt-0.5 font-semibold text-slate-700 dark:text-slate-200">
              {user.category_count ?? 0}
            </p>
          </div>
          <div>
            <p className="text-slate-400">Platforms</p>
            <p className="mt-0.5 font-semibold text-slate-700 dark:text-slate-200">
              {user.platformCount ?? user.platform_count ?? 0}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
        <Link
          to={`/admin/users/${user.id}`}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Eye className="h-3.5 w-3.5" /> View
        </Link>

        <button
          type="button"
          onClick={() => onEdit?.(user)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Edit className="h-3.5 w-3.5" /> Edit
        </button>

        {!isSelf && (
          <>
            <button
              type="button"
              onClick={() => onToggleStatus?.(user)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                isActive
                  ? 'border-amber-200 text-amber-700 hover:bg-amber-50 dark:border-amber-900/50 dark:text-amber-300 dark:hover:bg-amber-950/30'
                  : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-900/50 dark:text-emerald-300 dark:hover:bg-emerald-950/30'
              }`}
            >
              <Power className="h-3.5 w-3.5" /> {isActive ? 'Disable' : 'Enable'}
            </button>

            <button
              type="button"
              onClick={() => onDelete?.(user)}
              className="ml-auto inline-flex items-center gap-1 rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
              title="Safe delete user"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
