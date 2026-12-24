<template>
  
        

        
  <div class="app">

          <Header />
    <!-- Navigation -->
    <nav class="navbar" v-if="currentPage !== 'home'">
      <div class="container">
        <button class="back-button" @click="navigateTo('home')">
          <span class="icon">←</span> Retour
        </button>
      </div>
    </nav>

    <!-- Home Page -->
    <div v-if="currentPage === 'home'">
      <!-- Hero Section -->
      <header class="hero">
        <div class="container">
          <h1>Guide d'Urgence Maison</h1>
          <p>Conseils essentiels et guidance pour gérer les urgences domestiques courantes de manière sûre et efficace.</p>
        </div>
      </header>

      <!-- Emergency Tips Section -->
      <section class="tips-section">
        <div class="container">
          <h2>Conseils d'Urgence</h2>
          <div v-if="loadError" class="guide-error">{{ loadError }}</div>
          <div v-if="loadingTips" class="empty-message">Chargement des conseils...</div>
          <div v-else-if="allTips.length === 0" class="empty-message">Aucun conseil d'urgence disponible.</div>
          <div v-else class="tips-grid">
            <div class="tip-card" v-for="tip in allTips" :key="tip.id" @click="viewTipDetail(tip.slug)">
              <div class="tip-header">
                <div class="tip-icon" :class="tip.iconClass">
                  <span class="icon">{{ tip.iconSymbol }}</span>
                </div>
                <h3>{{ tip.title }}</h3>
                <span v-if="tip.isUserSubmitted" class="community-badge">Communauté</span>
              </div>
              <div class="tip-content">
                <p>{{ tip.description }}</p>
              </div>
              <div class="tip-footer">
                <button class="button outline" @click.stop="viewTipDetail(tip.slug)">Lire la suite</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Contribute Section -->
      <section class="contribute-section">
        <div class="container">
          <h2>Contribuer un Conseil</h2>
          <p>Partagez vos connaissances et aidez les autres à rester en sécurité lors d'urgences domestiques.</p>
          <button class="button primary" @click="showContributeModal = true">
            <span class="icon">⚠️</span> Ajouter Votre Conseil
          </button>
        </div>
      </section>

      <!-- Footer -->
      <footer class="footer">
        <div class="container">
          <div class="footer-links">
            <a href="#" @click.prevent="navigateTo('admin')">Administration</a>
          </div>
          <p>© {{ new Date().getFullYear() }} Guide d'Urgence Maison. Tous droits réservés.</p>
        </div>
      </footer>
    </div>

    <!-- Tip Detail Page -->
    <div v-if="currentPage === 'detail'" class="tip-detail-page">
      <!-- Detail Hero -->
      <header class="detail-hero">
        <div class="container">
          <div class="tip-detail-header">
            <div class="tip-detail-icon" :class="currentTip.iconClass">
              <span class="icon">{{ currentTip.iconSymbol }}</span>
            </div>
            <div>
              <h1>{{ currentTip.title }}</h1>
              <span v-if="currentTip.isUserSubmitted" class="community-badge large">Conseil de la communauté</span>
            </div>
          </div>
          <p>{{ currentTip.description }}</p>
        </div>
      </header>

      <!-- Quick Info -->
      <section class="quick-info">
        <div class="container">
          <div class="info-grid">
            <div class="info-item">
              <span class="info-icon">⏱️</span>
              <div>
                <p class="info-label">Temps requis</p>
                <p class="info-value">{{ currentTip.timeRequired }}</p>
              </div>
            </div>
            <div class="info-item">
              <span class="info-icon">🛡️</span>
              <div>
                <p class="info-label">Niveau</p>
                <span class="badge" :class="getDifficultyClass(currentTip.difficulty)">
                  {{ currentTip.difficulty }}
                </span>
              </div>
            </div>
            <div class="info-item">
              <span class="info-icon">👥</span>
              <div>
                <p class="info-label">Pour</p>
                <p class="info-value">Tous les âges</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Main Content -->
      <section class="detail-content">
        <div class="container">
          <div class="detail-grid">
            <!-- Steps -->
            <div class="detail-main">
              <div class="card">
                <div class="card-header">
                  <h2>Étapes à suivre</h2>
                </div>
                <div class="card-content">
                  <ol class="steps-list" v-if="currentTip.steps && currentTip.steps.length > 0">
                    <li v-for="(step, index) in currentTip.steps" :key="index">
                      <div class="step-number">{{ index + 1 }}</div>
                      <p>{{ step }}</p>
                    </li>
                  </ol>
                  <p v-else class="empty-message">Aucune étape spécifiée</p>
                </div>
              </div>
            </div>

            <!-- Sidebar -->
            <div class="detail-sidebar">
              <!-- Materials -->
              <div class="card">
                <div class="card-header">
                  <h2>Matériel nécessaire</h2>
                </div>
                <div class="card-content">
                  <ul class="materials-list" v-if="currentTip.materials && currentTip.materials.length > 0">
                    <li v-for="(material, index) in currentTip.materials" :key="index">
                      <div class="dot"></div>
                      <span>{{ material }}</span>
                    </li>
                  </ul>
                  <p v-else class="empty-message">Aucun matériel spécifique requis</p>
                </div>
              </div>

              <!-- Warnings -->
              <div class="card warning-card" v-if="currentTip.warnings && currentTip.warnings.length > 0">
                <div class="card-header warning">
                  <h2><span class="icon">⚠️</span> Avertissements</h2>
                </div>
                <div class="card-content">
                  <ul class="warnings-list">
                    <li v-for="(warning, index) in currentTip.warnings" :key="index">
                      <div class="warning-dot"></div>
                      <span>{{ warning }}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- Admin Page -->
    <div v-if="currentPage === 'admin'" class="admin-page">
      <!-- Admin Hero -->
      <header class="admin-hero">
        <div class="container">
          <h1>Administration</h1>
          <p>Gérer les conseils détaillés soumis par la communauté</p>
        </div>
      </header>

      <div class="container">
        <div v-if="!isAdmin" class="card" style="padding: 24px; text-align: center;">
          <h2>Accès administrateur requis</h2>
          <p style="margin: 12px 0;">Vous devez être connecté avec un compte administrateur pour modérer les conseils.</p>
          <router-link to="/signin" class="button primary" style="display: inline-block; text-decoration: none;">Se connecter</router-link>
        </div>
        <div v-else class="admin-grid">
          <!-- Pending Tips -->
          <div class="admin-main">
            <div class="card">
              <div class="card-header">
                <h2>Conseils détaillés en attente de validation</h2>
                <p>{{ pendingTips.length }} conseil(s) détaillé(s) en attente de votre révision</p>
              </div>
              <div class="card-content">
                <div v-if="pendingTips.length === 0" class="empty-message">
                  Aucun conseil en attente
                </div>
                <div v-else class="pending-tips">
                  <div 
                    v-for="tip in pendingTips" 
                    :key="tip.id" 
                    class="pending-tip-item"
                    :class="{ 'selected': selectedTip && selectedTip.id === tip.id }"
                    @click="selectedTip = tip"
                  >
                    <div class="pending-tip-header">
                      <h3>{{ tip.title }}</h3>
                      <div class="badges">
                        <span class="badge outline">En attente</span>
                        <span class="badge secondary">{{ tip.difficulty }}</span>
                      </div>
                    </div>
                    <p>{{ tip.description }}</p>
                    <div class="pending-tip-footer">
                      <span>Soumis le {{ formatDate(tip.submittedAt) }}</span>
                      <div class="tip-stats">
                        <span>{{ tip.steps.length }} étapes</span>
                        <span>{{ tip.materials.length }} matériaux</span>
                        <span>{{ tip.warnings.length }} avertissements</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Published Tips Management -->
            <div class="card published-tips-card">
              <div class="card-header">
                <h2>Conseils publiés de la communauté</h2>
                <p>{{ approvedTips.length }} conseil(s) publié(s) par la communauté</p>
              </div>
              <div class="card-content">
                <div v-if="approvedTips.length === 0" class="empty-message">
                  Aucun conseil publié par la communauté
                </div>
                <div v-else class="published-tips">
                  <div 
                    v-for="tip in approvedTips" 
                    :key="tip.id" 
                    class="published-tip-item"
                  >
                    <div class="published-tip-header">
                      <h3>{{ tip.title }}</h3>
                      <div class="tip-actions">
                        <button 
                          class="button small outline"
                          @click="viewTipDetail(tip.slug)"
                        >
                          <span class="icon">👁️</span> Voir
                        </button>
                        <button 
                          class="button small danger"
                          @click="confirmDeleteTip(tip)"
                        >
                          <span class="icon">🗑️</span> Supprimer
                        </button>
                      </div>
                    </div>
                    <p>{{ tip.description }}</p>
                    <div class="published-tip-footer">
                      <span class="badge success">Publié</span>
                      <span class="community-badge">Communauté</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- History -->
            <div class="card history-card">
              <div class="card-header">
                <h2>Historique des décisions</h2>
              </div>
              <div class="card-content">
                <div v-if="processedTips.length === 0" class="empty-message">
                  Aucun historique
                </div>
                <div v-else class="history-list">
                  <div v-for="tip in processedTips.slice(0, 5)" :key="tip.id" class="history-item">
                    <div>
                      <p class="history-title">{{ tip.title }}</p>
                      <p class="history-date">{{ formatDate(tip.submittedAt) }}</p>
                    </div>
                    <div class="history-actions">
                      <span class="badge" :class="tip.status === 'approved' ? 'success' : 'danger'">
                        {{ tip.status === 'approved' ? 'Approuvé' : 'Rejeté' }}
                      </span>
                      <button 
                        class="button small danger"
                        @click="deleteTipFromHistory(tip.id)"
                        title="Supprimer de l'historique"
                      >
                        <span class="icon">🗑️</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Tip Details -->
          <div class="admin-sidebar">
            <div class="card" v-if="selectedTip">
              <div class="card-header">
                <h2><span class="icon">👁️</span> Détails du conseil</h2>
              </div>
              <div class="card-content tip-details">
                <div class="detail-section">
                  <h3>Titre</h3>
                  <p>{{ selectedTip.title }}</p>
                </div>

                <div class="detail-section">
                  <h3>Description</h3>
                  <p>{{ selectedTip.description }}</p>
                </div>

                <div class="detail-grid">
                  <div class="detail-section">
                    <h3>Temps requis</h3>
                    <span class="badge outline">{{ selectedTip.timeRequired }}</span>
                  </div>
                  <div class="detail-section">
                    <h3>Difficulté</h3>
                    <span class="badge" :class="getDifficultyClass(selectedTip.difficulty)">
                      {{ selectedTip.difficulty }}
                    </span>
                  </div>
                </div>

                <div class="separator"></div>

                <div class="detail-section">
                  <h3>Étapes ({{ selectedTip.steps.length }})</h3>
                  <div class="scrollable-content">
                    <div v-for="(step, index) in selectedTip.steps" :key="index" class="step-item">
                      <span class="step-number small">{{ index + 1 }}</span>
                      <p>{{ step }}</p>
                    </div>
                  </div>
                </div>

                <div class="detail-section">
                  <h3>Matériel nécessaire ({{ selectedTip.materials.length }})</h3>
                  <div class="scrollable-content">
                    <div v-for="(material, index) in selectedTip.materials" :key="index" class="material-item">
                      <div class="dot"></div>
                      <span>{{ material }}</span>
                    </div>
                  </div>
                </div>

                <div class="detail-section" v-if="selectedTip.warnings.length > 0">
                  <h3 class="warning-text">Avertissements ({{ selectedTip.warnings.length }})</h3>
                  <div class="scrollable-content">
                    <div v-for="(warning, index) in selectedTip.warnings" :key="index" class="warning-item">
                      <div class="warning-dot"></div>
                      <span>{{ warning }}</span>
                    </div>
                  </div>
                </div>

                <div class="detail-section" v-if="selectedTip.email">
                  <h3>Email</h3>
                  <p>{{ selectedTip.email }}</p>
                </div>

                <div class="detail-section">
                  <h3>Date de soumission</h3>
                  <p>{{ formatDetailDate(selectedTip.submittedAt) }}</p>
                </div>

                <div class="action-buttons">
                  <button class="button success" @click="updateTipStatus(selectedTip.id, 'approved')">
                    <span class="icon">✓</span> Approuver
                  </button>
                  <button class="button danger" @click="updateTipStatus(selectedTip.id, 'rejected')">
                    <span class="icon">✕</span> Rejeter
                  </button>
                  <button class="button outline danger" @click="deleteTipPermanently(selectedTip.id)">
                    <span class="icon">🗑️</span> Supprimer définitivement
                  </button>
                </div>
              </div>
            </div>
            <div class="card empty-details" v-else>
              <div class="card-content">
                <span class="icon large">👁️</span>
                <p>Sélectionnez un conseil pour voir les détails complets</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Contribute Modal -->
    <div class="modal" v-if="showContributeModal">
      <div class="modal-overlay" @click="showContributeModal = false"></div>
      <div class="modal-container">
        <div class="modal-header">
          <h2>Contribuer un Conseil d'Urgence Détaillé</h2>
          <p>Partagez vos connaissances détaillées pour aider les autres à gérer les urgences domestiques.</p>
          <button class="close-button" @click="showContributeModal = false">✕</button>
        </div>
        <div class="modal-content">
          <form @submit.prevent="submitTip">
            <!-- Basic Information -->
            <div class="form-section">
              <h3>Informations générales</h3>
              
              <div class="form-group">
                <label for="title">Titre du Conseil</label>
                <input 
                  id="title" 
                  type="text" 
                  v-model="formData.title" 
                  placeholder="Ex: Comment gérer un petit incendie de cuisine"
                  required
                >
              </div>

              <div class="form-group">
                <label for="description">Description du Conseil</label>
                <textarea 
                  id="description" 
                  v-model="formData.description" 
                  placeholder="Description générale du conseil d'urgence..."
                  required
                ></textarea>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="timeRequired">Temps requis</label>
                  <select id="timeRequired" v-model="formData.timeRequired" required>
                    <option value="" disabled selected>Sélectionner</option>
                    <option value="Immédiat">Immédiat</option>
                    <option value="5-10 minutes">5-10 minutes</option>
                    <option value="15-30 minutes">15-30 minutes</option>
                    <option value="30-60 minutes">30-60 minutes</option>
                    <option value="1-2 heures">1-2 heures</option>
                    <option value="Variable">Variable</option>
                  </select>
                </div>

                <div class="form-group">
                  <label for="difficulty">Niveau de difficulté</label>
                  <select id="difficulty" v-model="formData.difficulty" required>
                    <option value="" disabled selected>Sélectionner</option>
                    <option value="Facile">Facile</option>
                    <option value="Modéré">Modéré</option>
                    <option value="Difficile">Difficile</option>
                    <option value="Critique">Critique</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- Steps -->
            <div class="form-section">
              <div class="section-header">
                <h3>Étapes à suivre</h3>
                <button type="button" class="button small" @click="addStep">
                  <span class="icon">+</span> Ajouter
                </button>
              </div>

              <div v-for="(step, index) in steps" :key="`step-${index}`" class="dynamic-input">
                <div class="step-number">{{ index + 1 }}</div>
                <textarea 
                  v-model="steps[index]" 
                  :placeholder="`Étape ${index + 1}...`"
                ></textarea>
                <button 
                  type="button" 
                  class="remove-button" 
                  @click="removeStep(index)" 
                  v-if="steps.length > 1"
                >−</button>
              </div>
            </div>

            <!-- Materials -->
            <div class="form-section">
              <div class="section-header">
                <h3>Matériel nécessaire</h3>
                <button type="button" class="button small" @click="addMaterial">
                  <span class="icon">+</span> Ajouter
                </button>
              </div>

              <div v-for="(material, index) in materials" :key="`material-${index}`" class="dynamic-input">
                <input 
                  type="text" 
                  v-model="materials[index]" 
                  placeholder="Ex: Téléphone, Lampe de poche..."
                >
                <button 
                  type="button" 
                  class="remove-button" 
                  @click="removeMaterial(index)" 
                  v-if="materials.length > 1"
                >−</button>
              </div>
            </div>

            <!-- Warnings -->
            <div class="form-section">
              <div class="section-header">
                <h3 class="warning-text">Avertissements</h3>
                <button type="button" class="button small" @click="addWarning">
                  <span class="icon">+</span> Ajouter
                </button>
              </div>

              <div v-for="(warning, index) in warnings" :key="`warning-${index}`" class="dynamic-input">
                <textarea 
                  v-model="warnings[index]" 
                  placeholder="Avertissement de sécurité important..."
                  class="warning-input"
                ></textarea>
                <button 
                  type="button" 
                  class="remove-button" 
                  @click="removeWarning(index)" 
                  v-if="warnings.length > 1"
                >−</button>
              </div>
            </div>

            <!-- Email -->
            <div class="form-group">
              <label for="email">Email (optionnel)</label>
              <input 
                id="email" 
                type="email" 
                v-model="formData.email" 
                placeholder="votre.email@exemple.com"
              >
              <p class="help-text">Nous vous notifierons quand votre conseil sera publié.</p>
            </div>

            <div class="form-footer">
              <p class="note">Les conseils soumis seront révisés par l'administrateur avant d'être publiés.</p>
              <button type="submit" class="button primary">Soumettre le Conseil</button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div class="modal" v-if="showDeleteModal">
      <div class="modal-overlay" @click="showDeleteModal = false"></div>
      <div class="modal-container small">
        <div class="modal-header">
          <h2>Confirmer la suppression</h2>
          <button class="close-button" @click="showDeleteModal = false">✕</button>
        </div>
        <div class="modal-content">
          <div class="delete-confirmation">
            <div class="warning-icon">⚠️</div>
            <h3>Êtes-vous sûr de vouloir supprimer ce conseil ?</h3>
            <p><strong>{{ tipToDelete?.title }}</strong></p>
            <p class="warning-text">Cette action est irréversible. Le conseil sera définitivement supprimé et ne pourra plus être récupéré.</p>
            
            <div class="delete-actions">
              <button class="button outline" @click="showDeleteModal = false">
                Annuler
              </button>
              <button class="button danger" @click="executeDelete">
                <span class="icon">🗑️</span> Supprimer définitivement
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Toast Notification -->
    <div class="toast" v-if="toast.show">
      <div class="toast-content" :class="toast.type">
        <span class="toast-icon">{{ toast.icon }}</span>
        <div>
          <h4>{{ toast.title }}</h4>
          <p>{{ toast.message }}</p>
        </div>
        <button class="toast-close" @click="toast.show = false">✕</button>
      </div>
    </div>
  </div>
