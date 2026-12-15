(() => {
  'use strict';

  const root = document.documentElement;

  function prepareLiquidTransition(toggle) {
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
  }

  function clearLiquidTransition() {
    root.style.removeProperty('--theme-liquid-origin');
    root.style.removeProperty('--theme-liquid-edge');
  }

  window.EepThemeTransition = {
    run(toggle, updateTheme) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches
        || !document.startViewTransition) {
        updateTheme();
        return null;
      }

      prepareLiquidTransition(toggle);
      const transition = document.startViewTransition(updateTheme);
      transition.finished.then(clearLiquidTransition, clearLiquidTransition);
      return transition;
    }
  };
})();
