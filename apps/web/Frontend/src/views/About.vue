<template>
  <div class="about-page">
    <Header />

    <section class="about-hero">
      <div class="about-hero-inner">
        <span class="about-badge">CallFix</span>
        <h1>Demandes de réparation simplifiées</h1>
        <p>
          Nous mettons en relation les particuliers avec des professionnels qualifiés et vérifiés pour tous vos besoins du quotidien.
        </p>
      </div>
    </section>

    <main class="about-sections">
      <article class="about-card">
        <div class="about-media">
          <img src="../assets/images/first.png" alt="À propos de CallFix" />
        </div>
        <div class="about-body">
          <span class="section-tag">01 — Qui sommes-nous</span>
          <h2>À propos de nous</h2>
          <p class="about-lead">Demandes de réparation simplifiées.</p>
          <p>
            Chez CallFix, nous simplifions votre quotidien en vous mettant en relation avec des professionnels qualifiés pour tous vos besoins en services à domicile : plomberie, réparation électrique, peinture, garde d'enfants, coiffure, maintenance des appareils, et bien plus encore.
          </p>
          <p>
            Notre objectif est de fournir un service rapide, fiable et de confiance, garantissant que chaque problème domestique soit résolu avec facilité et efficacité.
          </p>
        </div>
      </article>

      <article class="about-card reverse">
        <div class="about-media">
          <img src="../assets/images/fast.png" alt="Notre histoire" />
        </div>
        <div class="about-body">
          <span class="section-tag">02 — Parcours</span>
          <h2>Notre histoire</h2>
          <p class="about-lead">Seulement le meilleur, à votre service.</p>
          <p>
            Tout a commencé avec une idée simple : faciliter la connexion des clients avec des professionnels qualifiés. Trouver un expert fiable et disponible était souvent un défi.
          </p>
          <p>
            C'est pourquoi nous avons créé CallFix — une plateforme qui simplifie la recherche de professionnels à domicile tout en offrant aux artisans plus de visibilité et d'opportunités de travail. Aujourd'hui, CallFix est une communauté en croissance où clients et prestataires collaborent en toute confiance.
          </p>
        </div>
      </article>

      <article class="about-card">
        <div class="about-media">
          <img src="../assets/images/third.png" alt="Nos valeurs" />
        </div>
        <div class="about-body">
          <span class="section-tag">03 — Engagements</span>
          <h2>Nos valeurs</h2>
          <p class="about-lead">Principes directeurs derrière tout ce que nous faisons.</p>
          <p>
            Chez CallFix, nous croyons au professionnalisme, à la transparence et au respect — tant pour nos clients que pour les prestataires de services avec lesquels nous collaborons.
          </p>
          <p>
            Nous nous engageons à bâtir la confiance, à offrir de la qualité et à nous améliorer continuellement pour répondre à vos besoins évolutifs.
          </p>
          <div class="about-cta">
            <router-link to="/services" class="cta-primary">Découvrir nos services</router-link>
            <router-link to="/" class="cta-secondary">Rejoindre CallFix</router-link>
          </div>
        </div>
      </article>
    </main>
  </div>
</template>

<script setup>
import Header from '../components/Header.vue';
import './about.css';
</script>
