import { useEffect, useState } from 'react';
import { Database, Save, Sliders } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/admin.api';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../hooks/useAuth';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AdminSettingsPage() {
  const { refreshConfig } = useAuth();
  const [form, setForm] = useState({
    site_name: 'PassVault',
    max_login_attempts: '5',
    lockout_duration_minutes: '15',
    clipboard_clear_seconds: '30',
    allow_password_reset: 'true',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const rows = await adminApi.getSettings();
        const next = {};
        for (const item of rows) {
          next[item.key] = item.value;
        }
        setForm((prev) => ({ ...prev, ...next }));
      } catch (err) {
        toast.error(extractErrorMessage(err, 'Failed to load application settings'));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.updateSettings(form);
      await refreshConfig();
      toast.success('Application settings saved and applied.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save settings'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading application settings..." />;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Application Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Configure global authentication limits, clipboard auto-clear timers, and branding.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
          <Sliders className="h-5 w-5 text-brand-600" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Security &amp; Vault Configuration
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Application Name
            </label>
            <input
              type="text"
              required
              value={form.site_name}
              onChange={(e) => setForm({ ...form, site_name: e.target.value })}
              className="w-full rounded-xl border-slate-300 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Self-Service Password Reset
            </label>
            <select
              value={form.allow_password_reset}
              onChange={(e) => setForm({ ...form, allow_password_reset: e.target.value })}
              className="w-full rounded-xl border-slate-300 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="true">Enabled</option>
              <option value="false">Disabled (Admin Reset Only)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Max Failed Login Attempts
            </label>
            <input
              type="number"
              min={1}
              max={20}
              required
              value={form.max_login_attempts}
              onChange={(e) => setForm({ ...form, max_login_attempts: e.target.value })}
              className="w-full rounded-xl border-slate-300 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <p className="mt-1 text-xs text-slate-400">Consecutive bad logins before lockout.</p>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Lockout Duration (Minutes)
            </label>
            <input
              type="number"
              min={1}
              max={1440}
              required
              value={form.lockout_duration_minutes}
              onChange={(e) => setForm({ ...form, lockout_duration_minutes: e.target.value })}
              className="w-full rounded-xl border-slate-300 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Clipboard Auto-Clear (Seconds)
            </label>
            <input
              type="number"
              min={0}
              max={300}
              required
              value={form.clipboard_clear_seconds}
              onChange={(e) => setForm({ ...form, clipboard_clear_seconds: e.target.value })}
              className="w-full rounded-xl border-slate-300 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <p className="mt-1 text-xs text-slate-400">Set to 0 to disable clipboard auto-clear.</p>
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>

      {/* Database Backup Reminder */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-slate-900 dark:text-white">
          <Database className="h-5 w-5 text-emerald-600" />
          <h3 className="text-base font-semibold">Disaster Recovery &amp; Backup Reminder</h3>
        </div>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Soft deletion protects users and platforms from accidental deletion in PostgreSQL. Always schedule daily backups with{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs dark:bg-slate-800">pg_dump</code> and keep a secure off-site backup of your{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs dark:bg-slate-800">ENCRYPTION_KEY</code>. See README Section 9 for restore commands.
        </p>
      </div>
    </div>
  );
}
