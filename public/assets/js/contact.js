// Contact form: validates input and opens the visitor's own email client (design decision D-02).
// Nothing is sent to or stored on a server.
import { t } from './i18n.js';

// Assembled at runtime so the plain address is not in the HTML for simple scrapers.
const ADDRESS = ['esirkepainiddin200631', 'gmail.com'].join('@');

// Order matters: the first invalid field gets focus.
const FIELDS = ['name', 'email', 'message'];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SUMMARY = 'form.error.summary';

const outside = (value, min, max) => value.length < min || value.length > max;

// Each rule returns the problem for a non-empty value, or null; the key becomes form.error.<field>.<problem>.
const RULES = {
  name: (value) => (outside(value, 2, 80) ? 'length' : null),
  email: (value) => (!EMAIL_PATTERN.test(value) || value.length > 254 ? 'invalid' : null),
  message: (value) => (outside(value, 10, 2000) ? 'length' : null),
};

export function validate(fields) {
  const errors = {};
  FIELDS.forEach((field) => {
    const value = fields[field];
    const problem = value ? RULES[field](value) : 'required';
    if (problem) errors[field] = `form.error.${field}.${problem}`;
  });
  return errors;
}

export function buildMailto({ name, email, message }) {
  const subject = `${t('form.mail.subject')} — ${name}`;
  const body = `${message}\n\n— ${name} <${email}>`;
  return `mailto:${ADDRESS}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function initContactForm(form) {
  const status = form.querySelector('.form-status');
  let errors = {};
  let statusKey = '';

  form.noValidate = true; // our own translated messages replace the browser's
  // Disabled in the HTML: without JavaScript the form would submit its data into the URL.
  form.querySelector('[type="submit"]').disabled = false;

  const read = () => Object.fromEntries(FIELDS.map((field) => [field, form.elements[field].value.trim()]));

  const render = () => {
    FIELDS.forEach((field) => {
      const input = form.elements[field];
      const output = document.getElementById(`${field}-error`);
      const key = errors[field];
      input.setAttribute('aria-invalid', String(Boolean(key)));
      output.textContent = key ? t(key) : '';
    });
    status.textContent = statusKey ? t(statusKey) : '';
    status.classList.toggle('is-error', statusKey === SUMMARY);
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const fields = read();
    errors = validate(fields);
    const invalid = Object.keys(errors);

    if (invalid.length) {
      statusKey = SUMMARY;
      render();
      form.elements[invalid[0]].focus();
      return;
    }

    statusKey = 'form.status.ok';
    render();
    window.location.href = buildMailto(fields);
  });

  // Clear a field's error as soon as the visitor fixes it.
  form.addEventListener('input', (event) => {
    const field = event.target.name;
    if (!errors[field]) return;
    const next = validate(read());
    if (!next[field]) {
      delete errors[field];
      if (!Object.keys(errors).length) statusKey = '';
      render();
    }
  });

  // Re-translate visible messages when the language changes.
  document.addEventListener('languagechange', render);

  showEmailAddress();
}

// Replaces the "shown when JavaScript is on" hint with the real address.
function showEmailAddress() {
  const emailLink = document.querySelector('[data-email]');
  if (!emailLink) return;
  const hint = emailLink.querySelector('small');
  emailLink.href = `mailto:${ADDRESS}`;
  hint.removeAttribute('data-i18n'); // the address must not be replaced by the hint on language change
  hint.textContent = ADDRESS;
}
