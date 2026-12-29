<template>
  <router-view />
  <BaseToast
    v-model="toastState.visible"
    :message="toastState.message"
    :type="toastState.type"
    :duration="toastState.duration"
    :position="toastState.position"
  />
</template>

<script setup>
import BaseToast from '@/components/base/BaseToast.vue';
import { useToast } from '@/composables/useToast';

const { toastState } = useToast();
</script>
