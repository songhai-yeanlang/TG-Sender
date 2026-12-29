<template>
  <div class="profile-hero mb-4">
    <input
      ref="avatarFileInputRef"
      type="file"
      accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
      class="d-none"
      @change="onFileSelected"
    />

    <div class="hero-canvas"></div>
    <div class="hero-canvas-layer2"></div>

    <div class="hero-inner d-flex flex-column flex-md-row align-items-center justify-content-between gap-4">
      <div class="d-flex flex-column flex-sm-row align-items-center gap-4 text-center text-sm-start">
        <div class="hero-avatar-ring position-relative">
          <div
            class="hero-avatar d-flex align-items-center justify-content-center overflow-hidden position-relative"
            title="Click to upload avatar"
            @click="triggerPicker"
          >
            <img v-if="userAvatarUrl" :src="userAvatarUrl" class="hero-avatar-img" alt="Avatar" />
            <span v-else>{{ userInitial }}</span>

            <div class="hero-avatar-overlay">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                <circle cx="12" cy="13" r="3" />
              </svg>
              <span class="hero-avatar-overlay-text">Edit</span>
            </div>

            <div v-if="isUploadingAvatar" class="hero-avatar-loading">
              <span class="spinner-border spinner-border-sm text-white"></span>
            </div>
          </div>

          <button
            type="button"
            class="hero-avatar-badge-btn"
            :disabled="isUploadingAvatar"
            title="Upload new avatar"
            @click.stop="triggerPicker"
          >
            <svg v-if="!isUploadingAvatar" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
              <circle cx="12" cy="13" r="3" />
            </svg>
            <span v-else class="spinner-border spinner-border-sm" style="width: 11px; height: 11px; border-width: 2px;"></span>
          </button>
        </div>

        <div>
          <div class="d-flex align-items-center justify-content-center justify-content-sm-start gap-2 mb-1">
            <h1 class="hero-name fw-bold mb-0">{{ userName }}</h1>
            <button
              type="button"
              class="btn-edit-username"
              title="Edit username"
              @click="$emit('editUsername')"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                <path d="m15 5 4 4" />
              </svg>
            </button>
          </div>
          <p class="hero-email mb-0 d-flex align-items-center justify-content-center justify-content-sm-start gap-1">
            {{ userEmail }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const props = defineProps({
  userName: { type: String, default: 'Admin' },
  userEmail: { type: String, default: '' },
  userInitial: { type: String, default: 'A' },
  userAvatarUrl: { type: String, default: '' },
  isUploadingAvatar: { type: Boolean, default: false }
});

const emit = defineEmits(['editUsername', 'uploadAvatar', 'validationError']);

const avatarFileInputRef = ref(null);

function triggerPicker() {
  if (props.isUploadingAvatar) return;
  avatarFileInputRef.value?.click();
}

function onFileSelected(event) {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;

  const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
  if (!file.type.startsWith('image/') && !validTypes.includes(file.type)) {
    emit('validationError', 'Please select a valid image (JPEG, PNG, WEBP, GIF, SVG)');
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    emit('validationError', 'Image size exceeds 5MB limit. Please choose a smaller image.');
    return;
  }

  emit('uploadAvatar', file);
}
</script>

<style scoped>
.profile-hero {
  position: relative;
  background: #ffffff;
  border: 1.5px solid #e2e8f0;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 4px 18px -2px rgba(15, 23, 42, 0.04);
}

.hero-canvas {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #ffffff 65%, #f0f7ff 85%, #e0f2fe 100%);
}

.hero-canvas-layer2 {
  position: absolute;
  inset: 0;
  background-image:
    radial-gradient(ellipse at 95% 10%, rgba(36, 161, 222, 0.12) 0%, transparent 50%),
    radial-gradient(ellipse at 50% 100%, rgba(240, 249, 255, 0.7) 0%, transparent 60%);
  pointer-events: none;
}

.hero-inner {
  position: relative;
  z-index: 1;
  padding: 28px 32px;
}

.hero-avatar-ring {
  width: 82px;
  height: 82px;
  flex-shrink: 0;
  position: relative;
}

.hero-avatar {
  width: 82px;
  height: 82px;
  border-radius: 50%;
  background: linear-gradient(135deg, #24a1de, #0284c7);
  color: #ffffff;
  font-size: 32px;
  font-weight: 800;
  border: 3.5px solid #ffffff;
  box-shadow: 0 6px 18px rgba(36, 161, 222, 0.28);
  letter-spacing: -1px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.hero-avatar:hover {
  transform: scale(1.02);
  box-shadow: 0 8px 24px rgba(36, 161, 222, 0.35);
}

.hero-avatar-overlay {
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s ease;
  color: #ffffff;
  border-radius: 50%;
}

.hero-avatar:hover .hero-avatar-overlay {
  opacity: 1;
}

.hero-avatar-overlay-text {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  margin-top: 2px;
}

.hero-avatar-loading {
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3;
  border-radius: 50%;
}

.hero-avatar-badge-btn {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #ffffff;
  color: #0284c7;
  border: 2px solid #e2e8f0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 2;
  transition: all 0.15s ease;
  padding: 0;
}

.hero-avatar-badge-btn:hover:not(:disabled) {
  background: #0284c7;
  color: #ffffff;
  border-color: #0284c7;
  transform: scale(1.08);
}

.hero-avatar-badge-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.hero-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-name {
  font-size: 24px;
  letter-spacing: -0.4px;
  color: #0f172a;
}

.btn-edit-username {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #f1f5f9;
  color: #64748b;
  border: 1px solid #e2e8f0;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  padding: 0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.btn-edit-username:hover {
  background: #e0f2fe;
  color: #0284c7;
  border-color: #bae6fd;
  transform: translateY(-1px);
  box-shadow: 0 2px 6px rgba(2, 132, 199, 0.15);
}

.hero-email {
  font-size: 13.5px;
  color: #64748b;
}

@media (max-width: 767px) {
  .hero-inner {
    padding: 24px 20px 20px;
  }

  .hero-avatar,
  .hero-avatar-ring {
    width: 68px;
    height: 68px;
    font-size: 26px;
  }
}
</style>