</template>

<script>
import Header from '../components/Header.vue';
import { apiFetch } from '../lib/api';
import { useAuth } from '../stores/auth';

function normalizeTip(id, row) {
  return {
    id,
    title: row.title,
    description: row.description,
    iconSymbol: row.icon_symbol || '⚠️',
    iconClass: row.icon_class || 'warning',
    slug: row.slug,
    timeRequired: row.time_required,
    difficulty: row.difficulty,
    materials: row.materials || [],
    warnings: row.warnings || [],
    steps: row.steps || [],
    email: row.submitter_email || '',
    isUserSubmitted: row.is_user_submitted,
    status: row.status,
    submittedAt: row.created_at || new Date().toISOString(),
  };
}

export default {
  components: {
    Header,
  },
  setup() {
    const { user, isAdmin } = useAuth();
    return { authUser: user, isAdmin };
  },
  data() {
    return {
      currentPage: 'home',
      currentTip: null,
      showContributeModal: false,
      showDeleteModal: false,
      selectedTip: null,
      tipToDelete: null,
      deleteType: '',
      loadingTips: true,
      loadError: '',
      toast: {
        show: false,
        title: '',
        message: '',
        type: 'success',
        icon: '✓',
      },
      formData: {
        title: '',
        description: '',
        timeRequired: '',
        difficulty: '',
        email: '',
      },
      steps: [''],
      materials: [''],
      warnings: [''],
      tips: [],
    };
  },
  computed: {
    allTips() {
      return this.tips.filter((t) => t.status === 'approved');
    },
    approvedTips() {
      return this.tips.filter((t) => t.status === 'approved' && t.isUserSubmitted);
    },
    pendingTips() {
      return this.tips.filter((t) => t.status === 'pending');
    },
    processedTips() {
      return this.tips.filter((t) => t.status !== 'pending' && t.isUserSubmitted);
    },
  },
  mounted() {
    this.loadData();
  },
  methods: {
    async loadData() {
      this.loadingTips = true;
      this.loadError = '';
      try {
        const endpoint = this.isAdmin ? '/api/tips?all=true' : '/api/tips';
        const rows = await apiFetch(endpoint);
        this.tips = (rows || []).map((r) => normalizeTip(r.id, r));
      } catch (err) {
        this.loadError = err.message || 'Impossible de charger les conseils d\'urgence.';
      } finally {
        this.loadingTips = false;
      }
    },

    navigateTo(page) {
      this.currentPage = page;
      if (page === 'admin') {
        this.loadData();
      }
      window.scrollTo(0, 0);
    },

    viewTipDetail(slug) {
      const tip = this.allTips.find((t) => t.slug === slug);
      if (tip) {
        this.currentTip = tip;
        this.navigateTo('detail');
      }
    },

    confirmDeleteTip(tip) {
      this.tipToDelete = tip;
      this.deleteType = 'published';
      this.showDeleteModal = true;
    },

    deleteTipFromHistory(tipId) {
      const tip = this.tips.find((t) => t.id === tipId);
      if (tip) {
        this.tipToDelete = tip;
        this.deleteType = 'history';
        this.showDeleteModal = true;
      }
    },

    deleteTipPermanently(tipId) {
      const tip = this.tips.find((t) => t.id === tipId);
      if (tip) {
        this.tipToDelete = tip;
        this.deleteType = 'pending';
        this.showDeleteModal = true;
      }
    },

    async executeDelete() {
      if (!this.tipToDelete) return;
      const tipId = this.tipToDelete.id;

      try {
        await apiFetch(`/api/tips/${tipId}`, { method: 'DELETE' });

        this.tips = this.tips.filter((t) => t.id !== tipId);
        if (this.selectedTip && this.selectedTip.id === tipId) {
          this.selectedTip = null;
        }
        this.showToast('Conseil supprimé', 'Le conseil a été supprimé définitivement.', 'success');
      } catch (err) {
        this.showToast('Erreur', err.message || 'Suppression impossible.', 'danger');
      } finally {
        this.showDeleteModal = false;
        this.tipToDelete = null;
        this.deleteType = '';
      }
    },

    addStep() {
      this.steps.push('');
    },
    removeStep(index) {
      if (this.steps.length > 1) this.steps.splice(index, 1);
    },
    addMaterial() {
      this.materials.push('');
    },
    removeMaterial(index) {
      if (this.materials.length > 1) this.materials.splice(index, 1);
    },
    addWarning() {
      this.warnings.push('');
    },
    removeWarning(index) {
      if (this.warnings.length > 1) this.warnings.splice(index, 1);
    },

    resetForm() {
      this.formData = {
        title: '',
        description: '',
        timeRequired: '',
        difficulty: '',
        email: '',
      };
      this.steps = [''];
      this.materials = [''];
      this.warnings = [''];
    },

    async submitTip() {
      try {
        const created = await apiFetch('/api/tips', {
          method: 'POST',
          body: JSON.stringify({
            title: this.formData.title.trim(),
            description: this.formData.description.trim(),
            time_required: this.formData.timeRequired,
            difficulty: this.formData.difficulty,
            steps: this.steps.map((s) => s.trim()).filter(Boolean),
            materials: this.materials.map((m) => m.trim()).filter(Boolean),
            warnings: this.warnings.map((w) => w.trim()).filter(Boolean),
            submitter_email: this.formData.email?.trim() || null,
          }),
        });

        this.tips.unshift(normalizeTip(created.id, created));
        this.showToast('Conseil soumis', 'Votre conseil détaillé a été soumis pour révision.', 'success');
        this.resetForm();
        this.showContributeModal = false;
      } catch (err) {
        this.showToast('Erreur', err.message || 'Impossible de soumettre le conseil.', 'danger');
      }
    },

    async updateTipStatus(tipId, status) {
      try {
        const updated = await apiFetch(`/api/tips/${tipId}`, {
          method: 'PUT',
          body: JSON.stringify({ status }),
        });

        this.tips = this.tips.map((t) => (t.id === tipId ? normalizeTip(updated.id, updated) : t));

        this.showToast(
          status === 'approved' ? 'Conseil approuvé' : 'Conseil rejeté',
          status === 'approved' ? 'Le conseil a été publié sur le site.' : 'Le conseil a été rejeté.',
          status === 'approved' ? 'success' : 'danger'
        );
        this.selectedTip = null;
      } catch (err) {
        this.showToast('Erreur', err.message || 'Impossible de mettre à jour le statut.', 'danger');
      }
    },

    showToast(title, message, type = 'success') {
      this.toast = {
        show: true,
        title,
        message,
        type,
        icon: type === 'success' ? '✓' : type === 'danger' ? '✕' : '⚠️',
      };
      setTimeout(() => {
        this.toast.show = false;
      }, 3000);
    },

    formatDate(dateString) {
      return new Date(dateString).toLocaleDateString('fr-FR');
    },

    formatDetailDate(dateString) {
      return new Date(dateString).toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    },

    getDifficultyClass(difficulty) {
      switch (difficulty) {
        case 'Critique': return 'danger';
        case 'Difficile': return 'warning';
        case 'Modéré': return 'primary';
        case 'Facile': return 'success';
        default: return 'secondary';
      }
    },
  },
};
</script>

