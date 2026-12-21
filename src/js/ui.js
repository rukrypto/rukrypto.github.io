// Vanilla replacements for the Bootstrap JS the site used: Collapse and ScrollSpy.

// ---------- Collapse ----------
// Trigger: [data-toggle="collapse"][data-target="#id"]  ·  Target: .collapse (+ .show when open)
// Same classes/timing as Bootstrap: .collapse -> .collapsing (height animates) -> .collapse.show

const transitionMs = (el) => {
  const { transitionDuration, transitionDelay } = getComputedStyle(el);
  const toMs = (v) => Math.max(...v.split(',').map((s) => parseFloat(s) * (s.includes('ms') ? 1 : 1000) || 0));
  return toMs(transitionDuration) + toMs(transitionDelay);
};

const afterTransition = (el, done) => {
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    el.removeEventListener('transitionend', onEnd);
    done();
  };
  const onEnd = (e) => { if (e.target === el) finish(); };
  el.addEventListener('transitionend', onEnd);
  setTimeout(finish, transitionMs(el) + 5); // fallback when no transition fires
};

const triggersFor = (target) =>
  document.querySelectorAll(`[data-toggle="collapse"][data-target="#${target.id}"]`);

const setTriggers = (target, open) => {
  triggersFor(target).forEach((btn) => {
    btn.classList.toggle('collapsed', !open);
    btn.setAttribute('aria-expanded', String(open));
  });
};

function show(target) {
  if (target.classList.contains('collapsing') || target.classList.contains('show')) return;

  target.classList.remove('collapse');
  target.classList.add('collapsing');
  target.style.height = '0px';
  setTriggers(target, true);

  void target.offsetHeight; // reflow so the height transition runs
  target.style.height = `${target.scrollHeight}px`;

  afterTransition(target, () => {
    target.classList.remove('collapsing');
    target.classList.add('collapse', 'show');
    target.style.height = '';
  });
}

function hide(target) {
  if (target.classList.contains('collapsing') || !target.classList.contains('show')) return;

  target.style.height = `${target.getBoundingClientRect().height}px`;
  void target.offsetHeight;

  target.classList.add('collapsing');
  target.classList.remove('collapse', 'show');
  setTriggers(target, false);
  target.style.height = '';

  afterTransition(target, () => {
    target.classList.remove('collapsing');
    target.classList.add('collapse');
  });
}

document.querySelectorAll('[data-toggle="collapse"]').forEach((btn) => {
  const target = document.querySelector(btn.dataset.target);
  if (!target) return;

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    if (target.classList.contains('show')) hide(target); else show(target);
  });
});

// ---------- ScrollSpy ----------
// Marks the menu link (.nav-link[href="#section"]) of the section currently under the header.

const SPY_OFFSET = 70; // header height
const spyLinks = [...document.querySelectorAll('#scrollSpy .nav-link[href^="#"]')]
  .map((link) => ({ link, section: document.querySelector(link.getAttribute('href')) }))
  .filter(({ section }) => section);

function updateSpy() {
  if (!spyLinks.length) return;

  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  let current = spyLinks[0];

  if (atBottom) {
    current = spyLinks[spyLinks.length - 1];
  } else {
    spyLinks.forEach((item) => {
      if (item.section.getBoundingClientRect().top <= SPY_OFFSET + 1) current = item;
    });
  }

  spyLinks.forEach(({ link }) => link.classList.toggle('active', link === current.link));
}

window.addEventListener('scroll', updateSpy, { passive: true });
window.addEventListener('resize', updateSpy);
window.addEventListener('load', updateSpy);
updateSpy();
