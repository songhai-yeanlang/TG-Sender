import apiClient from '@/api/client';

export const authService = {
  login(payload) {
    return apiClient.post('/auth/login', payload);
  },

  forgotPassword(payload) {
    return apiClient.post('/auth/forgot-password', payload);
  },

  verifyOtp(payload) {
    return apiClient.post('/auth/verify-otp', payload);
  },

  resetPassword(payload, resetToken) {
    return apiClient.post('/auth/reset-password', payload, {
      headers: {
        Authorization: `Bearer ${resetToken}`
      }
    });
  },

  changePassword(payload) {
    return apiClient.post('/auth/change-password', payload);
  },

  updateProfile(payload) {
    return apiClient.put('/auth/update-profile', payload);
  },

  uploadAvatar(file) {
    const formData = new FormData();
    formData.append('avatar', file);
    return apiClient.put('/auth/upload-avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },

  logout() {
    return apiClient.post('/auth/logout');
  }
};
