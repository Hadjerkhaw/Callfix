const bcrypt = require('bcryptjs');
const { createPool } = require('./db');

function makeSvgImage(title, subtitle, bg1, bg2, emoji) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
  </defs>
  <rect width="800" height="500" fill="url(#g)"/>
  <circle cx="680" cy="110" r="140" fill="rgba(255,255,255,0.08)"/>
  <circle cx="120" cy="420" r="180" fill="rgba(255,255,255,0.06)"/>
  <text x="400" y="210" font-size="96" text-anchor="middle" dominant-baseline="middle">${emoji}</text>
  <text x="400" y="320" font-family="Segoe UI, Arial, sans-serif" font-size="38" font-weight="bold" fill="#ffffff" text-anchor="middle">${title}</text>
  <text x="400" y="370" font-family="Segoe UI, Arial, sans-serif" font-size="22" fill="rgba(255,255,255,0.85)" text-anchor="middle">${subtitle}</text>
</svg>`;
  return Buffer.from(svg, 'utf8');
}

function makeSamplePdf(candidateName, position) {
  const text = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length 120 >> stream
BT /F1 16 Tf 50 720 Td (CALLFIX CV - ${candidateName}) Tj 0 -30 Td (Poste: ${position}) Tj 0 -30 Td (Experience: 5 ans en services a domicile) Tj ET
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
0000000412 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
482
%%EOF`;
  return Buffer.from(text, 'utf8');
}

async function upsertUser(client, { firstName, lastName, email, password, phone, role }) {
  const existing = await client.query('select id, email, role from users where lower(email) = $1', [email.toLowerCase()]);
  if (existing.rowCount > 0) {
    return existing.rows[0].id;
  }
  const hash = await bcrypt.hash(password, 12);
  const { rows } = await client.query(
    `insert into users (first_name, last_name, email, password_hash, phone, role)
     values ($1, $2, $3, $4, $5, $6)
     returning id`,
    [firstName, lastName, email.toLowerCase(), hash, phone, role]
  );
  return rows[0].id;
}

async function ensurePublicImage(client, ownerId, filename, title, subtitle, bg1, bg2, emoji) {
  const existing = await client.query(
    `select id from files where bucket = 'public-images' and filename = $1`,
    [filename]
  );
  if (existing.rowCount > 0) return existing.rows[0].id;

  const buf = makeSvgImage(title, subtitle, bg1, bg2, emoji);
  const { rows } = await client.query(
    `insert into files (owner_id, bucket, filename, mime_type, size_bytes, data)
     values ($1, 'public-images', $2, 'image/svg+xml', $3, $4)
     returning id`,
    [ownerId, filename, buf.length, buf]
  );
  return rows[0].id;
}

async function ensurePrivateCv(client, ownerId, filename, candidateName, position) {
  const existing = await client.query(
    `select id from files where bucket = 'private-cvs' and filename = $1`,
    [filename]
  );
  if (existing.rowCount > 0) return existing.rows[0].id;

  const buf = makeSamplePdf(candidateName, position);
  const { rows } = await client.query(
    `insert into files (owner_id, bucket, filename, mime_type, size_bytes, data)
     values ($1, 'private-cvs', $2, 'application/pdf', $3, $4)
     returning id`,
    [ownerId, filename, buf.length, buf]
  );
  return rows[0].id;
}

