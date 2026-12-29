<template>
  <div>
    <!-- Search Bar & Action Buttons -->
    <div class="d-flex flex-column flex-sm-row align-items-sm-start justify-content-between gap-3 mb-4">
      <ContactSearchBar
        v-model:search-query="searchQuery"
        v-model:status-filter="statusFilter"
        :counts="statusCounts"
      />

      <div class="d-flex align-items-center gap-2 flex-wrap mt-2 mt-sm-0 align-self-sm-start">
        <button
          type="button"
          class="btn btn-outline-primary upload-btn d-inline-flex align-items-center fw-semibold px-3 py-2 flex-grow-1 justify-content-center flex-sm-grow-0"
          @click="isUploadModalOpen = true"
        >
          <svg class="me-2" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
            <path d="M12 12v9" />
            <path d="m16 16-4-4-4 4" />
          </svg>
          Upload File
        </button>

        <button
          type="button"
          class="btn btn-primary add-btn d-inline-flex align-items-center fw-semibold px-3 py-2 flex-grow-1 justify-content-center flex-sm-grow-0"
          @click="openAddModal"
        >
          <svg class="me-2" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Contact
        </button>
      </div>
    </div>

    <!-- Contacts Table -->
    <ContactTable
      v-model:selected-ids="selectedContacts"
      v-model:current-page="currentPage"
      :contacts="paginatedContacts"
      :total-filtered="filteredContacts.length"
      :total-all="contactsStore.contacts.length"
      :total-pages="totalPages"
      :page-size="pageSize"
      :is-loading="contactsStore.isLoading"
      :has-active-filters="Boolean(searchQuery.trim() || statusFilter !== 'all')"
      @edit="openEditModal"
      @delete="openDeleteModal"
      @delete-multiple="isDeleteMultipleModalOpen = true"
      @reset-filters="resetFilters"
    />

    <!-- Add / Edit Contact Modal -->
    <ContactFormModal
      :open="isFormModalOpen"
      :mode="formModalMode"
      :contact="editingContact"
      :is-submitting="isSubmitting"
      @close="isFormModalOpen = false"
      @submit="handleFormSubmit"
    />

    <!-- Upload Contacts Modal -->
    <ContactUploadModal
      :open="isUploadModalOpen"
      :is-submitting="isSubmitting"
      @close="isUploadModalOpen = false"
      @upload="handleFileUpload"
    />

    <!-- Single Delete Modal -->
    <ContactDeleteModal
      :open="isDeleteModalOpen"
      title="Delete Contact"
      confirm-label="Delete"
      :is-submitting="isSubmitting"
      @close="isDeleteModalOpen = false"
      @confirm="confirmDeleteContact"
    >
      Are you sure you want to delete <strong class="text-dark">{{ contactToDelete?.chat_id }}</strong>? This action cannot be undone.
    </ContactDeleteModal>

    <!-- Multiple Delete Modal -->
    <ContactDeleteModal
      :open="isDeleteMultipleModalOpen"
      title="Delete Selected Contacts"
      confirm-label="Delete All"
      :is-submitting="isSubmitting"
      @close="isDeleteMultipleModalOpen = false"
      @confirm="confirmDeleteMultiple"
    >
      Are you sure you want to delete <strong class="text-dark">{{ selectedContacts.length }}</strong> selected contacts? This action cannot be undone.
    </ContactDeleteModal>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useContactsStore } from '@/stores/contacts.store';
import { useToast } from '@/composables/useToast';
import ContactSearchBar from '@/components/contacts/ContactSearchBar.vue';
import ContactTable from '@/components/contacts/ContactTable.vue';
import ContactFormModal from '@/components/contacts/ContactFormModal.vue';
import ContactUploadModal from '@/components/contacts/ContactUploadModal.vue';
import ContactDeleteModal from '@/components/contacts/ContactDeleteModal.vue';

const contactsStore = useContactsStore();
const { showToast } = useToast();

const searchQuery = ref('');
const statusFilter = ref('all');
const currentPage = ref(1);
const pageSize = 10;
const selectedContacts = ref([]);

const isSubmitting = ref(false);
const isFormModalOpen = ref(false);
const formModalMode = ref('add');
const editingContact = ref(null);
const isUploadModalOpen = ref(false);
const isDeleteModalOpen = ref(false);
const isDeleteMultipleModalOpen = ref(false);
const contactToDelete = ref(null);

watch([searchQuery, statusFilter], () => {
  currentPage.value = 1;
});

const statusCounts = computed(() => {
  const list = contactsStore.contacts;
  return {
    all: list.length,
    pending: list.filter((c) => c.status === 'pending').length,
    sent: list.filter((c) => c.status === 'sent').length,
    failed: list.filter((c) => c.status === 'failed').length
  };
});

