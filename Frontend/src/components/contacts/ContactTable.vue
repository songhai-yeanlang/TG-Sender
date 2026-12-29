<template>
  <div class="card border-0 shadow-sm table-card">
    <div class="table-responsive">
      <table class="table table-hover align-middle mb-0 custom-table">
        <thead>
          <tr>
            <th scope="col" class="th-checkbox ps-4" style="width: 40px;">
              <input class="form-check-input" type="checkbox" :checked="isAllSelected" @change="toggleSelectAll" />
            </th>
            <th scope="col" class="th-id">ID</th>
            <th scope="col" class="th-chatid">Telegrams</th>
            <th scope="col" class="th-name">Name</th>
            <th scope="col" class="th-status text-center">Status</th>
            <th scope="col" class="th-error">Error Message</th>
            <th scope="col" class="th-actions text-end pe-4">Action</th>
          </tr>
        </thead>
        <tbody>
          <!-- Loading Shimmer -->
          <template v-if="isLoading">
            <tr v-for="n in 6" :key="`shimmer-${n}`" class="align-middle">
              <td class="ps-4 py-3"><BaseShimmer width="16px" height="16px" border-radius="4px" /></td>
              <td class="py-3"><BaseShimmer width="22px" height="14px" border-radius="4px" /></td>
              <td class="py-3"><BaseShimmer width="130px" height="15px" border-radius="6px" /></td>
              <td class="py-3"><BaseShimmer width="160px" height="15px" border-radius="6px" /></td>
              <td class="text-center py-3"><BaseShimmer width="70px" height="22px" border-radius="20px" class="mx-auto" /></td>
              <td class="py-3"><BaseShimmer width="130px" height="14px" border-radius="6px" /></td>
              <td class="text-end pe-4 py-3">
                <div class="d-inline-flex align-items-center gap-2">
                  <BaseShimmer width="28px" height="28px" border-radius="6px" />
                  <BaseShimmer width="28px" height="28px" border-radius="6px" />
                </div>
              </td>
            </tr>
          </template>

          <!-- Empty State -->
          <tr v-else-if="contacts.length === 0">
            <td colspan="7" class="text-center py-5">
              <div class="empty-icon-box mx-auto mb-2 d-flex align-items-center justify-content-center text-muted">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <line x1="19" y1="8" x2="19" y2="14" />
                  <line x1="22" y1="11" x2="16" y2="11" />
                </svg>
              </div>
              <template v-if="hasActiveFilters">
                <p class="text-secondary small mb-1 fw-semibold">No contacts match your filter</p>
                <p class="text-muted small mb-3">Try adjusting your search query or status filter.</p>
                <button type="button" class="btn btn-sm btn-outline-secondary rounded-pill px-3 py-1" @click="$emit('resetFilters')">
                  Reset Filter
                </button>
              </template>
              <template v-else>
                <p class="text-secondary small mb-1 fw-semibold">No contacts found</p>
                <p class="text-muted small mb-0">Click "Add Contact" or "Upload File" to import contacts.</p>
              </template>
            </td>
          </tr>

          <!-- Contact Rows -->
          <tr v-for="(contact, index) in contacts" :key="contact.id">
            <td class="ps-4">
              <input
                class="form-check-input"
                type="checkbox"
                :checked="selectedIds.includes(contact.id)"
                @change="toggleRow(contact.id)"
              />
            </td>
            <td class="text-secondary small">{{ (currentPage - 1) * pageSize + index + 1 }}</td>
            <td class="fw-semibold text-dark chat-id-text">{{ contact.chat_id }}</td>
            <td class="text-secondary name-text">{{ (contact.name && contact.name !== 'none') ? contact.name : '—' }}</td>
            <td class="text-center">
              <span class="badge status-badge" :class="`status-${contact.status}`">{{ contact.status }}</span>
            </td>
            <td class="small">
              <span v-if="contact.error_message" class="text-danger error-text" :title="contact.error_message">
                Cannot contact this account...
              </span>
              <span v-else class="text-muted opacity-50">—</span>
            </td>
            <td class="text-end pe-4">
              <div class="d-inline-flex align-items-center gap-2">
                <button type="button" class="btn btn-action-icon p-1 text-secondary" title="Edit Contact" @click="$emit('edit', contact)">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                  </svg>
                </button>
                <button type="button" class="btn btn-action-icon p-1 text-secondary delete-icon" title="Delete Contact" @click="$emit('delete', contact)">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  </svg>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Footer / Pagination -->
    <div class="card-footer bg-white border-top d-flex align-items-center justify-content-between px-4 py-3 flex-wrap gap-2">
      <div class="text-secondary small">
        Showing
        <span class="fw-semibold text-dark">{{ totalFiltered > 0 ? (currentPage - 1) * pageSize + 1 : 0 }}</span>
        to
        <span class="fw-semibold text-dark">{{ Math.min(currentPage * pageSize, totalFiltered) }}</span>
        of
        <span class="fw-semibold text-dark">{{ totalFiltered }}</span> contacts
        <span v-if="totalFiltered !== totalAll" class="text-muted ms-1">
          (filtered from {{ totalAll }} total)
        </span>
      </div>

      <div class="d-flex align-items-center gap-2">
        <button
          v-if="selectedIds.length > 0"
          type="button"
          class="btn btn-action-icon p-1 text-danger delete-icon me-2"
          title="Delete Selected"
          @click="$emit('deleteMultiple')"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
        </button>

        <button
          type="button"
          class="btn btn-outline-secondary btn-sm px-3 pagination-btn"
          :disabled="currentPage <= 1"
          @click="$emit('update:currentPage', currentPage - 1)"
        >
          Previous
        </button>
        <button
          type="button"
          class="btn btn-outline-secondary btn-sm px-3 pagination-btn"
          :disabled="currentPage >= totalPages"
          @click="$emit('update:currentPage', currentPage + 1)"
        >
          Next
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import BaseShimmer from '@/components/base/BaseShimmer.vue';

