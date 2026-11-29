import { useEffect, useState } from 'react';
import { Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import Modal from '../common/Modal';

const QUICK_ADD_OPTIONS = [
  { fieldLabel: 'Phone Number', fieldType: 'phone' },
  { fieldLabel: 'Recovery Email', fieldType: 'email' },
  { fieldLabel: 'Security PIN', fieldType: 'password' },
  { fieldLabel: 'Account ID', fieldType: 'text' },
  { fieldLabel: 'License Key', fieldType: 'password' },
  { fieldLabel: '2FA Backup Code', fieldType: 'password' },
  { fieldLabel: 'Notes', fieldType: 'notes' },
];

export default function PlatformForm({
  isOpen,
  onClose,
  initialData = null,
  categories = [],
  defaultCategoryId = '',
  onSubmit,
  saving = false,
}) {
  const isEditing = Boolean(initialData);

  const [platformName, setPlatformName] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [categoryId, setCategoryId] = useState('');

  // Default Bucket 1 (when creating a new platform)
  const [bucketName, setBucketName] = useState('Bucket 1');
  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Optional platform-level custom fields (when creating)
  const [customFields, setCustomFields] = useState([]);

  useEffect(() => {
    if (isOpen) {
      setPlatformName(initialData?.platformName || '');
      setWebsiteUrl(initialData?.websiteUrl || '');
      setCategoryId(initialData?.categoryId || defaultCategoryId || '');
      setBucketName('Bucket 1');
      setEmailOrUsername('');
      setPassword('');
      setShowPassword(false);
      setCustomFields([]);
    }
  }, [isOpen, initialData, defaultCategoryId]);

  const addQuickField = (preset) => {
    setCustomFields((prev) => [
      ...prev,
      { fieldLabel: preset.fieldLabel, fieldType: preset.fieldType, value: '' },
    ]);
  };

  const addEmptyField = () => {
    setCustomFields((prev) => [
      ...prev,
      { fieldLabel: '', fieldType: 'text', value: '' },
    ]);
  };

  const updateCustomField = (index, key, val) => {
    setCustomFields((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [key]: val } : item))
    );
  };

  const removeCustomField = (index) => {
    setCustomFields((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!platformName.trim()) return;

    if (isEditing) {
      onSubmit({
        platformName: platformName.trim(),
        websiteUrl: websiteUrl.trim(),
        categoryId: categoryId || null,
      });
      return;
    }

    onSubmit({
      platformName: platformName.trim(),
      websiteUrl: websiteUrl.trim(),
      categoryId: categoryId || null,
      bucketName: bucketName.trim() || 'Bucket 1',
      emailOrUsername: emailOrUsername.trim(),
      password,
      customFields: customFields.filter((f) => f.fieldLabel.trim()),
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Platform' : 'Add Platform'}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="space-y-4">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Basic Information
          </h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Platform Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={255}
                value={platformName}
                onChange={(e) => setPlatformName(e.target.value)}
                placeholder="e.g. GitHub, Instagram, HDFC"
                className="w-full rounded-xl border-slate-300 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                autoFocus
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border-slate-300 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="">Uncategorized</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Website URL (optional)
            </label>
            <input
              type="text"
              maxLength={2048}
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://github.com"
              className="w-full rounded-xl border-slate-300 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
        </div>

        {/* Default Bucket 1 + Optional Custom Fields only during creation */}
        {!isEditing && (
          <>
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Default Credential Bucket (Bucket 1)
                </h4>
                <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-medium text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
                  Auto-created
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Bucket Name
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={bucketName}
                    onChange={(e) => setBucketName(e.target.value)}
                    placeholder="Bucket 1"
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
                    placeholder="user@gmail.com"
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
                      placeholder="••••••••"
                      className="w-full rounded-xl border-slate-300 pr-9 font-mono text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-slate-400">
                You can add more buckets anytime after saving this platform.
              </p>
            </div>

            {/* Platform-Level Custom Fields */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Custom Fields (Optional, Platform Level)
                </h4>
                <button
                  type="button"
                  onClick={addEmptyField}
                  className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-100 dark:border-brand-800 dark:bg-brand-950/50 dark:text-brand-300"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Custom Field
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {QUICK_ADD_OPTIONS.map((preset) => (
                  <button
                    key={preset.fieldLabel}
                    type="button"
                    onClick={() => addQuickField(preset)}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    <Plus className="h-3 w-3" /> {preset.fieldLabel}
                  </button>
                ))}
              </div>

              {customFields.length > 0 && (
                <div className="space-y-2.5 pt-1">
                  {customFields.map((field, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-12 dark:border-slate-700"
                    >
                      <input
                        type="text"
                        placeholder="Field Label"
                        value={field.fieldLabel}
                        onChange={(e) => updateCustomField(index, 'fieldLabel', e.target.value)}
                        className="rounded-lg border-slate-300 text-xs sm:col-span-4 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                      <select
                        value={field.fieldType}
                        onChange={(e) => updateCustomField(index, 'fieldType', e.target.value)}
                        className="rounded-lg border-slate-300 text-xs sm:col-span-3 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      >
                        <option value="text">Text</option>
                        <option value="password">Password</option>
                        <option value="email">Email</option>
                        <option value="url">URL</option>
                        <option value="phone">Phone</option>
                        <option value="notes">Notes</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Value"
                        value={field.value}
                        onChange={(e) => updateCustomField(index, 'value', e.target.value)}
                        className="rounded-lg border-slate-300 text-xs sm:col-span-4 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() => removeCustomField(index)}
                        className="inline-flex items-center justify-center rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 sm:col-span-1 dark:hover:bg-red-950/40"
                        title="Remove field"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Save Platform'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
