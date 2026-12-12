(() => {
  const prefs = window.EngellektuelSitePrefs;
  if (!prefs) return;
  const current = document.documentElement.lang.split('-')[0];
  const language = prefs.preferredLanguage() || prefs.browserLanguage(current);
  if (language && language !== current && Object.hasOwn(window.engellektuelEditionURLs, language)) {
    const destination = new URL(window.engellektuelEditionURLs[language], location.href);
    destination.hash = location.hash;
    location.replace(destination.href);
  }
})();
