<template>
  <div class="container">
    <div v-if="errorMsg" class="error-banner">{{ errorMsg }}</div>
    <div v-else-if="loading" class="loading-text">Chargement des établissements...</div>
    <div v-else-if="institutions.length === 0" class="loading-text">
      Aucun établissement de formation disponible pour le moment.
    </div>

    <div v-else class="cards-container">
      <div v-for="inst in institutions" :key="inst.id" class="card">
        <h2 class="card-title">{{ inst.name }}</h2>
        <p class="location"><strong>Localisation:</strong> {{ inst.location }}</p>

        <div class="section">
          <h3>Spécialités disponibles:</h3>
          <ul class="specialties-list">
            <li v-for="(spec, idx) in inst.specialties" :key="idx">{{ spec }}</li>
          </ul>
        </div>

        <div class="contact">
          <h3>Contact:</h3>
          <div class="separator"></div>
          <div class="phone-numbers">
            <template v-for="(phone, idx) in inst.phone_numbers" :key="idx">
              <span>{{ phone }}</span>
              <div v-if="idx < inst.phone_numbers.length - 1" class="number-separator"></div>
            </template>
          </div>
        </div>

        <button class="more-info-btn" @click="selectedInstitution = inst">
          En savoir plus
        </button>
      </div>
    </div>

    <div v-if="selectedInstitution" class="inst-modal-overlay" @click.self="selectedInstitution = null">
      <div class="inst-modal">
        <button class="inst-close" @click="selectedInstitution = null">×</button>
        <h2>{{ selectedInstitution.name }}</h2>
        <p class="inst-loc"><strong>Localisation :</strong> {{ selectedInstitution.location }}</p>
        <p v-if="selectedInstitution.description" class="inst-desc">
          {{ selectedInstitution.description }}
        </p>
        <h4>Spécialités :</h4>
        <ul>
          <li v-for="(spec, idx) in selectedInstitution.specialties" :key="idx">{{ spec }}</li>
        </ul>
        <h4>Téléphones :</h4>
        <p>{{ selectedInstitution.phone_numbers.join(' / ') }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { apiFetch } from '../lib/api';

const institutions = ref([]);
const loading = ref(true);
const errorMsg = ref('');
const selectedInstitution = ref(null);

async function fetchInstitutions() {
  loading.value = true;
  errorMsg.value = '';
  try {
    institutions.value = await apiFetch('/api/partners/institutions');
  } catch (err) {
    errorMsg.value = err.message || 'Impossible de charger les établissements.';
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL('../components/card2.css', import.meta.url).href;
  link.id = 'card2-style';
  document.head.appendChild(link);
  fetchInstitutions();
});

onBeforeUnmount(() => {
  const existing = document.getElementById('card2-style');
  if (existing) {
    existing.remove();
  }
});
</script>

<style scoped>
.error-banner {
  padding: 12px;
  background: #fee2e2;
  color: #991b1b;
  border-radius: 6px;
  margin: 16px auto;
  max-width: 600px;
}

.loading-text {
  padding: 24px;
  color: #64748b;
  text-align: center;
}

.inst-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  padding: 16px;
}

.inst-modal {
  background: white;
  border-radius: 12px;
  padding: 28px;
  max-width: 520px;
  width: 100%;
  position: relative;
  text-align: left;
  color: #1e293b;
}

.inst-close {
  position: absolute;
  top: 12px;
  right: 14px;
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
}

.inst-loc {
  margin: 8px 0 12px;
  color: #475569;
}

.inst-desc {
  margin-bottom: 16px;
  line-height: 1.5;
}
</style>
