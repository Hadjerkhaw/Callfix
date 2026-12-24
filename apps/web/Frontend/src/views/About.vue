<template>

 <div>
          <Header />

        </div>

   <section class="Hero inline gap-2">
     <div class="Wrapper block content-3">
       <div class="Visual block-center-center">
         <picture class="FirstPic">
           <img src="../assets/images/first.png" alt="Stories Unveiled" />
         </picture>
         <picture class="SecondPic">
           <img src="../assets/images/fast.png" alt="Celebrating Life Together" />
         </picture>
         <picture class="ThirdPic">
           <img src="../assets/images/third.png" alt="The Art of Giving" />
         </picture>
       </div>
     </div>

     <div class="Content block">
       <div id="StoriesUnveiled" class="FirstLockup block-center-start">
         <div class="block gap-3">
           <h3>À propos de nous</h3> 
           <div class="subhead">
             Demandes de réparation simplifiées.
           </div>
           Chez CallFix, nous simplifions votre quotidien en vous mettant en relation avec des professionnels qualifiés pour tous vos besoins en services à domicile, y compris la plomberie, la réparation électrique, la peinture, la garde d'enfants, la coiffure, la maintenance des appareils, et bien plus encore.
           <br><br>
           Notre objectif est de fournir un service rapide, fiable et de confiance, garantissant que chaque problème domestique soit résolu avec facilité et efficacité.
         </div>
       </div>
       <div id="CelebratingLifeTogether" class="SecondLockup block-center-start">
         <div class="block gap-3">
           <h3>Notre histoire</h3>
           <div class="subhead">Seulement le meilleur, à votre service.</div>
           <p>
             Tout a commencé avec une idée simple : faciliter la connexion des clients avec des professionnels qualifiés. Trouver un expert fiable et disponible était souvent un défi.
             <br><br>
             C'est pourquoi nous avons créé CallFix – une plateforme qui simplifie la recherche de professionnels à domicile tout en offrant aux artisans plus de visibilité et d'opportunités de travail.
             <br><br>
             Aujourd'hui, CallFix est une communauté en croissance où les clients et les prestataires de services peuvent se connecter facilement pour des services de qualité.
           </p>
         </div>
       </div>
       <div id="TheArtofGiving" class="ThirdLockup block-center-start">
         <div class="block gap-3">
           <h3>Nos valeurs</h3>
           <div class="subhead">Principes directeurs derrière tout ce que nous faisons.</div>
           <p>
             Chez CallFix, nous croyons au professionnalisme, à la transparence et au respect – tant pour nos clients que pour les prestataires de services avec lesquels nous collaborons.
             <br><br>
             Nous nous engageons à bâtir la confiance, à offrir de la qualité et à nous améliorer continuellement pour répondre à vos besoins évolutifs.
           </p>
         </div>
       </div>
     </div>

     <div class="pagination block-center-center content-full">
       <div class="inline gap-3">
         <a href="#StoriesUnveiled"></a>
         <a href="#CelebratingLifeTogether"></a>
         <a href="#TheArtofGiving"></a>
       </div>
     </div>
   </section>
</template>




<script setup>
  import Header from '../components/Header.vue';
import { onMounted, onBeforeUnmount } from 'vue';

onMounted(() => {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL('../views/about.css', import.meta.url).href;
  link.id = 'about-page-style';
  document.head.appendChild(link);
});

onBeforeUnmount(() => {
  const existing = document.getElementById('about-page-style');
  if (existing) {
    existing.remove();
  }
});
</script>



