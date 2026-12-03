// Contact form: validates input and opens the visitor's own email client (design decision D-02).
// Nothing is sent to or stored on a server.
import { t } from './i18n.js';

// Assembled at runtime so the plain address is not in the HTML for simple scrapers.
const ADDRESS = ['esirkepainiddin200631', 'gmail.com'].join('@');

const LIMITS = {
  name: [2, 80],
  message: [10, 2000],
};
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validate({ name, email, message }) {
  const errors = {};
  if (!name) errors.name = 'form.error.name.required';
  else if (name.length < LIMITS.name[0] || name.length > LIMITS.name[1]) errors.name = 'form.error.name.length';

  if (!email) errors.email = 'form.error.email.required';
  else if (!EMAIL_PATTERN.test(email) || email.length > 254) errors.email = 'form.error.email.invalid';

  if (!message) errors.message = 'form.error.message.required';
  else if (message.length < LIMITS.message[0] || message.length > LIMITS.message[1]) errors.message = 'form.error.message.length';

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

  const read = () => ({
    name: form.elements.name.value.trim(),
    email: form.elements.email.value.trim(),
    message: form.elements.message.value.trim(),
  });

  const render = () => {
    ['name', 'email', 'message'].forEach((field) => {
      const input = form.elements[field];
      const output = document.getElementById(`${field}-error`);
      const key = errors[field];
      input.setAttribute('aria-invalid', String(Boolean(key)));
      output.textContent = key ? t(key) : '';
    });
    status.textContent = statusKey ? t(statusKey) : '';
    status.classList.toggle('is-error', statusKey === 'form.error.summary');
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const fields = read();
    errors = validate(fields);
    const invalid = Object.keys(errors);

    if (invalid.length) {
      statusKey = 'form.error.summary';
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

  const emailLink = document.querySelector('[data-email]');
  if (emailLink) {
    const hint = emailLink.querySelector('small');
    emailLink.href = `mailto:${ADDRESS}`;
    hint.removeAttribute('data-i18n'); // the address must not be replaced by the hint on language change
    hint.textContent = ADDRESS;
  }
}
