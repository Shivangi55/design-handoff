/* Storefront preview behaviour. Receives design choices from the handoff page (index.html)
   via postMessage and applies them. Can also be opened on its own with the default design. */
(function () {
  'use strict';
  var doc = document.documentElement;
  var body = document.body;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ?only=hero,header renders just those sections (used by the handoff app's cards and design view) */
  var ONLY = (new URLSearchParams(location.search).get('only') || '').split(',').filter(Boolean);
  if (!ONLY.length) ONLY = null;
  if (ONLY) document.documentElement.classList.add('is-only');

  /* ---------- image placeholders (stand-ins until real photography exists) ---------- */
  var PH = {
    hills: '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><rect class="ph-a" width="1600" height="900"/><circle class="ph-s" cx="1180" cy="300" r="120" fill-opacity=".7"/><path class="ph-p" fill-opacity=".45" d="M0 600 Q300 420 620 560 T1250 500 T1600 560 V900 H0Z"/><path class="ph-p" fill-opacity=".75" d="M0 720 Q380 560 760 700 T1600 660 V900 H0Z"/><path class="ph-p" d="M0 820 Q500 720 1000 820 T1600 800 V900 H0Z"/></svg>',
    leaves: '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><rect class="ph-a" width="400" height="300" fill-opacity=".25"/><g class="ph-p"><path fill-opacity=".8" d="M200 280 C120 220 110 120 200 40 C290 120 280 220 200 280Z"/><path fill-opacity=".5" d="M190 285 C110 270 50 200 60 110 C150 120 200 190 190 285Z"/><path fill-opacity=".5" d="M210 285 C290 270 350 200 340 110 C250 120 200 190 210 285Z"/></g><path d="M200 280 V70" stroke="#fff" stroke-opacity=".6" stroke-width="2"/></svg>',
    jar: '<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice"><rect class="ph-b" width="400" height="400"/><ellipse class="ph-p" cx="200" cy="320" rx="110" ry="14" fill-opacity=".15"/><rect class="ph-p" x="110" y="150" width="180" height="170" rx="26"/><rect class="ph-a" x="100" y="120" width="200" height="50" rx="14"/><rect class="ph-s" x="140" y="210" width="120" height="50" rx="8" fill-opacity=".85"/></svg>',
    bottle: '<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice"><rect class="ph-b" width="400" height="400"/><ellipse class="ph-p" cx="200" cy="335" rx="80" ry="12" fill-opacity=".15"/><rect class="ph-a" x="180" y="60" width="40" height="50" rx="8"/><rect class="ph-p" x="185" y="105" width="30" height="30"/><rect class="ph-p" x="140" y="130" width="120" height="205" rx="40" fill-opacity=".85"/><rect class="ph-s" x="160" y="200" width="80" height="60" rx="6" fill-opacity=".85"/></svg>',
    tube: '<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice"><rect class="ph-b" width="400" height="400"/><ellipse class="ph-p" cx="200" cy="340" rx="70" ry="10" fill-opacity=".15"/><path class="ph-a" d="M150 70 H250 L240 300 H160Z"/><rect class="ph-p" x="165" y="295" width="70" height="40" rx="10"/><rect class="ph-s" x="170" y="140" width="60" height="80" rx="6" fill-opacity=".8"/></svg>',
    portrait: '<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice"><rect class="ph-a" width="400" height="500" fill-opacity=".35"/><circle class="ph-p" cx="200" cy="190" r="70" fill-opacity=".7"/><path class="ph-p" d="M70 500 C80 340 320 340 330 500Z" fill-opacity=".7"/></svg>'
  };
  function fillPlaceholders(root) {
    (root || document).querySelectorAll('[data-ph]').forEach(function (el) {
      if (!el.firstChild) el.innerHTML = PH[el.dataset.ph] || '';
    });
  }

  var ICONS = {
    leaf: '<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19 13 11"/>',
    drop: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    shield: '<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z"/>'
  };
  document.querySelectorAll('[data-icon]').forEach(function (el) {
    el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[el.dataset.icon] + '</svg>';
  });

  /* ---------- product cards (snippets/product-card.liquid) ---------- */
  var PRODUCTS = [
    { t: 'Calming Body Balm', g: 'Shea & lavender', p: '$32.00', c: '$38.00', r: 4.8, n: 126, ph: 'jar', alt: 'leaves', badge: 'Sale' },
    { t: 'Lavender Bath Oil', g: 'For slow evenings', p: '$26.00', r: 4.9, n: 88, ph: 'bottle', alt: 'leaves', badge: 'Bestseller' },
    { t: 'Soft Hand Cream', g: 'Light, fast-absorbing', p: '$18.00', r: 4.7, n: 204, ph: 'tube', alt: 'leaves', variants: true },
    { t: 'Morning Face Oil', g: 'Rosehip & jojoba', p: '$34.00', r: 4.6, n: 57, ph: 'bottle', alt: 'jar', badge: 'New' },
    { t: 'Oat Body Wash', g: 'Gentle daily cleanse', p: '$22.00', r: 4.8, n: 140, ph: 'bottle', alt: 'tube' },
    { t: 'Rose Lip Balm', g: 'Tinted, nourishing', p: '$12.00', c: '$14.00', r: 4.5, n: 312, ph: 'tube', alt: 'jar', badge: 'Sale' }
  ];
  function card(p) {
    var stars = '<div class="rating" aria-label="Rated ' + p.r + ' out of 5"><span class="stars" style="--r:' + p.r + '"></span><span class="muted">' + p.n + '</span></div>';
    var price = '<p class="price">' + p.p + (p.c ? ' <s class="price__was">' + p.c + '</s>' : '') + '</p>';
    var btn = p.variants
      ? '<a class="btn btn--outline" href="#" data-goto="product">Choose options</a>'
      : '<button class="btn btn--outline" type="button" data-add-to-cart>Quick add</button>';
    return '<article class="card"><div class="card__media ph-frame">' +
      (p.badge ? '<span class="badge">' + p.badge + '</span>' : '') +
      '<div data-ph="' + p.ph + '"></div><div class="card__alt" data-ph="' + p.alt + '"></div></div>' +
      '<h3 class="card__title"><a href="#" data-goto="product" style="color:inherit;text-decoration:none">' + p.t + '</a></h3>' +
      '<p class="card__tag">' + p.g + '</p>' + stars + price + btn + '</article>';
  }
  function renderCards(count) {
    var grid = document.querySelector('[data-cards]');
    var html = '';
    for (var i = 0; i < count; i++) html += card(PRODUCTS[i % PRODUCTS.length]);
    grid.innerHTML = html;
    fillPlaceholders(grid);
  }

  /* ---------- shared cart-update event (open decision: name/payload TBD) ---------- */
  var cartCount = 0;
  document.addEventListener('click', function (e) {
    var add = e.target.closest('[data-add-to-cart]');
    if (add) {
      cartCount += parseInt(add.dataset.addToCart || '1', 10);
      document.dispatchEvent(new CustomEvent('cart:updated', { detail: { item_count: cartCount } }));
      var old = add.textContent; add.textContent = 'Added ✓';
      setTimeout(function () { add.textContent = old; }, 1400);
    }
    var go = e.target.closest('[data-goto]');
    if (go) { e.preventDefault(); closeDrawer(); setPage(go.dataset.goto); tell({ type: 'page', page: go.dataset.goto }); }
    var tag = e.target.closest('.sec-tag');
    if (tag) { e.preventDefault(); e.stopPropagation(); tell({ type: 'spec', id: tag.dataset.id }); }
    var thumb = e.target.closest('.product__thumbs button');
    if (thumb) {
      document.querySelectorAll('.product__thumbs button').forEach(function (b) { b.classList.toggle('is-active', b === thumb); });
      var main = document.querySelector('.product__main'); main.dataset.ph = thumb.dataset.ph; main.innerHTML = ''; fillPlaceholders(main.parentNode);
    }
    var q = e.target.closest('.qty button');
    if (q) { var inp = q.parentNode.querySelector('input'); inp.value = Math.max(1, (+inp.value) + (q.getAttribute('aria-label') === 'Increase' ? 1 : -1)); }
  });
  document.addEventListener('cart:updated', function (e) {
    var el = document.querySelector('[data-cart-count]');
    el.textContent = e.detail.item_count;
    el.closest('a').setAttribute('aria-label', 'Cart, ' + e.detail.item_count + ' items');
  });

  /* ---------- announcement bar ---------- */
  var ann = { timer: null, i: 0, paused: false, seconds: 5, rotate: true };
  var msgs = document.querySelectorAll('.announcement__msg');
  var pauseBtn = document.querySelector('.announcement__pause');
  function startAnn() {
    clearInterval(ann.timer);
    var on = ann.rotate && !ann.paused && !reduced;
    pauseBtn.hidden = !ann.rotate || reduced;
    if (!on) return;
    ann.timer = setInterval(function () {
      msgs[ann.i].classList.remove('is-active');
      ann.i = (ann.i + 1) % msgs.length;
      msgs[ann.i].classList.add('is-active');
    }, ann.seconds * 1000);
  }
  pauseBtn.addEventListener('click', function () {
    ann.paused = !ann.paused;
    pauseBtn.setAttribute('aria-pressed', ann.paused);
    pauseBtn.setAttribute('aria-label', ann.paused ? 'Play announcements' : 'Pause announcements');
    pauseBtn.innerHTML = ann.paused
      ? '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 2l10 6-10 6z"/></svg>'
      : '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" rx="1"/><rect x="9.5" y="2" width="3.5" height="12" rx="1"/></svg>';
    startAnn();
  });

  /* ---------- header: sticky, hide on scroll, transparent over hero ---------- */
  var header = document.querySelector('.header');
  var hero = document.querySelector('.hero');
  var hdr = { sticky: 'always', transparent: true };
  var lastY = 0;
  function onScroll() {
    var y = window.scrollY;
    var overHero = hdr.transparent && (body.dataset.page === 'home' || ONLY) && !hero.hidden && !header.hidden;
    var annH = document.querySelector('.announcement').hidden ? 0 : document.querySelector('.announcement').offsetHeight;
    header.classList.toggle('is-transparent', overHero && y < Math.max(10, annH));
    header.classList.toggle('is-scrolled', y > 10);
    header.classList.toggle('is-hidden', hdr.sticky === 'hide' && y > lastY && y > 200);
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ---------- mobile drawer (focus trap + Esc) ---------- */
  var drawer = document.getElementById('drawer');
  var burger = document.querySelector('.header__burger');
  function openDrawer() { drawer.hidden = false; burger.setAttribute('aria-expanded', 'true'); drawer.querySelector('.drawer__close').focus(); }
  function closeDrawer() { if (drawer.hidden) return; drawer.hidden = true; burger.setAttribute('aria-expanded', 'false'); burger.focus(); }
  burger.addEventListener('click', openDrawer);
  drawer.addEventListener('click', function (e) { if (e.target === drawer || e.target.closest('.drawer__close')) closeDrawer(); });
  document.addEventListener('keydown', function (e) {
    if (drawer.hidden) return;
    if (e.key === 'Escape') closeDrawer();
    if (e.key === 'Tab') {
      var f = drawer.querySelectorAll('a, button'); var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- FAQ: one open at a time ---------- */
  var faqOne = true;
  document.querySelectorAll('[data-one-open] details').forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!faqOne || !d.open) return;
      d.parentNode.querySelectorAll('details').forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  /* ---------- section labels (click → spec in handoff page) ---------- */
  var NAMES = { announcement: 'Announcement bar', header: 'Header', hero: 'Hero banner', iwt: 'Image with text', fc: 'Featured collection', product: 'Main product', benefits: 'Ingredients / benefits', bundles: 'Product bundles', story: 'Brand story', testimonials: 'Testimonials', faq: 'FAQ', newsletter: 'Newsletter', footer: 'Footer' };
  document.querySelectorAll('[data-section]').forEach(function (s) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'sec-tag'; b.dataset.id = s.dataset.section;
    b.innerHTML = '<i></i>' + NAMES[s.dataset.section] + ' · Planned';
    b.title = 'Open the spec for this section';
    s.appendChild(b);
  });

  /* ---------- pages ---------- */
  var hiddenIds = [];
  function setPage(page) {
    var changed = body.dataset.page !== page;
    body.dataset.page = page;
    document.querySelectorAll('[data-section]').forEach(function (s) {
      var onPage = ONLY ? ONLY.indexOf(s.dataset.section) > -1 : s.dataset.pages.split(' ').indexOf(page) > -1;
      s.hidden = !onPage || (!ONLY && hiddenIds.indexOf(s.dataset.section) > -1);
    });
    if (changed) window.scrollTo(0, 0);
    applyHeroUnder();
    onScroll();
    setTimeout(onScroll, 120);
  }
  function applyHeroUnder() {
    var under = hdr.transparent && (body.dataset.page === 'home' || ONLY) && !hero.hidden && !header.hidden;
    hero.classList.toggle('is-under-header', under);
  }

  /* ---------- apply full design state ---------- */
  var POS = { top: 'start', middle: 'center', bottom: 'end', left: 'start', center: 'center', right: 'end' };
  var HEIGHTS = { small: '420px', medium: '560px', large: '700px', full: '100vh' };
  function apply(s) {
    var t = s.tokens;
    doc.style.setProperty('--color-bg', t.bg);
    doc.style.setProperty('--color-surface', t.surface);
    doc.style.setProperty('--color-primary', t.primary);
    doc.style.setProperty('--color-accent', t.accent);
    doc.style.setProperty('--color-text', t.text);
    doc.style.setProperty('--color-muted', t.muted);
    doc.style.setProperty('--radius', t.radius + 'px');
    doc.style.setProperty('--font-heading', '"' + t.headingFont + '", Georgia, serif');
    doc.style.setProperty('--font-body', '"' + t.bodyFont + '", system-ui, sans-serif');

    body.classList.toggle('show-labels', !!s.labels);
    hiddenIds = s.hidden || [];

    // announcement
    ann.rotate = s.announcement.rotate; ann.seconds = s.announcement.seconds; startAnn();

    // header
    hdr.sticky = s.header.sticky; hdr.transparent = s.header.transparent;
    header.dataset.sticky = hdr.sticky;
    document.querySelector('[data-toggle="search"]').hidden = !s.header.search;
    document.querySelector('[data-toggle="account"]').hidden = !s.header.account;

    // hero
    var pos = s.hero.position.split('-');
    var grid = hero.querySelector('.hero__grid');
    grid.style.alignItems = POS[pos[0]]; grid.style.justifyItems = POS[pos[1]];
    hero.dataset.align = s.hero.align;
    hero.style.setProperty('--overlay', s.hero.overlay / 100);
    hero.style.setProperty('--hero-h', HEIGHTS[s.hero.height]);
    hero.querySelector('.hero__btn2').hidden = !s.hero.button2;
    hero.querySelector('.hero__btn2').className = 'btn hero__btn2 btn--' + s.hero.button2Style;

    // image with text + story
    document.querySelector('.iwt').dataset.side = s.iwt.side;
    document.querySelector('.story').dataset.side = s.story.side;
    document.querySelector('.story__quote').hidden = !s.story.quote;

    // featured collection + card
    var fc = document.querySelector('.fc');
    fc.dataset.mobile = s.fc.mobile;
    fc.querySelector('.fc__grid').style.setProperty('--cols', s.fc.columns);
    fc.style.setProperty('--card-ratio', s.fc.ratio === '1:1' ? '1/1' : '4/5');
    fc.classList.toggle('has-hover', s.fc.hover && !reduced);
    fc.classList.toggle('no-rating', !s.fc.rating);
    fc.classList.toggle('no-quickadd', !s.fc.quickAdd);
    fc.querySelector('.fc__viewall').hidden = !s.fc.viewAll;
    if (fc.querySelectorAll('.card').length !== s.fc.count) renderCards(s.fc.count);

    // benefits
    var ben = document.querySelector('.benefits');
    ben.querySelector('.benefits__grid').style.setProperty('--cols', s.benefits.columns);
    ben.dataset.iconStyle = s.benefits.iconStyle;

    // testimonials
    var tm = document.querySelector('.testimonials');
    tm.querySelector('.t-grid').style.setProperty('--cols', s.testimonials.columns);
    tm.classList.toggle('no-stars', !s.testimonials.stars);

    // faq
    faqOne = s.faq.oneOpen;

    // footer
    var ft = document.querySelector('.footer');
    ft.classList.toggle('no-social', !s.footer.social);
    ft.classList.toggle('no-payments', !s.footer.payments);

    setPage(s.page || body.dataset.page);
    if (s.scrollTo) {
      var target = document.querySelector('[data-section="' + s.scrollTo + '"]');
      if (['announcement', 'header', 'hero'].indexOf(s.scrollTo) > -1) window.scrollTo(0, 0);
      else if (target && !target.hidden) target.scrollIntoView({ block: 'start' });
    }
  }

  function tell(msg) { if (window.parent !== window) window.parent.postMessage(Object.assign({ source: 'wellness-preview' }, msg), '*'); }
  window.addEventListener('message', function (e) {
    if (e.data && e.data.source === 'wellness-handoff' && e.data.state) apply(e.data.state);
  });

  fillPlaceholders();
  renderCards(4);
  setPage('home');
  startAnn();
  tell({ type: 'ready' });
})();
