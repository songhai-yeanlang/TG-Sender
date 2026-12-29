<template>
  <div class="card border-0 shadow-sm composer-card">
    <div class="card-body p-4">
      <div class="d-flex align-items-center justify-content-between mb-3">
        <label for="broadcastMessage" class="form-label fw-bold text-uppercase small text-secondary mb-0">
          MESSAGE CONTENT
        </label>
        <span class="text-muted small">{{ messageText.length }} characters</span>
      </div>

      <div class="mb-3">
        <div class="position-relative">
          <input
            ref="fileInputRef"
            type="file"
            id="imageUploadInput"
            class="form-control file-input-clean shadow-none"
            :class="{ 'pe-5': imagePreview }"
            accept="image/jpeg, image/png, image/webp, image/gif"
            @change="onFileChange"
          />
          <button
            v-if="imagePreview"
            type="button"
            class="btn btn-sm text-danger position-absolute p-0 d-flex align-items-center justify-content-center"
            style="top: 50%; right: 8px; transform: translateY(-50%); z-index: 5; border-radius: 50%; width: 24px; height: 24px; background-color: #fee2e2; border: 1px solid #fca5a5;"
            title="Remove Image"
            @click="handleClearImage"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      <div class="textarea-wrapper mb-3">
        <textarea
          id="broadcastMessage"
          :value="messageText"
          rows="7"
          class="form-control message-textarea shadow-none"
          placeholder="Type your broadcast message here..."
          @input="$emit('update:messageText', $event.target.value)"
        ></textarea>
      </div>

      <div class="d-flex align-items-center flex-wrap gap-2 mb-4">
        <button
          type="button"
          class="btn btn-sm btn-link text-decoration-none small text-danger ms-auto p-0"
          :disabled="!messageText && !hasImage"
          @click="handleClearAll"
        >
          Clear all
        </button>
      </div>

      <!-- Action Buttons Row with Schedule Popover -->
      <div class="d-flex align-items-stretch gap-2 position-relative">
        <div
          v-if="isSchedulePopoverOpen"
          class="schedule-popover-backdrop"
          @click="isSchedulePopoverOpen = false"
        ></div>

        <button
          type="button"
          class="btn btn-primary flex-grow-1 py-3 d-flex align-items-center justify-content-center fw-semibold send-btn"
          :disabled="!canSend || isSending || isScheduling"
          @click="$emit('sendNow')"
        >
          <span v-if="isSending" class="spinner-border spinner-border-sm me-2" role="status"></span>
          <svg v-else class="me-2" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
          <span>{{ isSending ? 'Broadcasting...' : 'Send Now' }}</span>
        </button>

        <div class="position-relative d-flex align-items-stretch schedule-icon-wrapper">
          <button
            type="button"
            class="btn btn-schedule-icon px-3 d-flex align-items-center justify-content-center"
            :class="{ active: scheduledAt || isSchedulePopoverOpen }"
            :title="scheduledAt ? `Scheduled: ${scheduledDisplay}` : 'Schedule Date & Time'"
            @click="isSchedulePopoverOpen = !isSchedulePopoverOpen"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span
              v-if="scheduledAt"
              class="schedule-active-dot bg-danger"
              :title="`Scheduled: ${scheduledDisplay}`"
            ></span>
          </button>

          <div v-if="isSchedulePopoverOpen" class="schedule-popover card border-0 shadow-lg p-3 rounded-4">
            <div class="d-flex align-items-center justify-content-between mb-2">
              <div class="d-flex align-items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#24a1de" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span class="fw-bold small text-dark">Schedule Broadcast</span>
              </div>
              <button
                type="button"
                class="btn-close"
                style="font-size: 10px;"
                aria-label="Close"
                @click="isSchedulePopoverOpen = false"
              ></button>
            </div>

            <p class="text-secondary small mb-2" style="font-size: 11.5px;">Choose date and time to send:</p>

            <input
              :value="scheduledAt"
              type="datetime-local"
              class="form-control form-control-sm schedule-popover-input shadow-none mb-2"
              :min="minDateTime"
              @input="$emit('update:scheduledAt', $event.target.value)"
            />

            <div
              v-if="scheduledAt"
              class="schedule-preview-box p-2 rounded-2 mb-3 d-flex align-items-center justify-content-between"
            >
              <div class="small text-telegram-blue" style="font-size: 11.5px;">
                Will send on: <strong>{{ scheduledDisplay }}</strong>
              </div>
              <button
                type="button"
                class="btn btn-sm btn-link text-danger p-0 text-decoration-none small"
                style="font-size: 11px;"
                @click="$emit('update:scheduledAt', '')"
              >
                Clear
              </button>
            </div>

            <div class="d-flex gap-2">
              <button
                type="button"
                class="btn btn-sm btn-light flex-grow-1"
                @click="isSchedulePopoverOpen = false"
              >
                Cancel
              </button>
              <button
                type="button"
                class="btn btn-sm btn-schedule-popover flex-grow-1 fw-semibold"
                :disabled="!canSend || !scheduledAt || isScheduling"
                @click="confirmSchedulePopover"
              >
                <span v-if="isScheduling" class="spinner-border spinner-border-sm me-1"></span>
                Schedule Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
  messageText: { type: String, default: '' },
  imagePreview: { type: String, default: null },
  hasImage: { type: Boolean, default: false },
  scheduledAt: { type: String, default: '' },
  scheduledDisplay: { type: String, default: '' },
  minDateTime: { type: String, default: '' },
  canSend: { type: Boolean, default: false },
  isSending: { type: Boolean, default: false },
  isScheduling: { type: Boolean, default: false }
});

