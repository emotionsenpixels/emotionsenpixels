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

  const prepareLiquidTransition = (toggle) => {
    const { innerWidth: width, innerHeight: height } = window;
    const rect = toggle.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;
    const diagonal = Math.hypot(width, height);
    const origin = `${(originX / width) * 100}% ${(originY / height) * 100}%`;
    const pointCount = 128;
    const startingShape = Array.from({ length: pointCount }, () => origin).join(', ');
    const endingShape = Array.from({ length: pointCount }, (_, index) => {
      const angle = (index / pointCount) * Math.PI * 2;
      const radius = diagonal * (
        1.52
        + 0.055 * Math.sin(angle * 3 + 0.7)
        + 0.035 * Math.sin(angle * 5 - 1.1)
        + 0.022 * Math.cos(angle * 9 + 0.4)
      );
      const x = ((originX + Math.cos(angle) * radius) / width) * 100;
      const y = ((originY + Math.sin(angle) * radius) / height) * 100;
      return `${x}% ${y}%`;
    }).join(', ');

    root.style.setProperty('--theme-liquid-origin', startingShape);
    root.style.setProperty('--theme-liquid-edge', endingShape);
  };

  const changeThemeWithTransition = (nextTheme, toggle) => {
    prepareLiquidTransition(toggle);
    const transition = document.startViewTransition(() => {
      applyTheme(nextTheme, true);
      saveTheme(nextTheme);
    });
    const cleanupTransition = () => {
      root.style.removeProperty('--theme-liquid-origin');
      root.style.removeProperty('--theme-liquid-edge');
    };
    const unlockThemeToggle = () => {
      toggle.disabled = false;
      isChangingTheme = false;
    };

    transition.finished.then(cleanupTransition);
    transition.ready.then(() => {
      const revealAnimation = document.getAnimations()
        .find((animation) => animation.animationName === 'theme-liquid-reveal');
      if (!revealAnimation) return transition.finished.then(unlockThemeToggle);

      const animationDuration = Number(revealAnimation.effect?.getTiming().duration);
      const unlockWhenRevealEnds = () => {
        if (revealAnimation.playState === 'finished'
          || Number(revealAnimation.currentTime) >= animationDuration) {
          unlockThemeToggle();
          return;
        }
        requestAnimationFrame(unlockWhenRevealEnds);
      };
      requestAnimationFrame(unlockWhenRevealEnds);
    });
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
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        applyTheme(nextTheme, true);
        saveTheme(nextTheme);
        return;
      }

      isChangingTheme = true;
      toggle.disabled = true;
      if (document.startViewTransition) {
        changeThemeWithTransition(nextTheme, toggle);
      } else {
        applyTheme(nextTheme, true);
        saveTheme(nextTheme);
        toggle.disabled = false;
        isChangingTheme = false;
      }
    });

    const navToggle = actions.querySelector('.nav-toggle');
    actions.insertBefore(toggle, navToggle || null);
    applyTheme(theme);
  });
})();
