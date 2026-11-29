import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { createVaultClient } from '../api/vaultAdapter';
import PlatformDetailView from '../components/vault/PlatformDetailView';

export default function PlatformDetailPage() {
  const { id } = useParams();
  const vaultClient = useMemo(() => createVaultClient(null), []);

  return (
    <PlatformDetailView
      vaultClient={vaultClient}
      platformId={id}
      buildBreadcrumbs={(platform) => {
        if (platform?.category) {
          return {
            items: [
              { label: 'Dashboard', to: '/dashboard' },
              { label: 'Categories', to: '/categories' },
              { label: platform.category.name, to: `/categories/${platform.category.id}` },
              { label: platform.platformName },
            ],
            backTo: `/categories/${platform.category.id}`,
          };
        }
        return {
          items: [
            { label: 'Dashboard', to: '/dashboard' },
            { label: 'All Platforms', to: '/platforms' },
            { label: platform?.platformName || 'Platform' },
          ],
          backTo: '/platforms',
        };
      }}
      onDeletedRedirect={(platform) =>
        platform?.categoryId ? `/categories/${platform.categoryId}` : '/platforms'
      }
    />
  );
}