const props = defineProps({
  contacts: { type: Array, default: () => [] },
  totalFiltered: { type: Number, default: 0 },
  totalAll: { type: Number, default: 0 },
  currentPage: { type: Number, default: 1 },
  totalPages: { type: Number, default: 1 },
  pageSize: { type: Number, default: 10 },
  isLoading: { type: Boolean, default: false },
  selectedIds: { type: Array, default: () => [] },
  hasActiveFilters: { type: Boolean, default: false }
});

const emit = defineEmits([
  'update:selectedIds',
  'update:currentPage',
  'edit',
  'delete',
  'deleteMultiple',
  'resetFilters'
]);

const isAllSelected = computed(() => {
  if (props.contacts.length === 0) return false;
  return props.contacts.every((c) => props.selectedIds.includes(c.id));
});

function toggleSelectAll(event) {
  if (event.target.checked) {
    const merged = new Set([...props.selectedIds, ...props.contacts.map((c) => c.id)]);
    emit('update:selectedIds', Array.from(merged));
  } else {
    const pageIds = new Set(props.contacts.map((c) => c.id));
    emit('update:selectedIds', props.selectedIds.filter((id) => !pageIds.has(id)));
  }
}

function toggleRow(id) {
  if (props.selectedIds.includes(id)) {
    emit('update:selectedIds', props.selectedIds.filter((item) => item !== id));
  } else {
    emit('update:selectedIds', [...props.selectedIds, id]);
  }
}
</script>

<style scoped>
.table-card {
  border-radius: 14px;
  background-color: #ffffff;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05) !important;
}

.custom-table thead tr th {
  background-color: #ffffff;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.5px;
  color: #64748b;
  border-bottom: 1px solid #f1f5f9;
  padding-top: 14px;
  padding-bottom: 14px;
}

.custom-table tbody tr {
  transition: background-color 0.15s ease;
}

.custom-table tbody tr:hover {
  background-color: #f8fafc;
}

.custom-table tbody tr td {
  padding-top: 14px;
  padding-bottom: 14px;
  border-bottom: 1px solid #f8fafc;
}

.chat-id-text {
  font-size: 14px;
  color: #1e293b;
}

.name-text {
  font-size: 14px;
  color: #334155;
}

.status-badge {
  font-size: 12px;
  font-weight: 600;
  padding: 4px 12px;
  border-radius: 50rem;
  display: inline-block;
  text-transform: lowercase;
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

.error-text {
  font-size: 13px;
}

.btn-action-icon {
  border: none;
  background: transparent;
  border-radius: 6px;
  color: #64748b;
  transition: all 0.15s ease;
}

.btn-action-icon:hover {
  background-color: #f1f5f9;
  color: #24a1de;
}

.btn-action-icon.delete-icon:hover {
  background-color: #fee2e2;
  color: #dc2626;
}

.pagination-btn {
  border-radius: 8px;
  border-color: #e2e8f0;
  color: #475569;
}

.pagination-btn:hover:not(:disabled) {
  background-color: #f8fafc;
  border-color: #cbd5e1;
  color: #0f172a;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.empty-icon-box {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background-color: #f1f5f9;
}
</style>
