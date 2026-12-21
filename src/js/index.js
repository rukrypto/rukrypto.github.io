import './ui.js'; // collapse + scrollspy (vanilla, replaces Bootstrap JS)
import TypeIt from 'typeit';
import './lightbox.js'; // image viewer
import LazyLoad from 'vanilla-lazyload';
import { t } from './i18n.js';

{// Dark Theme
  const switchInput       = document.querySelector('#switch');
  const currentTheme      = localStorage.getItem('theme');
  const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');
  
  document.addEventListener("DOMContentLoaded", function() {

    if (prefersDarkScheme.matches == true){
      switchInput.checked = true;
    } else if (prefersDarkScheme.matches == false){
      switchInput.checked = false;
    }

    if (currentTheme == 'dark'){
      switchInput.checked = true;
    } else if (currentTheme == 'light'){ 
      switchInput.checked = false;
    }

    if (switchInput.checked == true) {
      document.body.classList.add('dark-theme');
      document.body.classList.remove('light-theme');
    } else if (switchInput.checked == false) {
      document.body.classList.add('light-theme');
      document.body.classList.remove('dark-theme');
    }
  });
  
  switchInput.addEventListener('change', function() {
    let theme;

    if (switchInput.checked == false) {
      document.body.classList.add('light-theme');
      document.body.classList.remove('dark-theme');
      theme =  'light';

    } else if (switchInput.checked == true) {
      document.body.classList.add('dark-theme');
      document.body.classList.remove('light-theme');
      theme =  'dark';
    }

    localStorage.setItem('theme', theme);
  });
}

{// Spinner
  let spinner = document.querySelector('.by__rukrypto');
  let navbar  = document.querySelector('.ruHeader__menu__navbar');

  // Show the page as soon as the HTML is ready (not after every image has loaded)
  const hideSpinner = function(){
    spinner.classList.add('animate__animated', 'animate__fadeOut');
    navbar.classList.add('animate__animated','animate__fadeInDown');
    setTimeout( function(){ spinner.hidden = true; }, 1000 );
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hideSpinner);
  else hideSpinner();
}

{// Lazyload
  var myLazyLoad = new LazyLoad();
  myLazyLoad.update();
}

{// Collapse Arrow
  let collapseButton = document.querySelector('.collapseButton');
  let textButton     = document.querySelector('.textButton');
  const renderTextButton = function(){
    textButton.textContent = t( collapseButton.classList.contains('active') ? 'courses.seeLess' : 'courses.seeMore' );
  };

  collapseButton.addEventListener('click', function(){
  	collapseButton.classList.toggle('active');
  	renderTextButton();
  });

  document.addEventListener('langchange', renderTextButton);
}

{// Mobile Drawer (N1)
  const drawer = document.querySelector('#mainMenu');
  const toggler = document.querySelector('[data-drawer-toggle]');
  const backdrop = document.querySelector('.ruHeader__menu__navbar__backdrop');
  const closeTriggers = document.querySelectorAll('[data-drawer-close]');
  const navLinks = drawer ? drawer.querySelectorAll('.nav-link') : [];

  // While open, everything outside the drawer is inert (no focus / screen reader)
  const outside = drawer
    ? [document.querySelector('main'), document.querySelector('footer'),
       ...Array.from(drawer.parentElement.children).filter((el) => el !== drawer && el !== backdrop && !el.contains(toggler))]
        .filter(Boolean)
    : [];
  const closeButton = drawer ? drawer.querySelector('.ruHeader__menu__navbar__drawerHeader__close') : null;
  const focusables = () => Array.from(drawer.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'))
    .filter((el) => el.offsetParent !== null);

  const setDrawerOpen = (open, { restoreFocus = true } = {}) => {
    if (!drawer || !toggler) return;
    const wasOpen = drawer.classList.contains('is-open');
    drawer.classList.toggle('is-open', open);
    if (backdrop) backdrop.classList.toggle('is-open', open);
    toggler.classList.toggle('collapsed', !open);
    toggler.setAttribute('aria-expanded', String(open));
    document.documentElement.classList.toggle('hide-scrollbars', open);
    outside.forEach((el) => { el.inert = open; });

    // the drawer becomes visible through a transition: focus once it can receive it
    if (open && !wasOpen && closeButton) setTimeout(() => closeButton.focus(), 60);
    if (!open && wasOpen && restoreFocus) toggler.focus();
  };

  if (toggler && drawer) {
    toggler.addEventListener('click', () => {
      setDrawerOpen(!drawer.classList.contains('is-open'));
    });

    closeTriggers.forEach((el) => {
      el.addEventListener('click', () => setDrawerOpen(false));
    });

    // Going to a section: don't pull the focus back to the menu button
    navLinks.forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false, { restoreFocus: false }));
    });

    document.addEventListener('keydown', (e) => {
      if (!drawer.classList.contains('is-open')) return;

      if (e.key === 'Escape') {
        setDrawerOpen(false);
        return;
      }

      // Keep Tab inside the drawer
      if (e.key === 'Tab') {
        const items = focusables();
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 991 && drawer.classList.contains('is-open')) {
        setDrawerOpen(false, { restoreFocus: false });
      }
    });
  }
}

