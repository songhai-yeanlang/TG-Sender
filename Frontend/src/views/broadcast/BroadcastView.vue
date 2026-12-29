<template>
  <div>
    <div class="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-4">
      <div>
        <h1 class="page-title h3 fw-bold text-dark mb-1">Broadcast</h1>
        <p class="text-secondary small mb-0">
          Compose and dispatch auto-messages to targeted contacts with safe delay protection.
        </p>
      </div>
    </div>

    <div class="row g-4">
      <div class="col-lg-7 col-xl-7 d-flex flex-column gap-4">
        <BroadcastComposer
          v-model:message-text="messageText"
          v-model:scheduled-at="scheduledAt"
          :image-preview="imagePreview"
          :has-image="Boolean(imageFile)"
          :scheduled-display="formattedScheduledAt"
          :min-date-time="minDateTime"
          :can-send="canSendBroadcast"
          :is-sending="isSending"
          :is-scheduling="isScheduling"
          @image-change="handleImageChange"
          @clear-image="clearImage"
          @clear-all="clearComposer"
          @send-now="openConfirmModal"
          @schedule-confirm="openScheduleConfirmModal"
        />

        <TelegramPreviewCard
          :message-text="messageText"
          :image-preview="imagePreview"
          :current-time="currentTime"
        />

        <ScheduledBroadcastList
          :jobs="broadcastStore.scheduledJobs"
          :is-loading="broadcastStore.isLoadingScheduled"
          :deleting-job-id="deletingJobId"
          @refresh="loadScheduledJobs"
          @delete="handleDeleteScheduledJob"
        />
      </div>

      <div class="col-lg-5 col-xl-5 d-flex flex-column">
        <RecipientSelector
          v-model:selected-ids="selectedContactIds"
          :contacts="contactsStore.contacts"
          :is-loading="contactsStore.isLoading"
        />
      </div>
    </div>

    <BroadcastConfirmModals
      :send-modal-open="isConfirmModalOpen"
      :schedule-modal-open="isScheduleConfirmModalOpen"
      :recipient-count="selectedContactIds.length"
      :estimated-time="estimatedTime"
      :scheduled-display="formattedScheduledAt"
      :has-image="Boolean(imageFile)"
      :has-message="Boolean(messageText.trim())"
      :is-sending="isSending"
      :is-scheduling="isScheduling"
      @close-send="isConfirmModalOpen = false"
      @confirm-send="executeBroadcast"
      @close-schedule="isScheduleConfirmModalOpen = false"
      @confirm-schedule="executeScheduleBroadcast"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useContactsStore } from '@/stores/contacts.store';
import { useBroadcastStore } from '@/stores/broadcast.store';
import { useToast } from '@/composables/useToast';
import BroadcastComposer from '@/components/broadcast/BroadcastComposer.vue';
import TelegramPreviewCard from '@/components/broadcast/TelegramPreviewCard.vue';
import ScheduledBroadcastList from '@/components/broadcast/ScheduledBroadcastList.vue';
import RecipientSelector from '@/components/broadcast/RecipientSelector.vue';
import BroadcastConfirmModals from '@/components/broadcast/BroadcastConfirmModals.vue';

const contactsStore = useContactsStore();
const broadcastStore = useBroadcastStore();
const { showToast } = useToast();

const messageText = ref('');
const imageFile = ref(null);
const imagePreview = ref(null);
const selectedContactIds = ref([]);
const scheduledAt = ref('');

const isSending = ref(false);
const isScheduling = ref(false);
const isConfirmModalOpen = ref(false);
const isScheduleConfirmModalOpen = ref(false);
const deletingJobId = ref(null);

let broadcastPollInterval = null;

const currentTime = computed(() =>
  new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
);

const estimatedTime = computed(() => {
  const mins = Math.ceil((selectedContactIds.value.length * 17.5) / 60);
  return mins > 0 ? mins : 1;
});