const emit = defineEmits([
  'update:messageText',
  'update:scheduledAt',
  'imageChange',
  'clearImage',
  'clearAll',
  'sendNow',
  'scheduleConfirm'
]);

const fileInputRef = ref(null);
const isSchedulePopoverOpen = ref(false);

watch(
  () => props.hasImage,
  (val) => {
    if (!val && fileInputRef.value) {
      fileInputRef.value.value = '';
    }
  }
);

function onFileChange(event) {
  const file = event.target.files?.[0];
  if (file) emit('imageChange', file);
}

function handleClearImage() {
  if (fileInputRef.value) fileInputRef.value.value = '';
  emit('clearImage');
}

function handleClearAll() {
  if (fileInputRef.value) fileInputRef.value.value = '';
  emit('clearAll');
}

function confirmSchedulePopover() {
  isSchedulePopoverOpen.value = false;
  emit('scheduleConfirm');
}
</script>

<style scoped>
.composer-card {
  border-radius: 16px;
  background-color: #ffffff;
  overflow: visible;
}

.message-textarea {
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 14px;
  font-size: 14.5px;
  resize: vertical;
  background-color: #f8fafc;
  transition: all 0.2s ease;
}

.message-textarea:focus {
  background-color: #ffffff;
  border-color: #24a1de;
  box-shadow: 0 0 0 3px rgba(36, 161, 222, 0.15) !important;
}

.text-telegram-blue {
  color: #0284c7;
}

.schedule-popover-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1040;
  background: transparent;
}

.schedule-icon-wrapper {
  position: relative;
}

.btn-schedule-icon {
  border-radius: 12px;
  border: 1.5px solid #e2e8f0;
  background-color: #f8fafc;
  color: #64748b;
  min-width: 52px;
  transition: all 0.2s ease;
  position: relative;
  z-index: 1042;
}

.btn-schedule-icon:hover {
  background-color: #f1f5f9;
  border-color: #cbd5e1;
  color: #1e293b;
}

.btn-schedule-icon.active {
  background-color: #f0f9ff;
  border-color: #7dd3fc;
  color: #24a1de;
  box-shadow: 0 4px 12px rgba(36, 161, 222, 0.2);
}

.schedule-active-dot {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  box-shadow: 0 0 0 2px #ffffff;
}

.schedule-popover {
  position: absolute;
  bottom: calc(100% + 10px);
  right: 0;
  width: 320px;
  max-width: calc(100vw - 32px);
  background-color: #ffffff;
  border: 1.5px solid #bae6fd !important;
  box-shadow: 0 14px 35px rgba(36, 161, 222, 0.16), 0 4px 12px rgba(0, 0, 0, 0.06) !important;
  z-index: 1050;
  animation: popoverFadeIn 0.18s cubic-bezier(0.16, 1, 0.3, 1);
}

.schedule-popover-input {
  border: 1.5px solid #bae6fd;
  border-radius: 8px;
  font-size: 13px;
  background-color: #ffffff;
  color: #0f172a;
}

.schedule-popover-input:focus {
  border-color: #24a1de;
  box-shadow: 0 0 0 3px rgba(36, 161, 222, 0.15) !important;
}

.schedule-preview-box {
  background-color: #f0f9ff;
  border: 1px solid #bae6fd;
}

.btn-schedule-popover {
  background-color: #24a1de;
  border-color: #24a1de;
  color: #ffffff;
  border-radius: 8px;
  transition: all 0.15s ease;
}

.btn-schedule-popover:hover:not(:disabled) {
  background-color: #1a8cc4;
  border-color: #1a8cc4;
  color: #ffffff;
}

.btn-schedule-popover:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@keyframes popoverFadeIn {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.send-btn {
  border-radius: 12px;
  background-color: #24a1de;
  border-color: #24a1de;
  box-shadow: 0 4px 14px rgba(36, 161, 222, 0.25);
  font-size: 15px;
  transition: all 0.2s ease;
}

.send-btn:hover:not(:disabled) {
  background-color: #1a8cc4;
  border-color: #1a8cc4;
  box-shadow: 0 6px 18px rgba(36, 161, 222, 0.35);
  transform: translateY(-1px);
}

.send-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.file-input-clean {
  background-color: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 8px 12px;
  font-size: 14px;
  color: #475569;
  cursor: pointer;
  transition: all 0.2s ease;
}

.file-input-clean:hover {
  border-color: #cbd5e1;
}

.file-input-clean::file-selector-button {
  background-color: #ffffff;
  border: 1.5px solid #e2e8f0;
  border-radius: 8px;
  color: #0f172a;
  padding: 6px 14px;
  margin-right: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.file-input-clean::file-selector-button:hover {
  background-color: #f1f5f9;
  border-color: #cbd5e1;
}
</style>
