import { useState } from 'react';
import { Check, Copy, Edit2, Eye, EyeOff, KeyRound, Mail, Save, Trash2, X } from 'lucide-react';
import { useClipboard } from '../../hooks/useClipboard';

export default function BucketCard({ bucket, onSave, onDelete }) {
  const { copyToClipboard, copiedId } = useClipboard();
  const [showPassword, setShowPassword] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [bucketName, setBucketName] = useState(bucket.bucketName || 'Bucket 1');
  const [emailOrUsername, setEmailOrUsername] = useState(bucket.emailOrUsername || '');
  const [password, setPassword] = useState(bucket.password || '');

  const startEdit = () => {
    setBucketName(bucket.bucketName || 'Bucket 1');
    setEmailOrUsername(bucket.emailOrUsername || '');
    setPassword(bucket.password || '');
    setEditing(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!bucketName.trim()) return;
    setSaving(true);
    try {
      await onSave(bucket.id, {
        bucketName: bucketName.trim(),
        emailOrUsername: emailOrUsername.trim(),
        password,
      });
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  if (editing) {
    return (
      <form
        onSubmit={handleSave}
        className="rounded-2xl border-2 border-brand-300 bg-white p-5 shadow-sm dark:border-brand-700 dark:bg-slate-900"
      >
        <div className="mb-4 flex items-center justify-between">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Edit Bucket</h4>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              Bucket Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={100}
              value={bucketName}
              onChange={(e) => setBucketName(e.target.value)}
              className="w-full rounded-xl border-slate-300 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              Email / Username
            </label>
            <input
              type="text"
              maxLength={255}
              value={emailOrUsername}
              onChange={(e) => setEmailOrUsername(e.target.value)}
              placeholder="user@example.com or username"
              className="w-full rounded-xl border-slate-300 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                maxLength={2048}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl border-slate-300 pr-10 font-mono text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Saving...' : 'Save Bucket'}
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div>
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
              <KeyRound className="h-3.5 w-3.5" />
            </span>
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
              {bucket.bucketName}
            </h4>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={startEdit}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              title="Edit bucket"
            >
              <Edit2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(bucket)}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
              title="Delete bucket"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {/* Email / Username */}
          <div>
            <p className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <Mail className="h-3 w-3" /> Email / Username
            </p>
            <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700/80 dark:bg-slate-800/70">
              <span className="min-w-0 truncate text-sm text-slate-800 dark:text-slate-100">
                {bucket.emailOrUsername || <span className="italic text-slate-400">Not set</span>}
              </span>
              <button
                type="button"
                onClick={() =>
                  copyToClipboard(bucket.emailOrUsername, {
                    id: `email-${bucket.id}`,
                    sensitive: false,
                    label: 'Email / Username',
                  })
                }
                disabled={!bucket.emailOrUsername}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                title="Copy Email / Username"
              >
                {copiedId === `email-${bucket.id}` ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedId === `email-${bucket.id}` ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Password */}
          <div>
            <p className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <KeyRound className="h-3 w-3" /> Password
            </p>
            <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700/80 dark:bg-slate-800/70">
              <span className="min-w-0 flex-1 break-all font-mono text-sm text-slate-800 dark:text-slate-100">
                {bucket.password ? (
                  showPassword ? (
                    bucket.password
                  ) : (
                    '••••••••••••'
                  )
                ) : (
                  <span className="font-sans italic text-slate-400">Not set</span>
                )}
              </span>

              <div className="flex shrink-0 items-center gap-1.5">
                {bucket.password && (
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    <span>{showPassword ? 'Hide' : 'Show'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    copyToClipboard(bucket.password, {
                      id: `pwd-${bucket.id}`,
                      sensitive: true,
                      label: 'Password',
                    })
                  }
                  disabled={!bucket.password}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  title="Copy Password"
                >
                  {copiedId === `pwd-${bucket.id}` ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedId === `pwd-${bucket.id}` ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
