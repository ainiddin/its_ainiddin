// Automated consistency checks for the static site (no dependencies).
// Run: npm test
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const LANGS = ['kk', 'ru', 'en'];
const PAGES = ['index', 'education', 'projects', 'life', 'plans', 'contact'];

let passed = 0;
const failures = [];
function check(name, ok, detail = '') {
  if (ok) passed++;
  else failures.push(`${name}${detail ? ` — ${detail}` : ''}`);
}

// ---------- Translations ----------
const dicts = Object.fromEntries(
  LANGS.map((l) => [l, JSON.parse(readFileSync(join(ROOT, 'assets/i18n', `${l}.json`), 'utf8'))]),
);
const enKeys = Object.keys(dicts.en).sort();
for (const lang of LANGS) {
  const keys = Object.keys(dicts[lang]);
  const missing = enKeys.filter((k) => !(k in dicts[lang]));
  const extra = keys.filter((k) => !(k in dicts.en));
  check(`[i18n] ${lang}.json has the same keys as en.json`, !missing.length && !extra.length,
    `missing: ${missing.join(', ')} extra: ${extra.join(', ')}`);
  const empty = keys.filter((k) => typeof dicts[lang][k] !== 'string' || !dicts[lang][k].trim());
  check(`[i18n] ${lang}.json has no empty values`, !empty.length, empty.join(', '));
}
// Untranslated: identical to English although it should differ (ignore names, codes, brands)
const SAME_OK = /^(home\.fact\.4|proj\.wms\.name|proj\.hack\.name|nf\.code|form\.email\.placeholder)$/;
for (const lang of ['kk', 'ru']) {
  const same = enKeys.filter((k) => !SAME_OK.test(k) && dicts[lang][k] === dicts.en[k]);
  check(`[i18n] ${lang}.json has no untranslated (English) values`, !same.length, same.join(', '));
}
check('[i18n] kk.json uses Kazakh letters (ә ғ қ ң ө ұ ү і)',
  /[әғқңөұүі]/i.test(Object.values(dicts.kk).join(' ')));

// ---------- Pages ----------
const htmlFiles = readdirSync(ROOT).filter((f) => f.endsWith('.html'));
check('[pages] all 6 main pages and 404.html exist',
  [...PAGES.map((p) => `${p}.html`), '404.html'].every((f) => htmlFiles.includes(f)));

const attr = (tag, name) => (tag.match(new RegExp(`\\s${name}="([^"]*)"`)) || [])[1];

