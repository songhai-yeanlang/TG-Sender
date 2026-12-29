<template>
  <div class="settings-wrap">
    <ProfileHeroBanner
      :user-name="userName"
      :user-email="userEmail"
      :user-initial="userInitial"
      :user-avatar-url="userAvatarUrl"
      :is-uploading-avatar="isUploadingAvatar"
      @edit-username="isEditUsernameModalOpen = true"
      @upload-avatar="handleAvatarUpload"
      @validation-error="(msg) => showToast(msg, 'danger', 4000)"
    />

    <div class="mb-4">
      <h2 class="section-title fw-bold text-dark mb-1">Settings</h2>
      <p class="text-secondary mb-0" style="font-size: 14.5px;">
        Manage your account details and authentication preferences.
      </p>
    </div>

    <div class="bento-grid">
      <div class="bento-row-main gap-4">
        <ChangePasswordCard />
      </div>
    </div>

    <EditUsernameModal
      :open="isEditUsernameModalOpen"
      :current-username="authStore.user?.username || userName"
      @close="isEditUsernameModalOpen = false"
      @updated="handleUsernameUpdated"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useAuthStore } from '@/stores/auth.store';
import { authService } from '@/services/auth.service';
import { useToast } from '@/composables/useToast';
import { resolveMediaUrl } from '@/utils/url';
import ProfileHeroBanner from '@/components/settings/ProfileHeroBanner.vue';
import ChangePasswordCard from '@/components/settings/ChangePasswordCard.vue';
import EditUsernameModal from '@/components/settings/EditUsernameModal.vue';

const authStore = useAuthStore();
const { showToast } = useToast();

const isEditUsernameModalOpen = ref(false);
const isUploadingAvatar = ref(false);

const userName = computed(() => authStore.user?.username || 'Admin');
const userEmail = computed(() => authStore.user?.email || '');
const userInitial = computed(() => userName.value.charAt(0).toUpperCase());
const userAvatarUrl = computed(() => resolveMediaUrl(authStore.user?.avatar));

function handleUsernameUpdated({ admin, message }) {
  if (admin) authStore.setUser(admin);
  isEditUsernameModalOpen.value = false;
  showToast(message || 'Username updated successfully!', 'success', 4000);
}

async function handleAvatarUpload(file) {
  isUploadingAvatar.value = true;
  try {
    const res = await authService.uploadAvatar(file);
    if (res.data?.success) {
      if (res.data.admin) authStore.setUser(res.data.admin);
      showToast(res.data.message || 'Avatar uploaded successfully!', 'success', 4000);
    } else {
      showToast(res.data?.message || 'Failed to upload avatar', 'danger', 4000);
    }
  } catch (err) {
    showToast(err.response?.data?.message || 'Failed to upload avatar', 'danger', 4000);
  } finally {
    isUploadingAvatar.value = false;
  }
}
</script>

<style scoped>
.settings-wrap {
  max-width: 1100px;
  margin: 0 auto;
}

.section-title {
  font-size: 22px;
  letter-spacing: -0.4px;
  color: #0f172a;
}

.bento-grid {
  display: flex;
  flex-direction: column;
}

.bento-row-main {
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
}

@media (max-width: 767px) {
  .bento-row-main {
    flex-direction: column;
  }
}
</style>
