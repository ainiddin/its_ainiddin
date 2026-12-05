// Language engine: picks a language, loads its JSON and writes it into the page.
// Text is always written with textContent, never innerHTML (NFR-05).

const SUPPORTED = ['kk', 'ru', 'en'];
const FALLBACK = 'en';
const STORAGE_KEY = 'lang';

let dict = {};
const cache = new Map();

function readStored() {
  try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
}

function store(lang) {
  try { localStorage.setItem(STORAGE_KEY, lang); } catch { /* private mode: URL still carries ?lang= */ }
}

// Priority: ?lang= in the URL → saved choice → browser language → English.
function detectLanguage() {
  const candidates = [
    new URLSearchParams(location.search).get('lang'),
    readStored(),
    (navigator.language || '').slice(0, 2).toLowerCase(),
  ];
  return candidates.find((lang) => SUPPORTED.includes(lang)) ?? FALLBACK;
}

async function load(lang) {
  if (cache.has(lang)) return cache.get(lang);
  // Resolved against this module, so it also works on the 404 page served at any path.
  const url = new URL(`../i18n/${lang}.json`, import.meta.url);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Translations for "${lang}" failed: HTTP ${response.status}`);
  const data = await response.json();
  cache.set(lang, data);
  return data;
}

function translateText(data) {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const value = data[el.dataset.i18n];
    if (typeof value === 'string') el.textContent = value;
  });
}

// data-i18n-attr="aria-label:nav.label;placeholder:form.name.placeholder"
function translateAttributes(data) {
  document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr.split(';').forEach((pair) => {
      const [attr, key] = pair.split(':').map((s) => s.trim());
      if (attr && typeof data[key] === 'string') el.setAttribute(attr, data[key]);
    });
  });
}

function translateMeta(data) {
  const page = document.body.dataset.page;
  const title = data[`meta.${page}.title`];
  const text = data[`meta.${page}.description`];
  if (title) document.title = title;
  const description = document.querySelector('meta[name="description"]');
  if (description && text) description.setAttribute('content', text);
}

function markCurrentLanguage(lang) {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-lang]').forEach((link) => {
    link.setAttribute('aria-current', String(link.dataset.lang === lang));
  });
}

// Every internal page link carries ?lang= so the visitor never loses the language (FR-03).
function updateLinks(lang) {
  document.querySelectorAll('a[href]:not([data-lang])').forEach((a) => {
    const href = a.getAttribute('href');
    if (/^(#|mailto:|tel:)/.test(href)) return;
    const url = new URL(href, location.href);
    if (url.origin !== location.origin) return;
    url.searchParams.set('lang', lang);
    a.setAttribute('href', url.pathname + url.search + url.hash);
  });
}

function updateUrl(lang) {
  const url = new URL(location.href);
  url.searchParams.set('lang', lang);
  history.replaceState(null, '', url);
}

// Ends the anti-flash state set by boot.js.
function reveal() {
  document.documentElement.classList.remove('i18n-loading');
}

export async function setLanguage(lang) {
  if (!SUPPORTED.includes(lang)) lang = FALLBACK;
  try {
    dict = await load(lang);
  } catch (error) {
    // Graceful failure: keep whatever text is on the page (English fallback in the HTML).
    console.warn(error);
    reveal();
    return false;
  }
  translateText(dict);
  translateAttributes(dict);
  translateMeta(dict);
  markCurrentLanguage(lang);
  updateLinks(lang);
  updateUrl(lang);
  store(lang);
  reveal();
  document.dispatchEvent(new CustomEvent('languagechange', { detail: { lang } }));
  return true;
}

export function init() {
  return setLanguage(detectLanguage());
}

export function t(key) {
  return typeof dict[key] === 'string' ? dict[key] : key;
}
