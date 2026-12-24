<template>
  <div>
    <Header />
    <div class="profile-page">
      <div class="profile-card">
        <h1>Mon Profil</h1>
        <p class="subtitle">Gérez vos informations personnelles et votre mot de passe.</p>

        <div v-if="errorMsg" class="alert error">{{ errorMsg }}</div>
        <div v-if="successMsg" class="alert success">{{ successMsg }}</div>

        <form @submit.prevent="handleSaveProfile" class="profile-form">
          <div class="form-row">
            <div class="form-group">
              <label for="first_name">Prénom</label>
              <input id="first_name" v-model="form.first_name" type="text" required />
            </div>
            <div class="form-group">
              <label for="last_name">Nom</label>
              <input id="last_name" v-model="form.last_name" type="text" required />
            </div>
          </div>

          <div class="form-group">
            <label for="email">Email</label>
            <input id="email" :value="user?.email" type="email" disabled />
          </div>

          <div class="form-group">
            <label for="phone">Téléphone</label>
            <input id="phone" v-model="form.phone" type="tel" placeholder="+213 ..." />
          </div>

          <div class="form-group">
            <label>Rôle</label>
            <input :value="profile?.role || 'user'" type="text" disabled />
          </div>

          <button type="submit" class="btn-primary" :disabled="loading">
            {{ loading ? 'Enregistrement...' : 'Enregistrer les modifications' }}
          </button>
        </form>

        <hr class="divider" />

        <form @submit.prevent="handleChangePassword" class="profile-form">
          <h2>Changer le mot de passe</h2>
          <div class="form-group">
            <label for="new_password">Nouveau mot de passe</label>
            <input
              id="new_password"
              v-model="newPassword"
              type="password"
              minlength="6"
              placeholder="Minimum 6 caractères"
              required
            />
          </div>
          <button type="submit" class="btn-secondary" :disabled="loading">
            Mettre à jour le mot de passe
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import Header from '../components/Header.vue';
import { useAuth } from '../stores/auth';

const { user, profile, loading, updateProfile, updatePassword } = useAuth();

const form = ref({
  first_name: profile.value?.first_name || '',
  last_name: profile.value?.last_name || '',
  phone: profile.value?.phone || '',
});

watch(
  profile,
  (val) => {
    if (val) {
      form.value = {
        first_name: val.first_name || '',
        last_name: val.last_name || '',
        phone: val.phone || '',
      };
    }
  },
  { immediate: true }
);

const newPassword = ref('');
const errorMsg = ref('');
const successMsg = ref('');

async function handleSaveProfile() {
  errorMsg.value = '';
  successMsg.value = '';
  try {
    await updateProfile(form.value);
    successMsg.value = 'Profil mis à jour avec succès.';
  } catch (err) {
    errorMsg.value = err.message || 'Erreur lors de la mise à jour du profil.';
  }
}

async function handleChangePassword() {
  errorMsg.value = '';
  successMsg.value = '';
  if (newPassword.value.length < 6) {
    errorMsg.value = 'Le mot de passe doit contenir au moins 6 caractères.';
    return;
  }
  try {
    await updatePassword(newPassword.value);
    newPassword.value = '';
    successMsg.value = 'Mot de passe mis à jour avec succès.';
  } catch (err) {
    errorMsg.value = err.message || 'Erreur lors de la mise à jour du mot de passe.';
  }
}
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  background: #f3f9ff;
  padding: 96px 16px 40px;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

.profile-card {
  width: 100%;
  max-width: 600px;
  background: white;
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  text-align: left;
}

.profile-card h1 {
  font-size: 1.75rem;
  color: #0e4c73;
  margin-bottom: 4px;
}

.subtitle {
  color: #64748b;
  margin-bottom: 24px;
}

.profile-form h2 {
  font-size: 1.2rem;
  color: #0e4c73;
  margin-bottom: 16px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  margin-bottom: 16px;
}

.form-group label {
  font-size: 0.9rem;
  font-weight: 600;
  color: #334155;
  margin-bottom: 6px;
}

.form-group input {
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 0.95rem;
}

.form-group input:disabled {
  background: #f1f5f9;
  color: #64748b;
}

.btn-primary,
.btn-secondary {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
}

.btn-primary {
  background: #0e4c73;
  color: white;
}

.btn-secondary {
  background: #1e293b;
  color: white;
}

.divider {
  border: none;
  border-top: 1px solid #e2e8f0;
  margin: 28px 0;
}

.alert {
  padding: 10px 14px;
  border-radius: 6px;
  margin-bottom: 16px;
  font-size: 0.9rem;
}

.alert.error {
  background: #fee2e2;
  color: #991b1b;
}

.alert.success {
  background: #dcfce7;
  color: #166534;
}

@media (max-width: 600px) {
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>
