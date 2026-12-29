import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';

const routes = [
  {
    path: '/',
    redirect: '/contacts'
  },
  {
    path: '/dashboard',
    redirect: '/contacts'
  },
  {
    path: '/forgot-password',
    redirect: '/verify-email'
  },
  {
    path: '/profile',
    redirect: '/settings'
  },
  {
    path: '/',
    component: () => import('@/layouts/AuthLayout.vue'),
    meta: { guestOnly: true },
    children: [
      {
        path: 'login',
        name: 'Login',
        component: () => import('@/views/auth/LoginView.vue')
      },
      {
        path: 'verify-email',
        name: 'VerifyEmail',
        component: () => import('@/views/auth/VerifyEmailView.vue')
      },
      {
        path: 'verify-otp',
        name: 'VerifyOtp',
        component: () => import('@/views/auth/VerifyOtpView.vue')
      },
      {
        path: 'reset-password',
        name: 'ResetPassword',
        component: () => import('@/views/auth/ResetPasswordView.vue')
      }
    ]
  },
  {
    path: '/',
    component: () => import('@/layouts/AppLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: 'contacts',
        name: 'Contacts',
        component: () => import('@/views/contacts/ContactsView.vue'),
        meta: { navKey: 'contacts', title: 'Contacts' }
      },
      {
        path: 'broadcast',
        name: 'Broadcast',
        component: () => import('@/views/broadcast/BroadcastView.vue'),
        meta: { navKey: 'broadcast', title: 'Broadcast' }
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('@/views/settings/SettingsView.vue'),
        meta: { navKey: 'settings', title: 'Settings' }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFoundView.vue')
  }
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
});

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  const isAuthenticated = authStore.isAuthenticated;
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth);
  const guestOnly = to.matched.some((record) => record.meta.guestOnly);

  if (requiresAuth && !isAuthenticated) {
    next('/login');
  } else if (guestOnly && isAuthenticated) {
    next('/contacts');
  } else {
    next();
  }
});

export default router;
