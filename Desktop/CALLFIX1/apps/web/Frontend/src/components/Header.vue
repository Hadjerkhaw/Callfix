<template>
  <header class="cf-header">
    <div class="cf-header-left">
      <router-link to="/home" class="cf-logo-link" @click="mobileMenuOpen = false">
        <img src="../assets/images/logoblue.png" alt="Callfix logo" class="cf-logo-img" />
        <span class="cf-logo-text">Callfix</span>
      </router-link>
    </div>

    <button
      type="button"
      class="cf-menu-toggle"
      aria-label="Ouvrir le menu"
      :aria-expanded="mobileMenuOpen"
      @click="mobileMenuOpen = !mobileMenuOpen"
    >
      <X v-if="mobileMenuOpen" :size="24" />
      <Menu v-else :size="24" />
    </button>

    <nav class="cf-header-nav" :class="{ open: mobileMenuOpen }">
      <div class="cf-nav-links">
        <router-link to="/home" active-class="active" @click="mobileMenuOpen = false">Accueil</router-link>
        <router-link to="/" exact-active-class="active" @click="mobileMenuOpen = false">Carrières</router-link>
        <router-link to="/services" active-class="active" @click="mobileMenuOpen = false">Services</router-link>
        <router-link to="/about" active-class="active" @click="mobileMenuOpen = false">À propos</router-link>
        <router-link to="/guide" active-class="active" @click="mobileMenuOpen = false">Guide</router-link>
        <router-link v-if="isAuthenticated" to="/dashboard" active-class="active" @click="mobileMenuOpen = false">Dashboard</router-link>
      </div>

      <div class="cf-header-right">
        <template v-if="isAuthenticated">
          <router-link
            to="/profile"
            class="cf-user-badge"
            :title="user?.email"
            @click="mobileMenuOpen = false"
          >
            {{ displayName || 'Mon profil' }}
          </router-link>
          <button type="button" class="cf-sign-in" @click="handleLogout" :disabled="loading">
            Déconnexion
          </button>
        </template>
        <template v-else>
          <router-link to="/signin" class="cf-sign-in-link" @click="mobileMenuOpen = false">
            <button type="button" class="cf-sign-in">Se connecter</button>
          </router-link>
        </template>
      </div>
    </nav>
  </header>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { Menu, X } from 'lucide-vue-next';
import { useAuth } from '../stores/auth';
import './Header.css';

const router = useRouter();
const { user, isAuthenticated, displayName, loading, signOut, initAuth } = useAuth();
const mobileMenuOpen = ref(false);

async function handleLogout() {
  try {
    await signOut();
    mobileMenuOpen.value = false;
    router.push('/signin');
  } catch {
    // Error captured in auth store
  }
}

onMounted(() => {
  initAuth();
});
</script>