<style>
/* Reset and Base Styles */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  line-height: 1.6;
  color: #333;
  background-color: #f8f9fa;
    width: 100%;
}

.app {
width: 100%;

  position: relative;
}
#app {
   width: 100%;
    margin: 0 0;
    padding-top: 50px;
    text-align: center;
}

.container {
  width: 100%;
  
  margin: 0 0;
  padding: 0 20px;
}

h1, h2, h3, h4, h5, h6 {
  margin-bottom: 0.5em;
  font-weight: 600;
  line-height: 1.2;
}

h1 {
  font-size: 2.5rem;
}

h2 {
  font-size: 1.75rem;
}

h3 {
  font-size: 1.25rem;
}

p {
  margin-bottom: 1rem;
}

a {
  color: #1a73e8;
  text-decoration: none;
}

a:hover {
  text-decoration: underline;
}

/* Navigation */
.navbar {
  background-color: #fff;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  padding:0 0;
  width: 100%;
}

.back-button {
  display: inline-flex;
  align-items: center;
  background: none;
  border: none;
  color: #1a73e8;
  font-size: 0.9rem;
  cursor: pointer;
}

.back-button:hover {
  text-decoration: underline;
}

/* Hero Section */
.hero {
  background: linear-gradient(to bottom, #1a73e8, #1e88e5);
  color: white;
  padding: 4rem 0;
  text-align: center;
}

.hero h1 {
  margin-bottom: 1rem;
}

.hero p {
  font-size: 1.2rem;
  max-width: 700px;
  margin: 0 auto;
  opacity: 0.9;
}

/* Tips Section */
.tips-section {
  padding: 3rem 0;
}

.tips-section h2 {
  text-align: center;
  margin-bottom: 2rem;
}

.tips-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.tip-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 5px rgba(0,0,0,0.1);
  overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  border: 1px solid #e0e0e0;
}

