(function () {
  'use strict';

  const storageKey = 'eep-theme';
  const root = document.documentElement;
  const systemPreference = window.matchMedia('(prefers-color-scheme: dark)');
  let savedTheme = null;
  let theme = systemPreference.matches ? 'dark' : 'light';
  let isChangingTheme = false;

  try {
    const storedTheme = localStorage.getItem(storageKey);
    if (storedTheme === 'light' || storedTheme === 'dark') savedTheme = storedTheme;
  } catch (error) {
    console.warn('Impossible de lire la préférence de thème :', error);
  }
  if (savedTheme) theme = savedTheme;

  const applyTheme = (nextTheme, notify = false) => {
    theme = nextTheme;
    root.dataset.theme = theme;
    document.querySelectorAll('.site-header .brand-logo, .site-footer .brand-logo, .hero-logo img').forEach((logo) => {
      logo.src = logo.src.replace(/logo(?:-dark)?\.svg$/, theme === 'dark' ? 'logo-dark.svg' : 'logo.svg');
    });
    const toggle = document.querySelector('.theme-toggle');
    if (toggle) {
      const isDark = theme === 'dark';
      toggle.innerHTML = isDark
        ? '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>'
        : '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z"/></svg>';
      toggle.setAttribute('aria-label', isDark ? 'Activer le thème clair' : 'Activer le thème sombre');
      toggle.setAttribute('aria-pressed', String(isDark));
      toggle.title = isDark ? 'Activer le thème clair' : 'Activer le thème sombre';
    }
    if (notify) window.dispatchEvent(new CustomEvent('eep-themechange', { detail: { theme } }));
  };

  const saveTheme = (nextTheme) => {
    try {
      localStorage.setItem(storageKey, nextTheme);
    } catch (error) {
      console.warn('Impossible d’enregistrer la préférence de thème :', error);
    }
  };

  const changeTheme = (nextTheme, toggle) => {
    const transition = window.EepThemeTransition.run(toggle, () => {
      applyTheme(nextTheme, true);
      saveTheme(nextTheme);
    });
    const unlockThemeToggle = () => {
      toggle.disabled = false;
      isChangingTheme = false;
    };

    if (transition) transition.finished.then(unlockThemeToggle, unlockThemeToggle);
    else unlockThemeToggle();
  };

  applyTheme(theme);
  const handleSystemPreferenceChange = (event) => {
    if (!savedTheme) applyTheme(event.matches ? 'dark' : 'light');
  };
  if (systemPreference.addEventListener) {
    systemPreference.addEventListener('change', handleSystemPreferenceChange);
  } else {
    systemPreference.addListener(handleSystemPreferenceChange);
  }

  window.addEventListener('storage', (event) => {
    if (event.key !== storageKey) return;
    savedTheme = event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : null;
    applyTheme(savedTheme || (systemPreference.matches ? 'dark' : 'light'));
  });

  document.addEventListener('DOMContentLoaded', () => {
    const actions = document.querySelector('.header-actions');
    if (!actions || actions.querySelector('.theme-toggle')) return;

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'theme-toggle';
    toggle.addEventListener('click', () => {
      if (isChangingTheme) return;
      const nextTheme = theme === 'dark' ? 'light' : 'dark';
      savedTheme = nextTheme;
      isChangingTheme = true;
      toggle.disabled = true;
      changeTheme(nextTheme, toggle);
    });

    const navToggle = actions.querySelector('.nav-toggle');
    actions.insertBefore(toggle, navToggle || null);
    applyTheme(theme);
  });
})();
