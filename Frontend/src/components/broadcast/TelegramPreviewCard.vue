<template>
  <div class="card border-0 shadow-sm preview-card">
    <div class="card-header bg-white border-0 pt-4 px-4 pb-2 d-flex align-items-center justify-content-between">
      <span class="small fw-bold text-uppercase text-secondary">TELEGRAM PREVIEW</span>
      <span class="badge bg-light text-secondary rounded-pill small">Client View</span>
    </div>
    <div class="card-body p-4 pt-2">
      <div class="telegram-chat-canvas p-4 rounded-4 d-flex flex-column justify-content-end">
        <div class="telegram-bubble align-self-end text-white shadow-sm p-3 rounded-4">
          <div class="bubble-sender fw-semibold small text-white-50 mb-1">Your Account</div>
          <div class="bubble-text" style="white-space: pre-wrap; word-break: break-word;">
            <img
              v-if="imagePreview"
              :src="imagePreview"
              class="img-fluid rounded mb-2"
              style="max-height: 250px; width: 100%; object-fit: cover;"
              alt="Image preview"
            />
            {{ messageText || 'Your message preview will appear here in real time...' }}
          </div>
          <div class="bubble-meta d-flex align-items-center justify-content-end gap-1 mt-1">
            <span class="bubble-time small text-white-50">{{ currentTime }}</span>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="text-white-50">
              <polyline points="18 6 7 17 2 12" />
              <polyline points="22 10 15 17 12 14" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  messageText: { type: String, default: '' },
  imagePreview: { type: String, default: null },
  currentTime: { type: String, default: '' }
});
</script>

<style scoped>
.preview-card {
  border-radius: 16px;
  background-color: #ffffff;
  overflow: hidden;
}

.telegram-chat-canvas {
  background-color: #8da1b1;
  background-image: radial-gradient(#9fb2c2 1px, transparent 1px);
  background-size: 16px 16px;
  min-height: 180px;
}

.telegram-bubble {
  max-width: 85%;
  background: #24a1de;
  font-size: 14px;
  line-height: 1.45;
  border-bottom-right-radius: 4px !important;
}

.bubble-sender,
.bubble-time {
  font-size: 11px;
}
</style>
