import { defineStore } from 'pinia';
import { ref } from 'vue';
import { broadcastService } from '@/services/broadcast.service';

export const useBroadcastStore = defineStore('broadcast', () => {
  const scheduledJobs = ref([]);
  const isLoadingScheduled = ref(false);
  const isBroadcasting = ref(false);

  async function fetchStatus() {
    const response = await broadcastService.getStatus();
    isBroadcasting.value = Boolean(response.data?.isBroadcasting);
    return isBroadcasting.value;
  }

  async function fetchScheduledJobs() {
    isLoadingScheduled.value = true;
    try {
      const response = await broadcastService.getScheduled();
      if (response.data?.success) {
        scheduledJobs.value = response.data.data || [];
      }
      return response.data;
    } finally {
      isLoadingScheduled.value = false;
    }
  }

  async function startBroadcast(payload) {
    const response = await broadcastService.start(payload);
    if (response.data?.success) {
      isBroadcasting.value = true;
    }
    return response.data;
  }

  async function scheduleBroadcast(payload) {
    const response = await broadcastService.schedule(payload);
    if (response.data?.success) {
      await fetchScheduledJobs();
    }
    return response.data;
  }

  async function deleteScheduledJob(id) {
    const response = await broadcastService.deleteScheduled(id);
    if (response.data?.success) {
      scheduledJobs.value = scheduledJobs.value.filter((job) => job.id !== id);
    }
    return response.data;
  }

  return {
    scheduledJobs,
    isLoadingScheduled,
    isBroadcasting,
    fetchStatus,
    fetchScheduledJobs,
    startBroadcast,
    scheduleBroadcast,
    deleteScheduledJob
  };
});
