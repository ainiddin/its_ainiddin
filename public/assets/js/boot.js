// Runs synchronously in <head>, before the page is painted.
// 1) marks that JavaScript works (CSS collapses the mobile menu only then);
// 2) if the page will be translated from English, hides it until the translation is applied,
//    so the visitor never sees English flash. A 1.5 s safety timer always shows the page.
// Classic script (no imports): the language order below mirrors detectLanguage() in i18n.js.
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  // If main.js never runs (network error, browser without modules), drop the JS-only styles
  // so the cards and the menu stay visible. main.js marks itself with 'js-ready'.
  setTimeout(function () {
    if (!root.classList.contains('js-ready')) root.classList.remove('js');
  }, 2000);

  var supported = ['kk', 'ru', 'en'];
  var stored = null;
  try { stored = localStorage.getItem('lang'); } catch (e) { /* storage blocked */ }
  var candidates = [
    new URLSearchParams(location.search).get('lang'),
    stored,
    (navigator.language || '').slice(0, 2).toLowerCase()
  ];
  var lang = 'en';
  for (var i = 0; i < candidates.length; i++) {
    if (supported.indexOf(candidates[i]) !== -1) { lang = candidates[i]; break; }
  }

  if (lang === 'kk' || lang === 'ru') {
    root.classList.add('i18n-loading');
    setTimeout(function () { root.classList.remove('i18n-loading'); }, 1500);
  }
})();
