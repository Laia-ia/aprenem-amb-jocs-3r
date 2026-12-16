/* Taules en joc · dades pròpies del tema: amics de cada taula, caixes de Leitner per operació,
   taules estudiades i selector de taules per als jocs. (La part comuna és a comu/js/nucli.js.) */
'use strict';
(function (M) {
  M.del = n => (n === 1 || n === 11) ? "de l'" + n : 'del ' + n; // "taula del 4", "taula de l'1"
  M.TAULES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  /* ---------- Amics de cada taula (on trobem el nombre al món real) ---------- */
  M.AMICS = [
    { n: 0, e: '🍩', nom: 'el dònut', color: '#8e98ad', on: 'El dònut té un forat al mig: zero!' },
    { n: 1, e: '🦄', nom: "l'unicorn", color: '#b77ee8', on: "L'unicorn només té 1 banya." },
    { n: 2, e: '🐧', nom: 'el pingüí', color: '#3d9be9', on: 'El pingüí camina amb 2 potes.' },
    { n: 3, e: '☘️', nom: 'el trèvol', color: '#2eae63', on: 'El trèvol té 3 fulles.' },
    { n: 4, e: '🐱', nom: 'el gat', color: '#f08a24', on: 'El gat té 4 potes.' },
    { n: 5, e: '⭐', nom: "l'estrella", color: '#e2ab00', on: "L'estrella té 5 puntes, com els 5 dits d'una mà." },
    { n: 6, e: '🐞', nom: 'la marieta', color: '#e64a4a', on: 'Els insectes, com la marieta, tenen 6 potes.' },
    { n: 7, e: '🌈', nom: "l'arc de Sant Martí", color: '#7b68ee', on: "L'arc de Sant Martí té 7 colors. I la setmana, 7 dies!" },
    { n: 8, e: '🐙', nom: 'el pop', color: '#ec5f9e', on: 'El pop té 8 braços.' },
    { n: 9, e: '#️⃣', nom: 'el tres en ratlla', color: '#16a5a0', on: 'El tauler del tres en ratlla té 9 caselles.' },
    { n: 10, e: '🙌', nom: 'les mans', color: '#d8693f', on: 'Entre les dues mans tenim 10 dits.' }
  ];
  M.color = n => M.AMICS[n] ? M.AMICS[n].color : '#5b5bd6';
  M.OBJECTES = ['🍪', '🍓', '🍒', '🍋', '🍊', '🫐', '🧁', '🍇', '🍬', '🥕', '🍎'];

  /* ---------- Model de progrés per operació (caixes de Leitner 0–5) ---------- */
  const DIA = 86400000;
  const INTERVAL = [0, 0, 1, 2, 4, 8]; // dies fins que toca repassar segons la caixa
  M.key = (a, b) => a <= b ? a + 'x' + b : b + 'x' + a;
  M.fact = (p, a, b) => (p && p.facts[M.key(a, b)]) || { b: 0, ok: 0, ko: 0, last: 0, up: 0, ms: 0 };
  M.record = function (a, b, correct, helped, ms) {
    const p = M.me(); if (!p) return;
    const k = M.key(a, b);
    const f = p.facts[k] || (p.facts[k] = { b: 0, ok: 0, ko: 0, last: 0, up: 0, ms: 0 });
    const now = Date.now();
    if (correct) {
      f.ok++;
      // només puja de caixa si no ha calgut ajuda, i com a molt un cop cada 8 h a partir de la caixa 2
      if (!helped && (f.b < 2 || now - f.up > 8 * 3600000)) { f.b = Math.min(5, f.b + 1); f.up = now; }
      if (ms && !helped) f.ms = f.ms ? Math.round(f.ms * 0.7 + ms * 0.3) : ms;
    } else {
      f.ko++;
      f.b = Math.max(0, f.b - 2);
    }
    f.last = now;
    M.saveSoon();
  };
  M.level = f => !f.last ? 'new' : f.b >= 4 ? 'good' : (f.b === 0 || f.ko > f.ok) ? 'low' : 'mid';
  M.isDue = f => !f.last || Date.now() - f.last >= INTERVAL[f.b] * DIA;
  M.tableMastery = function (n, p = M.me()) {
    let s = 0;
    for (const i of M.TAULES) s += M.fact(p, n, i).b;
    return s / (5 * 11);
  };
  M.tableStars = function (n, p = M.me()) {
    const m = M.tableMastery(n, p);
    return m >= 0.85 ? 3 : m >= 0.55 ? 2 : m >= 0.25 ? 1 : 0;
  };
  M.tableSeen = (n, p = M.me()) => M.TAULES.some(i => M.fact(p, n, i).last);

  /* Tria intel·ligent de preguntes: prioritza les que fallen, les que toca repassar i en presenta de noves a poc a poc */
  M.smartPick = function (tables, count = 10) {
    const p = M.me();
    const seenKeys = new Set();
    const cands = [];
    for (const t of tables) for (const i of M.TAULES) {
      const k = M.key(t, i); if (seenKeys.has(k)) continue; seenKeys.add(k);
      const f = M.fact(p, t, i);
      let w;
      if (!f.last) w = 1.6;
      else {
        w = Math.pow(5 - f.b, 2) * 0.6 + 0.3;
        if (M.isDue(f)) w += 3;
        w += Math.min(f.ko, 4) * 0.8;
        if (f.b >= 4 && !M.isDue(f)) w *= 0.25;
      }
      if (t <= 1 || i <= 1) w *= 0.3; // el 0 i l'1 són fàcils: que surtin menys
      cands.push({ a: t, b: i, w });
    }
    const out = [];
    while (out.length < count && cands.length) {
      const tot = cands.reduce((s, c) => s + c.w, 0);
      let r = Math.random() * tot, idx = 0;
      for (; idx < cands.length - 1; idx++) { r -= cands[idx].w; if (r <= 0) break; }
      const c = cands.splice(idx, 1)[0];
      out.push(Math.random() < 0.5 ? [c.a, c.b] : [c.b, c.a]);
    }
    while (out.length < count && out.length) out.push(M.pick(out)); // per si hi ha poques operacions
    return out;
  };
  /* Operacions per practicar una sola taula (sempre la taula com a primer o segon factor) */
  M.tablePick = function (n, count = 10) {
    const p = M.me();
    const items = M.TAULES.map(i => {
      const f = M.fact(p, n, i);
      let w = f.last ? Math.pow(5 - f.b, 2) * 0.5 + 0.4 + Math.min(f.ko, 4) * 0.6 : 1.4;
      if (i <= 1) w *= 0.35;
      return { i, w };
    });
    const out = [];
    let pool = [...items];
    while (out.length < count) {
      if (!pool.length) pool = [...items];
      const tot = pool.reduce((s, c) => s + c.w, 0);
      let r = Math.random() * tot, idx = 0;
      for (; idx < pool.length - 1; idx++) { r -= pool[idx].w; if (r <= 0) break; }
      const c = pool.splice(idx, 1)[0];
      out.push(Math.random() < 0.65 ? [n, c.i] : [c.i, n]);
    }
    return out;
  };

  /* Taules estudiades a la secció "Les taules": en acabar-ne la pràctica o després d'una estona dins la taula */
  M.markStudied = function (n) {
    const p = M.me(); if (!p) return;
    p.studied = p.studied || {};
    if (!p.studied[n]) { p.studied[n] = Date.now(); M.save(); }
  };
  M.studiedTables = function (p = M.me()) {
    if (!p) return [];
    const st = Object.assign({}, p.studied || {});
    (p.sessions || []).forEach(s => { if (s.mode === 'taula' && s.t != null && !st[s.t]) st[s.t] = s.d; }); // perfils antics
    return Object.keys(st).map(Number).filter(n => n >= 0 && n <= 10).sort((a, b) => a - b);
  };
  M.markTool = id => { const p = M.me(); if (p && !p.tools[id]) { p.tools[id] = Date.now(); M.saveSoon(); } };

  /* Selector de taules (xips) per als jocs */
  M.tablePicker = function (selected, onChange, { min = 1, exclude = [] } = {}) {
    let sel = new Set(selected);
    const wrap = M.h('div', { class: 'chips', role: 'group', 'aria-label': 'Taules' });
    function paint() {
      wrap.replaceChildren();
      M.TAULES.filter(n => !exclude.includes(n)).forEach(n => wrap.append(M.h('button', {
        class: 'chip' + (sel.has(n) ? ' on' : ''), type: 'button', style: { '--c': M.color(n) }, 'aria-pressed': sel.has(n) ? 'true' : 'false',
        onclick: () => {
          if (sel.has(n)) { if (sel.size <= min) { M.toast('Tria com a mínim una taula'); return; } sel.delete(n); } else sel.add(n);
          paint(); onChange([...sel].sort((a, b) => a - b));
        }
      }, String(n))));
      wrap.append(M.h('button', { class: 'chip chip-all', type: 'button', onclick: () => {
        const all = M.TAULES.filter(n => !exclude.includes(n));
        sel = sel.size === all.length ? new Set(all.slice(all.length > 3 ? 2 : 0).slice(0, min)) : new Set(all);
        paint(); onChange([...sel].sort((a, b) => a - b));
      } }, sel.size === M.TAULES.filter(n => !exclude.includes(n)).length ? 'Cap' : 'Totes'));
    }
    paint();
    return wrap;
  };
  M.defaultTables = function (exclude = []) {
    const p = M.me();
    let t = (p && p.lastTables && p.lastTables.length) ? p.lastTables : [2, 3, 4, 5];
    t = t.filter(n => !exclude.includes(n));
    return t.length ? t : [2, 3, 4, 5];
  };
  M.rememberTables = t => { const p = M.me(); if (p) { p.lastTables = t; M.saveSoon(); } };
})(window.M);