const filteredContacts = computed(() => {
  return contactsStore.contacts.filter((contact) => {
    if (statusFilter.value !== 'all' && contact.status !== statusFilter.value) return false;
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.trim().toLowerCase();
      const matchChatId = contact.chat_id ? contact.chat_id.toLowerCase().includes(q) : false;
      const matchName = contact.name && contact.name !== 'none' ? contact.name.toLowerCase().includes(q) : false;
      return matchChatId || matchName;
    }
    return true;
  });
});

const totalPages = computed(() => Math.ceil(filteredContacts.value.length / pageSize) || 1);

watch(totalPages, (maxPage) => {
  if (currentPage.value > maxPage) {
    currentPage.value = maxPage;
  }
});

const paginatedContacts = computed(() => {
  const start = (currentPage.value - 1) * pageSize;
  return filteredContacts.value.slice(start, start + pageSize);
});

function resetFilters() {
  searchQuery.value = '';
  statusFilter.value = 'all';
  currentPage.value = 1;
}

function openAddModal() {
  formModalMode.value = 'add';
  editingContact.value = null;
  isFormModalOpen.value = true;
}

function openEditModal(contact) {
  formModalMode.value = 'edit';
  editingContact.value = contact;
  isFormModalOpen.value = true;
}

function openDeleteModal(contact) {
  contactToDelete.value = contact;
  isDeleteModalOpen.value = true;
}

async function handleFormSubmit(formData) {
  isSubmitting.value = true;
  try {
    if (formModalMode.value === 'edit') {
      const res = await contactsStore.updateContact(formData.id, {
        id: formData.id,
        chatId: formData.chatId.trim(),
        name: formData.name.trim(),
        status: formData.status,
        errorMessage: formData.errorMessage.trim() || null
      });
      if (res?.success) {
        showToast('Contact updated successfully!', 'success');
        isFormModalOpen.value = false;
      } else {
        showToast(res?.message || 'Failed to update contact', 'danger');
      }
    } else {
      const res = await contactsStore.addContact({
        chatId: formData.chatId.trim(),
        name: formData.name.trim() || 'none'
      });
      if (res?.success) {
        showToast('Contact added successfully!', 'success');
        isFormModalOpen.value = false;
      } else {
        showToast(res?.message || 'Failed to add contact', 'danger');
      }
    }
  } catch (error) {
    showToast(error.response?.data?.message || 'Operation failed', 'danger');
  } finally {
    isSubmitting.value = false;
  }
}

async function handleFileUpload(file) {
  isSubmitting.value = true;
  try {
    const res = await contactsStore.uploadContactsFile(file);
    if (res?.success) {
      showToast(res.message || 'Contacts file uploaded successfully!', 'success');
      isUploadModalOpen.value = false;
    } else {
      showToast(res?.message || 'Failed to upload file', 'danger');
    }
  } catch (error) {
    showToast(error.response?.data?.message || 'Error uploading file', 'danger');
  } finally {
    isSubmitting.value = false;
  }
}

async function confirmDeleteContact() {
  if (!contactToDelete.value) return;

  isSubmitting.value = true;
  try {
    const res = await contactsStore.deleteContact(contactToDelete.value.id);
    if (res?.success) {
      showToast('Contact deleted successfully!', 'success');
      selectedContacts.value = selectedContacts.value.filter((id) => id !== contactToDelete.value.id);
      isDeleteModalOpen.value = false;
      contactToDelete.value = null;
    } else {
      showToast(res?.message || 'Failed to delete contact', 'danger');
    }
  } catch (error) {
    showToast(error.response?.data?.message || 'Error deleting contact', 'danger');
  } finally {
    isSubmitting.value = false;
  }
}

async function confirmDeleteMultiple() {
  if (selectedContacts.value.length === 0) return;

  isSubmitting.value = true;
  try {
    const res = await contactsStore.deleteMultipleContacts(selectedContacts.value);
    if (res?.success) {
      showToast(res.message || 'Contacts deleted successfully!', 'success');
      isDeleteMultipleModalOpen.value = false;
      selectedContacts.value = [];
    } else {
      showToast(res?.message || 'Failed to delete contacts', 'danger');
    }
  } catch (error) {
    showToast(error.response?.data?.message || 'Error deleting contacts', 'danger');
  } finally {
    isSubmitting.value = false;
  }
}

onMounted(async () => {
  try {
    await contactsStore.fetchContacts(true);
  } catch (error) {
    showToast(error.response?.data?.message || 'Failed to load contacts', 'danger');
  }
});
</script>

<style scoped>
.upload-btn {
  border-color: #24a1de;
  color: #24a1de;
  border-radius: 9px;
  background-color: transparent;
  transition: all 0.2s ease;
}

.upload-btn:hover {
  background-color: rgba(36, 161, 222, 0.08);
  border-color: #24a1de;
  color: #24a1de;
}

.add-btn {
  border-radius: 9px;
  background-color: #24a1de;
  border-color: #24a1de;
  box-shadow: 0 2px 6px rgba(36, 161, 222, 0.25);
  transition: all 0.2s ease;
}

.add-btn:hover {
  background-color: #1a8cc4;
  border-color: #1a8cc4;
  transform: translateY(-1px);
}
</style>