.tip-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
}

.tip-header {
  padding: 1.25rem 1.25rem 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  position: relative;
}

.tip-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #e8f0fe;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
}

.tip-icon.flame {
  color: #e53935;
}

.tip-icon.power {
  color: #ffa000;
}

.tip-icon.droplets {
  color: #039be5;
}

.tip-icon.alert {
  color: #7b1fa2;
}

.tip-icon.warning {
  color: #f57c00;
}

.tip-header h3 {
  font-size: 1.1rem;
  margin-bottom: 0;
  flex: 1;
}

.community-badge {
  position: absolute;
  top: 1.25rem;
  right: 1.25rem;
  background-color: #e8f5e9;
  color: #2e7d32;
  font-size: 0.7rem;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
}

.community-badge.large {
  position: static;
  margin-top: 0.5rem;
  font-size: 0.8rem;
}

.tip-content {
  padding: 0.5rem 1.25rem 1.25rem;
  flex: 1;
}

.tip-content p {
  color: #666;
  font-size: 0.95rem;
  margin-bottom: 0;
}

.tip-footer {
  padding: 1.25rem;
  border-top: 1px solid #f0f0f0;
}

/* Contribute Section */
.contribute-section {
  padding: 3rem 0;
  background-color: #e8f0fe;
  text-align: center;
}

