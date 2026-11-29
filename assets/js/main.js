document.addEventListener('DOMContentLoaded', () => {

if (document.querySelector('meta[property="og:title"]')) {
    const schema = document.createElement('script');
    schema.type = 'application/ld+json';
    schema.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Photographer',
      name: 'Maxime Toussaint',
      alternateName: 'Emotions en pixels',
      url: 'https://emotionsenpixels.netlify.app',
      address: { '@type': 'PostalAddress', addressRegion: 'Liège', addressCountry: 'BE' },
      sameAs: ['https://instagram.com/emotions_en_pixels.nef']
    });
    document.head.appendChild(schema);
  }

  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

const header = document.querySelector('.site-header');
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const navToggle = document.querySelector('.nav-toggle');
  const navClose = document.querySelector('.nav-close');
  const mainNav = document.querySelector('.main-nav');
  const navPlaceholder = mainNav ? document.createComment('main-nav') : null;
  const mobileNavMedia = window.matchMedia('(max-width: 880px)');

  if (mainNav && navPlaceholder) mainNav.parentNode.insertBefore(navPlaceholder, mainNav);

  const restoreNavPosition = () => {
    if (mainNav && navPlaceholder?.parentNode) {
      navPlaceholder.parentNode.insertBefore(mainNav, navPlaceholder);
    }
  };

  const closeNav = () => {
    if (!navToggle || !mainNav) return;
    mainNav.classList.remove('is-open');
    navToggle.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('nav-open');
    document.body.classList.remove('nav-open');
    document.documentElement.style.overflow = '';
    restoreNavPosition();
  };

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const open = !mainNav.classList.contains('is-open');
      if (open && mobileNavMedia.matches) document.body.appendChild(mainNav);
      mainNav.classList.toggle('is-open', open);
      navToggle.classList.toggle('is-open', open);
      navToggle.setAttribute('aria-expanded', open);
      document.documentElement.classList.toggle('nav-open', open);
      document.body.classList.toggle('nav-open', open);
      document.documentElement.style.overflow = open ? 'hidden' : '';
      if (!open) restoreNavPosition();
    });

    if (navClose) {
      navClose.addEventListener('click', closeNav);
    }

    mainNav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeNav));

    document.addEventListener('click', (event) => {
      const isClickInsideNav = mainNav.contains(event.target);
      const isClickOnToggle = navToggle.contains(event.target);

      if (!isClickInsideNav && !isClickOnToggle && mainNav.classList.contains('is-open')) {
        closeNav();
      }
    });

    mobileNavMedia.addEventListener('change', (event) => {
      if (!event.matches && mainNav.classList.contains('is-open')) closeNav();
    });
  }

  const dict = {
    fr: {
      nav_home: 'Accueil', nav_gallery: 'Galerie', nav_about: 'À propos',
      nav_blog: 'Blog', nav_guestbook: "Livre d'or", nav_contact: 'Contact',
      cta_contact: 'Prendre contact', cta_gallery: 'Découvrir la galerie', cta_instagram: 'Suivre sur Instagram',
       footer_nav: 'Navigation', footer_legal: 'Informations', footer_follow: 'Me suivre',
       footer_contact: 'Contact', footer_rights: 'Tous droits réservés.',
      footer_tagline: "Stop the time — Figer l'instant, capturer l'émotion. Photographe sportif & portrait en Wallonie.",
      footer_tagline_short: "Stop the time — Figer l'instant, capturer l'émotion.",
      legal_mentions: 'Mentions légales', legal_privacy: 'Confidentialité', legal_terms: 'Conditions générales', legal_refund: 'Remboursement', legal_cookies: 'Cookies',
      hero_eyebrow: 'Photographe sportif & portrait · Wallonie',
      hero_title: "Figer l'instant,<br>capturer l'<em>émotion</em>.",
      hero_lead: "Chaque cliché est une mélodie visuelle — un mélange de mouvement, de lumière et de technologie. Basé en province de Liège, j'immortalise le sport et le portrait depuis deux ans et demi, en autodidacte.",
      hero_scroll: 'Défiler',
      stat_years_val: '2,5 ans', stat_years_label: 'de pratique',
      stat_photos_val: '80+', stat_photos_label: 'clichés sélectionnés',
      stat_clubs_val: '2', stat_clubs_label: 'clubs photographiés',
      about_eyebrow: 'À propos, en bref',
      about_title: "Un regard tape-à-l'œil, esthétique et diversifié.",
      about_text: "Je m'appelle Maxime, j'ai 15 ans, et la photographie occupe une place essentielle dans mon quotidien depuis deux ans et demi. Passionné de sport — j'ai notamment photographié des matchs de L'Étoile de Faimes et du RFCL Rugby Liège, de façon ponctuelle et sans contrat — et de portrait, je cherche à traduire une émotion à travers chaque pixel, inspiré autant par Ludovico Einaudi que par Orelsan.",
      about_cta: 'En savoir plus sur mon parcours',
      home_photo_label: 'Portrait — séance studio, 2026',
      portfolio_eyebrow: 'Portfolio', portfolio_title: 'Derniers projets mis en avant',
      preview_photo1: "L'Étoile de Faimes — Journée 12",
      preview_photo2: 'RFCL Rugby Liège — Mêlée',
      preview_photo3: 'Portrait — série « Mélodie »',
      insta_eyebrow: 'Réseaux sociaux', insta_on: 'sur Instagram',
      insta_desc: "Le flux ci-dessous se connecte à l'API Instagram Basic Display et affiche automatiquement les 6 à 9 dernières publications.",
      insta_post: 'Post',
      insta_note: "⚙️ Widget à connecter : voir le fichier README.md pour brancher l'API Instagram Graph (nécessite un compte Instagram Business relié à une page Facebook).",
      cta_card_title: 'Un projet, un match à couvrir, une séance portrait ?',
      cta_card_text: 'Discutons-en — je réponds généralement sous 48h.',
      gallery_eyebrow: 'Portfolio complet', gallery_title: 'La galerie',
      gallery_intro: "Une sélection de clichés sport, portrait et événementiel — chacun pensé comme une note dans une mélodie visuelle. Cliquez sur une photo pour l'agrandir.",
      filter_all: 'Tout', filter_sport: 'Sport', filter_portrait: 'Portrait', filter_event: 'Événement',
      ap_eyebrow: "Portrait de l'artiste", ap_title: 'Maxime Toussaint, 15 ans, autodidacte.',
      ap_p1: "La photographie est entrée dans ma vie il y a deux ans et demi, presque par curiosité, et ne l'a plus quittée. J'ai commencé avec un Nikon D90, et le nom « Emotions en pixels » — qui n'est pas une marque, simplement mon identité de photographe — m'accompagne depuis mes tout premiers clichés. Ce qui me passionne, c'est le lien entre l'image et la musique : comme une mélodie, une photo a un rythme, des silences, des accents. Einaudi, Orelsan, Lushe, Wallace Cleaver — chacun m'inspire une manière différente de composer un cadre.",
      ap_p2: "J'ai commencé la photographie sportive à la fin de ma première année de pratique, avec L'Étoile de Faimes. Aujourd'hui, je me spécialise dans deux univers : le sport, où j'ai eu l'occasion de couvrir des rencontres de L'Étoile de Faimes et du RFCL Rugby Liège, et le portrait, où je cherche à capter une émotion vraie plutôt qu'une pose.",
      ap_photo_label: 'Maxime en séance, bord de terrain',
      ap_timeline_eyebrow: 'Parcours', ap_timeline_title: "Deux ans et demi d'apprentissage sur le terrain",
      tl_1_year: 'Début', tl_1_title: 'Premiers déclics',
      tl_1_text: "Découverte de la photographie en autodidacte avec un Nikon D90, premiers essais et adoption immédiate de l'identité « Emotions en pixels », qui m'accompagne depuis ce tout premier cliché.",
      tl_2_year: "Fin d'année 1", tl_2_title: 'Spécialisation sport',
      tl_2_text: "Premier accès terrain avec L'Étoile de Faimes, avec un contrat de courte durée (deux mois environ) qui n'a pas été reconduit : apprentissage du cadrage en mouvement, de la vitesse d'obturation et de l'anticipation du jeu.",
      tl_3_year: 'Année 2', tl_3_title: 'Portrait & style personnel',
      tl_3_text: "Développement d'un style personnel pour le portrait et quelques prises de vue pour le RFCL Rugby Liège, toujours de manière informelle et sans contrat.",
      tl_4_year: "Aujourd'hui", tl_4_title: 'Vers une carrière professionnelle',
      tl_4_text: "Construction d'un portfolio solide, lancement du site emotionsenpixels.netlify.app et premières prestations pour particuliers.",
      ap_gear_eyebrow: 'Matériel', ap_gear_title: 'Mon équipement',
      ap_gear_text: 'Un setup compact mais pensé pour la polyvalence entre terrain de sport et studio portrait.',
      gear_body: 'Boîtier', gear_lens1: 'Objectif standard', gear_lens2: 'Téléobjectif',
      gear_stab: 'Stabilisation', gear_stab_val: 'Trépied & monopode',
      gear_filters: 'Filtres', gear_filters_val: 'ND & Polarisant',
      gear_edit: 'Retouche', gear_edit_val: 'Suite logicielle RAW',
      gear_body_desc: 'Mon Nikon Z50 II est mon compagnon quotidien : compact, réactif et parfait pour enchaîner terrain et portrait. C\'est lui qui traduit mes intuitions en pixels.',
      gear_lens1_desc: 'Le 16-50mm couvre l\'essentiel de mes séances portrait et mes plans d\'ambiance en reportage. Léger, net, toujours prêt.',
      gear_lens2_desc: 'Le 50-250mm me permet de rester loin du jeu tout en remplissant le cadre — indispensable pour le sport et les détails compressés.',
      gear_stab_desc: 'Trépied pour les portraits posés et le studio, monopode pour suivre l\'action sans fatiguer les bras sur la durée.',
      gear_filters_desc: 'Filtres ND et polarisant : maîtriser la lumière en plein jour et faire ressortir le ciel ou réduire les reflets sur le terrain.',
      gear_edit_desc: 'La retouche RAW est la dernière étape de ma « mélodie visuelle » — ajuster l\'exposition, la couleur et le grain pour rester fidèle à l\'instant.',
      ap_clubs_eyebrow: 'Clubs photographiés',
      ap_clubs_title: 'Aucun partenariat officiel — juste des matchs couverts avec plaisir',
      ap_clubs_text: "Il ne s'agit pas d'un partenariat en cours : j'ai eu un contrat de courte durée avec L'Étoile de Faimes (environ deux mois, non reconduit), et j'ai photographié le RFCL Rugby Liège de façon ponctuelle et sans contrat. Je ne collabore plus avec ces clubs actuellement.",
      club_1: "L'Étoile de Faimes — Football (ancien contrat de 2 mois, non reconduit)",
      club_2: 'RFCL Rugby Liège (matchs photographiés, hors contrat)',
      ap_clubs_cta_text: '📸 <b>Vous représentez un club ou une organisation ?</b> Je suis ouvert à discuter d\'une nouvelle collaboration sportive ou événementielle en Wallonie.',
      gb_eyebrow: 'Témoignages', gb_title: "Livre d'or",
      gb_intro: "Un mot après une séance ou un reportage ? Laissez une trace ici — chaque message est relu avant publication.",
       gb_form_title: 'Laisser un témoignage',
      gb_email: 'Email (non publié, requis pour valider votre témoignage)',
       gb_service: 'Type de prestation',
       gb_service_ph: 'Ex. séance portrait, reportage sportif...',
      gb_message_ph: 'Racontez votre expérience...',
      gb_submit: 'Envoyer mon témoignage',
      gb_note: "Les messages sont modérés et validés manuellement par Maxime avant publication. Une adresse email valide est nécessaire pour que votre témoignage soit publié.",
      gb_empty: "Aucun témoignage pour l'instant — soyez le premier à en laisser un !",
       gb_sending: 'Envoi du témoignage...',
       gb_success: 'Merci ! Votre témoignage a bien été envoyé et sera relu avant publication.',
       gb_error: "L'envoi n'a pas pu aboutir. Réessayez dans quelques instants ou écrivez directement à emotions.en.pixels@gmail.com.",
       gb_validation: 'Merci de compléter votre nom, votre email, votre type de prestation et votre message.',
      contact_eyebrow: 'Réservation & contact', contact_title: 'Parlons de votre projet',
      contact_intro: "Séance portrait, couverture d'un match, événement privé ou autre demande : décrivez votre besoin, je reviens vers vous sous 48h.",
       contact_info_eyebrow: 'Me joindre directement',
       contact_direct_title: 'Parlons de votre projet',
       contact_direct_intro: "Pour une séance portrait, un reportage sportif ou un événement, contacte-moi directement avec les coordonnées ci-dessous.",
       contact_email_label: 'Email',
       contact_whatsapp_label: 'WhatsApp',
       contact_location_label: 'Zone',
       contact_email_cta: 'Écrire par email',
       contact_whatsapp_cta: 'Écrire sur WhatsApp',
       contact_form_title: 'Envoyez-moi un message',
       form_type_placeholder: 'Choisissez une prestation',
       contact_sending: 'Envoi de votre demande...',
       contact_success: 'Merci ! Votre demande a bien été envoyée. Je vous répondrai sous 48h.',
       contact_error: "L'envoi n'a pas pu aboutir. Réessayez dans quelques instants ou écrivez directement à emotions.en.pixels@gmail.com.",
      form_name: 'Nom complet', form_email: 'Email', form_subject: 'Sujet',
      form_subject_ph: 'Ex. Séance portrait en extérieur',
      form_message: 'Message', form_message_ph: 'Décrivez votre projet, le lieu, le nombre de personnes...',
      form_type: 'Type de prestation',
      form_type_1: 'Portrait individuel', form_type_2: 'Reportage sportif',
      form_type_3: 'Événement privé', form_type_4: 'Collaboration club / partenariat', form_type_5: 'Autre demande',
      form_date: 'Date souhaitée',
      form_rgpd: "J'accepte que mes données soient utilisées uniquement pour traiter ma demande, conformément à la <a href=\"confidentialite.html\" class=\"link-inline\">politique de confidentialité</a>, aux <a href=\"conditions-generales.html\" class=\"link-inline\">conditions générales</a> et à la <a href=\"politique-cookies.html\" class=\"link-inline\">politique de cookies</a>.",
      form_submit: 'Envoyer ma demande',
      contact_info_title: 'Coordonnées', contact_info_loc: '📍 Province de Liège, Wallonie, Belgique',
      contact_delay_title: 'Délai de réponse',
      contact_delay_text: 'Je réponds généralement sous 48h. Pour les réservations de dernière minute (match le week-end), n\'hésitez pas à le préciser dans votre message.',
      contact_delivery_title: 'Livraison des fichiers',
      contact_delivery_text: 'Les photos RAW retouchées sont livrées via un lien de transfert sécurisé, adapté aux fichiers volumineux.',
      thankyou_title: 'Merci !',
      thankyou_message_contact: 'Votre demande a bien été envoyée. Je vous répondrai sous 48h.',
      thankyou_message_guestbook: 'Votre témoignage a bien été envoyé et sera relu avant publication.',
      thankyou_back_home: 'Retour à l\'accueil',
      thankyou_another_contact: 'Autre demande',
      thankyou_note: 'Si vous avez une urgence (match ce week-end), n\'hésitez pas à m\'écrire directement : <a href="mailto:emotions.en.pixels@gmail.com">emotions.en.pixels@gmail.com</a> ou <a href="https://wa.me/32493389255" target="_blank" rel="noopener">WhatsApp</a>.',
      error_404_title: 'Page introuvable',
      error_404_message: 'La page que vous cherchez n\'existe pas ou a été déplacée.',
      error_404_home: 'Retour à l\'accueil',
      error_404_contact: 'Nous contacter',
      error_404_suggestion: 'Vous pouvez aussi explorer la <a href="galerie.html" data-i18n="nav_gallery">galerie</a> ou consulter la page <a href="a-propos.html" data-i18n="nav_about">à propos</a>.',
      // Blog
      blog_eyebrow: 'Blog & actualités',
      blog_title: 'Coulisses & comptes-rendus',
      blog_intro: 'Retour sur les shootings, les matchs couverts et les leçons apprises, appareil en main.',
      blog_tag: 'Compte-rendu',
      blog_article1_title: 'Faimes – Waremme : les coulisses d\'un derby',
      blog_article1_meta: '12 minutes de lecture · Août 2026',
      blog_article1_desc: 'Retour sur la couverture photo du derby local : placement, gestion de la lumière de fin de journée et anticipation des actions décisives.',
      blog_article1_cta: 'Lire l\'article',
      // Privacy
      privacy_eyebrow: 'RGPD',
      privacy_title: 'Politique de confidentialité',
      privacy_intro: 'Cette politique explique quelles données sont collectées sur emotionsenpixels.netlify.app, pourquoi, et comment elles sont protégées, conformément au Règlement Général sur la Protection des Données (RGPD).',
      privacy_data_collected: 'Données collectées',
      privacy_data_contact: 'Formulaire de contact : nom, email, sujet, type de prestation, date souhaitée et message, utilisés uniquement pour répondre à votre demande.',
      privacy_data_guestbook1: 'Livre d\'or : nom, adresse email, type de prestation et message, transmis via Netlify Forms pour modération avant publication.',
      privacy_data_guestbook2: 'Livre d\'or : nom et message, publiés uniquement après validation manuelle.',
      privacy_data_analytics: 'Analytics : statistiques de visite anonymisées (via Matomo ou Google Analytics 4 avec anonymisation IP), sans identification individuelle.',
      privacy_cookies: 'Cookies',
      privacy_cookies_desc: 'Ce site n\'utilise que des cookies strictement nécessaires à son fonctionnement (session, préférences de langue). Aucun cookie de tracking ou publicitaire n\'est déposé.',
      privacy_retention: 'Durée de conservation',
      privacy_retention_desc: 'Les coordonnées affichées sur la page Contact permettent un échange direct par email, WhatsApp ou Instagram. Les données des formulaires sont traitées par Netlify Forms et accessibles à l\'administrateur du site ; aucun témoignage n\'est publié automatiquement.',
      privacy_rights: 'Vos droits',
      privacy_rights_desc: 'Conformément au RGPD, vous disposez d\'un droit d\'accès, de rectification, d\'effacement et d\'opposition sur vos données personnelles. Pour exercer ces droits, contactez <a href="mailto:emotions.en.pixels@gmail.com">emotions.en.pixels@gmail.com</a>.',
      privacy_image_rights: 'Droit à l\'image',
      privacy_image_rights_desc: 'Aucune photographie où un visage est reconnaissable n\'est publiée sans autorisation explicite et signée de la personne concernée. Toute demande de retrait d\'une image vous concernant est traitée dans les meilleurs délais.',
      // Legal
      legal_eyebrow: 'Informations légales',
      legal_title: 'Mentions légales',
      legal_publisher: 'Éditeur du site',
      legal_publisher_desc: 'Ce site est édité par Maxime Toussaint, exerçant sous le nom commercial « Emotions en pixels », domicilié en province de Liège, Belgique.',
      legal_contact: 'Contact : <a href="mailto:emotions.en.pixels@gmail.com">emotions.en.pixels@gmail.com</a>',
      legal_hosting: 'Hébergement',
      legal_hosting_desc: 'Le site est hébergé par <strong>Netlify, Inc.</strong>, 44 Montgomery Street, Suite 300, San Francisco, California 94104, États-Unis.',
      legal_hosting_site: 'Site de l\'hébergeur : <a href="https://www.netlify.com/" target="_blank" rel="noopener">netlify.com</a>.',
      legal_hosting_domain: 'Le nom de domaine <strong>emotionsenpixels.netlify.app</strong> est hébergé et géré via Netlify.',
      legal_forms: 'Formulaires',
      legal_forms_desc: 'Les formulaires de contact et du livre d\'or sont traités par le service de formulaires de Netlify. Les informations envoyées sont accessibles à l\'administrateur du site afin de répondre aux demandes et de modérer les témoignages. Pour plus de détails, consultez la <a href="confidentialite.html">politique de confidentialité</a>.',
      legal_ip: 'Propriété intellectuelle',
      legal_ip_desc: 'L\'ensemble des photographies, textes, logos et éléments graphiques présents sur ce site sont la propriété exclusive de Maxime Toussaint / Emotions en pixels, sauf mention contraire. Toute reproduction, représentation, modification ou exploitation, totale ou partielle, sans autorisation écrite préalable est strictement interdite.',
      legal_ip_watermark: 'Les images de ce site sont protégées par un filigrane intégré et par la désactivation du clic-droit sur la galerie.',
      legal_image_rights: 'Droit à l\'image',
      legal_image_rights_desc: 'Les visages reconnaissables sont floutés ou masqués en l\'absence d\'une autorisation de droit à l\'image explicite et signée par la ou les personnes concernées.',
      legal_disputes: 'Litiges',
      legal_disputes_desc: 'Le présent site est soumis au droit belge. Tout litige relatif à son utilisation relève de la compétence des tribunaux belges.',
      legal_terms_eyebrow: 'Conditions générales d\'utilisation',
      legal_terms_title: 'Conditions générales d\'utilisation',
      legal_refund_eyebrow: 'Remboursements',
      legal_refund_title: 'Politique de remboursement',
      legal_cookies_eyebrow: 'Cookies',
      legal_cookies_title: 'Politique de cookies',
      cookie_title: 'Cookies',
      cookie_desc: 'Ce site utilise uniquement des cookies strictement nécessaires à son fonctionnement. Aucun cookie de suivi ni publicitaire n\'est déposé sans votre choix.',
      cookie_accept: 'Accepter tout',
      cookie_reject: 'Refuser les non-essentiels',
      cookie_settings: 'Personnaliser',
    },
    en: {
      nav_home: 'Home', nav_gallery: 'Gallery', nav_about: 'About',
      nav_blog: 'Blog', nav_guestbook: 'Guestbook', nav_contact: 'Contact',
      cta_contact: 'Get in touch', cta_gallery: 'Explore the gallery', cta_instagram: 'Follow on Instagram',
       footer_nav: 'Navigation', footer_legal: 'Information', footer_follow: 'Follow',
       footer_contact: 'Contact', footer_rights: 'All rights reserved.',
      footer_tagline: 'Stop the time — freeze the moment, capture the emotion. Sports & portrait photographer in Wallonia.',
      footer_tagline_short: 'Stop the time — freeze the moment, capture the emotion.',
      legal_mentions: 'Legal notice', legal_privacy: 'Privacy', legal_terms: 'Terms of service', legal_refund: 'Refunds', legal_cookies: 'Cookies',
      hero_eyebrow: 'Sports & portrait photographer · Wallonia',
      hero_title: 'Freeze the moment,<br>capture the <em>emotion</em>.',
      hero_lead: 'Every shot is a visual melody — a blend of movement, light and technology. Based in the province of Liège, I have been capturing sports and portraits for two and a half years, self-taught.',
      hero_scroll: 'Scroll',
      stat_years_val: '2.5 years', stat_years_label: 'of practice',
      stat_photos_val: '80+', stat_photos_label: 'selected photos',
      stat_clubs_val: '2', stat_clubs_label: 'clubs photographed',
      about_eyebrow: 'About, in short',
      about_title: 'A striking, aesthetic and versatile eye.',
      about_text: "My name is Maxime, I'm 15, and photography has been an essential part of my life for two and a half years. Passionate about sport — I've photographed matches for L'Étoile de Faimes and RFCL Rugby Liège on an occasional, informal basis, without any contract — and about portraits, I try to translate an emotion through every pixel, inspired as much by Ludovico Einaudi as by Orelsan.",
      about_cta: 'More about my journey',
      home_photo_label: 'Portrait — studio session, 2026',
      portfolio_eyebrow: 'Portfolio', portfolio_title: 'Latest featured projects',
      preview_photo1: "L'Étoile de Faimes — Matchday 12",
      preview_photo2: 'RFCL Rugby Liège — Scrum',
      preview_photo3: 'Portrait — "Melody" series',
      insta_eyebrow: 'Social media', insta_on: 'on Instagram',
      insta_desc: 'The feed below connects to the Instagram Basic Display API and automatically shows the last 6 to 9 posts.',
      insta_post: 'Post',
      insta_note: '⚙️ Widget to connect: see the README.md file to plug in the Instagram Graph API (requires an Instagram Business account linked to a Facebook page).',
      cta_card_title: 'A project, a match to cover, a portrait session?',
      cta_card_text: "Let's talk — I usually reply within 48h.",
      gallery_eyebrow: 'Full portfolio', gallery_title: 'Gallery',
      gallery_intro: 'A selection of sport, portrait and event shots — each conceived as a note in a visual melody. Click a photo to enlarge it.',
      filter_all: 'All', filter_sport: 'Sport', filter_portrait: 'Portrait', filter_event: 'Event',
      ap_eyebrow: "Portrait of the artist", ap_title: 'Maxime Toussaint, 15, self-taught.',
      ap_p1: "Photography came into my life two and a half years ago, almost out of curiosity, and never left. I started with a Nikon D90, and the name \"Emotions en pixels\" — which isn't a brand, just my photographer identity — has been with me since my very first shots. What I love is the link between image and music: like a melody, a photo has a rhythm, silences, accents. Einaudi, Orelsan, Lushe, Wallace Cleaver — each inspires me to compose a frame differently.",
      ap_p2: "I started sports photography at the end of my first year of practice, with L'Étoile de Faimes. Today I focus on two areas: sport, where I've had the chance to cover matches for L'Étoile de Faimes and RFCL Rugby Liège, and portraits, where I try to capture a genuine emotion rather than a pose.",
      ap_photo_label: 'Maxime on assignment, pitch side',
      ap_timeline_eyebrow: 'Journey', ap_timeline_title: 'Two and a half years learning on the field',
      tl_1_year: 'Start', tl_1_title: 'First sparks',
      tl_1_text: 'Discovering photography as a self-taught hobbyist with a Nikon D90, first attempts, and immediately adopting the "Emotions en pixels" identity, which has stayed with me since that very first shot.',
      tl_2_year: 'End of year 1', tl_2_title: 'Focus on sport',
      tl_2_text: "First pitch-side access with L'Étoile de Faimes, with a short-term contract (about two months) that wasn't renewed: learning to frame movement, shutter speed and anticipating the play.",
      tl_3_year: 'Year 2', tl_3_title: 'Portraits & personal style',
      tl_3_text: 'Developing a personal portrait style and a few shoots for RFCL Rugby Liège, always informally and without a contract.',
      tl_4_year: 'Today', tl_4_title: 'Toward a professional career',
      tl_4_text: 'Building a solid portfolio, launching emotionsenpixels.netlify.app, and first bookings for private clients.',
      ap_gear_eyebrow: 'Gear', ap_gear_title: 'My equipment',
      ap_gear_text: 'A compact setup built for versatility between the sports field and the portrait studio.',
      gear_body: 'Camera body', gear_lens1: 'Standard lens', gear_lens2: 'Telephoto lens',
      gear_stab: 'Stabilisation', gear_stab_val: 'Tripod & monopod',
      gear_filters: 'Filters', gear_filters_val: 'ND & polarising',
      gear_edit: 'Editing', gear_edit_val: 'RAW editing suite',
      gear_body_desc: 'My Nikon Z50 II is my daily companion: compact, responsive and perfect for switching between pitch and portrait. It turns my instincts into pixels.',
      gear_lens1_desc: 'The 16-50mm covers most of my portrait sessions and atmosphere shots in reportage. Light, sharp, always ready.',
      gear_lens2_desc: 'The 50-250mm lets me stay far from the action while filling the frame — essential for sport and compressed detail shots.',
      gear_stab_desc: 'Tripod for posed portraits and studio work, monopod to follow the action without tiring my arms over long matches.',
      gear_filters_desc: 'ND and polarising filters: taming daylight and making skies pop or cutting reflections on the pitch.',
      gear_edit_desc: 'RAW editing is the last step of my "visual melody" — adjusting exposure, colour and grain to stay true to the moment.',
      ap_clubs_eyebrow: 'Clubs photographed',
      ap_clubs_title: 'No official partnership — just matches covered for the fun of it',
      ap_clubs_text: "This is not an ongoing partnership: I had a short-term contract with L'Étoile de Faimes (about two months, not renewed), and I photographed RFCL Rugby Liège occasionally, without a contract. I am not currently collaborating with either club.",
      club_1: "L'Étoile de Faimes — Football (former 2-month contract, not renewed)",
      club_2: 'RFCL Rugby Liège (matches photographed, no contract)',
      ap_clubs_cta_text: '📸 <b>Do you represent a club or organisation?</b> I\'m open to discussing a new sports or event collaboration in Wallonia.',
      gb_eyebrow: 'Testimonials', gb_title: 'Guestbook',
      gb_intro: 'A word after a session or a match report? Leave a trace here — every message is reviewed before publication.',
       gb_form_title: 'Leave a testimonial',
      gb_email: 'Email (not published, required to validate your testimonial)',
       gb_service: 'Type of service',
       gb_service_ph: 'E.g. portrait session, sports report...',
      gb_message_ph: 'Tell us about your experience...',
      gb_submit: 'Send my testimonial',
      gb_note: 'Messages are moderated and manually validated by Maxime before publication. A valid email address is required for your testimonial to be published.',
      gb_empty: 'No testimonials yet — be the first to leave one!',
       gb_sending: 'Sending your testimonial...',
       gb_success: 'Thank you! Your testimonial was sent and will be reviewed before publication.',
       gb_error: 'The message could not be sent. Please try again or email emotions.en.pixels@gmail.com directly.',
       gb_validation: 'Please complete your name, email, type of service and message.',
      contact_eyebrow: 'Booking & contact', contact_title: "Let's talk about your project",
      contact_intro: 'Portrait session, match coverage, private event or another request: describe what you need, I\'ll get back to you within 48h.',
       contact_info_eyebrow: 'Contact me directly',
       contact_direct_title: "Let's talk about your project",
       contact_direct_intro: 'For a portrait session, sports report or event, contact me directly using the details below.',
       contact_email_label: 'Email',
       contact_whatsapp_label: 'WhatsApp',
       contact_location_label: 'Area',
       contact_email_cta: 'Email me',
       contact_whatsapp_cta: 'Message on WhatsApp',
       contact_form_title: 'Send me a message',
       form_type_placeholder: 'Choose a service',
       contact_sending: 'Sending your request...',
       contact_success: 'Thank you! Your request was sent. I will reply within 48h.',
       contact_error: 'The request could not be sent. Please try again or email emotions.en.pixels@gmail.com directly.',
      form_name: 'Full name', form_email: 'Email', form_subject: 'Subject',
      form_subject_ph: 'E.g. Outdoor portrait session',
      form_message: 'Message', form_message_ph: 'Describe your project, the location, the number of people...',
      form_type: 'Type of service',
      form_type_1: 'Individual portrait', form_type_2: 'Sports report',
      form_type_3: 'Private event', form_type_4: 'Club collaboration / partnership', form_type_5: 'Other request',
      form_date: 'Preferred date',
      form_rgpd: 'I agree that my data will only be used to process my request, in accordance with the <a href="confidentialite.html" class="link-inline">privacy policy</a>, the <a href="conditions-generales.html" class="link-inline">terms of service</a> and the <a href="politique-cookies.html" class="link-inline">cookie policy</a>.',
      form_submit: 'Send my request',
      contact_info_title: 'Contact details', contact_info_loc: '📍 Province of Liège, Wallonia, Belgium',
      contact_delay_title: 'Response time',
      contact_delay_text: "I usually reply within 48h. For last-minute bookings (a weekend match), feel free to mention it in your message.",
      contact_delivery_title: 'File delivery',
      contact_delivery_text: 'Edited RAW photos are delivered via a secure transfer link, suited to large files.',
      thankyou_title: 'Thank you!',
      thankyou_message_contact: 'Your request was sent. I will reply within 48h.',
      thankyou_message_guestbook: 'Your testimonial was sent and will be reviewed before publication.',
      thankyou_back_home: 'Back to home',
      thankyou_another_contact: 'Another request',
      thankyou_note: 'If you have an urgent request (match this weekend), feel free to contact me directly: <a href="mailto:emotions.en.pixels@gmail.com">emotions.en.pixels@gmail.com</a> or <a href="https://wa.me/32493389255" target="_blank" rel="noopener">WhatsApp</a>.',
      error_404_title: 'Page not found',
      error_404_message: 'The page you are looking for does not exist or has been moved.',
      error_404_home: 'Back to home',
      error_404_contact: 'Contact us',
      error_404_suggestion: 'You can also explore the <a href="galerie.html" data-i18n="nav_gallery">gallery</a> or visit the <a href="a-propos.html" data-i18n="nav_about">about</a> page.',
      // Blog
      blog_eyebrow: 'Blog & news',
      blog_title: 'Behind the scenes & match reports',
      blog_intro: 'A look back at the shoots, covered matches and lessons learned, camera in hand.',
      blog_tag: 'Match report',
      blog_article1_title: 'Faimes – Waremme: behind the scenes of a derby',
      blog_article1_meta: '12 min read · August 2026',
      blog_article1_desc: 'A look back at the photo coverage of the local derby: positioning, late-day light management and anticipating decisive actions.',
      blog_article1_cta: 'Read the article',
      // Privacy
      privacy_eyebrow: 'GDPR',
      privacy_title: 'Privacy Policy',
      privacy_intro: 'This policy explains what data is collected on emotionsenpixels.netlify.app, why, and how it is protected, in accordance with the General Data Protection Regulation (GDPR).',
      privacy_data_collected: 'Data collected',
      privacy_data_contact: 'Contact form: name, email, subject, type of service, desired date and message, used only to respond to your request.',
      privacy_data_guestbook1: 'Guestbook: name, email address, type of service and message, transmitted via Netlify Forms for moderation before publication.',
      privacy_data_guestbook2: 'Guestbook: name and message, published only after manual validation.',
      privacy_data_analytics: 'Analytics: anonymized visit statistics (via Matomo or Google Analytics 4 with IP anonymization), without individual identification.',
      privacy_cookies: 'Cookies',
      privacy_cookies_desc: 'This site only uses cookies strictly necessary for its operation (session, language preferences). No tracking or advertising cookies are set.',
      privacy_retention: 'Data retention',
      privacy_retention_desc: 'The contact details displayed on the Contact page allow direct exchange by email, WhatsApp or Instagram. Form data is processed by Netlify Forms and accessible to the site administrator; no testimonial is published automatically.',
      privacy_rights: 'Your rights',
      privacy_rights_desc: 'In accordance with the GDPR, you have the right to access, rectify, erase and object to your personal data. To exercise these rights, contact <a href="mailto:emotions.en.pixels@gmail.com">emotions.en.pixels@gmail.com</a>.',
      privacy_image_rights: 'Image rights',
      privacy_image_rights_desc: 'No photograph where a face is recognizable is published without explicit and signed authorization from the person concerned. Any request to remove an image concerning you is processed as soon as possible.',
      // Legal
      legal_eyebrow: 'Legal information',
      legal_title: 'Legal Notice',
      legal_publisher: 'Publisher',
      legal_publisher_desc: 'This website is published by Maxime Toussaint, trading as « Emotions en pixels », domiciled in Liège province, Belgium.',
      legal_contact: 'Contact: <a href="mailto:emotions.en.pixels@gmail.com">emotions.en.pixels@gmail.com</a>',
      legal_hosting: 'Hosting',
      legal_hosting_desc: 'The website is hosted by <strong>Netlify, Inc.</strong>, 44 Montgomery Street, Suite 300, San Francisco, California 94104, USA.',
      legal_hosting_site: 'Host\'s website: <a href="https://www.netlify.com/" target="_blank" rel="noopener">netlify.com</a>.',
      legal_hosting_domain: 'The domain name <strong>emotionsenpixels.netlify.app</strong> is hosted and managed via Netlify.',
      legal_forms: 'Forms',
      legal_forms_desc: 'The contact and guestbook forms are processed by Netlify Forms. Information submitted is accessible to the site administrator to respond to requests and moderate testimonials. For more details, see the <a href="confidentialite.html">privacy policy</a>.',
      legal_ip: 'Intellectual property',
      legal_ip_desc: 'All photographs, texts, logos and graphic elements on this website are the exclusive property of Maxime Toussaint / Emotions en pixels, unless stated otherwise. Any reproduction, representation, modification or exploitation, in whole or in part, without prior written authorization is strictly prohibited.',
      legal_ip_watermark: 'The images on this website are protected by an embedded watermark and by right-click disabling on the gallery.',
      legal_image_rights: 'Image rights',
      legal_image_rights_desc: 'Recognizable faces are blurred or masked in the absence of explicit and signed image rights authorization from the person(s) concerned.',
      legal_disputes: 'Disputes',
      legal_disputes_desc: 'This website is subject to Belgian law. Any dispute relating to its use falls under the jurisdiction of the Belgian courts.',
      legal_terms_eyebrow: 'Terms of service',
      legal_terms_title: 'Terms of service',
      legal_refund_eyebrow: 'Refunds',
      legal_refund_title: 'Refund policy',
      legal_cookies_eyebrow: 'Cookies',
      legal_cookies_title: 'Cookie policy',
      cookie_title: 'Cookies',
      cookie_desc: 'This site only uses cookies strictly necessary for its operation. No tracking or advertising cookies are set without your choice.',
      cookie_accept: 'Accept all',
      cookie_reject: 'Reject non-essential',
      cookie_settings: 'Customize',
    },
    nl: {
      nav_home: 'Home', nav_gallery: 'Galerij', nav_about: 'Over mij',
      nav_blog: 'Blog', nav_guestbook: 'Gastenboek', nav_contact: 'Contact',
      cta_contact: 'Neem contact op', cta_gallery: 'Ontdek de galerij', cta_instagram: 'Volg op Instagram',
       footer_nav: 'Navigatie', footer_legal: 'Informatie', footer_follow: 'Volg mij',
       footer_contact: 'Contact', footer_rights: 'Alle rechten voorbehouden.',
      footer_tagline: 'Stop the time — leg het moment vast, vang de emotie. Sport- en portretfotograaf in Wallonië.',
      footer_tagline_short: 'Stop the time — leg het moment vast, vang de emotie.',
      legal_mentions: 'Wettelijke vermeldingen', legal_privacy: 'Privacy', legal_terms: 'Algemene voorwaarden', legal_refund: 'Restitutie', legal_cookies: 'Cookies',
      hero_eyebrow: 'Sport- en portretfotograaf · Wallonië',
      hero_title: 'Leg het moment vast,<br>vang de <em>emotie</em>.',
      hero_lead: 'Elke foto is een visuele melodie — een mix van beweging, licht en technologie. Gevestigd in de provincie Luik, leg ik al twee en een half jaar sport en portretten vast, als autodidact.',
      hero_scroll: 'Scroll',
      stat_years_val: '2,5 jaar', stat_years_label: 'ervaring',
      stat_photos_val: '80+', stat_photos_label: 'geselecteerde foto\'s',
      stat_clubs_val: '2', stat_clubs_label: 'gefotografeerde clubs',
      about_eyebrow: 'Kort over mij',
      about_title: 'Een opvallende, esthetische en veelzijdige blik.',
      about_text: "Ik heet Maxime, ben 15 jaar, en fotografie speelt al twee en een half jaar een essentiële rol in mijn leven. Gepassioneerd door sport — ik heb wedstrijden van L'Étoile de Faimes en RFCL Rugby Liège gefotografeerd, af en toe en zonder contract — en door portretten, probeer ik met elke pixel een echte emotie over te brengen, geïnspireerd door zowel Ludovico Einaudi als Orelsan.",
      about_cta: 'Meer over mijn traject',
      home_photo_label: 'Portret — studiosessie, 2026',
      portfolio_eyebrow: 'Portfolio', portfolio_title: 'Recente uitgelichte projecten',
      preview_photo1: "L'Étoile de Faimes — Speeldag 12",
      preview_photo2: 'RFCL Rugby Liège — Scrum',
      preview_photo3: 'Portret — reeks "Melodie"',
      insta_eyebrow: 'Sociale media', insta_on: 'op Instagram',
      insta_desc: 'De onderstaande feed verbindt met de Instagram Basic Display API en toont automatisch de laatste 6 tot 9 berichten.',
      insta_post: 'Bericht',
      insta_note: '⚙️ Widget nog te koppelen: zie het bestand README.md om de Instagram Graph API te koppelen (vereist een Instagram Business-account gekoppeld aan een Facebook-pagina).',
      cta_card_title: 'Een project, een wedstrijd om te dekken, een portretsessie?',
      cta_card_text: 'Laten we erover praten — ik antwoord meestal binnen 48u.',
      gallery_eyebrow: 'Volledig portfolio', gallery_title: 'De galerij',
      gallery_intro: 'Een selectie van sport-, portret- en evenementfoto\'s — elk bedacht als een noot in een visuele melodie. Klik op een foto om te vergroten.',
      filter_all: 'Alles', filter_sport: 'Sport', filter_portrait: 'Portret', filter_event: 'Evenement',
      ap_eyebrow: 'Portret van de kunstenaar', ap_title: 'Maxime Toussaint, 15 jaar, autodidact.',
      ap_p1: 'Fotografie kwam twee en een half jaar geleden mijn leven binnen, bijna uit nieuwsgierigheid, en heeft me sindsdien niet meer losgelaten. Ik begon met een Nikon D90, en de naam "Emotions en pixels" — geen merk, gewoon mijn fotografenidentiteit — begeleidt me al sinds mijn allereerste foto\'s. Wat mij boeit is de link tussen beeld en muziek: zoals een melodie heeft een foto een ritme, stiltes, accenten. Einaudi, Orelsan, Lushe, Wallace Cleaver — elk inspireert mij om een kader anders samen te stellen.',
      ap_p2: 'Ik begon met sportfotografie aan het einde van mijn eerste jaar, bij L\'Étoile de Faimes. Vandaag specialiseer ik me in twee domeinen: sport, waar ik wedstrijden van L\'Étoile de Faimes en RFCL Rugby Liège heb mogen fotograferen, en portret, waar ik een echte emotie probeer vast te leggen in plaats van een pose.',
      ap_photo_label: 'Maxime aan het werk, langs het veld',
      ap_timeline_eyebrow: 'Traject', ap_timeline_title: 'Twee en een half jaar leren op het veld',
      tl_1_year: 'Start', tl_1_title: 'Eerste vonken',
      tl_1_text: 'Ontdekking van fotografie als autodidact met een Nikon D90, eerste pogingen en meteen de identiteit "Emotions en pixels" aangenomen, die me sinds die allereerste foto vergezelt.',
      tl_2_year: 'Einde jaar 1', tl_2_title: 'Specialisatie in sport',
      tl_2_text: 'Eerste toegang tot het veld bij L\'Étoile de Faimes, met een kortlopend contract (ongeveer twee maanden) dat niet werd verlengd: leren kadreren in beweging, sluitertijd en het spel anticiperen.',
      tl_3_year: 'Jaar 2', tl_3_title: 'Portret & persoonlijke stijl',
      tl_3_text: 'Ontwikkeling van een persoonlijke portretstijl en enkele opnames voor RFCL Rugby Liège, steeds informeel en zonder contract.',
      tl_4_year: 'Vandaag', tl_4_title: 'Op weg naar een professionele carrière',
      tl_4_text: 'Opbouw van een sterk portfolio, lancering van emotionsenpixels.netlify.app en eerste opdrachten voor particulieren.',
      ap_gear_eyebrow: 'Materiaal', ap_gear_title: 'Mijn uitrusting',
      ap_gear_text: 'Een compacte opstelling, ontworpen voor veelzijdigheid tussen sportveld en portretstudio.',
      gear_body: 'Camerabody', gear_lens1: 'Standaardlens', gear_lens2: 'Telelens',
      gear_stab: 'Stabilisatie', gear_stab_val: 'Statief & monopod',
      gear_filters: 'Filters', gear_filters_val: 'ND & polarisatie',
      gear_edit: 'Bewerking', gear_edit_val: 'RAW-bewerkingssoftware',
      gear_body_desc: 'Mijn Nikon Z50 II is mijn dagelijkse metgezel: compact, snel en perfect om te wisselen tussen veld en portret. Hij vertaalt mijn intuïties in pixels.',
      gear_lens1_desc: 'De 16-50mm dekt het merendeel van mijn portretsessies en sfeerbeelden in reportage. Licht, scherp, altijd klaar.',
      gear_lens2_desc: 'De 50-250mm laat me ver van het spel blijven terwijl ik het kader vul — onmisbaar voor sport en gecomprimeerde detailfoto\'s.',
      gear_stab_desc: 'Statief voor geposeerde portretten en studio, monopod om de actie te volgen zonder mijn armen te vermoeien tijdens lange wedstrijden.',
      gear_filters_desc: 'ND- en polarisatiefilters: daglicht beheersen, de lucht laten opvallen of reflecties op het veld verminderen.',
      gear_edit_desc: 'RAW-bewerking is de laatste stap van mijn "visuele melodie" — belichting, kleur en korrel afstemmen om trouw aan het moment te blijven.',
      ap_clubs_eyebrow: 'Gefotografeerde clubs',
      ap_clubs_title: 'Geen officieel partnerschap — gewoon wedstrijden met plezier vastgelegd',
      ap_clubs_text: 'Dit is geen lopend partnerschap: ik had een kortlopend contract met L\'Étoile de Faimes (ongeveer twee maanden, niet verlengd), en ik heb RFCL Rugby Liège af en toe gefotografeerd, zonder contract. Ik werk momenteel niet meer met deze clubs samen.',
      club_1: "L'Étoile de Faimes — Voetbal (vroeger contract van 2 maanden, niet verlengd)",
      club_2: 'RFCL Rugby Liège (gefotografeerde wedstrijden, geen contract)',
      ap_clubs_cta_text: '📸 <b>Vertegenwoordigt u een club of organisatie?</b> Ik sta open om een nieuwe sport- of evenementensamenwerking in Wallonië te bespreken.',
      gb_eyebrow: 'Getuigenissen', gb_title: 'Gastenboek',
      gb_intro: 'Een woordje na een sessie of reportage? Laat hier een spoor achter — elk bericht wordt herlezen vóór publicatie.',
       gb_form_title: 'Een getuigenis achterlaten',
      gb_email: 'E-mail (wordt niet gepubliceerd, vereist om uw getuigenis te valideren)',
       gb_service: 'Type dienst',
       gb_service_ph: 'Bijv. portretsessie, sportreportage...',
      gb_message_ph: 'Vertel over uw ervaring...',
      gb_submit: 'Mijn getuigenis versturen',
      gb_note: 'Berichten worden gemodereerd en handmatig gevalideerd door Maxime vóór publicatie. Een geldig e-mailadres is vereist om uw getuigenis te publiceren.',
      gb_empty: 'Nog geen getuigenissen — wees de eerste!',
       gb_sending: 'Getuigenis wordt verstuurd...',
       gb_success: 'Bedankt! Uw getuigenis is verstuurd en wordt nagelezen vóór publicatie.',
       gb_error: 'Het bericht kon niet worden verstuurd. Probeer opnieuw of mail rechtstreeks naar emotions.en.pixels@gmail.com.',
       gb_validation: 'Vul uw naam, e-mailadres, type dienst en bericht in.',
      contact_eyebrow: 'Reservatie & contact', contact_title: 'Laten we over uw project praten',
      contact_intro: 'Portretsessie, wedstrijddekking, privé-evenement of andere aanvraag: beschrijf uw behoefte, ik reageer binnen 48u.',
       contact_info_eyebrow: 'Neem rechtstreeks contact op',
       contact_direct_title: 'Laten we over uw project praten',
       contact_direct_intro: 'Voor een portretsessie, sportreportage of evenement kunt u rechtstreeks contact opnemen via onderstaande gegevens.',
       contact_email_label: 'E-mail',
       contact_whatsapp_label: 'WhatsApp',
       contact_location_label: 'Regio',
       contact_email_cta: 'Mail sturen',
       contact_whatsapp_cta: 'Bericht via WhatsApp',
       contact_form_title: 'Stuur mij een bericht',
       form_type_placeholder: 'Kies een dienst',
       contact_sending: 'Uw aanvraag wordt verstuurd...',
       contact_success: 'Bedankt! Uw aanvraag is verstuurd. Ik antwoord binnen 48 uur.',
       contact_error: 'De aanvraag kon niet worden verstuurd. Probeer opnieuw of mail naar emotions.en.pixels@gmail.com.',
      form_name: 'Volledige naam', form_email: 'E-mail', form_subject: 'Onderwerp',
      form_subject_ph: 'Bijv. Portretsessie buiten',
      form_message: 'Bericht', form_message_ph: 'Beschrijf uw project, de locatie, het aantal personen...',
      form_type: 'Type dienst',
      form_type_1: 'Individueel portret', form_type_2: 'Sportreportage',
      form_type_3: 'Privé-evenement', form_type_4: 'Clubsamenwerking / partnerschap', form_type_5: 'Andere aanvraag',
      form_date: 'Gewenste datum',
      form_rgpd: 'Ik ga ermee akkoord dat mijn gegevens uitsluitend worden gebruikt om mijn aanvraag te verwerken, conform het <a href="confidentialite.html" class="link-inline">privacybeleid</a>, de <a href="conditions-generales.html" class="link-inline">algemene voorwaarden</a> en het <a href="politique-cookies.html" class="link-inline">cookiebeleid</a>.',
      form_submit: 'Mijn aanvraag versturen',
      contact_info_title: 'Contactgegevens', contact_info_loc: '📍 Provincie Luik, Wallonië, België',
      contact_delay_title: 'Reactietijd',
      contact_delay_text: 'Ik antwoord meestal binnen 48u. Voor last-minute boekingen (wedstrijd in het weekend), vermeld dit gerust in uw bericht.',
      contact_delivery_title: 'Levering van bestanden',
      contact_delivery_text: 'De bewerkte RAW-foto\'s worden geleverd via een beveiligde overdrachtslink, geschikt voor grote bestanden.',
      thankyou_title: 'Bedankt!',
      thankyou_message_contact: 'Uw aanvraag is verstuurd. Ik antwoord binnen 48 uur.',
      thankyou_message_guestbook: 'Uw getuigenis is verstuurd en wordt nagelezen vóór publicatie.',
      thankyou_back_home: 'Terug naar start',
      thankyou_another_contact: 'Andere aanvraag',
      thankyou_note: 'Heeft u een urgente aanvraag (wedstrijd in het weekend)? Neem dan direct contact op: <a href="mailto:emotions.en.pixels@gmail.com">emotions.en.pixels@gmail.com</a> of <a href="https://wa.me/32493389255" target="_blank" rel="noopener">WhatsApp</a>.',
      error_404_title: 'Pagina niet gevonden',
      error_404_message: 'De pagina die u zoekt bestaat niet of is verplaatst.',
      error_404_home: 'Terug naar start',
      error_404_contact: 'Contact opnemen',
      error_404_suggestion: 'U kunt ook de <a href="galerie.html" data-i18n="nav_gallery">galerij</a> verkennen of de <a href="a-propos.html" data-i18n="nav_about">over mij</a> pagina bezoeken.',
      // Blog
      blog_eyebrow: 'Blog & nieuws',
      blog_title: 'Achter de schermen & wedstrijdverslagen',
      blog_intro: 'Terugblik op de shoots, gedekte wedstrijden en lessen geleerd, camera in de hand.',
      blog_tag: 'Wedstrijdverslag',
      blog_article1_title: 'Faimes – Waremme: achter de schermen van een derby',
      blog_article1_meta: '12 minuten lezen · augustus 2026',
      blog_article1_desc: 'Terugblik op de fotodekking van het lokale derby: positionering, lichtbeheer aan het eind van de dag en anticiperen op beslissende acties.',
      blog_article1_cta: 'Lees het artikel',
      // Privacy
      privacy_eyebrow: 'AVG',
      privacy_title: 'Privacyverklaring',
      privacy_intro: 'Dit beleid verklaart welke gegevens worden verzameld op emotionsenpixels.netlify.app, waarom, en hoe ze worden beschermd, in overeenstemming met de Algemene Verordening Gegevensbescherming (AVG).',
      privacy_data_collected: 'Verzamelde gegevens',
      privacy_data_contact: 'Contactformulier: naam, e-mailadres, onderwerp, type dienst, gewenste datum en bericht, alleen gebruikt om op uw verzoek te reageren.',
      privacy_data_guestbook1: 'Gastenboek: naam, e-mailadres, type dienst en bericht, verzonden via Netlify Forms voor moderatie vóór publicatie.',
      privacy_data_guestbook2: 'Gastenboek: naam en bericht, gepubliceerd alleen na handmatige goedkeuring.',
      privacy_data_analytics: 'Analytics: geanonimiseerde bezoekstatistieken (via Matomo of Google Analytics 4 met IP-anonimisering), zonder individuele identificatie.',
      privacy_cookies: 'Cookies',
      privacy_cookies_desc: 'Deze site gebruikt alleen cookies die strikt nodig zijn voor het functioneren (sessie, taalvoorkeuren). Geen tracking- of advertentiecookies worden geplaatst.',
      privacy_retention: 'Bewaartermijn',
      privacy_retention_desc: 'De contactgegevens op de pagina Contact stellen directe uitwisseling mogelijk via e-mail, WhatsApp of Instagram. Formuliergegevens worden verwerkt door Netlify Forms en zijn toegankelijk voor de sitebeheerder; geen getuigenis wordt automatisch gepubliceerd.',
      privacy_rights: 'Uw rechten',
      privacy_rights_desc: 'In overeenstemming met de AVG heeft u het recht op inzage, rectificatie, wissing en bezwaar met betrekking tot uw persoonsgegevens. Om deze rechten uit te oefenen, neem contact op met <a href="mailto:emotions.en.pixels@gmail.com">emotions.en.pixels@gmail.com</a>.',
      privacy_image_rights: 'Portretrecht',
      privacy_image_rights_desc: 'Geen foto waarop een gezicht herkenbaar is, wordt gepubliceerd zonder de expliciete en ondertekende toestemming van de betrokkene. Elke verzoek om verwijdering van een afbeelding van u wordt zo snel mogelijk verwerkt.',
      // Legal
      legal_eyebrow: 'Juridische informatie',
      legal_title: 'Wettelijke vermeldingen',
      legal_publisher: 'Uitgever',
      legal_publisher_desc: 'Deze website wordt uitgegeven door Maxime Toussaint, handelend onder de handelsnaam « Emotions en pixels », woonachtig in de provincie Luik, België.',
      legal_contact: 'Contact: <a href="mailto:emotions.en.pixels@gmail.com">emotions.en.pixels@gmail.com</a>',
      legal_hosting: 'Hosting',
      legal_hosting_desc: 'De website wordt gehost door <strong>Netlify, Inc.</strong>, 44 Montgomery Street, Suite 300, San Francisco, Californië 94104, VS.',
      legal_hosting_site: 'Website van de host: <a href="https://www.netlify.com/" target="_blank" rel="noopener">netlify.com</a>.',
      legal_hosting_domain: 'De domeinnaam <strong>emotionsenpixels.netlify.app</strong> wordt gehost en beheerd via Netlify.',
      legal_forms: 'Formulieren',
      legal_forms_desc: 'Het contactformulier en gastenboek worden verwerkt door Netlify Forms. Ingestuurde informatie is toegankelijk voor de sitebeheerder om op verzoeken te reageren en getuigenissen te modereren. Voor meer details, zie het <a href="confidentialite.html">privacybeleid</a>.',
      legal_ip: 'Intellectuele eigendom',
      legal_ip_desc: 'Alle foto\'s, teksten, logo\'s en grafische elementen op deze website zijn exclusief eigendom van Maxime Toussaint / Emotions en pixels, tenzij anders vermeld. Elke reproductie, weergave, wijziging of exploitatie, geheel of gedeeltelijk, zonder voorafgaande schriftelijke toestemming is strikt verboden.',
      legal_ip_watermark: 'De afbeeldingen op deze website zijn beschermd met een ingebouwde watermerk en door het uitschakelen van rechtsklik in de galerij.',
      legal_image_rights: 'Portretrecht',
      legal_image_rights_desc: 'Herkenbare gezichten worden vervaagd of gemaskeerd in afwezigheid van een expliciete en ondertekende portretrechmachtiging van de betrokkene(n).',
      legal_disputes: 'Geschillen',
      legal_disputes_desc: 'Deze website is onderworpen aan het Belgisch recht. Elk geschil in verband met het gebruik ervan valt onder de bevoegdheid van de Belgische rechtbanken.',
      legal_terms_eyebrow: 'Algemene voorwaarden',
      legal_terms_title: 'Algemene voorwaarden',
      legal_refund_eyebrow: 'Restitutie',
      legal_refund_title: 'Restitutiebeleid',
      legal_cookies_eyebrow: 'Cookies',
      legal_cookies_title: 'Cookiebeleid',
      cookie_title: 'Cookies',
      cookie_desc: 'Deze site gebruikt alleen cookies die strikt nodig zijn voor het functioneren. Geen tracking- of advertentiecookies worden geplaatst zonder uw keuze.',
      cookie_accept: 'Alles accepteren',
      cookie_reject: 'Niet-essentiële weigeren',
      cookie_settings: 'Aanpassen',
    }
  };

  const equipMeta = {
    body:    { descKey: 'gear_body_desc', symbol: 'camera' },
    lens1:   { descKey: 'gear_lens1_desc', symbol: 'lens' },
    lens2:   { descKey: 'gear_lens2_desc', symbol: 'telephoto' },
    stab:    { descKey: 'gear_stab_desc', symbol: 'support' },
    filters: { descKey: 'gear_filters_desc', symbol: 'filter' },
    edit:    { descKey: 'gear_edit_desc', symbol: 'edit' },
  };

  let activeEquip = 'body';

  function showEquip(id, lang) {
    const panel = document.querySelector('.equip-detail');
    const meta = equipMeta[id];
    if (!panel || !meta) return;
    activeEquip = id;
    const imageEl = panel.querySelector('[data-equip-image]');
    const textEl = panel.querySelector('[data-equip-text]');
    const currentLang = lang || localStorage.getItem('eep-lang') || 'fr';
    const selectedItem = document.querySelector(`[data-equip="${id}"]`);
    const label = selectedItem?.querySelector('b')?.textContent?.trim() ?? id;
    if (imageEl) {
      imageEl.src = createEquipmentImage(meta.symbol, label);
      imageEl.alt = label;
    }
    if (textEl && dict[currentLang]?.[meta.descKey]) {
      textEl.textContent = dict[currentLang][meta.descKey];
    }
    document.querySelectorAll('.equip-item').forEach(item => {
      item.classList.toggle('is-active', item.getAttribute('data-equip') === id);
    });
  }

  window.addEventListener('eep-themechange', () => {
    if (document.querySelector('.equip-detail')) showEquip(activeEquip);
  });

  function createEquipmentImage(symbol, label) {
    const drawings = {
      camera: '<rect x="80" y="78" width="240" height="150" rx="24"/><rect x="132" y="50" width="92" height="34" rx="10"/><circle cx="200" cy="153" r="54"/><circle cx="200" cy="153" r="28"/>',
      lens: '<rect x="116" y="52" width="168" height="210" rx="30"/><ellipse cx="200" cy="52" rx="84" ry="22"/><ellipse cx="200" cy="262" rx="84" ry="22"/><circle cx="200" cy="52" r="36"/>',
      telephoto: '<rect x="58" y="106" width="284" height="82" rx="32"/><rect x="108" y="88" width="54" height="118" rx="15"/><circle cx="326" cy="147" r="42"/><circle cx="326" cy="147" r="24"/>',
      support: '<path d="M200 78v136M200 135L102 286M200 135l98 151M200 214H112M200 214h88" fill="none" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/><rect x="144" y="48" width="112" height="44" rx="20"/>',
      filter: '<circle cx="200" cy="158" r="102"/><circle cx="200" cy="158" r="72"/><path d="M126 215c42-45 106-78 152-112" fill="none" stroke-width="16" stroke-linecap="round"/>',
      edit: '<rect x="86" y="58" width="228" height="194" rx="18"/><path d="M126 204l34-72 34 42 26-28 48 58M126 98h148" fill="none" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>',
    };
    const drawing = drawings[symbol] || drawings.camera;
    const styles = getComputedStyle(document.documentElement);
    const bg = styles.getPropertyValue('--bg').trim();
    const fg = styles.getPropertyValue('--fg').trim();
    const accent = styles.getPropertyValue('--accent').trim();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320" role="img" aria-label="${label}"><rect width="400" height="320" fill="${bg}"/><g fill="none" stroke="${accent}" stroke-opacity=".9" stroke-linejoin="round">${drawing}</g><text x="200" y="294" text-anchor="middle" fill="${fg}" font-family="General,sans-serif" font-size="18" font-weight="700">${label}</text></svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  function animateEquipDetail(callback) {
    const panel = document.querySelector('.equip-detail');
    if (!panel) { callback(); return; }
    panel.classList.add('is-changing');
    setTimeout(() => {
      callback();
      panel.classList.remove('is-changing');
    }, 180);
  }

  function playLangSwitchAnimation(switcher) {
    switcher.classList.remove('is-switching');
    void switcher.offsetWidth;
    switcher.classList.add('is-switching');
    window.setTimeout(() => switcher.classList.remove('is-switching'), 700);
  }

  function applyLang(lang) {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (dict[lang] && dict[lang][key] !== undefined) el.textContent = dict[lang][key];
    });
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const key = el.getAttribute('data-i18n-html');
      if (dict[lang] && dict[lang][key] !== undefined) el.innerHTML = dict[lang][key];
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (dict[lang] && dict[lang][key] !== undefined) el.setAttribute('placeholder', dict[lang][key]);
    });
    document.querySelectorAll('.lang-switch [data-lang-label]').forEach(el => el.textContent = lang.toUpperCase());
    localStorage.setItem('eep-lang', lang);
    document.documentElement.setAttribute('lang', lang);
  }

  const savedLang = localStorage.getItem('eep-lang') || 'fr';
  applyLang(savedLang);

  document.querySelectorAll('.lang-switch').forEach(switcher => {
    const trigger = switcher.querySelector('button[data-lang-trigger]');
    trigger?.addEventListener('click', (e) => {
      e.stopPropagation();
      switcher.classList.toggle('open');
    });
    switcher.querySelectorAll('[data-lang-choice]').forEach(opt => {
      opt.addEventListener('click', () => {
        const next = opt.getAttribute('data-lang-choice');
        if (next !== localStorage.getItem('eep-lang')) playLangSwitchAnimation(switcher);
        applyLang(next);
        switcher.classList.remove('open');
      });
    });
  });
  document.addEventListener('click', () => {
    document.querySelectorAll('.lang-switch.open').forEach(s => s.classList.remove('open'));
  });


