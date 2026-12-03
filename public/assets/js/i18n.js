// Language engine: picks a language, loads its JSON and writes it into the page.
// Text is always written with textContent, never innerHTML (NFR-05).

export const SUPPORTED = ['kk', 'ru', 'en'];
const FALLBACK = 'en';
const STORAGE_KEY = 'lang';

let dict = {};
let current = FALLBACK;
const cache = new Map();

function readStored() {
  try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
}

function store(lang) {
  try { localStorage.setItem(STORAGE_KEY, lang); } catch { /* private mode: URL still carries ?lang= */ }
}

// Priority: ?lang= in the URL → saved choice → browser language → English.
function detectLanguage() {
  const fromUrl = new URLSearchParams(location.search).get('lang');
  if (SUPPORTED.includes(fromUrl)) return fromUrl;
  const stored = readStored();
  if (SUPPORTED.includes(stored)) return stored;
  const browser = (navigator.language || '').slice(0, 2).toLowerCase();
  return SUPPORTED.includes(browser) ? browser : FALLBACK;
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

function apply(lang, data) {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const value = data[el.dataset.i18n];
    if (typeof value === 'string') el.textContent = value;
  });

  // data-i18n-attr="aria-label:nav.label;placeholder:form.name.placeholder"
  document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr.split(';').forEach((pair) => {
      const [attr, key] = pair.split(':').map((s) => s.trim());
      if (attr && typeof data[key] === 'string') el.setAttribute(attr, data[key]);
    });
  });

  const page = document.body.dataset.page;
  if (data[`meta.${page}.title`]) document.title = data[`meta.${page}.title`];
  const description = document.querySelector('meta[name="description"]');
  if (description && data[`meta.${page}.description`]) {
    description.setAttribute('content', data[`meta.${page}.description`]);
  }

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

export async function setLanguage(lang) {
  if (!SUPPORTED.includes(lang)) lang = FALLBACK;
  try {
    dict = await load(lang);
  } catch (error) {
    // Graceful failure: keep whatever text is on the page (English fallback in the HTML).
    console.warn(error);
    document.documentElement.classList.remove('i18n-loading');
    return false;
  }
  current = lang;
  apply(lang, dict);
  updateLinks(lang);
  updateUrl(lang);
  store(lang);
  document.documentElement.classList.remove('i18n-loading');
  document.dispatchEvent(new CustomEvent('languagechange', { detail: { lang } }));
  return true;
}

export function init() {
  return setLanguage(detectLanguage());
}

export function t(key) {
  return typeof dict[key] === 'string' ? dict[key] : key;
}

export function currentLanguage() {
  return current;
}
