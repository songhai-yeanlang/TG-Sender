import apiClient from '@/api/client';

export const broadcastService = {
  getStatus() {
    return apiClient.get('/broadcast/status');
  },

  start({ message, contactIds, imageFile }) {
    const formData = new FormData();
    formData.append('message', message);
    formData.append('contactIds', JSON.stringify(contactIds));
    if (imageFile) formData.append('image', imageFile);

    return apiClient.post('/broadcast/start', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },

  schedule({ message, contactIds, scheduledAt, imageFile }) {
    const formData = new FormData();
    formData.append('message', message);
    formData.append('contactIds', JSON.stringify(contactIds));
    formData.append('scheduledAt', scheduledAt);
    if (imageFile) formData.append('image', imageFile);

    return apiClient.post('/broadcast/schedule', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },

  getScheduled() {
    return apiClient.get('/broadcast/scheduled');
  },

  deleteScheduled(id) {
    return apiClient.delete(`/broadcast/scheduled/${id}`);
  }
};
