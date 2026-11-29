import { Lock, Plus, Trash2 } from 'lucide-react';

const SUGGESTED_FIELD_NAMES = [
  '2FA Backup Code',
  'Security Question',
  'Account ID',
  'Employee ID',
  'Organization',
  'Region',
  'PIN',
  'Recovery Code',
  'License Number',
];

export default function CustomFieldForm({ fields = [], onChange }) {
  const handleAdd = (presetName = '') => {
    onChange([
      ...fields,
      {
        fieldName: presetName,
        value: '',
        isSensitive: presetName ? /code|pin|secret|key|answer|recovery/i.test(presetName) : false,
        keepExisting: false,
      },
    ]);
  };

  const handleUpdate = (index, key, val) => {
    const next = fields.map((f, i) => {
      if (i !== index) return f;
      const updated = { ...f, [key]: val };
      if (key === 'value') {
        updated.keepExisting = false;
      }
      return updated;
    });
    onChange(next);
  };

  const handleRemove = (index) => {
    onChange(fields.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Custom Fields</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Add unlimited platform-specific fields. Mark sensitive secrets to encrypt them with AES-256-GCM.
          </p>
        </div>
        <button
          type="button"
          onClick={() => handleAdd('')}
          className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-brand-700"
        >
          <Plus className="h-3.5 w-3.5" /> Add Custom Field
        </button>
      </div>

      {/* Quick preset chips */}
      <div className="flex flex-wrap gap-1.5">
        {SUGGESTED_FIELD_NAMES.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => handleAdd(preset)}
            className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 transition hover:border-brand-300 hover:text-brand-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-brand-500"
          >
            + {preset}
          </button>
        ))}
      </div>

      {fields.length === 0 ? (
        <p className="py-3 text-center text-xs text-slate-400">
          No custom fields added yet. Click &ldquo;Add Custom Field&rdquo; or pick a preset above.
        </p>
      ) : (
        <div className="space-y-3">
          {fields.map((field, index) => (
            <div
              key={field.id || `new-${index}`}
              className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-12 sm:items-center dark:border-slate-700 dark:bg-slate-900"
            >
              <div className="sm:col-span-4">
                <label className="mb-1 block text-[11px] font-medium text-slate-500">
                  Field Name *
                </label>
                <input
                  type="text"
                  required
                  value={field.fieldName}
                  onChange={(e) => handleUpdate(index, 'fieldName', e.target.value)}
                  placeholder="e.g., 2FA Backup Code"
                  className="w-full rounded-lg border-slate-300 text-sm focus:border-brand-500 focus:ring-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div className="sm:col-span-5">
                <label className="mb-1 block text-[11px] font-medium text-slate-500">
                  Value {field.keepExisting ? '(Encrypted value preserved unless changed)' : ''}
                </label>
                <input
                  type={field.isSensitive ? 'password' : 'text'}
                  value={field.value}
                  onChange={(e) => handleUpdate(index, 'value', e.target.value)}
                  placeholder={
                    field.keepExisting ? 'Leave blank to keep existing encrypted value' : 'Enter value'
                  }
                  className="w-full rounded-lg border-slate-300 text-sm focus:border-brand-500 focus:ring-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div className="flex items-center justify-between gap-2 pt-4 sm:col-span-3 sm:justify-end">
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={!!field.isSensitive}
                    onChange={(e) => handleUpdate(index, 'isSensitive', e.target.checked)}
                    className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  />
                  <Lock className="h-3.5 w-3.5 text-amber-500" />
                  <span>Sensitive</span>
                </label>

                <button
                  type="button"
                  onClick={() => handleRemove(index)}
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400"
                  title="Remove custom field"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
