import { categoryApi } from './category.api';
import { platformApi } from './platform.api';
import { adminApi } from './admin.api';

/**
 * Returns a unified vault CRUD client either for the logged-in user
 * or (when targetUserId is passed) for an Admin managing that user's vault.
 */
export function createVaultClient(targetUserId = null) {
  if (!targetUserId) {
    return {
      listCategories: () => categoryApi.list(),
      getCategory: (categoryId) => categoryApi.get(categoryId),
      createCategory: (data) => categoryApi.create(data),
      updateCategory: (categoryId, data) => categoryApi.update(categoryId, data),
      deleteCategory: (categoryId) => categoryApi.remove(categoryId),

      listPlatforms: (params) => platformApi.list(params),
      getPlatform: (platformId) => platformApi.get(platformId),
      createPlatform: (data) => platformApi.create(data),
      updatePlatform: (platformId, data) => platformApi.update(platformId, data),
      deletePlatform: (platformId) => platformApi.remove(platformId),

      addBucket: (platformId, data) => platformApi.addBucket(platformId, data),
      updateBucket: (platformId, bucketId, data) => platformApi.updateBucket(platformId, bucketId, data),
      deleteBucket: (platformId, bucketId) => platformApi.removeBucket(platformId, bucketId),

      addCustomField: (platformId, data) => platformApi.addCustomField(platformId, data),
      updateCustomField: (platformId, fieldId, data) => platformApi.updateCustomField(platformId, fieldId, data),
      deleteCustomField: (platformId, fieldId) => platformApi.removeCustomField(platformId, fieldId),
    };
  }

  return {
    listCategories: () => adminApi.listUserCategories(targetUserId),
    getCategory: (categoryId) => adminApi.getUserCategory(targetUserId, categoryId),
    createCategory: (data) => adminApi.createUserCategory(targetUserId, data),
    updateCategory: (categoryId, data) => adminApi.updateUserCategory(targetUserId, categoryId, data),
    deleteCategory: (categoryId) => adminApi.removeUserCategory(targetUserId, categoryId),

    listPlatforms: (params) => adminApi.listUserPlatforms(targetUserId, params),
    getPlatform: (platformId) => adminApi.getUserPlatform(targetUserId, platformId),
    createPlatform: (data) => adminApi.createUserPlatform(targetUserId, data),
    updatePlatform: (platformId, data) => adminApi.updateUserPlatform(targetUserId, platformId, data),
    deletePlatform: (platformId) => adminApi.removeUserPlatform(targetUserId, platformId),

    addBucket: (platformId, data) => adminApi.addUserBucket(targetUserId, platformId, data),
    updateBucket: (platformId, bucketId, data) => adminApi.updateUserBucket(targetUserId, platformId, bucketId, data),
    deleteBucket: (platformId, bucketId) => adminApi.removeUserBucket(targetUserId, platformId, bucketId),

    addCustomField: (platformId, data) => adminApi.addUserCustomField(targetUserId, platformId, data),
    updateCustomField: (platformId, fieldId, data) => adminApi.updateUserCustomField(targetUserId, platformId, fieldId, data),
    deleteCustomField: (platformId, fieldId) => adminApi.removeUserCustomField(targetUserId, platformId, fieldId),
  };
}
