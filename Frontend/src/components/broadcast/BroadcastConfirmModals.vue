<template>
  <div>
    <!-- Send Now Confirmation Modal -->
    <div v-if="sendModalOpen" class="modal-backdrop-custom d-flex align-items-center justify-content-center p-3">
      <div class="card border-0 shadow modal-card" style="max-width: 480px; width: 100%;">
        <div class="card-body p-4 text-center">
          <div class="broadcast-icon-box mx-auto mb-3 text-primary d-flex align-items-center justify-content-center">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </div>
          <h5 class="fw-bold text-dark mb-2">Ready to Start Broadcast?</h5>
          <p class="text-secondary small mb-4">
            Queue messages for <strong class="text-dark">{{ recipientCount }}</strong> contacts with anti-spam safe intervals.
          </p>
          <div class="alert bg-light border text-start small mb-4 p-3 rounded-3">
            <div class="d-flex justify-content-between mb-1">
              <span class="text-secondary">Total Recipients:</span>
              <strong class="text-dark">{{ recipientCount }} contacts</strong>
            </div>
            <div class="d-flex justify-content-between mb-1">
              <span class="text-secondary">Estimated Duration:</span>
              <strong class="text-dark">~{{ estimatedTime }} minutes</strong>
            </div>
            <div class="d-flex justify-content-between">
              <span class="text-secondary">Interval per contact:</span>
              <strong class="text-dark">10 to 25 seconds</strong>
            </div>
          </div>
          <div class="d-flex justify-content-center gap-2">
            <button type="button" class="btn btn-light px-4" :disabled="isSending" @click="$emit('closeSend')">
              Cancel
            </button>
            <button type="button" class="btn btn-primary px-4 fw-semibold" :disabled="isSending" @click="$emit('confirmSend')">
              <span v-if="isSending" class="spinner-border spinner-border-sm me-1"></span>
              Confirm and Start
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Schedule Confirmation Modal -->
    <div v-if="scheduleModalOpen" class="modal-backdrop-custom d-flex align-items-center justify-content-center p-3">
      <div class="card border-0 shadow modal-card" style="max-width: 480px; width: 100%;">
        <div class="card-body p-4 text-center">
          <div class="schedule-icon-box mx-auto mb-3 d-flex align-items-center justify-content-center">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#24a1de" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>
          <h5 class="fw-bold text-dark mb-2">Confirm Schedule?</h5>
          <p class="text-secondary small mb-4">
            This broadcast will be automatically sent at the scheduled time.
          </p>
          <div class="alert border text-start small mb-4 p-3 rounded-3" style="background: #f0f9ff; border-color: #bae6fd !important;">
            <div class="d-flex justify-content-between mb-1">
              <span class="text-secondary">Total Recipients:</span>
              <strong class="text-dark">{{ recipientCount }} contacts</strong>
            </div>
            <div class="d-flex justify-content-between mb-1">
              <span class="text-secondary">Scheduled At:</span>
              <strong class="text-dark">{{ scheduledDisplay }}</strong>
            </div>
            <div class="d-flex justify-content-between">
              <span class="text-secondary">Content:</span>
              <strong class="text-dark">
                {{ hasImage ? 'Image' : '' }}{{ hasImage && hasMessage ? ' + ' : '' }}{{ hasMessage ? 'Text' : '' }}
              </strong>
            </div>
          </div>
          <div class="d-flex justify-content-center gap-2">
            <button type="button" class="btn btn-light px-4" :disabled="isScheduling" @click="$emit('closeSchedule')">
              Cancel
            </button>
            <button type="button" class="btn px-4 fw-semibold btn-schedule-confirm" :disabled="isScheduling" @click="$emit('confirmSchedule')">
              <span v-if="isScheduling" class="spinner-border spinner-border-sm me-1"></span>
              Confirm Schedule
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  sendModalOpen: { type: Boolean, default: false },
  scheduleModalOpen: { type: Boolean, default: false },
  recipientCount: { type: Number, default: 0 },
  estimatedTime: { type: Number, default: 1 },
  scheduledDisplay: { type: String, default: '' },
  hasImage: { type: Boolean, default: false },
  hasMessage: { type: Boolean, default: false },
  isSending: { type: Boolean, default: false },
  isScheduling: { type: Boolean, default: false }
});

defineEmits(['closeSend', 'confirmSend', 'closeSchedule', 'confirmSchedule']);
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

.broadcast-icon-box,
.schedule-icon-box {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background-color: rgba(36, 161, 222, 0.1);
}

.btn-schedule-confirm {
  background-color: #24a1de;
  border-color: #24a1de;
  color: #ffffff;
}

.btn-schedule-confirm:hover:not(:disabled) {
  background-color: #1a8cc4;
  border-color: #1a8cc4;
  color: #ffffff;
}
</style>
