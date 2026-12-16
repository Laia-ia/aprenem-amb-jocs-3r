/* Quina hora és? · dades del tema, nivells, preguntes i motor de pràctica.
   Les dades de cada infant es guarden a M.me().conc.hora */
'use strict';
(function (M) {
  const { h } = M;
  const R = M.REL;
  const H = M.HORA = {};

  /* ---------- Nivells («Les hores», com «Les taules») ---------- */
  H.NIVELLS = [
    { n: 1, nom: 'Hores en punt', e: '🕐', color: '#5b5bd6', pas: 60, desc: 'L’agulla llarga, ben amunt al 12', objectiu: 12 },
    { n: 2, nom: 'Dos quarts', e: '🕜', color: '#2fb67c', pas: 30, desc: 'La mitja hora', objectiu: 24 },
    { n: 3, nom: 'Quarts', e: '🍕', color: '#f0a020', pas: 15, desc: 'Un quart i tres quarts', objectiu: 48 },
    { n: 4, nom: 'De 5 en 5', e: '🖐️', color: '#e64a4a', pas: 5, desc: 'I cinc, menys cinc…', objectiu: 60 },
    { n: 5, nom: 'Minut a minut', e: '⏱️', color: '#ec5f9e', pas: 1, desc: 'Falten dos minuts per a…', objectiu: 30 },
    { n: 6, nom: 'Digital i hores del dia', e: '📟', color: '#16a5a0', pas: 5, desc: 'Matí, tarda, vespre i nit', objectiu: 30 },
    { n: 7, nom: 'Quant falta?', e: '⏳', color: '#7b68ee', pas: 5, desc: 'Durades i quina hora serà', objectiu: 30 }
  ];
  H.nivell = n => H.NIVELLS[Math.max(1, Math.min(7, n)) - 1];

  /* ---------- Dades de l'infant ---------- */
  H.DIA_BASE = [
    { id: 'lleva', e: '⏰', nom: 'Em llevo', t: 7 * 60 + 30 },
    { id: 'esmorza', e: '🥣', nom: 'Esmorzo', t: 7 * 60 + 45 },
    { id: 'escola', e: '🏫', nom: 'Entro a l’escola', t: 9 * 60 },
    { id: 'pati', e: '⚽', nom: 'Pati', t: 10 * 60 + 30 },
    { id: 'dina', e: '🍝', nom: 'Dino', t: 13 * 60 },
    { id: 'surt', e: '🎒', nom: 'Surto de l’escola', t: 16 * 60 + 30 },
    { id: 'berena', e: '🥪', nom: 'Berenar', t: 17 * 60 },
    { id: 'dutxa', e: '🛁', nom: 'Dutxa', t: 19 * 60 + 30 },
    { id: 'sopa', e: '🍲', nom: 'Sopo', t: 20 * 60 + 30 },
    { id: 'dorm', e: '🛏️', nom: 'A dormir', t: 21 * 60 + 30 }
  ];
  H.dades = (p = M.me()) => {
    p.conc = p.conc || {};
    const d = p.conc.hora || (p.conc.hora = {});
    d.fets = d.fets || {}; d.estudiats = d.estudiats || {}; d.eines = d.eines || {};
    if (!d.dia) d.dia = {};
    return d;
  };
  H.dia = (p = M.me()) => {
    const d = H.dades(p);
    return H.DIA_BASE.map(a => Object.assign({}, a, d.dia[a.id] || {})).concat(Object.values(d.dia).filter(a => a && a.nou && a.nom))
      .filter(a => !a.tret).sort((a, b) => a.t - b.t);
  };

  /* ---------- Caixes de Leitner per a cada hora (com a les taules) ---------- */
  const DIA = 86400000, INTERVAL = [0, 0, 1, 2, 4, 8];
  H.fet = (key, p = M.me()) => H.dades(p).fets[key] || { b: 0, ok: 0, ko: 0, last: 0, up: 0 };
  H.record = function (key, ok, helped) {
    if (!key) return;
    const d = H.dades(); const now = Date.now();
    const f = d.fets[key] || (d.fets[key] = { b: 0, ok: 0, ko: 0, last: 0, up: 0 });
    if (ok) { f.ok++; if (!helped && (f.b < 2 || now - f.up > 8 * 3600000)) { f.b = Math.min(5, f.b + 1); f.up = now; } }
    else { f.ko++; f.b = Math.max(0, f.b - 2); }
    f.last = now;
    M.saveSoon();
  };
  H.level = f => !f.last ? 'new' : f.b >= 4 ? 'good' : (f.b === 0 || f.ko > f.ok) ? 'low' : 'mid';
  const isDue = f => !f.last || Date.now() - f.last >= INTERVAL[f.b] * DIA;
  /* clau de cada pregunta: n:h:mm (nivell 1–5: hora d'agulles), d:hh:mm (dia sencer), q:durada */
  H.clau = (n, t) => n <= 5 ? 'h:' + R.dig(t) : n === 6 ? 'd:' + R.dig(t, true) : 'q:' + t;
  H.nivellDeClau = k => k.startsWith('d:') ? 6 : k.startsWith('q:') ? 7 : (() => { const m = +k.split(':')[2]; return m === 0 ? 1 : m === 30 ? 2 : m % 15 === 0 ? 3 : m % 5 === 0 ? 4 : 5; })();
  H.domini = function (n, p = M.me()) {
    const fets = H.dades(p).fets, nv = H.nivell(n);
    const ks = Object.keys(fets).filter(k => H.nivellDeClau(k) === n);
    return Math.min(1, ks.reduce((s, k) => s + fets[k].b, 0) / (5 * nv.objectiu));
  };
  H.estrelles = (n, p) => { const m = H.domini(n, p); return m >= 0.85 ? 3 : m >= 0.55 ? 2 : m >= 0.25 ? 1 : 0; };
  H.estudia = n => { const d = H.dades(); if (!d.estudiats[n]) { d.estudiats[n] = Date.now(); M.save(); } };
  H.estudiats = (p = M.me()) => Object.keys(H.dades(p).estudiats).map(Number).filter(n => n >= 1 && n <= 7).sort((a, b) => a - b);
  H.eina = id => { const d = H.dades(); if (!d.eines[id]) { d.eines[id] = Date.now(); M.saveSoon(); } };

  /* ---------- Hores de cada nivell ---------- */
  H.horaDe = function (n) {
    const hh = M.rand(1, 12) % 12;
    if (n === 1) return hh * 60;
    if (n === 2) return hh * 60 + M.pick([0, 30, 30]);
    if (n === 3) return hh * 60 + M.pick([0, 15, 30, 45, 15, 45]);
    if (n === 4) return hh * 60 + (Math.random() < 0.08 ? M.pick([0, 15, 30, 45]) : M.pick([5, 10, 20, 25, 35, 40, 50, 55]));
    if (n === 5) { let m; do m = M.rand(0, 59); while (m % 5 === 0 && Math.random() < 0.8); return hh * 60 + m; }
    if (n === 6) return M.rand(0, 23) * 60 + M.rand(0, 11) * 5;
    return M.rand(7, 20) * 60 + M.rand(0, 11) * 5; // nivell 7: inici d'una activitat
  };
  /* Totes les hores possibles d'un nivell (per triar les que costen) */
  function totesDe(n) {
    const out = [];
    const ms = { 1: [0], 2: [0, 30], 3: [0, 15, 30, 45], 4: [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55] }[n];
    if (ms) { for (let hh = 0; hh < 12; hh++) ms.forEach(m => out.push(hh * 60 + m)); return out; }
    return null;
  }
  /* Tria de preguntes: les noves a poc a poc, les que fallen i les que toca repassar */
  H.tria = function (nivells, count = 10) {
    const out = [];
    for (let i = 0; i < count; i++) {
      const n = M.pick(nivells);
      const totes = totesDe(n);
      if (!totes) { out.push({ n, t: H.horaDe(n) }); continue; }
      const cands = totes.map(t => {
        const f = H.fet(H.clau(n, t));
        let w = !f.last ? 1.4 : Math.pow(5 - f.b, 2) * 0.6 + 0.3 + (isDue(f) ? 3 : 0) + Math.min(f.ko, 4) * 0.8;
        if (f.b >= 4 && !isDue(f)) w *= 0.25;
        if (out.some(o => o.t === t)) w *= 0.05;
        if (n === 4 && t % 15 === 0) w *= 0.12; // al nivell de 5 en 5, gairebé sempre «i cinc» o «menys cinc» (en punt i quarts ja es practiquen abans)
        return { t, w };
      });
      const tot = cands.reduce((s, c) => s + c.w, 0);
      let r = Math.random() * tot, k = 0;
      for (; k < cands.length - 1; k++) { r -= cands[k].w; if (r <= 0) break; }
      out.push({ n, t: cands[k].t });
    }
    return out;
  };

  /* ---------- Errors típics (per a les opcions equivocades) ---------- */
  H.errors = function (t, n) {
    const hh = Math.floor(t / 60), m = t % 60;
    const c = [t - 60, t + 60];                                // l'hora del quart: «un quart de dues» per «un quart de tres»
    if (n >= 3) c.push(((m / 5) % 12) * 60 + (hh % 12) * 5);  // agulles canviades
    c.push(t + (n <= 2 ? 30 : n === 3 ? 15 : n === 4 ? 5 : 1), t - (n <= 2 ? 30 : n === 3 ? 15 : n === 4 ? 10 : 2));
    if (n >= 3) c.push(t + 30, (60 - m) % 60 + hh * 60);
    return M.shuffle([...new Set(c.map(x => ((x % 720) + 720) % 720))].filter(x => x !== t % 720 && (n > 2 || x % 30 === 0)));
  };
  /* Opcions: la bona i 3 de dolentes, totes diferents en el que es mostra */
  H.opcions = function (t, n, mostra) {
    const bona = mostra(t);
    const vistes = new Set([bona]);
    const dolentes = [];
    for (const x of H.errors(t, n)) { const s = mostra(x); if (!vistes.has(s)) { vistes.add(s); dolentes.push({ v: x, s }); } if (dolentes.length === 3) break; }
    while (dolentes.length < 3) { const x = H.horaDe(Math.min(n, 4)); const s = mostra(x); if (!vistes.has(s)) { vistes.add(s); dolentes.push({ v: x, s }); } }
    return M.shuffle([{ v: t, s: bona, ok: true }, ...dolentes]);
  };

  /* ---------- Pistes: expliquen com es fa i ho ensenyen al rellotge, però mai diuen l'hora ---------- */
  H.pista = function (t, n) {
    const m = t % 60;
    const box = h('div', { class: 'hint card' });
    const passos = [];
    const opts = { t, petit: true, amagaTitol: true };
    let extra = false;
    if (n <= 1 || m === 0) {
      passos.push('Mira l’agulla llarga: si és ben amunt, al 12, és una hora en punt.', 'Ara mira l’agulla curta (la blava): el número on apunta és l’hora.');
      opts.destaca = 'curta';
    } else if (m % 15 === 0 && n <= 3) {
      passos.push('Mira quants quarts de colors ha recorregut l’agulla llarga des del 12: 1, 2 o 3 quarts.',
        'Els quarts es diuen de l’hora que ve: mira cap a quin número va l’agulla curta (encara no hi ha arribat).');
      Object.assign(opts, { quarts: true, destaca: 'llarga' });
    } else if (m % 5 === 0) {
      passos.push('Compta de 5 en 5 des del 12 fins a l’agulla llarga, mirant els números de fora.',
        'Mira a quin paquet és: cada quart va amb el seu «menys cinc» i el seu «i cinc». Si l’agulla encara no ha arribat al quart, «menys cinc»; si l’ha passat, «i cinc».',
        'L’agulla curta et diu cap a quina hora anem.');
      Object.assign(opts, { anella: true, quarts: true, packs: true, destaca: 'llarga' });
      extra = true;
    } else {
      passos.push('Compta de 5 en 5 fins a la ratlla gran d’abans de l’agulla llarga, i després d’1 en 1 les ratlletes petites.',
        'Si l’agulla llarga és a prop d’un quart (o de les en punt), mira quants minuts falten o quants n’ha passat.');
      Object.assign(opts, { anella: true, quarts: true, destaca: 'llarga' });
      extra = true;
    }
    box.append(h('p', { class: 'hint-title' }, '💡 Com ho pots saber'), h('ol', { class: 'hint-steps' }, passos.map(s => h('li', null, s))), R.rellotge(opts).el,
      extra ? h('div', null, h('p', { class: 'small' }, 'Quants minuts hi ha fins al quart d’abans? I fins al que ve? El camí més curt et diu el quart més proper.'), H.rectaQuarts(m, { valors: false })) : null);
    return box;
  };
  /* ---------- El quart més proper ----------
     Cada hora són 4 quarts: 15, 30, 45 i 60 minuts. Per dir l'hora busquem el quart (o l'en punt) més proper
     a l'agulla llarga: si encara no hi ha arribat, «menys» o «falten»; si ja l'ha passat, «i». */
  H.QMARQUES = [
    { m: 0, nom: 'En punt', on: 'al 12', el: 'l’hora en punt' }, { m: 15, nom: 'Un quart', on: 'al 3', el: 'un quart' }, { m: 30, nom: 'Dos quarts', on: 'al 6', el: 'dos quarts' },
    { m: 45, nom: 'Tres quarts', on: 'al 9', el: 'tres quarts' }, { m: 60, nom: 'En punt', on: 'al 12', el: 'l’hora en punt' }];
  H.quartProper = m => { const q = Math.round(m / 15); return { q, dist: Math.abs(m - 15 * q), passa: m > 15 * q, abans: Math.floor(m / 15), despres: Math.floor(m / 15) + 1 }; };
  /* Recta de 0 a 60 minuts amb els 4 quarts de colors. Amb m, hi posa l'agulla i els dos camins fins als quarts del costat;
     valors: false amaga els minuts (per a les pistes: no diu el resultat) */
  /* opcions: camins (els dos camins fins als quarts del costat), salts (salts de 5 en 5 des del 0 fins a l'agulla),
     onPack(k, rect) fa tocables els paquets (k = 0…4: en punt, 1, 2, 3 quarts, en punt de l'hora que ve) */
  H.rectaQuarts = function (m, { valors = true, packs = true, camins: ambCamins = true, salts = false, onPack = null } = {}) {
    const S = M.svg, W = 330, X0 = 22, X1 = W - 22, Y = 64, x = v => X0 + (X1 - X0) * v / 60;
    const svg = S('svg', { class: 'recta recta-quarts', viewBox: `0 0 ${W} 118`, role: 'img',
      'aria-label': m == null ? 'Recta dels minuts: 15, 30, 45 i 60' : valors ? `Minut ${m}: el quart més proper és a ${H.quartProper(m).dist} minuts` : 'Recta dels minuts amb l’agulla llarga' });
    // paquets: cada quart amb el seu «menys cinc» i el seu «i cinc» (−5 … +5)
    const capses = [];
    if (packs) for (let k = 0; k <= 4; k++) { const a = Math.max(0, k * 15 - 5.8), b = Math.min(60, k * 15 + 5.8);
      const r = S('rect', { class: 'rq-pack', x: x(a) - (k === 0 ? 8 : 0), y: Y - 20, width: x(b) - x(a) + (k === 0 || k === 4 ? 8 : 0), height: 40, rx: 12, fill: '#efeadf', stroke: '#2b2d42', 'stroke-width': 1.5 });
      capses.push(r); svg.append(r); }
    for (let i = 0; i < 4; i++) svg.append(S('rect', { x: x(i * 15), y: Y - 7, width: x(15) - x(0), height: 14, fill: R.QCOLORS[i], stroke: '#2b2d42', 'stroke-width': 1.5 }));
    for (let v = 0; v <= 60; v += 5) {
      const gran = v % 15 === 0;
      svg.append(S('line', { x1: x(v), y1: Y - (gran ? 13 : 7), x2: x(v), y2: Y + (gran ? 13 : 7), stroke: '#2b2d42', 'stroke-width': gran ? 3 : 1.5 }));
      if (gran) svg.append(S('text', { x: x(v), y: Y + 30, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 900, fill: '#2b2d42' }, String(v)),
        S('text', { x: x(v), y: Y + 46, 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 700, fill: '#2b2d42' }, ['en punt', '1 quart', '2 quarts', '3 quarts', '4 quarts'][v / 15]));
    }
    if (m != null && m > 0 && m < 60) {
      const qp = H.quartProper(m);
      const camins = m % 15 && ambCamins ? [qp.abans * 15, qp.despres * 15] : [];
      if (salts) for (let v = 0; v + 5 <= m; v += 5) // salts de 5 minuts, com la taula del 5
        svg.append(S('path', { d: `M${x(v)} ${Y - 10} Q${x(v + 2.5)} ${Y - 30} ${x(v + 5)} ${Y - 10}`, fill: 'none', stroke: R.CURTA, 'stroke-width': 2.5 }),
          salts === 'sense' ? null : S('text', { x: x(v + 5), y: Y - 24, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 900, fill: R.CURTA }, String(v + 5))); // 'sense': només els salts, sense números (pista)
      camins.forEach(dest => {
        const curt = dest === qp.q * 15, mid = (x(m) + x(dest)) / 2, alt = 16, esq = dest < m;
        // cada etiqueta cap al seu costat, perquè no es trepitgin quan els camins són curts
        svg.append(S('path', { d: `M${x(m)} ${Y - 10} Q${mid} ${Y - 10 - alt * 2} ${x(dest)} ${Y - 10}`, fill: 'none', stroke: '#2b2d42', 'stroke-width': valors && curt ? 4 : 2, 'stroke-dasharray': valors && curt ? null : '5 4' }),
          S('text', { x: esq ? Math.min(mid, x(m) - 6) : Math.max(mid, x(m) + 6), y: Y - 16 - alt, 'text-anchor': esq ? 'end' : 'start', 'font-size': 13, 'font-weight': 900, fill: '#2b2d42' }, valors ? (curt ? '★ ' : '') + Math.abs(m - dest) + ' min' : '?'));
      });
      svg.append(S('circle', { cx: x(m), cy: Y, r: 8, fill: R.LLARGA, stroke: '#fff', 'stroke-width': 2.5 }));
      if (valors) svg.append(S('text', { x: x(m), y: Y + 30, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 900, fill: R.CURTA }, m % 15 ? String(m) : ''));
    }
    if (onPack) capses.forEach((r, k) => {
      // una zona tocable a sobre de cada paquet (també amb el teclat)
      const zona = S('rect', { class: 'rq-hit', x: r.getAttribute('x'), y: Y - 26, width: r.getAttribute('width'), height: 52, rx: 12, fill: 'transparent', tabindex: 0, role: 'button',
        'aria-label': ['Paquet d’en punt', 'Paquet d’un quart', 'Paquet de dos quarts', 'Paquet de tres quarts', 'Paquet d’en punt de l’hora que ve'][k] });
      const tria = () => onPack(k, r);
      zona.addEventListener('click', tria);
      zona.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tria(); } });
      svg.append(zona);
    });
    if (onPack) svg.setAttribute('role', 'group');
    return svg;
  };
  H.pistaDia = function (t) {
    const hh = Math.floor(t / 60);
    return h('div', { class: 'hint card' }, h('p', { class: 'hint-title' }, '💡 Com ho pots saber'),
      h('ol', { class: 'hint-steps' },
        hh >= 13 ? h('li', null, 'Després de les 12 del migdia, el rellotge digital continua: 13, 14, 15… Treu-ne 12 i sabràs on va l’agulla curta.') : h('li', null, 'Abans de les 12, el rellotge digital i el d’agulles tenen el mateix número d’hora.'),
        h('li', null, 'Recorda els quarts: es diuen de l’hora que ve.'),
        h('li', null, 'Mira la franja del dia per saber si és matí, migdia, tarda, vespre o nit.')),
      H.franja(t, { marca: false }));
  };
  /* Dos camins per fer salts a la recta del temps (tots dos valen; cadascú tria el que li va millor):
     A) fins a l'hora en punt, hores senceres i els minuts que queden; B) hores, quarts i minuts */
  H.METODES = [
    { id: 'punt', nom: '🕐 Camí 1: fins a l’en punt', passos: ['Primer salta fins a l’hora en punt.', 'Després salta hores senceres.', 'Al final, els minuts que queden. Suma tots els salts.'], salts: (a, b) => R.saltsNaturals(a, b) },
    { id: 'quarts', nom: '🍕 Camí 2: hores, quarts i minuts', passos: ['Primer salta hores senceres (+1 h) mentre no et passis.', 'Després salta quarts (+15 min).', 'Al final, els minuts que queden. Suma tots els salts.'], salts: (a, b) => R.saltsQuarts(a, b) }];
  /* «1 h + 2 quarts + 5 min = 1 hora i 35 minuts» */
  H.sumaSalts = (salts, des) => {
    const grups = []; let t = des; // salts seguits del mateix tipus junts, en l'ordre de la recta
    salts.forEach(s => { const d = s.fins - t, tip = s.text === '+1 h' ? 'h' : s.text === '+1 quart' ? 'q' : 'm'; t = s.fins;
      const g = grups[grups.length - 1]; if (g && g.tip === tip && tip !== 'm') { g.n++; g.min += d; } else grups.push({ tip, n: 1, min: d }); });
    const txt = g => g.tip === 'h' ? g.n + ' h' : g.tip === 'q' ? g.n + (g.n === 1 ? ' quart' : ' quarts') + ' (' + g.min + ' min)' : g.min + ' min';
    return grups.map(txt).join(' + ') + ' = ' + R.durada(t - des);
  };
  H.pistaDurada = (des, fins, amagaFinal) => h('div', { class: 'hint card' }, h('p', { class: 'hint-title' }, '💡 Fes salts a la recta del temps'),
    h('p', { class: 'small' }, 'Tria el camí que et vagi millor:'),
    H.METODES.map(mt => h('div', null, h('p', { class: 'hint-sub' }, mt.nom), h('ol', { class: 'hint-steps' }, mt.passos.map(x => h('li', null, x))))),
    R.recta(des, fins, { amagaFinal }));
  /* Solució amb els dos camins */
  H.dosCamins = (des, fins) => h('div', { class: 'dos-camins' }, H.METODES.map(mt => { const sl = mt.salts(des, fins);
    return h('div', { class: 'cami' }, h('p', { class: 'hint-sub' }, mt.nom), R.recta(des, fins, { salts: sl }), h('p', { class: 'small center' }, H.sumaSalts(sl, des))); }));

  /* Franja del dia (24 h) amb els moments i una marca */
  H.franja = function (t, { marca = true, activitats = [] } = {}) {
    const el = h('div', { class: 'franja', role: 'img', 'aria-label': 'El dia de 0 a 24 hores' + (marca ? ', marcat a les ' + R.dig(t, true) : '') },
      R.MOMENTS.map(x => h('span', { class: 'fr-tros', style: { flexGrow: x.fins - x.de, background: x.color } }, x.fins - x.de >= 180 ? x.e : '')),
      activitats.map(a => h('span', { class: 'fr-act', style: { left: (100 * a.t / 1440) + '%' }, title: a.nom }, a.e)),
      marca ? h('span', { class: 'fr-marca', style: { left: (100 * t / 1440) + '%' } }) : null);
    return h('div', { class: 'franja-wrap' }, el, h('div', { class: 'franja-hores' }, [0, 6, 12, 18, 24].map(x => h('small', null, x + ' h'))));
  };

  /* ---------- Preguntes de cada nivell ----------
     Cada pregunta: { clau, n, enunciat, visual, tipus: 'opcions' | 'posa' | 'teclat', opcions, objectiu, pista(), solucio() } */
  const paraules = t => R.diu(t);
  H.pregunta = function (n, t, tipus) {
    const nv = H.nivell(n);
    const clau = H.clau(n, t);
    if (n <= 5) {
      const m = t % 60;
      tipus = tipus || M.pick(n === 1 ? ['llegeix', 'posa', 'digital', 'quin'] : n >= 4 && m % 15 ? ['llegeix', 'llegeix', 'posa', 'digital', 'quin', 'escrit', 'proper', 'passa'] : ['llegeix', 'llegeix', 'posa', 'digital', 'quin', 'escrit']);
      if ((tipus === 'proper' || tipus === 'passa') && !(m % 15)) tipus = 'llegeix';
      const pista = () => H.pista(t, n);
      const solucio = () => h('div', { class: 'center' }, R.rellotge({ t, petit: true }).el, h('p', { class: 'say' }, R.diu(t, { punt: true }) + ' (' + R.dig(t) + ')'));
      if (tipus === 'proper' || tipus === 'passa') {
        const qp = H.quartProper(m), marca = H.QMARQUES[qp.q];
        const visual = () => R.rellotge({ t, anella: true, quarts: true, packs: n === 4, curta: false, amagaTitol: true }).el;
        const pistaQ = () => h('div', { class: 'hint card' }, h('p', { class: 'hint-title' }, '💡 Com ho pots saber'),
          h('ol', { class: 'hint-steps' }, h('li', null, 'Mira el número de fora on és l’agulla llarga.'), h('li', null, 'Compta els minuts fins al quart d’abans i fins al quart que ve. El camí més curt guanya.')),
          H.rectaQuarts(m, { valors: false }));
        const solQ = () => h('div', { class: 'center' }, H.rectaQuarts(m), h('p', { class: 'say' },
          `L’agulla és al minut ${m}. El més proper és ${marca.el} (${marca.on}), a ${qp.dist} ${qp.dist === 1 ? 'minut' : 'minuts'}: ${qp.passa ? 'ja l’ha passat' : 'encara hi ha d’arribar'}.`));
        if (tipus === 'proper') return { clau, n, tipus: 'opcions', enunciat: 'Quin quart és més a prop de l’agulla llarga?', visual, pista: pistaQ, solucio: solQ,
          opcions: M.shuffle(H.QMARQUES.slice(0, 4).map((x, i) => ({ v: i, s: `${x.nom} (${x.on})`, ok: qp.q % 4 === i }))) };
        return { clau, n, tipus: 'opcions', enunciat: `El més proper és ${marca.el} (${marca.on}). L’agulla llarga ja l’ha passat o encara hi ha d’arribar?`, visual, pista: pistaQ, solucio: solQ,
          opcions: [{ v: 1, s: '✅ Ja l’ha passat: diem «i…»', ok: qp.passa }, { v: 0, s: '⏳ Encara hi ha d’arribar: diem «menys…» o «falten…»', ok: !qp.passa }] };
      }
      if (tipus === 'llegeix') return { clau, n, tipus: 'opcions', enunciat: 'Quina hora és?', visual: () => R.rellotge({ t }).el, opcions: H.opcions(t, n, paraules), pista, solucio };
      if (tipus === 'digital') return { clau, n, tipus: 'opcions', enunciat: 'Quina hora marca el rellotge digital?', visual: () => R.rellotge({ t }).el, opcions: H.opcions(t, n, x => R.dig(x)), pista, solucio, gran: true };
      if (tipus === 'escrit') return { clau, n, tipus: 'opcions', enunciat: 'Com es diu aquesta hora?', visual: () => R.digital(t), opcions: H.opcions(t, n, paraules), pista, solucio };
      if (tipus === 'quin') return { clau, n, tipus: 'opcions', enunciat: R.diu(t, { punt: true }) + ' Quin rellotge és?', opcions: H.opcions(t, n, x => x).map(o => Object.assign(o, { node: () => R.rellotge({ t: o.v, petit: true, amagaTitol: true }).el, s: 'Rellotge ' + (o.ok ? 'bo' : R.dig(o.v)) })), pista, solucio, rellotges: true };
      return { clau, n, tipus: 'posa', enunciat: 'Posa-hi les agulles: ' + R.diu(t).toLowerCase(), objectiu: t, pas: nv.pas, pista, solucio };
    }
    if (n === 6) {
      tipus = tipus || M.pick(['dig2par', 'par2dig', 'moment']);
      const solucio = () => h('div', { class: 'center' }, R.digital(t, true), h('p', { class: 'say' }, R.diu(t, { moment: true, punt: true })));
      const pista = () => H.pistaDia(t);
      if (tipus === 'par2dig') return { clau, n, tipus: 'opcions', enunciat: R.diu(t, { moment: true, punt: true }) + ' Què marca el rellotge digital?', opcions: H.opcions24(t, x => R.dig(x, true)), pista, solucio, gran: true };
      if (tipus === 'moment') return { clau, n, tipus: 'opcions', enunciat: 'En quin moment del dia són les ' + R.dig(t, true) + '?', visual: () => R.digital(t, true), opcions: M.shuffle(['mati', 'migdia', 'tarda', 'vespre', 'nit'].map(id => ({ v: id, s: R.MOMENTS.find(x => x.id === id).e + ' ' + R.MOMENTS.find(x => x.id === id).nom.replace(/^(de la|del) /, ''), ok: R.momentDe(t).id.replace('2', '') === id }))), pista, solucio };
      return { clau, n, tipus: 'opcions', enunciat: 'Com es diu aquesta hora?', visual: () => R.digital(t, true), opcions: H.opcions24(t, x => R.diu(x, { moment: true })), pista, solucio };
    }
    // nivell 7: durades
    tipus = tipus || M.pick(['sera', 'sera', 'dura']);
    const dur = M.pick([10, 15, 20, 25, 30, 40, 45, 50, 60, 75, 90, 105, 120]);
    const des = t, fins = t + dur;
    const ACT = M.pick([['🎬', 'La pel·lícula'], ['⚽', 'L’entrenament'], ['🎹', 'La classe de música'], ['🏊', 'La piscina'], ['🎂', 'La festa'], ['🧪', 'El taller']]);
    if (tipus === 'sera') {
      return { clau: H.clau(7, dur), n, tipus: 'opcions', enunciat: `${ACT[0]} ${ACT[1]} comença a l’hora del rellotge i dura ${R.durada(dur)}. A quina hora acaba?`,
        visual: () => R.rellotge({ t: des }).el, opcions: H.opcionsDurada(fins, x => R.aLes(x)), pista: () => H.pistaDurada(des, fins, true),
        solucio: () => h('div', { class: 'center' }, H.dosCamins(des, fins), h('p', { class: 'say' }, 'Acaba ' + R.aLes(fins, { punt: true }).toLowerCase())) };
    }
    return { clau: H.clau(7, dur), n, tipus: 'teclat', enunciat: `${ACT[0]} ${ACT[1]} comença a les ${R.dig(des)} i acaba a les ${R.dig(fins)}. Quants minuts dura?`,
      visual: () => h('div', { class: 'duo' }, R.rellotge({ t: des, petit: true }).el, h('span', { class: 'duo-fl' }, '→'), R.rellotge({ t: fins, petit: true }).el),
      objectiu: dur, unitat: 'minuts', pista: () => H.pistaDurada(des, fins, false),
      solucio: () => h('div', { class: 'center' }, H.dosCamins(des, fins), h('p', { class: 'say' }, `Dura ${dur} minuts (${R.durada(dur)}).`)) };
  };
  H.opcions24 = function (t, mostra) {
    const c = [t + 720, t - 720, t + 60, t - 60, t + 15, t - 15].map(x => ((x % 1440) + 1440) % 1440);
    const vistes = new Set([mostra(t)]); const out = [{ v: t, s: mostra(t), ok: true }];
    for (const x of M.shuffle(c)) { const s = mostra(x); if (!vistes.has(s)) { vistes.add(s); out.push({ v: x, s }); } if (out.length === 4) break; }
    return M.shuffle(out);
  };
  H.opcionsDurada = function (t, mostra) {
    const c = [t + 5, t - 5, t + 10, t - 10, t + 60, t - 60, t + 15, t + 30];
    const vistes = new Set([mostra(t)]); const out = [{ v: t, s: mostra(t), ok: true }];
    for (const x of M.shuffle(c)) { const s = mostra(x); if (!vistes.has(s)) { vistes.add(s); out.push({ v: x, s }); } if (out.length === 4) break; }
    return M.shuffle(out);
  };

  /* ---------- Motor de pràctica ---------- */
  H.quiz = function (container, { preguntes, mode = 'practica', nivell = null, again }) {
    const total = preguntes.length;
    const cua = preguntes.map(q => Object.assign({ retry: false }, q));
    let idx = 0, primera = 0, fetes = 0;
    const costen = [];
    const bar = h('i');
    const prog = h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': total }, bar);
    const card = h('div', { class: 'quiz-card card' });
    container.append(prog, card);
    const setProg = () => { bar.style.width = (100 * fetes / total) + '%'; prog.setAttribute('aria-valuenow', fetes); };
    setProg();

    function ask() {
      if (idx >= cua.length) return end();
      const q = cua[idx];
      let intents = 0, ajuda = q.retry;
      card.replaceChildren();
      const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
      const pistaSlot = h('div', { class: 'hint-slot' });
      const btnPista = h('button', { class: 'btn btn-soft btn-sm', type: 'button', onclick: () => { ajuda = true; mostraPista(); } }, '💡 Pista');
      const zona = h('div', { class: 'q-zona' });
      card.append(
        h('div', { class: 'q-meta' }, q.retry ? h('span', { class: 'tag tag-warm' }, '🔁 La repassem') : h('span', null, `Pregunta ${fetes + 1} de ${total}`), btnPista),
        h('p', { class: 'q-txt' }, q.enunciat), ...(q.visual ? [q.visual()] : []), zona, fb, pistaSlot);
      function mostraPista() { pistaSlot.replaceChildren(q.pista()); btnPista.disabled = true; }
      let bloqueja = () => {};
      function encert() {
        bloqueja();
        if (!q.retry && intents === 0) { H.record(q.clau, true, ajuda); if (!ajuda) primera++; }
        fb.className = 'feedback good'; fb.textContent = M.pick(M.PRAISE);
        M.bounce(zona);
        if (!q.retry) fetes++;
        idx++; setProg();
        setTimeout(ask, intents || ajuda ? 1600 : 900);
      }
      function error() {
        intents++;
        M.shake(zona);
        if (intents === 1) {
          if (!q.retry) { H.record(q.clau, false); costen.push(q); cua.push(Object.assign({}, q, { retry: true })); }
          fb.className = 'feedback bad'; fb.textContent = 'Gairebé! Mira la pista i torna-ho a provar.';
          ajuda = true; mostraPista();
        } else {
          bloqueja();
          fb.className = 'feedback bad'; fb.textContent = q.retry ? 'Ja la tens més a prop! Mira-la bé:' : 'No passa res: la tornarem a fer al final. Mira-la bé:';
          pistaSlot.replaceChildren(q.solucio());
          if (!q.retry) fetes++;
          idx++; setProg();
          const seg = h('button', { class: 'btn btn-primary', type: 'button', onclick: ask }, 'Continua →');
          zona.after(seg); seg.focus();
        }
      }
      if (q.tipus === 'opcions') {
        const bs = q.opcions.map(o => h('button', { class: 'opt' + (q.gran ? ' opt-gran' : '') + (q.rellotges ? ' opt-rell' : ''), type: 'button', 'aria-label': o.node ? o.s : null,
          onclick: e => { if (o.ok) { e.currentTarget.classList.add('ok'); encert(); } else { e.currentTarget.classList.add('ko'); e.currentTarget.disabled = true; error(); } } }, o.node ? o.node() : o.s));
        zona.append(h('div', { class: 'opts' + (q.rellotges ? ' opts-rell' : '') }, bs));
        bloqueja = () => bs.forEach(b => { b.disabled = true; });
      } else if (q.tipus === 'posa') {
        const r = R.rellotgeMou({ t: Math.floor(((q.objectiu + M.pick([120, 200, 300, 430])) % 720) / q.pas) * q.pas, pas: q.pas });
        const comprova = h('button', { class: 'btn btn-primary', type: 'button', onclick: () => { if (r.get() === q.objectiu % 720) encert(); else error(); } }, '✓ Comprova');
        zona.append(r.wrap, h('div', { class: 'center' }, comprova));
        bloqueja = () => { comprova.disabled = true; };
      } else {
        const kp = M.keypad(v => { if (v === q.objectiu) encert(); else { kp.clear(); error(); } }, { maxLen: 3 });
        zona.append(h('div', { class: 'q' }, kp.display, h('small', { class: 'q-unitat' }, ' ' + q.unitat)), kp.el);
        bloqueja = () => { kp.disabled = true; };
      }
    }
    function end() {
      const ratio = primera / total;
      const stars = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1;
      M.logSession(mode, primera, total - primera, nivell != null ? { nv: nivell } : null);
      if (mode === 'nivell' && nivell != null) H.estudia(nivell);
      M.finish(container, { stars, lines: [`Has encertat ${primera} de ${total} a la primera.`],
        extra: costen.length ? h('div', { class: 'missed' }, h('p', { class: 'muted' }, 'Aquestes et costen una mica. Les tornarem a fer aviat.')) : null, again });
    }
    ask();
  };
})(window.M);
