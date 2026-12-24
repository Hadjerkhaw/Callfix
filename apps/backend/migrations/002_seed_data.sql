-- 002_seed_data.sql
-- Idempotent seed data for CALLFIX reference collections

insert into training_institutions (name, location, specialties, phone_numbers, description)
select
  'École Libre de Réghaïa – Alger',
  'Réghaïa, Alger',
  array['Plomberie', 'Électricité', 'Coiffure hommes et femmes', 'Garde d''enfants', 'Informatique, cuisine, pâtisserie, photographie, langues'],
  array['0793840893', '021840611'],
  'Établissement de formation professionnelle proposant des parcours pratiques en métiers du bâtiment, beauté, services à la personne et numérique.'
where not exists (
  select 1 from training_institutions where name = 'École Libre de Réghaïa – Alger'
);

insert into training_institutions (name, location, specialties, phone_numbers, description)
select
  'Établissement Daily School – Alger',
  'Alger',
  array['Garde d''enfants (technicien supérieur)', 'Cuisine, pâtisserie, informatique, langues étrangères', 'Logiciels de design comme Autocad et Sap 2000'],
  array['0771535336', '021205108', '0771915343'],
  'École spécialisée dans les formations techniques supérieures, les langues et les logiciels de conception assistée.'
where not exists (
  select 1 from training_institutions where name = 'Établissement Daily School – Alger'
);

insert into training_institutions (name, location, specialties, phone_numbers, description)
select
  'Institut Al-Rajeh de Formations Artisanales et Professionnelles – Oran',
  'Millennium, en face de la daïra de Bir El Djir, Oran',
  array['Coiffure hommes et femmes', 'Garde des personnes âgées (accompagnement de la vieillesse)', 'Formations en premiers secours'],
  array['0540341176', '0668472342', '0772369665'],
  'Institut dédié aux métiers artisanaux, à l''accompagnement des personnes âgées et aux gestes de premiers secours.'
where not exists (
  select 1 from training_institutions where name = 'Institut Al-Rajeh de Formations Artisanales et Professionnelles – Oran'
);

