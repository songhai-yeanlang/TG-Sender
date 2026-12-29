import apiClient from '@/api/client';

export const contactsService = {
  getAll() {
    return apiClient.get('/contacts/getAll');
  },

  add(payload) {
    return apiClient.post('/contacts/add', payload);
  },

  update(id, payload) {
    return apiClient.put(`/contacts/update/${id}`, payload);
  },

  updateStatus(chatId, status) {
    return apiClient.put(`/contacts/updateStatus/${chatId}`, { status });
  },

  remove(id) {
    return apiClient.delete(`/contacts/delete/${id}`);
  },

  removeMultiple(ids) {
    return apiClient.post('/contacts/delete-multiple', { ids });
  },

  uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/contacts/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
};
