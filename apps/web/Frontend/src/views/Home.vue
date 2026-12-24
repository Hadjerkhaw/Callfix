<template>
  <div>
    <Header />
  </div>

  <div class="nav-container">
    <section class="hero">
      <div class="hero-content">
        <div class="hero-text">
          <h1>CallFix - Votre solution en un appel !</h1>
          <h2>
            Ne laissez pas les problèmes attendre – trouvez des professionnels
            de confiance près de chez vous en quelques minutes
          </h2>
          <p>
            Chez Callfix, trouvez rapidement des professionnels de confiance
            pour les réparations, l’entretien et les services à domicile.
            Fiable, abordable et sans tracas — votre solution est à un clic !
          </p>
          <router-link to="/services" class="started-button">
            Commencer
          </router-link>
          <router-link to="/about" class="more-button">En savoir plus</router-link>
        </div>

        <div class="hero-image">
          <img src="../assets/images/men.png" alt="" />
        </div>
      </div>
    </section>

    <section class="service">
      <div class="container">
        <div class="section-header">
          <h2>Découvrez nos services</h2>
          <p>Choisissez des services conçus pour répondre à vos besoins.</p>
        </div>

        <div class="service-grid">
          <div class="service-card">
            <div class="service-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"
                viewBox="0 0 24 24" fill="none" stroke="currentColor"
                stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 9L12 2l9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </div>
            <h3 class="service-title">Maison</h3>
            <p>Gardez votre maison sûre, fonctionnelle et belle en un clic.</p>
          </div>

          <div class="service-card">
            <div class="service-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"
                viewBox="0 0 24 24" fill="none" stroke="currentColor"
                stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="7" r="4" />
                <path d="M5.5 21v-2a6.5 6.5 0 0 1 13 0v2" />
              </svg>
            </div>
            <h3 class="service-title">Personnel</h3>
            <p>
              Simplifiez votre quotidien avec des services personnalisés
              adaptés à vos besoins.
            </p>
          </div>

          <div class="service-card">
            <div class="service-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"
                viewBox="0 0 24 24" fill="none" stroke="currentColor"
                stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
            </div>
            <h3 class="service-title">Famille</h3>
            <p>
              Assurez le bien-être de votre famille avec des soins et services
              dédiés.
            </p>
          </div>
        </div>
      </div>
    </section>

    <section class="featured">
      <div class="container">
        <div class="section-header">
          <h2>Pourquoi choisir CallFix ?</h2>
        </div>

        <div class="why-grid">
          <div class="why-card">
            <div class="why-image">
              <img src="../assets/images/res.png" alt="" />
            </div>
            <div class="why-info">
              <h3 class="why-title">Réservation rapide</h3>
              <p>
                Réservez un service en quelques clics — rapide, simple et
                sans souci !
              </p>
            </div>
          </div>

          <div class="why-card">
            <div class="why-image">
              <img src="../assets/images/prof.png" alt="" />
            </div>
            <div class="why-info">
              <h3 class="why-title">Professionnels rapides et efficaces</h3>
              <p>
                Des professionnels qualifiés assurant un service rapide
                et fiable.
              </p>
            </div>
          </div>

          <div class="why-card">
            <div class="why-image">
              <img src="../assets/images/gare.png" alt="" />
            </div>
            <div class="why-info">
              <h3 class="why-title">Garantie de confiance</h3>
              <p>
                Profitez d’un service fiable soutenu par notre garantie
                de confiance.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="reviews">
      <div class="container">
        <div class="section-header">
          <h2>Avis clients</h2>
          <p>
            Découvrez ce que nos clients pensent de leur expérience.
          </p>
        </div>

        <div v-if="reviewsError" class="review-error">{{ reviewsError }}</div>
        <div v-else-if="loadingReviews" class="review-loading">Chargement des avis...</div>
        <div v-else-if="reviews.length === 0" class="review-loading">
          Aucun avis pour le moment. Soyez le premier à partager votre expérience !
        </div>
        <div v-else class="reviews-grid">
          <div v-for="review in reviews" :key="review.id" class="review-card">
            <div class="review-quote">"</div>
            <div class="stars">{{ '★'.repeat(review.rating) }}{{ '☆'.repeat(5 - review.rating) }}</div>
            <p class="review-text">{{ review.comment }}</p>
            <div class="review-author">
              <div class="author-avatar">
                <img src="../assets/images/mohammed.png" alt="" />
              </div>
              <div class="author-info">
                <h4>{{ review.author_name }}</h4>
                <p>{{ review.service_label }}</p>
              </div>
              <button
                v-if="canDeleteReview(review)"
                type="button"
                class="delete-review-btn"
                title="Supprimer cet avis"
                @click="deleteReview(review.id)"
              >
                ×
              </button>
            </div>
          </div>
        </div>

        <div class="add-comment-container">
          <button class="add-comment-btn" @click="openReviewModal">+ Ajouter un commentaire</button>
        </div>
      </div>
    </section>

    <div v-if="showReviewModal" class="review-modal-overlay" @click.self="showReviewModal = false">
      <div class="review-modal">
        <h3>Ajouter un avis client</h3>
        <div v-if="submitError" class="review-error">{{ submitError }}</div>
        <form @submit.prevent="submitReview">
          <div class="modal-field">
            <label for="authorName">Votre nom</label>
            <input id="authorName" v-model="reviewForm.author_name" type="text" required />
          </div>
          <div class="modal-field">
            <label for="serviceLabel">Service utilisé</label>
            <input id="serviceLabel" v-model="reviewForm.service_label" type="text" placeholder="Ex: Service électrique" required />
          </div>
          <div class="modal-field">
            <label for="rating">Note</label>
            <select id="rating" v-model.number="reviewForm.rating">
              <option :value="5">5 étoiles</option>
              <option :value="4">4 étoiles</option>
              <option :value="3">3 étoiles</option>
              <option :value="2">2 étoiles</option>
              <option :value="1">1 étoile</option>
            </select>
          </div>
          <div class="modal-field">
            <label for="comment">Commentaire</label>
            <textarea id="comment" v-model="reviewForm.comment" rows="3" required></textarea>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn-cancel" @click="showReviewModal = false">Annuler</button>
            <button type="submit" class="btn-submit" :disabled="submitting">
              {{ submitting ? 'Publication...' : 'Publier' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <footer>
      <div class="container">
        <div class="footer-grid">
          <div class="footer-about">
            <router-link to="/home" class="footer-logo">CallFix</router-link>
            <p>
              Nous réparons plus que des problèmes, nous réparons votre
              journée. Des services à domicile rapides et fiables à un
              simple appel.
            </p>
          </div>

          <div class="footer-links">
            <h3>À propos</h3>
            <ul>
              <li><router-link to="/about">Plateforme responsable</router-link></li>
              <li><router-link to="/guide">Guide d'urgence</router-link></li>
            </ul>
          </div>

          <div class="footer-links">
            <h3>Contact</h3>
            <ul>
              <li><router-link to="/services">Nos services</router-link></li>
              <li><router-link to="/">Nous rejoindre</router-link></li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <p>© {{ new Date().getFullYear() }} CallFix. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import Header from '../components/Header.vue';
import { apiFetch } from '../lib/api';
import { useAuth } from '../stores/auth';

const router = useRouter();
const { user, isAuthenticated, isAdmin, displayName } = useAuth();

const reviews = ref([]);
const loadingReviews = ref(true);
const reviewsError = ref('');
const showReviewModal = ref(false);
const submitting = ref(false);
const submitError = ref('');

const reviewForm = ref({
  author_name: '',
  service_label: '',
  rating: 5,
  comment: '',
});

async function fetchReviews() {
  loadingReviews.value = true;
  reviewsError.value = '';
  try {
    reviews.value = await apiFetch('/api/reviews');
  } catch (err) {
    reviewsError.value = err.message || 'Impossible de charger les avis clients.';
  } finally {
    loadingReviews.value = false;
  }
}

function canDeleteReview(review) {
  return isAdmin.value || (user.value && review.user_id === user.value.id);
}

async function deleteReview(id) {
  reviewsError.value = '';
  try {
    await apiFetch(`/api/reviews/${id}`, { method: 'DELETE' });
    reviews.value = reviews.value.filter((r) => r.id !== id);
  } catch (err) {
    reviewsError.value = err.message || 'Impossible de supprimer cet avis.';
  }
}

function openReviewModal() {
  if (!isAuthenticated.value) {
    router.push({ name: 'Signin', query: { redirect: '/home' } });
    return;
  }
  submitError.value = '';
  reviewForm.value.author_name = displayName.value || '';
  showReviewModal.value = true;
}

async function submitReview() {
  submitError.value = '';
  submitting.value = true;
  try {
    const created = await apiFetch('/api/reviews', {
      method: 'POST',
      body: JSON.stringify({
        author_name: reviewForm.value.author_name.trim(),
        service_label: reviewForm.value.service_label.trim(),
        rating: reviewForm.value.rating,
        comment: reviewForm.value.comment.trim(),
      }),
    });
    reviews.value.unshift(created);
    reviewForm.value = { author_name: '', service_label: '', rating: 5, comment: '' };
    showReviewModal.value = false;
  } catch (err) {
    submitError.value = err.message || 'Impossible de publier votre avis.';
  } finally {
    submitting.value = false;
  }
}

onMounted(() => {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL('../views/Home.css', import.meta.url).href;
  link.id = 'home-style';
  document.head.appendChild(link);
  fetchReviews();
});

onBeforeUnmount(() => {
  const existing = document.getElementById('home-style');
  if (existing) {
    existing.remove();
  }
});
</script>

<style scoped>
.review-author {
  position: relative;
}

.delete-review-btn {
  margin-left: auto;
  background: #fee2e2;
  color: #991b1b;
  border: none;
  border-radius: 50%;
  width: 26px;
  height: 26px;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
}

.review-error {
  padding: 10px 14px;
  background: #fee2e2;
  color: #991b1b;
  border-radius: 6px;
  margin-bottom: 16px;
}

.review-loading {
  text-align: center;
  color: #64748b;
  padding: 20px;
}

.review-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  padding: 16px;
}

.review-modal {
  background: white;
  border-radius: 12px;
  padding: 24px;
  width: 100%;
  max-width: 460px;
  text-align: left;
}

.review-modal h3 {
  margin-bottom: 16px;
  color: #0e4c73;
}

.modal-field {
  display: flex;
  flex-direction: column;
  margin-bottom: 12px;
}

.modal-field label {
  font-size: 0.85rem;
  font-weight: 600;
  margin-bottom: 4px;
}

.modal-field input,
.modal-field select,
.modal-field textarea {
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 16px;
}

.btn-cancel {
  background: #e2e8f0;
  color: #334155;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
}

.btn-submit {
  background: #0e4c73;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
}
</style>
