<template>
  <div v-if="open" class="modal-backdrop-custom d-flex align-items-center justify-content-center p-3">
    <div class="card border-0 shadow modal-card" style="max-width: 440px; width: 100%;">
      <div class="card-body p-4 text-center">
        <div class="trash-icon-box mx-auto mb-3 text-danger d-flex align-items-center justify-content-center">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
        </div>

        <h5 class="fw-bold text-dark mb-2">{{ title }}</h5>
        <p class="text-secondary small mb-4">
          <slot />
        </p>

        <div class="d-flex justify-content-center gap-2">
          <button type="button" class="btn btn-light px-4" @click="$emit('close')">Cancel</button>
          <button type="button" class="btn btn-danger px-4" :disabled="isSubmitting" @click="$emit('confirm')">
            <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-1"></span>
            {{ confirmLabel }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: 'Delete Contact' },
  confirmLabel: { type: String, default: 'Delete' },
  isSubmitting: { type: Boolean, default: false }
});

defineEmits(['close', 'confirm']);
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

.trash-icon-box {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background-color: #fee2e2;
}
</style>
