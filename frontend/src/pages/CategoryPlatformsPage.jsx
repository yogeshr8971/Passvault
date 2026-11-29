import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { createVaultClient } from '../api/vaultAdapter';
import CategoryPlatformsView from '../components/vault/CategoryPlatformsView';

export default function CategoryPlatformsPage() {
  const { categoryId } = useParams();
  const vaultClient = useMemo(() => createVaultClient(null), []);

  return (
    <CategoryPlatformsView
      vaultClient={vaultClient}
      categoryId={categoryId}
      basePath=""
      buildBreadcrumbs={(category) => ({
        items: [
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Categories', to: '/categories' },
          { label: category?.name || 'Platforms' },
        ],
        backTo: '/categories',
      })}
    />
  );
}
