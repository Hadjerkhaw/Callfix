import { ref, computed } from 'vue';
import { apiFetch, getToken, setToken } from '../lib/api';

const user = ref(null);
const loading = ref(false);
const initialized = ref(false);
const authError = ref('');

let initPromise = null;

export async function initAuth() {
  if (initialized.value) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const token = getToken();
    if (!token) {
      user.value = null;
      initialized.value = true;
      return;
    }

    try {
      const data = await apiFetch('/api/auth/me');
      user.value = data.user || null;
    } catch {
      setToken(null);
      user.value = null;
    } finally {
      initialized.value = true;
    }
  })();

  return initPromise;
}

export function useAuth() {
  const isAuthenticated = computed(() => Boolean(user.value));
  const isAdmin = computed(() => user.value?.role === 'admin');
  const profile = computed(() => user.value);
  const displayName = computed(() => {
    if (user.value?.first_name || user.value?.last_name) {
      return `${user.value.first_name || ''} ${user.value.last_name || ''}`.trim();
    }
    return user.value?.email || '';
  });

  async function signIn(email, password) {
    loading.value = true;
    authError.value = '';
    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setToken(data.token);
      user.value = data.user;
      return data;
    } catch (err) {
      authError.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function signUp({ firstName, lastName, email, password }) {
    loading.value = true;
    authError.value = '';
    try {
      const data = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ firstName, lastName, email, password }),
      });
      setToken(data.token);
      user.value = data.user;
      return data;
    } catch (err) {
      authError.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function forgotPassword(email) {
    loading.value = true;
    authError.value = '';
    try {
      return await apiFetch('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
    } catch (err) {
      authError.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function resetPasswordWithToken(token, newPassword) {
    loading.value = true;
    authError.value = '';
    try {
      return await apiFetch('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword }),
      });
    } catch (err) {
      authError.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function updatePassword(newPassword, currentPassword = '') {
    loading.value = true;
    authError.value = '';
    try {
      return await apiFetch('/api/auth/password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
    } catch (err) {
      authError.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function updateProfile({ first_name, last_name, phone }) {
    loading.value = true;
    authError.value = '';
    try {
      const data = await apiFetch('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({ first_name, last_name, phone }),
      });
      user.value = data.user;
      return data.user;
    } catch (err) {
      authError.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function signOut() {
    setToken(null);
    user.value = null;
  }

  return {
    user,
    profile,
    loading,
    initialized,
    authError,
    isAuthenticated,
    isAdmin,
    displayName,
    initAuth,
    signIn,
    signUp,
    forgotPassword,
    resetPasswordWithToken,
    updatePassword,
    updateProfile,
    signOut,
  };
}
