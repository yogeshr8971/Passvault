import { useCallback, useEffect, useState } from 'react';
import { FolderPlus, FolderOpen, Layers } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { extractErrorMessage } from '../../api/client';
import Breadcrumbs from '../common/Breadcrumbs';
import SearchBar from '../common/SearchBar';
import LoadingSpinner from '../common/LoadingSpinner';
import ConfirmDialog from '../common/ConfirmDialog';
import CategoryCard from '../platforms/CategoryCard';
import CategoryFormModal from '../platforms/CategoryFormModal';

export default function CategoriesView({
  vaultClient,
  basePath = '',
  breadcrumbs = [],
  backTo = null,
  title = 'Categories',
  subtitle = 'Organize your platforms into independent categories.',
}) {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [uncategorizedCount, setUncategorizedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [cats, uncatRes] = await Promise.all([
        vaultClient.listCategories(),
        vaultClient.listPlatforms({ categoryId: 'uncategorized', limit: 1 }),
      ]);
      setCategories(cats || []);
      setUncategorizedCount(uncatRes?.total || 0);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load categories'));
    } finally {
      setLoading(false);
    }
  }, [vaultClient]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      if (editingCategory) {
        await vaultClient.updateCategory(editingCategory.id, payload);
        toast.success('Category updated');
      } else {
        await vaultClient.createCategory(payload);
        toast.success('Category created');
      }
      setModalOpen(false);
      setEditingCategory(null);
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save category'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await vaultClient.deleteCategory(deleteTarget.id);
      toast.success(`Category "${deleteTarget.name}" deleted`);
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete category'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {breadcrumbs.length > 0 && (
        <Breadcrumbs items={breadcrumbs} backTo={backTo} />
      )}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {title}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingCategory(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
        >
          <FolderPlus className="h-4 w-4" />
          Add Category
        </button>
      </div>

      <div className="max-w-md">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search categories..."
        />
      </div>

      {loading ? (
        <LoadingSpinner label="Loading categories..." />
      ) : filtered.length === 0 && uncategorizedCount === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <FolderOpen className="h-10 w-10 text-slate-300 dark:text-slate-600" />
          <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
            {search ? 'No matching categories' : 'No categories yet'}
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {search
              ? 'Try a different search term.'
              : 'Create categories like Social Media, Banking, or Professional to organize platforms.'}
          </p>
          {!search && (
            <button
              type="button"
              onClick={() => {
                setEditingCategory(null);
                setModalOpen(true);
              }}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              <FolderPlus className="h-4 w-4" /> Add First Category
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              onOpen={(cat) => navigate(`${basePath}/categories/${cat.id}`)}
              onEdit={(cat) => {
                setEditingCategory(cat);
                setModalOpen(true);
              }}
              onDelete={(cat) => setDeleteTarget(cat)}
            />
          ))}

          {uncategorizedCount > 0 && !search.trim() && (
            <div
              onClick={() => navigate(`${basePath}/categories/uncategorized`)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate(`${basePath}/categories/uncategorized`);
                }
              }}
              className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-5 transition hover:border-brand-300 hover:bg-white dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-brand-700"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-200/70 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <Layers className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-slate-200/80 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {uncategorizedCount} {uncategorizedCount === 1 ? 'Platform' : 'Platforms'}
                </span>
              </div>
              <div className="mt-4">
                <h3 className="text-base font-semibold text-slate-900 group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400">
                  Uncategorized
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Platforms not assigned to a category
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      <CategoryFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingCategory(null);
        }}
        initialData={editingCategory}
        onSubmit={handleSave}
        saving={saving}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Category"
        message={`Delete category "${deleteTarget?.name}"? Platforms inside it will become uncategorized rather than deleted.`}
        confirmLabel="Delete Category"
        variant="danger"
      />
    </div>
  );
}
