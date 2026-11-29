import { useCallback, useEffect, useState } from 'react';
import { LayoutGrid, List, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/admin.api';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../hooks/useAuth';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import UserCard from '../../components/admin/UserCard';
import UserTable from '../../components/admin/UserTable';
import UserFormModal from '../../components/admin/UserFormModal';

export default function AdminUsersPage() {
  const { user: currentAdmin } = useAuth();
  const [viewMode, setViewMode] = useState('grid');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [page, setPage] = useState(1);

  const [data, setData] = useState({ users: [], total: 0, page: 1, limit: 12, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [savingUser, setSavingUser] = useState(false);

  const [confirmAction, setConfirmAction] = useState(null); // { type: 'status' | 'delete', user }
  const [processingConfirm, setProcessingConfirm] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.listUsers({
        q: search,
        status: statusFilter,
        role: roleFilter,
        sortBy,
        page,
        limit: 12,
      });
      setData(res);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to fetch users'));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, roleFilter, sortBy, page]);

  useEffect(() => {
    const t = setTimeout(fetchUsers, 200);
    return () => clearTimeout(t);
  }, [fetchUsers]);

  const handleSaveUser = async (payload) => {
    setSavingUser(true);
    try {
      if (editingUser) {
        await adminApi.updateUser(editingUser.id, payload);
        toast.success('User updated successfully');
      } else {
        await adminApi.createUser(payload);
        toast.success('User created successfully');
      }
      setModalOpen(false);
      setEditingUser(null);
      fetchUsers();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save user'));
    } finally {
      setSavingUser(false);
    }
  };

  const handleConfirm = async () => {
    if (!confirmAction) return;
    setProcessingConfirm(true);
    try {
      const { type, user } = confirmAction;
      if (type === 'status') {
        const nextStatus = user.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
        await adminApi.setUserStatus(user.id, nextStatus);
        toast.success(
          `User "${user.name}" ${nextStatus === 'ACTIVE' ? 'enabled' : 'disabled'}`
        );
      } else if (type === 'delete') {
        await adminApi.deleteUser(user.id);
        toast.success(`User "${user.name}" safely deleted`);
      }
      setConfirmAction(null);
      fetchUsers();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Action failed'));
    } finally {
      setProcessingConfirm(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Users
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Search, filter, create, enable/disable, and manage user accounts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingUser(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
        >
          <UserPlus className="h-4 w-4" /> Create User
        </button>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between dark:border-slate-800 dark:bg-slate-900">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search by name or email..."
          className="w-full lg:max-w-sm"
        />

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border-slate-300 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="DISABLED">Disabled</option>
          </select>

          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border-slate-300 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="">All Roles</option>
            <option value="USER">USER</option>
            <option value="ADMIN">ADMIN</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border-slate-300 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="recent">Newest First</option>
            <option value="name">Name (A–Z)</option>
            <option value="categories">Most Categories</option>
            <option value="platforms">Most Platforms</option>
          </select>

          <div className="flex rounded-xl border border-slate-200 p-1 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`rounded-lg p-1.5 ${
                viewMode === 'grid'
                  ? 'bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-300'
                  : 'text-slate-400'
              }`}
              title="Card view"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`rounded-lg p-1.5 ${
                viewMode === 'table'
                  ? 'bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-300'
                  : 'text-slate-400'
              }`}
              title="Table view"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading users..." />
      ) : data.users.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-sm text-slate-500">No users match the selected filters.</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {data.users.map((u) => (
            <UserCard
              key={u.id}
              user={u}
              currentAdminId={currentAdmin?.id}
              onEdit={(usr) => {
                setEditingUser(usr);
                setModalOpen(true);
              }}
              onToggleStatus={(usr) => setConfirmAction({ type: 'status', user: usr })}
              onDelete={(usr) => setConfirmAction({ type: 'delete', user: usr })}
            />
          ))}
        </div>
      ) : (
        <UserTable
          users={data.users}
          currentAdminId={currentAdmin?.id}
          onEdit={(usr) => {
            setEditingUser(usr);
            setModalOpen(true);
          }}
          onToggleStatus={(usr) => setConfirmAction({ type: 'status', user: usr })}
          onDelete={(usr) => setConfirmAction({ type: 'delete', user: usr })}
        />
      )}

      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        limit={data.limit}
        onPageChange={setPage}
      />

      <UserFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingUser(null);
        }}
        onSubmit={handleSaveUser}
        editingUser={editingUser}
        loading={savingUser}
      />

      <ConfirmDialog
        isOpen={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirm}
        variant={confirmAction?.type === 'delete' ? 'danger' : 'warning'}
        title={
          confirmAction?.type === 'delete'
            ? 'Safely Delete User'
            : confirmAction?.user?.status === 'ACTIVE'
            ? 'Disable User Account'
            : 'Enable User Account'
        }
        message={
          confirmAction?.type === 'delete'
            ? `Are you sure you want to soft-delete "${confirmAction?.user?.name}" (${confirmAction?.user?.email})? Their account and platforms will be marked deleted and sessions revoked.`
            : confirmAction?.user?.status === 'ACTIVE'
            ? `Disable "${confirmAction?.user?.name}"? They will be immediately locked out and all active sessions revoked.`
            : `Re-enable "${confirmAction?.user?.name}" so they can log in again?`
        }
        confirmText={
          confirmAction?.type === 'delete'
            ? 'Safe Delete'
            : confirmAction?.user?.status === 'ACTIVE'
            ? 'Disable User'
            : 'Enable User'
        }
        loading={processingConfirm}
      />
    </div>
  );
}
