import { useState } from 'react';
import { Check, Copy, Edit2, ExternalLink, Eye, EyeOff, Plus, Save, Trash2, X } from 'lucide-react';
import { useClipboard } from '../../hooks/useClipboard';

const QUICK_ADD_PRESETS = [
  { fieldLabel: 'Phone Number', fieldType: 'phone' },
  { fieldLabel: 'Recovery Email', fieldType: 'email' },
  { fieldLabel: 'Security PIN', fieldType: 'password' },
  { fieldLabel: 'Website URL', fieldType: 'url' },
  { fieldLabel: 'Account ID', fieldType: 'text' },
  { fieldLabel: 'License Key', fieldType: 'password' },
  { fieldLabel: '2FA Backup Code', fieldType: 'password' },
  { fieldLabel: 'Notes', fieldType: 'notes' },
];

const FIELD_TYPES = [
  { value: 'text', label: 'Text' },
  { value: 'password', label: 'Password / Secret' },
  { value: 'email', label: 'Email' },
  { value: 'url', label: 'URL' },
  { value: 'notes', label: 'Multiline Notes' },
  { value: 'phone', label: 'Phone' },
  { value: 'pin', label: 'PIN' },
];

function CustomFieldRow({ field, onUpdate, onDelete }) {
  const { copyToClipboard, copiedId } = useClipboard();
  const isSensitive = field.fieldType === 'password' || field.fieldType === 'pin';

  const [revealed, setRevealed] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [fieldLabel, setFieldLabel] = useState(field.fieldLabel);
  const [fieldType, setFieldType] = useState(field.fieldType || 'text');
  const [value, setValue] = useState(field.value || '');

  const startEdit = () => {
    setFieldLabel(field.fieldLabel);
    setFieldType(field.fieldType || 'text');
    setValue(field.value || '');
    setEditing(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!fieldLabel.trim()) return;
    setSaving(true);
    try {
      await onUpdate(field.id, {
        fieldLabel: fieldLabel.trim(),
        fieldType,
        value,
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
        className="rounded-xl border-2 border-brand-300 bg-slate-50/70 p-4 dark:border-brand-700 dark:bg-slate-800/60"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              Field Label
            </label>
            <input
              type="text"
              required
              maxLength={100}
              value={fieldLabel}
              onChange={(e) => setFieldLabel(e.target.value)}
              className="w-full rounded-xl border-slate-300 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              Field Type
            </label>
            <select
              value={fieldType}
              onChange={(e) => setFieldType(e.target.value)}
              className="w-full rounded-xl border-slate-300 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {FIELD_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3">
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
            Value
          </label>
          {fieldType === 'notes' ? (
            <textarea
              rows={3}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="w-full rounded-xl border-slate-300 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          ) : (
            <input
              type={fieldType === 'email' ? 'email' : fieldType === 'url' ? 'url' : 'text'}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="w-full rounded-xl border-slate-300 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          )}
        </div>

        <div className="mt-3 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-white dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {field.fieldLabel}
          </span>
          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            {field.fieldType}
          </span>
        </div>

        <div className="mt-1">
          {!field.value ? (
            <span className="text-sm italic text-slate-400">Not set</span>
          ) : isSensitive ? (
            <span className="break-all font-mono text-sm text-slate-800 dark:text-slate-100">
              {revealed ? field.value : '••••••••••••'}
            </span>
          ) : field.fieldType === 'url' ? (
            <a
              href={field.value.startsWith('http') ? field.value : `https://${field.value}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 break-all text-sm font-medium text-brand-600 hover:underline dark:text-brand-400"
            >
              {field.value}
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>
          ) : field.fieldType === 'notes' ? (
            <p className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">
              {field.value}
            </p>
          ) : (
            <span className="break-all text-sm text-slate-800 dark:text-slate-100">
              {field.value}
            </span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {isSensitive && field.value && (
          <button
            type="button"
            onClick={() => setRevealed((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            {revealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{revealed ? 'Hide' : 'Show'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() =>
            copyToClipboard(field.value, {
              id: `cf-${field.id}`,
              sensitive: isSensitive,
              label: field.fieldLabel,
            })
          }
          disabled={!field.value}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          title={`Copy ${field.fieldLabel}`}
        >
          {copiedId === `cf-${field.id}` ? (
            <Check className="h-3.5 w-3.5 text-emerald-500" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          <span>{copiedId === `cf-${field.id}` ? 'Copied!' : 'Copy'}</span>
        </button>

        <button
          type="button"
          onClick={startEdit}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          title="Edit field"
        >
          <Edit2 className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => onDelete(field)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
          title="Delete field"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export default function CustomFieldsSection({
  customFields = [],
  onAdd,
  onUpdate,
  onDelete,
}) {
  const [composerOpen, setComposerOpen] = useState(false);
  const [fieldLabel, setFieldLabel] = useState('');
  const [fieldType, setFieldType] = useState('text');
  const [value, setValue] = useState('');
  const [saving, setSaving] = useState(false);

  const openPreset = (preset) => {
    setFieldLabel(preset.fieldLabel);
    setFieldType(preset.fieldType);
    setValue('');
    setComposerOpen(true);
  };

  const openCustom = () => {
    setFieldLabel('');
    setFieldType('text');
    setValue('');
    setComposerOpen(true);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!fieldLabel.trim()) return;
    setSaving(true);
    try {
      await onAdd({
        fieldLabel: fieldLabel.trim(),
        fieldType,
        value,
      });
      setComposerOpen(false);
      setFieldLabel('');
      setFieldType('text');
      setValue('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Custom Fields (Platform Level)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Stored directly under this platform, outside individual credential buckets.
          </p>
        </div>

        <button
          type="button"
          onClick={openCustom}
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-brand-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Custom Field
        </button>
      </div>

      {/* Quick-add buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-400">Quick add:</span>
        {QUICK_ADD_PRESETS.map((preset) => (
          <button
            key={preset.fieldLabel}
            type="button"
            onClick={() => openPreset(preset)}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-brand-700 dark:hover:bg-brand-950/40 dark:hover:text-brand-300"
          >
            <Plus className="h-3 w-3" />
            {preset.fieldLabel}
          </button>
        ))}
      </div>

      {/* Add Custom Field inline composer */}
      {composerOpen && (
        <form
          onSubmit={handleAdd}
          className="rounded-2xl border-2 border-brand-300 bg-white p-5 shadow-sm dark:border-brand-700 dark:bg-slate-900"
        >
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
              New Platform Custom Field
            </h4>
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Field Label <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={fieldLabel}
                onChange={(e) => setFieldLabel(e.target.value)}
                placeholder="e.g. Recovery Email, Security PIN, Notes"
                className="w-full rounded-xl border-slate-300 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                autoFocus
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Field Type
              </label>
              <select
                value={fieldType}
                onChange={(e) => setFieldType(e.target.value)}
                className="w-full rounded-xl border-slate-300 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {FIELD_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-3">
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              Field Value
            </label>
            {fieldType === 'notes' ? (
              <textarea
                rows={3}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Enter notes..."
                className="w-full rounded-xl border-slate-300 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            ) : (
              <input
                type={fieldType === 'email' ? 'email' : fieldType === 'url' ? 'url' : 'text'}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Enter value..."
                className="w-full rounded-xl border-slate-300 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            )}
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
            >
              {saving ? 'Adding...' : 'Save Field'}
            </button>
          </div>
        </form>
      )}

      {/* List of platform-level custom fields */}
      {customFields.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400">
          No custom fields added yet. Use the quick-add chips or &ldquo;Add Custom Field&rdquo; above.
        </div>
      ) : (
        <div className="space-y-2.5">
          {customFields.map((field) => (
            <CustomFieldRow
              key={field.id}
              field={field}
              onUpdate={onUpdate}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </section>
  );
}
