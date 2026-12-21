// Minimal, accessible image viewer (replaces spotlight.js).
//
// Triggers: <a class="lightbox" href="image.png">. Links inside the same .lightbox-group
// are navigable with the arrows. Built on <dialog>.showModal(): focus stays inside,
// Esc closes and the page behind is inert.
//
// The viewer covers the viewport; the image is shown at its natural size (100%)
// in a full-width frame that scrolls.

const TEXT = {
  en: {
    viewer: 'Image viewer', close: 'Close', prev: 'Previous image', next: 'Next image',
  },
  es: {
    viewer: 'Visor de imágenes', close: 'Cerrar', prev: 'Imagen anterior', next: 'Imagen siguiente',
  },
};
const txt = (key) => (TEXT[document.documentElement.lang] || TEXT.en)[key];

// Caption: data-caption, the course title (<strong>) next to the link, or its hidden label
const captionFor = (link) => {
  if (link.dataset.caption) return link.dataset.caption;
  const title = link.closest('li') && link.closest('li').querySelector('strong');
  if (title) return title.textContent.trim();
  const hidden = link.querySelector('.visually-hidden:last-of-type');
  return hidden ? hidden.textContent.replace(/^[:\s]+/, '').trim() : '';
};

let dialog; let img; let frame; let caption; let count; let prevBtn; let nextBtn;
let items = []; let index = 0; let opener = null;

const $ = (sel) => dialog.querySelector(sel);

function build() {
  dialog = document.createElement('dialog');
  dialog.className = 'ruLightbox';
  dialog.setAttribute('aria-labelledby', 'ruLightboxCaption');
  dialog.innerHTML = `
    <div class="ruLightbox__bar">
      <p class="ruLightbox__caption" id="ruLightboxCaption"></p>
      <span class="ruLightbox__count"></span>
      <button type="button" class="ruLightbox__btn" data-lb="close"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
    </div>
    <div class="ruLightbox__frame" tabindex="0">
      <img class="ruLightbox__img" alt="" decoding="async" />
    </div>
    <button type="button" class="ruLightbox__nav -prev" data-lb="prev"><i class="bi bi-chevron-left" aria-hidden="true"></i></button>
    <button type="button" class="ruLightbox__nav -next" data-lb="next"><i class="bi bi-chevron-right" aria-hidden="true"></i></button>`;
  document.body.appendChild(dialog);

  img = $('.ruLightbox__img');
  frame = $('.ruLightbox__frame');
  caption = $('.ruLightbox__caption');
  count = $('.ruLightbox__count');
  prevBtn = $('[data-lb="prev"]');
  nextBtn = $('[data-lb="next"]');

  $('[data-lb="close"]').addEventListener('click', () => dialog.close());
  prevBtn.addEventListener('click', () => show(index - 1));
  nextBtn.addEventListener('click', () => show(index + 1));

  // Click on the dimmed area around the image (not on the image or the controls) closes
  dialog.addEventListener('click', (e) => { if (e.target === dialog || e.target === frame) dialog.close(); });

  dialog.addEventListener('keydown', (e) => {
    if (items.length < 2) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
  });

  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('hide-scrollbars');
    img.removeAttribute('src');
    if (opener) opener.focus();
  });

  img.addEventListener('load', () => { dialog.classList.remove('is-loading'); resetScroll(); });
}

// New image: start at the top, horizontally centered
function resetScroll() {
  frame.scrollTop = 0;
  frame.scrollLeft = Math.max(0, (frame.scrollWidth - frame.clientWidth) / 2);
}

function show(i) {
  index = (i + items.length) % items.length;
  const link = items[index];
  const text = captionFor(link);

  dialog.classList.add('is-loading');
  img.alt = text;
  caption.textContent = text;
  count.textContent = items.length > 1 ? `${index + 1} / ${items.length}` : '';
  prevBtn.hidden = items.length < 2;
  nextBtn.hidden = items.length < 2;
  img.src = link.href;

  // Preload the next one
  if (items.length > 1) new Image().src = items[(index + 1) % items.length].href;
}

function open(link) {
  if (!dialog) build();
  const group = link.closest('.lightbox-group');
  items = group ? Array.from(group.querySelectorAll('a.lightbox')) : [link];
  opener = document.activeElement && document.activeElement !== document.body ? document.activeElement : link;

  // Labels in the current language
  dialog.setAttribute('aria-label', txt('viewer'));
  [['close', 'close'], ['prev', 'prev'], ['next', 'next']].forEach(([id, key]) => {
    $(`[data-lb="${id}"]`).setAttribute('aria-label', txt(key));
    $(`[data-lb="${id}"]`).title = txt(key);
  });

  show(items.indexOf(link));
  document.documentElement.classList.add('hide-scrollbars');
  dialog.showModal();
  frame.focus(); // arrow keys / scroll work right away
}

document.addEventListener('click', (e) => {
  const link = e.target.closest('a.lightbox');
  if (!link) return;
  e.preventDefault();
  open(link);
});
