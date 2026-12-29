<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div
        v-if="open"
        class="modal-backdrop-custom d-flex align-items-center justify-content-center p-3"
        role="dialog"
        aria-modal="true"
        @click.self="closeModal"
      >
        <div class="card border-0 shadow-lg modal-card" style="max-width: 440px; width: 100%;">
          <div class="card-body p-4">
            <div class="d-flex align-items-center justify-content-between mb-3">
              <div class="d-flex align-items-center gap-2">
                <div class="section-icon-box" style="width: 34px; height: 34px;">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                    <path d="m15 5 4 4" />
                  </svg>
                </div>
                <h5 class="fw-bold mb-0 text-dark" style="font-size: 16px;">Edit Username</h5>
              </div>
              <button type="button" class="btn-close" :disabled="isUpdating" @click="closeModal"></button>
            </div>

            <p class="text-secondary small mb-3">
              Enter your new display username below (2 to 50 characters).
            </p>

            <form @submit.prevent="handleSubmit">
              <div class="mb-3">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <label class="form-label small fw-bold text-uppercase text-secondary mb-0" style="font-size: 11px;">
                    Username
                  </label>
                  <span class="x-small text-muted">{{ usernameInput.length }}/50</span>
                </div>
                <div class="field-wrap" :class="{ 'field-error': errorMessage }">
                  <span class="field-prefix">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </span>
                  <input
                    ref="inputRef"
                    v-model="usernameInput"
                    type="text"
                    class="field-input"
                    placeholder="Enter new username"
                    maxlength="50"
                    autocomplete="off"
                    @input="errorMessage = ''"
                  />
                </div>
              </div>

              <div v-if="errorMessage" class="error-banner mb-3">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                {{ errorMessage }}
              </div>

              <div class="d-flex justify-content-end gap-2 pt-2">
                <button
                  type="button"
                  class="btn btn-light px-3 py-2 fw-semibold"
                  :disabled="isUpdating"
                  style="border-radius: 10px; font-size: 13.5px;"
                  @click="closeModal"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  class="btn-save py-2 px-3"
                  :disabled="!canSubmit || isUpdating"
                >
                  <span v-if="isUpdating" class="spinner-border spinner-border-sm me-1"></span>
                  <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue';
import { authService } from '@/services/auth.service';

const props = defineProps({
  open: { type: Boolean, default: false },
  currentUsername: { type: String, default: '' }
});

const emit = defineEmits(['close', 'updated']);

const usernameInput = ref('');
const errorMessage = ref('');
const isUpdating = ref(false);
const inputRef = ref(null);

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return;
    usernameInput.value = props.currentUsername || '';
    errorMessage.value = '';
    nextTick(() => {
      inputRef.value?.focus();
      inputRef.value?.select();
    });
  }
);

const trimmed = computed(() => (usernameInput.value || '').trim());
const canSubmit = computed(
  () =>
    trimmed.value.length >= 2 &&
    trimmed.value.length <= 50 &&
    trimmed.value !== (props.currentUsername || '').trim()
);

function closeModal() {
  if (isUpdating.value) return;
  errorMessage.value = '';
  emit('close');
}

async function handleSubmit() {
  if (!canSubmit.value || isUpdating.value) return;

  isUpdating.value = true;
  errorMessage.value = '';

  try {
    const res = await authService.updateProfile({ username: trimmed.value });
    if (res.data?.success) {
      emit('updated', { admin: res.data.admin, message: res.data.message });
    } else {
      errorMessage.value = res.data?.message || 'Failed to update username';
    }
  } catch (err) {
    errorMessage.value = err.response?.data?.message || 'Failed to update username';
  } finally {
    isUpdating.value = false;
  }
}
</script>

<style scoped>
.x-small {
  font-size: 11.5px;
}

.modal-backdrop-custom {
  position: fixed;
  inset: 0;
  background-color: rgba(15, 23, 42, 0.5);
  backdrop-filter: blur(3px);
  z-index: 1060;
}

.modal-card {
  border-radius: 16px;
  animation: modalScale 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes modalScale {
  from {
    transform: scale(0.96);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.2s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.section-icon-box {
  background: #e0f2fe;
  color: #0ea5e9;
  border-radius: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.field-wrap {
  display: flex;
  align-items: center;
  background: #ffffff;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  height: 48px;
  transition: all 0.2s ease;
}

.field-wrap:focus-within {
  border-color: #0ea5e9;
  box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.14);
}

.field-wrap.field-error {
  border-color: #ef4444;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.12);
}

.field-prefix {
  padding: 0 10px 0 14px;
  color: #94a3b8;
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.field-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 14px;
  color: #0f172a;
  padding: 0 12px 0 0;
  outline: none;
  box-shadow: none;
  min-width: 0;
}

.error-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #ef4444;
  border-radius: 10px;
  padding: 10px 14px;
  font-size: 13.5px;
  font-weight: 500;
}

.btn-save {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #0ea5e9, #0284c7);
  color: #ffffff;
  border: none;
  border-radius: 11px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(14, 165, 233, 0.3);
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.btn-save:hover:not(:disabled) {
  background: linear-gradient(135deg, #0284c7, #0369a1);
  box-shadow: 0 6px 20px rgba(14, 165, 233, 0.4);
  transform: translateY(-1px);
}

.btn-save:disabled {
  opacity: 0.55;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}
</style>
