import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Edit, KeyRound, Power, Shield, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/admin.api';
import { extractErrorMessage } from '../../api/client';
import { createVaultClient } from '../../api/vaultAdapter';
import { formatDateTime } from '../../utils/formatters';
import { useAuth } from '../../hooks/useAuth';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import UserFormModal from '../../components/admin/UserFormModal';
import CategoriesView from '../../components/vault/CategoriesView';
import CategoryPlatformsView from '../../components/vault/CategoryPlatformsView';
import PlatformDetailView from '../../components/vault/PlatformDetailView';

export default function AdminUserDetailPage() {
  const { id, categoryId, platformId } = useParams();
  const navigate = useNavigate();
  const { user: currentAdmin } = useAuth();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [editOpen, setEditOpen] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  const [resetPwdOpen, setResetPwdOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [resettingPwd, setResettingPwd] = useState(false);

  const [confirmAction, setConfirmAction] = useState(null);
  const [processingConfirm, setProcessingConfirm] = useState(false);

  // Admin-scoped vault client for this user
  const vaultClient = useMemo(() => createVaultClient(id), [id]);

  const loadUser = useCallback(async () => {
    setLoading(true);
    try {
      const userData = await adminApi.getUser(id);
      setUser(userData);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load user details'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const handleEditSave = async (payload) => {
    setSavingEdit(true);
    try {
      await adminApi.updateUser(id, payload);
      toast.success('User updated');
      setEditOpen(false);
      loadUser();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update user'));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResettingPwd(true);
    try {
      await adminApi.resetUserPassword(id, newPassword);
      toast.success('User password reset and sessions revoked.');
      setResetPwdOpen(false);
      setNewPassword('');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to reset password'));
    } finally {
      setResettingPwd(false);
    }
  };

  const handleConfirm = async () => {
    setProcessingConfirm(true);
    try {
      if (confirmAction === 'status') {
        const nextStatus = user.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
        await adminApi.setUserStatus(id, nextStatus);
        toast.success(`User ${nextStatus === 'ACTIVE' ? 'enabled' : 'disabled'}`);
        setConfirmAction(null);
        loadUser();
      } else if (confirmAction === 'delete') {
        await adminApi.deleteUser(id);
        toast.success('User safely deleted');
        navigate('/admin/users');
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Action failed'));
    } finally {
      setProcessingConfirm(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading user details..." />;
  if (!user) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500">User not found.</p>
        <Link to="/admin/users" className="mt-4 inline-block text-brand-600 underline">
          Back to Users
        </Link>
      </div>
    );
  }

  const isSelf = String(user.id) === String(currentAdmin?.id);
  const isActive = user.status === 'ACTIVE';
  const basePath = `/admin/users/${id}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/admin/users"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Users
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{user.name}</h1>
          <p className="text-sm text-slate-500">{user.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Edit className="h-4 w-4" /> Edit
          </button>
          <button
            type="button"
            onClick={() => setResetPwdOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <KeyRound className="h-4 w-4" /> Reset Password
          </button>
          {!isSelf && (
            <>
              <button
                type="button"
                onClick={() => setConfirmAction('status')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium text-white ${
                  isActive ? 'bg-amber-600 hover:bg-amber-700' : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                <Power className="h-4 w-4" /> {isActive ? 'Disable' : 'Enable'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction('delete')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                <Trash2 className="h-4 w-4" /> Delete
              </button>
            </>
          )}
        </div>
      </div>

      {/* User Overview */}
      <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-5 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <p className="text-xs font-medium text-slate-400">Role</p>
          <p className="mt-1 inline-flex items-center gap-1 font-semibold text-slate-900 dark:text-white">
            <Shield className="h-4 w-4 text-purple-500" /> {user.role}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-400">Status</p>
          <span
            className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isActive
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
            }`}
          >
            {user.status}
          </span>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-400">Categories</p>
          <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
            {user.categoryCount ?? user.category_count ?? 0}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-400">Platforms</p>
          <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
            {user.platformCount ?? user.platform_count ?? 0}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-400">Last Login</p>
          <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
            {formatDateTime(user.lastLogin)}
          </p>
        </div>
      </div>

      {/* Vault Hierarchy Section */}
      <div className="rounded-2xl border border-purple-200 bg-purple-50/40 p-4 sm:p-6 dark:border-purple-900/40 dark:bg-purple-950/10">
        {platformId ? (
          <PlatformDetailView
            vaultClient={vaultClient}
            platformId={platformId}
            buildBreadcrumbs={(platform) => {
              const items = [
                { label: 'Users', to: '/admin/users' },
                { label: user.name, to: basePath },
              ];
              if (platform?.category) {
                items.push({
                  label: platform.category.name,
                  to: `${basePath}/categories/${platform.category.id}`,
                });
              }
              items.push({ label: platform?.platformName || 'Platform' });
              return {
                items,
                backTo: platform?.category
                  ? `${basePath}/categories/${platform.category.id}`
                  : basePath,
              };
            }}
            onDeletedRedirect={(platform) =>
              platform?.categoryId ? `${basePath}/categories/${platform.categoryId}` : basePath
            }
          />
        ) : categoryId ? (
          <CategoryPlatformsView
            vaultClient={vaultClient}
            categoryId={categoryId}
            basePath={basePath}
            buildBreadcrumbs={(category) => ({
              items: [
                { label: 'Users', to: '/admin/users' },
                { label: user.name, to: basePath },
                { label: category?.name || 'Platforms' },
              ],
              backTo: basePath,
            })}
          />
        ) : (
          <CategoriesView
            vaultClient={vaultClient}
            basePath={basePath}
            breadcrumbs={[
              { label: 'Users', to: '/admin/users' },
              { label: user.name },
            ]}
            title={`${user.name}'s Categories`}
            subtitle="Open any category to inspect platforms, credential buckets, and custom fields."
          />
        )}
      </div>

      {/* Modals */}
      <UserFormModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        onSubmit={handleEditSave}
        editingUser={user}
        loading={savingEdit}
      />

      <Modal
        isOpen={resetPwdOpen}
        onClose={() => setResetPwdOpen(false)}
        title={`Reset Password — ${user.name}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleResetPassword} className="space-y-4">
          <p className="text-xs text-slate-500">
            Sets a new login password for this user and immediately revokes all active sessions.
          </p>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              New Password *
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min 8 chars, upper, lower, digit, symbol"
              className="w-full rounded-xl border-slate-300 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setResetPwdOpen(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm dark:border-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={resettingPwd}
              className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              {resettingPwd ? 'Resetting...' : 'Reset Password'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirm}
        variant={confirmAction === 'delete' ? 'danger' : 'warning'}
        title={confirmAction === 'delete' ? 'Delete User' : isActive ? 'Disable User' : 'Enable User'}
        message={
          confirmAction === 'delete'
            ? `Soft-delete "${user.name}" and revoke all sessions?`
            : `${isActive ? 'Disable' : 'Enable'} "${user.name}" account?`
        }
        confirmText="Confirm"
        loading={processingConfirm}
      />
    </div>
  );
}
