import es from '../i18n/es.json';
import cvEn from '../assets/media/CV_RAFAEL.en.pdf';
import cvEs from '../assets/media/CV_RAFAEL.es.pdf';

// English lives in the HTML (default). Spanish comes from es.json.
const en = { 'courses.seeLess': 'See less' };
const dictionaries = { en, es };

const FLAG_SVG = {
  es: '<svg class="ruFlag" viewBox="0 0 24 16" width="24" height="16" aria-hidden="true"><rect width="24" height="16" fill="#AA151B"/><rect y="4" width="24" height="8" fill="#F1BF00"/><rect x="5" y="5.5" width="3" height="5" rx="0.5" fill="#AA151B"/></svg>',
  us: '<svg class="ruFlag" viewBox="0 0 24 16" width="24" height="16" aria-hidden="true"><rect width="24" height="16" fill="#FFFFFF"/><path d="M0 0h24v1.23H0zm0 2.46h24v1.23H0zm0 2.46h24v1.23H0zm0 2.46h24v1.23H0zm0 2.46h24v1.23H0zm0 2.46h24v1.23H0zm0 2.47h24V16H0z" fill="#B22234"/><rect width="10.5" height="8.62" fill="#3C3B6E"/><g fill="#FFFFFF"><circle cx="2" cy="1.8" r="0.55"/><circle cx="4.2" cy="1.8" r="0.55"/><circle cx="6.4" cy="1.8" r="0.55"/><circle cx="8.6" cy="1.8" r="0.55"/><circle cx="3.1" cy="3.5" r="0.55"/><circle cx="5.3" cy="3.5" r="0.55"/><circle cx="7.5" cy="3.5" r="0.55"/><circle cx="2" cy="5.2" r="0.55"/><circle cx="4.2" cy="5.2" r="0.55"/><circle cx="6.4" cy="5.2" r="0.55"/><circle cx="8.6" cy="5.2" r="0.55"/><circle cx="3.1" cy="6.9" r="0.55"/><circle cx="5.3" cy="6.9" r="0.55"/><circle cx="7.5" cy="6.9" r="0.55"/></g></svg>',
};

const ui = {
  en: { flag: FLAG_SVG.es, label: 'Ver en español', cv: cvEn },
  es: { flag: FLAG_SVG.us, label: 'View in English', cv: cvEs },
};

let current = 'en';

const textNodes = document.querySelectorAll('[data-i18n]');
const htmlNodes = document.querySelectorAll('[data-i18n-html]');
const attrNodes = document.querySelectorAll('[data-i18n-attr]');

const attrPairs = (el) => el.dataset.i18nAttr.split(';').map((pair) => pair.split(':'));

// Capture the English strings from the DOM
textNodes.forEach((el) => { en[el.dataset.i18n] = el.textContent; });
htmlNodes.forEach((el) => { en[el.dataset.i18nHtml] = el.innerHTML; });
attrNodes.forEach((el) => attrPairs(el).forEach(([attr, key]) => { en[key] = el.getAttribute(attr); }));

export const t = (key) => dictionaries[current][key] ?? en[key] ?? key;

function setLanguage(lang) {
  current = lang;

  textNodes.forEach((el) => { el.textContent = t(el.dataset.i18n); });
  htmlNodes.forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
  attrNodes.forEach((el) => attrPairs(el).forEach(([attr, key]) => el.setAttribute(attr, t(key))));

  document.documentElement.lang = lang;

  document.querySelectorAll('[data-cv-link]').forEach((el) => { el.href = ui[lang].cv; });

  document.querySelectorAll('[data-lang-toggle]').forEach((el) => {
    el.innerHTML = ui[lang].flag;
    el.title = ui[lang].label;
    el.setAttribute('aria-label', ui[lang].label);
  });

  document.querySelectorAll('[data-lang-set]').forEach((el) => {
    const isActive = el.dataset.langSet === lang;
    el.classList.toggle('is-active', isActive);
    el.setAttribute('aria-pressed', String(isActive));
  });

  document.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
}

// <button>: Enter/Space already trigger click
document.querySelectorAll('[data-lang-toggle]').forEach((el) => {
  el.addEventListener('click', () => setLanguage(current === 'en' ? 'es' : 'en'));
});

document.querySelectorAll('[data-lang-set]').forEach((el) => {
  el.addEventListener('click', () => {
    const targetLang = el.dataset.langSet;
    if (targetLang && targetLang !== current) {
      setLanguage(targetLang);
    }
  });
});
