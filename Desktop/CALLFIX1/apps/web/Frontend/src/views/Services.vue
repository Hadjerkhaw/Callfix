<template>
  <div>
    <Header />
  </div>
  <div class="page-container">
    <div class="wrapper">
      <h1>Our Services</h1>

      <div class="services-toolbar">
        <div class="category-filters">
          <button
            v-for="cat in ['Tous', 'Maison', 'Personnel', 'Famille']"
            :key="cat"
            type="button"
            class="cat-pill"
            :class="{ active: selectedCategory === cat }"
            @click="selectedCategory = cat"
          >
            {{ cat }}
          </button>
        </div>

        <input
          v-model="searchQuery"
          type="text"
          class="services-search"
          placeholder="Rechercher un service..."
        />

        <button class="add-button" @click="openAddForm">
          <span class="plus-icon">+</span> Ajouter
        </button>
      </div>

      <div v-if="errorMsg" class="status-banner error">{{ errorMsg }}</div>
      <div v-if="loading" class="empty-state">
        <p class="empty-title">Chargement des services...</p>
      </div>

      <div v-else-if="filteredServices.length > 0" class="cols">
        <div
          v-for="service in filteredServices"
          :key="service.id"
          class="col"
          ontouchstart="this.classList.toggle('hover');"
        >
          <div class="container">
            <div
              class="front"
              :style="{ backgroundImage: `url(${resolveAssetUrl(service.image_url) || fallbackImage})` }"
            >
              <div class="inner">
                <span class="category-tag">{{ service.category || 'Maison' }}</span>
                <p class="title">{{ service.title }}</p>
                <span class="subtitle">{{ service.short_description }}</span>
              </div>
            </div>

            <div class="back">
              <div class="inner">
                <p>{{ service.full_description }}</p>
                <p v-if="service.provider_phone" class="provider-meta">
                  📞 {{ service.provider_phone }}
                </p>
                <div v-if="canManage(service)" class="card-manage-actions">
                  <button
                    type="button"
                    class="edit-service-btn"
                    @click.stop="openEditForm(service)"
                  >
                    Modifier
                  </button>
                  <button
                    type="button"
                    class="delete-service-btn"
                    @click.stop="deleteService(service.id)"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="empty-state">
        <p class="empty-title">Aucun service trouvé</p>
        <p class="empty-description">
          {{ services.length === 0 ? 'Cliquez sur "Ajouter" pour créer votre premier service.' : 'Essayez une autre catégorie ou recherche.' }}
        </p>
      </div>
    </div>

    <div v-if="isFormOpen" class="modal-overlay" @click.self="closeModal">
      <div class="modal-container">
        <div class="modal-header">
          <h2>{{ editingServiceId ? 'Modifier le service' : 'Add New Service' }}</h2>
          <button class="close-button" @click="closeModal">×</button>
        </div>

        <form @submit.prevent="saveService" class="service-form">
          <div v-if="formError" class="status-banner error">{{ formError }}</div>

          <div class="form-grid">
            <div class="form-section">
              <h3>Card Information</h3>

              <div class="form-group">
                <label for="title">Service Title</label>
                <input
                  id="title"
                  v-model="formData.title"
                  placeholder="e.g., Plumber"
                  required
                />
              </div>

              <div class="form-group">
                <label for="category">Category</label>
                <select id="category" v-model="formData.category" required>
                  <option value="" disabled>Choisir une catégorie</option>
                  <option value="Maison">Maison</option>
                  <option value="Personnel">Personnel</option>
                  <option value="Famille">Famille</option>
                </select>
              </div>

              <div class="form-group">
                <label for="shortDescription">Short Description (Sous-titre)</label>
                <input
                  id="shortDescription"
                  v-model="formData.shortDescription"
                  placeholder="e.g., Leak fixes, pipe installs"
                  required
                />
              </div>

              <div class="form-group">
                <label for="fullDescription">Full Description</label>
                <textarea
                  id="fullDescription"
                  v-model="formData.fullDescription"
                  placeholder="Detailed description of the service..."
                  rows="3"
                  required
                ></textarea>
              </div>

              <div class="form-group">
                <label for="providerPhone">Téléphone du prestataire (optionnel)</label>
                <input
                  id="providerPhone"
                  v-model="formData.providerPhone"
                  placeholder="+213 5 55 00 00 00"
                />
              </div>

              <div class="form-group">
                <label>Service Image {{ editingServiceId ? '(optionnel si inchangée)' : '' }}</label>
                <div class="file-upload" @click="triggerFileInput">
                  <input
                    type="file"
                    ref="fileInput"
                    accept="image/*"
                    @change="handleFileUpload"
                  />
                  <span class="upload-icon">📁</span>
                  <p class="upload-text">Click to upload an image from your desktop</p>
                  <img
                    v-if="imagePreview"
                    :src="imagePreview"
                    class="upload-preview visible"
                    alt="Preview"
                  />
                </div>
              </div>
            </div>
          </div>

          <div class="form-actions">
            <button type="button" class="cancel-button" @click="closeModal">
              Cancel
            </button>
            <button type="submit" class="submit-button" :disabled="submitting">
              {{ submitting ? 'Enregistrement...' : (editingServiceId ? 'Mettre à jour' : 'Add Service') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import Header from '../components/Header.vue';
import { apiFetch, resolveAssetUrl } from '../lib/api';
import { uploadPublicImage } from '../lib/storage';
import { useAuth } from '../stores/auth';
import fallbackImg from '../assets/images/res.png';

const router = useRouter();
const { user, isAuthenticated, isAdmin } = useAuth();

const fallbackImage = fallbackImg;
const fileInput = ref(null);
const services = ref([]);
const selectedCategory = ref('Tous');
const searchQuery = ref('');
const loading = ref(true);
const submitting = ref(false);
const errorMsg = ref('');
const formError = ref('');
const isFormOpen = ref(false);
const editingServiceId = ref(null);
const imagePreview = ref('');
const selectedFile = ref(null);

const formData = ref({
  title: '',
  category: 'Maison',
  shortDescription: '',
  fullDescription: '',
  providerPhone: '',
});

const filteredServices = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return services.value.filter((s) => {
    const matchesCat =
      selectedCategory.value === 'Tous' || (s.category || 'Maison') === selectedCategory.value;
    const matchesQuery =
      !q ||
      (s.title || '').toLowerCase().includes(q) ||
      (s.short_description || '').toLowerCase().includes(q) ||
      (s.full_description || '').toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });
});

