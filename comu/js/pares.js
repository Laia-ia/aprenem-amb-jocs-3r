/* Aprenem amb jocs 3r · zona de pares (part comuna): PIN, progrés, perfils, compte de família i còpia entre aparells.
   Aquesta part no cal tocar-la quan s'afegeix un tema nou: cada tema porta el seu propi mòdul
   (per exemple matematiques/taules/pares.js) i el declara al catàleg (comu/js/cataleg.js, camp "pares").
   El mòdul es registra amb M.registraPares({ id, resum(p), detall(p) }). */
'use strict';
(function (M) {
  const { h } = M;
  let unlocked = false;

  /* ---------- Registre de mòduls de cada tema ---------- */
  const MODULS = {};
  M.registraPares = mod => { MODULS[mod.id] = mod; };
  let loading = null;
  const carregaScript = src => new Promise(res => {
    const s = document.createElement('script');
    s.src = M.BASE + src; s.onload = res; s.onerror = () => { console.warn('No es pot carregar', src); res(); };
    document.head.append(s);
  });
  // "pares" pot ser un fitxer o una llista (els scripts del tema que calen, en ordre, i el mòdul al final)
  function carregaModuls() {
    if (!loading) loading = Promise.all(M.CONCEPTES.filter(c => c.pares).map(async c => {
      for (const src of [].concat(c.pares)) await carregaScript(src);
    }));
    return loading;
  }

  /* Eines per als mòduls */
  M.PARES = {
    fmtMin: s => { const m = Math.round(s / 60); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min'; },
    kpi: (e, v, l) => h('div', { class: 'kpi card' }, h('span', null, e), h('b', null, v), h('small', null, l)),
    pct: (ok, ko) => ok + ko ? Math.round(100 * ok / (ok + ko)) + '%' : '—',
    barra: (frac, lbl) => h('div', { class: 'progress', role: 'img', 'aria-label': lbl + ': ' + Math.round(frac * 100) + '%' }, h('i', { style: { width: Math.round(Math.max(0, Math.min(1, frac)) * 100) + '%' } }))
  };
  const P = M.PARES;

  /* ---------- Entrada de PIN ---------- */
  function pinPad(title, sub, onDone) {
    let val = '';
    const dots = h('div', { class: 'pin-dots' }, [0, 1, 2, 3].map(() => h('i')));
    const paint = () => M.$$('i', dots).forEach((d, i) => d.classList.toggle('on', i < val.length));
    const press = k => {
      if (k === 'del') val = val.slice(0, -1);
      else if (val.length < 4) val += k;
      paint();
      if (val.length === 4) { const v = val; setTimeout(() => { val = ''; paint(); onDone(v, dots); }, 150); }
    };
    const pad = h('div', { class: 'keypad pin' }, ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map(k => k === '' ? h('span') :
      h('button', { class: 'kp-key' + (k === 'del' ? ' kp-del' : ''), type: 'button', 'aria-label': k === 'del' ? 'Esborra' : k, onclick: () => press(k) }, k === 'del' ? '⌫' : k)));
    const onKey = e => {
      if (!pad.isConnected) { removeEventListener('keydown', onKey); return; } // el PIN ja no és a la pantalla
      if (document.querySelector('dialog[open]')) return; // hi ha una finestra oberta
      const t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return; // s'escriu en un camp
      if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('del');
    };
    addEventListener('keydown', onKey); M.onLeave(() => removeEventListener('keydown', onKey));
    pad.cleanup = () => removeEventListener('keydown', onKey);
    return h('div', { class: 'card pin-card center' }, h('h2', null, title), sub ? h('p', { class: 'muted' }, sub) : null, dots, pad);
  }

  M.routes.pares = function (main) {
    M.onLeave(() => { unlocked = false; });
    main.append(M.pageHead('Zona de pares', { back: M.me() ? 'inici' : 'perfils', emoji: '👪', sub: 'Progrés de cada tema, perfils i còpia de seguretat.' }));
    const area = h('div');
    main.append(area);
    if (unlocked) return carregaModuls().then(() => dashboard(area));
    if (!M.state.pin) {
      let first = null;
      const step1 = () => { area.replaceChildren(); area.append(pinPad('Crea un PIN de pares', 'Quatre xifres que els infants no sàpiguen.', v => { first = v; step2(); })); };
      const step2 = () => { area.replaceChildren(); area.append(pinPad('Repeteix el PIN', null, (v, dots) => {
        if (v === first) { M.state.pin = v; M.save(); unlocked = true; M.toast('PIN desat'); carregaModuls().then(() => { area.replaceChildren(); dashboard(area); }); }
        else { M.shake(dots); M.toast('No coincideix. Torna-hi.'); setTimeout(step1, 700); }
      })); };
      step1();
    } else {
      area.append(pinPad('Escriu el PIN', null, (v, dots) => {
        if (v === M.state.pin) { unlocked = true; carregaModuls().then(() => { area.replaceChildren(); dashboard(area); }); }
        else { M.shake(dots); M.toast('PIN incorrecte'); }
      }), h('button', { class: 'linkish center-block', type: 'button', onclick: forgot }, 'He oblidat el PIN'));
    }
    async function forgot() {
      const a = M.rand(13, 39), b = M.rand(12, 29);
      const inp = h('input', { type: 'number', inputmode: 'numeric', class: 'input', 'aria-label': 'Resultat' });
      const r = await M.modal(h('div', null, h('h2', null, 'Comprovació per a adults'), h('p', null, `Quant fa ${a} × ${b}?`), inp, h('p', { class: 'muted small' }, 'Si l’encertes, podràs crear un PIN nou.')),
        { buttons: [{ label: 'Cancel·la', value: false }, { label: 'Comprova', value: true, primary: true }] });
      if (r && +inp.value === a * b) { M.state.pin = null; M.save(); M.toast('Crea un PIN nou'); M.go('pares?' + Date.now()); }
      else if (r) M.toast('No és correcte');
    }
  };

  /* ---------- Tauler ---------- */
  function dashboard(area) {
    let pid = (M.me() || M.state.profiles[0] || {}).id;
    const content = h('div');
    const chooser = h('div', { class: 'chips' });
    const mng = management();
    area.append(M.nuvol && M.nuvol.available ? M.nuvol.card() : null, chooser, content, mng, backup(), security());
    function paintChooser() {
      chooser.replaceChildren();
      M.state.profiles.forEach(p => chooser.append(h('button', { class: 'chip' + (p.id === pid ? ' on' : ''), type: 'button', onclick: () => { pid = p.id; paintChooser(); paint(); } }, p.avatar + ' ' + p.name)));
    }
    function paint() {
      content.replaceChildren();
      const p = M.state.profiles.find(x => x.id === pid);
      if (!p) { content.append(h('div', { class: 'card' }, h('p', null, 'Encara no hi ha cap perfil. Crea’n un a sota.'))); return; }
      content.append(stats(p));
    }
    paintChooser(); paint();
    area.refresh = () => { if (!M.state.profiles.find(x => x.id === pid)) pid = (M.state.profiles[0] || {}).id; paintChooser(); paint(); mng.repaint(); };
    M._dash = area;
  }
  /* ---------- Fitxa de l'infant: temps, i per a cada matèria el progrés general i el de cada tema ---------- */
  function stats(p) {
    const wrap = h('div');
    const now = Date.now();
    const days = [];
    for (let i = 13; i >= 0; i--) { const d = new Date(now - i * 86400000); days.push({ k: M.dayKey(d), lbl: ['dg', 'dl', 'dt', 'dc', 'dj', 'dv', 'ds'][d.getDay()], s: p.days[M.dayKey(d)] || 0 }); }
    const week = days.slice(7).reduce((s, d) => s + d.s, 0);
    const total = Object.values(p.days).reduce((s, x) => s + x, 0);
    const recent = p.sessions.filter(s => now - s.d < 30 * 86400000);
    wrap.append(h('div', { class: 'kpis' },
      P.kpi('⏱', P.fmtMin(week), 'aquesta setmana'), P.kpi('📅', P.fmtMin(total), 'en total'),
      P.kpi('★', String(p.stars), 'estrelles'), P.kpi('🧩', String(recent.length), 'activitats (30 dies)')));
    const maxS = Math.max(300, ...days.map(d => d.s));
    wrap.append(h('div', { class: 'card' }, h('h3', null, 'Minuts de pràctica (14 dies)'),
      h('div', { class: 'bars' }, days.map(d => h('div', { class: 'bar', title: d.k + ': ' + P.fmtMin(d.s) },
        h('i', { style: { height: Math.max(2, 100 * d.s / maxS) + '%' } }), h('small', null, d.lbl))))));
    M.MATERIES.filter(m => !m.aviat).forEach(m => wrap.append(materia(p, m)));
    return wrap;
  }

  /* Progrés general d'una matèria + un bloc plegable per a cada tema (el pinta el mòdul del tema) */
  function materia(p, m) {
    const ss = p.sessions.filter(s => (s.mat || 'mat') === m.id); // les activitats d'abans del portal eren totes de Taules en joc
    const recent = ss.filter(s => Date.now() - s.d < 30 * 86400000);
    const ok = recent.reduce((a, s) => a + (s.ok || 0), 0), ko = recent.reduce((a, s) => a + (s.ko || 0), 0);
    const temes = M.conceptesDe(m.id).filter(c => !c.aviat);
    const resums = temes.map(c => ({ c, r: MODULS[c.id] ? MODULS[c.id].resum(p) : null })).filter(x => x.r);
    const general = resums.length ? resums.reduce((a, x) => a + x.r.pct, 0) / resums.length : 0;
    const sec = h('div', { class: 'card', style: { '--c': m.color } },
      h('h3', { class: 'mod-head' }, h('span', { class: 'mod-e', 'aria-hidden': 'true' }, m.e), m.nom + ' · progrés general'),
      P.barra(general, 'Progrés general de ' + m.nom),
      h('div', { class: 'kpis' },
        P.kpi('📈', Math.round(general * 100) + '%', 'de tots els temes'),
        P.kpi('★', String(M.estrellesDe(m.id, p)), 'estrelles'),
        P.kpi('🎯', P.pct(ok, ko), 'encerts (30 dies)'),
        P.kpi('🧩', String(ss.length), 'activitats fetes')));
    for (const c of temes) {
      const mod = MODULS[c.id];
      const r = mod ? mod.resum(p) : null;
      const det = h('details', { class: 'tema', open: temes.length === 1 },
        h('summary', null, h('span', { 'aria-hidden': 'true' }, c.e), ' ', h('b', null, c.nom), h('span', { class: 'muted small' }, r ? r.linia : '')),
        h('div', { class: 'tema-body' }));
      const fill = () => { const body = det.querySelector('.tema-body'); if (det.open && !body.childElementCount) body.append(mod ? mod.detall(p) : h('p', { class: 'muted' }, 'Aquest tema encara no té informe.')); };
      det.addEventListener('toggle', fill); fill();
      sec.append(det);
    }
    return sec;
  }

  /* ---------- Gestió de perfils ---------- */
  function management() {
    const box = h('div', { class: 'card' }, h('h3', null, 'Perfils'));
    const list = h('div', { class: 'plist' });
    function paint() {
      list.replaceChildren();
      M.state.profiles.forEach(p => list.append(h('div', { class: 'prow' },
        h('span', { class: 'prow-av' }, p.avatar), h('b', null, p.name),
        h('div', { class: 'prow-btns' },
          h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: async () => { const r = await M.editProfile(p); if (r) { M.save(); paint(); M._dash.refresh(); M.updateTop(); } } }, '✏️'),
          h('button', { class: 'btn btn-ghost btn-sm', type: 'button', 'aria-label': 'Reinicia el progrés', onclick: async () => {
            if (await M.confirm(`Vols esborrar tot el progrés de ${p.name}? Es mantindrà el perfil.`, 'Esborra el progrés', 'Cancel·la', true)) {
              Object.assign(p, { facts: {}, stars: 0, estrelles: {}, stickers: [], days: {}, sessions: [], tools: {}, studied: {}, conc: {}, resetAt: Date.now() }); M.save(); M._dash.refresh(); M.updateTop();
            } } }, '↺'),
          h('button', { class: 'btn btn-ghost btn-sm', type: 'button', 'aria-label': 'Elimina', onclick: async () => {
            if (await M.confirm(`Vols eliminar ${p.name} i tot el seu progrés? No es pot desfer.`, 'Elimina', 'Cancel·la', true)) {
              M.state.profiles = M.state.profiles.filter(x => x !== p);
              (M.state.deleted || (M.state.deleted = {}))[p.id] = Date.now(); // perquè no torni a aparèixer des del núvol
              if (M.state.active === p.id) M.state.active = (M.state.profiles[0] || {}).id || null;
              M.save(); paint(); M._dash.refresh(); M.updateTop();
            } } }, '🗑')))));
    }
    paint();
    box.repaint = paint;
    box.append(list, h('button', { class: 'btn btn-soft', type: 'button', onclick: async () => {
      const p = M.newProfile('', null);
      if (await M.editProfile(p, true)) { M.state.profiles.push(p); if (!M.state.active) M.state.active = p.id; M.save(); paint(); M._dash.refresh(); }
    } }, '＋ Afegeix un infant'));
    return box;
  }

  /* ---------- Còpia de seguretat i pas entre aparells ---------- */
  function backup() {
    const box = h('div', { class: 'card' }, h('h3', null, '📲 Passar el progrés a un altre aparell'),
      h('p', { class: 'muted small' }, (M.state.cloud ? 'Amb el compte de família no cal: el progrés ja es comparteix sol. Aquest codi serveix com a còpia de seguretat. ' : 'Sense compte de família, les dades només es guarden en aquest navegador. ') + 'Per continuar en un altre aparell, copia el codi i enganxa’l allà, a la zona de pares. Si l’infant ja existeix a l’altre aparell, els progressos es combinen.'));
    const out = h('textarea', { class: 'input code', readonly: true, rows: 4, 'aria-label': 'Codi exportat', placeholder: 'Aquí sortirà el codi…' });
    const sel = h('select', { class: 'input', 'aria-label': 'Què vols exportar' }, h('option', { value: '*' }, 'Tots els infants'), M.state.profiles.map(p => h('option', { value: p.id }, p.name)));
    const make = async () => {
      const list = sel.value === '*' ? M.state.profiles : M.state.profiles.filter(p => p.id === sel.value);
      out.value = await M.encodeProfiles(list);
      return out.value;
    };
    const copy = h('button', { class: 'btn btn-primary btn-sm', type: 'button', onclick: async () => {
      const code = await make();
      try { await navigator.clipboard.writeText(code); M.toast('Codi copiat!'); } catch (e) { out.select(); M.toast('Selecciona i copia el codi'); }
    } }, '📋 Genera i copia el codi');
    const dl = h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: async () => {
      const code = await make();
      const a = h('a', { href: URL.createObjectURL(new Blob([code], { type: 'text/plain' })), download: `aprenem-amb-jocs-3r-${M.dayKey()}.txt` });
      document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    } }, '💾 Descarrega’l en un fitxer');
    const inp = h('textarea', { class: 'input code', rows: 3, placeholder: 'Enganxa aquí el codi (comença per TJ…)', 'aria-label': 'Codi per importar' });
    const file = h('input', { type: 'file', accept: '.txt,.json,text/plain', class: 'visually-hidden', id: 'impFile' });
    file.onchange = async () => { if (file.files[0]) { inp.value = await file.files[0].text(); doImport(); } };
    async function doImport() {
      try {
        const list = await M.decodeProfiles(inp.value);
        const msgs = M.importProfiles(list);
        inp.value = '';
        M.modal(h('div', null, h('h2', null, 'Importació feta ✔'), h('ul', null, msgs.map(m => h('li', null, m)))));
        M._dash.refresh(); M.updateTop();
      } catch (e) { M.modal(h('div', null, h('h2', null, 'No s’ha pogut importar'), h('p', null, e.message || 'El codi no és correcte.'))); }
    }
    box.append(h('div', { class: 'stack' }, sel, h('div', { class: 'row-btns' }, copy, dl), out),
      h('hr'),
      h('h4', null, 'Importar en aquest aparell'),
      h('div', { class: 'stack' }, inp, h('div', { class: 'row-btns' },
        h('button', { class: 'btn btn-primary btn-sm', type: 'button', onclick: doImport }, '⬇️ Importa el codi'),
        h('label', { class: 'btn btn-ghost btn-sm', for: 'impFile' }, '📂 Des d’un fitxer'), file)));
    return box;
  }

  function security() {
    return h('div', { class: 'card' }, h('h3', null, '🔒 Seguretat'),
      h('div', { class: 'row-btns' },
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: () => { M.state.pin = null; M.save(); M.go('pares?' + Date.now()); } }, 'Canvia el PIN'),
        h('button', { class: 'btn btn-primary btn-sm', type: 'button', onclick: () => { unlocked = false; M.go(M.me() ? 'inici' : 'perfils'); } }, 'Surt i bloqueja')),
      versio());
  }

  function versio() {
    const v = window.VERSIO;
    if (!v) return null;
    const [a, m, d] = v.data.split('-').map(Number);
    const mesos = ['de gener', 'de febrer', 'de març', 'd’abril', 'de maig', 'de juny', 'de juliol', 'd’agost', 'de setembre', 'd’octubre', 'de novembre', 'de desembre'];
    return h('p', { class: 'muted small center', style: { marginTop: '14px' } }, `Aprenem amb jocs 3r · versió ${v.numero} · ${d} ${mesos[m - 1]} de ${a}`);
  }
})(window.M);