.contribute-section h2 {
  margin-bottom: 1rem;
}

.contribute-section p {
  max-width: 600px;
  margin: 0 auto 2rem;
  color: #555;
}

/* Footer */
.footer {
  background-color: #f5f5f5;
  border-top: 1px solid #e0e0e0;
  padding: 2rem 0;
  text-align: center;
}

.footer-links {
  margin-bottom: 1rem;
}

.footer p {
  color: #777;
  font-size: 0.9rem;
  margin-bottom: 0;
}

/* Buttons */
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s, border-color 0.2s;
  border: none;
  font-size: 0.95rem;
}

.button.primary {
  background-color: #1a73e8;
  color: white;
}

.button.primary:hover {
  background-color: #1669d9;
}

.button.outline {
  background-color: transparent;
  border: 1px solid #1a73e8;
  color: #1a73e8;
}

.button.outline:hover {
  background-color: #f0f7ff;
}

.button.outline.danger {
  border-color: #ea4335;
  color: #ea4335;
}

.button.outline.danger:hover {
  background-color: #fef7f7;
}

.button.success {
  background-color: #34a853;
  color: white;
}

.button.success:hover {
  background-color: #2d9249;
}

.button.danger {
  background-color: #ea4335;
  color: white;
}

.button.danger:hover {
  background-color: #d33426;
}

