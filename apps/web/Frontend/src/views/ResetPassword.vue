<template>
  <div class="auth-container">
    <div class="auth-card">
      <div class="logo-container">
        <div class="logo">
          <img src="../assets/images/logoblue.png" alt="logo" class="logo-img" />
        </div>
      </div>

      <div class="form-container">
        <form class="carry" @submit.prevent="handleUpdatePassword">
          <h2 class="form-title">NOUVEAU MOT DE PASSE</h2>

          <div v-if="errorMsg" class="alert error">{{ errorMsg }}</div>
          <div v-if="successMsg" class="alert success">{{ successMsg }}</div>

          <div class="form-group">
            <label for="newPassword">NOUVEAU MOT DE PASSE</label>
            <input
              type="password"
              id="newPassword"
              v-model="newPassword"
              minlength="6"
              required
            />
          </div>

          <div class="form-group">
            <label for="confirmPassword">CONFIRMER LE MOT DE PASSE</label>
            <input
              type="password"
              id="confirmPassword"
              v-model="confirmPassword"
              minlength="6"
              required
            />
          </div>

          <button type="submit" class="auth-button" :disabled="loading">
            {{ loading ? 'MISE À JOUR...' : 'METTRE À JOUR' }}
          </button>
        </form>

        <div class="form-links">
          <router-link to="/signin" class="back-link">Retour à la connexion</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuth } from '../stores/auth';

const router = useRouter();
const route = useRoute();
const { updatePassword, resetPasswordWithToken, loading } = useAuth();

const newPassword = ref('');
const confirmPassword = ref('');
const errorMsg = ref('');
const successMsg = ref('');

async function handleUpdatePassword() {
  errorMsg.value = '';
  successMsg.value = '';

  if (newPassword.value.length < 6) {
    errorMsg.value = 'Le mot de passe doit contenir au moins 6 caractères.';
    return;
  }
  if (newPassword.value !== confirmPassword.value) {
    errorMsg.value = 'Les mots de passe ne correspondent pas.';
    return;
  }

  try {
    const token = typeof route.query.token === 'string' ? route.query.token : null;
    if (token) {
      await resetPasswordWithToken(token, newPassword.value);
    } else {
      await updatePassword(newPassword.value);
    }
    successMsg.value = 'Mot de passe mis à jour avec succès ! Redirection...';
    setTimeout(() => router.push(token ? '/signin' : '/home'), 1500);
  } catch (err) {
    errorMsg.value = err.message || 'Impossible de mettre à jour le mot de passe.';
  }
}
</script>

<style scoped>
.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f5f5f5;
  padding: 16px;
}

.auth-card {
  width: 100%;
  max-width: 400px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.logo-container {
  width: 100%;
  background-color: #0e4c73;
  padding: 30px 0;
  display: flex;
  justify-content: center;
}

.logo {
  width: 70px;
  height: 70px;
  background-color: white;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.form-container {
  padding: 20px;
}

.carry {
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.12);
}

.form-title {
  text-align: center;
  margin-bottom: 20px;
  color: #333;
}

.form-group {
  display: flex;
  flex-direction: column;
  margin-bottom: 15px;
}

.form-group label {
  text-align: left;
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}

.form-group input {
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.auth-button {
  width: 100%;
  padding: 10px;
  background-color: #0e4c73;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.form-links {
  margin-top: 16px;
  text-align: center;
}

.back-link {
  color: #0e4c73;
  font-size: 13px;
  text-decoration: none;
}

.alert {
  padding: 10px;
  border-radius: 4px;
  font-size: 13px;
  margin-bottom: 12px;
  text-align: left;
}

.alert.error {
  background: #fee2e2;
  color: #991b1b;
}

.alert.success {
  background: #dcfce7;
  color: #166534;
}
</style>
