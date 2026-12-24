<template>
  <div class="dashboard-container">
    <Header />

    <div class="main-container">
      <aside class="sidebar">
        <div class="sidebar-content">
          <div class="sidebar-menu">
            <router-link to="/dashboard" exact-active-class="active" class="sidebar-item">
              <LayoutDashboard class="icon" />
              <span>Dashboard</span>
            </router-link>

            <router-link to="/dashboard/formulaire" active-class="active" class="sidebar-item">
              <ClipboardCheck class="icon" />
              <span>Formulaires</span>
            </router-link>
          </div>
        </div>

        <div class="sidebar-footer">
          <p class="footer-text">Services d'aide et de bien-être à domicile</p>
        </div>
      </aside>

      <main class="main-content">
        <div class="forms-header">
          <h1>Formulaires</h1>
          <div class="forms-count">{{ filteredApplications.length }} formulaire(s)</div>
        </div>

        <div v-if="errorMsg" class="status-banner error">{{ errorMsg }}</div>
        <div v-if="successMsg" class="status-banner success">{{ successMsg }}</div>

        <div class="search-container">
          <div class="search-input-wrapper">
            <Search class="search-icon" />
            <input
              v-model="searchQuery"
              type="text"
              class="search-input"
              placeholder="Rechercher un candidat..."
            />
          </div>
          <select v-model="statusFilter" class="filter-button">
            <option value="all">Tous les statuts</option>
            <option value="pending">En attente</option>
            <option value="accepted">Acceptés</option>
            <option value="rejected">Refusés</option>
          </select>
        </div>

        <div class="table-container">
          <div v-if="loading" class="table-state">Chargement des candidatures...</div>
          <div v-else-if="paginatedApplications.length === 0" class="table-state">
            Aucune candidature trouvée.
          </div>
          <table v-else class="forms-table">
            <thead>
              <tr>
                <th>Nom complet</th>
                <th>E-mail</th>
                <th>Poste</th>
                <th>Statut</th>
                <th>CV</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="app in paginatedApplications" :key="app.id">
                <td>
                  <div class="candidate-name">
                    <div class="avatar">{{ (app.first_name || '?')[0].toUpperCase() }}</div>
                    <span>{{ app.first_name }} {{ app.last_name }}</span>
                  </div>
                </td>
                <td>{{ app.email }}</td>
                <td><span class="job-badge tech">{{ app.position }}</span></td>
                <td>
                  <span class="status-pill" :class="app.status">
                    {{ statusLabel(app.status) }}
                  </span>
                </td>
                <td>
                  <button
                    v-if="app.cv_file_id"
                    type="button"
                    class="cv-link btn-link"
                    @click="viewCv(app.cv_file_id)"
                  >
                    Voir le CV
                  </button>
                  <span v-else class="no-cv">Aucun</span>
                </td>
                <td class="action-cell">
                  <div class="action-buttons">
                    <button
                      type="button"
                      class="detail-button"
                      @click="selectedApp = app"
                    >
                      Détails
                    </button>
                    <template v-if="isAdmin">
                      <button
                        class="accept-button"
                        :disabled="app.status === 'accepted' || updatingId === app.id"
                        @click="updateStatus(app.id, 'accepted')"
                      >
                        <Check class="button-icon" />
                        Accepter
                      </button>
                      <button
                        class="refuse-button"
                        :disabled="app.status === 'rejected' || updatingId === app.id"
                        @click="updateStatus(app.id, 'rejected')"
                      >
                        <X class="button-icon" />
                        Refuser
                      </button>
                      <button
                        type="button"
                        class="delete-app-button"
                        @click="deleteCandidate(app)"
                      >
                        Supprimer
                      </button>
                    </template>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="totalPages > 1" class="pagination">
          <button class="pagination-button" :disabled="currentPage <= 1" @click="currentPage--">
            <ChevronLeft class="pagination-icon" />
          </button>
          <button
            v-for="page in totalPages"
            :key="page"
            class="pagination-number"
            :class="{ active: page === currentPage }"
            @click="currentPage = page"
          >
            {{ page }}
          </button>
          <button class="pagination-button" :disabled="currentPage >= totalPages" @click="currentPage++">
            <ChevronRight class="pagination-icon" />
          </button>
        </div>
      </main>
    </div>

    <!-- Application Detail Modal -->
    <div v-if="selectedApp" class="detail-overlay" @click.self="selectedApp = null">
      <div class="detail-modal">
        <button type="button" class="detail-close" @click="selectedApp = null">×</button>
        <h2>{{ selectedApp.first_name }} {{ selectedApp.last_name }}</h2>
        <p><strong>Email :</strong> {{ selectedApp.email }}</p>
        <p><strong>Téléphone :</strong> {{ selectedApp.phone }}</p>
        <p><strong>Poste :</strong> {{ selectedApp.position }}</p>
        <p><strong>Statut :</strong> {{ statusLabel(selectedApp.status) }}</p>
        <p><strong>Soumis le :</strong> {{ new Date(selectedApp.created_at).toLocaleString('fr-FR') }}</p>
        <div v-if="selectedApp.cv_file_id" style="margin-top: 14px;">
          <button type="button" class="accept-button" @click="viewCv(selectedApp.cv_file_id)">
            Télécharger / Voir le CV ({{ selectedApp.cv_filename || 'CV' }})
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import Header from '../components/Header.vue';
import {
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  ClipboardCheck,
  Search,
  Check,
  X,
} from 'lucide-vue-next';
import { apiFetch, openPrivateCv } from '../lib/api';
import { useAuth } from '../stores/auth';

