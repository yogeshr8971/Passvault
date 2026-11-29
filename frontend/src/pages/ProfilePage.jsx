import { Calendar, Clock, KeyRound, Mail, Shield, User as UserIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { formatDateTime } from '../utils/formatters';

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">My Profile</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Your PassVault account identity and security status.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center dark:border-slate-800">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-600 text-2xl font-bold text-white">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{user?.name}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
              <div className="mt-2 flex items-center gap-2">
                <span className="rounded-md bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
                  {user?.role}
                </span>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                  {user?.status}
                </span>
              </div>
            </div>
          </div>

          <Link
            to="/settings"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <KeyRound className="h-4 w-4" /> Change Password
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
            <UserIcon className="mt-0.5 h-5 w-5 text-slate-400" />
            <div>
              <p className="text-xs font-medium text-slate-400">Account ID</p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-slate-800 dark:text-slate-200">
                #{user?.id}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
            <Mail className="mt-0.5 h-5 w-5 text-slate-400" />
            <div>
              <p className="text-xs font-medium text-slate-400">Email</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-800 dark:text-slate-200">
                {user?.email}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
            <Calendar className="mt-0.5 h-5 w-5 text-slate-400" />
            <div>
              <p className="text-xs font-medium text-slate-400">Account Created</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-800 dark:text-slate-200">
                {formatDateTime(user?.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
            <Clock className="mt-0.5 h-5 w-5 text-slate-400" />
            <div>
              <p className="text-xs font-medium text-slate-400">Last Login</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-800 dark:text-slate-200">
                {formatDateTime(user?.lastLogin)}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-indigo-100 bg-indigo-50/70 p-4 text-sm text-indigo-900 dark:border-indigo-900/40 dark:bg-indigo-950/30 dark:text-indigo-200">
          <Shield className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-400" />
          <p>
            Your vault entries are strictly scoped to your account ID on the server. Administrators cannot view your decrypted platform credentials.
          </p>
        </div>
      </div>
    </div>
  );
}
