/* Handoff app: workspaces, projects, designs (theme sections + uploaded files), variations and live customisation.
   Static site for GitHub Pages: no server. Theme sections come from data.js; anything a person adds is kept
   in their browser (localStorage + IndexedDB) and can be shared with Export / Import or the Share link. */
(function () {
  'use strict';
  var D = window.HANDOFF;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var uid = function (p) { return p + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var nowIso = function () { return new Date().toISOString(); };

  /* ================= constants ================= */
  var BUILTIN_WS = 'ws-main', BUILTIN_PROJECT = 'theme';
  var FOLDERS = [
    { id: 'in-progress', name: 'In progress', color: '#E0A43A' },
    { id: 'next-release', name: 'Next release', color: '#5B7FD6' },
    { id: 'handoff', name: 'Handoff', color: '#4E9A6B' },
    { id: 'archive', name: 'Archive', color: '#9AA09C' }
  ];
  var GROUP_OPTIONS = Object.keys(D.owners).concat(['Other']);
  var DEFAULTS = {
    tokens: { bg: '#FAF7F2', surface: '#FFFFFF', primary: '#5B7B6A', accent: '#D9A88F', text: '#2F3A34', muted: '#6E7A73', radius: 16, headingFont: 'Fraunces', bodyFont: 'Inter' },
    page: 'home', labels: false, hidden: [],
    announcement: { rotate: true, seconds: 5 },
    header: { sticky: 'always', transparent: true, search: true, account: true },
    hero: { overlay: 50, position: 'middle-left', align: 'left', height: 'large', button2: true, button2Style: 'outline' },
    iwt: { side: 'left' },
    fc: { count: 4, columns: 4, mobile: 'swipe', ratio: '4:5', hover: true, rating: true, quickAdd: true, viewAll: true },
    benefits: { columns: 3, iconStyle: 'circle' },
    story: { side: 'left', quote: true },
    testimonials: { columns: 3, stars: true },
    faq: { oneOpen: true },
    footer: { social: true, payments: true }
  };
  /* which preview sections render for each theme section */
  var ONLY = { announcement: ['announcement'], header: ['announcement', 'header', 'hero'], hero: ['header', 'hero'], card: ['fc'] };
  var onlyFor = function (id) { return ONLY[id] || [id]; };
  /* which state group a section's options live in */
  var SEC_GROUP = { announcement: 'announcement', header: 'header', hero: 'hero', iwt: 'iwt', card: 'fc', fc: 'fc', benefits: 'benefits', story: 'story', testimonials: 'testimonials', faq: 'faq', footer: 'footer' };
  /* ready-made variations per section: [name, description, values for its group] */
  var PRESETS = {
    announcement: [['Rotating', 'Messages change every 5 seconds', {}], ['Slow rotate', 'Every 8 seconds', { seconds: 8 }], ['Static', 'First message only', { rotate: false }]],
    header: [['Transparent over hero', 'Sticky, see-through at the top', {}], ['Solid sticky', 'Always solid, stays on top', { transparent: false }], ['Hide on scroll', 'Hides scrolling down, returns scrolling up', { sticky: 'hide', transparent: false }], ['Minimal icons', 'Cart only', { search: false, account: false }]],
    hero: [['Classic left', 'Middle-left, large, two buttons', {}], ['Centred full screen', 'Big and immersive', { position: 'middle-center', align: 'center', height: 'full', overlay: 55 }], ['Bottom-left, one button', 'Medium height, calmer', { position: 'bottom-left', height: 'medium', button2: false, overlay: 60 }], ['Compact centred', 'Small banner style', { position: 'middle-center', align: 'center', height: 'small', button2: false }]],
    iwt: [['Image left', '', {}], ['Image right', '', { side: 'right' }]],
    card: [['Portrait cards', '4:5 image, hover image, Quick add', {}], ['Square cards', '1:1 image, 3 columns', { ratio: '1:1', columns: 3 }], ['Minimal card', 'No rating or Quick add', { rating: false, quickAdd: false, hover: false }]],
    fc: [['4 columns, swipe on mobile', '', {}], ['3 columns, square', '', { columns: 3, ratio: '1:1' }], ['Grid on mobile', '', { mobile: 'grid' }], ['Full collection', '8 products', { count: 8 }]],
    benefits: [['3 columns', 'Icons in a circle', {}], ['6 in a row', 'Plain icons', { columns: 6, iconStyle: 'plain' }], ['2 columns, filled', 'Bold icons', { columns: 2, iconStyle: 'filled' }]],
    story: [['Image left with quote', '', {}], ['Image right, no quote', '', { side: 'right', quote: false }]],
    testimonials: [['3 columns', 'With stars', {}], ['2 columns', '', { columns: 2 }], ['4 columns, no stars', '', { columns: 4, stars: false }]],
    faq: [['One open at a time', '', {}], ['Many open', '', { oneOpen: false }]],
    footer: [['Full footer', 'Social and payment icons', {}], ['No icons', '', { social: false, payments: false }]],
    product: [['Default', 'Gallery left, sticky details', {}]],
    bundles: [['Default', '3 products, bundle price', {}]],
    newsletter: [['Default', 'Primary colour background', {}]]
  };

  /* ================= storage ================= */
  var KEY = 'wellness-handoff-v1';
  var store = (function () {
    var base = {
      me: 'You', ws: BUILTIN_WS,
      workspaces: [{ id: BUILTIN_WS, name: 'Studio' }],
      projects: [], designs: [], variations: [], notes: {}, activity: [],
      design: clone(DEFAULTS)
    };
    try { var saved = JSON.parse(localStorage.getItem(KEY)); if (saved) Object.assign(base, saved); } catch (e) { /* fresh start */ }
    base.design = merge(clone(DEFAULTS), base.design || {});
    /* rename older saved data (old ids and names) */
    base.workspaces.forEach(function (w) { if (w.id === 'ws-wellness') { w.id = BUILTIN_WS; w.name = 'Studio'; } });
    if (base.ws === 'ws-wellness') base.ws = BUILTIN_WS;
    base.projects.forEach(function (p) { if (p.ws === 'ws-wellness') p.ws = BUILTIN_WS; });
    base.designs.forEach(function (d) { if (d.projectId === 'wellness') d.projectId = BUILTIN_PROJECT; });
    return base;
  })();
  function merge(a, b) {
    Object.keys(b || {}).forEach(function (k) {
      if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') merge(a[k], b[k]);
      else a[k] = b[k];
    });
    return a;
  }
  var saveT;
  function save() { clearTimeout(saveT); saveT = setTimeout(function () { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { toast('Could not save in this browser.'); } }, 150); }
  function log(text) { store.activity.push({ at: nowIso(), text: text, by: store.me }); save(); }

  var idb = (function () {
    var dbp;
    function open() {
      if (!dbp) dbp = new Promise(function (res, rej) {
        var r = indexedDB.open('wellness-handoff', 1);
        r.onupgradeneeded = function () { r.result.createObjectStore('files', { keyPath: 'id' }); };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { rej(r.error); };
      });
      return dbp;
    }
    function tx(mode, fn) {
      return open().then(function (db) {
        return new Promise(function (res, rej) {
          var t = db.transaction('files', mode), req = fn(t.objectStore('files'));
          t.oncomplete = function () { res(req && req.result); };
          t.onerror = function () { rej(t.error); };
        });
      });
    }
    return {
      put: function (f) { return tx('readwrite', function (s) { return s.put(f); }); },
      get: function (id) { return tx('readonly', function (s) { return s.get(id); }); },
      del: function (id) { return tx('readwrite', function (s) { return s.delete(id); }); },
      all: function () { return tx('readonly', function (s) { return s.getAll(); }); }
    };
  })();
  var urlCache = {};
  function fileUrl(id) {
    if (urlCache[id]) return Promise.resolve(urlCache[id]);
    return idb.get(id).then(function (f) { if (!f) return null; urlCache[id] = { url: URL.createObjectURL(f.blob), mime: f.mime, name: f.name }; return urlCache[id]; });
  }

  /* shared design in the URL (?d=...) */
  function encode(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/, ''); }
  function decode(s) { try { return JSON.parse(decodeURIComponent(escape(atob(s)))); } catch (e) { return null; } }
  var shared = new URLSearchParams(location.search).get('d');
  if (shared && decode(shared)) {
    store.design = merge(clone(DEFAULTS), decode(shared));
    save();
    history.replaceState(null, '', location.pathname + location.hash);
    setTimeout(function () { toast('Opened a shared design. Your view now shows those choices.'); }, 400);
  }

  /* ================= model helpers ================= */
  var BUILTIN = { id: BUILTIN_PROJECT, ws: BUILTIN_WS, name: 'Storefront Theme', folder: 'in-progress', builtIn: true };
  function projectsIn(ws) { return (ws === BUILTIN_WS ? [BUILTIN] : []).concat(store.projects.filter(function (p) { return p.ws === ws; })); }
  function project(id) { return id === BUILTIN_PROJECT ? BUILTIN : store.projects.filter(function (p) { return p.id === id; })[0]; }
  function builtInDesigns() {
    return D.sections.map(function (s) {
      return { id: 'sec-' + s.id, projectId: BUILTIN_PROJECT, title: s.name, type: 'new-section', group: s.owner, status: s.status, sectionId: s.id, builtIn: true, updatedAt: D.updated, by: 'section chats', files: [] };
    });
  }
  function designsOf(pid) { return (pid === BUILTIN_PROJECT ? builtInDesigns() : []).concat(store.designs.filter(function (d) { return d.projectId === pid; })); }
  function design(pid, did) { return designsOf(pid).filter(function (d) { return d.id === did; })[0]; }
  function section(id) { return D.sections.filter(function (s) { return s.id === id; })[0]; }
  function folder(id) { return FOLDERS.filter(function (f) { return f.id === id; })[0] || FOLDERS[0]; }
  function timeAgo(iso) {
    var t = new Date(iso.length === 10 ? iso + 'T12:00:00' : iso).getTime(), s = (Date.now() - t) / 1000;
    if (s < 60) return 'just now';
    if (s < 3600) return Math.round(s / 60) + ' min ago';
    if (s < 86400) return Math.round(s / 3600) + ' h ago';
    var d = Math.round(s / 86400);
    if (d === 1) return 'yesterday';
    if (d < 30) return d + ' days ago';
    return new Date(t).toLocaleDateString();
  }

  /* ================= UI helpers ================= */
  var toastEl = $('[data-toast]'), toastT;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2800); }
  function copy(text, msg) {
    function done() { toast(msg || 'Copied'); }
    function fallback() { var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('Copy failed. Select the text and copy it.'); } ta.remove(); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  }
  function shareLink() { return location.origin + location.pathname + '?d=' + encode(store.design) + location.hash; }
  function download(name, text) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  var ICON = {
    section: '<svg viewBox="0 0 16 16"><rect x="2" y="2.5" width="12" height="11" rx="2"/><path d="M2 6h12M6 6v7.5"/></svg>',
    improve: '<svg viewBox="0 0 16 16"><path d="m2 11 4-4 3 3 5-5M10 5h4v4"/></svg>',
    plus: '<svg viewBox="0 0 16 16"><path d="M8 3v10M3 8h10"/></svg>',
    image: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 16 5-5 5 5 3-3 5 5"/><circle cx="16" cy="9" r="1.5"/></svg>',
    upload: '<svg viewBox="0 0 24 24"><path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
    search: '<svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>',
    share: '<svg viewBox="0 0 16 16"><path d="M6.5 9.5 9.5 6.5M7 4.5l1.3-1.3a2.8 2.8 0 0 1 4 4L11 8.5M9 11.5l-1.3 1.3a2.8 2.8 0 0 1-4-4L5 7.5"/></svg>'
  };

  /* menus (one open at a time) */
  var openMenu = null;
  function closeMenu() { if (openMenu) { openMenu.el.remove(); if (openMenu.btn) openMenu.btn.setAttribute('aria-expanded', 'false'); openMenu = null; } }
  function showMenu(btn, items, cls) {
    closeMenu();
    var el = document.createElement('div');
    el.className = 'menu ' + (cls || ''); el.setAttribute('role', 'menu');
    el.innerHTML = items.map(function (it, i) { return it === '-' ? '<hr>' : '<button type="button" role="menuitem" data-i="' + i + '" class="' + (it.danger ? 'danger' : '') + '">' + (it.check !== undefined ? '<span class="check">' + (it.check ? '✓' : '') + '</span>' : '') + esc(it.label) + '</button>'; }).join('');
    var ws = btn.closest('.ws');
    (ws || document.body).appendChild(el);
    if (!ws) {
      var r = btn.getBoundingClientRect();
      el.style.position = 'fixed';
      el.style.right = Math.max(8, window.innerWidth - r.right) + 'px';
      el.style.top = Math.min(r.bottom + 6, window.innerHeight - el.offsetHeight - 8) + 'px';
    }
    btn.setAttribute('aria-expanded', 'true');
    openMenu = { el: el, btn: btn };
    el.addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (!b) return; var it = items[+b.dataset.i]; closeMenu(); it.run(); });
    var first = el.querySelector('button'); if (first) first.focus();
  }
  document.addEventListener('click', function (e) { if (openMenu && !openMenu.el.contains(e.target) && e.target !== openMenu.btn && !openMenu.btn.contains(e.target)) closeMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && openMenu) { var b = openMenu.btn; closeMenu(); b.focus(); } });

  /* prompt dialog */
  var promptDlg = $('[data-dlg-prompt]');
  function ask(title, fields, okLabel) {
    $('[data-prompt-title]', promptDlg).textContent = title;
    $('[data-prompt-ok]', promptDlg).textContent = okLabel || 'Save';
    $('[data-prompt-fields]', promptDlg).innerHTML = fields.map(function (f) {
      if (f.type === 'select') return '<label class="field"><span>' + esc(f.label) + '</span><select name="' + f.name + '">' + f.options.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === f.value ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>';
      return '<label class="field"><span>' + esc(f.label) + '</span><input name="' + f.name + '" value="' + esc(f.value || '') + '" required></label>';
    }).join('');
    promptDlg.returnValue = '';
    promptDlg.showModal();
    return new Promise(function (res) {
      promptDlg.addEventListener('close', function h() {
        promptDlg.removeEventListener('close', h);
        if (promptDlg.returnValue !== 'ok') return res(null);
        var out = {}; $$('[name]', promptDlg).forEach(function (i) { out[i.name] = i.value.trim(); }); res(out);
      });
    });
  }

  /* ================= sidebar ================= */
  var side = $('[data-side]');
  function renderSide(route) {
    var ws = store.workspaces.filter(function (w) { return w.id === store.ws; })[0] || store.workspaces[0];
    store.ws = ws.id;
    $('[data-ws-name]').textContent = ws.name;
    var projects = projectsIn(store.ws);
    $('[data-folders]').innerHTML = FOLDERS.map(function (f) {
      var n = projects.filter(function (p) { return p.folder === f.id; }).length;
      return '<a href="#/projects/' + f.id + '" data-nav="folder-' + f.id + '"><span class="dot" style="background:' + f.color + '"></span>' + esc(f.name) + '<span class="count">' + n + '</span></a>';
    }).join('');
    $('[data-project-list]').innerHTML = projects.length ? projects.map(function (p) {
      return '<a href="#/p/' + p.id + '" data-nav="p-' + p.id + '"><span class="dot" style="background:' + folder(p.folder).color + '"></span>' + esc(p.name) + '</a>';
    }).join('') : '<p class="empty">No projects yet. Use + to add one.</p>';
    $$('[data-nav]', side).forEach(function (a) { a.classList.toggle('is-active', a.dataset.nav === route.nav); if (a.dataset.nav === route.nav) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $('[data-me-name]').textContent = store.me;
    $('[data-me-initial]').textContent = (store.me || 'Y').charAt(0).toUpperCase();
  }
  $('[data-ws-btn]').addEventListener('click', function (e) {
    var btn = e.currentTarget;
    if (openMenu && openMenu.btn === btn) return closeMenu();
    var items = store.workspaces.map(function (w) { return { label: w.name, check: w.id === store.ws, run: function () { store.ws = w.id; save(); location.hash = '#/projects'; route(); } }; });
    items.push('-', { label: '+ New workspace', run: newWorkspace });
    if (store.ws !== BUILTIN_WS) items.push({ label: 'Rename this workspace', run: renameWorkspace });
    showMenu(btn, items, 'ws__menu');
  });
  function newWorkspace() {
    ask('New workspace', [{ name: 'name', label: 'Workspace name', value: '' }], 'Create').then(function (v) {
      if (!v || !v.name) return;
      var w = { id: uid('ws'), name: v.name }; store.workspaces.push(w); store.ws = w.id; log('Created workspace "' + w.name + '"'); save();
      location.hash = '#/projects'; route(); toast('Workspace created. Add a project with +.');
    });
  }
  function renameWorkspace() {
    var w = store.workspaces.filter(function (x) { return x.id === store.ws; })[0];
    ask('Rename workspace', [{ name: 'name', label: 'Workspace name', value: w.name }]).then(function (v) { if (v && v.name) { w.name = v.name; save(); route(); } });
  }
  $('[data-new-project]').addEventListener('click', newProject);
  function newProject() {
    ask('New project', [{ name: 'name', label: 'Project name', value: '' }, { name: 'folder', label: 'Folder', type: 'select', value: 'in-progress', options: FOLDERS.map(function (f) { return [f.id, f.name]; }) }], 'Create').then(function (v) {
      if (!v || !v.name) return;
      var p = { id: uid('p'), ws: store.ws, name: v.name, folder: v.folder, createdAt: nowIso() };
      store.projects.push(p); log('Created project "' + p.name + '"'); save();
      location.hash = '#/p/' + p.id;
    });
  }
  $('[data-me]').addEventListener('click', function () {
    ask('Your name', [{ name: 'name', label: 'Shown on designs you add', value: store.me }]).then(function (v) { if (v && v.name) { store.me = v.name; save(); route(); } });
  });
  $('[data-side-open]').addEventListener('click', function () { side.classList.add('is-open'); });
  $('[data-side-close]').addEventListener('click', function () { side.classList.remove('is-open'); });
  side.addEventListener('click', function (e) { if (e.target.closest('a')) side.classList.remove('is-open'); });

  /* ================= live preview frames ================= */
  var thumbRO = new ResizeObserver(function (entries) {
    entries.forEach(function (en) { var f = en.target.querySelector('.thumb-frame'); if (f) f.style.transform = 'scale(' + (en.contentRect.width / 1280) + ')'; });
  });
  function stateFor(frame) {
    var s = clone(store.design);
    if (frame.dataset.preset) applyValues(s, JSON.parse(frame.dataset.preset));
    if (frame.dataset.labels !== '1') s.labels = false;
    return s;
  }
  function post(frame) { if (frame.contentWindow) frame.contentWindow.postMessage({ source: 'wellness-handoff', state: stateFor(frame) }, '*'); }
  function broadcast() { $$('iframe[data-live]').forEach(post); }
  window.addEventListener('message', function (e) {
    var m = e.data; if (!m || m.source !== 'wellness-preview') return;
    var f = $$('iframe[data-live]').filter(function (x) { return x.contentWindow === e.source; })[0];
    if (m.type === 'ready' && f) post(f);
    if (m.type === 'spec') location.hash = '#/p/' + BUILTIN_PROJECT + '/d/sec-' + m.id;
    if (m.type === 'page') { store.design.page = m.page; save(); syncSeg('page', m.page); }
  });
  function liveFrame(only, opts) {
    opts = opts || {};
    return '<iframe class="' + (opts.cls || 'thumb-frame') + '" data-live' + (opts.preset ? " data-preset='" + esc(JSON.stringify(opts.preset)) + "'" : '') + (opts.labels ? ' data-labels="1"' : '') +
      ' src="preview.html' + (only ? '?only=' + only.join(',') : '') + '" title="' + esc(opts.title || 'Preview') + '" loading="lazy" tabindex="-1"' + (opts.cls ? '' : ' aria-hidden="true"') + '></iframe>';
  }
  function wireFrames(root) {
    $$('iframe[data-live]', root).forEach(function (f) { f.addEventListener('load', function () { post(f); }); });
    $$('.card__thumb, .var__thumb', root).forEach(function (t) { if (t.querySelector('.thumb-frame')) thumbRO.observe(t); });
    $$('[data-file-thumb]', root).forEach(function (el) {
      fileUrl(el.dataset.fileThumb).then(function (u) {
        if (!u) { el.innerHTML = '<div class="ph">' + ICON.image + '</div>'; return; }
        el.innerHTML = u.mime.indexOf('image/') === 0 ? '<img src="' + u.url + '" alt="">' : '<div class="ph"><b>PDF</b></div>';
      });
    });
  }

  /* presets */
  function applyValues(s, values) { Object.keys(values).forEach(function (g) { s[g] = Object.assign(clone(DEFAULTS[g]), values[g]); }); return s; }
  function presetValues(secId, partial) { var g = SEC_GROUP[secId]; var v = {}; if (g) v[g] = partial; return v; }
  function isActive(values) { return Object.keys(values).every(function (g) { return JSON.stringify(store.design[g]) === JSON.stringify(Object.assign(clone(DEFAULTS[g]), values[g])); }); }

  /* ================= controls ================= */
  var FONTS_H = ['Fraunces', 'Lora', 'Cormorant Garamond'], FONTS_B = ['Inter', 'DM Sans', 'Nunito Sans'];
  var CTL = {
    tokens: { title: 'Brand tokens', items: [
      { t: 'color', p: 'tokens.bg', l: 'Background' }, { t: 'color', p: 'tokens.surface', l: 'Surface' }, { t: 'color', p: 'tokens.primary', l: 'Primary' },
      { t: 'color', p: 'tokens.accent', l: 'Accent' }, { t: 'color', p: 'tokens.text', l: 'Text' }, { t: 'color', p: 'tokens.muted', l: 'Muted' },
      { t: 'range', p: 'tokens.radius', l: 'Corner radius', min: 0, max: 32, step: 2, unit: 'px' },
      { t: 'select', p: 'tokens.headingFont', l: 'Heading font', o: FONTS_H }, { t: 'select', p: 'tokens.bodyFont', l: 'Body font', o: FONTS_B }
    ]},
    announcement: { title: 'Announcement bar', items: [{ t: 'toggle', p: 'announcement.rotate', l: 'Auto-rotate' }, { t: 'range', p: 'announcement.seconds', l: 'Seconds per message', min: 3, max: 10, step: 1, unit: 's' }] },
    header: { title: 'Header', items: [
      { t: 'select', p: 'header.sticky', l: 'Sticky style', o: [['off', 'Off'], ['always', 'Always'], ['hide', 'Hide on scroll down']] },
      { t: 'toggle', p: 'header.transparent', l: 'Transparent over hero' }, { t: 'toggle', p: 'header.search', l: 'Show search' }, { t: 'toggle', p: 'header.account', l: 'Show account' }] },
    hero: { title: 'Hero banner', items: [
      { t: 'range', p: 'hero.overlay', l: 'Overlay opacity', min: 0, max: 80, step: 5, unit: '%' }, { t: 'pos9', p: 'hero.position', l: 'Content position (desktop)' },
      { t: 'select', p: 'hero.align', l: 'Text alignment', o: [['left', 'Left'], ['center', 'Centre'], ['right', 'Right']] },
      { t: 'select', p: 'hero.height', l: 'Height', o: [['small', 'Small'], ['medium', 'Medium'], ['large', 'Large'], ['full', 'Full screen']] },
      { t: 'toggle', p: 'hero.button2', l: 'Second button' }, { t: 'select', p: 'hero.button2Style', l: 'Second button style', o: [['outline', 'Outline'], ['solid', 'Solid']] }] },
    iwt: { title: 'Image with text', items: [{ t: 'select', p: 'iwt.side', l: 'Image position', o: [['left', 'Left'], ['right', 'Right']] }] },
    fc: { title: 'Featured collection + card', items: [
      { t: 'range', p: 'fc.count', l: 'Products to show', min: 2, max: 12, step: 1, unit: '' },
      { t: 'select', p: 'fc.columns', l: 'Columns (desktop)', o: [[3, '3'], [4, '4']], num: true },
      { t: 'select', p: 'fc.mobile', l: 'Mobile layout', o: [['grid', 'Grid'], ['swipe', 'Swipe row']] },
      { t: 'select', p: 'fc.ratio', l: 'Card image ratio', o: [['4:5', '4:5 portrait'], ['1:1', '1:1 square']] },
      { t: 'toggle', p: 'fc.hover', l: 'Second image on hover' }, { t: 'toggle', p: 'fc.rating', l: 'Show rating' }, { t: 'toggle', p: 'fc.quickAdd', l: 'Quick add' }, { t: 'toggle', p: 'fc.viewAll', l: 'View all link' }] },
    benefits: { title: 'Ingredients / benefits', items: [
      { t: 'select', p: 'benefits.columns', l: 'Columns (desktop)', o: [[2, '2'], [3, '3'], [6, '6']], num: true },
      { t: 'select', p: 'benefits.iconStyle', l: 'Icon style', o: [['circle', 'In a circle'], ['filled', 'Filled circle'], ['plain', 'Plain']] }] },
    story: { title: 'Brand story', items: [{ t: 'select', p: 'story.side', l: 'Image side', o: [['left', 'Left'], ['right', 'Right']] }, { t: 'toggle', p: 'story.quote', l: 'Founder quote' }] },
    testimonials: { title: 'Testimonials', items: [{ t: 'select', p: 'testimonials.columns', l: 'Columns (desktop)', o: [[2, '2'], [3, '3'], [4, '4']], num: true }, { t: 'toggle', p: 'testimonials.stars', l: 'Show stars' }] },
    faq: { title: 'FAQ', items: [{ t: 'toggle', p: 'faq.oneOpen', l: 'One open at a time' }] },
    footer: { title: 'Footer', items: [{ t: 'toggle', p: 'footer.social', l: 'Social icons' }, { t: 'toggle', p: 'footer.payments', l: 'Payment icons' }] },
    sections: { title: 'Show / hide sections', items: [{ t: 'sections' }] }
  };
  function getP(p) { return p.split('.').reduce(function (o, k) { return o[k]; }, store.design); }
  function setP(p, v) { var ks = p.split('.'), last = ks.pop(); ks.reduce(function (o, k) { return o[k]; }, store.design)[last] = v; }
  function ctlHtml(c) {
    var v = c.p ? getP(c.p) : null;
    if (c.t === 'color') return '<label class="ctl ctl--color"><span>' + esc(c.l) + '</span><span class="swatch"><code>' + esc(v) + '</code><input type="color" data-p="' + c.p + '" value="' + esc(v) + '"></span></label>';
    if (c.t === 'range') return '<label class="ctl"><span>' + esc(c.l) + '<output>' + v + c.unit + '</output></span><input type="range" data-p="' + c.p + '" data-unit="' + c.unit + '" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '" value="' + v + '"></label>';
    if (c.t === 'select') return '<label class="ctl"><span>' + esc(c.l) + '</span><select data-p="' + c.p + '"' + (c.num ? ' data-num' : '') + '>' + c.o.map(function (o) { var val = Array.isArray(o) ? o[0] : o, lab = Array.isArray(o) ? o[1] : o; return '<option value="' + val + '"' + (String(val) === String(v) ? ' selected' : '') + '>' + esc(lab) + '</option>'; }).join('') + '</select></label>';
    if (c.t === 'toggle') return '<label class="ctl ctl--toggle"><span>' + esc(c.l) + '</span><input type="checkbox" role="switch" data-p="' + c.p + '"' + (v ? ' checked' : '') + '></label>';
    if (c.t === 'pos9') return '<div class="ctl"><span>' + esc(c.l) + '</span><div class="pos9" data-p="' + c.p + '">' + ['top', 'middle', 'bottom'].map(function (r) { return ['left', 'center', 'right'].map(function (col) { var k = r + '-' + col; return '<button type="button" data-pos="' + k + '" aria-label="' + r + ' ' + col + '" aria-pressed="' + (k === v) + '"></button>'; }).join(''); }).join('') + '</div></div>';
    if (c.t === 'sections') return '<div class="chips">' + D.sections.filter(function (s) { return s.id !== 'card'; }).map(function (s) { return '<label><input type="checkbox" data-hide="' + s.id + '"' + (store.design.hidden.indexOf(s.id) < 0 ? ' checked' : '') + '>' + esc(s.name) + '</label>'; }).join('') + '</div>';
    return '';
  }
  function groupHtml(key, open) { var g = CTL[key]; return '<details class="group"' + (open ? ' open' : '') + '><summary>' + esc(g.title) + '</summary><div class="group__body">' + g.items.map(ctlHtml).join('') + '</div></details>'; }
  /* one delegated handler for every control on any page */
  var onDesignChange = null;
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.dataset.hide) {
      store.design.hidden = store.design.hidden.filter(function (x) { return x !== el.dataset.hide; });
      if (!el.checked) store.design.hidden.push(el.dataset.hide);
      save(); broadcast(); return;
    }
    var p = el.dataset.p; if (!p) return;
    var v = el.type === 'checkbox' ? el.checked : (el.type === 'range' || el.hasAttribute('data-num')) ? Number(el.value) : el.value;
    if (el.type === 'color') { v = v.toUpperCase(); el.parentNode.querySelector('code').textContent = v; }
    if (el.type === 'range') el.parentNode.querySelector('output').textContent = v + el.dataset.unit;
    setP(p, v); save(); broadcast(); if (onDesignChange) onDesignChange();
  });
  document.addEventListener('click', function (e) {
    var pos = e.target.closest('[data-pos]');
    if (pos) { $$('button', pos.parentNode).forEach(function (b) { b.setAttribute('aria-pressed', b === pos); }); setP(pos.parentNode.dataset.p, pos.dataset.pos); save(); broadcast(); if (onDesignChange) onDesignChange(); }
    var cp = e.target.closest('.copy');
    if (cp) { var pre = cp.dataset.copyTarget ? document.getElementById(cp.dataset.copyTarget) : cp.parentNode.querySelector('pre'); copy(pre.textContent); }
  });

  /* ================= router ================= */
  var main = $('[data-main]');
  function route() {
    closeMenu(); onDesignChange = null; thumbRO.disconnect();
    var fresh = main.cloneNode(false); main.replaceWith(fresh); main = fresh;
    var h = location.hash.replace(/^#\/?/, '').split('/');
    if (h[0] === 'p' && h[1] === 'wellness') { h[1] = BUILTIN_PROJECT; location.replace('#/' + h.join('/')); return; }
    var r = { nav: '' };
    if (!h[0]) { location.replace('#/p/' + BUILTIN_PROJECT); return; }
    if (h[0] === 'projects') { r.nav = h[1] ? 'folder-' + h[1] : 'projects'; renderSide(r); viewProjects(h[1]); }
    else if (h[0] === 'p' && h[1]) {
      var p = project(h[1]);
      if (!p) { renderSide(r); main.innerHTML = '<div class="page empty-state"><h1>Project not found</h1><p>It may be in another workspace or browser. <a href="#/projects">See all projects</a></p></div>'; return; }
      if (p.ws !== store.ws) { store.ws = p.ws; save(); }
      r.nav = 'p-' + p.id; renderSide(r);
      if (h[2] === 'd' && h[3]) viewDesign(p, h[3]);
      else if (h[2] === 'full') viewFull(p);
      else viewProject(p);
    }
    else if (h[0] === 'assets') { r.nav = 'assets'; renderSide(r); viewAssets(); }
    else if (h[0] === 'tokens') { r.nav = 'tokens'; renderSide(r); viewTokens(); }
    else if (h[0] === 'activity') { r.nav = 'activity'; renderSide(r); viewActivity(); }
    else if (h[0] === 'guide') { r.nav = 'guide'; renderSide(r); viewGuide(); }
    else { location.replace('#/p/' + BUILTIN_PROJECT); return; }
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  /* ================= views: projects ================= */
  function cardThumb(d) {
    if (d.builtIn) return liveFrame(onlyFor(d.sectionId), { title: d.title });
    if (d.files && d.files.length) return '<div style="position:absolute;inset:0" data-file-thumb="' + d.files[0] + '"></div>' + (d.files.length > 1 ? '<span class="count">' + d.files.length + ' variations</span>' : '');
    if (d.sectionId) return liveFrame(onlyFor(d.sectionId), { title: d.title });
    return '<div class="ph">' + ICON.image + '</div>';
  }
  function viewProjects(folderId) {
    var list = projectsIn(store.ws).filter(function (p) { return !folderId || p.folder === folderId; });
    var f = folderId ? folder(folderId) : null;
    main.innerHTML = '<div class="page"><header class="page__head"><div><p class="crumbs">' + esc(($('[data-ws-name]').textContent)) + '</p><h1>' + (f ? esc(f.name) : 'All projects') + '</h1><p class="muted">' + list.length + ' project' + (list.length === 1 ? '' : 's') + '</p></div>' +
      '<div class="head-actions"><button class="btn" type="button" data-act="new-project">' + ICON.plus + 'New project</button></div></header>' +
      '<div class="grid">' + list.map(function (p) {
        var ds = designsOf(p.id), first = ds[0];
        return '<article class="card project-card"><span class="pill" style="background:' + folder(p.folder).color + '22;color:#333">' + esc(folder(p.folder).name) + '</span><div class="card__thumb">' + (first ? cardThumb(first) : '<div class="ph">' + ICON.image + '</div>') + '</div>' +
          '<div class="card__body"><span class="card__icon">' + ICON.section + '</span><div class="card__text"><a class="card__title" href="#/p/' + p.id + '">' + esc(p.name) + '</a><div class="card__meta">' + ds.length + ' design' + (ds.length === 1 ? '' : 's') + (p.builtIn ? ' · theme sections' : '') + '</div></div></div></article>';
      }).join('') + '<button class="add-card" type="button" data-act="new-project">' + ICON.plus + '<b>New project</b><span>Group designs for a release, a page or a client</span></button></div></div>';
    $$('[data-act="new-project"]', main).forEach(function (b) { b.addEventListener('click', newProject); });
    wireFrames(main);
  }

  /* ================= views: one project (design grid) ================= */
  var filters = { type: 'all', group: 'all', q: '' };
  function viewProject(p) {
    var all = designsOf(p.id);
    var counts = { all: all.length, 'new-section': all.filter(function (d) { return d.type === 'new-section'; }).length, improvement: all.filter(function (d) { return d.type === 'improvement'; }).length };
    var groups = all.map(function (d) { return d.group; }).filter(function (g, i, a) { return g && a.indexOf(g) === i; });
    main.innerHTML = '<div class="page" data-dropzone><header class="page__head"><div><p class="crumbs"><a href="#/projects">Projects</a> / <a href="#/projects/' + p.folder + '">' + esc(folder(p.folder).name) + '</a></p><h1>' + esc(p.name) + '</h1><p class="muted">' + (p.builtIn ? 'Theme sections from the section chats, plus anything you add.' : 'Add design files and notes for developers.') + '</p></div>' +
      '<div class="head-actions"><label class="search">' + ICON.search + '<input type="search" placeholder="Search designs" aria-label="Search designs" data-q value="' + esc(filters.q) + '"></label>' +
      (p.builtIn ? '<a class="btn btn--ghost" href="#/p/' + p.id + '/full">Full store preview</a>' : '') +
      '<button class="btn" type="button" data-act="add">' + ICON.plus + 'Add design</button>' +
      '<button class="btn btn--ghost" type="button" data-act="more" aria-label="Project options" aria-haspopup="menu" aria-expanded="false">•••</button></div></header>' +
      '<div class="toolbar" role="group" aria-label="Filter designs">' +
      '<button class="chip" type="button" data-type="all" aria-pressed="' + (filters.type === 'all') + '">All <b>' + counts.all + '</b></button>' +
      '<button class="chip" type="button" data-type="new-section" aria-pressed="' + (filters.type === 'new-section') + '">' + ICON.section + 'New section <b>' + counts['new-section'] + '</b></button>' +
      '<button class="chip" type="button" data-type="improvement" aria-pressed="' + (filters.type === 'improvement') + '">' + ICON.improve + 'Improvement <b>' + counts.improvement + '</b></button>' +
      '<select class="select-sm" data-group aria-label="Group"><option value="all">All groups</option>' + groups.map(function (g) { return '<option' + (filters.group === g ? ' selected' : '') + '>' + esc(g) + '</option>'; }).join('') + '</select>' +
      '<span class="count-all" data-count></span></div><div class="grid" data-grid></div></div>';

    function drawGrid() {
      var q = filters.q.toLowerCase();
      var list = all.filter(function (d) { return (filters.type === 'all' || d.type === filters.type) && (filters.group === 'all' || d.group === filters.group) && (!q || (d.title + ' ' + d.group + ' ' + (d.notes || '')).toLowerCase().indexOf(q) > -1); });
      $('[data-count]', main).textContent = list.length + ' of ' + all.length + ' designs';
      var grid = $('[data-grid]', main);
      thumbRO.disconnect();
      grid.innerHTML = '<button class="add-card" type="button" data-act="add">' + ICON.upload + '<b>Add design files</b><span>Drop images or PDFs anywhere on this page</span></button>' +
        list.map(function (d) {
          return '<article class="card"><span class="pill pill--' + d.status.replace(' ', '-') + '">' + esc(d.status) + '</span><div class="card__thumb">' + cardThumb(d) + '</div>' +
            '<div class="card__body"><span class="card__icon' + (d.type === 'improvement' ? ' is-improvement' : '') + '">' + (d.type === 'improvement' ? ICON.improve : ICON.section) + '</span>' +
            '<div class="card__text"><a class="card__title" href="#/p/' + p.id + '/d/' + d.id + '">' + esc(d.title) + '</a><div class="card__meta">' + esc(d.group || 'No group') + ' · Edited ' + timeAgo(d.updatedAt) + ' by ' + esc(d.by) + '</div></div>' +
            '<button class="icon-only card__more" type="button" data-more="' + d.id + '" aria-label="Options for ' + esc(d.title) + '" aria-haspopup="menu" aria-expanded="false">⋯</button></div></article>';
        }).join('') + (list.length ? '' : '<p class="muted" style="grid-column:1/-1">No designs match these filters.</p>');
      wireFrames(grid);
    }
    drawGrid();

    main.addEventListener('click', function (e) {
      var t;
      if ((t = e.target.closest('[data-type]'))) { filters.type = t.dataset.type; $$('[data-type]', main).forEach(function (b) { b.setAttribute('aria-pressed', b === t); }); drawGrid(); }
      if (e.target.closest('[data-act="add"]')) openDesignDialog({ projectId: p.id });
      if ((t = e.target.closest('[data-act="more"]'))) projectMenu(t, p);
      if ((t = e.target.closest('[data-more]'))) designMenu(t, p, design(p.id, t.dataset.more));
    });
    $('[data-group]', main).addEventListener('change', function (e) { filters.group = e.target.value; drawGrid(); });
    $('[data-q]', main).addEventListener('input', function (e) { filters.q = e.target.value; drawGrid(); });
    wireDrop($('[data-dropzone]', main), function (files) { openDesignDialog({ projectId: p.id, files: files }); });
  }
  function projectMenu(btn, p) {
    var items = [];
    if (!p.builtIn) items.push({ label: 'Rename project', run: function () { ask('Rename project', [{ name: 'name', label: 'Project name', value: p.name }]).then(function (v) { if (v && v.name) { p.name = v.name; save(); route(); } }); } });
    if (!p.builtIn) items.push({ label: 'Move to folder…', run: function () { ask('Move to folder', [{ name: 'folder', label: 'Folder', type: 'select', value: p.folder, options: FOLDERS.map(function (f) { return [f.id, f.name]; }) }], 'Move').then(function (v) { if (v) { p.folder = v.folder; save(); route(); } }); } });
    items.push({ label: 'Export designs (file)', run: function () { exportProject(p); } });
    items.push({ label: 'Import designs from file…', run: function () { importInto(p); } });
    if (!p.builtIn) items.push('-', { label: 'Delete project', danger: true, run: function () { deleteProject(p); } });
    showMenu(btn, items);
  }
  function designMenu(btn, p, d) {
    var items = [{ label: 'Open', run: function () { location.hash = '#/p/' + p.id + '/d/' + d.id; } }];
    if (d.builtIn) items.push({ label: 'Add an improvement for this section', run: function () { openDesignDialog({ projectId: p.id, sectionId: d.sectionId, type: 'improvement', group: d.group, title: d.title + ': ' }); } });
    else {
      items.push({ label: 'Edit details', run: function () { openDesignDialog({ projectId: p.id, design: d }); } });
      items.push({ label: 'Duplicate', run: function () { var c = clone(d); c.id = uid('d'); c.title += ' (copy)'; c.updatedAt = nowIso(); c.by = store.me; store.designs.push(c); save(); route(); } });
      items.push('-', { label: 'Delete design', danger: true, run: function () { deleteDesign(d); } });
    }
    showMenu(btn, items);
  }
  function deleteDesign(d) {
    if (!confirm('Delete "' + d.title + '" and its files from this browser? This cannot be undone.')) return;
    store.designs = store.designs.filter(function (x) { return x.id !== d.id; });
    (d.files || []).forEach(function (f) { idb.del(f); });
    log('Deleted design "' + d.title + '"'); save();
    location.hash = '#/p/' + d.projectId; route();
  }
  function deleteProject(p) {
    var ds = store.designs.filter(function (d) { return d.projectId === p.id; });
    if (!confirm('Delete project "' + p.name + '" and its ' + ds.length + ' design(s) from this browser? This cannot be undone.')) return;
    ds.forEach(function (d) { (d.files || []).forEach(function (f) { idb.del(f); }); });
    store.designs = store.designs.filter(function (d) { return d.projectId !== p.id; });
    store.projects = store.projects.filter(function (x) { return x.id !== p.id; });
    log('Deleted project "' + p.name + '"'); save(); location.hash = '#/projects';
  }

  /* drag & drop */
  function wireDrop(el, onFiles) {
    if (!el) return;
    var n = 0;
    el.addEventListener('dragenter', function (e) { if (hasFiles(e)) { n++; el.classList.add('is-over'); } });
    el.addEventListener('dragleave', function () { if (--n <= 0) { n = 0; el.classList.remove('is-over'); } });
    el.addEventListener('dragover', function (e) { if (hasFiles(e)) e.preventDefault(); });
    el.addEventListener('drop', function (e) { if (!hasFiles(e)) return; e.preventDefault(); n = 0; el.classList.remove('is-over'); onFiles(Array.prototype.slice.call(e.dataTransfer.files)); });
  }
  function hasFiles(e) { return e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types, 'Files') > -1; }
  var ACCEPT = /^(image\/|application\/pdf)/;

  /* ================= add / edit design dialog ================= */
  var dlg = $('[data-dlg-design]'), form = $('[data-design-form]'), pending = [], dlgCtx = null;
  var F = function (n) { return form.elements[n]; };
  $('[data-group-select]').innerHTML = GROUP_OPTIONS.map(function (g) { return '<option>' + esc(g) + '</option>'; }).join('');
  $('[data-section-select]').innerHTML = '<option value="">None</option>' + D.sections.map(function (s) { return '<option value="' + s.id + '">' + esc(s.name) + '</option>'; }).join('');
  function drawPending() {
    $('[data-file-list]').innerHTML = pending.map(function (f, i) {
      return '<span class="f">' + (f.type.indexOf('image/') === 0 ? '<img src="' + (f._url || (f._url = URL.createObjectURL(f))) + '" alt="">' : '<b style="padding:0 6px">PDF</b>') + '<span>' + esc(f.name) + '</span><button class="icon-only" type="button" data-rm="' + i + '" aria-label="Remove ' + esc(f.name) + '">✕</button></span>';
    }).join('');
  }
  function addPending(files) {
    var bad = 0;
    files.forEach(function (f) { if (ACCEPT.test(f.type)) pending.push(f); else bad++; });
    if (bad) toast(bad + ' file(s) skipped: only images and PDFs.');
    drawPending();
    if (!F('title').value && pending[0]) { var t = pending[0].name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim(); F('title').value = t.charAt(0).toUpperCase() + t.slice(1); }
  }
  $('[data-files]').addEventListener('change', function (e) { addPending(Array.prototype.slice.call(e.target.files)); e.target.value = ''; });
  $('[data-file-list]').addEventListener('click', function (e) { var b = e.target.closest('[data-rm]'); if (b) { pending.splice(+b.dataset.rm, 1); drawPending(); } });
  wireDrop($('[data-drop]'), addPending);
  function openDesignDialog(ctx) {
    dlgCtx = ctx; pending = [];
    var d = ctx.design;
    $('[data-dlg-title]').textContent = d ? 'Edit design' : 'Add design';
    $('[data-dlg-save]').textContent = d ? 'Save changes' : 'Add design';
    F('title').value = d ? d.title : (ctx.title || '');
    F('type').value = d ? d.type : (ctx.type || 'new-section');
    F('status').value = d ? d.status : 'Planned';
    F('group').value = d ? (d.group || 'Other') : (ctx.group || GROUP_OPTIONS[0]);
    F('sectionId').value = d ? (d.sectionId || '') : (ctx.sectionId || '');
    F('notes').value = d ? (d.notes || '') : '';
    if (ctx.files) addPending(ctx.files); else drawPending();
    dlg.returnValue = '';
    dlg.showModal();
    if (!ctx.title) F('title').focus();
  }
  dlg.addEventListener('close', function () {
    if (dlg.returnValue !== 'save') return;
    var ctx = dlgCtx, d = ctx.design, isNew = !d;
    if (isNew) d = { id: uid('d'), projectId: ctx.projectId, files: [], createdAt: nowIso() };
    d.title = F('title').value.trim() || 'Untitled design';
    d.type = F('type').value; d.status = F('status').value; d.group = F('group').value; d.sectionId = F('sectionId').value; d.notes = F('notes').value.trim();
    d.updatedAt = nowIso(); d.by = store.me;
    var saves = pending.map(function (f) {
      var id = uid('f'); d.files.push(id);
      return idb.put({ id: id, name: f.name, mime: f.type, blob: f, designId: d.id, projectId: d.projectId, added: nowIso() });
    });
    if (isNew) store.designs.push(d);
    log((isNew ? 'Added design "' : 'Updated design "') + d.title + '"' + (pending.length ? ' with ' + pending.length + ' file(s)' : ''));
    save();
    Promise.all(saves).then(function () {
      toast(isNew ? 'Design added' : 'Saved');
      var target = '#/p/' + d.projectId + '/d/' + d.id;
      if (location.hash === target) route(); else location.hash = target;
    }).catch(function () { toast('Could not store the files in this browser (storage may be full or blocked).'); });
  });
  form.addEventListener('submit', function (e) { if (e.submitter && e.submitter.value === 'cancel') return; if (!F('title').value.trim()) { e.preventDefault(); F('title').focus(); } });

  /* ================= views: design detail ================= */
  var device = 'desktop';
  function deviceSeg() {
    return '<div class="seg" role="group" aria-label="Device width">' + [['desktop', 'Desktop'], ['tablet', 'Tablet'], ['mobile', 'Mobile 360']].map(function (o) { return '<button type="button" data-device="' + o[0] + '" aria-pressed="' + (device === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>';
  }
  function syncSeg(kind, val) { $$('[data-' + kind + ']', main).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset[kind] === val); }); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-device]');
    if (b && main.contains(b)) { device = b.dataset.device; syncSeg('device', device); $$('.stage__frame', main).forEach(function (st) { st.dataset.device = device; }); }
  });
  function specHtml(s) {
    function rows(list) {
      if (!list.length) return '';
      return '<table class="table"><tr><th>Setting</th><th>id</th><th>Type</th><th>Default</th><th>Notes</th></tr>' + list.map(function (r) {
        return '<tr>' + r.map(function (c, i) { return '<td' + (c === 'TBD' ? ' class="tbd"' : '') + '>' + (i === 2 && c !== '—' && c !== 'TBD' ? '<code>' + esc(c) + '</code>' : esc(c)) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</table>';
    }
    return '<div class="spec"><h3>' + esc(s.name) + ' <span class="pill pill--' + s.status.replace(' ', '-') + '">' + s.status + '</span></h3>' +
      '<div class="spec__meta"><span>File: <code>' + esc(s.file) + '</code></span><span>Owner: ' + esc(s.owner) + '</span></div><p>' + esc(s.layout) + '</p>' + (s.notes ? '<p class="muted">' + esc(s.notes) + '</p>' : '') +
      '<h4>Settings</h4>' + (rows(s.settings) || '<p>None.</p>') + '<h4>Blocks</h4>' +
      (s.blocks.length ? s.blocks.map(function (b) { return '<p><b>' + esc(b.name) + '</b>' + (b.max ? ' <span class="muted">(max ' + b.max + ')</span>' : '') + '</p>' + rows(b.settings); }).join('') : '<p>None planned.</p>') + '</div>';
  }
  function tabsHtml(tabs, active) { return '<div class="tabs" role="tablist">' + tabs.map(function (t) { return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (t[0] === active) + '">' + t[1] + '</button>'; }).join('') + '</div>'; }
  function wireTabs(root, renderers) {
    function show(name) { $$('[data-tab]', root).forEach(function (b) { b.setAttribute('aria-selected', b.dataset.tab === name); }); $('.panel__body', root).innerHTML = renderers[name](); }
    root.addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) show(b.dataset.tab); });
    show($('[data-tab][aria-selected="true"]', root).dataset.tab);
  }
  function barHtml(p, title, pill, extra) {
    return '<div class="detail__bar"><a class="btn btn--ghost btn--sm" href="#/p/' + p.id + '" aria-label="Back to ' + esc(p.name) + '">←</a><div><p class="crumbs"><a href="#/projects">Projects</a> / <a href="#/p/' + p.id + '">' + esc(p.name) + '</a></p><h1>' + esc(title) + (pill ? ' <span class="pill pill--' + pill.replace(' ', '-') + '">' + esc(pill) + '</span>' : '') + '</h1></div><span class="spacer"></span>' + (extra || '') + '</div>';
  }

  function viewDesign(p, did) {
    var d = design(p.id, did);
    if (!d) { main.innerHTML = '<div class="page empty-state"><h1>Design not found</h1><p><a href="#/p/' + p.id + '">Back to ' + esc(p.name) + '</a></p></div>'; return; }
    if (d.builtIn) return viewSectionDesign(p, d);
    return viewFileDesign(p, d);
  }

  /* a theme section: variations + live customise */
  function viewSectionDesign(p, d) {
    var s = section(d.sectionId), sid = s.id, only = onlyFor(sid);
    var related = store.designs.filter(function (x) { return x.sectionId === sid; });
    main.innerHTML = '<div class="detail">' + barHtml(p, d.title, d.status, deviceSeg() + '<button class="btn btn--ghost" type="button" data-act="improve">' + ICON.plus + 'Add improvement</button><button class="btn" type="button" data-act="share">' + ICON.share + 'Share link</button>') +
      '<div class="detail__cols"><aside class="vars" aria-label="Variations" data-vars></aside>' +
      '<div class="stage"><div class="stage__frame" data-device="' + device + '">' + liveFrame(only, { cls: 'stage-frame', title: d.title + ' preview' }) + '</div></div>' +
      '<aside class="panel">' + tabsHtml([['custom', 'Customise'], ['spec', 'Spec'], ['notes', 'Notes']], 'custom') + '<div class="panel__body"></div></aside></div></div>';

    function drawVars() {
      var presets = (PRESETS[sid] || []).map(function (pr) { return { name: pr[0], desc: pr[1], values: presetValues(sid, pr[2]) }; });
      var mine = store.variations.filter(function (v) { return v.sectionId === sid; });
      var html = '<h2>Variations</h2>' + presets.concat(mine).map(function (v) {
        return '<button type="button" class="var" data-var="' + esc(v.id || v.name) + '" aria-pressed="' + isActive(v.values) + '"><span class="var__thumb">' + liveFrame(only, { preset: v.values, title: v.name }) + '</span><b>' + esc(v.name) + '</b>' + (v.desc ? '<small>' + esc(v.desc) + '</small>' : '') + (v.id ? '<small>Saved by ' + esc(v.by) + '</small>' : '') + '</button>' +
          (v.id ? '<button class="icon-only var__del" type="button" data-del-var="' + v.id + '" aria-label="Delete variation ' + esc(v.name) + '" style="margin:-44px 6px 0 auto;position:relative">✕</button>' : '');
      }).join('') +
        (SEC_GROUP[sid] ? '<button class="btn btn--ghost btn--sm" type="button" data-act="save-var">' + ICON.plus + 'Save current as variation</button>' : '') +
        (related.length ? '<h2>Uploaded designs</h2>' + related.map(function (x) { return '<a class="var" href="#/p/' + x.projectId + '/d/' + x.id + '" style="text-decoration:none;color:inherit"><span class="var__thumb">' + (x.files[0] ? '<span style="position:absolute;inset:0" data-file-thumb="' + x.files[0] + '"></span>' : '') + '</span><b>' + esc(x.title) + '</b><small>' + (x.type === 'improvement' ? 'Improvement' : 'New section') + ' · ' + esc(x.by) + '</small></a>'; }).join('') : '');
      var box = $('[data-vars]', main); thumbRO.disconnect(); box.innerHTML = html; wireFrames(box);
      $$('.var', box).forEach(function (el) { el._values = (presets.concat(mine).filter(function (v) { return (v.id || v.name) === el.dataset.var; })[0] || {}).values; });
    }
    function markVars() { $$('[data-var]', main).forEach(function (el) { if (el._values) el.setAttribute('aria-pressed', isActive(el._values)); }); }
    onDesignChange = markVars;
    drawVars();
    wireFrames($('.stage', main));
    wireTabs($('.panel', main), {
      custom: function () {
        var g = SEC_GROUP[sid];
        return (g ? groupHtml(g, true) : '<p class="note">The section plan has no live options for this section yet. You can still change the brand tokens.</p>') + groupHtml('tokens', !g) +
          '<p class="note">Changes apply to the whole theme and are saved in this browser. Use <b>Share link</b> to send exactly what you see.</p>';
      },
      spec: function () { return specHtml(s); },
      notes: function () { return '<label class="field"><span>Notes for developers about ' + esc(s.name) + '</span><textarea rows="10" data-notes placeholder="What should change? Spacing, colours, behaviour, copy…">' + esc(store.notes[sid] || '') + '</textarea></label><p class="note">Saved in this browser. Add an improvement with files to share it through Export.</p>'; }
    });
    main.addEventListener('input', function (e) { if (e.target.matches('[data-notes]')) { store.notes[sid] = e.target.value; save(); } });
    main.addEventListener('click', function (e) {
      var v = e.target.closest('[data-var]');
      if (v && v._values) { applyValues(store.design, v._values); save(); broadcast(); markVars(); $('.panel [data-tab="custom"]', main).click(); }
      var del = e.target.closest('[data-del-var]');
      if (del) { store.variations = store.variations.filter(function (x) { return x.id !== del.dataset.delVar; }); save(); drawVars(); }
      if (e.target.closest('[data-act="save-var"]')) {
        ask('Save variation', [{ name: 'name', label: 'Variation name', value: '' }]).then(function (r) {
          if (!r || !r.name) return; var g = SEC_GROUP[sid], vals = {}; vals[g] = clone(store.design[g]);
          store.variations.push({ id: uid('v'), sectionId: sid, name: r.name, values: vals, by: store.me, at: nowIso() }); log('Saved variation "' + r.name + '" for ' + s.name); save(); drawVars(); toast('Variation saved');
        });
      }
      if (e.target.closest('[data-act="share"]')) copy(shareLink(), 'Share link copied. It opens this design with your exact choices.');
      if (e.target.closest('[data-act="improve"]')) openDesignDialog({ projectId: p.id, sectionId: sid, type: 'improvement', group: s.owner, title: s.name + ': ' });
    });
  }

  /* an uploaded design: files as variations + details */
  function viewFileDesign(p, d) {
    var sel = 0;
    var s = d.sectionId ? section(d.sectionId) : null;
    main.innerHTML = '<div class="detail">' + barHtml(p, d.title, d.status, '<span data-device-wrap hidden>' + deviceSeg() + '</span><button class="btn btn--ghost" type="button" data-act="add-files">' + ICON.upload + 'Add files</button><button class="btn btn--ghost" type="button" data-act="edit">Edit details</button>') +
      '<div class="detail__cols"><aside class="vars" aria-label="Variations" data-vars></aside><div class="stage"><div class="stage__frame" data-stage data-device="' + device + '"></div></div>' +
      '<aside class="panel">' + tabsHtml([['details', 'Details']].concat(s ? [['spec', 'Linked section']] : []), 'details') + '<div class="panel__body"></div></aside></div>' +
      '<input type="file" accept="image/*,.pdf" multiple hidden data-more-files></div>';
    var items = d.files.map(function (f, i) { return { kind: 'file', id: f, name: 'Variation ' + (i + 1) }; });
    if (s) items.push({ kind: 'live', name: 'Live: ' + s.name });
    function drawVars() {
      var box = $('[data-vars]', main);
      box.innerHTML = '<h2>Variations</h2>' + (items.length ? items.map(function (it, i) {
        return '<button type="button" class="var" data-sel="' + i + '" aria-pressed="' + (i === sel) + '"><span class="var__thumb">' + (it.kind === 'file' ? '<span style="position:absolute;inset:0" data-file-thumb="' + it.id + '"></span>' : liveFrame(onlyFor(s.id), { title: it.name })) + '</span><b data-fname="' + i + '">' + esc(it.name) + '</b></button>';
      }).join('') : '<p class="note">No files yet. Use <b>Add files</b> or drop images here.</p>');
      thumbRO.disconnect(); wireFrames(box);
      items.forEach(function (it, i) { if (it.kind === 'file') fileUrl(it.id).then(function (u) { var b = $('[data-fname="' + i + '"]', box); if (u && b) b.textContent = u.name; }); });
    }
    function drawStage() {
      var st = $('[data-stage]', main), it = items[sel];
      $('[data-device-wrap]', main).hidden = !(it && it.kind === 'live');
      if (!it) { st.innerHTML = '<label class="add-card" style="width:100%;max-width:520px">' + ICON.upload + '<b>Add design files</b><span>Drop images or PDFs here</span><input type="file" accept="image/*,.pdf" multiple hidden data-stage-files></label>'; return; }
      if (it.kind === 'live') { st.innerHTML = liveFrame(onlyFor(s.id), { cls: 'stage-frame', title: s.name + ' preview' }); wireFrames(st); return; }
      st.innerHTML = '';
      fileUrl(it.id).then(function (u) {
        if (!u) { st.innerHTML = '<p class="note">This file is not stored in this browser.</p>'; return; }
        st.innerHTML = u.mime.indexOf('image/') === 0 ? '<img class="stage__img" src="' + u.url + '" alt="' + esc(d.title + ', ' + u.name) + '">' : '<iframe class="stage__pdf" src="' + u.url + '" title="' + esc(u.name) + '"></iframe>';
      });
    }
    drawVars(); drawStage();
    wireTabs($('.panel', main), {
      details: function () {
        return '<div class="spec__meta"><span>Type: <b>' + (d.type === 'improvement' ? 'Improvement' : 'New section') + '</b></span><span>Group: <b>' + esc(d.group || '—') + '</b></span><span>Linked section: <b>' + (s ? esc(s.name) : 'None') + '</b></span><span>Added by ' + esc(d.by) + ' · ' + timeAgo(d.updatedAt) + '</span></div>' +
          '<label class="field"><span>Notes for developers</span><textarea rows="10" data-dnotes>' + esc(d.notes || '') + '</textarea></label>' +
          '<p class="note">Saved in this browser. To share files with developers, use the project menu → <b>Export designs</b>.</p>' +
          '<button class="btn btn--ghost btn--sm" type="button" data-act="delete" style="color:var(--bad);justify-self:start">Delete design</button>';
      },
      spec: function () { return s ? specHtml(s) + '<a class="btn btn--ghost btn--sm" href="#/p/' + BUILTIN_PROJECT + '/d/sec-' + s.id + '">Open section →</a>' : ''; }
    });
    function addFiles(files) {
      files = files.filter(function (f) { return ACCEPT.test(f.type); });
      if (!files.length) return toast('Only images and PDFs can be added.');
      Promise.all(files.map(function (f) { var id = uid('f'); d.files.push(id); return idb.put({ id: id, name: f.name, mime: f.type, blob: f, designId: d.id, projectId: d.projectId, added: nowIso() }); }))
        .then(function () { d.updatedAt = nowIso(); d.by = store.me; log('Added ' + files.length + ' file(s) to "' + d.title + '"'); save(); route(); toast('Files added'); });
    }
    main.addEventListener('click', function (e) {
      var v = e.target.closest('[data-sel]');
      if (v) { sel = +v.dataset.sel; $$('[data-sel]', main).forEach(function (b) { b.setAttribute('aria-pressed', b === v); }); drawStage(); }
      if (e.target.closest('[data-act="edit"]')) openDesignDialog({ projectId: p.id, design: d });
      if (e.target.closest('[data-act="add-files"]')) $('[data-more-files]', main).click();
      if (e.target.closest('[data-act="delete"]')) deleteDesign(d);
    });
    main.addEventListener('change', function (e) { if (e.target.matches('[data-more-files], [data-stage-files]')) addFiles(Array.prototype.slice.call(e.target.files)); });
    main.addEventListener('input', function (e) { if (e.target.matches('[data-dnotes]')) { d.notes = e.target.value; d.updatedAt = nowIso(); save(); } });
    wireDrop($('.detail', main), addFiles);
  }

  /* whole store with every option */
  function viewFull(p) {
    main.innerHTML = '<div class="detail">' + barHtml(p, 'Full store preview', '', '<div class="seg" role="group" aria-label="Page"><button type="button" data-page="home" aria-pressed="' + (store.design.page === 'home') + '">Home</button><button type="button" data-page="product" aria-pressed="' + (store.design.page === 'product') + '">Product page</button></div>' + deviceSeg() +
      '<label class="chip"><input type="checkbox" data-labels' + (store.design.labelsFull !== false ? ' checked' : '') + '> Section labels</label><button class="btn" type="button" data-act="share">' + ICON.share + 'Share link</button>') +
      '<div class="detail__cols" style="grid-template-columns:1fr 330px"><div class="stage"><div class="stage__frame" data-device="' + device + '">' + liveFrame(null, { cls: 'stage-frame', title: 'Storefront preview', labels: store.design.labelsFull !== false }) + '</div></div>' +
      '<aside class="panel"><div class="panel__body"><p class="note">Every option in one place. Click a dark label in the preview to open that section.</p>' +
      ['tokens', 'sections', 'announcement', 'header', 'hero', 'iwt', 'fc', 'benefits', 'story', 'testimonials', 'faq', 'footer'].map(function (k, i) { return groupHtml(k, i === 0); }).join('') + '</div></aside></div></div>';
    wireFrames($('.stage', main));
    var frame = $('.stage-frame', main);
    main.addEventListener('click', function (e) {
      var b = e.target.closest('[data-page]');
      if (b) { store.design.page = b.dataset.page; save(); syncSeg('page', b.dataset.page); broadcast(); }
      if (e.target.closest('[data-act="share"]')) copy(shareLink(), 'Share link copied.');
    });
    $('[data-labels]', main).addEventListener('change', function (e) { store.design.labelsFull = e.target.checked; frame.dataset.labels = e.target.checked ? '1' : '0'; save(); post(frame); });
  }

  /* ================= views: library pages ================= */
  function viewAssets() {
    var mine = store.designs.filter(function (d) { var pr = project(d.projectId); return pr && pr.ws === store.ws; });
    main.innerHTML = '<div class="page"><header class="page__head"><div><p class="crumbs">Library</p><h1>Asset library</h1><p class="muted">Every file uploaded to designs in this workspace, kept in this browser.</p></div></header><div class="assets" data-assets></div></div>';
    var box = $('[data-assets]', main);
    var files = [];
    mine.forEach(function (d) { d.files.forEach(function (f) { files.push({ id: f, d: d }); }); });
    if (!files.length) { box.outerHTML = '<div class="empty-state"><p>No files yet. Open a project and choose <b>Add design</b>.</p></div>'; return; }
    box.innerHTML = files.map(function (f) { return '<div class="asset"><a class="asset__img" href="#/p/' + f.d.projectId + '/d/' + f.d.id + '" data-file-thumb="' + f.id + '" aria-label="Open ' + esc(f.d.title) + '"></a><div class="asset__info"><b data-aname="' + f.id + '">File</b><span class="muted">' + esc(f.d.title) + '</span><a href="#" data-dl="' + f.id + '">Download</a></div></div>'; }).join('');
    wireFrames(box);
    files.forEach(function (f) { fileUrl(f.id).then(function (u) { var b = $('[data-aname="' + f.id + '"]', box); if (u && b) b.textContent = u.name; }); });
    box.addEventListener('click', function (e) { var a = e.target.closest('[data-dl]'); if (!a) return; e.preventDefault(); fileUrl(a.dataset.dl).then(function (u) { if (!u) return; var l = document.createElement('a'); l.href = u.url; l.download = u.name; l.click(); }); });
  }

  function lum(hex) {
    var c = hex.replace('#', ''); if (c.length === 3) c = c.split('').map(function (x) { return x + x; }).join('');
    return [0, 2, 4].map(function (i) { var v = parseInt(c.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce(function (a, v, i) { return a + v * [0.2126, 0.7152, 0.0722][i]; }, 0);
  }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function tokenValue(tk) {
    var t = store.design.tokens;
    if (tk.key === 'radius') return t.radius + 'px';
    if (tk.key === 'headingFont') return '"' + t.headingFont + '", Georgia, serif';
    if (tk.key === 'bodyFont') return '"' + t.bodyFont + '", system-ui, sans-serif';
    return t[tk.key];
  }
  function viewTokens() {
    main.innerHTML = '<div class="page doc"><header class="page__head"><div><p class="crumbs">Library</p><h1>Design tokens</h1></div><div class="head-actions"><button class="btn btn--ghost" type="button" data-reset>Reset to placeholders</button></div></header>' +
      '<p class="callout warn"><b>Placeholders.</b> Not the final brand values yet. They become final when the brand owner confirms them. Edit them below and see the result on any design.</p>' +
      '<p>Defined once in <code>assets/theme.css</code> under <code>:root</code>. Sections use the CSS variables, never raw hex.</p>' +
      '<div style="max-width:420px">' + groupHtml('tokens', true) + '</div><div data-token-out></div></div>';
    function out() {
      var t = store.design.tokens;
      var pairs = [['Body text on background', t.text, t.bg], ['Muted text on background', t.muted, t.bg], ['Body text on surface', t.text, t.surface], ['White text on primary (buttons)', '#FFFFFF', t.primary], ['Primary links on background', t.primary, t.bg], ['Text on accent (badges)', t.text, t.accent]];
      $('[data-token-out]', main).innerHTML = '<table class="table"><tr><th>Token</th><th>Current value</th><th>Placeholder</th><th>Use</th></tr>' + D.tokens.map(function (tk) { var v = tokenValue(tk); return '<tr><td><code>' + tk.name + '</code></td><td>' + (tk.name.indexOf('--color') === 0 ? '<span class="sw" style="background:' + v + '"></span>' : '') + esc(v) + '</td><td>' + esc(tk.value) + '</td><td>' + esc(tk.use) + '</td></tr>'; }).join('') + '</table>' +
        '<h2>Contrast checks</h2><p>Text must reach at least <b>4.5 : 1</b> against its background (WCAG AA).</p><table class="table"><tr><th>Pair</th><th>Sample</th><th>Ratio</th><th>AA</th></tr>' + pairs.map(function (p) { var r = ratio(p[1], p[2]); return '<tr><td>' + p[0] + '</td><td><span class="sample" style="color:' + p[1] + ';background:' + p[2] + '">Aa Sample</span></td><td>' + r.toFixed(2) + ' : 1</td><td class="' + (r >= 4.5 ? 'ok">Pass' : 'bad">Fail') + '</td></tr>'; }).join('') + '</table>' +
        '<h2>Copy for <code>assets/theme.css</code></h2><div class="code"><button class="copy" type="button" data-copy-target="css-out">Copy</button><pre id="css-out">/* assets/theme.css (PLACEHOLDER values until the brand is confirmed) */\n:root {\n' + D.tokens.map(function (tk) { return '  ' + tk.name + ': ' + esc(tokenValue(tk)) + ';'; }).join('\n') + '\n}</pre></div>' +
        '<h2>All design choices (JSON)</h2><p>Every option chosen in this browser, for a developer to turn into section defaults.</p><div class="code"><button class="copy" type="button" data-copy-target="json-out">Copy</button><pre id="json-out">' + esc(JSON.stringify(Object.assign({}, store.design, { page: undefined, labels: undefined, labelsFull: undefined }), null, 2)) + '</pre></div>';
    }
    out(); onDesignChange = out;
    $('[data-reset]', main).addEventListener('click', function () { store.design.tokens = clone(DEFAULTS.tokens); save(); route(); toast('Tokens reset to the placeholders'); });
  }

  function viewActivity() {
    var rows = D.log.map(function (r) { return { at: r[0], text: r[1] + ': ' + r[2], by: r[3] }; }).concat(store.activity).sort(function (a, b) { return a.at < b.at ? 1 : -1; });
    main.innerHTML = '<div class="page doc"><header class="page__head"><div><p class="crumbs">Library</p><h1>Activity</h1><p class="muted">Design decisions and changes, newest first. Entries from this browser are marked.</p></div></header>' +
      '<table class="table"><tr><th>When</th><th>What</th><th>By</th></tr>' + rows.map(function (r) { return '<tr><td style="white-space:nowrap">' + (r.at.length === 10 ? r.at : timeAgo(r.at)) + '</td><td>' + esc(r.text) + '</td><td>' + esc(r.by) + '</td></tr>'; }).join('') + '</table></div>';
  }

  function viewGuide() {
    main.innerHTML = ''; main.appendChild(document.getElementById('tpl-guide').content.cloneNode(true));
    function table(head, data) { return '<tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' + data.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join(''); }
    $('[data-owner-table]', main).innerHTML = table(['Chat', 'Sections'], Object.keys(D.owners).map(function (k) { return [k, D.owners[k]]; }));
    $('[data-shared-table]', main).innerHTML = table(['Item', 'File / place', 'Used by', 'To decide'], D.shared);
  }

  /* ================= export / import ================= */
  function blobToDataUrl(b) { return new Promise(function (res) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.readAsDataURL(b); }); }
  function exportProject(p) {
    var ds = store.designs.filter(function (d) { return d.projectId === p.id; });
    var ids = []; ds.forEach(function (d) { ids = ids.concat(d.files); });
    Promise.all(ids.map(function (id) { return idb.get(id).then(function (f) { return f ? blobToDataUrl(f.blob).then(function (u) { return { id: f.id, name: f.name, mime: f.mime, dataUrl: u }; }) : null; }); })).then(function (files) {
      var data = { format: 'wellness-handoff', version: 1, exportedAt: nowIso(), by: store.me, project: { name: p.name, folder: p.folder, builtIn: !!p.builtIn }, designs: ds, variations: p.builtIn ? store.variations : [], notes: p.builtIn ? store.notes : {}, design: p.builtIn ? store.design : null, files: files.filter(Boolean) };
      download(p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-designs.json', JSON.stringify(data));
      toast(ds.length + ' design(s) exported. Commit the file to docs/projects/ or send it.');
    });
  }
  function importInto(p) {
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = function () {
      var file = inp.files[0]; if (!file) return;
      file.text().then(function (txt) {
        var data; try { data = JSON.parse(txt); } catch (e) { return toast('That file is not a handoff export.'); }
        if (data.format !== 'wellness-handoff') return toast('That file is not a handoff export.');
        var map = {};
        var puts = (data.files || []).map(function (f) { var id = uid('f'); map[f.id] = id; return fetch(f.dataUrl).then(function (r) { return r.blob(); }).then(function (b) { return idb.put({ id: id, name: f.name, mime: f.mime, blob: b, projectId: p.id, added: nowIso() }); }); });
        (data.designs || []).forEach(function (d) { var c = clone(d); c.id = uid('d'); c.projectId = p.id; c.files = (c.files || []).map(function (id) { return map[id]; }).filter(Boolean); store.designs.push(c); });
        if (p.builtIn && data.variations) data.variations.forEach(function (v) { if (!store.variations.some(function (x) { return x.id === v.id; })) store.variations.push(v); });
        if (p.builtIn && data.notes) Object.keys(data.notes).forEach(function (k) { if (!store.notes[k]) store.notes[k] = data.notes[k]; });
        Promise.all(puts).then(function () { log('Imported ' + (data.designs || []).length + ' design(s) into "' + p.name + '"'); save(); route(); toast('Imported ' + (data.designs || []).length + ' design(s)'); });
      });
    };
    inp.click();
  }

  route();
})();