for (const file of htmlFiles) {
  const html = readFileSync(join(ROOT, file), 'utf8');
  const tag = `[${file}]`;

  check(`${tag} declares <html lang>`, /<html lang="(en|kk|ru)">/.test(html));
  check(`${tag} declares UTF-8`, /<meta charset="utf-8">/i.test(html));
  check(`${tag} has viewport meta`, /<meta name="viewport"/.test(html));
  check(`${tag} has a non-empty <title>`, /<title>[^<]{5,}<\/title>/.test(html));
  check(`${tag} has a meta description`, /<meta name="description" content="[^"]{10,}">/.test(html));
  const page = (html.match(/<body data-page="([^"]+)"/) || [])[1];
  check(`${tag} has translated title + description for every language`,
    page && LANGS.every((l) => dicts[l][`meta.${page}.title`] && dicts[l][`meta.${page}.description`]));
  check(`${tag} has a skip link to #main`, html.includes('class="skip-link" href="#main"') && html.includes('id="main"'));
  check(`${tag} has exactly one <h1>`, (html.match(/<h1[\s>]/g) || []).length === 1);
  check(`${tag} has the language switcher (kk, ru, en)`, LANGS.every((l) => html.includes(`data-lang="${l}"`)));
  check(`${tag} has 6 menu links`, (html.match(/data-i18n="nav\.(home|education|projects|life|plans|contact)"/g) || []).length === 6);
  check(`${tag} links the privacy statement`, html.includes('contact.html#privacy'));

  // every data-i18n / data-i18n-attr key exists
  const keys = [...html.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]);
  const attrKeys = [...html.matchAll(/data-i18n-attr="([^"]+)"/g)]
    .flatMap((m) => m[1].split(';').map((p) => p.split(':')[1]));
  const unknown = [...keys, ...attrKeys].filter((k) => !(k in dicts.en));
  check(`${tag} uses only existing translation keys`, !unknown.length, unknown.join(', '));

  // English fallback in HTML matches en.json
  const stale = [...html.matchAll(/data-i18n="([^"]+)">([^<]*)</g)]
    .filter(([, k, text]) => k in dicts.en && text.replace(/&amp;/g, '&').replace(/&#39;/g, "'") !== dicts.en[k])
    .map(([, k]) => k);
  check(`${tag} inline English text matches en.json`, !stale.length, stale.join(', '));

  // unique ids
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  check(`${tag} has unique ids`, !dupes.length, dupes.join(', '));

  // images have alt
  const imgs = html.match(/<img\b[^>]*>/g) || [];
  check(`${tag} every <img> has an alt attribute`, imgs.every((i) => /\salt="/.test(i)));

  // aria-labels and non-empty alt texts are read aloud, so they must be translated too
  const untranslated = ['aria-label', 'alt'].flatMap((name) =>
    (html.match(new RegExp(`<[a-z]+\\b[^>]*\\s${name}="[^"]+"[^>]*>`, 'g')) || [])
      .filter((t) => !new RegExp(`data-i18n-attr="[^"]*${name}:`).test(t))
      .map((t) => `${name}="${attr(t, name)}"`));
  check(`${tag} every aria-label and alt text is translated (data-i18n-attr)`, !untranslated.length, untranslated.join(', '));

  // external links are safe
  const ext = (html.match(/<a\b[^>]*href="https?:\/\/[^"]*"[^>]*>/g) || []);
  check(`${tag} external links use https, target=_blank and rel=noopener noreferrer`,
    ext.every((a) => attr(a, 'href').startsWith('https://') && attr(a, 'target') === '_blank'
      && attr(a, 'rel') === 'noopener noreferrer'));

  // internal links and assets exist
  const refs = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1])
    .filter((r) => !/^(https?:|mailto:|tel:|#|\?)/.test(r));
  const broken = refs.filter((r) => {
    const path = r.split(/[?#]/)[0];
    return !existsSync(path.startsWith('/') ? join(ROOT, path) : join(ROOT, path));
  });
  check(`${tag} internal links and assets resolve`, !broken.length, broken.join(', '));

  // anchors point to existing ids (same page or another page)
  const anchors = [...html.matchAll(/href="([a-z0-9-]+\.html)?#([^"]+)"/g)];
  const badAnchors = anchors.filter(([, f, id]) => {
    const target = f ? readFileSync(join(ROOT, f), 'utf8') : html;
    return !target.includes(`id="${id}"`);
  });
  check(`${tag} #anchors exist`, !badAnchors.length, badAnchors.map((a) => a[0]).join(', '));

  // privacy: no phone numbers or inline scripts/styles/handlers (CSP)
  check(`${tag} contains no phone number`, !/(\+7|8)[\s-]?\(?7\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}/.test(html));
  check(`${tag} has no inline <script> code`, !/<script(?![^>]*\ssrc=)[^>]*>/.test(html));
  check(`${tag} has no inline event handlers or style attributes`, !/\s(on[a-z]+|style)="/.test(html));
}

// ---------- JavaScript safety ----------
for (const f of readdirSync(join(ROOT, 'assets/js'))) {
  const js = readFileSync(join(ROOT, 'assets/js', f), 'utf8');
  check(`[js/${f}] does not use innerHTML / outerHTML / document.write / eval`,
    !/\.(innerHTML|outerHTML)\s*=|document\.write|\beval\(/.test(js));
}

// ---------- Content rules ----------
const allText = LANGS.map((l) => Object.values(dicts[l]).join(' ')).join(' ');
check('[content] no grades, GPA or scholarship details published', !/\bGPA\b|стипенди|шәкіртақы|scholarship/i.test(allText));
check('[content] no placeholder text left', !/lorem ipsum|TODO|TBD|\[placeholder\]/i.test(allText));

// ---------- Report ----------
console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) {
  console.log('\nFailures:');
  failures.forEach((f) => console.log('  ✗ ' + f));
  process.exitCode = 1;
}
