<template>
  <div class="bento-tile bento-tile-wide w-100">
    <div class="d-flex align-items-center gap-2 mb-4">
      <div class="section-icon-box">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      </div>
      <div>
        <h2 class="section-heading mb-0">Change Password</h2>
        <p class="section-subtext mb-0">Update your authentication credentials.</p>
      </div>
    </div>

    <form @submit.prevent="handleChangePassword">
      <!-- Current Password -->
      <div class="mb-3">
        <label class="field-label">Current Password</label>
        <div class="field-wrap" :class="{ 'field-error': hasPasswordError && passwordForm.oldPassword }">
          <span class="field-prefix">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </span>
          <input
            v-model="passwordForm.oldPassword"
            :type="showOldPassword ? 'text' : 'password'"
            class="field-input"
            placeholder="Enter current password"
            autocomplete="current-password"
            @input="clearPasswordError"
          />
          <button type="button" class="field-eye" tabindex="-1" @click="showOldPassword = !showOldPassword">
            <svg v-if="!showOldPassword" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
              <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
              <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
              <line x1="2" x2="22" y1="2" y2="22" />
            </svg>
            <svg v-else width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>
        </div>
      </div>

      <!-- New + Confirm -->
      <div class="row g-3 mb-3">
        <div class="col-sm-6">
          <label class="field-label">New Password</label>
          <div class="field-wrap">
            <span class="field-prefix">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </span>
            <input
              v-model="passwordForm.newPassword"
              :type="showNewPassword ? 'text' : 'password'"
              class="field-input"
              placeholder="Min. 6 characters"
              autocomplete="new-password"
              @input="handleNewPasswordInput"
            />
            <button type="button" class="field-eye" tabindex="-1" @click="showNewPassword = !showNewPassword">
              <svg v-if="!showNewPassword" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                <line x1="2" x2="22" y1="2" y2="22" />
              </svg>
              <svg v-else width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </button>
          </div>
        </div>

        <div class="col-sm-6">
          <label class="field-label">Confirm Password</label>
          <div class="field-wrap" :class="{ 'field-error': showConfirmError }">
            <span class="field-prefix">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </span>
            <input
              v-model="passwordForm.confirmPassword"
              :type="showConfirmPassword ? 'text' : 'password'"
              class="field-input"
              placeholder="Repeat new password"
              autocomplete="new-password"
              @input="handleConfirmInput"
              @blur="handleConfirmBlur"
            />
            <button type="button" class="field-eye" tabindex="-1" @click="showConfirmPassword = !showConfirmPassword">
              <svg v-if="!showConfirmPassword" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                <line x1="2" x2="22" y1="2" y2="22" />
              </svg>
              <svg v-else width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Strength Bar -->
      <div v-if="passwordForm.newPassword" class="mb-3">
        <div class="d-flex justify-content-between align-items-center mb-1">
          <span class="x-small text-secondary">Password strength</span>
          <span class="x-small fw-bold" :style="{ color: strength.color }">{{ strength.label }}</span>
        </div>
        <div class="strength-track">
          <div class="strength-fill" :class="strength.cls" :style="{ width: strength.pct + '%' }"></div>
        </div>
      </div>

      <!-- Error Banner -->
      <div v-if="errorMessage" class="error-banner mb-3">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        {{ errorMessage }}
      </div>

      <!-- Submit Row -->
      <div class="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 pt-3">
        <div class="d-flex align-items-center gap-2 text-secondary" style="font-size: 12.5px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          Encrypted &amp; securely stored
        </div>

        <button type="submit" class="btn-save" :disabled="!canSubmit || isUpdating">
          <span v-if="isUpdating" class="spinner-border spinner-border-sm me-1"></span>
          <svg v-else width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
            <polyline points="17 21 17 13 7 13 7 21" />
            <polyline points="7 3 7 8 15 8" />
          </svg>
          Update Password
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { authService } from '@/services/auth.service';
import { useToast } from '@/composables/useToast';

const { showToast } = useToast();

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
});

const showOldPassword = ref(false);
const showNewPassword = ref(false);
const showConfirmPassword = ref(false);
const isUpdating = ref(false);
const hasPasswordError = ref(false);
const errorMessage = ref('');
const isConfirmBlurred = ref(false);

const isMinLength = computed(() => passwordForm.newPassword.length >= 6);
const passwordsMatch = computed(
  () => passwordForm.newPassword.length > 0 && passwordForm.newPassword === passwordForm.confirmPassword
);
const canSubmit = computed(() => passwordForm.oldPassword.length > 0 && isMinLength.value && passwordsMatch.value);

const strength = computed(() => {
  const p = passwordForm.newPassword;
  if (!p) return { label: '', pct: 0, color: '#e2e8f0', cls: '' };
  let score = 0;
  if (p.length >= 6) score++;
  if (p.length >= 10) score++;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) score++;
  if (/[0-9]/.test(p) || /[^A-Za-z0-9]/.test(p)) score++;
  if (score === 1) return { label: 'Weak', pct: 25, color: '#ef4444', cls: 'sfill-weak' };
  if (score === 2) return { label: 'Fair', pct: 50, color: '#f59e0b', cls: 'sfill-fair' };
  if (score === 3) return { label: 'Good', pct: 75, color: '#0ea5e9', cls: 'sfill-good' };
  return { label: 'Strong', pct: 100, color: '#10b981', cls: 'sfill-strong' };
});

