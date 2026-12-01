document.addEventListener('DOMContentLoaded', async () => {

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

  const dict = {};
  const loadLanguage = (language) => window.EepI18nLoader.load(language).then((dictionary) => {
    dict[language] = dictionary;
    return dictionary;
  });
  const savedLang = window.EepI18nLoader.language;
  try {
    await loadLanguage(savedLang);
  } catch (error) {
    document.documentElement.classList.remove('i18n-pending');
    document.documentElement.lang = 'fr';
    console.error('Failed to load the active language dictionary:', error);
  }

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
    const language = dict[lang] ? lang : dict.fr ? 'fr' : null;
    if (!language) {
      document.documentElement.classList.remove('i18n-pending');
      return;
    }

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
    document.documentElement.classList.remove('i18n-pending');
    if (document.querySelector('.equip-detail')) showEquip(activeEquip, language);
  }

  window.addEventListener('eep-themechange', () => applyLang(localStorage.getItem('eep-lang') || 'fr'));

  applyLang(savedLang);

  document.querySelectorAll('.lang-switch').forEach(switcher => {
    const trigger = switcher.querySelector('button[data-lang-trigger]');
    trigger?.addEventListener('click', (e) => {
      e.stopPropagation();
      switcher.classList.toggle('is-open');
    });
    switcher.querySelectorAll('[data-lang-choice]').forEach(opt => {
      opt.addEventListener('click', async () => {
        const next = opt.getAttribute('data-lang-choice');
        try {
          await loadLanguage(next);
        } catch (error) {
          console.error(`Failed to load the ${next} language dictionary:`, error);
          switcher.classList.remove('is-open');
          return;
        }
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

});
