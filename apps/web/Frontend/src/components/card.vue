<template>
  <div class="team-services">
    <div class="container">
      <div v-if="errorMsg" class="status-banner error">{{ errorMsg }}</div>
      <div v-if="loading" class="empty-state">Chargement des équipes partenaires...</div>

      <div v-else class="cards-container">
        <button
          v-if="teamServices.length > 0"
          class="scroll-arrow scroll-arrow-left"
          @click="scrollLeft"
          :class="{ disabled: isAtStart }"
        >
          <span class="arrow-icon">&#10094;</span>
        </button>

        <div class="cards-scroll" ref="cardsContainer">
          <div v-for="team in teamServices" :key="team.id" class="card-wrapper">
            <div class="card" :class="{ expanded: expandedCardId === team.id }">
              <div class="card-header">
                <img
                  :src="resolveAssetUrl(team.image_url) || fallbackImage"
                  :alt="team.title"
                  class="card-image"
                />
              </div>
              <div class="card-content">
                <h3 class="card-title">{{ team.title }}</h3>

                <transition name="fade">
                  <div v-if="expandedCardId === team.id" class="card-details">
                    <div class="detail-section">
                      <h4 class="detail-title">Services :</h4>
                      <ul class="detail-list">
                        <li v-for="(service, index) in team.services" :key="index">
                          {{ service }}
                        </li>
                      </ul>
                    </div>

                    <div class="detail-section">
                      <h4 class="detail-title">Rôles :</h4>
                      <ul class="detail-list">
                        <li v-for="(role, index) in team.roles" :key="index">
                          {{ role }}
                        </li>
                      </ul>
                    </div>

                    <div class="detail-section">
                      <h4 class="detail-title">Contact :</h4>
                      <div class="contact-info">
                        <div class="contact-item">
                          <span class="icon">📞</span>
                          <span>{{ team.contact_phone }}</span>
                        </div>
                        <div class="contact-item">
                          <span class="icon">✉️</span>
                          <span>{{ team.contact_email }}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      v-if="canManage(team)"
                      type="button"
                      class="delete-team-btn"
                      @click="deleteTeam(team.id)"
                    >
                      Supprimer l'équipe
                    </button>
                  </div>
                </transition>
              </div>
              <div class="card-footer">
                <button class="toggle-button" @click="toggleCard(team.id)">
                  {{ expandedCardId === team.id ? 'Voir moins' : 'En savoir plus' }}
                  <span class="chevron" :class="{ rotated: expandedCardId === team.id }">▼</span>
                </button>
              </div>
            </div>
          </div>

          <div class="card-wrapper add-card-wrapper">
            <div class="add-card" @click="openAddModal">
              <div class="add-icon">+</div>
              <p>Ajouter une équipe</p>
            </div>
          </div>
        </div>

        <button
          v-if="teamServices.length > 0"
          class="scroll-arrow scroll-arrow-right"
          @click="scrollRight"
          :class="{ disabled: isAtEnd }"
        >
          <span class="arrow-icon">&#10095;</span>
        </button>
      </div>

      <div v-if="!loading && teamServices.length === 0" class="empty-state">
        <p>Aucune équipe n'a été ajoutée. Cliquez sur le bouton + pour ajouter votre première équipe.</p>
      </div>
    </div>

    <div v-if="showAddForm" class="modal-overlay" @click.self="showAddForm = false">
      <div class="modal-content">
        <h3 class="modal-title">Ajouter une nouvelle équipe</h3>
        <div v-if="formError" class="status-banner error">{{ formError }}</div>
        <form @submit.prevent="addNewTeam" class="add-team-form">
          <div class="form-group">
            <label for="team-title">Titre de l'équipe</label>
            <input
              id="team-title"
              v-model="newTeam.title"
              type="text"
              required
              placeholder="Ex: Équipe de maintenance"
            />
          </div>

          <div class="form-group">
            <label for="team-image">Photo de l'équipe</label>
            <input
              id="team-image"
              type="file"
              @change="handleImageUpload"
              accept="image/*"
            />
            <div v-if="imagePreview" class="image-preview">
              <img :src="imagePreview" alt="Preview" />
            </div>
          </div>

          <div class="form-group">
            <label for="team-services">Services (séparés par des virgules)</label>
            <textarea
              id="team-services"
              v-model="servicesInput"
              required
              placeholder="Ex: Plomberie, Électricité, Menuiserie"
            ></textarea>
          </div>

          <div class="form-group">
            <label for="team-roles">Rôles (séparés par des virgules)</label>
            <textarea
              id="team-roles"
              v-model="rolesInput"
              required
              placeholder="Ex: Plombier, Électricien, Menuisier"
            ></textarea>
          </div>

          <div class="form-group">
            <label for="team-phone">Téléphone</label>
            <input
              id="team-phone"
              v-model="newTeam.contactPhone"
              type="tel"
              required
              placeholder="+213 5 55 00 00 00"
            />
          </div>

          <div class="form-group">
            <label for="team-email">Email</label>
            <input
              id="team-email"
              v-model="newTeam.contactEmail"
              type="email"
              required
              placeholder="contact@example.com"
            />
          </div>

          <div class="form-actions">
            <button type="button" class="cancel-button" @click="showAddForm = false">Annuler</button>
            <button type="submit" class="submit-button" :disabled="submitting">
              {{ submitting ? 'Ajout...' : 'Ajouter' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { apiFetch, resolveAssetUrl } from '../lib/api';
import { uploadPublicImage } from '../lib/storage';
import { useAuth } from '../stores/auth';
import fallbackImg from '../assets/images/prof.png';

const router = useRouter();
const { user, isAuthenticated, isAdmin } = useAuth();

const fallbackImage = fallbackImg;
const cardsContainer = ref(null);
const expandedCardId = ref(null);
const showAddForm = ref(false);
const loading = ref(true);
const submitting = ref(false);
const errorMsg = ref('');
const formError = ref('');
const teamServices = ref([]);
const isAtStart = ref(true);
const isAtEnd = ref(false);

const servicesInput = ref('');
const rolesInput = ref('');
const selectedImageFile = ref(null);
const imagePreview = ref('');

const newTeam = ref({
  title: '',
  contactPhone: '',
  contactEmail: '',
});

function canManage(team) {
  return isAdmin.value || (user.value && team.user_id === user.value.id);
}

function toggleCard(id) {
  expandedCardId.value = expandedCardId.value === id ? null : id;
}

function openAddModal() {
  if (!isAuthenticated.value) {
    router.push({ name: 'Signin', query: { redirect: '/' } });
    return;
  }
  formError.value = '';
  showAddForm.value = true;
}

function handleImageUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  selectedImageFile.value = file;
  const reader = new FileReader();
  reader.onload = (e) => {
    imagePreview.value = e.target.result;
  };
  reader.readAsDataURL(file);
}

async function fetchTeams() {
  loading.value = true;
  errorMsg.value = '';
  try {
    teamServices.value = await apiFetch('/api/partners/teams');
    await nextTick();
    updateScrollPosition();
  } catch (err) {
    errorMsg.value = err.message || 'Impossible de charger les équipes partenaires.';
  } finally {
    loading.value = false;
  }
}

async function addNewTeam() {
  formError.value = '';
  const services = servicesInput.value.split(',').map((s) => s.trim()).filter(Boolean);
  const roles = rolesInput.value.split(',').map((r) => r.trim()).filter(Boolean);

  if (!newTeam.value.title.trim() || services.length === 0 || roles.length === 0) {
    formError.value = 'Veuillez remplir tous les champs requis.';
    return;
  }

  submitting.value = true;
  try {
    let imageFileId = null;
    let imageUrl = null;
    if (selectedImageFile.value) {
      const uploaded = await uploadPublicImage(selectedImageFile.value);
      imageFileId = uploaded.id;
      imageUrl = uploaded.url;
    }

    const created = await apiFetch('/api/partners/teams', {
      method: 'POST',
      body: JSON.stringify({
        title: newTeam.value.title.trim(),
        image_file_id: imageFileId,
        image_url: imageUrl,
        services,
        roles,
        contact_phone: newTeam.value.contactPhone.trim(),
        contact_email: newTeam.value.contactEmail.trim(),
      }),
    });

    teamServices.value.unshift(created);
    newTeam.value = { title: '', contactPhone: '', contactEmail: '' };
    servicesInput.value = '';
    rolesInput.value = '';
    selectedImageFile.value = null;
    imagePreview.value = '';
    showAddForm.value = false;
    await nextTick();
    updateScrollPosition();
  } catch (err) {
    formError.value = err.message || 'Impossible d\'ajouter l\'équipe.';
  } finally {
    submitting.value = false;
  }
}

async function deleteTeam(id) {
  errorMsg.value = '';
  try {
    await apiFetch(`/api/partners/teams/${id}`, { method: 'DELETE' });
    teamServices.value = teamServices.value.filter((t) => t.id !== id);
  } catch (err) {
    errorMsg.value = err.message || 'Impossible de supprimer l\'équipe.';
  }
}

function scrollLeft() {
  if (cardsContainer.value) {
    const container = cardsContainer.value;
    container.scrollBy({ left: -container.clientWidth * 0.8, behavior: 'smooth' });
    setTimeout(updateScrollPosition, 500);
  }
}

function scrollRight() {
  if (cardsContainer.value) {
    const container = cardsContainer.value;
    container.scrollBy({ left: container.clientWidth * 0.8, behavior: 'smooth' });
    setTimeout(updateScrollPosition, 500);
  }
}

function updateScrollPosition() {
  if (cardsContainer.value) {
    const container = cardsContainer.value;
    isAtStart.value = container.scrollLeft <= 10;
    isAtEnd.value = container.scrollLeft + container.clientWidth >= container.scrollWidth - 10;
  }
}

onMounted(() => {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL('../components/card.css', import.meta.url).href;
  link.id = 'card-style';
  document.head.appendChild(link);

  fetchTeams();
  if (cardsContainer.value) {
    cardsContainer.value.addEventListener('scroll', updateScrollPosition);
  }
  window.addEventListener('resize', updateScrollPosition);
});

onBeforeUnmount(() => {
  const existing = document.getElementById('card-style');
  if (existing) existing.remove();
  if (cardsContainer.value) {
    cardsContainer.value.removeEventListener('scroll', updateScrollPosition);
  }
  window.removeEventListener('resize', updateScrollPosition);
});
</script>

<style scoped>
.status-banner.error {
  padding: 10px 14px;
  border-radius: 6px;
  background: #fee2e2;
  color: #991b1b;
  margin-bottom: 12px;
}

.delete-team-btn {
  margin-top: 10px;
  padding: 6px 12px;
  background: #dc2626;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}
</style>
