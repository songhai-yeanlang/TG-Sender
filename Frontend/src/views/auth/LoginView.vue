<template>
  <form @submit.prevent="handleLogin">
    <BaseInput
      id="identifier"
      v-model="form.identifier"
      label="EMAIL"
      placeholder="admin@telegram.autosender"
      autocomplete="username"
      required
      :has-error="hasLoginError"
      @input="onInputChange"
    >
      <template #prefix>
        <svg class="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect width="20" height="16" x="2" y="4" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      </template>
    </BaseInput>

    <BaseInput
      id="password"
      v-model="form.password"
      type="password"
      label="PASSWORD"
      placeholder="••••••••••••"
      is-password
      autocomplete="current-password"
      required
      :has-error="hasLoginError"
      @input="onInputChange"
    >
      <template #prefix>
        <svg class="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      </template>
    </BaseInput>

    <div class="d-flex align-items-center justify-content-between my-3 flex-wrap gap-2">
      <div class="form-check d-inline-flex align-items-center mb-0">
        <input
          id="remember-device"
          v-model="form.rememberMe"
          type="checkbox"
          class="form-check-input mt-0 me-2"
        />
        <label for="remember-device" class="form-check-label user-select-none text-secondary small">
          Remember Me
        </label>
      </div>
      <router-link to="/verify-email" class="auth-link text-decoration-none small">
        Forgot Password?
      </router-link>
    </div>

    <BaseButton type="submit" :loading="isLoading" variant="primary" :block="true">
      Sign In to Dashboard
    </BaseButton>

    <div v-if="errorMessage" class="error-message-text text-danger text-center small mt-3 fw-semibold">
      {{ errorMessage }}
    </div>
  </form>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import { authService } from '@/services/auth.service';
import { useToast } from '@/composables/useToast';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseButton from '@/components/base/BaseButton.vue';

const router = useRouter();
const authStore = useAuthStore();
const { showToast } = useToast();

const form = reactive({
  identifier: '',
  password: '',
  rememberMe: false
});

const isLoading = ref(false);
const hasLoginError = ref(false);
const errorMessage = ref('');

onMounted(() => {
  localStorage.removeItem('login_saved_password');

  if (localStorage.getItem('login_remember_me') === 'true') {
    form.rememberMe = true;
    form.identifier = localStorage.getItem('login_saved_identifier') || '';
  }
});

function onInputChange() {
  if (hasLoginError.value) {
    hasLoginError.value = false;
    errorMessage.value = '';
  }
}

async function handleLogin() {
  isLoading.value = true;
  hasLoginError.value = false;
  errorMessage.value = '';

  try {
    const response = await authService.login({
      identifier: form.identifier.trim(),
      password: form.password
    });

    if (response.data?.data) {
      const { token, admin } = response.data.data;
      authStore.setToken(token);
      authStore.setUser(admin);

      if (form.rememberMe) {
        localStorage.setItem('login_remember_me', 'true');
        localStorage.setItem('login_saved_identifier', form.identifier.trim());
      } else {
        localStorage.removeItem('login_remember_me');
        localStorage.removeItem('login_saved_identifier');
      }
      localStorage.removeItem('login_saved_password');

      showToast('Login successful! Welcome back.', 'success');
      router.push('/contacts');
    }
  } catch (err) {
    hasLoginError.value = true;
    errorMessage.value = err.response?.data?.message || 'Invalid email or password';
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
