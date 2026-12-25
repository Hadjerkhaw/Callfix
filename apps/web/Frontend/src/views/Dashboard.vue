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
        <div class="dash-topbar">
          <div>
            <h1>Tableau de bord</h1>
            <p class="dash-sub">Données en direct depuis PostgreSQL (Neon)</p>
          </div>
          <button type="button" class="refresh-btn" @click="loadAll" :disabled="loading">
            {{ loading ? 'Actualisation...' : 'Actualiser' }}
          </button>
        </div>

        <div v-if="errorMsg" class="dash-alert error">{{ errorMsg }}</div>
        <div v-if="successMsg" class="dash-alert success">{{ successMsg }}</div>

        <div v-if="!isAdmin" class="non-admin-card">
          <h2>Espace Utilisateur</h2>
          <p>Connecté en tant que <strong>{{ profile?.email }}</strong> (rôle : <strong>{{ profile?.role }}</strong>).</p>
          <p>Consultez <router-link to="/dashboard/formulaire">vos candidatures</router-link> ou gérez <router-link to="/profile">votre profil</router-link>.</p>
        </div>

        <template v-else>
          <!-- Real PostgreSQL Statistics -->
          <div class="stats-container">
            <div class="stat-card">
              <div class="stat-icon"><Users class="icon" /></div>
              <div class="stat-value">{{ stats.users }}</div>
              <div class="stat-label">Utilisateurs inscrits</div>
            </div>

            <div class="stat-card">
              <div class="stat-icon"><Inbox class="icon" /></div>
              <div class="stat-value">{{ stats.services }}</div>
              <div class="stat-label">Services</div>
            </div>

            <div class="stat-card">
              <div class="stat-icon"><ClipboardCheck class="icon" /></div>
              <div class="stat-value">{{ stats.applications }}</div>
              <div class="stat-label">Candidatures ({{ stats.pending_applications }} en attente)</div>
            </div>

            <div class="stat-card">
              <div class="stat-icon"><UserCog class="icon" /></div>
              <div class="stat-value">{{ stats.pending_tips }}</div>
              <div class="stat-label">Conseils en attente</div>
            </div>
          </div>

          <div class="secondary-stats">
            <span>Admins : <strong>{{ stats.admins }}</strong></span>
            <span>Prestataires : <strong>{{ stats.workers }}</strong></span>
            <span>Clients : <strong>{{ stats.clients }}</strong></span>
            <span>Avis clients : <strong>{{ stats.reviews }}</strong> ({{ stats.pending_reviews }} en attente)</span>
            <span>Conseils approuvés : <strong>{{ stats.approved_tips }}</strong></span>
            <span>Équipes partenaires : <strong>{{ stats.partner_teams }}</strong></span>
            <span>Écoles : <strong>{{ stats.institutions }}</strong></span>
          </div>

          <!-- Admin Management Tabs -->
          <div class="admin-tabs">
            <button
              v-for="tab in tabs"
              :key="tab.id"
              type="button"
              class="tab-btn"
              :class="{ active: activeTab === tab.id }"
              @click="activeTab = tab.id"
            >
              {{ tab.label }}
            </button>
          </div>

          <!-- Tab: Users -->
          <section v-if="activeTab === 'users'" class="panel-card">
            <div class="panel-header">
              <h2>Gestion des utilisateurs ({{ users.length }})</h2>
              <input v-model="userSearch" type="text" class="panel-search" placeholder="Rechercher un utilisateur..." />
            </div>
            <div class="table-wrap">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>Nom</th>
                    <th>Email</th>
                    <th>Rôle</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="u in filteredUsers" :key="u.id">
                    <td>{{ u.first_name }} {{ u.last_name }}</td>
                    <td>{{ u.email }}</td>
                    <td><span class="role-pill" :class="u.role">{{ u.role }}</span></td>
                    <td class="actions-row">
                      <button
                        v-if="u.id !== profile?.id"
                        type="button"
                        class="btn-sm info"
                        @click="toggleUserRole(u)"
                      >
                        {{ u.role === 'admin' ? 'Passer user' : 'Passer admin' }}
                      </button>
                      <button
                        v-if="u.id !== profile?.id"
                        type="button"
                        class="btn-sm danger"
                        @click="confirmAction(`Supprimer l'utilisateur ${u.email} ?`, () => deleteUser(u.id))"
                      >
                        Supprimer
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <!-- Tab: Services -->
          <section v-if="activeTab === 'services'" class="panel-card">
            <div class="panel-header">
              <h2>Gestion des services ({{ services.length }})</h2>
              <router-link to="/services" class="btn-sm info">+ Gérer sur la page Services</router-link>
            </div>
            <div class="table-wrap">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>Titre</th>
                    <th>Catégorie</th>
                    <th>Téléphone</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="s in services" :key="s.id">
                    <td>{{ s.title }}</td>
                    <td>{{ s.category }}</td>
                    <td>{{ s.provider_phone || '—' }}</td>
                    <td>
                      <button
                        type="button"
                        class="btn-sm danger"
                        @click="confirmAction('Supprimer le service ' + s.title + ' ?', () => deleteService(s.id))"
                      >
                        Supprimer
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <!-- Tab: Reviews -->
          <section v-if="activeTab === 'reviews'" class="panel-card">
            <div class="panel-header">
              <h2>Modération des avis ({{ reviews.length }})</h2>
            </div>
            <div class="table-wrap">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>Auteur</th>
                    <th>Service</th>
                    <th>Note</th>
                    <th>Commentaire</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="r in reviews" :key="r.id">
                    <td>{{ r.author_name }}</td>
                    <td>{{ r.service_label }}</td>
                    <td>{{ r.rating }}/5</td>
                    <td class="comment-cell">{{ r.comment }}</td>
                    <td><span class="role-pill" :class="r.status">{{ r.status }}</span></td>
                    <td class="actions-row">
                      <button
                        v-if="r.status !== 'approved'"
                        type="button"
                        class="btn-sm success"
                        @click="updateReviewStatus(r.id, 'approved')"
                      >
                        Approuver
                      </button>
                      <button
                        v-if="r.status !== 'rejected'"
                        type="button"
                        class="btn-sm warn"
                        @click="updateReviewStatus(r.id, 'rejected')"
                      >
                        Rejeter
                      </button>
                      <button
                        type="button"
                        class="btn-sm danger"
                        @click="confirmAction(`Supprimer l'avis de ${r.author_name} ?`, () => deleteReview(r.id))"
                      >
                        Supprimer
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <!-- Tab: Tips -->
          <section v-if="activeTab === 'tips'" class="panel-card">
            <div class="panel-header">
              <h2>Modération des conseils d'urgence ({{ tips.length }})</h2>
            </div>
            <div class="table-wrap">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>Titre</th>
                    <th>Difficulté</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="t in tips" :key="t.id">
                    <td>{{ t.title }}</td>
                    <td>{{ t.difficulty }}</td>
                    <td><span class="role-pill" :class="t.status">{{ t.status }}</span></td>
                    <td class="actions-row">
                      <button
                        v-if="t.status !== 'approved'"
                        type="button"
                        class="btn-sm success"
                        @click="updateTipStatus(t.id, 'approved')"
                      >
                        Approuver
                      </button>
                      <button
                        v-if="t.status !== 'rejected'"
                        type="button"
                        class="btn-sm warn"
                        @click="updateTipStatus(t.id, 'rejected')"
                      >
                        Rejeter
                      </button>
                      <button
                        type="button"
                        class="btn-sm danger"
                        @click="confirmAction('Supprimer le conseil ' + t.title + ' ?', () => deleteTip(t.id))"
                      >
                        Supprimer
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <!-- Tab: Partners & Institutions -->
          <section v-if="activeTab === 'partners'" class="panel-card">
            <div class="panel-header">
              <h2>Équipes partenaires ({{ teams.length }}) & Écoles ({{ institutions.length }})</h2>
            </div>

            <h3>Équipes partenaires</h3>
            <div class="table-wrap">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>Nom</th>
                    <th>Téléphone</th>
                    <th>Email</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="team in teams" :key="team.id">
                    <td>{{ team.title }}</td>
                    <td>{{ team.contact_phone }}</td>
                    <td>{{ team.contact_email }}</td>
                    <td>
                      <button
                        type="button"
                        class="btn-sm danger"
                        @click="confirmAction('Supprimer l\'équipe ' + team.title + ' ?', () => deleteTeam(team.id))"
                      >
                        Supprimer
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3 style="margin-top: 24px;">Établissements de formation</h3>
            <form class="inst-form" @submit.prevent="createInstitution">
              <input v-model="newInst.name" type="text" placeholder="Nom de l'école" required />
              <input v-model="newInst.location" type="text" placeholder="Localisation" required />
              <input v-model="newInst.specialties" type="text" placeholder="Spécialités (séparées par virgules)" />
              <input v-model="newInst.phone_numbers" type="text" placeholder="Téléphones (séparés par virgules)" />
              <button type="submit" class="btn-sm success">Ajouter l'école</button>
            </form>

            <div class="table-wrap">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>Établissement</th>
                    <th>Localisation</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="inst in institutions" :key="inst.id">
                    <td>{{ inst.name }}</td>
                    <td>{{ inst.location }}</td>
                    <td>
                      <button
                        type="button"
                        class="btn-sm danger"
                        @click="confirmAction('Supprimer ' + inst.name + ' ?', () => deleteInstitution(inst.id))"
                      >
                        Supprimer
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </template>
      </main>
    </div>

    <!-- Confirmation Modal -->
    <div v-if="pendingConfirm" class="confirm-overlay" @click.self="pendingConfirm = null">
      <div class="confirm-box">
        <h3>Confirmation requise</h3>
        <p>{{ pendingConfirm.message }}</p>
        <div class="confirm-actions">
          <button type="button" class="btn-sm" @click="pendingConfirm = null">Annuler</button>
          <button type="button" class="btn-sm danger" @click="runConfirmed">Confirmer</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import Header from '../components/Header.vue';