insert into emergency_tips (
  title, slug, description, icon_symbol, icon_class, time_required, difficulty,
  materials, warnings, steps, is_user_submitted, status
)
values
  (
    'Que faire en cas de fuite de gaz ?',
    'fuite-de-gaz',
    'Apprenez les étapes immédiates à suivre lorsque vous détectez une fuite de gaz dans votre maison, y compris les procédures d''évacuation et qui contacter.',
    '🔥',
    'flame',
    'Immédiat',
    'Critique',
    array['Téléphone', 'Clés de la maison'],
    array[
      'N''allumez aucun appareil électrique',
      'N''utilisez pas de téléphone portable à l''intérieur',
      'Ne fumez pas et n''allumez pas d''allumettes',
      'N''utilisez pas d''interrupteurs électriques'
    ],
    array[
      'Sortez immédiatement de la maison avec tous les occupants',
      'Une fois à l''extérieur, appelez les services d''urgence (18 ou 112)',
      'Contactez votre fournisseur de gaz',
      'Aérez la zone en ouvrant portes et fenêtres depuis l''extérieur si possible',
      'Attendez l''arrivée des professionnels avant de rentrer',
      'Faites vérifier toute l''installation par un professionnel qualifié'
    ],
    false,
    'approved'
  ),
  (
    'Que faire en cas de panne d''électricité ?',
    'panne-electricite',
    'Conseils essentiels pour gérer les pannes de courant en toute sécurité, de la conservation des aliments au maintien de la chaleur et au chargement des appareils.',
    '⚡',
    'power',
    'Variable',
    'Modéré',
    array['Lampe de poche', 'Bougies', 'Allumettes', 'Radio à piles', 'Couvertures'],
    array[
      'Attention aux bougies allumées - risque d''incendie',
      'Ne laissez jamais un générateur fonctionner à l''intérieur',
      'Vérifiez que la panne n''est pas due à votre installation'
    ],
    array[
      'Vérifiez si la panne est générale ou limitée à votre domicile',
      'Consultez votre tableau électrique pour voir si un disjoncteur a sauté',
      'Utilisez des lampes de poche plutôt que des bougies si possible',
      'Débranchez les appareils électriques sensibles',
      'Conservez la chaleur en fermant les rideaux et en vous habillant chaudement',
      'Utilisez un réfrigérateur et un congélateur le moins possible',
      'Contactez votre fournisseur d''électricité pour signaler la panne',
      'Ayez une radio à piles pour rester informé'
    ],
    false,
    'approved'
  ),
  (
    'Comment réagir à une fuite d''eau du plafond ?',
    'fuite-eau-plafond',
    'Actions rapides à entreprendre lorsque vous remarquez de l''eau qui s''infiltre par votre plafond pour minimiser les dégâts et rester en sécurité.',
    '💧',
    'droplets',
    '30 minutes',
    'Modéré',
    array['Seaux', 'Serpillières', 'Bâches plastique', 'Téléphone'],
    array[
      'Attention aux risques électriques - coupez l''électricité si nécessaire',
      'Le plafond peut s''effondrer si trop d''eau s''accumule',
      'Portez un casque si possible'
    ],
    array[
      'Placez immédiatement des récipients sous la fuite pour collecter l''eau',
      'Coupez l''électricité dans la zone affectée par sécurité',
      'Déplacez les meubles et objets de valeur hors de la zone',
      'Percez un petit trou dans le plafond si l''eau s''accumule en poche',
      'Localisez et fermez la source d''eau si possible (robinet d''arrêt)',
      'Contactez un plombier d''urgence',
      'Prenez des photos pour l''assurance',
      'Aérez la zone pour éviter la formation de moisissures'
    ],
    false,
    'approved'
  ),
  (
    'Comment se préparer à une tempête sévère ?',
    'preparation-tempete',
    'Étapes de préparation à suivre avant qu''une tempête sévère ne frappe, y compris les fournitures d''urgence et les mesures de protection de la maison.',
    '⚠️',
    'alert',
    '2-3 heures',
    'Facile',
    array['Eau potable', 'Nourriture non périssable', 'Lampes de poche', 'Radio', 'Piles', 'Trousse de premiers secours'],
    array[
      'Ne sortez pas pendant la tempête',
      'Éloignez-vous des fenêtres',
      'Attention aux lignes électriques tombées'
    ],
    array[
      'Stockez au moins 3 jours d''eau potable (4 litres par personne par jour)',
      'Préparez des aliments non périssables pour 3 jours minimum',
      'Chargez tous vos appareils électroniques',
      'Vérifiez votre trousse de premiers secours',
      'Sécurisez les objets extérieurs (mobilier de jardin, poubelles)',
      'Fermez les volets ou protégez les fenêtres',
      'Remplissez la baignoire d''eau pour les besoins sanitaires',
      'Ayez une radio à piles pour rester informé',
      'Préparez des vêtements chauds et des couvertures'
    ],
    false,
    'approved'
  )
on conflict (slug) do nothing;

insert into reviews (author_name, service_label, rating, comment, status)
select 'Marwa', 'Session beauté', 5, 'J''ai réservé une coiffeuse à domicile, et ce fut une expérience super pratique. Professionnelle, ponctuelle, et exactement ce que je voulais !', 'approved'
where not exists (select 1 from reviews where author_name = 'Marwa' and service_label = 'Session beauté');

insert into reviews (author_name, service_label, rating, comment, status)
select 'Mohammed', 'Service électrique', 5, 'J''avais besoin d''un électricien pour une panne. Réservation rapide, le technicien a tout réparé rapidement. Service incroyable !', 'approved'
where not exists (select 1 from reviews where author_name = 'Mohammed' and service_label = 'Service électrique');

insert into reviews (author_name, service_label, rating, comment, status)
select 'Manel', 'Service technique', 5, 'Je ne pensais pas que ce serait aussi simple. J''ai juste choisi un technicien proche et il est venu dans l''heure. Super expérience !', 'approved'
where not exists (select 1 from reviews where author_name = 'Manel' and service_label = 'Service technique');
