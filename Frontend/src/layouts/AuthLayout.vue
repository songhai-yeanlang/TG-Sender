<template>
  <div class="auth-page container-fluid min-vh-100 d-flex align-items-center justify-content-center py-4">
    <div class="card border-0 shadow-sm mx-auto auth-card" style="max-width: 500px; width: 100%;">
      <div class="card-body p-4 p-sm-5">
        <div class="brand-header text-center mb-4">
          <img :src="logoUrl" alt="Telegram Auto Sender Logo" class="brand-logo mx-auto mb-3" />
          <h1 class="brand-title h4 fw-bold mb-0">Telegram Auto Sender</h1>
        </div>

        <router-view />

        <div class="text-center mt-4 small">
          <span class="text-secondary">Need help? Contact Me by </span>
          <a
            href="https://t.me/songhai_yeanlang"
            target="_blank"
            rel="noopener noreferrer"
            class="support-link text-decoration-none fw-semibold"
          >
            Telegram
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import logoUrl from '@/assets/images/logo.png';
</script>

<style scoped>
.auth-page {
  background-color: #f7f9fc;
}

.auth-card {
  border-radius: 26px;
  background-color: #ffffff;
  box-shadow: 0 16px 40px -10px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.03) !important;
}

@media (max-width: 576px) {
  .auth-card {
    border-radius: 20px;
  }
}

.brand-logo {
  width: 68px;
  height: 68px;
  object-fit: contain;
  display: block;
  filter: drop-shadow(0 8px 18px rgba(36, 161, 222, 0.35));
}

.brand-title {
  color: #1e293b;
  letter-spacing: -0.2px;
}

.support-link {
  color: #24a1de;
  transition: color 0.2s ease;
}

.support-link:hover {
  color: #1a8cc4;
  text-decoration: underline !important;
}
</style>