import { LayoutDashboard, ClipboardCheck, Users, UserCog, Inbox } from 'lucide-vue-next';
import { apiFetch } from '../lib/api';
import { useAuth } from '../stores/auth';

const { profile, isAdmin } = useAuth();

const loading = ref(false);
const errorMsg = ref('');
const successMsg = ref('');
const activeTab = ref('users');
const userSearch = ref('');
const pendingConfirm = ref(null);

const tabs = [
  { id: 'users', label: 'Utilisateurs' },
  { id: 'services', label: 'Services' },
  { id: 'reviews', label: 'Avis clients' },
  { id: 'tips', label: 'Conseils Guide' },
  { id: 'partners', label: 'Partenaires & Écoles' },
];

const stats = ref({
  users: 0,
  admins: 0,
  workers: 0,
  clients: 0,
  services: 0,
  applications: 0,
  pending_applications: 0,
  reviews: 0,
  pending_reviews: 0,
  approved_tips: 0,
  pending_tips: 0,
  partner_teams: 0,
  institutions: 0,
});

const users = ref([]);
const services = ref([]);
const reviews = ref([]);
const tips = ref([]);
const teams = ref([]);
const institutions = ref([]);

const newInst = ref({
  name: '',
  location: '',
  specialties: '',
  phone_numbers: '',
});

