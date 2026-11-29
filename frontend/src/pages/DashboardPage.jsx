import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronRight, Clock, Folder, FolderPlus, KeyRound, Layers, Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { platformApi } from '../api/platform.api';
import { categoryApi } from '../api/category.api';
import { extractErrorMessage } from '../api/client';
import { formatDateTime } from '../utils/formatters';
import DashboardCard from '../components/common/DashboardCard';
import SearchBar from '../components/common/SearchBar';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ConfirmDialog from '../components/common/ConfirmDialog';
import CategoryCard from '../components/platforms/CategoryCard';
import CategoryFormModal from '../components/platforms/CategoryFormModal';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalCategories: 0,
    totalPlatforms: 0,
    totalBuckets: 0,
    recentPlatforms: [],
  });
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(true);

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [savingCategory, setSavingCategory] = useState(false);

  const [deleteCatTarget, setDeleteCatTarget] = useState(null);
  const [deletingCategory, setDeletingCategory] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [statsData, catsData] = await Promise.all([
        platformApi.getStats(),
        categoryApi.list(),
      ]);
      setStats(statsData || {});
      setCategories(catsData || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load dashboard'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    const q = search.trim();
    if (!q) {
      setSearchResults([]);
      setSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await platformApi.list({ q, limit: 8 });
        setSearchResults(res?.platforms || []);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [search]);

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((c) => c.name.toLowerCase().includes(q));
  }, [categories, search]);

  const handleSaveCategory = async (payload) => {
    setSavingCategory(true);
    try {
      if (editingCategory) {
        await categoryApi.update(editingCategory.id, payload);
        toast.success('Category updated');
      } else {
        await categoryApi.create(payload);
        toast.success('Category created');
      }
      setCatModalOpen(false);
      setEditingCategory(null);
      loadDashboard();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save category'));
    } finally {
      setSavingCategory(false);
    }
  };

  const handleDeleteCategory = async () => {
    if (!deleteCatTarget) return;
    setDeletingCategory(true);
    try {
      await categoryApi.remove(deleteCatTarget.id);
      toast.success(`Category "${deleteCatTarget.name}" deleted`);
      setDeleteCatTarget(null);
      loadDashboard();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete category'));
    } finally {
      setDeletingCategory(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading your dashboard..." />;

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Overview of your private encrypted vault. Open any category to drill down into platforms and buckets.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingCategory(null);
            setCatModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
        >
          <FolderPlus className="h-4 w-4" />
          Add Category
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <DashboardCard
          title="Total Categories"
          value={stats.totalCategories ?? 0}
          subtitle="Independent vault folders"
          icon={Folder}
          color="indigo"
        />
        <DashboardCard
          title="Total Platforms"
          value={stats.totalPlatforms ?? 0}
          subtitle="Saved services & apps"
          icon={KeyRound}
          color="emerald"
        />
        <DashboardCard
          title="Total Buckets"
          value={stats.totalBuckets ?? 0}
          subtitle="Encrypted login pairs"
          icon={Layers}
          color="sky"
        />
      </div>

      {/* Search */}
      <div className="space-y-3">
        <div className="max-w-lg">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search your categories, platforms, or bucket emails..."
          />
        </div>

        {search.trim() && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Matching Platforms
            </p>
            {searching ? (
              <p className="text-xs text-slate-500">Searching...</p>
            ) : searchResults.length === 0 ? (
              <p className="text-xs text-slate-500">No matching platforms found.</p>
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {searchResults.map((p) => (
                  <Link
                    key={p.id}
                    to={`/platforms/${p.id}`}
                    className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm transition hover:border-brand-300 hover:bg-brand-50/40 dark:border-slate-700 dark:hover:border-brand-700 dark:hover:bg-brand-950/20"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900 dark:text-white">
                        {p.platformName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {p.category?.name || 'Uncategorized'} · {p.bucketCount} buckets
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Categories Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Your Categories
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click a category card to view its platforms.
            </p>
          </div>
          <Link
            to="/categories"
            className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
          >
            Manage All Categories →
          </Link>
        </div>

        {filteredCategories.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
            <Folder className="h-9 w-9 text-slate-300 dark:text-slate-600" />
            <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              {search.trim() ? 'No matching categories' : 'No categories created yet'}
            </p>
            {!search.trim() && (
              <button
                type="button"
                onClick={() => {
                  setEditingCategory(null);
                  setCatModalOpen(true);
                }}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
              >
                <Plus className="h-3.5 w-3.5" /> Add Category
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredCategories.map((cat) => (
              <CategoryCard
                key={cat.id}
                category={cat}
                onOpen={(c) => navigate(`/categories/${c.id}`)}
                onEdit={(c) => {
                  setEditingCategory(c);
                  setCatModalOpen(true);
                }}
                onDelete={(c) => setDeleteCatTarget(c)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Recently Updated Platforms */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-4.5 w-4.5 text-slate-400" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Recent Platforms
            </h2>
          </div>
          <Link
            to="/platforms"
            className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
          >
            View All Platforms →
          </Link>
        </div>

        {!stats.recentPlatforms || stats.recentPlatforms.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            No platforms saved yet. Open a category to add your first platform.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            {stats.recentPlatforms.map((platform) => (
              <Link
                key={platform.id}
                to={`/platforms/${platform.id}`}
                className="flex flex-col justify-between gap-2 px-5 py-3.5 transition hover:bg-slate-50 sm:flex-row sm:items-center dark:hover:bg-slate-800/60"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
                    <KeyRound className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {platform.platformName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {platform.category?.name || 'Uncategorized'} · {platform.bucketCount}{' '}
                      {platform.bucketCount === 1 ? 'bucket' : 'buckets'} · {platform.customFieldCount}{' '}
                      {platform.customFieldCount === 1 ? 'custom field' : 'custom fields'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span>Updated {formatDateTime(platform.updatedAt)}</span>
                  <ChevronRight className="h-4 w-4" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <CategoryFormModal
        isOpen={catModalOpen}
        onClose={() => {
          setCatModalOpen(false);
          setEditingCategory(null);
        }}
        initialData={editingCategory}
        onSubmit={handleSaveCategory}
        saving={savingCategory}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteCatTarget)}
        onClose={() => setDeleteCatTarget(null)}
        onConfirm={handleDeleteCategory}
        loading={deletingCategory}
        title="Delete Category"
        message={`Delete category "${deleteCatTarget?.name}"? Platforms inside it will become uncategorized.`}
        confirmLabel="Delete Category"
        variant="danger"
      />
    </div>
  );
}
