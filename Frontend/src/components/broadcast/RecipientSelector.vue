<template>
  <div class="card border-0 shadow-sm target-card d-flex flex-column flex-grow-1 h-100">
    <div class="card-header bg-white border-bottom p-4 pb-3 flex-shrink-0">
      <div class="d-flex align-items-center justify-content-between mb-2">
        <h5 class="fw-bold text-dark mb-0 fs-6">Select Recipients</h5>
        <span class="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill px-2 py-1 small fw-semibold">
          {{ selectedIds.length }} / {{ filteredContacts.length }} Selected
        </span>
      </div>

      <div class="search-input-box mb-3">
        <input
          v-model="searchQuery"
          type="text"
          class="form-control form-control-sm search-input"
          placeholder="Search by name or chat ID..."
        />
      </div>

      <div class="d-flex align-items-center gap-1 flex-wrap">
        <button
          type="button"
          class="btn btn-filter btn-sm rounded-pill px-3 py-1"
          :class="{ active: statusFilter === 'all' }"
          @click="statusFilter = 'all'"
        >
          All ({{ contacts.length }})
        </button>
        <button
          type="button"
          class="btn btn-filter btn-sm rounded-pill px-3 py-1"
          :class="{ active: statusFilter === 'pending' }"
          @click="statusFilter = 'pending'"
        >
          Pending ({{ countByStatus('pending') }})
        </button>
        <button
          type="button"
          class="btn btn-filter btn-sm rounded-pill px-3 py-1"
          :class="{ active: statusFilter === 'failed' }"
          @click="statusFilter = 'failed'"
        >
          Failed ({{ countByStatus('failed') }})
        </button>
        <button
          type="button"
          class="btn btn-filter btn-sm rounded-pill px-3 py-1"
          :class="{ active: statusFilter === 'sent' }"
          @click="statusFilter = 'sent'"
        >
          Sent ({{ countByStatus('sent') }})
        </button>
      </div>
    </div>

    <div class="px-4 py-2 bg-light border-bottom d-flex align-items-center justify-content-between small flex-shrink-0">
      <div class="form-check d-flex align-items-center mb-0">
        <input
          id="selectAllContacts"
          type="checkbox"
          class="form-check-input mt-0 me-2"
          :checked="isAllSelected && filteredContacts.length > 0"
          :indeterminate="isIndeterminate"
          @change="toggleSelectAll"
        />
        <label for="selectAllContacts" class="form-check-label user-select-none text-secondary fw-semibold">
          Select All Filtered
        </label>
      </div>

      <button
        v-if="selectedIds.length > 0"
        type="button"
        class="btn btn-link p-0 small text-decoration-none text-secondary"
        @click="$emit('update:selectedIds', [])"
      >
        Clear selection
      </button>
    </div>

    <div class="card-body p-0 contact-list-body flex-grow-1">
      <div v-if="isLoading" class="text-center py-5">
        <div class="spinner-border text-primary spinner-border-sm me-2"></div>
        <span class="text-secondary small">Loading contacts...</span>
      </div>

      <div v-else-if="filteredContacts.length === 0" class="text-center py-5 px-3">
        <p class="text-secondary small mb-2 fw-semibold">No contacts found</p>
        <router-link to="/contacts" class="btn btn-sm btn-outline-primary rounded-pill px-3">
          Go to Contacts
        </router-link>
      </div>

      <ul v-else class="list-group list-group-flush mb-0">
        <li
          v-for="contact in filteredContacts"
          :key="contact.id"
          class="list-group-item list-group-item-action d-flex align-items-center justify-content-between px-4 py-3 contact-row"
          @click="toggleSelection(contact.id)"
        >
          <div class="d-flex align-items-center me-2">
            <input
              type="checkbox"
              class="form-check-input mt-0 me-3 flex-shrink-0"
              :value="contact.id"
              :checked="selectedIds.includes(contact.id)"
              @click.stop
              @change="toggleSelection(contact.id)"
            />
            <div>
              <div class="fw-semibold text-dark text-truncate contact-chatid">{{ contact.chat_id }}</div>
              <div class="text-secondary small contact-name">
                {{ (contact.name && contact.name !== 'none') ? contact.name : 'No name' }}
              </div>
            </div>
          </div>
          <span class="badge status-pill text-capitalize" :class="`status-${contact.status}`">
            {{ contact.status }}
          </span>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  contacts: { type: Array, default: () => [] },
  selectedIds: { type: Array, default: () => [] },
  isLoading: { type: Boolean, default: false }
});

