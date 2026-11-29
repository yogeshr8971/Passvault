import { useCallback, useEffect, useState } from 'react';
import { KeyRound, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { extractErrorMessage } from '../../api/client';
import Breadcrumbs from '../common/Breadcrumbs';
import SearchBar from '../common/SearchBar';
import LoadingSpinner from '../common/LoadingSpinner';
import ConfirmDialog from '../common/ConfirmDialog';
import PlatformCard from '../platforms/PlatformCard';
import PlatformForm from '../platforms/PlatformForm';
import MoveCategoryModal from '../platforms/MoveCategoryModal';

export default function CategoryPlatformsView({
  vaultClient,
  categoryId,
  basePath = '',
  buildBreadcrumbs,
}) {
  const navigate = useNavigate();
  const isUncategorized = categoryId === 'uncategorized';

  const [category, setCategory] = useState(null);
  const [allCategories, setAllCategories] = useState([]);
  const [platforms, setPlatforms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('recent');

  const [formOpen, setFormOpen] = useState(false);
  const [editingPlatform, setEditingPlatform] = useState(null);
  const [savingPlatform, setSavingPlatform] = useState(false);

  const [moveTarget, setMoveTarget] = useState(null);
  const [moving, setMoving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [cats, catObj, listData] = await Promise.all([
        vaultClient.listCategories(),
        isUncategorized ? Promise.resolve({ id: 'uncategorized', name: 'Uncategorized' }) : vaultClient.getCategory(categoryId),
        vaultClient.listPlatforms({ categoryId, q: search, sortBy, page: 1, limit: 100 }),
      ]);
      setAllCategories(cats || []);
      setCategory(catObj);
      setPlatforms(listData?.platforms || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load category platforms'));
    } finally {
      setLoading(false);
    }
  }, [vaultClient, categoryId, isUncategorized, search, sortBy]);

  useEffect(() => {
    const t = setTimeout(loadData, 150);
    return () => clearTimeout(t);
  }, [loadData]);

  const handleSavePlatform = async (payload) => {
    setSavingPlatform(true);
    try {
      if (editingPlatform) {
        await vaultClient.updatePlatform(editingPlatform.id, payload);
        toast.success('Platform updated');
      } else {
        const created = await vaultClient.createPlatform(payload);
        toast.success('Platform added with default Bucket 1');
        setFormOpen(false);
        setEditingPlatform(null);
        navigate(`${basePath}/platforms/${created.id}`);
        return;
      }
      setFormOpen(false);
      setEditingPlatform(null);
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save platform'));
    } finally {
      setSavingPlatform(false);
    }
  };

  const handleMove = async (platformId, targetCategoryId) => {
    setMoving(true);
    try {
      await vaultClient.updatePlatform(platformId, { categoryId: targetCategoryId });
      toast.success('Platform moved');
      setMoveTarget(null);
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to move platform'));
    } finally {
      setMoving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await vaultClient.deletePlatform(deleteTarget.id);
      toast.success(`"${deleteTarget.platformName}" deleted`);
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete platform'));
    } finally {
      setDeleting(false);
    }
  };

  const crumbInfo = buildBreadcrumbs(category);

  return (
    <div className="space-y-6">
      <Breadcrumbs items={crumbInfo.items} backTo={crumbInfo.backTo} />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {category?.name || 'Platforms'}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Select a platform to manage its login buckets and platform-level custom fields.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingPlatform(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" />
          Add Platform
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1 max-w-md">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search platforms in this category..."
          />
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-xl border-slate-200 bg-white text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="recent">Recently Updated</option>
          <option value="alpha">Alphabetical (A–Z)</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading platforms..." />
      ) : platforms.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <KeyRound className="h-10 w-10 text-slate-300 dark:text-slate-600" />
          <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
            {search ? 'No matching platforms' : `No platforms in ${category?.name || 'this category'} yet`}
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {search
              ? 'Try another search query.'
              : 'Add your first platform to automatically create Bucket 1 and manage custom fields.'}
          </p>
          {!search && (
            <button
              type="button"
              onClick={() => {
                setEditingPlatform(null);
                setFormOpen(true);
              }}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              <Plus className="h-4 w-4" /> Add Platform
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {platforms.map((platform) => (
            <PlatformCard
              key={platform.id}
              platform={platform}
              onOpen={(p) => navigate(`${basePath}/platforms/${p.id}`)}
              onEdit={(p) => {
                setEditingPlatform(p);
                setFormOpen(true);
              }}
              onMove={(p) => setMoveTarget(p)}
              onDelete={(p) => setDeleteTarget(p)}
            />
          ))}
        </div>
      )}

      <PlatformForm
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingPlatform(null);
        }}
        initialData={editingPlatform}
        categories={allCategories}
        defaultCategoryId={isUncategorized ? '' : categoryId}
        onSubmit={handleSavePlatform}
        saving={savingPlatform}
      />

      <MoveCategoryModal
        isOpen={Boolean(moveTarget)}
        onClose={() => setMoveTarget(null)}
        platform={moveTarget}
        categories={allCategories}
        onMove={handleMove}
        saving={moving}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Platform"
        message={`Delete "${deleteTarget?.platformName}" and move it to trash?`}
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}