const equipmentLightbox = document.querySelector('.equipment-lightbox');
  const equipmentLightboxClose = document.querySelector('.equipment-lightbox-close');
  const equipmentLightboxVisual = document.querySelector('.equipment-lightbox-visual .ph-icon');
  const equipmentLightboxTitle = document.querySelector('.equipment-lightbox-title');
  const equipmentLightboxDesc = document.querySelector('.equipment-lightbox-desc');

  function openEquipmentLightbox(id) {
    const meta = equipMeta[id];
    if (!meta) return;

    const currentLang = localStorage.getItem('eep-lang') || 'fr';
    const selectedItem = document.querySelector(`[data-equip="${id}"]`);
    const label = selectedItem?.querySelector('b')?.textContent?.trim() ?? id;

    equipmentLightboxVisual.innerHTML = createEquipmentImage(meta.symbol, label);

    equipmentLightboxTitle.textContent = label;

    if (dict[currentLang]?.[meta.descKey]) {
      equipmentLightboxDesc.textContent = dict[currentLang][meta.descKey];
    }

    equipmentLightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';

    activeEquip = id;

    document.querySelectorAll('.equip-item').forEach(item => {
      item.classList.toggle('is-active', item.getAttribute('data-equip') === id);
    });
  }

  function closeEquipmentLightbox() {
    equipmentLightbox.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.equip-item').forEach(item => {
    const activate = () => {
      const id = item.getAttribute('data-equip');
      if (!id || id === activeEquip) return;
      openEquipmentLightbox(id);
    };
    item.addEventListener('click', activate);
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
    });
  });

  if (equipmentLightboxClose) {
    equipmentLightboxClose.addEventListener('click', closeEquipmentLightbox);
  }

  if (equipmentLightbox) {
    equipmentLightbox.addEventListener('click', (e) => {
      if (e.target === equipmentLightbox) {
        closeEquipmentLightbox();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (equipmentLightbox && equipmentLightbox.classList.contains('is-open')) {
      if (e.key === 'Escape') {
        closeEquipmentLightbox();
      }
    }
  });

  const filterBtns = document.querySelectorAll('.gallery-filters button');
  const galleryItems = document.querySelectorAll('.carousel-slide');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const filter = btn.getAttribute('data-filter');
      galleryItems.forEach(item => {
        const match = filter === 'all' || item.getAttribute('data-category') === filter;
        item.style.display = match ? '' : 'none';
      });
    });
  });

  const lightbox = document.querySelector('.lightbox');
  if (lightbox) {
    const stage = lightbox.querySelector('.lightbox-stage .photo-placeholder');
    const caption = lightbox.querySelector('.lightbox-caption');
    const items = Array.from(document.querySelectorAll('.carousel-slide'));
    let current = 0;

    function openLightbox(index) {
      current = index;
      renderLightbox();
      lightbox.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    }
    function renderLightbox() {
      const item = items[current];
      if (!item || !stage) return;
      const title = item.getAttribute('data-title') || '';
      const tag = item.getAttribute('data-category') || '';
      stage.querySelector('.ph-label').textContent = title;
      caption.textContent = `${title} — ${tag}`;
    }
    function closeLightbox() {
      lightbox.classList.remove('is-open');
      document.body.style.overflow = '';
    }
    items.forEach((item, i) => item.addEventListener('click', () => openLightbox(i)));
    lightbox.querySelector('.lightbox-close')?.addEventListener('click', closeLightbox);
    lightbox.querySelector('.lightbox-prev')?.addEventListener('click', () => { current = (current - 1 + items.length) % items.length; renderLightbox(); });
    lightbox.querySelector('.lightbox-next')?.addEventListener('click', () => { current = (current + 1) % items.length; renderLightbox(); });
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') { current = (current + 1) % items.length; renderLightbox(); }
      if (e.key === 'ArrowLeft') { current = (current - 1 + items.length) % items.length; renderLightbox(); }
    });
    let touchX = null;
    lightbox.addEventListener('touchstart', e => touchX = e.touches[0].clientX);
    lightbox.addEventListener('touchend', e => {
      if (touchX === null) return;
      const delta = e.changedTouches[0].clientX - touchX;
      if (delta > 50) { current = (current - 1 + items.length) % items.length; renderLightbox(); }
      if (delta < -50) { current = (current + 1) % items.length; renderLightbox(); }
      touchX = null;
    });
  }

  async function submitNetlifyForm(form) {
    const body = new URLSearchParams();
    new FormData(form).forEach((value, key) => body.append(key, value));
    const response = await fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body: body.toString(),
    });
    if (!response.ok) throw new Error('netlify_form_failed');
  }

  const contactForm = document.querySelector('form[name="contact"]');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const status = contactForm.querySelector('[data-form-status]');
      const submit = contactForm.querySelector('button[type="submit"]');
      const lang = localStorage.getItem('eep-lang') || 'fr';
      if (status) {
        status.textContent = dict[lang].contact_sending;
        status.classList.add('is-visible');
      }
      if (submit) submit.disabled = true;
      try {
        await submitNetlifyForm(contactForm);
        if (status) status.textContent = dict[lang].contact_success;
        contactForm.reset();
      } catch (error) {
        console.error('Contact submission failed', error);
        if (status) status.textContent = dict[lang].contact_error;
      } finally {
        if (submit) submit.disabled = false;
      }
    });
  }

  const guestbookForm = document.querySelector('#guestbook-form');
  if (guestbookForm) {
    guestbookForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = guestbookForm.querySelector('[name="name"]').value.trim();
      const emailField = guestbookForm.querySelector('[name="email"]');
      const email = emailField ? emailField.value.trim() : '';
      const serviceType = guestbookForm.querySelector('[name="serviceType"]').value.trim();
      const message = guestbookForm.querySelector('[name="message"]').value.trim();
      const website = guestbookForm.querySelector('[name="website"]')?.value.trim() || '';
      const status = guestbookForm.querySelector('.form-status');
      const submit = guestbookForm.querySelector('button[type="submit"]');
      const lang = localStorage.getItem('eep-lang') || 'fr';

      if (!name || !message || !serviceType || !email || !emailField.checkValidity()) {
        if (status) {
          status.textContent = dict[lang].gb_validation;
          status.classList.add('is-visible');
        }
        return;
      }
      if (status) {
        status.textContent = dict[lang].gb_sending;
        status.classList.add('is-visible');
      }
      if (submit) submit.disabled = true;

      try {
        await submitNetlifyForm(guestbookForm);
        if (status) status.textContent = dict[lang].gb_success;
        guestbookForm.reset();
      } catch (error) {
        console.error('Guestbook submission failed', error);
        if (status) status.textContent = dict[lang].gb_error;
      } finally {
        if (submit) submit.disabled = false;
      }
    });
  }

  // Register Service Worker for background image caching
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('Service Worker registered:', registration.scope);
        })
        .catch((error) => {
          console.warn('Service Worker registration failed:', error);
        });
    });
  }

  // Analytics (Matomo) with IP anonymization
  // Replace MATOMO_URL and SITE_ID with your actual Matomo instance details
  (function() {
    const matomoUrl = 'https://your-matomo-instance.com/'; // Replace with your Matomo URL
    const siteId = '1'; // Replace with your Site ID
    if (!matomoUrl || matomoUrl.includes('your-matomo-instance')) return; // Skip if not configured

    window._paq = window._paq || [];
    window._paq.push(['setDocumentTitle', document.title]);
    window._paq.push(['setCookieDomain', 'emotionsenpixels.netlify.app']);
    window._paq.push(['setDomains', ['emotionsenpixels.netlify.app']]);
    window._paq.push(['trackPageView']);
    window._paq.push(['enableLinkTracking']);
    window._paq.push(['setDoNotTrack', true]); // Respect DNT header
    window._paq.push(['anonymizeIp', true]); // Anonymize IP (GDPR compliant)

    const d = document, g = d.createElement('script'), s = d.getElementsByTagName('script')[0];
    g.async = true; g.src = matomoUrl + 'matomo.js';
    s.parentNode.insertBefore(g, s);
  })();

  // Cookie consent banner
  function initCookieBanner() {
    const banner = document.getElementById('cookie-banner');
    if (!banner) return;
    const consent = localStorage.getItem('eep-cookies');
    if (consent === 'accepted' || consent === 'rejected') {
      banner.classList.add('is-hidden');
      return;
    }
    banner.classList.remove('is-hidden');
    const acceptBtn = banner.querySelector('[data-cookie-accept]');
    const rejectBtn = banner.querySelector('[data-cookie-reject]');
    const closeBtn = banner.querySelector('[data-cookie-close]');
    const setConsent = (value) => {
      localStorage.setItem('eep-cookies', value);
      banner.classList.add('is-hidden');
    };
    if (acceptBtn) acceptBtn.addEventListener('click', () => setConsent('accepted'));
    if (rejectBtn) rejectBtn.addEventListener('click', () => setConsent('rejected'));
    if (closeBtn) closeBtn.addEventListener('click', () => setConsent('rejected'));
  }
  initCookieBanner();
});
