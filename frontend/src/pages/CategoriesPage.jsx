import { useMemo } from 'react';
import { createVaultClient } from '../api/vaultAdapter';
import CategoriesView from '../components/vault/CategoriesView';

export default function CategoriesPage() {
  const vaultClient = useMemo(() => createVaultClient(null), []);

  return (
    <CategoriesView
      vaultClient={vaultClient}
      basePath=""
      breadcrumbs={[
        { label: 'Dashboard', to: '/dashboard' },
        { label: 'Categories' },
      ]}
      backTo="/dashboard"
      title="Categories"
      subtitle="Select a category card to view its platforms, buckets, and custom fields."
    />
  );
}
