// Runs synchronously in <head>, before the page is painted.
// 1) marks that JavaScript works (CSS collapses the mobile menu only then);
// 2) if the page will be translated from English, hides it until the translation is applied,
//    so the visitor never sees English flash. A 1.5 s safety timer always shows the page.
// Classic script (no imports): the language order below mirrors detectLanguage() in i18n.js.
(function () {
  var root = document.documentElement;
  root.classList.add('js');

  var lang = null;
  try {
    lang = new URLSearchParams(location.search).get('lang') || localStorage.getItem('lang');
  } catch (e) { /* storage blocked: fall back to the browser language */ }
  if (!lang) lang = (navigator.language || '').slice(0, 2).toLowerCase();

  if (lang === 'kk' || lang === 'ru') {
    root.classList.add('i18n-loading');
    setTimeout(function () { root.classList.remove('i18n-loading'); }, 1500);
  }
})();