.button.small {
  padding: 0.25rem 0.5rem;
  font-size: 0.8rem;
}

.button .icon {
  margin-right: 0.5rem;
}

/* Detail Page */
.tip-detail-page {
  min-height: 100vh;
}

.detail-hero {
  background: linear-gradient(to bottom, #1a73e8, #1e88e5);
  color: white;
  padding: 3rem 0;
}

.tip-detail-header {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.tip-detail-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  flex-shrink: 0;
}

.quick-info {
  background-color: white;
  border-bottom: 1px solid #e0e0e0;
  padding: 1.5rem 0;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.info-icon {
  font-size: 1.25rem;
}

.info-label {
  font-size: 0.8rem;
  color: #666;
  margin-bottom: 0.25rem;
}

.info-value {
  font-weight: 500;
  margin-bottom: 0;
}

.badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 500;
}

.badge.primary {
  background-color: #e3f2fd;
  color: #1565c0;
}

.badge.success {
  background-color: #e8f5e9;
  color: #2e7d32;
}

.badge.warning {
  background-color: #fff8e1;
  color: #f57f17;
}

.badge.danger {
  background-color: #ffebee;
  color: #c62828;
}

.badge.secondary {
  background-color: #f5f5f5;
  color: #616161;
}

.badge.outline {
  background-color: transparent;
  border: 1px solid #ccc;
  color: #666;
}

.detail-content {
  padding: 3rem 0;
}

.detail-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 1.5rem;
}