function canManage(service) {
  return isAdmin.value || (user.value && service.user_id === user.value.id);
}

function resetForm() {
  editingServiceId.value = null;
  formData.value = {
    title: '',
    category: 'Maison',
    shortDescription: '',
    fullDescription: '',
    providerPhone: '',
  };
  imagePreview.value = '';
  selectedFile.value = null;
  formError.value = '';
}

function openAddForm() {
  if (!isAuthenticated.value) {
    router.push({ name: 'Signin', query: { redirect: '/services' } });
    return;
  }
  resetForm();
  isFormOpen.value = true;
}

function openEditForm(service) {
  editingServiceId.value = service.id;
  formData.value = {
    title: service.title || '',
    category: service.category || 'Maison',
    shortDescription: service.short_description || '',
    fullDescription: service.full_description || '',
    providerPhone: service.provider_phone || '',
  };
  imagePreview.value = service.image_url || '';
  selectedFile.value = null;
  formError.value = '';
  isFormOpen.value = true;
}

function closeModal() {
  isFormOpen.value = false;
  resetForm();
}

function triggerFileInput() {
  fileInput.value?.click();
}

function handleFileUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  if (!file.type.match('image.*')) {
    formError.value = 'Veuillez sélectionner une image valide.';
    return;
  }
  selectedFile.value = file;
  const reader = new FileReader();
  reader.onload = (e) => {
    imagePreview.value = e.target.result;
  };
  reader.readAsDataURL(file);
}

async function fetchServices() {
  loading.value = true;
  errorMsg.value = '';
  try {
    services.value = await apiFetch('/api/services');
  } catch (err) {
    errorMsg.value = err.message || 'Impossible de charger les services.';
  } finally {
    loading.value = false;
  }
}

async function saveService() {
  formError.value = '';
  if (!editingServiceId.value && !selectedFile.value) {
    formError.value = 'Veuillez téléverser une image pour le service.';
    return;
  }

  submitting.value = true;
  try {
    let imageFileId = null;
    let imageUrl = imagePreview.value || null;
    if (selectedFile.value) {
      const uploaded = await uploadPublicImage(selectedFile.value);
      imageFileId = uploaded.id;
      imageUrl = uploaded.url;
    }

    const body = {
      title: formData.value.title.trim(),
      category: formData.value.category,
      short_description: formData.value.shortDescription.trim(),
      full_description: formData.value.fullDescription.trim(),
      provider_phone: formData.value.providerPhone.trim() || null,
      ...(imageFileId ? { image_file_id: imageFileId, image_url: imageUrl } : {}),
    };

    if (editingServiceId.value) {
      const updated = await apiFetch(`/api/services/${editingServiceId.value}`, {
        method: 'PUT',
        body: JSON.stringify(body),
      });
      services.value = services.value.map((s) => (s.id === editingServiceId.value ? updated : s));
    } else {
      const created = await apiFetch('/api/services', {
        method: 'POST',
        body: JSON.stringify(body),
      });
      services.value.unshift(created);
    }

    closeModal();
  } catch (err) {
    formError.value = err.message || 'Impossible d\'enregistrer le service.';
  } finally {
    submitting.value = false;
  }
}

async function deleteService(id) {
  errorMsg.value = '';
  try {
    await apiFetch(`/api/services/${id}`, { method: 'DELETE' });
    services.value = services.value.filter((s) => s.id !== id);
  } catch (err) {
    errorMsg.value = err.message || 'Impossible de supprimer le service.';
  }
}

onMounted(() => {
  document.documentElement.style.setProperty('--main-color', '#123456');
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL('../views/Services.css', import.meta.url).href;
  link.id = 'services-style';
  document.head.appendChild(link);
  fetchServices();
});

onBeforeUnmount(() => {
  const existing = document.getElementById('services-style');
  if (existing) existing.remove();
});
</script>

<style scoped>
.services-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 2rem;
}

.category-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.cat-pill {
  padding: 8px 16px;
  border-radius: 999px;
  border: 1px solid #cbd5e1;
  background: white;
  color: #334155;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.cat-pill.active {
  background: #123456;
  color: white;
  border-color: #123456;
}

.services-search {
  flex: 1;
  min-width: 200px;
  max-width: 320px;
  padding: 9px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 0.95rem;
}

.category-tag {
  display: inline-block;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  font-size: 0.75rem;
  padding: 3px 10px;
  border-radius: 999px;
  margin-bottom: 8px;
}

.status-banner.error {
  padding: 10px 14px;
  border-radius: 6px;
  background: #fee2e2;
  color: #991b1b;
  margin: 12px auto;
  max-width: 600px;
}

.provider-meta {
  margin-top: 8px;
  font-size: 0.85rem;
  opacity: 0.9;
}

.card-manage-actions {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-top: 12px;
}

.edit-service-btn {
  padding: 6px 12px;
  background: #0284c7;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.delete-service-btn {
  padding: 6px 12px;
  background: #dc2626;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.form-group select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  background: white;
}
</style>