const minDateTime = computed(() => {
  const d = new Date(Date.now() + 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
});

const formattedScheduledAt = computed(() => {
  if (!scheduledAt.value) return '';
  return new Date(scheduledAt.value).toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
});

const canSendBroadcast = computed(
  () => (messageText.value.trim().length > 0 || imageFile.value !== null) && selectedContactIds.value.length > 0
);

function revokeImagePreview() {
  if (imagePreview.value) {
    URL.revokeObjectURL(imagePreview.value);
    imagePreview.value = null;
  }
}

function handleImageChange(file) {
  revokeImagePreview();
  imageFile.value = file;
  imagePreview.value = URL.createObjectURL(file);
}

function clearImage() {
  imageFile.value = null;
  revokeImagePreview();
}

function clearComposer() {
  messageText.value = '';
  clearImage();
}

function stopBroadcastPolling() {
  if (broadcastPollInterval) {
    clearInterval(broadcastPollInterval);
    broadcastPollInterval = null;
  }
}

function startBroadcastPolling() {
  stopBroadcastPolling();
  broadcastPollInterval = setInterval(async () => {
    try {
      const running = await broadcastStore.fetchStatus();
      await contactsStore.fetchContacts(false);
      if (!running) stopBroadcastPolling();
    } catch {
      stopBroadcastPolling();
    }
  }, 4000);
}

async function loadScheduledJobs() {
  try {
    await broadcastStore.fetchScheduledJobs();
  } catch (error) {
    showToast(error.response?.data?.message || 'Failed to load scheduled broadcasts', 'danger', 4000);
  }
}

async function handleDeleteScheduledJob(id) {
  deletingJobId.value = id;
  try {
    const res = await broadcastStore.deleteScheduledJob(id);
    if (res?.success) {
      showToast('Scheduled broadcast deleted successfully!', 'success', 4000);
    } else {
      showToast(res?.message || 'Failed to delete schedule', 'danger', 4000);
    }
  } catch (error) {
    showToast(error.response?.data?.message || 'Error deleting schedule', 'danger', 4000);
  } finally {
    deletingJobId.value = null;
  }
}

function openConfirmModal() {
  if (!canSendBroadcast.value) return;
  isConfirmModalOpen.value = true;
}

function openScheduleConfirmModal() {
  if (!canSendBroadcast.value) {
    showToast('Please enter a message or image, and select at least one contact.', 'danger', 4000);
    return;
  }
  if (!scheduledAt.value) {
    showToast('Please select a date and time to schedule.', 'danger', 4000);
    return;
  }
  if (new Date(scheduledAt.value) <= new Date()) {
    showToast('Scheduled time must be in the future.', 'danger', 4000);
    return;
  }
  isScheduleConfirmModalOpen.value = true;
}

async function executeBroadcast() {
  isSending.value = true;
  try {
    const res = await broadcastStore.startBroadcast({
      message: messageText.value.trim(),
      contactIds: selectedContactIds.value,
      imageFile: imageFile.value
    });

    if (res?.success) {
      isConfirmModalOpen.value = false;
      showToast(res.message || 'Broadcast started!', 'success', 4000);
      clearComposer();
      selectedContactIds.value = [];
      startBroadcastPolling();
    } else {
      showToast(res?.message || 'Failed to start broadcast', 'danger', 4000);
    }
  } catch (error) {
    showToast(error.response?.data?.message || 'Error triggering broadcast', 'danger', 4000);
  } finally {
    isSending.value = false;
  }
}

async function executeScheduleBroadcast() {
  isScheduling.value = true;
  try {
    const res = await broadcastStore.scheduleBroadcast({
      message: messageText.value.trim(),
      contactIds: selectedContactIds.value,
      scheduledAt: new Date(scheduledAt.value).toISOString(),
      imageFile: imageFile.value
    });

    if (res?.success) {
      isScheduleConfirmModalOpen.value = false;
      showToast('Broadcast scheduled successfully!', 'success', 4000);
      clearComposer();
      selectedContactIds.value = [];
      scheduledAt.value = '';
    } else {
      showToast(res?.message || 'Failed to schedule broadcast', 'danger', 4000);
    }
  } catch (error) {
    showToast(error.response?.data?.message || 'Error scheduling broadcast', 'danger', 4000);
  } finally {
    isScheduling.value = false;
  }
}

onMounted(async () => {
  try {
    await contactsStore.fetchContacts(true);
  } catch (error) {
    showToast(error.response?.data?.message || 'Failed to load contacts', 'danger', 4000);
  }
  await loadScheduledJobs();
  try {
    const running = await broadcastStore.fetchStatus();
    if (running) startBroadcastPolling();
  } catch {
    // Ignore initial status poll errors
  }
});

onUnmounted(() => {
  stopBroadcastPolling();
  revokeImagePreview();
});
</script>

<style scoped>
.page-title {
  color: #0f172a;
  letter-spacing: -0.3px;
}
</style>
