import { useEffect, useState } from 'react';
import Modal from '../common/Modal';

export default function MoveCategoryModal({
  isOpen,
  onClose,
  platform,
  categories = [],
  onMove,
  saving = false,
}) {
  const [targetCategoryId, setTargetCategoryId] = useState('');

  useEffect(() => {
    if (isOpen && platform) {
      setTargetCategoryId(platform.categoryId || '');
    }
  }, [isOpen, platform]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onMove(platform.id, targetCategoryId || null);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Move "${platform?.platformName || ''}"`}
      size="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Destination Category
          </label>
          <select
            value={targetCategoryId}
            onChange={(e) => setTargetCategoryId(e.target.value)}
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
            className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {saving ? 'Moving...' : 'Move Platform'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
