import { defineStore } from 'pinia';
import { ref } from 'vue';
import { contactsService } from '@/services/contacts.service';

export const useContactsStore = defineStore('contacts', () => {
  const contacts = ref([]);
  const isLoading = ref(false);

  async function fetchContacts(showLoading = true) {
    if (showLoading) isLoading.value = true;
    try {
      const response = await contactsService.getAll();
      if (response.data?.success) {
        contacts.value = response.data.data || [];
      }
      return response.data;
    } finally {
      if (showLoading) isLoading.value = false;
    }
  }

  async function addContact(payload) {
    const response = await contactsService.add(payload);
    if (response.data?.success) {
      await fetchContacts(false);
    }
    return response.data;
  }

  async function updateContact(id, payload) {
    const response = await contactsService.update(id, payload);
    if (response.data?.success) {
      await fetchContacts(false);
    }
    return response.data;
  }

  async function deleteContact(id) {
    const response = await contactsService.remove(id);
    if (response.data?.success) {
      await fetchContacts(false);
    }
    return response.data;
  }

  async function deleteMultipleContacts(ids) {
    const response = await contactsService.removeMultiple(ids);
    if (response.data?.success) {
      await fetchContacts(false);
    }
    return response.data;
  }

  async function uploadContactsFile(file) {
    const response = await contactsService.uploadFile(file);
    if (response.data?.success) {
      await fetchContacts(false);
    }
    return response.data;
  }

  return {
    contacts,
    isLoading,
    fetchContacts,
    addContact,
    updateContact,
    deleteContact,
    deleteMultipleContacts,
    uploadContactsFile
  };
});