{// Portfolio 2B + Open 2x4 Skills-Style Grid (paged 8/page, no sidebar scrollbar)
  const tabs = Array.from(document.querySelectorAll('[data-project-select]'));
  const metas = Array.from(document.querySelectorAll('[data-project-meta]'));
  const panels = Array.from(document.querySelectorAll('[data-project-panel]'));
  const counter = document.querySelector('[data-portfolio-counter]');
  const prevBtn = document.querySelector('[data-portfolio-prev]');
  const nextBtn = document.querySelector('[data-portfolio-next]');
  const pagePrevBtn = document.querySelector('[data-portfolio-page-prev]');
  const pageNextBtn = document.querySelector('[data-portfolio-page-next]');
  const pageCounter = document.querySelector('[data-portfolio-page-counter]');

  if (tabs.length && panels.length) {
    const PAGE_SIZE = 8;
    const totalPages = Math.max(1, Math.ceil(tabs.length / PAGE_SIZE));
    const total = String(tabs.length).padStart(2, '0');
    let activeIndex = 0;
    let currentPage = 0;

    const clearRevealAnimations = () => {
      tabs.forEach((tab) => {
        tab.classList.remove('animate__animated', 'animate__fadeInLeft');
        tab.style.animationDelay = '';
        tab.style.opacity = '';
      });
    };

    const renderPage = (page, { clearAnimation = false } = {}) => {
      const nextPage = (page + totalPages) % totalPages;
      if (clearAnimation || nextPage !== currentPage) {
        clearRevealAnimations();
      }
      currentPage = nextPage;
      const start = currentPage * PAGE_SIZE;
      const end = start + PAGE_SIZE;

      tabs.forEach((tab, idx) => {
        tab.classList.toggle('is-page-hidden', idx < start || idx >= end);
      });

      if (pageCounter) {
        pageCounter.textContent = `${currentPage + 1} / ${totalPages}`;
      }
    };

    // Big screenshots load only once the portfolio is near the viewport
    let previewsEnabled = false;

    const ensurePanelImage = (panel) => {
      const img = panel ? panel.querySelector('.ruPortfolio__panel__preview__image') : null;
      if (!img || !previewsEnabled) return;

      if (img.complete && img.naturalWidth > 0) {
        img.classList.add('is-loaded');
        return;
      }

      if (!img.dataset.boundLoad) {
        img.dataset.boundLoad = '1';
        img.addEventListener('load', () => img.classList.add('is-loaded'));
      }

      if (!img.getAttribute('src') && img.dataset.src) {
        img.src = img.dataset.src;
      }
    };

    const activateProject = (index) => {
      activeIndex = (index + tabs.length) % tabs.length;
      const activeId = tabs[activeIndex].dataset.projectSelect;

      // Keep the left 2x4 grid page synced with the active project
      renderPage(Math.floor(activeIndex / PAGE_SIZE));

      tabs.forEach((tab, idx) => {
        const isActive = idx === activeIndex;
        tab.classList.toggle('is-active', isActive);
        tab.setAttribute('aria-selected', String(isActive));
        tab.tabIndex = isActive ? 0 : -1; // only the active tab is in the Tab order
      });

      metas.forEach((meta) => {
        meta.classList.toggle('is-active', meta.dataset.projectMeta === activeId);
      });

      let activePanel = null;
      panels.forEach((panel) => {
        const match = panel.dataset.projectPanel === activeId;
        panel.classList.toggle('is-active', match);
        if (match) activePanel = panel;
      });

      if (activePanel) {
        const viewport = activePanel.querySelector('.ruPortfolio__panel__preview__viewport');
        if (viewport) viewport.scrollTop = 0;
        ensurePanelImage(activePanel);
      }

      if (counter) {
        counter.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${total}`;
      }
    };

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activateProject(idx));

      // Tabs keyboard pattern: arrows move between projects, Home/End jump to first/last
      tab.addEventListener('keydown', (e) => {
        const moves = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
        let next = null;
        if (e.key in moves) next = activeIndex + moves[e.key];
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabs.length - 1;
        if (next === null) return;

        e.preventDefault();
        activateProject(next);
        tabs[activeIndex].focus();
      });
    });

    if (prevBtn) prevBtn.addEventListener('click', () => activateProject(activeIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => activateProject(activeIndex + 1));
    if (pagePrevBtn) pagePrevBtn.addEventListener('click', () => renderPage(currentPage - 1, { clearAnimation: true }));
    if (pageNextBtn) pageNextBtn.addEventListener('click', () => renderPage(currentPage + 1, { clearAnimation: true }));

    document.querySelectorAll('[data-open-lightbox]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.openLightbox;
        const trigger = document.querySelector(`[data-lightbox-trigger="${id}"]`);
        if (trigger) trigger.click();
      });
    });

    // Load initial active panel & page 1 (its screenshot waits for the observer below)
    activateProject(0);

    const portfolioSection = document.querySelector('#portfolio');
    const enablePreviews = () => {
      previewsEnabled = true;
      ensurePanelImage(panels.find((p) => p.classList.contains('is-active')));
    };

    if ('IntersectionObserver' in window && portfolioSection) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { io.disconnect(); enablePreviews(); }
      }, { rootMargin: '600px 0px' });
      io.observe(portfolioSection);
    } else {
      enablePreviews();
    }
  }
}

{// Type Writer
  new TypeIt('#ruMessage', {
    strings: ['JavaScript.', 'WordPress.', 'Frontend.'],
    nextStringDelay: ['4000', '2000'],
    speed: 85,
    deleteSpeed: 50,
    loop: true,
    loopDelay: 4000,
    breakLines: false,
    lifelike: true,
    cursorChar: '|',
    cursorSpeed: 800,
  }).go();
}

{// Sticky Header
  function stickyHeader(){
    let menu__navbar = document.querySelector('.ruHeader__menu__navbar');
    let DOM__scroll  = document.documentElement.scrollTop;

    if ( DOM__scroll > 1){
      menu__navbar.classList.add('active');
    }
    else {
      menu__navbar.classList.remove('active');
    }

  } window.addEventListener('scroll', stickyHeader );
}

{// Scroll reveal animations: only the skills and the portfolio thumbnails (left column), one by one
  // The navbar is hidden here too: it fades in on load (see Spinner)
  document.querySelectorAll('.ruHeader__menu__navbar, .ruProfile__skills__item, .ruPortfolio__grid__item')
    .forEach((el) => { el.style.opacity = '0'; });

  const AnimateCSS = (el, animateClass, delay = '.1s') => {
    el.style.animationDelay = delay;
    el.classList.add('animate__animated', animateClass);
    el.addEventListener('animationend', () => {
      el.classList.remove('animate__animated', animateClass);
      el.style.animationDelay = '';
      el.style.opacity = '';
    }, { once: true });
  };

  // Items fade in one after another.
  // rightToLeft: within each row start with the right-most item (row by row, top to bottom)
  const staggered = (selector, animateClass, { rightToLeft = false } = {}) => () => {
    let allItems = Array.from(document.querySelectorAll(selector));
    let items = allItems.filter((el) => !el.classList.contains('is-page-hidden'));

    // Hidden page items should be ready immediately without replaying the reveal later
    allItems.forEach((el) => {
      if (el.classList.contains('is-page-hidden')) el.style.opacity = '';
    });

    if (rightToLeft) {
      const pos = new Map(items.map((el) => [el, el.getBoundingClientRect()]));
      items = items.sort((a, b) => {
        const ra = pos.get(a), rb = pos.get(b);
        return Math.round(ra.top) - Math.round(rb.top) || rb.left - ra.left;
      });
    }

    items.forEach((item, i) => {
      AnimateCSS(item, animateClass, `${200 + i * 200}ms`);
    });
  };

  const reveals = [
    { trigger: document.querySelector('.ruProfile__skills'), run: staggered('.ruProfile__skills__item', 'animate__fadeInRight') },
    { trigger: document.querySelector('.ruPortfolio__grid'), run: staggered('.ruPortfolio__grid__item', 'animate__fadeInLeft') },
  ].filter((r) => r.trigger);

  const inView = (el, percentage = 70) =>
    el.getBoundingClientRect().top <= (window.innerHeight || document.documentElement.clientHeight) * (percentage / 100);

  const handleScrollAnimation = () => {
    reveals.forEach((r) => {
      if (!r.done && inView(r.trigger)) { r.done = true; r.run(); }
    });
  };

  window.addEventListener('scroll', handleScrollAnimation, { passive: true });
  window.addEventListener('DOMContentLoaded', handleScrollAnimation);
}

{// Dynamic years: footer year + years of experience (since 2017)
  const renderYears = function(){
    const year = new Date().getFullYear();
    document.querySelectorAll('[data-current-year]').forEach(function(el){ el.textContent = year; });
    document.querySelectorAll('[data-years-exp]').forEach(function(el){ el.textContent = year - 2017; });
  };

  renderYears();
  document.addEventListener('langchange', renderYears); // translations re-insert the HTML
}

{// Smooth Scroll

  // ZenScroll.js
  const zenscroll = require('zenscroll/zenscroll-min.js')
  zenscroll.setup(null, 60)


  // MoveTo.js
  // const MoveTo = require('moveto/dist/moveTo.min.js')
  // const moveTo = new MoveTo({ duration: 1000 });
  // const triggers = document.querySelectorAll('.nav-link');
  // for (var i = 0; i < triggers.length; i++) {
  //   moveTo.registerTrigger(triggers[i]);
  // }


  // Jump.js
  // const navLinks = document.querySelectorAll('.nav-link');
  // navLinks.forEach( function(navLink){
  //   navLink.addEventListener('click', function(e) {
  //     let href = navLink.attributes.href.value;
  //     e.preventDefault();
  //     jump(href);
  //   });
  // });
}


/* TO DO
formulario con captcha - listo con honeypot
+modal +icons form - listo
lazy loads - listo
spinner to button contact,    listo
analytics, listo
meta-tags + miniaturas listo
links referidos + links portfolio listo
CV pdf, listo  listo
dark-mode listo
button download cv listo
refactorizar css, colores, variables list colores
animaciones con trigger  - listo
fonts size px to rem-em   listo
responsive, maxwidth containers listo <------
trigger animaciones con offset listo
burger menu listo
llenas links rrss listo

pages-test performance
multi-lenguaje, despues
cambiar fondo light de portfolio
cambiar npm por react
cambiar orden de animacionec formulario descendente
english version
*/
