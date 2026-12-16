/* Taules en joc · mòdul per a la zona de pares (el carrega comu/js/pares.js quan cal,
   després de taules.js, visuals.js i eines.js, que defineixen les operacions, els trucs i les eines) */
'use strict';
(function (M) {
  const { h } = M;
  const P = M.PARES;
  const MODES = { repas: 'Repàs intel·ligent', taula: 'Pràctica', memoria: 'Memòria', uneix: 'Uneix les parelles', grups: 'Fes grups', forats: 'Taula amb forats', barreja: 'Forats barrejats', errors: "Caça l'error", problemes: 'Problemes' };
  const meves = p => p.sessions.filter(s => !s.conc || s.conc === 'taules'); // les d'abans del portal no porten tema

  function resum(p) {
    const mastered = Object.values(p.facts).filter(f => f.b >= 4).length;
    const st = M.studiedTables(p).length;
    return { pct: mastered / 66, linia: ` · ${st} de 11 taules estudiades · ${mastered} de 66 operacions dominades` };
  }

  function detall(p) {
    const wrap = h('div');
    const now = Date.now();
    const recent = meves(p).filter(s => now - s.d < 30 * 86400000);
    const ok = recent.reduce((s, x) => s + (x.ok || 0), 0), ko = recent.reduce((s, x) => s + (x.ko || 0), 0);
    const mastered = Object.values(p.facts).filter(f => f.b >= 4).length;
    wrap.append(h('div', { class: 'kpis' }, P.kpi('🎯', P.pct(ok, ko), 'encerts (30 dies)'), P.kpi('✅', mastered + '/66', 'operacions dominades')));
    // mapa de calor
    const heat = h('div', { class: 'heat' });
    heat.append(h('span', { class: 'hh' }, '×'));
    M.TAULES.forEach(c => heat.append(h('span', { class: 'hh' }, String(c))));
    M.TAULES.forEach(r => {
      heat.append(h('span', { class: 'hh' }, String(r)));
      M.TAULES.forEach(c => {
        const f = M.fact(p, r, c);
        const lvl = M.level(f);
        heat.append(h('span', { class: 'hc ' + lvl, title: `${r}×${c}: ${f.ok} encerts, ${f.ko} errors` }));
      });
    });
    wrap.append(h('div', { class: 'card' }, h('h3', null, 'Mapa de les operacions'),
      h('p', { class: 'muted small' }, 'Cada casella és una operació. 3 × 7 i 7 × 3 compten com la mateixa.'), heat,
      h('div', { class: 'legend' }, h('span', { class: 'lg new' }, 'No feta'), h('span', { class: 'lg low' }, 'Costa'), h('span', { class: 'lg mid' }, 'En camí'), h('span', { class: 'lg good' }, 'Dominada'))));
    // taules
    const st = M.studiedTables(p);
    wrap.append(h('div', { class: 'card' }, h('h3', null, 'Domini per taula'),
      h('p', { class: 'muted small' }, 'Taules estudiades a «Les taules»: ' + (st.length ? st.join(', ') : 'encara cap') + '. Són les que fa servir «Forats barrejats» per defecte.'),
      h('div', { class: 'tbars' }, M.TAULES.map(n => { const m = M.tableMastery(n, p); return h('div', { class: 'tbar' }, h('b', { style: { color: M.color(n) } }, String(n)), h('div', { class: 'tbar-track' }, h('i', { style: { width: Math.round(m * 100) + '%', background: M.color(n) } })), h('small', null, Math.round(m * 100) + '%')); }))));
    // operacions que costen
    const hard = Object.entries(p.facts).filter(([, f]) => f.ko > 0).sort((a, b) => (b[1].ko - b[1].b) - (a[1].ko - a[1].b)).slice(0, 8);
    wrap.append(h('div', { class: 'card' }, h('h3', null, 'Operacions que costen'),
      hard.length ? h('div', { class: 'hard' }, hard.map(([k, f]) => { const [a, b] = k.split('x').map(Number); return h('div', { class: 'hard-row' }, h('b', null, `${a} × ${b} = ${a * b}`), h('small', null, `${f.ko} ${M.plural(f.ko, 'error', 'errors')} · ${f.ok} ${M.plural(f.ok, 'encert', 'encerts')}`), h('small', { class: 'muted' }, M.hint(a, b).title)); }))
        : h('p', { class: 'muted' }, 'Encara no hi ha errors registrats.'),
      hard.length ? h('p', { class: 'muted small' }, 'El repàs intel·ligent ja les pregunta més sovint. A la tercera columna hi ha el truc que l’app li proposa.') : null));
    // activitat
    const last = [...meves(p)].reverse().slice(0, 8);
    wrap.append(h('div', { class: 'card' }, h('h3', null, 'Darreres activitats'),
      last.length ? h('ul', { class: 'act' }, last.map(s => h('li', null, h('span', null, new Date(s.d).toLocaleDateString('ca-ES', { day: 'numeric', month: 'short' }) + ' · ' + (MODES[s.mode] || s.mode) + (s.t != null ? ' ' + s.t : '')), h('small', null, `${s.ok} ✓ · ${s.ko} ✗`))))
        : h('p', { class: 'muted' }, 'Encara no ha fet cap activitat.'),
      h('p', { class: 'muted small' }, 'Eines explorades: ' + (Object.keys(p.tools).filter(k => M.EINES.some(e => e.id === k)).map(k => M.EINES.find(e => e.id === k).t).join(', ') || 'cap'))));
    return wrap;
  }

  M.registraPares({ id: 'taules', resum, detall });
})(window.M);
