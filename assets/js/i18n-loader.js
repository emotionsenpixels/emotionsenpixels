(() => {
  const supportedLanguages = new Set(['fr', 'en', 'nl']);
  let language = 'fr';

  try {
    const storedLanguage = localStorage.getItem('eep-lang');
    if (supportedLanguages.has(storedLanguage)) language = storedLanguage;
  } catch (error) {
    console.warn('Unable to read the saved language preference:', error);
  }

  document.documentElement.lang = language;
  if (language !== 'fr') document.documentElement.classList.add('i18n-pending');

  const pendingLoads = new Map();
  window.EepI18nLoader = {
    language,
    load(languageCode) {
      if (!supportedLanguages.has(languageCode)) {
        return Promise.reject(new Error(`Unsupported language: ${languageCode}`));
      }

      const loadedDictionary = window.EepDictionaries?.[languageCode];
      if (loadedDictionary) return Promise.resolve(loadedDictionary);

      if (!pendingLoads.has(languageCode)) {
        const loadPromise = new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = `/assets/js/i18n/${languageCode}.js`;
          script.onload = () => {
            const dictionary = window.EepDictionaries?.[languageCode];
            if (!dictionary) {
              reject(new Error(`The ${languageCode} dictionary did not register.`));
              return;
            }
            resolve(dictionary);
          };
          script.onerror = () => reject(new Error(`Failed to load ${languageCode} dictionary.`));
          document.head.appendChild(script);
        });

        pendingLoads.set(languageCode, loadPromise);
        loadPromise.catch(() => pendingLoads.delete(languageCode));
      }

      return pendingLoads.get(languageCode);
    }
  };
})();