async function seedFull() {
  const pool = await createPool({ unpooled: false });
  const client = await pool.connect();

  try {
    await client.query('begin');

    // 1. Users: Admin, Workers, Clients
    const adminId = await upsertUser(client, {
      firstName: 'Amira',
      lastName: 'Mansouri',
      email: 'admin@callfix.dz',
      password: 'AdminCallfix2026!',
      phone: '+213 550 10 20 30',
      role: 'admin',
    });

    const karimId = await upsertUser(client, {
      firstName: 'Karim',
      lastName: 'Benali',
      email: 'karim.plombier@callfix.dz',
      password: 'WorkerCallfix2026!',
      phone: '+213 551 22 33 44',
      role: 'user',
    });

    const youcefId = await upsertUser(client, {
      firstName: 'Youcef',
      lastName: 'Khelifi',
      email: 'youcef.elec@callfix.dz',
      password: 'WorkerCallfix2026!',
      phone: '+213 552 33 44 55',
      role: 'user',
    });

    const nadiaId = await upsertUser(client, {
      firstName: 'Nadia',
      lastName: 'Ziani',
      email: 'nadia.coiffure@callfix.dz',
      password: 'WorkerCallfix2026!',
      phone: '+213 553 44 55 66',
      role: 'user',
    });

    const samirId = await upsertUser(client, {
      firstName: 'Samir',
      lastName: 'Boudiaf',
      email: 'samir.clim@callfix.dz',
      password: 'WorkerCallfix2026!',
      phone: '+213 554 55 66 77',
      role: 'user',
    });

    const marwaId = await upsertUser(client, {
      firstName: 'Marwa',
      lastName: 'Haddad',
      email: 'marwa.client@callfix.dz',
      password: 'ClientCallfix2026!',
      phone: '+213 661 11 22 33',
      role: 'user',
    });

    const mohammedId = await upsertUser(client, {
      firstName: 'Mohammed',
      lastName: 'Rahmani',
      email: 'mohammed.client@callfix.dz',
      password: 'ClientCallfix2026!',
      phone: '+213 662 22 33 44',
      role: 'user',
    });

    const manelId = await upsertUser(client, {
      firstName: 'Manel',
      lastName: 'Cherif',
      email: 'manel.client@callfix.dz',
      password: 'ClientCallfix2026!',
      phone: '+213 663 33 44 55',
      role: 'user',
    });

    // 2. Services (Maison, Personnel, Famille)
    const servicesData = [
      {
        ownerId: karimId,
        file: 'svc-plomberie.svg',
        emoji: '🔧',
        bg1: '#0f4c81',
        bg2: '#1e88e5',
        title: 'Plomberie Express',
        category: 'Maison',
        short: 'Fuites, robinetterie et débouchage 24/7',
        full: 'Intervention rapide pour réparation de fuites d’eau, remplacement de robinetterie, installation de chauffe-eau et débouchage de canalisations.',
        phone: '+213 551 22 33 44',
      },
      {
        ownerId: youcefId,
        file: 'svc-electricite.svg',
        emoji: '⚡',
        bg1: '#1a237e',
        bg2: '#3949ab',
        title: 'Électricité & Tableau',
        category: 'Maison',
        short: 'Dépannage panne, disjoncteurs et éclairage',
        full: 'Diagnostic complet des pannes électriques, mise aux normes de tableaux, pose de prises et installation d’éclairage LED sécurisé.',
        phone: '+213 552 33 44 55',
      },
      {
        ownerId: samirId,
        file: 'svc-climatisation.svg',
        emoji: '❄️',
        bg1: '#006064',
        bg2: '#0097a7',
        title: 'Climatisation & Froid',
        category: 'Maison',
        short: 'Installation, recharge gaz et entretien split',
        full: 'Entretien annuel, nettoyage de filtres, recharge de fluide frigorigène et réparation de climatiseurs et réfrigérateurs à domicile.',
        phone: '+213 554 55 66 77',
      },
      {
        ownerId: nadiaId,
        file: 'svc-coiffure.svg',
        emoji: '✂️',
        bg1: '#6a1b9a',
        bg2: '#ab47bc',
        title: 'Coiffure & Beauté',
        category: 'Personnel',
        short: 'Coiffure, brushing et soins à domicile',
        full: 'Prestations de coiffure professionnelle et soins esthétiques directement chez vous sur rendez-vous, avec matériel stérilisé.',
        phone: '+213 553 44 55 66',
      },
      {
        ownerId: nadiaId,
        file: 'svc-garde-enfants.svg',
        emoji: '🧸',
        bg1: '#00695c',
        bg2: '#26a69a',
        title: 'Garde d’Enfants',
        category: 'Famille',
        short: 'Auxiliaires qualifiées et aide aux devoirs',
        full: 'Garde d’enfants régulière ou ponctuelle assurée par des intervenantes formées aux premiers secours pédiatriques.',
        phone: '+213 553 44 55 66',
      },
      {
        ownerId: samirId,
        file: 'svc-assistance-seniors.svg',
        emoji: '🤝',
        bg1: '#283593',
        bg2: '#5c6bc0',
        title: 'Accompagnement Seniors',
        category: 'Famille',
        short: 'Aide quotidienne et présence bienveillante',
        full: 'Soutien à domicile pour personnes âgées : accompagnement, courses, préparation des repas et veille de confort.',
        phone: '+213 554 55 66 77',
      },
    ];

    for (const s of servicesData) {
      const existing = await client.query('select id from services where title = $1', [s.title]);
      if (existing.rowCount === 0) {
        const imgId = await ensurePublicImage(client, s.ownerId, s.file, s.title, s.category, s.bg1, s.bg2, s.emoji);
        await client.query(
          `insert into services (user_id, title, category, short_description, full_description, provider_phone, image_file_id, image_url)
           values ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [s.ownerId, s.title, s.category, s.short, s.full, s.phone, imgId, `/api/files/public/${imgId}`]
        );
      }
    }

    // 3. Partner Teams
    const teamsData = [
      {
        ownerId: karimId,
        file: 'team-batiment.svg',
        emoji: '🛠️',
        bg1: '#123456',
        bg2: '#1a7b88',
        title: 'Équipe Plomberie & Chauffage Alger',
        services: ['Plomberie générale', 'Détection de fuites', 'Installation chaudière'],
        roles: ['Chef plombier', 'Technicien sanitaire', 'Chauffagiste'],
        phone: '+213 551 22 33 44',
        email: 'karim.plombier@callfix.dz',
      },
      {
        ownerId: youcefId,
        file: 'team-elec.svg',
        emoji: '💡',
        bg1: '#0d47a1',
        bg2: '#1976d2',
        title: 'Équipe Électricité & Domotique',
        services: ['Dépannage électrique', 'Mise aux normes', 'Vidéosurveillance'],
        roles: ['Électricien certifié', 'Technicien domotique'],
        phone: '+213 552 33 44 55',
        email: 'youcef.elec@callfix.dz',
      },
      {
        ownerId: nadiaId,
        file: 'team-beaute.svg',
        emoji: '✨',
        bg1: '#4a148c',
        bg2: '#8e24aa',
        title: 'Collectif Beauté & Famille',
        services: ['Coiffure à domicile', 'Soins esthétiques', 'Garde d’enfants'],
        roles: ['Coiffeuse diplômée', 'Esthéticienne', 'Éducatrice'],
        phone: '+213 553 44 55 66',
        email: 'nadia.coiffure@callfix.dz',
      },
      {
        ownerId: samirId,
        file: 'team-clim.svg',
        emoji: '🌬️',
        bg1: '#004d40',
        bg2: '#00897b',
        title: 'Équipe Froid & Électroménager Oran',
        services: ['Climatisation split', 'Réparation lave-linge', 'Maintenance froid'],
        roles: ['Frigoriste', 'Technicien électroménager'],
        phone: '+213 554 55 66 77',
        email: 'samir.clim@callfix.dz',
      },
    ];

    for (const t of teamsData) {
      const existing = await client.query('select id from partner_teams where title = $1', [t.title]);
      if (existing.rowCount === 0) {
        const imgId = await ensurePublicImage(client, t.ownerId, t.file, t.title, 'Partenaire CALLFIX', t.bg1, t.bg2, t.emoji);
        await client.query(
          `insert into partner_teams (user_id, title, image_file_id, image_url, services, roles, contact_phone, contact_email)
           values ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [t.ownerId, t.title, imgId, `/api/files/public/${imgId}`, t.services, t.roles, t.phone, t.email]
        );
      }
    }

    // 4. Candidate Applications with real private PDF CVs
    const appsData = [
      {
        ownerId: karimId,
        firstName: 'Ahmed',
        lastName: 'Ben Ali',
        phone: '+213 555 12 34 56',
        email: 'ahmed.benali@callfix.dz',
        position: 'technician',
        cvFile: 'cv-ahmed-benali.pdf',
        status: 'pending',
      },
      {
        ownerId: null,
        firstName: 'Sara',
        lastName: 'Mansour',
        phone: '+213 556 23 45 67',
        email: 'sara.mansour@callfix.dz',
        position: 'designer',
        cvFile: 'cv-sara-mansour.pdf',
        status: 'pending',
      },
      {
        ownerId: youcefId,
        firstName: 'Youcef',
        lastName: 'Khelifi',
        phone: '+213 552 33 44 55',
        email: 'youcef.elec@callfix.dz',
        position: 'electrician',
        cvFile: 'cv-youcef-khelifi.pdf',
        status: 'accepted',
      },
      {
        ownerId: karimId,
        firstName: 'Karim',
        lastName: 'Benali',
        phone: '+213 551 22 33 44',
        email: 'karim.plombier@callfix.dz',
        position: 'plumber',
        cvFile: 'cv-karim-benali.pdf',
        status: 'accepted',
      },
      {
        ownerId: null,
        firstName: 'Yasmine',
        lastName: 'Toumi',
        phone: '+213 558 98 76 54',
        email: 'yasmine.toumi@callfix.dz',
        position: 'developer',
        cvFile: 'cv-yasmine-toumi.pdf',
        status: 'rejected',
      },
    ];

    for (const a of appsData) {
      const existing = await client.query('select id from candidate_applications where email = $1', [a.email]);
      if (existing.rowCount === 0) {
        const cvId = await ensurePrivateCv(client, a.ownerId, a.cvFile, `${a.firstName} ${a.lastName}`, a.position);
        await client.query(
          `insert into candidate_applications (user_id, first_name, last_name, phone, email, position, cv_file_id, cv_filename, status, reviewed_by, reviewed_at)
           values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
          [
            a.ownerId,
            a.firstName,
            a.lastName,
            a.phone,
            a.email,
            a.position,
            cvId,
            a.cvFile,
            a.status,
            a.status === 'pending' ? null : adminId,
            a.status === 'pending' ? null : new Date(),
          ]
        );
      }
    }

    // 5. Additional Reviews (linked to client accounts)
    const extraReviews = [
      {
        userId: marwaId,
        authorName: 'Marwa Haddad',
        serviceLabel: 'Coiffure & Beauté',
        rating: 5,
        comment: 'Prestation impeccable à domicile, ponctualité et hygiène irréprochables.',
        status: 'approved',
      },
      {
        userId: mohammedId,
        authorName: 'Mohammed Rahmani',
        serviceLabel: 'Électricité & Tableau',
        rating: 5,
        comment: 'Panne électrique résolue en moins d’une heure par Youcef. Très professionnel.',
        status: 'approved',
      },
      {
        userId: manelId,
        authorName: 'Manel Cherif',
        serviceLabel: 'Plomberie Express',
        rating: 4,
        comment: 'Intervention rapide sur une fuite sous évier, tarif transparent.',
        status: 'pending',
      },
    ];

    for (const r of extraReviews) {
      const existing = await client.query(
        'select id from reviews where author_name = $1 and service_label = $2',
        [r.authorName, r.serviceLabel]
      );
      if (existing.rowCount === 0) {
        await client.query(
          `insert into reviews (user_id, author_name, service_label, rating, comment, status)
           values ($1, $2, $3, $4, $5, $6)`,
          [r.userId, r.authorName, r.serviceLabel, r.rating, r.comment, r.status]
        );
      }
    }

    // 6. Additional Community Emergency Tips (pending + approved for Guide & Admin moderation)
    const extraTips = [
      {
        userId: marwaId,
        title: 'Que faire si le chauffe-eau fuit ?',
        slug: 'fuite-chauffe-eau',
        description: 'Réflexes immédiats pour limiter les dégâts des eaux et sécuriser l’alimentation électrique d’un chauffe-eau.',
        timeRequired: '10-15 minutes',
        difficulty: 'Modéré',
        steps: [
          'Coupez le disjoncteur dédié au chauffe-eau sur le tableau électrique',
          'Fermez la vanne d’arrivée d’eau froide du groupe de sécurité',
          'Placez une bassine sous la fuite et épongez l’eau au sol',
          'Contactez un plombier certifié sur CallFix',
        ],
        materials: ['Serpillière', 'Seau', 'Lampe de poche'],
        warnings: ['Ne touchez jamais le ballon si le sol est mouillé avant d’avoir coupé le courant'],
        email: 'marwa.client@callfix.dz',
        status: 'pending',
      },
      {
        userId: mohammedId,
        title: 'Surchauffe d’une prise murale : gestes d’urgence',
        slug: 'surchauffe-prise-murale',
        description: 'Comment réagir face à une prise chaude, une odeur de brûlé ou des étincelles.',
        timeRequired: 'Immédiat',
        difficulty: 'Critique',
        steps: [
          'Coupez immédiatement le disjoncteur général',
          'Débranchez les appareils seulement après coupure du courant',
          'Faites vérifier le circuit par un électricien avant remise sous tension',
        ],
        materials: ['Lampe de poche', 'Téléphone'],
        warnings: ['N’utilisez jamais d’eau sur une prise électrique', 'Ne rebranchez aucun appareil'],
        email: 'mohammed.client@callfix.dz',
        status: 'pending',
      },
    ];

    for (const tip of extraTips) {
      const existing = await client.query('select id from emergency_tips where slug = $1', [tip.slug]);
      if (existing.rowCount === 0) {
        await client.query(
          `insert into emergency_tips (user_id, title, slug, description, icon_symbol, icon_class, time_required, difficulty, steps, materials, warnings, submitter_email, is_user_submitted, status)
           values ($1, $2, $3, $4, '⚠️', 'warning', $5, $6, $7, $8, $9, $10, true, $11)`,
          [tip.userId, tip.title, tip.slug, tip.description, tip.timeRequired, tip.difficulty, tip.steps, tip.materials, tip.warnings, tip.email, tip.status]
        );
      }
    }

    await client.query('commit');
    console.log('✅ Full Neon database seeded successfully.');
  } catch (err) {
    await client.query('rollback').catch(() => {});
    console.error('❌ Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seedFull();
