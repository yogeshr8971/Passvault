import client from './client';

export const authApi = {
  register: (name, email, password) =>
    client.post('/auth/register', { name, email, password }).then(r => r.data.data),
  verifyEmail: (email, code) =>
    client.post('/auth/verify-email', { email, code }).then(r => r.data.data),
  resendVerification: (email) =>
    client.post('/auth/resend-verification', { email }).then(r => r.data.data),
  login: (email, password) =>
    client.post('/auth/login', { email, password }).then(r => r.data.data),
  logout: () =>
    client.post('/auth/logout').then(r => r.data),
  refresh: () =>
    client.post('/auth/refresh').then(r => r.data.data),
  getProfile: () =>
    client.get('/auth/me').then(r => r.data.data),
  getPublicConfig: () =>
    client.get('/auth/config').then(r => r.data.data),
  changePassword: (currentPassword, newPassword) =>
    client.post('/auth/change-password', { currentPassword, newPassword }).then(r => r.data),
  forgotPassword: (email) =>
    client.post('/auth/forgot-password', { email }).then(r => r.data),
  resetPassword: (token, newPassword) =>
    client.post('/auth/reset-password', { token, newPassword }).then(r => r.data),
};
