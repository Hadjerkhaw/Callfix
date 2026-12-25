<template>
  <div class="auth-container">
    <div class="auth-card">
      <div class="logo-container">
        <div class="logo">
          <img src="../assets/images/logoblue.png" alt="logo" class="logo-img" />
        </div>
      </div>

      <div class="form-container">
        <form v-if="!showForgotPassword" class="carry" @submit.prevent="handleLogin">
          <h2 class="form-title">LOGIN</h2>

          <div v-if="errorMsg" class="alert error">{{ errorMsg }}</div>
          <div v-if="successMsg" class="alert success">{{ successMsg }}</div>

          <div class="form-group">
            <label for="email">EMAIL</label>
            <input
              type="email"
              id="email"
              v-model="loginForm.email"
              placeholder="user@domain.com"
              required
            />
          </div>

          <div class="form-group">
            <label for="password">PASSWORD</label>
            <input
              type="password"
              id="password"
              v-model="loginForm.password"
              required
            />
          </div>

          <button type="submit" class="auth-button" :disabled="loading">
            {{ loading ? 'CONNEXION...' : 'LOGIN' }}
          </button>
        </form>

        <form v-else class="carry" @submit.prevent="handleForgotPassword">
          <h2 class="form-title">MOT DE PASSE OUBLIÉ</h2>

          <div v-if="errorMsg" class="alert error">{{ errorMsg }}</div>
          <div v-if="successMsg" class="alert success">
            <p>{{ successMsg }}</p>
            <router-link
              v-if="devResetToken"
              :to="{ name: 'ResetPassword', query: { token: devResetToken } }"
              class="reset-dev-link"
            >
              Réinitialiser maintenant →
            </router-link>
          </div>

          <div class="form-group">
            <label for="resetEmail">EMAIL</label>
            <input
              type="email"
              id="resetEmail"
              v-model="resetEmail"
              placeholder="user@domain.com"
              required
            />
          </div>

          <button type="submit" class="auth-button" :disabled="loading">
            {{ loading ? 'ENVOI...' : 'ENVOYER LE LIEN' }}
          </button>
        </form>

        <div class="form-links">
          <a
            href="#"
            class="forgot-link"
            @click.prevent="toggleForgotPassword"
          >
            {{ showForgotPassword ? 'RETOUR À LA CONNEXION' : 'FORGOT PASSWORD?' }}
          </a>
          <p class="signup-text">
            Don't have an account?
            <router-link to="/signup">Sign up here</router-link>
          </p>
          <p class="signup-text" style="margin-top: 8px;">
            <router-link to="/home">← Retour à l'accueil</router-link>
          </p>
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
const { signIn, forgotPassword, loading } = useAuth();

const showForgotPassword = ref(false);
const resetEmail = ref('');
const devResetToken = ref('');
const errorMsg = ref('');
const successMsg = ref('');

const loginForm = ref({
  email: '',
  password: '',
});

function toggleForgotPassword() {
  showForgotPassword.value = !showForgotPassword.value;
  errorMsg.value = '';
  successMsg.value = '';
  devResetToken.value = '';
}

async function handleLogin() {
  errorMsg.value = '';
  successMsg.value = '';
  if (!loginForm.value.email || !loginForm.value.password) {
    errorMsg.value = 'Veuillez saisir votre email et votre mot de passe.';
    return;
  }
  try {
    await signIn(loginForm.value.email, loginForm.value.password);
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/home';
    router.push(redirect);
  } catch (err) {
    errorMsg.value = err.message || 'Échec de la connexion.';
  }
}

async function handleForgotPassword() {
  errorMsg.value = '';
  successMsg.value = '';
  devResetToken.value = '';
  if (!resetEmail.value) {
    errorMsg.value = 'Veuillez saisir votre adresse email.';
    return;
  }
  try {
    const res = await forgotPassword(resetEmail.value);
    successMsg.value = res.message || 'Demande envoyée.';
    if (res.devResetToken) {
      devResetToken.value = res.devResetToken;
    }
  } catch (err) {
    errorMsg.value = err.message || 'Impossible d\'envoyer la demande.';
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Hanuman&display=swap');

.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f5f5f5;
  font-family: 'Hanuman', serif;
  padding: 16px;
}

.auth-card {
  width: 100%;
  max-width: 400px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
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
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.641);
}

.logo-img {
  width: 44px;
  height: 44px;
  object-fit: contain;
}

.form-container {
  width: 100%;
  padding: 20px;
  box-sizing: border-box;
}

.carry {
  box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.195);
  padding: 20px;
  border-radius: 8px;
  background: white;
}

.form-title {
  text-align: center;
  margin-bottom: 20px;
  color: #333;
}

.alert {
  padding: 10px 12px;
  border-radius: 4px;
  font-size: 13px;
  margin-bottom: 14px;
  text-align: left;
}

.alert.error {
  background: #fee2e2;
  color: #991b1b;
  border: 1px solid #fecaca;
}

.alert.success {
  background: #dcfce7;
  color: #166534;
  border: 1px solid #bbf7d0;
}

.reset-dev-link {
  display: inline-block;
  margin-top: 6px;
  color: #0e4c73;
  font-weight: bold;
}

.form-group {
  display: flex;
  flex-direction: column;
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  text-align: left;
  font-weight: 500;
  margin-bottom: 0.25rem;
  font-size: 12px;
  color: #666;
}

.form-group input {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  box-sizing: border-box;
}

.auth-button {
  width: 100%;
  padding: 10px;
  background-color: #0e4c73;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  margin-top: 10px;
}

.auth-button:hover:not(:disabled) {
  background-color: #0a3a5a;
}

.auth-button:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.form-links {
  margin-top: 20px;
  text-align: center;
}

.forgot-link {
  display: block;
  margin-bottom: 15px;
  color: #666;
  text-decoration: none;
  font-size: 12px;
}

.signup-text {
  font-size: 12px;
  color: #666;
}

.signup-text a {
  color: #0e4c73;
  text-decoration: none;
}
</style>
