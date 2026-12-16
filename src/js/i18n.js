// i18n Internationalization Engine for MaterialLauncher
(function() {
  const SUPPORTED_LOCALES = [
    {
      code: 'ru_RU',
      name: 'Русский',
      nativeName: 'Русский',
      flag: '<svg viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="7" fill="#fff"/><rect y="6.67" width="28" height="6.67" fill="#0039A6"/><rect y="13.33" width="28" height="6.67" fill="#D52B1E"/></svg>'
    },
    {
      code: 'en_US',
      name: 'English (US)',
      nativeName: 'English',
      flag: '<svg viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" fill="#fff"/><g fill="#B22234"><rect width="28" height="2.86"/><rect y="5.71" width="28" height="2.86"/><rect y="11.43" width="28" height="2.86"/><rect y="17.14" width="28" height="2.86"/></g><rect width="12.5" height="11.43" fill="#3C3B6E"/><g fill="#fff"><circle cx="3" cy="2.8" r="0.8"/><circle cx="6.2" cy="2.8" r="0.8"/><circle cx="9.4" cy="2.8" r="0.8"/><circle cx="4.6" cy="5.7" r="0.8"/><circle cx="7.8" cy="5.7" r="0.8"/><circle cx="3" cy="8.6" r="0.8"/><circle cx="6.2" cy="8.6" r="0.8"/><circle cx="9.4" cy="8.6" r="0.8"/></g></svg>'
    },
    {
      code: 'zh_CN',
      name: 'Chinese Simplified',
      nativeName: '简体中文',
      flag: '<svg viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" fill="#DE2910"/><polygon points="5.5,3.2 6.3,5.6 8.8,5.6 6.8,7.1 7.5,9.5 5.5,8 3.5,9.5 4.2,7.1 2.2,5.6 4.7,5.6" fill="#FFDE00"/><g fill="#FFDE00"><circle cx="10.5" cy="2.8" r="0.85"/><circle cx="12.2" cy="4.6" r="0.85"/><circle cx="12.2" cy="7.2" r="0.85"/><circle cx="10.5" cy="9.0" r="0.85"/></g></svg>'
    },
    {
      code: 'de_DE',
      name: 'German',
      nativeName: 'Deutsch',
      flag: '<svg viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="6.67" fill="#000"/><rect y="6.67" width="28" height="6.67" fill="#DD0000"/><rect y="13.33" width="28" height="6.67" fill="#FFCE00"/></svg>'
    },
    {
      code: 'fr_FR',
      name: 'French',
      nativeName: 'Français',
      flag: '<svg viewBox="0 0 28 20" aria-hidden="true"><rect width="9.33" height="20" fill="#0055A4"/><rect x="9.33" width="9.34" height="20" fill="#fff"/><rect x="18.67" width="9.33" height="20" fill="#EF4135"/></svg>'
    },
    {
      code: 'es_ES',
      name: 'Spanish',
      nativeName: 'Español',
      flag: '<svg viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="5" fill="#AA151B"/><rect y="5" width="28" height="10" fill="#F1BF00"/><rect y="15" width="28" height="5" fill="#AA151B"/><rect x="6" y="7.5" width="3.5" height="5" rx="0.8" fill="#AA151B"/></svg>'
    },
    {
      code: 'pt_BR',
      name: 'Portuguese (Brazil)',
      nativeName: 'Português (Brasil)',
      flag: '<svg viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" fill="#009C3B"/><polygon points="14,2.5 25,10 14,17.5 3,10" fill="#FFDF00"/><circle cx="14" cy="10" r="4.2" fill="#002776"/><path d="M10.1,9.5 Q14,8.2 17.9,10.5" stroke="#fff" stroke-width="0.9" fill="none"/></svg>'
    },
    {
      code: 'ja_JP',
      name: 'Japanese',
      nativeName: '日本語',
      flag: '<svg viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" fill="#fff"/><circle cx="14" cy="10" r="5.5" fill="#BC002D"/></svg>'
    }
  ];

  function detectSystemLocale() {
    const candidates = Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages
      : [navigator.language];

    for (const raw of candidates) {
      if (!raw || typeof raw !== 'string') continue;
      const normalized = raw.trim().toLowerCase().replace('_', '-');
      const exact = SUPPORTED_LOCALES.find(l => l.code.toLowerCase().replace('_', '-') === normalized);
      if (exact) return exact.code;
      const base = normalized.split('-')[0];
      const byBase = SUPPORTED_LOCALES.find(l => l.code.toLowerCase().startsWith(`${base}_`));
      if (byBase) return byBase.code;
    }

    return 'en_US';
  }

  let currentLang = localStorage.getItem('launcher_language') || detectSystemLocale();
  let currentTranslations = {};

  async function fetchLocaleData(code) {
    if (window.electronAPI?.getLocale) {
      try {
        const data = await window.electronAPI.getLocale(code);
        if (data && typeof data === 'object') return data;
      } catch (e) {
        console.warn('IPC getLocale failed, falling back to fetch:', e);
      }
    }

    try {
      const res = await fetch(`./locales/${code}.json`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.error(`Failed to fetch ./locales/${code}.json:`, e);
    }
    return null;
  }

  function t(key, fallback = '') {
    if (currentTranslations && currentTranslations[key]) {
      return currentTranslations[key];
    }
    return fallback || key;
  }

  function applyTranslations() {
    // 1. Text elements
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (currentTranslations[key]) {
        el.textContent = currentTranslations[key];
      }
    });

    // 2. Placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (currentTranslations[key]) {
        el.placeholder = currentTranslations[key];
      }
    });

    // 3. Titles
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      const key = el.getAttribute('data-i18n-title');
      if (currentTranslations[key]) {
        el.title = currentTranslations[key];
      }
    });

    // Dispatch custom event for dynamic components (Play buttons, cards, status)
    window.dispatchEvent(new CustomEvent('launcher-language-changed', {
      detail: { lang: currentLang, translations: currentTranslations }
    }));
  }

  async function setLanguage(code) {
    const target = SUPPORTED_LOCALES.find(l => l.code === code)
      || SUPPORTED_LOCALES.find(l => l.code === 'en_US')
      || SUPPORTED_LOCALES[0];
    const data = await fetchLocaleData(target.code);
    if (data) {
      currentLang = target.code;
      currentTranslations = data;
      localStorage.setItem('launcher_language', target.code);
      applyTranslations();
      return true;
    }
    return false;
  }

  window.I18N = {
    SUPPORTED_LOCALES,
    get currentLanguage() { return currentLang; },
    get translations() { return currentTranslations; },
    detectSystemLocale,
    t,
    setLanguage,
    applyTranslations,
    init: async function() {
      await setLanguage(currentLang);
    }
  };
})();
