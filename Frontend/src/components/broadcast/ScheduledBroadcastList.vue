<template>
  <div class="card border-0 shadow-sm scheduled-card">
    <div class="card-header bg-white border-bottom px-4 py-3 d-flex align-items-center justify-content-between">
      <div class="d-flex align-items-center gap-2">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#24a1de" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
        <span class="fw-bold small text-uppercase text-secondary" style="letter-spacing: 0.5px;">
          Scheduled Broadcasts
        </span>
        <span
          v-if="jobs.length > 0"
          class="badge rounded-pill"
          style="background-color: #e0f2fe; color: #0284c7; font-size: 11px;"
        >
          {{ jobs.length }}
        </span>
      </div>

      <button
        type="button"
        class="btn btn-sm btn-link text-secondary text-decoration-none p-0"
        :disabled="isLoading"
        @click="$emit('refresh')"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" :class="{ 'spin-icon': isLoading }">
          <polyline points="23 4 23 10 17 10" />
          <polyline points="1 20 1 14 7 14" />
          <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
        </svg>
      </button>
    </div>

    <div class="card-body p-0">
      <div v-if="isLoading" class="text-center py-4">
        <div class="spinner-border spinner-border-sm text-primary me-2"></div>
        <span class="text-secondary small">Loading...</span>
      </div>

      <div v-else-if="jobs.length === 0" class="text-center py-4 px-3">
        <p class="text-secondary small mb-0">No scheduled broadcasts yet.</p>
      </div>

      <ul v-else class="list-group list-group-flush">
        <li
          v-for="job in jobs"
          :key="job.id"
          class="list-group-item px-4 py-3 d-flex align-items-start justify-content-between gap-3 scheduled-row"
        >
          <div class="flex-grow-1 min-w-0">
            <div class="d-flex align-items-center gap-2 mb-1 flex-wrap">
              <span class="scheduled-status-badge" :class="`sched-${job.status}`">{{ job.status }}</span>
              <span class="text-secondary small">{{ formatJobTime(job.scheduled_at) }}</span>
              <span class="text-secondary small">
                · {{ job.total_recipients }} recipient{{ job.total_recipients === 1 ? '' : 's' }}
              </span>
            </div>
            <p class="mb-0 small text-dark text-truncate" style="max-width: 380px;">
              {{ job.message_text || '(Image only)' }}
            </p>
          </div>

          <button
            v-if="job.status !== 'processing'"
            type="button"
            class="btn btn-sm btn-delete-schedule flex-shrink-0"
            :disabled="deletingJobId === job.id"
            :title="job.status === 'pending' ? 'Cancel Schedule' : 'Delete'"
            @click="$emit('delete', job.id)"
          >
            <span v-if="deletingJobId === job.id" class="spinner-border spinner-border-sm"></span>
            <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6" />
              <path d="M14 11v6" />
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
            </svg>
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
defineProps({
  jobs: { type: Array, default: () => [] },
  isLoading: { type: Boolean, default: false },
  deletingJobId: { type: [Number, String], default: null }
});

defineEmits(['refresh', 'delete']);

function formatJobTime(dtString) {
  if (!dtString) return '';
  return new Date(dtString).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}
</script>

<style scoped>
.scheduled-card {
  border-radius: 16px;
  background-color: #ffffff;
  overflow: hidden;
}

.scheduled-row {
  transition: background-color 0.15s ease;
}

.scheduled-row:hover {
  background-color: #f0f9ff;
}

.scheduled-status-badge {
  font-size: 10.5px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 50rem;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.sched-pending {
  background-color: #e0f2fe;
  color: #0284c7;
}

.sched-processing {
  background-color: #dbeafe;
  color: #1d4ed8;
}

.sched-completed {
  background-color: #dcfce7;
  color: #15803d;
}

.sched-failed {
  background-color: #fee2e2;
  color: #b91c1c;
}

.btn-delete-schedule {
  background-color: transparent;
  border: 1px solid #fecaca;
  color: #ef4444;
  border-radius: 8px;
  padding: 5px 10px;
  transition: all 0.15s ease;
}

.btn-delete-schedule:hover:not(:disabled) {
  background-color: #fee2e2;
  border-color: #fca5a5;
  color: #dc2626;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.spin-icon {
  animation: spin 0.8s linear infinite;
}
</style>