const emit = defineEmits(['update:selectedIds']);

const searchQuery = ref('');
const statusFilter = ref('all');

const filteredContacts = computed(() => {
  return props.contacts.filter((contact) => {
    if (statusFilter.value !== 'all' && contact.status !== statusFilter.value) return false;
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.trim().toLowerCase();
      return contact.chat_id?.toLowerCase().includes(q) || contact.name?.toLowerCase().includes(q);
    }
    return true;
  });
});

function countByStatus(status) {
  return props.contacts.filter((c) => c.status === status).length;
}

const isAllSelected = computed(() => {
  if (filteredContacts.value.length === 0) return false;
  return filteredContacts.value.every((c) => props.selectedIds.includes(c.id));
});

const isIndeterminate = computed(() => {
  const count = filteredContacts.value.filter((c) => props.selectedIds.includes(c.id)).length;
  return count > 0 && count < filteredContacts.value.length;
});

function toggleSelectAll() {
  if (isAllSelected.value) {
    const filteredIds = new Set(filteredContacts.value.map((c) => c.id));
    emit('update:selectedIds', props.selectedIds.filter((id) => !filteredIds.has(id)));
  } else {
    const merged = new Set(props.selectedIds);
    filteredContacts.value.forEach((c) => merged.add(c.id));
    emit('update:selectedIds', Array.from(merged));
  }
}

function toggleSelection(id) {
  if (props.selectedIds.includes(id)) {
    emit('update:selectedIds', props.selectedIds.filter((item) => item !== id));
  } else {
    emit('update:selectedIds', [...props.selectedIds, id]);
  }
}
</script>

<style scoped>
.target-card {
  border-radius: 16px;
  background-color: #ffffff;
  overflow: hidden;
}

.search-input {
  border-radius: 8px;
  border-color: #e2e8f0;
  padding: 7px 12px;
}

.search-input:focus {
  border-color: #24a1de;
  box-shadow: 0 0 0 2px rgba(36, 161, 222, 0.15);
}

.btn-filter {
  background-color: #f8fafc;
  color: #64748b;
  border: 1px solid #e2e8f0;
  font-size: 12px;
  font-weight: 500;
  transition: all 0.15s ease;
}

.btn-filter:hover {
  background-color: #f1f5f9;
  color: #0f172a;
}

.btn-filter.active {
  background-color: #24a1de;
  color: #ffffff;
  border-color: #24a1de;
}

.contact-list-body {
  flex: 1 1 0;
  min-height: 380px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 transparent;
}

@media (min-width: 992px) {
  .contact-list-body {
    min-height: 0;
    max-height: none;
  }
}

.contact-list-body::-webkit-scrollbar {
  width: 6px;
}

.contact-list-body::-webkit-scrollbar-track {
  background: transparent;
}

.contact-list-body::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 4px;
}

.contact-list-body::-webkit-scrollbar-thumb:hover {
  background-color: #94a3b8;
}

.contact-row {
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.contact-row:hover {
  background-color: #f8fafc;
}

.contact-chatid {
  font-size: 13.5px;
  max-width: 170px;
}

.contact-name {
  font-size: 12px;
  max-width: 170px;
}

.status-pill {
  font-size: 11.5px;
  padding: 3px 10px;
  border-radius: 50rem;
  font-weight: 600;
}

.status-sent {
  background-color: #dcfce7;
  color: #15803d;
}

.status-pending {
  background-color: #fef3c7;
  color: #b45309;
}

.status-failed {
  background-color: #fee2e2;
  color: #b91c1c;
}
</style>
