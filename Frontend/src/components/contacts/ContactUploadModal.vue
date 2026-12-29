<template>
  <div v-if="open" class="modal-backdrop-custom d-flex align-items-center justify-content-center p-3">
    <div class="card border-0 shadow modal-card" style="max-width: 520px; width: 100%;">
      <div class="card-body p-4">
        <div class="d-flex align-items-center justify-content-between mb-3">
          <h5 class="fw-bold mb-0">Upload Contacts File</h5>
          <button type="button" class="btn-close" @click="$emit('close')"></button>
        </div>

        <p class="text-secondary small mb-3">
          Supported formats: <strong>.xlsx, .xls, .csv, .txt</strong>. <br />
          First column: <strong>Chat ID / Phone number</strong>, Second column: <strong>Name</strong>.
        </p>

        <input ref="fileInputRef" type="file" class="d-none" accept=".xlsx,.xls,.csv,.txt" @change="onFileSelected" />

        <div class="upload-dropzone p-4 text-center rounded-3 mb-3" @click="triggerFileInput">
          <div class="cloud-icon-box mx-auto mb-2 text-primary">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
              <path d="M12 12v9" />
              <path d="m16 16-4-4-4 4" />
            </svg>
          </div>
          <div v-if="selectedFile" class="fw-semibold text-dark">
            Selected: <span class="text-primary">{{ selectedFile.name }}</span>
          </div>
          <div v-else>
            <span class="fw-semibold text-primary">Click to select file</span>
            <span class="text-secondary small d-block">Excel, CSV, or Text file</span>
          </div>
        </div>

        <div class="d-flex justify-content-end gap-2">
          <button type="button" class="btn btn-light px-3" @click="$emit('close')">Cancel</button>
          <button type="button" class="btn btn-primary px-3" :disabled="!selectedFile || isSubmitting" @click="submitUpload">
            <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-1"></span>
            Upload & Import
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
  open: { type: Boolean, default: false },
  isSubmitting: { type: Boolean, default: false }
});

const emit = defineEmits(['close', 'upload']);

const fileInputRef = ref(null);
const selectedFile = ref(null);

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      selectedFile.value = null;
      if (fileInputRef.value) fileInputRef.value.value = '';
    }
  }
);

function triggerFileInput() {
  fileInputRef.value?.click();
}

function onFileSelected(event) {
  const file = event.target.files?.[0];
  if (file) selectedFile.value = file;
}

function submitUpload() {
  if (!selectedFile.value) return;
  emit('upload', selectedFile.value);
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

.upload-dropzone {
  border: 2px dashed #cbd5e1;
  background-color: #f8fafc;
  cursor: pointer;
  transition: all 0.2s ease;
}

.upload-dropzone:hover {
  border-color: #24a1de;
  background-color: rgba(36, 161, 222, 0.04);
}
</style>
