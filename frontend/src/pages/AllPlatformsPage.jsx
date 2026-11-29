import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, KeyRound, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { platformApi } from '../api/platform.api';
import { categoryApi } from '../api/category.api';
import { extractErrorMessage } from '../api/client';
import { formatDateTime } from '../utils/formatters';
import Breadcrumbs from '../components/common/Breadcrumbs';
import SearchBar from '../components/common/SearchBar';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ConfirmDialog from '../components/common/ConfirmDialog';
import PlatformForm from '../components/platforms/PlatformForm';
import MoveCategoryModal from '../components/platforms/MoveCategoryModal';

export default function AllPlatformsPage() {
  const navigate = useNavigate();

  const [platforms, setPlatforms] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('active'); // 'active' | 'trash'
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sortBy, setSortBy] = useState('recent');

  const [formOpen, setFormOpen] = useState(false);
  const [editingPlatform, setEditingPlatform] = useState(null);
  const [savingPlatform, setSavingPlatform] = useState(false);

  const [moveTarget, setMoveTarget] = useState(null);
  const [moving, setMoving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [restoreTarget, setRestoreTarget] = useState(null);
  const [restoring, setRestoring] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [cats, listData] = await Promise.all([
        categoryApi.list(),
        tab === 'active'
          ? platformApi.list({ q: search, categoryId: categoryFilter, sortBy, page: 1, limit: 100 })
          : platformApi.listTrash({ page: 1, limit: 50 }),
      ]);
      setCategories(cats || []);
      setPlatforms(listData?.platforms || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load platforms'));
    } finally {
      setLoading(false);
    }
  }, [tab, search, categoryFilter, sortBy]);

  useEffect(() => {
    const t = setTimeout(loadData, 150);
    return () => clearTimeout(t);
  }, [loadData]);

  const handleSavePlatform = async (payload) => {
    setSavingPlatform(true);
    try {
      if (editingPlatform) {
        await platformApi.update(editingPlatform.id, payload);
        toast.success('Platform updated');
      } else {
        const created = await platformApi.create(payload);
        toast.success('Platform added with default Bucket 1');
        setFormOpen(false);
        setEditingPlatform(null);
        navigate(`/platforms/${created.id}`);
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
      await platformApi.update(platformId, { categoryId: targetCategoryId });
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
      await platformApi.remove(deleteTarget.id);
      toast.success(`"${deleteTarget.platformName}" moved to trash`);
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete platform'));
    } finally {
      setDeleting(false);
    }
  };

  const handleRestore = async () => {
    if (!restoreTarget) return;
    setRestoring(true);
    try {
      await platformApi.restore(restoreTarget.id);
      toast.success(`"${restoreTarget.platformName}" restored`);
      setRestoreTarget(null);
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to restore platform'));
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'All Platforms' },
        ]}
        backTo="/dashboard"
      />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            All Platforms Directory
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Filter, search, move across categories, or recover deleted platforms from trash.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingPlatform(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" /> Add Platform
        </button>
      </div>

      {/* Tabs + Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('active')}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              tab === 'active'
                ? 'bg-brand-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Active Platforms
          </button>
          <button
            type="button"
            onClick={() => setTab('trash')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              tab === 'trash'
                ? 'bg-red-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            <Trash2 className="h-3.5 w-3.5" /> Trash
          </button>
        </div>

        {tab === 'active' && (
          <div className="flex flex-1 flex-wrap items-center gap-3 lg:justify-end">
            <div className="w-full sm:w-64">
              <SearchBar
                value={search}
                onChange={setSearch}
                placeholder="Search platform or email..."
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border-slate-200 bg-white text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="">All Categories</option>
              <option value="uncategorized">Uncategorized</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border-slate-200 bg-white text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="recent">Recently Updated</option>
              <option value="alpha">Alphabetical (A–Z)</option>
            </select>
          </div>
        )}
      </div>

      {/* Directory Table */}
      {loading ? (
        <LoadingSpinner label="Loading platforms..." />
      ) : platforms.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <KeyRound className="h-10 w-10 text-slate-300 dark:text-slate-600" />
          <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">
            {tab === 'trash' ? 'Trash is empty' : 'No platforms match your filters'}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
              <thead className="bg-slate-50 dark:bg-slate-800/60">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Platform
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Category
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Buckets
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Custom Fields
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Updated
                  </th>
                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {platforms.map((platform) => (
                  <tr
                    key={platform.id}
                    className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex flex-col">
                        {tab === 'active' ? (
                          <Link
                            to={`/platforms/${platform.id}`}
                            className="font-semibold text-slate-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-400"
                          >
                            {platform.platformName}
                          </Link>
                        ) : (
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {platform.platformName}
                          </span>
                        )}
                        {platform.websiteUrl && (
                          <a
                            href={
                              platform.websiteUrl.startsWith('http')
                                ? platform.websiteUrl
                                : `https://${platform.websiteUrl}`
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-brand-600 hover:underline dark:text-slate-400"
                          >
                            {platform.websiteUrl}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-sm">
                      {platform.category ? (
                        <Link
                          to={`/categories/${platform.category.id}`}
                          className="rounded-full px-2.5 py-1 text-xs font-semibold"
                          style={{
                            backgroundColor: `${platform.category.color || '#4f46e5'}18`,
                            color: platform.category.color || '#4f46e5',
                          }}
                        >
                          {platform.category.name}
                        </Link>
                      ) : (
                        <span className="text-xs text-slate-400">Uncategorized</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                      {platform.bucketCount ?? 0}
                    </td>
                    <td className="px-5 py-3.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                      {platform.customFieldCount ?? 0}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                      {formatDateTime(platform.updatedAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {tab === 'trash' ? (
                        <button
                          type="button"
                          onClick={() => setRestoreTarget(platform)}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300"
                        >
                          <RotateCcw className="h-3.5 w-3.5" /> Restore
                        </button>
                      ) : (
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/platforms/${platform.id}`}
                            className="rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-100 dark:bg-brand-950/50 dark:text-brand-300"
                          >
                            Open
                          </Link>
                          <button
                            type="button"
                            onClick={() => setMoveTarget(platform)}
                            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            Move
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPlatform(platform);
                              setFormOpen(true);
                            }}
                            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(platform)}
                            className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <PlatformForm
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingPlatform(null);
        }}
        initialData={editingPlatform}
        categories={categories}
        defaultCategoryId={categoryFilter && categoryFilter !== 'uncategorized' ? categoryFilter : ''}
        onSubmit={handleSavePlatform}
        saving={savingPlatform}
      />

      <MoveCategoryModal
        isOpen={Boolean(moveTarget)}
        onClose={() => setMoveTarget(null)}
        platform={moveTarget}
        categories={categories}
        onMove={handleMove}
        saving={moving}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Platform"
        message={`Move "${deleteTarget?.platformName}" to trash?`}
        confirmLabel="Delete"
        variant="danger"
      />

      <ConfirmDialog
        isOpen={Boolean(restoreTarget)}
        onClose={() => setRestoreTarget(null)}
        onConfirm={handleRestore}
        loading={restoring}
        title="Restore Platform"
        message={`Restore "${restoreTarget?.platformName}" to active platforms?`}
        confirmLabel="Restore"
      />
    </div>
  );
}