const filteredUsers = computed(() => {
  const q = userSearch.value.trim().toLowerCase();
  if (!q) return users.value;
  return users.value.filter(
    (u) =>
      `${u.first_name} ${u.last_name}`.toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q)
  );
});

function confirmAction(message, fn) {
  pendingConfirm.value = { message, fn };
}

async function runConfirmed() {
  const action = pendingConfirm.value?.fn;
  pendingConfirm.value = null;
  if (action) await action();
}

async function loadAll() {
  if (!isAdmin.value) return;
  loading.value = true;
  errorMsg.value = '';
  try {
    const [s, u, srv, rev, tps, tms, inst] = await Promise.all([
      apiFetch('/api/admin/stats'),
      apiFetch('/api/admin/users'),
      apiFetch('/api/services'),
      apiFetch('/api/reviews?all=true'),
      apiFetch('/api/tips?all=true'),
      apiFetch('/api/partners/teams'),
      apiFetch('/api/partners/institutions'),
    ]);
    stats.value = s;
    users.value = u;
    services.value = srv;
    reviews.value = rev;
    tips.value = tps;
    teams.value = tms;
    institutions.value = inst;
  } catch (err) {
    errorMsg.value = err.message || 'Impossible de charger les données administrateur.';
  } finally {
    loading.value = false;
  }
}