const { isAdmin } = useAuth();

const applications = ref([]);
const selectedApp = ref(null);
const loading = ref(true);
const updatingId = ref(null);
const errorMsg = ref('');
const successMsg = ref('');
const searchQuery = ref('');
const statusFilter = ref('all');
const currentPage = ref(1);
const pageSize = 7;

const filteredApplications = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return applications.value.filter((app) => {
    const matchesStatus = statusFilter.value === 'all' || app.status === statusFilter.value;
    const fullName = `${app.first_name} ${app.last_name}`.toLowerCase();
    const matchesQuery =
      !q ||
      fullName.includes(q) ||
      (app.email || '').toLowerCase().includes(q) ||
      (app.position || '').toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });
});

const totalPages = computed(() => Math.max(1, Math.ceil(filteredApplications.value.length / pageSize)));

const paginatedApplications = computed(() => {
  const start = (currentPage.value - 1) * pageSize;
  return filteredApplications.value.slice(start, start + pageSize);
});

watch([searchQuery, statusFilter], () => {
  currentPage.value = 1;
});

function statusLabel(status) {
  if (status === 'accepted') return 'Accepté';
  if (status === 'rejected') return 'Refusé';
  return 'En attente';
}

async function fetchApplications() {
  loading.value = true;
  errorMsg.value = '';
  try {
    applications.value = await apiFetch('/api/applications');
  } catch (err) {
    errorMsg.value = err.message || 'Impossible de charger les candidatures.';
  } finally {
    loading.value = false;
  }
}

async function updateStatus(id, status) {
  errorMsg.value = '';
  successMsg.value = '';
  updatingId.value = id;
  try {
    const updated = await apiFetch(`/api/applications/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    applications.value = applications.value.map((a) => (a.id === id ? updated : a));
    successMsg.value = `Candidature marquée comme ${statusLabel(status).toLowerCase()}.`;
  } catch (err) {
    errorMsg.value = err.message || 'Impossible de mettre à jour le statut.';
  } finally {
    updatingId.value = null;
  }
}

async function deleteCandidate(app) {
  if (!window.confirm(`Supprimer la candidature de ${app.first_name} ${app.last_name} ?`)) {
    return;
  }
  errorMsg.value = '';
  try {
    await apiFetch(`/api/applications/${app.id}`, { method: 'DELETE' });
    applications.value = applications.value.filter((a) => a.id !== app.id);
    successMsg.value = 'Candidature supprimée.';
  } catch (err) {
    errorMsg.value = err.message || 'Impossible de supprimer la candidature.';
  }
}

async function viewCv(cvFileId) {
  errorMsg.value = '';
  try {
    await openPrivateCv(cvFileId);
  } catch (err) {
    errorMsg.value = err.message || 'Impossible d\'ouvrir le CV.';
  }
}

onMounted(() => {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL('../views/Formulaire.css', import.meta.url).href;
  link.id = 'formulaire-style';
  document.head.appendChild(link);
  fetchApplications();
});

onBeforeUnmount(() => {
  const existing = document.getElementById('formulaire-style');
  if (existing) existing.remove();
});
</script>

<style scoped>
.status-banner {
  padding: 10px 14px;
  border-radius: 6px;
  margin-bottom: 14px;
  font-size: 0.9rem;
}
.status-banner.error {
  background: #fee2e2;
  color: #991b1b;
}
.status-banner.success {
  background: #dcfce7;
  color: #166534;
}
.table-state {
  padding: 28px;
  text-align: center;
  color: #64748b;
}
.btn-link {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
}
.no-cv {
  color: #94a3b8;
  font-size: 0.85rem;
}
.status-pill {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
}
.status-pill.pending {
  background: #fef3c7;
  color: #92400e;
}
.status-pill.accepted {
  background: #dcfce7;
  color: #166534;
}
.status-pill.rejected {
  background: #fee2e2;
  color: #991b1b;
}
.detail-button {
  padding: 6px 10px;
  border: 1px solid #cbd5e1;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.82rem;
}
.delete-app-button {
  padding: 6px 10px;
  border: none;
  background: #64748b;
  color: white;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.82rem;
}
.detail-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1200;
  padding: 16px;
}
.detail-modal {
  background: white;
  border-radius: 12px;
  padding: 24px;
  max-width: 460px;
  width: 100%;
  position: relative;
  text-align: left;
  line-height: 1.7;
}
.detail-close {
  position: absolute;
  top: 10px;
  right: 14px;
  border: none;
  background: none;
  font-size: 24px;
  cursor: pointer;
}
</style>
