<template>
  <div class="signup-container">
    <div class="left-panel">
      <div class="logo-container">
        <div class="logo">
          <img src="../assets/images/logoblue.png" alt="logo" class="logo-img" />
        </div>
      </div>
      <div class="tagline">
        CallFix - Your solution in a Call !
      </div>
    </div>

    <div class="right-panel">
      <div class="form-container">
        <h1 class="form-title">Create Account</h1>

        <div v-if="errorMsg" class="alert error">{{ errorMsg }}</div>

        <form @submit.prevent="handleSignup">
          <div class="name-row">
            <div class="form-group">
              <label for="firstName">First Name</label>
              <input
                type="text"
                id="firstName"
                v-model="form.firstName"
                required
              />
            </div>

            <div class="form-group">
              <label for="lastName">Last Name</label>
              <input
                type="text"
                id="lastName"
                v-model="form.lastName"
                required
              />
            </div>
          </div>

          <div class="form-group">
            <label for="email">Email</label>
            <input
              type="email"
              id="email"
              v-model="form.email"
              required
            />
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <input
              type="password"
              id="password"
              v-model="form.password"
              minlength="6"
              required
            />
          </div>

          <button type="submit" class="signup-button" :disabled="loading">
            {{ loading ? 'Creating Account...' : 'Create Account' }}
          </button>

          <div class="login-link">
            Already have an account?
            <router-link to="/signin">Sign in here</router-link>
          </div>
          <div class="login-link" style="margin-top: 6px;">
            <router-link to="/home">← Retour à l'accueil</router-link>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '../stores/auth';

const router = useRouter();
const { signUp, loading } = useAuth();

const form = ref({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
});

const errorMsg = ref('');

async function handleSignup() {
  errorMsg.value = '';

  if (!form.value.firstName || !form.value.lastName || !form.value.email || !form.value.password) {
    errorMsg.value = 'Veuillez remplir tous les champs.';
    return;
  }
  if (form.value.password.length < 6) {
    errorMsg.value = 'Le mot de passe doit contenir au moins 6 caractères.';
    return;
  }

  try {
    await signUp(form.value);
    router.push('/home');
  } catch (err) {
    errorMsg.value = err.message || 'Échec de la création du compte.';
  }
}
</script>

<style scoped>
.signup-container {
  display: flex;
  min-height: 100vh;
  font-family: Arial, sans-serif;
}

.left-panel {
  flex: 0 0 40%;
  background-color: #0e4c73;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 2rem;
}

.logo-container {
  margin-bottom: 1.5rem;
}

.logo {
  width: 70px;
  height: 70px;
  background-color: #ffff;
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

.tagline {
  font-size: 18px;
  text-align: center;
  color: #B4D9FD;
}

.right-panel {
  flex: 0 0 60%;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem;
  background-color: white;
}

.form-container {
  width: 100%;
  max-width: 500px;
  background-color: white;
}

.form-title {
  font-size: 28px;
  color: #333;
  margin-bottom: 1.5rem;
}

.alert {
  padding: 10px 14px;
  border-radius: 4px;
  font-size: 14px;
  margin-bottom: 1rem;
  text-align: left;
}

.alert.error {
  background: #fee2e2;
  color: #991b1b;
  border: 1px solid #fecaca;
}

.name-row {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.name-row .form-group {
  flex: 1;
}

.form-group {
  display: flex;
  flex-direction: column;
  margin-bottom: 15px;
}

form label {
  display: block;
  text-align: left;
  font-weight: 500;
  margin-bottom: 0.25rem;
  font-size: 16px;
  color: #666;
}

.form-group input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
  box-sizing: border-box;
}

.signup-button {
  width: 100%;
  padding: 0.75rem;
  background-color: #0e4c73;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
  margin-bottom: 1rem;
}

.signup-button:hover:not(:disabled) {
  background-color: #0a3a5a;
}

.signup-button:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.login-link {
  text-align: center;
  font-size: 14px;
  color: #666;
  margin-bottom: 1rem;
}

.login-link a {
  color: #0e4c73;
  text-decoration: none;
}

@media (max-width: 768px) {
  .signup-container {
    flex-direction: column;
    height: auto;
  }

  .left-panel,
  .right-panel {
    flex: 0 0 auto;
    padding: 2rem 1rem;
  }

  .name-row {
    flex-direction: column;
    gap: 0;
  }
}
</style>