async function toggleUserRole(u) {
  errorMsg.value = '';
  successMsg.value = '';
  const nextRole = u.role === 'admin' ? 'user' : 'admin';
  try {
    const updated = await apiFetch(`/api/admin/users/${u.id}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role: nextRole }),
    });
    users.value = users.value.map((item) => (item.id === u.id ? updated : item));
    successMsg.value = `Rôle de ${u.email} mis à jour vers ${nextRole}.`;
  } catch (err) {
    errorMsg.value = err.message;
  }
}

async function deleteUser(id) {
  errorMsg.value = '';
  try {
    await apiFetch(`/api/admin/users/${id}`, { method: 'DELETE' });
    users.value = users.value.filter((u) => u.id !== id);
    stats.value.users = Math.max(0, stats.value.users - 1);
    successMsg.value = 'Utilisateur supprimé.';
  } catch (err) {
    errorMsg.value = err.message;
  }
}

async function deleteService(id) {
  errorMsg.value = '';
  try {
    await apiFetch(`/api/services/${id}`, { method: 'DELETE' });
    services.value = services.value.filter((s) => s.id !== id);
    stats.value.services = Math.max(0, stats.value.services - 1);
    successMsg.value = 'Service supprimé.';
  } catch (err) {
    errorMsg.value = err.message;
  }
}

async function updateReviewStatus(id, status) {
  errorMsg.value = '';
  try {
    const updated = await apiFetch(`/api/reviews/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    reviews.value = reviews.value.map((r) => (r.id === id ? updated : r));
    successMsg.value = `Statut de l'avis mis à jour (${status}).`;
  } catch (err) {
    errorMsg.value = err.message;
  }
}

async function deleteReview(id) {
  errorMsg.value = '';
  try {
    await apiFetch(`/api/reviews/${id}`, { method: 'DELETE' });
    reviews.value = reviews.value.filter((r) => r.id !== id);
    stats.value.reviews = Math.max(0, stats.value.reviews - 1);
    successMsg.value = 'Avis supprimé.';
  } catch (err) {
    errorMsg.value = err.message;
  }
}

async function updateTipStatus(id, status) {
  errorMsg.value = '';
  try {
    const updated = await apiFetch(`/api/tips/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
    tips.value = tips.value.map((t) => (t.id === id ? updated : t));
    successMsg.value = `Conseil marqué comme ${status}.`;
    loadAll();
  } catch (err) {
    errorMsg.value = err.message;
  }
}

async function deleteTip(id) {
  errorMsg.value = '';
  try {
    await apiFetch(`/api/tips/${id}`, { method: 'DELETE' });
    tips.value = tips.value.filter((t) => t.id !== id);
    successMsg.value = 'Conseil supprimé.';
    loadAll();
  } catch (err) {
    errorMsg.value = err.message;
  }
}

async function deleteTeam(id) {
  errorMsg.value = '';
  try {
    await apiFetch(`/api/partners/teams/${id}`, { method: 'DELETE' });
    teams.value = teams.value.filter((t) => t.id !== id);
    stats.value.partner_teams = Math.max(0, stats.value.partner_teams - 1);
    successMsg.value = 'Équipe supprimée.';
  } catch (err) {
    errorMsg.value = err.message;
  }
}

async function createInstitution() {
  errorMsg.value = '';
  try {
    const created = await apiFetch('/api/partners/institutions', {
      method: 'POST',
      body: JSON.stringify({
        name: newInst.value.name.trim(),
        location: newInst.value.location.trim(),
        specialties: newInst.value.specialties.split(',').map((s) => s.trim()).filter(Boolean),
        phone_numbers: newInst.value.phone_numbers.split(',').map((p) => p.trim()).filter(Boolean),
      }),
    });
    institutions.value.push(created);
    stats.value.institutions += 1;
    newInst.value = { name: '', location: '', specialties: '', phone_numbers: '' };
    successMsg.value = 'Établissement ajouté.';
  } catch (err) {
    errorMsg.value = err.message;
  }
}

async function deleteInstitution(id) {
  errorMsg.value = '';
  try {
    await apiFetch(`/api/partners/institutions/${id}`, { method: 'DELETE' });
    institutions.value = institutions.value.filter((i) => i.id !== id);
    stats.value.institutions = Math.max(0, stats.value.institutions - 1);
    successMsg.value = 'Établissement supprimé.';
  } catch (err) {
    errorMsg.value = err.message;
  }
}

onMounted(() => {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL('../views/Dashboard.css', import.meta.url).href;
  link.id = 'dashboard-style';
  document.head.appendChild(link);
  loadAll();
});

onBeforeUnmount(() => {
  const existing = document.getElementById('dashboard-style');
  if (existing) existing.remove();
});
</script>

<style scoped>
.dash-topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  gap: 12px;
  flex-wrap: wrap;
}
.dash-topbar h1 {
  font-size: 1.75rem;
  color: #0e2a47;
}
.dash-sub {
  color: #64748b;
  font-size: 0.9rem;
}
.refresh-btn {
  background: #0e4c73;
  color: white;
  border: none;
  padding: 9px 16px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}
.dash-alert {
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 16px;
}
.dash-alert.error {
  background: #fee2e2;
  color: #991b1b;
}
.dash-alert.success {
  background: #dcfce7;
  color: #166534;
}
.non-admin-card,
.panel-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
}
.secondary-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  background: white;
  padding: 14px 20px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  margin-bottom: 20px;
  font-size: 0.9rem;
}
.admin-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}
.tab-btn {
  padding: 9px 16px;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  background: white;
  color: #334155;
  font-weight: 600;
  cursor: pointer;
}
.tab-btn.active {
  background: #0e4c73;
  color: white;
  border-color: #0e4c73;
}
.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}
.panel-search {
  padding: 8px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  min-width: 220px;
}
.table-wrap {
  overflow-x: auto;
}
.admin-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 560px;
}
.admin-table th,
.admin-table td {
  padding: 12px;
  border-bottom: 1px solid #e2e8f0;
  text-align: left;
  font-size: 0.9rem;
}
.admin-table th {
  background: #f8fafc;
  color: #475569;
}
.comment-cell {
  max-width: 260px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.actions-row {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.btn-sm {
  padding: 6px 10px;
  border: none;
  border-radius: 6px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  display: inline-block;
}
.btn-sm.info {
  background: #e0f2fe;
  color: #0369a1;
}
.btn-sm.success {
  background: #16a34a;
  color: white;
}
.btn-sm.warn {
  background: #d97706;
  color: white;
}
.btn-sm.danger {
  background: #dc2626;
  color: white;
}
.role-pill {
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 600;
  background: #e2e8f0;
  color: #334155;
}
.role-pill.admin,
.role-pill.approved {
  background: #dcfce7;
  color: #166534;
}
.role-pill.pending {
  background: #fef3c7;
  color: #92400e;
}
.role-pill.rejected {
  background: #fee2e2;
  color: #991b1b;
}
.inst-form {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 10px;
  margin: 12px 0 18px;
}
.inst-form input {
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
}
.confirm-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1200;
  padding: 16px;
}
.confirm-box {
  background: white;
  border-radius: 10px;
  padding: 24px;
  max-width: 400px;
  width: 100%;
}
.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 18px;
}
</style>
