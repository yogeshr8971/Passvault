import { useEffect, useState } from 'react';
import { FolderOpen, KeyRound, ShieldCheck, UserCheck, UserX, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/admin.api';
import { extractErrorMessage } from '../../api/client';
import DashboardCard from '../../components/common/DashboardCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await adminApi.getStats();
        setStats(data);
      } catch (err) {
        toast.error(extractErrorMessage(err, 'Failed to load admin overview'));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <LoadingSpinner label="Loading admin dashboard..." />;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Administrator Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            System overview, user management, and vault access.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/admin/users"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <Users className="h-4 w-4" /> View Users
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard
          title="Total Users"
          value={stats?.totalUsers ?? 0}
          subtitle="Registered active & disabled"
          icon={Users}
          color="indigo"
        />
        <DashboardCard
          title="Active Users"
          value={stats?.activeUsers ?? 0}
          subtitle="Enabled accounts"
          icon={UserCheck}
          color="emerald"
        />
        <DashboardCard
          title="Disabled Users"
          value={stats?.disabledUsers ?? 0}
          subtitle="Suspended accounts"
          icon={UserX}
          color="rose"
        />
        <DashboardCard
          title="Total Platforms"
          value={stats?.totalPlatforms ?? 0}
          subtitle="Encrypted records system-wide"
          icon={KeyRound}
          color="sky"
        />
      </div>

      {/* Second stat row */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <DashboardCard
          title="Total Categories"
          value={stats?.totalCategories ?? 0}
          subtitle="Across all user vaults"
          icon={FolderOpen}
          color="amber"
        />
        <DashboardCard
          title="Total Buckets"
          value={stats?.totalBuckets ?? 0}
          subtitle="Credential pairs stored"
          icon={KeyRound}
          color="violet"
        />
      </div>

      {/* Admin capability notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-purple-200 bg-purple-50/70 p-4 text-sm text-purple-900 dark:border-purple-900/50 dark:bg-purple-950/30 dark:text-purple-200">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-purple-600 dark:text-purple-400" />
        <div>
          <p className="font-semibold">Admin Vault Access</p>
          <p className="mt-0.5 text-xs opacity-90">
            Administrators can open any user's card from the Users menu to browse their categories,
            platforms, buckets, and custom fields. Use responsibly.
          </p>
        </div>
      </div>
    </div>
  );
}