const showConfirmError = computed(() => {
  if (!passwordForm.confirmPassword || passwordsMatch.value) return false;
  const fullLengthReached =
    passwordForm.newPassword.length > 0 &&
    passwordForm.confirmPassword.length >= passwordForm.newPassword.length;
  return isConfirmBlurred.value || fullLengthReached;
});

function clearPasswordError() {
  if (hasPasswordError.value) {
    hasPasswordError.value = false;
    errorMessage.value = '';
  }
}

function handleConfirmBlur() {
  if (passwordForm.confirmPassword) isConfirmBlurred.value = true;
}

function handleConfirmInput() {
  clearPasswordError();
  if (passwordForm.confirmPassword.length < passwordForm.newPassword.length) {
    isConfirmBlurred.value = false;
  }
}

function handleNewPasswordInput() {
  clearPasswordError();
  if (passwordForm.confirmPassword.length < passwordForm.newPassword.length) {
    isConfirmBlurred.value = false;
  }
}

async function handleChangePassword() {
  if (!canSubmit.value) return;

  isUpdating.value = true;
  hasPasswordError.value = false;
  errorMessage.value = '';

  try {
    const res = await authService.changePassword({
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword
    });

    if (res.data?.success) {
      showToast('Password updated successfully!', 'success', 4000);
      passwordForm.oldPassword = '';
      passwordForm.newPassword = '';
      passwordForm.confirmPassword = '';
      isConfirmBlurred.value = false;
    } else {
      hasPasswordError.value = true;
      errorMessage.value = res.data?.message || 'Failed to update password';
    }
  } catch (err) {
    hasPasswordError.value = true;
    errorMessage.value = err.response?.data?.message || 'Incorrect current password or invalid input';
  } finally {
    isUpdating.value = false;
  }
}
</script>

<style scoped>
.x-small {
  font-size: 11.5px;
}

.bento-tile {
  background: #ffffff;
  border: 1.5px solid #edf2f7;
  border-radius: 18px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.03);
  transition: box-shadow 0.2s ease;
}

.bento-tile:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
}

.bento-tile-wide {
  flex: 1 1 580px;
  min-width: 0;
}

.section-icon-box {
  width: 38px;
  height: 38px;
  background: #e0f2fe;
  color: #0ea5e9;
  border-radius: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.section-heading {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
}

.section-subtext {
  font-size: 12.5px;
  color: #64748b;
}

.field-label {
  display: block;
  font-size: 13.5px;
  font-weight: 600;
  color: #334155;
  margin-bottom: 7px;
}

.field-wrap {
  display: flex;
  align-items: center;
  background: #ffffff;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  height: 48px;
  transition: all 0.2s ease;
}

.field-wrap:focus-within {
  border-color: #0ea5e9;
  box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.14);
}

.field-wrap.field-error {
  border-color: #ef4444;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.12);
}

.field-prefix {
  padding: 0 10px 0 14px;
  color: #94a3b8;
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.field-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 14px;
  color: #0f172a;
  padding: 0;
  outline: none;
  box-shadow: none;
  min-width: 0;
}

.field-input::placeholder {
  color: #94a3b8;
}

.field-eye {
  background: transparent;
  border: none;
  padding: 0 14px;
  color: #94a3b8;
  cursor: pointer;
  display: flex;
  align-items: center;
  transition: color 0.15s ease;
  flex-shrink: 0;
}

.field-eye:hover {
  color: #475569;
}

.strength-track {
  background: #f1f5f9;
  border-radius: 10px;
  height: 5px;
  overflow: hidden;
}

.strength-fill {
  height: 100%;
  border-radius: 10px;
  transition: width 0.35s cubic-bezier(0.4, 0, 0.2, 1), background-color 0.35s ease;
}

.sfill-weak { background: #ef4444; }
.sfill-fair { background: #f59e0b; }
.sfill-good { background: #0ea5e9; }
.sfill-strong { background: #10b981; }

.error-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #ef4444;
  border-radius: 10px;
  padding: 10px 14px;
  font-size: 13.5px;
  font-weight: 500;
}

.btn-save {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #0ea5e9, #0284c7);
  color: #ffffff;
  border: none;
  border-radius: 11px;
  font-size: 14px;
  font-weight: 600;
  padding: 10px 22px;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(14, 165, 233, 0.3);
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.btn-save:hover:not(:disabled) {
  background: linear-gradient(135deg, #0284c7, #0369a1);
  box-shadow: 0 6px 20px rgba(14, 165, 233, 0.4);
  transform: translateY(-1px);
}

.btn-save:disabled {
  opacity: 0.55;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}
</style>
