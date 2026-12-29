<template>
  <form @submit.prevent="handleResetPassword">
    <BaseInput
      id="newPassword"
      v-model="passwords.newPassword"
      type="password"
      label="NEW PASSWORD"
      placeholder="••••••••••••"
      is-password
      autocomplete="new-password"
      required
      :has-error="hasError"
      @input="handleNewPasswordInput"
    >
      <template #prefix>
        <svg class="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      </template>
    </BaseInput>

    <BaseInput
      id="confirmPassword"
      v-model="passwords.confirmPassword"
      type="password"
      label="CONFIRM NEW PASSWORD"
      placeholder="••••••••••••"
      is-password
      autocomplete="new-password"
      required
      :has-error="showConfirmError"
      @input="handleConfirmInput"
      @blur="handleConfirmBlur"
    >
      <template #prefix>
        <svg class="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      </template>
    </BaseInput>

    <BaseButton
      type="submit"
      :loading="isLoading"
      variant="primary"
      :block="true"
      class="mt-2"
      :disabled="!canSubmit"
    >
      Reset Password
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
import { ref, reactive, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import { authService } from '@/services/auth.service';
import { useToast } from '@/composables/useToast';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseButton from '@/components/base/BaseButton.vue';

const router = useRouter();
const authStore = useAuthStore();
const { showToast } = useToast();

const resetToken = ref('');
const passwords = reactive({
  newPassword: '',
  confirmPassword: ''
});

const isLoading = ref(false);
const hasError = ref(false);
const errorMessage = ref('');
const isConfirmBlurred = ref(false);

onMounted(() => {
  const savedToken = sessionStorage.getItem('reset_token');
  if (!savedToken) {
    router.replace('/verify-email');
    return;
  }
  resetToken.value = savedToken;
});

const isMinLength = computed(() => passwords.newPassword.length >= 6);
const passwordsMatch = computed(
  () => passwords.newPassword.length > 0 && passwords.newPassword === passwords.confirmPassword
);

const showConfirmError = computed(() => {
  if (hasError.value) return true;
  if (!passwords.confirmPassword || passwordsMatch.value) return false;

  const fullLengthReached =
    passwords.newPassword.length > 0 &&
    passwords.confirmPassword.length >= passwords.newPassword.length;

  return isConfirmBlurred.value || fullLengthReached;
});

const canSubmit = computed(() => isMinLength.value && passwordsMatch.value);

function clearError() {
  if (hasError.value) {
    hasError.value = false;
    errorMessage.value = '';
  }
}

function handleConfirmBlur() {
  if (passwords.confirmPassword) {
    isConfirmBlurred.value = true;
  }
}

function handleConfirmInput() {
  clearError();
  if (passwords.confirmPassword.length < passwords.newPassword.length) {
    isConfirmBlurred.value = false;
  }
}

function handleNewPasswordInput() {
  clearError();
  if (passwords.confirmPassword.length < passwords.newPassword.length) {
    isConfirmBlurred.value = false;
  }
}

async function handleResetPassword() {
  if (!canSubmit.value) return;

  isLoading.value = true;
  hasError.value = false;
  errorMessage.value = '';

  try {
    const response = await authService.resetPassword(
      {
        newPassword: passwords.newPassword,
        confirmPassword: passwords.confirmPassword,
        token: resetToken.value,
        resetToken: resetToken.value
      },
      resetToken.value
    );

    if (response.data?.success) {
      sessionStorage.removeItem('reset_token');
      sessionStorage.removeItem('reset_email');
      sessionStorage.removeItem('otp_expires_at');

      if (response.data.token) authStore.setToken(response.data.token);
      if (response.data.admin) authStore.setUser(response.data.admin);

      showToast('Password reset successfully! Welcome back.', 'success');
      router.replace('/contacts');
    } else {
      hasError.value = true;
      errorMessage.value = response.data?.message || 'Failed to reset password.';
    }
  } catch (err) {
    hasError.value = true;
    errorMessage.value =
      err.response?.data?.message || 'Failed to reset password. Please try again.';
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
