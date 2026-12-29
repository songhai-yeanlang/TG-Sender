<template>
  <form @submit.prevent="handleSendOtp">
    <BaseInput
      id="email"
      v-model="email"
      type="email"
      label="EMAIL"
      placeholder="admin@telegram.autosender"
      autocomplete="email"
      required
      :has-error="hasError"
      @input="clearError"
    >
      <template #prefix>
        <svg class="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect width="20" height="16" x="2" y="4" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      </template>
    </BaseInput>

    <BaseButton type="submit" :loading="isLoading" variant="primary" :block="true" class="mt-2">
      Send Verification Code
    </BaseButton>

    <div v-if="errorMessage" class="error-message-text text-danger text-center small mt-3 fw-semibold">
      {{ errorMessage }}
    </div>

    <div class="text-center mt-3">
      <router-link to="/login" class="auth-link text-decoration-none small">
        Back to Sign In
      </router-link>
    </div>
  </form>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { authService } from '@/services/auth.service';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseButton from '@/components/base/BaseButton.vue';

const router = useRouter();

const email = ref(sessionStorage.getItem('reset_email') || '');
const isLoading = ref(false);
const hasError = ref(false);
const errorMessage = ref('');

function clearError() {
  if (hasError.value) {
    hasError.value = false;
    errorMessage.value = '';
  }
}

async function handleSendOtp() {
  if (!email.value) return;

  isLoading.value = true;
  hasError.value = false;
  errorMessage.value = '';

  try {
    const trimmedEmail = email.value.trim();
    const response = await authService.forgotPassword({ email: trimmedEmail });

    if (response.data?.success) {
      sessionStorage.setItem('reset_email', trimmedEmail);
      sessionStorage.setItem('otp_expires_at', (Date.now() + 60 * 1000).toString());
      router.push('/verify-otp');
    } else {
      hasError.value = true;
      errorMessage.value = response.data?.message || 'Failed to send verification code.';
    }
  } catch (err) {
    hasError.value = true;
    errorMessage.value =
      err.response?.data?.message || 'An error occurred. Please check your email and try again.';
  } finally {
    isLoading.value = false;
  }
}
</script>

<style scoped>
.field-icon {
  width: 18px;
  height: 18px;
}

.auth-link {
  color: #24a1de;
  transition: color 0.2s ease;
}

.auth-link:hover {
  color: #1a8cc4;
  text-decoration: underline !important;
}

.error-message-text {
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
