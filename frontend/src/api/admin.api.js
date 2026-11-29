import client from './client';

export const adminApi = {
  getStats: () =>
    client.get('/admin/stats').then((r) => r.data.data),
  listUsers: (params = {}) =>
    client.get('/admin/users', { params }).then((r) => r.data.data),
  getUser: (id) =>
    client.get(`/admin/users/${id}`).then((r) => r.data.data),
  createUser: (data) =>
    client.post('/admin/users', data).then((r) => r.data.data),
  updateUser: (id, data) =>
    client.put(`/admin/users/${id}`, data).then((r) => r.data.data),
  setStatus: (id, status) =>
    client.patch(`/admin/users/${id}/status`, { status }).then((r) => r.data),
  setUserStatus: (id, status) =>
    client.patch(`/admin/users/${id}/status`, { status }).then((r) => r.data),
  resetPassword: (id, newPassword) =>
    client.post(`/admin/users/${id}/reset-password`, { newPassword }).then((r) => r.data),
  resetUserPassword: (id, newPassword) =>
    client.post(`/admin/users/${id}/reset-password`, { newPassword }).then((r) => r.data),
  deleteUser: (id) =>
    client.delete(`/admin/users/${id}`).then((r) => r.data),
  getSettings: () =>
    client.get('/admin/settings').then((r) => r.data.data),
  updateSettings: (data) =>
    client.put('/admin/settings', data).then((r) => r.data.data),

  // User hierarchy inspection & credential CRUD
  listUserCategories: (userId) =>
    client.get(`/admin/users/${userId}/categories`).then((r) => r.data.data),
  getUserCategory: (userId, categoryId) =>
    client.get(`/admin/users/${userId}/categories/${categoryId}`).then((r) => r.data.data),
  createUserCategory: (userId, data) =>
    client.post(`/admin/users/${userId}/categories`, data).then((r) => r.data.data),
  updateUserCategory: (userId, categoryId, data) =>
    client.put(`/admin/users/${userId}/categories/${categoryId}`, data).then((r) => r.data.data),
  removeUserCategory: (userId, categoryId) =>
    client.delete(`/admin/users/${userId}/categories/${categoryId}`).then((r) => r.data),

  listUserPlatforms: (userId, params = {}) =>
    client.get(`/admin/users/${userId}/platforms`, { params }).then((r) => r.data.data),
  getUserPlatform: (userId, platformId) =>
    client.get(`/admin/users/${userId}/platforms/${platformId}`).then((r) => r.data.data),
  createUserPlatform: (userId, data) =>
    client.post(`/admin/users/${userId}/platforms`, data).then((r) => r.data.data),
  updateUserPlatform: (userId, platformId, data) =>
    client.put(`/admin/users/${userId}/platforms/${platformId}`, data).then((r) => r.data.data),
  removeUserPlatform: (userId, platformId) =>
    client.delete(`/admin/users/${userId}/platforms/${platformId}`).then((r) => r.data),

  addUserBucket: (userId, platformId, data) =>
    client.post(`/admin/users/${userId}/platforms/${platformId}/buckets`, data).then((r) => r.data.data),
  updateUserBucket: (userId, platformId, bucketId, data) =>
    client.put(`/admin/users/${userId}/platforms/${platformId}/buckets/${bucketId}`, data).then((r) => r.data.data),
  removeUserBucket: (userId, platformId, bucketId) =>
    client.delete(`/admin/users/${userId}/platforms/${platformId}/buckets/${bucketId}`).then((r) => r.data),

  addUserCustomField: (userId, platformId, data) =>
    client.post(`/admin/users/${userId}/platforms/${platformId}/custom-fields`, data).then((r) => r.data.data),
  updateUserCustomField: (userId, platformId, fieldId, data) =>
    client.put(`/admin/users/${userId}/platforms/${platformId}/custom-fields/${fieldId}`, data).then((r) => r.data.data),
  removeUserCustomField: (userId, platformId, fieldId) =>
    client.delete(`/admin/users/${userId}/platforms/${platformId}/custom-fields/${fieldId}`).then((r) => r.data),
};
