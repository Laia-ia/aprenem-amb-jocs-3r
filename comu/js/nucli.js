/* Aprenem amb jocs 3r · nucli comú a totes les pàgines del curs:
   dades i perfils, estrelles per matèria, àlbum, finestres, teclat i navegació. */
'use strict';
window.M = {};
(function (M) {
  // Les dades es guarden amb el nom que ja feia servir Taules en joc: com que el portal és al mateix
  // domini (laia-ia.github.io), els infants i el seu progrés hi són des del primer dia, sense migrar res.
  const KEY = 'taules_en_joc_v1';

  /* ---------- On som (cada pàgina ho diu al <body>) ---------- */
  M.BASE = document.body.dataset.base || './';        // camí fins a l'arrel del portal
  M.MATERIA = document.body.dataset.materia || null;  // 'mat', 'cat'... o res (portal)
  M.CONCEPTE = document.body.dataset.concepte || null;
  M.esPortal = !M.MATERIA;
  M.portal = (hash = '') => M.BASE + 'index.html' + (hash ? '#/' + hash : '');

  /* ---------- Utilitats ---------- */
  M.$ = (s, r = document) => r.querySelector(s);
  M.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  M.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  M.h = function (tag, attrs, ...kids) {
    const e = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'style' && typeof v === 'object') { for (const [sk, sv] of Object.entries(v)) { if (sv == null) continue; if (sk.startsWith('--')) e.style.setProperty(sk, sv); else e.style[sk] = sv; } }
      else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else if (k === 'html') e.innerHTML = v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat(Infinity)) {
      if (c == null || c === false) continue;
      e.append(c.nodeType ? c : document.createTextNode(c));
    }
    return e;
  };
  M.svg = function (tag, attrs, ...kids) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) if (v != null) e.setAttribute(k, v);
    for (const c of kids.flat()) if (c != null) e.append(c.nodeType ? c : document.createTextNode(c));
    return e;
  };
  M.rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  M.pick = arr => arr[Math.floor(Math.random() * arr.length)];
  M.shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  M.sleep = ms => new Promise(r => setTimeout(r, ms));
  M.dayKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  M.plural = (n, s, p) => n === 1 ? s : p;
  M.AVATARS = ['🦊', '🐼', '🐯', '🐸', '🐵', '🦁', '🐨', '🐰', '🐻', '🐶', '🦄', '🐲', '🐳', '🦉', '🐢', '🦖'];
  M.ADHESIUS = ['🚀', '🦕', '🌋', '🎸', '🏰', '🛸', '🐳', '🌵', '🎡', '🦜', '🧜', '🍕', '🏆', '🪐', '🦓', '🎨', '🐝', '⛵', '🌻', '🧩', '🦒', '🎢', '🐉', '🍦', '🛹', '🦩', '🎻', '🗿', '🐬', '🌍', '🎈', '🦔', '🏝️', '🧸', '🦚', '🎃', '🍄', '🐊', '🔭', '👑'];
  M.ESTRELLES_PER_ADHESIU = 10;

  /* ---------- Estat i desament ---------- */
  function blank() { return { v: 1, pin: null, active: null, profiles: [] }; }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && Array.isArray(s.profiles)) { s.profiles.forEach(fix); return s; }
    } catch (e) { /* sense dades */ }
    return blank();
  }
  /* Camps nous del portal en perfils que venen de Taules en joc:
     les estrelles que ja tenien són totes de Matemàtiques. */
  function fix(p) {
    if (!p.estrelles || typeof p.estrelles !== 'object') p.estrelles = { mat: +p.stars || 0 };
    if (!p.conc || typeof p.conc !== 'object') p.conc = {};
    return p;
  }
  M.fixProfile = fix;
  M.state = load();
  M.save = function () {
    try { localStorage.setItem(KEY, JSON.stringify(M.state)); return true; }
    catch (e) { console.warn('No es pot desar', e); return false; }
  };
  let saveTimer = null;
  M.saveSoon = () => { clearTimeout(saveTimer); saveTimer = setTimeout(M.save, 400); };
  // si una altra pestanya del curs desa canvis, els agafem
  addEventListener('storage', e => { if (e.key === KEY) { M.state = load(); M.updateTop(); } });

  M.newProfile = (name, avatar) => ({
    id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name: String(name).trim().slice(0, 20) || 'Jugador',
    avatar: avatar || M.pick(M.AVATARS),
    created: Date.now(),
    // facts, tools, lastTables i studied són de Taules en joc (es van quedar a l'arrel del perfil);
    // els temes nous guarden les seves dades a conc[id]
    facts: {}, stars: 0, estrelles: {}, stickers: [], days: {}, sessions: [], tools: {}, lastTables: [], studied: {}, conc: {},
    newSticker: null, resetAt: 0, nameAt: 0
  });
  M.me = () => M.state.profiles.find(p => p.id === M.state.active) || null;

  /* ---------- Estrelles, adhesius i sessions ---------- */
  /* p.stars = totes les estrelles (per a l'àlbum); p.estrelles[matèria] = les de cada matèria */
  M.estrellesDe = (mat, p = M.me()) => p ? ((p.estrelles || {})[mat] || 0) : 0;
  M.addStars = function (n, mat = M.MATERIA || 'mat') {
    const p = M.me(); if (!p || !n) return null;
    const before = Math.floor(p.stars / M.ESTRELLES_PER_ADHESIU);
    p.stars += n;
    p.estrelles[mat] = (p.estrelles[mat] || 0) + n;
    const after = Math.floor(p.stars / M.ESTRELLES_PER_ADHESIU);
    let won = null;
    for (let i = before; i < after && p.stickers.length < M.ADHESIUS.length; i++) {
      const next = M.ADHESIUS.find(s => !p.stickers.includes(s));
      if (next) { p.stickers.push(next); won = next; p.newSticker = next; }
    }
    M.save();
    M.updateTop();
    return won;
  };
  M.logSession = function (mode, ok, ko, extra) {
    const p = M.me(); if (!p) return;
    p.sessions.push(Object.assign({ d: Date.now(), mode, ok, ko, mat: M.MATERIA, conc: M.CONCEPTE }, extra || {}));
    if (p.sessions.length > 150) p.sessions.splice(0, p.sessions.length - 150);
    M.save();
  };

  /* ---------- Temps de pràctica (només mentre hi ha activitat) ---------- */
  let lastAct = Date.now();
  ['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => { lastAct = Date.now(); }, { passive: true }));
  setInterval(() => {
    const p = M.me();
    if (!p || document.hidden || Date.now() - lastAct > 90000 || M.route === 'pares' || M.route === 'perfils') return;
    const d = M.dayKey();
    p.days[d] = (p.days[d] || 0) + 10;
    M.saveSoon();
  }, 10000);

  /* ---------- Finestres, avisos i celebracions ---------- */
  /* Finestra amb <dialog> natiu: el navegador bloqueja la pàgina de darrere, manté el focus a dins,
     tanca amb Esc o el gest d'enrere i torna el focus on era. */
  M.modal = function (content, { buttons = [{ label: "D'acord", value: true, primary: true }], dismiss = true, cls = '' } = {}) {
    return new Promise(res => {
      let result = null;
      const dlg = M.h('dialog', { class: 'modal ' + cls, closedby: dismiss ? 'any' : 'none' });
      const pick = v => { result = v; dlg.close(); };
      dlg.append(M.h('form', { method: 'dialog' },
        content,
        buttons.length ? M.h('div', { class: 'modal-btns' }, buttons.map(b =>
          // el botó principal és de tipus "submit": així la tecla Retorn d'un camp de text l'activa
          M.h('button', { class: 'btn ' + (b.primary ? 'btn-primary' : b.danger ? 'btn-danger' : 'btn-ghost'), type: b.primary ? 'submit' : 'button',
            onclick: () => pick(b.value !== undefined ? b.value : b.label) }, b.label))) : null));
      const title = dlg.querySelector('h1, h2, h3');
      if (title) { title.id = title.id || 'dlg-' + Date.now().toString(36); dlg.setAttribute('aria-labelledby', title.id); }
      const f = dlg.querySelector('input, .btn-primary, button'); if (f) f.autofocus = true;
      if (!dismiss) dlg.addEventListener('cancel', e => e.preventDefault());
      else if (!('closedBy' in HTMLDialogElement.prototype)) {
        // Safari encara no entén closedby="any": tanquem en tocar fora de la finestra
        const outside = e => { const r = dlg.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
        let pressedOutside = false;
        dlg.addEventListener('pointerdown', e => { pressedOutside = outside(e); });
        dlg.addEventListener('pointerup', e => { if (pressedOutside && outside(e)) dlg.close(); });
      }
      dlg.addEventListener('close', () => { dlg.remove(); res(result); });
      document.body.append(dlg);
      dlg.showModal();
    });
  };
  M.confirm = (msg, ok = 'Sí', ko = 'No', danger = false) => M.modal(M.h('p', { class: 'modal-text' }, msg), {
    buttons: [{ label: ko, value: false }, { label: ok, value: true, primary: !danger, danger }]
  });
  M.toast = function (msg, ms = 2200) {
    const t = M.h('div', { class: 'toast', role: 'status' }, msg);
    document.body.append(t);
    requestAnimationFrame(() => t.classList.add('in'));
    setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 300); }, ms);
  };
  M.confetti = function (n = 40) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#ff6b6b', '#ffc93c', '#2fb67c', '#5b5bd6', '#3d9be9', '#ec5f9e'];
    const wrap = M.h('div', { class: 'confetti', 'aria-hidden': 'true' });
    for (let i = 0; i < n; i++) {
      wrap.append(M.h('i', { style: {
        left: Math.random() * 100 + '%', background: M.pick(colors),
        animationDelay: Math.random() * 0.4 + 's', animationDuration: 1.2 + Math.random() * 1.2 + 's',
        transform: 'rotate(' + M.rand(0, 360) + 'deg)'
      } }));
    }
    document.body.append(wrap);
    setTimeout(() => wrap.remove(), 3000);
  };
  M.bounce = el => { if (!el) return; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); };
  M.shake = el => { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };

  /* ---------- Teclat numèric gran (pensat per al mòbil) ---------- */
  M.keypad = function (onSubmit, { maxLen = 3 } = {}) {
    let val = '';
    const display = M.h('span', { class: 'kp-display empty', 'aria-live': 'polite' }, '?');
    const api = {
      display,
      get value() { return val; },
      set(v) { val = String(v); paint(); },
      clear() { val = ''; paint(); },
      disabled: false
    };
    function paint() { display.textContent = val === '' ? '?' : val; display.classList.toggle('empty', val === ''); }
    function press(k) {
      if (api.disabled) return;
      if (k === 'del') val = val.slice(0, -1);
      else if (k === 'ok') { if (val !== '') onSubmit(parseInt(val, 10)); return; }
      else if (val.length < maxLen) val = (val === '0' ? '' : val) + k;
      paint();
    }
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'];
    api.el = M.h('div', { class: 'keypad' }, keys.map(k => M.h('button', {
      class: 'kp-key' + (k === 'ok' ? ' kp-ok' : k === 'del' ? ' kp-del' : ''), type: 'button',
      'aria-label': k === 'del' ? 'Esborra' : k === 'ok' ? 'Comprova' : k,
      onclick: () => press(k)
    }, k === 'del' ? '⌫' : k === 'ok' ? '✓' : k)));
    api.press = press;
    M.activeKeypad = api;
    return api;
  };
  addEventListener('keydown', e => {
    const kp = M.activeKeypad;
    if (!kp || !document.body.contains(kp.el) || document.querySelector('dialog[open]')) return;
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (/^[0-9]$/.test(e.key)) { kp.press(e.key); e.preventDefault(); }
    else if (e.key === 'Backspace') { kp.press('del'); e.preventDefault(); }
    else if (e.key === 'Enter') { kp.press('ok'); e.preventDefault(); }
  });

  /* Petit comptador − n + */
  M.stepper = function (label, value, min, max, onChange, { color } = {}) {
    let v = value;
    const out = M.h('strong', { class: 'st-val' }, String(v));
    const set = nv => { nv = Math.max(min, Math.min(max, nv)); if (nv === v) return; v = nv; out.textContent = v; M.bounce(out); onChange(v); };
    const el = M.h('div', { class: 'stepper', style: color ? { '--c': color } : null },
      M.h('span', { class: 'st-label' }, label),
      M.h('div', { class: 'st-row' },
        M.h('button', { class: 'st-btn', type: 'button', 'aria-label': 'Menys', onclick: () => set(v - 1) }, '−'),
        out,
        M.h('button', { class: 'st-btn', type: 'button', 'aria-label': 'Més', onclick: () => set(v + 1) }, '+')));
    el.setValue = nv => { v = nv; out.textContent = v; };
    el.getValue = () => v;
    return el;
  };


  /* ---------- Navegació (hash) ---------- */
  M.routes = {};
  M.route = '';
  let cleanups = [];
  M.onLeave = fn => cleanups.push(fn);
  M.go = path => { const h = '#/' + path; if (location.hash === h) render(); else location.hash = h; };
  M.back = fallback => { if (history.length > 1 && M._navCount > 1) history.back(); else M.go(fallback || 'inici'); };
  M._navCount = 0;
  const PORTAL = ['perfils', 'pares', 'album'];
  function render() {
    cleanups.forEach(f => { try { f(); } catch (e) { console.error(e); } });
    cleanups = [];
    M.activeKeypad = null;
    const raw = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
    const [path, q] = raw.split('?');
    const parts = path.split('/').filter(Boolean);
    let name = parts[0] || 'inici';
    if (!M.me() && name !== 'pares') name = 'perfils';
    // qui juga, l'àlbum i la zona de pares són del portal (comuns a tot el curs)
    if (!M.esPortal && PORTAL.includes(name)) { location.replace(M.portal(name + (q ? '?' + q : ''))); return; }
    const fn = M.routes[name] || M.routes.inici;
    const main = M.$('#app');
    main.replaceChildren();
    main.className = 'route-' + name;
    M.route = name;
    document.body.dataset.route = name;
    window.scrollTo(0, 0);
    M._navCount++;
    try { fn(main, parts.slice(1), new URLSearchParams(q || '')); }
    catch (e) { console.error(e); main.append(M.h('div', { class: 'card' }, 'Vaja, alguna cosa ha fallat. ', M.h('a', { href: '#/inici' }, "Torna a l'inici"))); }
    M.updateTop();
    M.$$('.nav-btn').forEach(b => b.classList.toggle('on', b.dataset.nav === name || (b.dataset.nav === 'inici' && (name === 'taula' || name === 'nivell'))));
  }
  addEventListener('hashchange', render);
  /* Arrencada de cada pàgina (l'última línia de cada index.html) */
  M.start = function () {
    if (M.state.active && !M.me()) M.state.active = null;
    const who = M.$('#who');
    if (who) who.addEventListener('click', () => M.esPortal ? M.go('perfils') : location.assign(M.portal('perfils')));
    render();
    // Mode aplicació i sense connexió (només publicat a internet; amb file:// no cal)
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !/claudeusercontent|claude\.ai/.test(location.hostname)) {
      navigator.serviceWorker.register(M.BASE + 'sw.js', { scope: M.BASE }).catch(() => {});
    }
  };

  M.updateTop = function () {
    const p = M.me();
    const who = M.$('#who'); const st = M.$('#topStars');
    if (!who) return;
    if (p) { who.replaceChildren(); who.append(M.h('span', { class: 'who-av' }, p.avatar), M.h('span', { class: 'who-name' }, p.name)); st.textContent = p.stars; }
  };

  /* Capçalera reutilitzable per a cada pantalla */
  M.pageHead = function (title, { back = 'inici', sub, emoji, color } = {}) {
    return M.h('div', { class: 'page-head', style: color ? { '--c': color } : null },
      back ? M.h('button', { class: 'back', type: 'button', 'aria-label': 'Enrere', onclick: () => /\.html/.test(back) ? location.assign(back) : M.go(back) }, '←') : null,
      M.h('div', { class: 'ph-txt' },
        M.h('h1', null, emoji ? M.h('span', { class: 'ph-emoji', 'aria-hidden': 'true' }, emoji) : null, title),
        sub ? M.h('p', null, sub) : null));
  };
})(window.M);
