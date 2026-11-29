import client from './client';

export const platformApi = {
  getStats: () =>
    client.get('/platforms/stats').then((r) => r.data.data),
  list: (params = {}) =>
    client.get('/platforms', { params }).then((r) => r.data.data),
  listTrash: (params = {}) =>
    client.get('/platforms/trash', { params }).then((r) => r.data.data),
  get: (id) =>
    client.get(`/platforms/${id}`).then((r) => r.data.data),
  create: (data) =>
    client.post('/platforms', data).then((r) => r.data.data),
  update: (id, data) =>
    client.put(`/platforms/${id}`, data).then((r) => r.data.data),
  remove: (id) =>
    client.delete(`/platforms/${id}`).then((r) => r.data),
  restore: (id) =>
    client.post(`/platforms/${id}/restore`).then((r) => r.data.data),

  addBucket: (platformId, data) =>
    client.post(`/platforms/${platformId}/buckets`, data).then((r) => r.data.data),
  updateBucket: (platformId, bucketId, data) =>
    client.put(`/platforms/${platformId}/buckets/${bucketId}`, data).then((r) => r.data.data),
  removeBucket: (platformId, bucketId) =>
    client.delete(`/platforms/${platformId}/buckets/${bucketId}`).then((r) => r.data),

  addCustomField: (platformId, data) =>
    client.post(`/platforms/${platformId}/custom-fields`, data).then((r) => r.data.data),
  updateCustomField: (platformId, fieldId, data) =>
    client.put(`/platforms/${platformId}/custom-fields/${fieldId}`, data).then((r) => r.data.data),
  removeCustomField: (platformId, fieldId) =>
    client.delete(`/platforms/${platformId}/custom-fields/${fieldId}`).then((r) => r.data),
};
