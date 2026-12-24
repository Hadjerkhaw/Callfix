<template>
  <div id="App">
    <div class="container2">
      <div>
        <Header />
      </div>

      <section class="hero">
        <div class="hero-content">
          <div>
            <h2 class="title-animated">
              La <span class="highlight">façon la plus simple</span> de décrocher un emploi
            </h2>
            <p>Commencez votre opportunité de carrière avec CALLFIX</p>
          </div>
          <img src="../assets/images/herocareer.png" alt="Image carrière" class="hero-img" />
        </div>
        <div class="wave wave1"></div>
        <div class="wave wave2"></div>
        <div class="wave wave3"></div>
      </section>

      <section class="join">
        <h2>
          Rejoignez-nous avec <span class="highlight">votre CV</span>
        </h2>

        <div class="all">
          <div class="first">
            <h3>Nous examinerons votre CV sous 3 à 5 jours et nous vous contacterons par email</h3>
            <img src="../assets/images/career2.png" alt="Illustration carrière" />
          </div>

          <div class="second">
            <form class="cv-form" @submit.prevent="submitApplication">
              <div v-if="formError" class="form-alert error">{{ formError }}</div>
              <div v-if="formSuccess" class="form-alert success">{{ formSuccess }}</div>

              <div class="form-group">
                <input v-model="cvForm.firstName" type="text" placeholder="Prénom" required />
                <input v-model="cvForm.lastName" type="text" placeholder="Nom de famille" required />
              </div>

              <div class="form-group">
                <input v-model="cvForm.phone" type="tel" placeholder="Numéro de téléphone" required />
                <input v-model="cvForm.email" type="email" placeholder="Email" required />
              </div>

              <select v-model="cvForm.position" required>
                <option value="">Votre poste</option>
                <option value="developer">Développeur</option>
                <option value="designer">Designer</option>
                <option value="technician">Technicien</option>
                <option value="plumber">Plombier</option>
                <option value="electrician">Électricien</option>
              </select>

              <div class="upload-section">
                <input
                  type="file"
                  id="diploma-upload"
                  accept=".pdf,.doc,.docx,image/*"
                  hidden
                  @change="handleCvFileChange"
                />
                <label for="diploma-upload" class="upload-label">
                  <span>{{ selectedFile ? selectedFile.name : 'Explorer votre diplôme / CV' }}</span>
                  <Upload :size="20" />
                </label>
              </div>

              <button type="submit" class="submit-btn" :disabled="submitting">
                {{ submitting ? 'Envoi en cours...' : 'Envoyer votre CV' }}
              </button>
            </form>
          </div>
        </div>
      </section>

      <section class="partners-section">
        <div class="container1">
          <div class="header2" style="margin: 50px;">
            <h2 class="title3">
              Travaillez avec nos <span class="highlight">partenaires de confiance</span> !
            </h2>
            <p class="subtitle">
              Trouvez des professionnels expérimentés avec qui collaborer. Que vous organisiez des événements, fournissiez des services ou ayez besoin d'aide, connectez-vous ici avec les bonnes personnes.
            </p>
          </div>
        </div>
        <div><TeamServices /></div>
      </section>

      <section class="partners-section">
        <div class="container1">
          <div class="header2" style="margin: 50px;">
            <h2 class="title3">
              Améliorez <span class="highlight">vos compétences</span> & soyez recruté !
            </h2>
            <p class="subtitle">
              Inscrivez-vous à des programmes de formation certifiés auprès des meilleures écoles. Terminez un cours, obtenez un diplôme et commencez à travailler avec nous immédiatement !
            </p>
          </div>
        </div>
        <div>
          <EducationalInstitutions />
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { Upload } from 'lucide-vue-next';
import TeamServices from '../components/card.vue';
import EducationalInstitutions from '../components/card2.vue';
import Header from '../components/Header.vue';
import { apiFetch } from '../lib/api';
import { uploadCandidateCv } from '../lib/storage';

const cvForm = ref({
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  position: '',
});

const selectedFile = ref(null);
const submitting = ref(false);
const formError = ref('');
const formSuccess = ref('');

function handleCvFileChange(event) {
  const file = event.target.files?.[0];
  selectedFile.value = file || null;
}

async function submitApplication() {
  formError.value = '';
  formSuccess.value = '';

  if (
    !cvForm.value.firstName.trim() ||
    !cvForm.value.lastName.trim() ||
    !cvForm.value.phone.trim() ||
    !cvForm.value.email.trim() ||
    !cvForm.value.position
  ) {
    formError.value = 'Veuillez remplir tous les champs obligatoires.';
    return;
  }

  submitting.value = true;
  try {
    let cvFileId = null;
    let cvFilename = null;

    if (selectedFile.value) {
      const uploaded = await uploadCandidateCv(selectedFile.value);
      cvFileId = uploaded.id;
      cvFilename = uploaded.filename;
    }

    await apiFetch('/api/applications', {
      method: 'POST',
      body: JSON.stringify({
        first_name: cvForm.value.firstName.trim(),
        last_name: cvForm.value.lastName.trim(),
        phone: cvForm.value.phone.trim(),
        email: cvForm.value.email.trim(),
        position: cvForm.value.position,
        cv_file_id: cvFileId,
        cv_filename: cvFilename,
      }),
    });

    formSuccess.value = 'Votre candidature a été envoyée avec succès ! Nous vous contacterons sous 3 à 5 jours.';
    cvForm.value = { firstName: '', lastName: '', phone: '', email: '', position: '' };
    selectedFile.value = null;
  } catch (err) {
    formError.value = err.message || 'Impossible d\'envoyer votre candidature.';
  } finally {
    submitting.value = false;
  }
}

onMounted(() => {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL('../views/Career.css', import.meta.url).href;
  link.id = 'career-style';
  document.head.appendChild(link);
});

onBeforeUnmount(() => {
  const existing = document.getElementById('career-style');
  if (existing) {
    existing.remove();
  }
});
</script>

<style scoped>
.form-alert {
  padding: 10px 14px;
  border-radius: 6px;
  font-size: 0.9rem;
  margin-bottom: 12px;
  text-align: left;
}
.form-alert.error {
  background: #fee2e2;
  color: #991b1b;
}
.form-alert.success {
  background: #dcfce7;
  color: #166534;
}
</style>