.card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 5px rgba(0,0,0,0.1);
  overflow: hidden;
  border: 1px solid #e0e0e0;
}

.card-header {
  padding: 1.25rem;
  border-bottom: 1px solid #f0f0f0;
}

.card-header h2 {
  margin-bottom: 0;
  font-size: 1.25rem;
}

.card-header p {
  color: #666;
  font-size: 0.9rem;
  margin-top: 0.25rem;
  margin-bottom: 0;
}

.card-header.warning h2 {
  color: #c62828;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.card-content {
  padding: 1.25rem;
}

.steps-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.steps-list li {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.25rem;
}

.steps-list li:last-child {
  margin-bottom: 0;
}

.step-number {
  width: 32px;
  height: 32px;
  background-color: #1a73e8;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  flex-shrink: 0;
}

.step-number.small {
  width: 24px;
  height: 24px;
  font-size: 0.8rem;
}

.materials-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.materials-list li {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.materials-list li:last-child {
  margin-bottom: 0;
}

.dot {
  width: 8px;
  height: 8px;
  background-color: #1a73e8;
  border-radius: 50%;
  flex-shrink: 0;
}

.warning-card {
  border-color: #ffcdd2;
}

.warnings-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.warnings-list li {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
  color: #c62828;
}

.warnings-list li:last-child {
  margin-bottom: 0;
}

.warning-dot {
  width: 8px;
  height: 8px;
  background-color: #c62828;
  border-radius: 50%;
  margin-top: 0.5rem;
  flex-shrink: 0;
}

.empty-message {
  text-align: center;
  color: #999;
  padding: 2rem 0;
}

/* Admin Page */
.admin-hero {
  background: linear-gradient(to bottom, #263238, #37474f);
  color: white;
  padding: 3rem 0;
}

.admin-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 1.5rem;
  margin: 2rem 0;
}

.published-tips-card {
  margin-top: 1.5rem;
}

.history-card {
  margin-top: 1.5rem;
}

.pending-tips {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.pending-tip-item {
  padding: 1rem;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  cursor: pointer;
  transition: border-color 0.2s, background-color 0.2s;
}

.pending-tip-item:hover {
  border-color: #bdbdbd;
}

.pending-tip-item.selected {
  border-color: #1a73e8;
  background-color: #f0f7ff;
}

.pending-tip-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.5rem;
}

.pending-tip-header h3 {
  font-size: 1rem;
  margin-bottom: 0;
}

.badges {
  display: flex;
  gap: 0.5rem;
}

.pending-tip-item p {
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 0.5rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.pending-tip-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.8rem;
  color: #999;
}

.tip-stats {
  display: flex;
  gap: 1rem;
}

/* Published Tips */
.published-tips {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.published-tip-item {
  padding: 1rem;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  background-color: #f9f9f9;
}

.published-tip-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.5rem;
}

.published-tip-header h3 {
  font-size: 1rem;
  margin-bottom: 0;
  flex: 1;
}

.tip-actions {
  display: flex;
  gap: 0.5rem;
}

.published-tip-item p {
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 0.5rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.published-tip-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.8rem;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.history-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background-color: #f5f5f5;
  border-radius: 4px;
}

.history-title {
  font-size: 0.9rem;
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.history-date {
  font-size: 0.8rem;
  color: #999;
  margin-bottom: 0;
}

.history-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.empty-details {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 300px;
}

.empty-details .card-content {
  text-align: center;
}

.icon.large {
  font-size: 3rem;
  color: #ddd;
  display: block;
  margin-bottom: 1rem;
}

.tip-details {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.detail-section h3 {
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 0.5rem;
}

.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.separator {
  height: 1px;
  background-color: #f0f0f0;
  margin: 0.5rem 0;
}

.scrollable-content {
  max-height: 150px;
  overflow-y: auto;
  padding-right: 0.5rem;
}

.step-item, .material-item, .warning-item {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
}

.warning-text {
  color: #c62828;
}

.action-buttons {
  display: flex;
  gap: 0.75rem;
  margin-top: 1rem;
  flex-wrap: wrap;
}

.action-buttons .button {
  flex: 1;
  min-width: 120px;
}

/* Modal */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
}

.modal-container {
  position: relative;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  width: 90%;
  max-width: 700px;
  max-height: 90vh;
  overflow-y: auto;
  z-index: 1001;
}

.modal-container.small {
  max-width: 500px;
}

.modal-header {
  padding: 1.5rem;
  border-bottom: 1px solid #f0f0f0;
  position: relative;
}

.modal-header h2 {
  margin-bottom: 0.5rem;
}

.modal-header p {
  color: #666;
  margin-bottom: 0;
}

.close-button {
  position: absolute;
  top: 1.5rem;
  right: 1.5rem;
  background: none;
  border: none;
  font-size: 1.25rem;
  cursor: pointer;
  color: #999;
}

.modal-content {
  padding: 1.5rem;
}

/* Delete Confirmation Modal */
.delete-confirmation {
  text-align: center;
  padding: 1rem 0;
}

.warning-icon {
  font-size: 3rem;
  color: #ea4335;
  margin-bottom: 1rem;
}

.delete-confirmation h3 {
  margin-bottom: 1rem;
  color: #333;
}

.delete-confirmation p {
  margin-bottom: 0.5rem;
}

.delete-confirmation .warning-text {
  color: #ea4335;
  font-size: 0.9rem;
  margin-bottom: 2rem;
}

.delete-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.delete-actions .button {
  min-width: 120px;
}

/* Form */
.form-section {
  margin-bottom: 2rem;
}

.form-section h3 {
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #f0f0f0;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.section-header h3 {
  margin-bottom: 0;
  border-bottom: none;
}

.form-group {
  margin-bottom: 1.25rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  font-size: 0.9rem;
}

input, textarea, select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-family: inherit;
  font-size: 0.95rem;
}

textarea {
  min-height: 100px;
  resize: vertical;
}

.warning-input {
  border-color: #ffcdd2;
}

.help-text {
  font-size: 0.8rem;
  color: #777;
  margin-top: 0.25rem;
}

.form-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 2rem;
}

