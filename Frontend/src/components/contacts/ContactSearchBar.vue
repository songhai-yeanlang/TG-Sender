<template>
  <div class="d-flex justify-content-end" style="width: 550px; max-width: 100%;">
    <div class="pill-search-bar d-flex align-items-center position-relative w-100">
      <svg class="pill-search-icon ms-1 me-2" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>

      <input
        :value="searchQuery"
        type="text"
        class="pill-search-input flex-grow-1 border-0 bg-transparent shadow-none"
        placeholder="Search here ...."
        @input="$emit('update:searchQuery', $event.target.value)"
      />

      <button
        v-if="searchQuery"
        type="button"
        class="pill-btn-clear p-0 border-0 bg-transparent d-flex align-items-center justify-content-center me-2"
        title="Clear Search"
        @click="$emit('update:searchQuery', '')"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      <span class="pill-divider me-1"></span>

      <div ref="dropdownRef" class="position-relative pill-dropdown-wrapper">
        <button
          type="button"
          class="pill-dropdown-trigger d-flex align-items-center gap-1 border-0 bg-transparent"
          @click.stop="isDropdownOpen = !isDropdownOpen"
        >
          <span>{{ currentFilterLabel }}</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" :class="{ 'rotate-180': isDropdownOpen }">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        <div v-if="isDropdownOpen" class="pill-dropdown-menu position-absolute" @click.stop>
          <button
            type="button"
            class="pill-dropdown-item d-flex align-items-center justify-content-between"
            :class="{ active: statusFilter === 'all' }"
            @click="selectStatus('all')"
          >
            <span>All</span>
            <span class="badge rounded-pill bg-light text-secondary ms-2 small">{{ counts.all }}</span>
          </button>
          <button
            type="button"
            class="pill-dropdown-item d-flex align-items-center justify-content-between"
            :class="{ active: statusFilter === 'pending' }"
            @click="selectStatus('pending')"
          >
            <span>Pending</span>
            <span class="badge rounded-pill bg-warning-subtle text-warning-emphasis ms-2 small">{{ counts.pending }}</span>
          </button>
          <button
            type="button"
            class="pill-dropdown-item d-flex align-items-center justify-content-between"
            :class="{ active: statusFilter === 'sent' }"
            @click="selectStatus('sent')"
          >
            <span>Sent</span>
            <span class="badge rounded-pill bg-success-subtle text-success-emphasis ms-2 small">{{ counts.sent }}</span>
          </button>
          <button
            type="button"
            class="pill-dropdown-item d-flex align-items-center justify-content-between"
            :class="{ active: statusFilter === 'failed' }"
            @click="selectStatus('failed')"
          >
            <span>Failed</span>
            <span class="badge rounded-pill bg-danger-subtle text-danger-emphasis ms-2 small">{{ counts.failed }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';

const props = defineProps({
  searchQuery: {
    type: String,
    default: ''
  },
  statusFilter: {
    type: String,
    default: 'all'
  },
  counts: {
    type: Object,
    default: () => ({ all: 0, pending: 0, sent: 0, failed: 0 })
  }
});

const emit = defineEmits(['update:searchQuery', 'update:statusFilter']);

const isDropdownOpen = ref(false);
const dropdownRef = ref(null);

const currentFilterLabel = computed(() => {
  if (props.statusFilter === 'pending') return 'Pending';
  if (props.statusFilter === 'sent') return 'Sent';
  if (props.statusFilter === 'failed') return 'Failed';
  return 'All';
});

function selectStatus(status) {
  emit('update:statusFilter', status);
  isDropdownOpen.value = false;
}

function handleClickOutside(event) {
  if (isDropdownOpen.value && dropdownRef.value && !dropdownRef.value.contains(event.target)) {
    isDropdownOpen.value = false;
  }
}

onMounted(() => window.addEventListener('click', handleClickOutside));
onUnmounted(() => window.removeEventListener('click', handleClickOutside));
</script>

<style scoped>
.pill-search-bar {
  height: 40px;
  background-color: #ffffff;
  border: 1.5px solid #e2e8f0;
  border-radius: 50rem;
  padding: 0 4px 0 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03);
  transition: all 0.2s ease;
}

.pill-search-bar:focus-within {
  border-color: #24a1de;
  box-shadow: 0 0 0 3px rgba(36, 161, 222, 0.15);
}

.pill-search-icon {
  color: #94a3b8;
  flex-shrink: 0;
  transition: color 0.2s ease;
}

.pill-search-bar:focus-within .pill-search-icon {
  color: #24a1de;
}

.pill-search-input {
  font-size: 13.5px;
  color: #1e293b;
  outline: none;
  width: 100%;
}

.pill-search-input::placeholder {
  color: #94a3b8;
  font-size: 13.5px;
}

.pill-btn-clear {
  color: #94a3b8;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  transition: all 0.15s ease;
}

.pill-btn-clear:hover {
  background-color: #f1f5f9;
  color: #334155;
}

.pill-divider {
  width: 1px;
  height: 18px;
  background-color: #e2e8f0;
  flex-shrink: 0;
}

.pill-dropdown-trigger {
  font-size: 13px;
  font-weight: 500;
  color: #475569;
  padding: 5px 8px;
  border-radius: 50rem;
  transition: all 0.15s ease;
  white-space: nowrap;
}

.pill-dropdown-trigger:hover {
  color: #0f172a;
}

.pill-dropdown-menu {
  top: calc(100% + 8px);
  right: 0;
  min-width: 155px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 5px;
  z-index: 1050;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.05);
  animation: dropdownFadeIn 0.15s ease-out;
}

@keyframes dropdownFadeIn {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.pill-dropdown-item {
  width: 100%;
  border: none;
  background: transparent;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 500;
  color: #334155;
  transition: all 0.15s ease;
}

.pill-dropdown-item:hover {
  background-color: #f1f5f9;
  color: #0f172a;
}

.pill-dropdown-item.active {
  background-color: rgba(36, 161, 222, 0.08);
  color: #24a1de;
  font-weight: 600;
}

.rotate-180 {
  transform: rotate(180deg);
  transition: transform 0.2s ease;
}
</style>
