<template>
  <div v-if="open" class="modal-backdrop-custom d-flex align-items-center justify-content-center p-3">
    <div class="card border-0 shadow modal-card" style="max-width: 480px; width: 100%;">
      <div class="card-body p-4">
        <div class="d-flex align-items-center justify-content-between mb-3">
          <h5 class="fw-bold mb-0">{{ mode === 'edit' ? 'Edit Contact' : 'Add New Contact' }}</h5>
          <button type="button" class="btn-close" @click="$emit('close')"></button>
        </div>

        <form @submit.prevent="handleSubmit">
          <div class="mb-3">
            <label class="form-label small fw-bold text-secondary" :class="{ 'text-uppercase': mode === 'edit' }">
              {{ mode === 'edit' ? 'Chat ID' : 'Phone Number' }}
            </label>
            <input
              v-model="form.chatId"
              type="text"
              class="form-control"
              :placeholder="mode === 'edit' ? '' : 'e.g. +8556188388'"
              required
            />
          </div>

          <div :class="mode === 'edit' ? 'mb-3' : 'mb-4'">
            <label class="form-label small fw-bold text-secondary" :class="{ 'text-uppercase': mode === 'edit' }">
              {{ mode === 'edit' ? 'Name' : 'Contact Name' }}
            </label>
            <input
              v-model="form.name"
              type="text"
              class="form-control"
              :placeholder="mode === 'edit' ? '' : 'e.g. Can be null'"
            />
          </div>

          <template v-if="mode === 'edit'">
            <div class="mb-3">
              <label class="form-label small fw-bold text-uppercase text-secondary">Status</label>
              <select v-model="form.status" class="form-select">
                <option value="pending">pending</option>
                <option value="sent">sent</option>
                <option value="failed">failed</option>
              </select>
            </div>

            <div class="mb-4">
              <label class="form-label small fw-bold text-uppercase text-secondary">Error Message</label>
              <input v-model="form.errorMessage" type="text" class="form-control" placeholder="None" />
            </div>
          </template>

          <div class="d-flex justify-content-end gap-2">
            <button type="button" class="btn btn-light px-3" @click="$emit('close')">Cancel</button>
            <button type="submit" class="btn btn-primary px-3" :disabled="isSubmitting">
              <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-1"></span>
              {{ mode === 'edit' ? 'Update' : 'Save Contact' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, watch } from 'vue';

const props = defineProps({
  open: { type: Boolean, default: false },
  mode: { type: String, default: 'add' },
  contact: { type: Object, default: null },
  isSubmitting: { type: Boolean, default: false }
});

const emit = defineEmits(['close', 'submit']);

const form = reactive({
  id: null,
  chatId: '',
  name: '',
  status: 'pending',
  errorMessage: ''
});

watch(
  () => [props.open, props.mode, props.contact],
  ([isOpen]) => {
    if (!isOpen) return;
    if (props.mode === 'edit' && props.contact) {
      form.id = props.contact.id;
      form.chatId = props.contact.chat_id || '';
      form.name = props.contact.name && props.contact.name !== 'none' ? props.contact.name : '';
      form.status = props.contact.status || 'pending';
      form.errorMessage = props.contact.error_message || '';
    } else {
      form.id = null;
      form.chatId = '';
      form.name = '';
      form.status = 'pending';
      form.errorMessage = '';
    }
  },
  { immediate: true }
);

function handleSubmit() {
  if (!form.chatId.trim()) return;
  emit('submit', { ...form });
}
</script>

<style scoped>
.modal-backdrop-custom {
  position: fixed;
  inset: 0;
  background-color: rgba(15, 23, 42, 0.5);
  backdrop-filter: blur(2px);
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
</style>