.note {
  font-size: 0.8rem;
  color: #777;
  margin-bottom: 0;
}

.dynamic-input {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.remove-button {
  background: none;
  border: none;
  color: #999;
  cursor: pointer;
  font-size: 1.25rem;
  padding: 0 0.5rem;
}

/* Toast */
.toast {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  z-index: 1100;
}

.toast-content {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
  padding: 1rem;
  min-width: 300px;
  max-width: 400px;
}

.toast-content.success {
  border-left: 4px solid #34a853;
}

.toast-content.danger {
  border-left: 4px solid #ea4335;
}

.toast-icon {
  font-size: 1.25rem;
}

.toast-content.success .toast-icon {
  color: #34a853;
}

.toast-content.danger .toast-icon {
  color: #ea4335;
}

.toast h4 {
  margin-bottom: 0.25rem;
  font-size: 1rem;
}

.toast p {
  margin-bottom: 0;
  font-size: 0.9rem;
  color: #666;
}

.toast-close {
  margin-left: auto;
  background: none;
  border: none;
  color: #999;
  cursor: pointer;
  font-size: 1rem;
}

/* Responsive */
@media (max-width: 768px) {
  .detail-grid, .admin-grid {
    grid-template-columns: 1fr;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .tip-detail-header {
    flex-direction: column;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .action-buttons .button {
    width: 100%;
  }
  
  .delete-actions {
    flex-direction: column;
  }
  
  .delete-actions .button {
    width: 100%;
  }
  
  .tip-actions {
    flex-direction: column;
    gap: 0.25rem;
  }
  
  .history-actions {
    flex-direction: column;
    align-items: flex-end;
    gap: 0.25rem;
  }
}
</style>