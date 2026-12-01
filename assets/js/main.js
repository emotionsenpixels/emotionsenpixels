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
      nav_aria_label: 'Navigation principale',
      nav_open_label: 'Ouvrir le menu', nav_close_label: 'Fermer le menu',
      lang_switch_label: 'Choisir la langue',
      theme_activate_light: 'Activer le thème clair',
      theme_activate_dark: 'Activer le thème sombre',
      cta_contact: 'Prendre contact', cta_gallery: 'Découvrir la galerie',
      home_gallery_cta: 'Parcourir les images', home_contact_eyebrow: 'Un projet photo ?',
      home_contact_title: 'Parlons-en.',
      home_contact_text: 'Un match, un portrait ou une autre idée ?',
      home_contact_cta: 'Me contacter',
       footer_nav: 'Navigation', footer_legal: 'Informations',
       footer_contact: 'Contact', footer_rights: 'Tous droits réservés.',
      footer_tagline: 'Photographie sportive et portrait en Wallonie, par Maxime Toussaint.',
      legal_mentions: 'Mentions légales', legal_privacy: 'Confidentialité', legal_terms: 'Conditions générales', legal_refund: 'Remboursement', legal_cookies: 'Cookies',
      hero_eyebrow: 'Photographie sportive et portrait, en Wallonie',
      hero_title: 'Du terrain aux portraits,<br>je garde l’œil ouvert.',
      hero_lead: "Basé en province de Liège, je photographie le sport et le portrait depuis deux ans et demi. Je me suis formé en autodidacte, appareil en main.",
      stat_years_val: '2,5 ans', stat_years_label: 'à photographier',
      stat_photos_val: '80+', stat_photos_label: 'photos retenues',
      stat_clubs_val: '2', stat_clubs_label: 'clubs visités',
      about_title: 'J’apprends encore à chaque sortie.',
      about_text: "Je m'appelle Maxime, j'ai 15 ans et je photographie depuis deux ans et demi. Autodidacte, j'ai eu l'occasion de couvrir des matchs de L'Étoile de Faimes et du RFCL Rugby Liège, puis de réaliser des portraits. La musique d'Einaudi et d'Orelsan m'accompagne aussi dans mon travail.",
      about_cta: 'En savoir plus sur mon parcours',
      home_photo_label: 'Portrait en studio, 2026',
      portfolio_eyebrow: 'Dans l’album', portfolio_title: 'Photos récentes',
      preview_photo1: "L'Étoile de Faimes, journée 12",
      preview_photo2: 'RFCL Rugby Liège, mêlée',
      preview_photo3: 'Portrait, série « Mélodie »',
      gallery_eyebrow: 'Portfolio complet', gallery_title: 'La galerie',
      gallery_intro: "Une sélection de photos sportives, de portraits et d'événements. Ouvrez une image pour la voir en grand.",
      filter_all: 'Tout', filter_sport: 'Sport', filter_portrait: 'Portrait', filter_event: 'Événement',
      ap_eyebrow: "Portrait de l'artiste", ap_title: 'Maxime Toussaint, 15 ans, autodidacte.',
      ap_p1: "J'ai découvert la photographie il y a deux ans et demi, presque par curiosité. J'ai commencé avec un Nikon D90. « Emotions en pixels » est le nom que j'ai choisi pour signer mes images, pas une marque. La musique reste une autre source d'inspiration : j'écoute notamment Einaudi, Orelsan, Lushe et Wallace Cleaver.",
      ap_p2: "J'ai commencé la photo sportive à la fin de ma première année, avec L'Étoile de Faimes. J'ai ensuite photographié quelques rencontres du RFCL Rugby Liège, de façon ponctuelle et sans contrat. En portrait, je préfère laisser aux personnes le temps de trouver leur place devant l'objectif.",
      ap_photo_label: 'Maxime en séance, bord de terrain',
      ap_timeline_eyebrow: 'Parcours', ap_timeline_title: 'De mes débuts à mes premières prestations',
      tl_1_year: 'Début', tl_1_title: 'Un Nikon D90',
      tl_1_text: "Je découvre la photo en autodidacte et choisis « Emotions en pixels » pour signer mes images.",
      tl_2_year: 'Année 1', tl_2_title: 'La photo sportive',
      tl_2_text: "À L'Étoile de Faimes, un contrat d'environ deux mois me fait découvrir la photo au bord du terrain et le suivi de l'action. Il n'est pas renouvelé.",
      tl_3_year: 'Année 2', tl_3_title: 'Portraits et rugby',
      tl_3_text: "Je développe mon style en portrait et photographie ponctuellement le RFCL Rugby Liège, sans contrat.",
      tl_4_year: "Aujourd'hui", tl_4_title: 'Premières prestations',
      tl_4_text: "Je développe mon portfolio, lance ce site et réalise mes premières prestations pour des particuliers.",
      ap_gear_eyebrow: 'Matériel', ap_gear_title: 'Mon équipement',
      ap_gear_text: 'Un équipement polyvalent pour le sport et le portrait.',
      gear_picker_label: 'Choisir un équipement',
      gear_body: 'Boîtier', gear_lens1: 'Objectif standard', gear_lens2: 'Téléobjectif',
      gear_stab: 'Stabilisation', gear_stab_val: 'Trépied & monopode',
      gear_filters: 'Filtres', gear_filters_val: 'ND & polarisant',
      gear_edit: 'Retouche', gear_edit_val: 'Développement RAW',
      gear_body_desc: 'Mon boîtier principal pour photographier le sport et réaliser des portraits.',
      gear_lens1_desc: 'Un objectif léger pour les portraits et les plans d’ambiance.',
      gear_lens2_desc: 'Pour photographier l’action et les détails à distance.',
      gear_stab_desc: 'Trépied pour les portraits posés, monopode pour suivre le jeu.',
      gear_filters_desc: 'Filtres ND et polarisant pour maîtriser la lumière et limiter les reflets.',
      gear_edit_desc: 'Je développe mes fichiers RAW et ajuste la lumière et les couleurs.',
      ap_clubs_eyebrow: 'Clubs photographiés',
      ap_clubs_title: 'Des images de clubs, sans partenariat en cours',
      ap_clubs_text: "Il ne s'agit pas d'un partenariat en cours : j'ai eu un contrat de courte durée avec L'Étoile de Faimes (environ deux mois, non reconduit), et j'ai photographié le RFCL Rugby Liège de façon ponctuelle et sans contrat. Je ne collabore plus avec ces clubs actuellement.",
      club_1: "L'Étoile de Faimes, football (contrat de deux mois, non reconduit)",
      club_2: 'RFCL Rugby Liège (matchs photographiés, hors contrat)',
      ap_tools_eyebrow: 'Outils photo',
      ap_tools_title: 'Des outils pour prendre soin de vos images',
      ap_tools_intro: 'J’ai créé quelques outils pratiques pour lire les métadonnées, signer une série de photos ou faire un premier tri après une séance. Ils fonctionnent dans votre navigateur : vos images ne sont pas envoyées sur un serveur.',
      ap_tool_meta_eyebrow: '01 · Informations',
      ap_tool_meta_title: 'Métadonnées & copyright',
      ap_tool_meta_text: 'Consultez les données EXIF, IPTC, XMP et GPS d’une photo, préparez les informations de copyright et exportez un JPEG sans recompression.',
      ap_tool_meta_link: 'Lire les métadonnées',
      ap_tool_watermark_eyebrow: '02 · Signature',
      ap_tool_watermark_title: 'Filigrane en lot',
      ap_tool_watermark_text: 'Ajoutez un texte ou un logo à plusieurs images, ajustez son apparence avec l’aperçu en direct et téléchargez les résultats en ZIP.',
      ap_tool_watermark_link: 'Créer un filigrane',
      ap_tool_culling_eyebrow: '03 · Sélection',
      ap_tool_culling_title: 'Tri rapide des photos',
      ap_tool_culling_text: 'Parcourez une séance, marquez les images à garder ou à écarter, puis exportez une liste ou un script de déplacement à vérifier avant utilisation.',
      ap_tool_culling_link: 'Trier une séance',
      ap_tools_privacy: 'Les photos restent sur votre appareil. Certains réglages saisis sont mémorisés dans le stockage local de votre navigateur. Consultez la politique de confidentialité pour en savoir plus.',
      gb_eyebrow: 'Témoignages', gb_title: "Livre d'or",
      gb_intro: "Un mot après une séance ou un reportage ? Vous pouvez le laisser ici. Chaque message est relu avant publication.",
       gb_form_title: 'Laisser un témoignage',
      gb_email: 'Email (non publié, requis pour valider votre témoignage)',
       gb_service: 'Type de prestation',
       gb_service_ph: 'Ex. séance portrait, reportage sportif...',
      gb_message_ph: 'Racontez votre expérience...',
      gb_submit: 'Envoyer mon témoignage',
      gb_note: "Les messages sont modérés et validés manuellement par Maxime avant publication. Une adresse email valide est nécessaire pour que votre témoignage soit publié.",
      gb_empty: "Aucun témoignage pour l'instant. Vous pouvez être le premier à en laisser un.",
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
      privacy_data_tools: 'Outils photo : les images sélectionnées sont traitées dans votre navigateur et ne sont pas envoyées au serveur par ces outils.',
      privacy_data_storage: 'Préférences et réglages : la langue, le thème, le choix affiché par la bannière, ainsi que certains réglages des outils photo sont conservés dans le stockage local du navigateur (localStorage). Les réglages des outils peuvent inclure des chemins source/destination et des informations de copyright. Ils restent sur votre appareil jusqu’à leur suppression depuis le navigateur.',
      privacy_cookies: 'Cookies',
      privacy_cookies_desc: 'Les préférences du site sont enregistrées dans le stockage local du navigateur, et non dans des cookies. Aucun outil d’analyse d’audience (tel que Matomo ou Google Analytics) n’est installé. Consultez la <a href="politique-cookies.html" class="link-inline">politique de cookies</a> pour plus de détails.',
      privacy_retention: 'Durée de conservation',
      privacy_retention_desc: 'Les coordonnées affichées sur la page Contact permettent un échange direct par email, WhatsApp ou Instagram. Les données des formulaires sont traitées par Netlify Forms et accessibles à l\'administrateur du site ; aucun témoignage n\'est publié automatiquement. Les réglages enregistrés localement restent sur votre appareil jusqu’à leur suppression depuis le navigateur.',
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
      legal_tools_title: 'Outils photo',
      legal_tools_desc: 'Les outils photo sont accessibles depuis les liens de la page À propos et ne sont pas indexés par les moteurs de recherche. Ils ne constituent pas un espace protégé : toute personne disposant de leur adresse peut les utiliser.',
      legal_ip: 'Propriété intellectuelle',
      legal_ip_desc: 'L\'ensemble des photographies, textes, logos et éléments graphiques présents sur ce site sont la propriété exclusive de Maxime Toussaint / Emotions en pixels, sauf mention contraire. Toute reproduction, représentation, modification ou exploitation, totale ou partielle, sans autorisation écrite préalable est strictement interdite.',
      legal_ip_watermark: 'Les images de ce site sont protégées par un filigrane intégré et par la désactivation du clic-droit sur la galerie.',
      legal_image_rights: 'Droit à l\'image',
      legal_image_rights_desc: 'Les visages reconnaissables sont floutés ou masqués en l\'absence d\'une autorisation de droit à l\'image explicite et signée par la ou les personnes concernées.',
      legal_disputes: 'Litiges',
      legal_disputes_desc: 'Le présent site est soumis au droit belge. Tout litige relatif à son utilisation relève de la compétence des tribunaux belges.',
      legal_terms_eyebrow: 'Conditions générales d\'utilisation',
      legal_terms_title: 'Conditions générales d\'utilisation',
      legal_terms_tools_title: 'Outils photo',
      legal_terms_tools_desc: 'Les outils photo sont fournis à titre pratique et fonctionnent dans votre navigateur. L’utilisateur reste responsable de ses images, de ses droits d’utilisation et de la vérification des fichiers ou scripts exportés avant de les utiliser. La disponibilité des outils et la compatibilité des fichiers ne sont pas garanties.',
      legal_refund_eyebrow: 'Remboursements',
      legal_refund_title: 'Politique de remboursement',
      legal_cookies_eyebrow: 'Cookies',
      legal_cookies_title: 'Politique de cookies',
      cookie_title: 'Cookies',
      cookie_desc: 'Ce site ne dépose pas de cookies de suivi, de mesure d’audience ou de publicité. La langue, le thème et le choix de cette bannière sont enregistrés dans le stockage local de votre navigateur.',
      cookie_accept: 'Continuer',
      cookie_reject: 'Fermer',
      cookie_settings: 'Politique de cookies',
    },
    en: {
      nav_home: 'Home', nav_gallery: 'Gallery', nav_about: 'About',
      nav_blog: 'Blog', nav_guestbook: 'Guestbook', nav_contact: 'Contact',
      nav_aria_label: 'Main navigation',
      nav_open_label: 'Open menu', nav_close_label: 'Close menu',
      lang_switch_label: 'Choose language',
      theme_activate_light: 'Switch to light theme',
      theme_activate_dark: 'Switch to dark theme',
      cta_contact: 'Get in touch', cta_gallery: 'Explore the gallery',
      home_gallery_cta: 'Browse the photographs', home_contact_eyebrow: 'A photography project?',
      home_contact_title: 'Let’s talk.',
      home_contact_text: 'A match, a portrait, or another idea? Send me a message. I’ll reply within 48 hours.',
      home_contact_cta: 'Get in touch',
       footer_nav: 'Navigation', footer_legal: 'Information',
       footer_contact: 'Contact', footer_rights: 'All rights reserved.',
      footer_tagline: 'Sports and portrait photography in Wallonia by Maxime Toussaint.',
      legal_mentions: 'Legal notice', legal_privacy: 'Privacy', legal_terms: 'Terms of service', legal_refund: 'Refunds', legal_cookies: 'Cookies',
      hero_eyebrow: 'Sports and portrait photography in Wallonia',
      hero_title: 'From the sidelines to portraits,<br>I keep my eyes open.',
      hero_lead: 'Based in the province of Liège, I have been photographing sport and portraits for two and a half years. I am self-taught and learned by doing.',
      stat_years_val: '2.5 years', stat_years_label: 'behind the camera',
      stat_photos_val: '80+', stat_photos_label: 'selected photos',
      stat_clubs_val: '2', stat_clubs_label: 'clubs photographed',
      about_title: 'I learn something on every shoot.',
      about_text: "I’m Maxime. I’m 15 and have been taking photographs for two and a half years. Self-taught, I have covered matches for L'Étoile de Faimes and RFCL Rugby Liège, as well as portrait sessions. The music of Einaudi and Orelsan is another part of my day-to-day inspiration.",
      about_cta: 'More about my journey',
      home_photo_label: 'Studio portrait, 2026',
      portfolio_eyebrow: 'From the archive', portfolio_title: 'Recent photographs',
      preview_photo1: "L'Étoile de Faimes, matchday 12",
      preview_photo2: 'RFCL Rugby Liège, scrum',
      preview_photo3: 'Portrait, “Melody” series',
      gallery_eyebrow: 'Full portfolio', gallery_title: 'Gallery',
      gallery_intro: 'A selection of sports photographs, portraits and events. Open an image to see it full size.',
      filter_all: 'All', filter_sport: 'Sport', filter_portrait: 'Portrait', filter_event: 'Event',
      ap_eyebrow: "Portrait of the artist", ap_title: 'Maxime Toussaint, 15, self-taught.',
      ap_p1: 'I discovered photography two and a half years ago, almost by chance, and started out with a Nikon D90. “Emotions en pixels” is the name I chose for my photographs, not a brand. Music is another source of inspiration; I often listen to Einaudi, Orelsan, Lushe and Wallace Cleaver.',
      ap_p2: "I started sports photography towards the end of my first year, with L'Étoile de Faimes. I later photographed a few RFCL Rugby Liège matches on an occasional, informal basis. For portraits, I give people time to settle in front of the camera.",
      ap_photo_label: 'Maxime on assignment, pitch side',
      ap_timeline_eyebrow: 'Journey', ap_timeline_title: 'From first shots to first commissions',
      tl_1_year: 'Start', tl_1_title: 'A Nikon D90',
      tl_1_text: 'I taught myself photography and chose “Emotions en pixels” as the name for my work.',
      tl_2_year: 'Year 1', tl_2_title: 'Sports photography',
      tl_2_text: "A roughly two-month contract with L'Étoile de Faimes introduced me to pitch-side photography and following the action. It was not renewed.",
      tl_3_year: 'Year 2', tl_3_title: 'Portraits and rugby',
      tl_3_text: 'I developed my portrait style and occasionally photographed RFCL Rugby Liège, without a contract.',
      tl_4_year: 'Today', tl_4_title: 'First commissions',
      tl_4_text: 'I am building my portfolio, have launched this website and am taking my first commissions from private clients.',
      ap_gear_eyebrow: 'Gear', ap_gear_title: 'My equipment',
      ap_gear_text: 'A versatile kit for sports and portrait photography.',
      gear_picker_label: 'Choose a piece of equipment',
      gear_body: 'Camera body', gear_lens1: 'Standard lens', gear_lens2: 'Telephoto lens',
      gear_stab: 'Stabilisation', gear_stab_val: 'Tripod & monopod',
      gear_filters: 'Filters', gear_filters_val: 'ND & polarising',
      gear_edit: 'Editing', gear_edit_val: 'RAW development',
      gear_body_desc: 'My main camera for sports photography and portraits.',
      gear_lens1_desc: 'A lightweight lens for portraits and reportage.',
      gear_lens2_desc: 'For capturing action and details from a distance.',
      gear_stab_desc: 'A tripod for posed portraits and a monopod for following the game.',
      gear_filters_desc: 'ND and polarising filters to manage light and reduce reflections.',
      gear_edit_desc: 'I develop RAW files and adjust light and colour.',
      ap_clubs_eyebrow: 'Clubs photographed',
      ap_clubs_title: 'Club photography, with no current partnership',
      ap_clubs_text: "This is not an ongoing partnership: I had a short-term contract with L'Étoile de Faimes (about two months, not renewed), and I photographed RFCL Rugby Liège occasionally, without a contract. I am not currently collaborating with either club.",
      club_1: "L'Étoile de Faimes, football (two-month contract, not renewed)",
      club_2: 'RFCL Rugby Liège (matches photographed, no contract)',
      ap_tools_eyebrow: 'Photo tools',
      ap_tools_title: 'A few tools to help with your photographs',
      ap_tools_intro: 'I built a few practical tools to read metadata, sign a batch of photographs or make a first selection after a shoot. They run in your browser: your images are not uploaded to a server.',
      ap_tool_meta_eyebrow: '01 · Information',
      ap_tool_meta_title: 'Metadata & copyright',
      ap_tool_meta_text: 'View a photograph’s EXIF, IPTC, XMP and GPS data, prepare copyright information and export a JPEG without recompression.',
      ap_tool_meta_link: 'Read metadata',
      ap_tool_watermark_eyebrow: '02 · Signature',
      ap_tool_watermark_title: 'Batch watermark',
      ap_tool_watermark_text: 'Add text or a logo to multiple images, adjust its appearance with a live preview and download the results as a ZIP.',
      ap_tool_watermark_link: 'Create a watermark',
      ap_tool_culling_eyebrow: '03 · Selection',
      ap_tool_culling_title: 'Quick photo culling',
      ap_tool_culling_text: 'Browse a shoot, mark images to keep or reject, then export a list or a file-moving script to review before use.',
      ap_tool_culling_link: 'Cull a shoot',
      ap_tools_privacy: 'Your photos stay on your device. Some settings are stored in your browser’s local storage. See the privacy policy for details.',
      gb_eyebrow: 'Testimonials', gb_title: 'Guestbook',
      gb_intro: 'A note after a session or match? You can leave it here. Every message is reviewed before publication.',
       gb_form_title: 'Leave a testimonial',
      gb_email: 'Email (not published, required to validate your testimonial)',
       gb_service: 'Type of service',
       gb_service_ph: 'E.g. portrait session, sports report...',
      gb_message_ph: 'Tell us about your experience...',
      gb_submit: 'Send my testimonial',
      gb_note: 'Messages are moderated and manually validated by Maxime before publication. A valid email address is required for your testimonial to be published.',
      gb_empty: 'No testimonials yet. You can be the first to leave one.',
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
      privacy_data_tools: 'Photo tools: selected images are processed in your browser and are not sent to the server by these tools.',
      privacy_data_storage: 'Preferences and settings: language, theme, the choice recorded by the banner, and some photo-tool settings are saved in your browser’s local storage (localStorage). Tool settings may include source/destination paths and copyright information. They remain on your device until you delete them through your browser.',
      privacy_cookies: 'Cookies',
      privacy_cookies_desc: 'Site preferences are stored in your browser’s local storage, not in cookies. No audience analytics tool (such as Matomo or Google Analytics) is installed. See the <a href="politique-cookies.html" class="link-inline">cookie policy</a> for details.',
      privacy_retention: 'Data retention',
      privacy_retention_desc: 'The contact details displayed on the Contact page allow direct exchange by email, WhatsApp or Instagram. Form data is processed by Netlify Forms and accessible to the site administrator; no testimonial is published automatically. Settings saved locally remain on your device until you delete them through your browser.',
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
      legal_tools_title: 'Photo tools',
      legal_tools_desc: 'The photo tools are available through links on the About page and are not indexed by search engines. They are not a protected area: anyone with their URL can use them.',
      legal_ip: 'Intellectual property',
      legal_ip_desc: 'All photographs, texts, logos and graphic elements on this website are the exclusive property of Maxime Toussaint / Emotions en pixels, unless stated otherwise. Any reproduction, representation, modification or exploitation, in whole or in part, without prior written authorization is strictly prohibited.',
      legal_ip_watermark: 'The images on this website are protected by an embedded watermark and by right-click disabling on the gallery.',
      legal_image_rights: 'Image rights',
      legal_image_rights_desc: 'Recognizable faces are blurred or masked in the absence of explicit and signed image rights authorization from the person(s) concerned.',
      legal_disputes: 'Disputes',
      legal_disputes_desc: 'This website is subject to Belgian law. Any dispute relating to its use falls under the jurisdiction of the Belgian courts.',
      legal_terms_eyebrow: 'Terms of service',
      legal_terms_title: 'Terms of service',
      legal_terms_tools_title: 'Photo tools',
      legal_terms_tools_desc: 'The photo tools are provided for convenience and run in your browser. Users remain responsible for their images, usage rights, and for checking exported files or scripts before using them. Tool availability and file compatibility are not guaranteed.',
      legal_refund_eyebrow: 'Refunds',
      legal_refund_title: 'Refund policy',
      legal_cookies_eyebrow: 'Cookies',
      legal_cookies_title: 'Cookie policy',
      cookie_title: 'Cookies',
      cookie_desc: 'This site does not set tracking, audience-measurement or advertising cookies. Your language, theme and choice on this banner are saved in your browser’s local storage.',
      cookie_accept: 'Continue',
      cookie_reject: 'Close',
      cookie_settings: 'Cookie policy',
    },
    nl: {
      nav_home: 'Home', nav_gallery: 'Galerij', nav_about: 'Over mij',
      nav_blog: 'Blog', nav_guestbook: 'Gastenboek', nav_contact: 'Contact',
      nav_aria_label: 'Hoofdnavigatie',
      nav_open_label: 'Menu openen', nav_close_label: 'Menu sluiten',
      lang_switch_label: 'Taal kiezen',
      theme_activate_light: 'Licht thema inschakelen',
      theme_activate_dark: 'Donker thema inschakelen',
      cta_contact: 'Neem contact op', cta_gallery: 'Ontdek de galerij',
      home_gallery_cta: 'Bekijk de foto’s', home_contact_eyebrow: 'Een fotografieproject?',
      home_contact_title: 'Laten we praten.',
      home_contact_text: 'Een wedstrijd, portret of ander idee? Stuur me een bericht. Ik antwoord binnen 48 uur.',
      home_contact_cta: 'Neem contact op',
       footer_nav: 'Navigatie', footer_legal: 'Informatie',
       footer_contact: 'Contact', footer_rights: 'Alle rechten voorbehouden.',
      footer_tagline: 'Sport- en portretfotografie in Wallonië door Maxime Toussaint.',
      legal_mentions: 'Wettelijke vermeldingen', legal_privacy: 'Privacy', legal_terms: 'Algemene voorwaarden', legal_refund: 'Restitutie', legal_cookies: 'Cookies',
      hero_eyebrow: 'Sport- en portretfotografie in Wallonië',
      hero_title: 'Langs het veld en bij portretten,<br>houd ik mijn ogen open.',
      hero_lead: 'Ik woon in de provincie Luik en fotografeer al twee en een half jaar sport en portretten. Ik ben autodidact en heb het vak vooral in de praktijk geleerd.',
      stat_years_val: '2,5 jaar', stat_years_label: 'achter de camera',
      stat_photos_val: '80+', stat_photos_label: 'geselecteerde foto’s',
      stat_clubs_val: '2', stat_clubs_label: 'gefotografeerde clubs',
      about_title: 'Bij elke shoot leer ik iets nieuws.',
      about_text: "Ik ben Maxime, 15 jaar, en fotografeer nu twee en een half jaar. Als autodidact heb ik wedstrijden van L'Étoile de Faimes en RFCL Rugby Liège gefotografeerd, en ook portretten gemaakt. De muziek van Einaudi en Orelsan is een andere bron van inspiratie.",
      about_cta: 'Meer over mijn traject',
      home_photo_label: 'Studioportret, 2026',
      portfolio_eyebrow: 'Uit het archief', portfolio_title: 'Recente foto’s',
      preview_photo1: "L'Étoile de Faimes, speeldag 12",
      preview_photo2: 'RFCL Rugby Liège, scrum',
      preview_photo3: 'Portret, reeks “Melodie”',
      gallery_eyebrow: 'Volledig portfolio', gallery_title: 'De galerij',
      gallery_intro: 'Een selectie sportfoto’s, portretten en evenementen. Open een foto om deze op ware grootte te bekijken.',
      filter_all: 'Alles', filter_sport: 'Sport', filter_portrait: 'Portret', filter_event: 'Evenement',
      ap_eyebrow: 'Portret van de kunstenaar', ap_title: 'Maxime Toussaint, 15 jaar, autodidact.',
      ap_p1: 'Ik ontdekte fotografie twee en een half jaar geleden, bijna per toeval, en begon met een Nikon D90. “Emotions en pixels” is de naam die ik voor mijn foto’s koos, geen merk. Ook muziek inspireert me; ik luister vaak naar Einaudi, Orelsan, Lushe en Wallace Cleaver.',
      ap_p2: 'Ik begon met sportfotografie aan het einde van mijn eerste jaar bij L’Étoile de Faimes. Later fotografeerde ik af en toe wedstrijden van RFCL Rugby Liège, zonder contract. Bij portretten geef ik mensen de tijd om zich voor de camera op hun gemak te voelen.',
      ap_photo_label: 'Maxime aan het werk, langs het veld',
      ap_timeline_eyebrow: 'Traject', ap_timeline_title: 'Van eerste foto’s tot eerste opdrachten',
      tl_1_year: 'Start', tl_1_title: 'Een Nikon D90',
      tl_1_text: 'Ik leerde mezelf fotograferen en koos “Emotions en pixels” als naam voor mijn beelden.',
      tl_2_year: 'Jaar 1', tl_2_title: 'Sportfotografie',
      tl_2_text: 'Een contract van ongeveer twee maanden bij L’Étoile de Faimes liet me kennismaken met fotografie langs het veld. Het werd niet verlengd.',
      tl_3_year: 'Jaar 2', tl_3_title: 'Portretten en rugby',
      tl_3_text: 'Ik ontwikkelde mijn portretstijl en fotografeerde af en toe RFCL Rugby Liège, zonder contract.',
      tl_4_year: 'Vandaag', tl_4_title: 'Eerste opdrachten',
      tl_4_text: 'Ik bouw mijn portfolio uit, heb deze site gelanceerd en maak mijn eerste opdrachten voor particulieren.',
      ap_gear_eyebrow: 'Materiaal', ap_gear_title: 'Mijn uitrusting',
      ap_gear_text: 'Veelzijdige uitrusting voor sport- en portretfotografie.',
      gear_picker_label: 'Kies een uitrusting',
      gear_body: 'Camerabody', gear_lens1: 'Standaardlens', gear_lens2: 'Telelens',
      gear_stab: 'Stabilisatie', gear_stab_val: 'Statief & monopod',
      gear_filters: 'Filters', gear_filters_val: 'ND & polarisatie',
      gear_edit: 'Bewerking', gear_edit_val: 'RAW-ontwikkeling',
      gear_body_desc: 'Mijn belangrijkste camera voor sportfoto’s en portretten.',
      gear_lens1_desc: 'Een lichte lens voor portretten en sfeerbeelden.',
      gear_lens2_desc: 'Om actie en details vanop afstand vast te leggen.',
      gear_stab_desc: 'Een statief voor geposeerde portretten en een monopod om het spel te volgen.',
      gear_filters_desc: 'ND- en polarisatiefilters om het licht te regelen en reflecties te verminderen.',
      gear_edit_desc: 'Ik ontwikkel RAW-bestanden en pas licht en kleuren aan.',
      ap_clubs_eyebrow: 'Gefotografeerde clubs',
      ap_clubs_title: 'Clubfotografie, zonder lopend partnerschap',
      ap_clubs_text: 'Dit is geen lopend partnerschap: ik had een kortlopend contract met L\'Étoile de Faimes (ongeveer twee maanden, niet verlengd), en ik heb RFCL Rugby Liège af en toe gefotografeerd, zonder contract. Ik werk momenteel niet meer met deze clubs samen.',
      club_1: "L'Étoile de Faimes, voetbal (contract van twee maanden, niet verlengd)",
      club_2: 'RFCL Rugby Liège (gefotografeerde wedstrijden, geen contract)',
      ap_tools_eyebrow: 'Fototools',
      ap_tools_title: 'Handige tools voor je foto’s',
      ap_tools_intro: 'Ik heb praktische tools gemaakt om metadata te bekijken, een reeks foto’s te voorzien van een handtekening of na een shoot een eerste selectie te maken. Ze werken in je browser: je foto’s worden niet naar een server geüpload.',
      ap_tool_meta_eyebrow: '01 · Informatie',
      ap_tool_meta_title: 'Metadata & copyright',
      ap_tool_meta_text: 'Bekijk de EXIF-, IPTC-, XMP- en GPS-gegevens van een foto, bereid copyrightinformatie voor en exporteer een JPEG zonder hercompressie.',
      ap_tool_meta_link: 'Metadata bekijken',
      ap_tool_watermark_eyebrow: '02 · Handtekening',
      ap_tool_watermark_title: 'Watermerk in batches',
      ap_tool_watermark_text: 'Voeg tekst of een logo toe aan meerdere foto’s, pas het uiterlijk aan met live voorbeeld en download de resultaten als ZIP.',
      ap_tool_watermark_link: 'Watermerk maken',
      ap_tool_culling_eyebrow: '03 · Selectie',
      ap_tool_culling_title: 'Foto’s snel selecteren',
      ap_tool_culling_text: 'Blader door een fotosessie, markeer foto’s om te bewaren of af te wijzen en exporteer een lijst of verplaatsingsscript dat je vooraf controleert.',
      ap_tool_culling_link: 'Fotosessie selecteren',
      ap_tools_privacy: 'Je foto’s blijven op je apparaat. Sommige instellingen worden bewaard in de lokale opslag van je browser. Lees het privacybeleid voor meer informatie.',
      gb_eyebrow: 'Getuigenissen', gb_title: 'Gastenboek',
      gb_intro: 'Een reactie na een sessie of reportage? Je kunt die hier achterlaten. Elk bericht wordt vóór publicatie nagelezen.',
       gb_form_title: 'Een getuigenis achterlaten',
      gb_email: 'E-mail (wordt niet gepubliceerd, vereist om uw getuigenis te valideren)',
       gb_service: 'Type dienst',
       gb_service_ph: 'Bijv. portretsessie, sportreportage...',
      gb_message_ph: 'Vertel over uw ervaring...',
      gb_submit: 'Mijn getuigenis versturen',
      gb_note: 'Berichten worden gemodereerd en handmatig gevalideerd door Maxime vóór publicatie. Een geldig e-mailadres is vereist om uw getuigenis te publiceren.',
      gb_empty: 'Nog geen getuigenissen. Je kunt de eerste zijn!',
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
      privacy_data_tools: 'Fototools: geselecteerde afbeeldingen worden in je browser verwerkt en door deze tools niet naar de server verzonden.',
      privacy_data_storage: 'Voorkeuren en instellingen: taal, thema, de keuze van de banner en sommige instellingen van de fototools worden opgeslagen in de lokale opslag van je browser (localStorage). Toolinstellingen kunnen bron-/bestemmingspaden en copyrightgegevens bevatten. Ze blijven op je apparaat totdat je ze via je browser verwijdert.',
      privacy_cookies: 'Cookies',
      privacy_cookies_desc: 'Sitevoorkeuren worden opgeslagen in de lokale opslag van je browser, niet in cookies. Er is geen analysetool voor bezoekersstatistieken (zoals Matomo of Google Analytics) geïnstalleerd. Lees het <a href="politique-cookies.html" class="link-inline">cookiebeleid</a> voor meer informatie.',
      privacy_retention: 'Bewaartermijn',
      privacy_retention_desc: 'De contactgegevens op de pagina Contact stellen directe uitwisseling mogelijk via e-mail, WhatsApp of Instagram. Formuliergegevens worden verwerkt door Netlify Forms en zijn toegankelijk voor de sitebeheerder; geen getuigenis wordt automatisch gepubliceerd. Lokaal opgeslagen instellingen blijven op je apparaat totdat je ze via je browser verwijdert.',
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
      legal_tools_title: 'Fototools',
      legal_tools_desc: 'De fototools zijn toegankelijk via links op de pagina Over mij en worden niet door zoekmachines geïndexeerd. Ze zijn geen beveiligde omgeving: iedereen met de URL kan ze gebruiken.',
      legal_ip: 'Intellectuele eigendom',
      legal_ip_desc: 'Alle foto\'s, teksten, logo\'s en grafische elementen op deze website zijn exclusief eigendom van Maxime Toussaint / Emotions en pixels, tenzij anders vermeld. Elke reproductie, weergave, wijziging of exploitatie, geheel of gedeeltelijk, zonder voorafgaande schriftelijke toestemming is strikt verboden.',
      legal_ip_watermark: 'De afbeeldingen op deze website zijn beschermd met een ingebouwde watermerk en door het uitschakelen van rechtsklik in de galerij.',
      legal_image_rights: 'Portretrecht',
      legal_image_rights_desc: 'Herkenbare gezichten worden vervaagd of gemaskeerd in afwezigheid van een expliciete en ondertekende portretrechmachtiging van de betrokkene(n).',
      legal_disputes: 'Geschillen',
      legal_disputes_desc: 'Deze website is onderworpen aan het Belgisch recht. Elk geschil in verband met het gebruik ervan valt onder de bevoegdheid van de Belgische rechtbanken.',
      legal_terms_eyebrow: 'Algemene voorwaarden',
      legal_terms_title: 'Algemene voorwaarden',
      legal_terms_tools_title: 'Fototools',
      legal_terms_tools_desc: 'De fototools worden voor het gemak aangeboden en werken in je browser. De gebruiker blijft verantwoordelijk voor de afbeeldingen, gebruiksrechten en het controleren van geëxporteerde bestanden of scripts vóór gebruik. De beschikbaarheid van de tools en compatibiliteit van bestanden worden niet gegarandeerd.',
      legal_refund_eyebrow: 'Restitutie',
      legal_refund_title: 'Restitutiebeleid',
      legal_cookies_eyebrow: 'Cookies',
      legal_cookies_title: 'Cookiebeleid',
      cookie_title: 'Cookies',
      cookie_desc: 'Deze site plaatst geen tracking-, statistiek- of advertentiecookies. Je taal, thema en keuze voor deze banner worden opgeslagen in de lokale opslag van je browser.',
      cookie_accept: 'Doorgaan',
      cookie_reject: 'Sluiten',
      cookie_settings: 'Cookiebeleid',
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
    const categoryEl = panel.querySelector('[data-equip-label]');
    const titleEl = panel.querySelector('[data-equip-title]');
    const textEl = panel.querySelector('[data-equip-text]');
    const currentLang = lang || localStorage.getItem('eep-lang') || 'fr';
    const selectedItem = document.querySelector(`[data-equip="${id}"]`);
    const category = selectedItem?.querySelector('.equip-item-name')?.textContent?.trim() ?? id;
    const label = selectedItem?.querySelector('.equip-item-value')?.textContent?.trim() ?? category;
    if (imageEl) {
      imageEl.src = createEquipmentImage(meta.symbol, label);
      imageEl.alt = label;
    }
    if (categoryEl) categoryEl.textContent = category;
    if (titleEl) titleEl.textContent = label;
    if (textEl && dict[currentLang]?.[meta.descKey]) {
      textEl.textContent = dict[currentLang][meta.descKey];
    }
    document.querySelectorAll('.equip-item').forEach(item => {
      const isActive = item.getAttribute('data-equip') === id;
      item.classList.toggle('is-active', isActive);
      item.setAttribute('aria-pressed', String(isActive));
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
    const safeLabel = label.replace(/[&<>"']/g, char => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&apos;',
    })[char]);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320" role="img" aria-label="${safeLabel}"><rect width="400" height="320" fill="${bg}"/><g fill="none" stroke="${accent}" stroke-opacity=".9" stroke-linejoin="round">${drawing}</g><text x="200" y="294" text-anchor="middle" fill="${fg}" font-family="General,sans-serif" font-size="18" font-weight="700">${safeLabel}</text></svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  function playLangSwitchAnimation(switcher) {
    switcher.classList.remove('is-switching');
    void switcher.offsetWidth;
    switcher.classList.add('is-switching');
    window.setTimeout(() => switcher.classList.remove('is-switching'), 700);
  }

  function applyLang(lang) {
    const language = dict[lang] ? lang : 'fr';
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (dict[language][key] !== undefined) el.textContent = dict[language][key];
    });
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const key = el.getAttribute('data-i18n-html');
      if (dict[language][key] !== undefined) el.innerHTML = dict[language][key];
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (dict[language][key] !== undefined) el.setAttribute('placeholder', dict[language][key]);
    });
    document.querySelectorAll('[data-i18n-aria-label]').forEach(el => {
      const key = el.getAttribute('data-i18n-aria-label');
      if (dict[language][key] !== undefined) el.setAttribute('aria-label', dict[language][key]);
    });
    document.querySelectorAll('.lang-switch [data-lang-label]').forEach(el => el.textContent = language.toUpperCase());
    document.querySelectorAll('.main-nav').forEach(el => el.setAttribute('aria-label', dict[language].nav_aria_label));
    document.querySelectorAll('.nav-toggle').forEach(el => el.setAttribute('aria-label', dict[language].nav_open_label));
    document.querySelectorAll('.nav-close').forEach(el => el.setAttribute('aria-label', dict[language].nav_close_label));
    document.querySelectorAll('.lang-switch').forEach(el => el.setAttribute('aria-label', dict[language].lang_switch_label));
    const themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
      const themeLabel = themeToggle.getAttribute('aria-pressed') === 'true'
        ? dict[language].theme_activate_light
        : dict[language].theme_activate_dark;
      themeToggle.setAttribute('aria-label', themeLabel);
      themeToggle.title = themeLabel;
    }
    localStorage.setItem('eep-lang', language);
    document.documentElement.setAttribute('lang', language);
    if (document.querySelector('.equip-detail')) showEquip(activeEquip, language);
  }

  window.addEventListener('eep-themechange', () => applyLang(localStorage.getItem('eep-lang') || 'fr'));

  const savedLang = localStorage.getItem('eep-lang') || 'fr';
  applyLang(savedLang);

  document.querySelectorAll('.lang-switch').forEach(switcher => {
    const trigger = switcher.querySelector('button[data-lang-trigger]');
    trigger?.addEventListener('click', (e) => {
      e.stopPropagation();
      switcher.classList.toggle('is-open');
    });
    switcher.querySelectorAll('[data-lang-choice]').forEach(opt => {
      opt.addEventListener('click', () => {
        const next = opt.getAttribute('data-lang-choice');
        if (next !== localStorage.getItem('eep-lang')) playLangSwitchAnimation(switcher);
        applyLang(next);
        switcher.classList.remove('is-open');
      });
    });
  });
  document.addEventListener('click', () => {
    document.querySelectorAll('.lang-switch.is-open').forEach(s => s.classList.remove('is-open'));
  });


  document.querySelectorAll('.equip-item').forEach(item => {
    item.addEventListener('click', () => {
      const id = item.getAttribute('data-equip');
      if (id) showEquip(id);
    });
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
      stage.querySelector('.photo-placeholder-caption').textContent = '';
      caption.textContent = title;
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
