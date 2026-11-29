import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Edit2,
  ExternalLink,
  Eye,
  EyeOff,
  FolderInput,
  Globe,
  KeyRound,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { extractErrorMessage } from '../../api/client';
import { useClipboard } from '../../hooks/useClipboard';
import Breadcrumbs from '../common/Breadcrumbs';
import LoadingSpinner from '../common/LoadingSpinner';
import ConfirmDialog from '../common/ConfirmDialog';
import BucketCard from '../platforms/BucketCard';
import CustomFieldsSection from '../platforms/CustomFieldsSection';
import PlatformForm from '../platforms/PlatformForm';
import MoveCategoryModal from '../platforms/MoveCategoryModal';

export default function PlatformDetailView({
  vaultClient,
  platformId,
  buildBreadcrumbs,
  onDeletedRedirect,
}) {
  const navigate = useNavigate();
  const { copyToClipboard, copiedId } = useClipboard();

  const [platform, setPlatform] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editOpen, setEditOpen] = useState(false);
  const [savingPlatform, setSavingPlatform] = useState(false);

  const [moveOpen, setMoveOpen] = useState(false);
  const [moving, setMoving] = useState(false);

  const [deletePlatformOpen, setDeletePlatformOpen] = useState(false);
  const [deletingPlatform, setDeletingPlatform] = useState(false);

  // Add Bucket inline composer
  const [addingBucket, setAddingBucket] = useState(false);
  const [newBucketName, setNewBucketName] = useState('');
  const [newBucketEmail, setNewBucketEmail] = useState('');
  const [newBucketPassword, setNewBucketPassword] = useState('');
  const [showNewBucketPwd, setShowNewBucketPwd] = useState(false);
  const [savingNewBucket, setSavingNewBucket] = useState(false);

  // Confirmation dialogs for bucket & custom field deletion
  const [deleteBucketTarget, setDeleteBucketTarget] = useState(null);
  const [deletingBucket, setDeletingBucket] = useState(false);

  const [deleteFieldTarget, setDeleteFieldTarget] = useState(null);
  const [deletingField, setDeletingField] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [platData, catData] = await Promise.all([
        vaultClient.getPlatform(platformId),
        vaultClient.listCategories(),
      ]);
      setPlatform(platData);
      setCategories(catData || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load platform'));
    } finally {
      setLoading(false);
    }
  }, [vaultClient, platformId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleUpdatePlatform = async (payload) => {
    setSavingPlatform(true);
    try {
      const updated = await vaultClient.updatePlatform(platformId, payload);
      setPlatform(updated);
      setEditOpen(false);
      toast.success('Platform updated');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update platform'));
    } finally {
      setSavingPlatform(false);
    }
  };

  const handleMovePlatform = async (id, targetCategoryId) => {
    setMoving(true);
    try {
      const updated = await vaultClient.updatePlatform(id, { categoryId: targetCategoryId });
      setPlatform(updated);
      setMoveOpen(false);
      toast.success('Platform moved');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to move platform'));
    } finally {
      setMoving(false);
    }
  };

  const handleDeletePlatform = async () => {
    setDeletingPlatform(true);
    try {
      await vaultClient.deletePlatform(platformId);
      toast.success(`"${platform?.platformName}" deleted`);
      setDeletePlatformOpen(false);
      navigate(onDeletedRedirect(platform));
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete platform'));
    } finally {
      setDeletingPlatform(false);
    }
  };

  const openNewBucketComposer = () => {
    const nextNumber = (platform?.buckets?.length || 0) + 1;
    setNewBucketName(`Bucket ${nextNumber}`);
    setNewBucketEmail('');
    setNewBucketPassword('');
    setShowNewBucketPwd(false);
    setAddingBucket(true);
  };

  const handleCreateBucket = async (e) => {
    e.preventDefault();
    setSavingNewBucket(true);
    try {
      const created = await vaultClient.addBucket(platformId, {
        bucketName: newBucketName.trim() || `Bucket ${(platform?.buckets?.length || 0) + 1}`,
        emailOrUsername: newBucketEmail.trim(),
        password: newBucketPassword,
      });
      setPlatform((prev) => ({
        ...prev,
        buckets: [...(prev?.buckets || []), created],
      }));
      setAddingBucket(false);
      toast.success(`${created.bucketName} created`);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to add bucket'));
    } finally {
      setSavingNewBucket(false);
    }
  };

  const handleUpdateBucket = async (bucketId, payload) => {
    try {
      const updated = await vaultClient.updateBucket(platformId, bucketId, payload);
      setPlatform((prev) => ({
        ...prev,
        buckets: (prev?.buckets || []).map((b) => (b.id === bucketId ? updated : b)),
      }));
      toast.success('Bucket updated');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update bucket'));
      throw err;
    }
  };

  const handleDeleteBucket = async () => {
    if (!deleteBucketTarget) return;
    setDeletingBucket(true);
    try {
      await vaultClient.deleteBucket(platformId, deleteBucketTarget.id);
      setPlatform((prev) => ({
        ...prev,
        buckets: (prev?.buckets || []).filter((b) => b.id !== deleteBucketTarget.id),
      }));
      toast.success(`${deleteBucketTarget.bucketName} deleted`);
      setDeleteBucketTarget(null);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete bucket'));
    } finally {
      setDeletingBucket(false);
    }
  };

  const handleAddCustomField = async (payload) => {
    try {
      const created = await vaultClient.addCustomField(platformId, payload);
      setPlatform((prev) => ({
        ...prev,
        customFields: [...(prev?.customFields || []), created],
      }));
      toast.success('Custom field added');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to add custom field'));
      throw err;
    }
  };

  const handleUpdateCustomField = async (fieldId, payload) => {
    try {
      const updated = await vaultClient.updateCustomField(platformId, fieldId, payload);
      setPlatform((prev) => ({
        ...prev,
        customFields: (prev?.customFields || []).map((f) => (f.id === fieldId ? updated : f)),
      }));
      toast.success('Custom field updated');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update custom field'));
      throw err;
    }
  };

  const handleDeleteCustomField = async () => {
    if (!deleteFieldTarget) return;
    setDeletingField(true);
    try {
      await vaultClient.deleteCustomField(platformId, deleteFieldTarget.id);
      setPlatform((prev) => ({
        ...prev,
        customFields: (prev?.customFields || []).filter((f) => f.id !== deleteFieldTarget.id),
      }));
      toast.success(`${deleteFieldTarget.fieldLabel} deleted`);
      setDeleteFieldTarget(null);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete custom field'));
    } finally {
      setDeletingField(false);
    }
  };

  const handleCopyAll = () => {
    if (!platform) return;
    const lines = [`Platform: ${platform.platformName}`];
    if (platform.websiteUrl) lines.push(`URL: ${platform.websiteUrl}`);
    if (platform.category?.name) lines.push(`Category: ${platform.category.name}`);

    if (platform.buckets?.length) {
      lines.push('', '--- BUCKETS ---');
      for (const b of platform.buckets) {
        lines.push(`[${b.bucketName}]`);
        if (b.emailOrUsername) lines.push(`Email/Username: ${b.emailOrUsername}`);
        if (b.password) lines.push(`Password: ${b.password}`);
      }
    }

    if (platform.customFields?.length) {
      lines.push('', '--- CUSTOM FIELDS ---');
      for (const cf of platform.customFields) {
        lines.push(`${cf.fieldLabel}: ${cf.value || ''}`);
      }
    }

    copyToClipboard(lines.join('\n'), {
      id: `all-${platform.id}`,
      sensitive: true,
      label: `${platform.platformName} credentials`,
    });
  };

  if (loading) return <LoadingSpinner label="Loading platform details..." />;

  if (!platform) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <p className="text-red-500">Platform not found.</p>
      </div>
    );
  }

  const crumbInfo = buildBreadcrumbs(platform);
  const safeHref = platform.websiteUrl
    ? platform.websiteUrl.startsWith('http')
      ? platform.websiteUrl
      : `https://${platform.websiteUrl}`
    : null;

  return (
    <div className="space-y-8">
      <Breadcrumbs items={crumbInfo.items} backTo={crumbInfo.backTo} />

      {/* Platform Header Card */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
            {platform.websiteUrl ? <Globe className="h-7 w-7" /> : <KeyRound className="h-7 w-7" />}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {platform.platformName}
              </h1>
              {platform.category && (
                <span
                  className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                  style={{
                    backgroundColor: `${platform.category.color || '#4f46e5'}18`,
                    color: platform.category.color || '#4f46e5',
                  }}
                >
                  {platform.category.name}
                </span>
              )}
            </div>

            {safeHref ? (
              <a
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1.5 text-sm text-brand-600 hover:underline dark:text-brand-400"
              >
                {platform.websiteUrl}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : (
              <p className="mt-1 text-sm text-slate-400">No website URL set</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {copiedId === `all-${platform.id}` ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copiedId === `all-${platform.id}` ? 'Copied All!' : 'Copy All'}
          </button>

          <button
            type="button"
            onClick={() => setMoveOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <FolderInput className="h-3.5 w-3.5" /> Move
          </button>

          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Edit2 className="h-3.5 w-3.5" /> Edit
          </button>

          <button
            type="button"
            onClick={() => setDeletePlatformOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </button>
        </div>
      </div>

      {/* LEVEL 3: BUCKETS */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Credential Buckets ({platform.buckets?.length || 0})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Each bucket stores one independent Email/Username and Password pair.
            </p>
          </div>

          <button
            type="button"
            onClick={openNewBucketComposer}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700"
          >
            <Plus className="h-4 w-4" />
            Add Bucket
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {(platform.buckets || []).map((bucket) => (
            <BucketCard
              key={bucket.id}
              bucket={bucket}
              onSave={handleUpdateBucket}
              onDelete={(b) => setDeleteBucketTarget(b)}
            />
          ))}

          {addingBucket && (
            <form
              onSubmit={handleCreateBucket}
              className="rounded-2xl border-2 border-brand-300 bg-white p-5 shadow-sm dark:border-brand-700 dark:bg-slate-900"
            >
              <div className="mb-4 flex items-center justify-between">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                  New Credential Bucket
                </h4>
                <button
                  type="button"
                  onClick={() => setAddingBucket(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Bucket Name
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={newBucketName}
                    onChange={(e) => setNewBucketName(e.target.value)}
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
                    value={newBucketEmail}
                    onChange={(e) => setNewBucketEmail(e.target.value)}
                    placeholder="account@example.com"
                    className="w-full rounded-xl border-slate-300 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showNewBucketPwd ? 'text' : 'password'}
                      maxLength={2048}
                      value={newBucketPassword}
                      onChange={(e) => setNewBucketPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full rounded-xl border-slate-300 pr-10 font-mono text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewBucketPwd((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {showNewBucketPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setAddingBucket(false)}
                  className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingNewBucket}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" />
                  {savingNewBucket ? 'Saving...' : 'Create Bucket'}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* LEVEL 4: PLATFORM-LEVEL CUSTOM FIELDS (OUTSIDE BUCKETS) */}
      <div className="border-t border-slate-200 pt-8 dark:border-slate-800">
        <CustomFieldsSection
          customFields={platform.customFields || []}
          onAdd={handleAddCustomField}
          onUpdate={handleUpdateCustomField}
          onDelete={(field) => setDeleteFieldTarget(field)}
        />
      </div>

      {/* Modals */}
      <PlatformForm
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        initialData={platform}
        categories={categories}
        onSubmit={handleUpdatePlatform}
        saving={savingPlatform}
      />

      <MoveCategoryModal
        isOpen={moveOpen}
        onClose={() => setMoveOpen(false)}
        platform={platform}
        categories={categories}
        onMove={handleMovePlatform}
        saving={moving}
      />

      <ConfirmDialog
        isOpen={deletePlatformOpen}
        onClose={() => setDeletePlatformOpen(false)}
        onConfirm={handleDeletePlatform}
        loading={deletingPlatform}
        title="Delete Platform"
        message={`Move "${platform.platformName}" to trash?`}
        confirmLabel="Delete"
        variant="danger"
      />

      <ConfirmDialog
        isOpen={Boolean(deleteBucketTarget)}
        onClose={() => setDeleteBucketTarget(null)}
        onConfirm={handleDeleteBucket}
        loading={deletingBucket}
        title="Delete Bucket"
        message={`Delete "${deleteBucketTarget?.bucketName}" and its login credentials?`}
        confirmLabel="Delete Bucket"
        variant="danger"
      />

      <ConfirmDialog
        isOpen={Boolean(deleteFieldTarget)}
        onClose={() => setDeleteFieldTarget(null)}
        onConfirm={handleDeleteCustomField}
        loading={deletingField}
        title="Delete Custom Field"
        message={`Delete custom field "${deleteFieldTarget?.fieldLabel}"?`}
        confirmLabel="Delete Field"
        variant="danger"
      />
    </div>
  );
}
