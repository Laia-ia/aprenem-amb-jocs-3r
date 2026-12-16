/* Quina hora és? · mòdul per a la zona de pares (el carrega comu/js/pares.js, després de rellotge.js i hora.js) */
'use strict';
(function (M) {
  const { h } = M;
  const P = M.PARES, H = M.HORA, R = M.REL;
  const MODES = { nivell: 'Pràctica', repas: 'Repàs intel·ligent', memoria: 'Memòria', uneix: 'Uneix les parelles', posa: 'Posa-hi les agulles', salta: 'Salta al quart', errors: "Caça l'error", sera: 'Quina hora serà?', ordena: 'Ordena el dia', problemes: 'Problemes del dia' };
  const meves = p => p.sessions.filter(s => s.conc === 'hora');

  function resum(p) {
    const est = H.estudiats(p);
    const general = H.NIVELLS.reduce((s, nv) => s + H.domini(nv.n, p), 0) / H.NIVELLS.length;
    return { pct: general, linia: ` · ${est.length} de 7 nivells estudiats` };
  }

  function detall(p) {
    const wrap = h('div');
    const recent = meves(p).filter(s => Date.now() - s.d < 30 * 86400000);
    const ok = recent.reduce((s, x) => s + (x.ok || 0), 0), ko = recent.reduce((s, x) => s + (x.ko || 0), 0);
    wrap.append(h('div', { class: 'kpis' }, P.kpi('🎯', P.pct(ok, ko), 'encerts (30 dies)'), P.kpi('🧩', String(meves(p).length), 'activitats fetes')));
    // nivells
    const est = H.estudiats(p);
    wrap.append(h('div', { class: 'card' }, h('h3', null, 'Domini per nivell'),
      h('p', { class: 'muted small' }, 'Nivells estudiats: ' + (est.length ? est.join(', ') : 'encara cap') + '. El repàs intel·ligent només pregunta aquests.'),
      h('div', { class: 'tbars' }, H.NIVELLS.map(nv => { const m = H.domini(nv.n, p); return h('div', { class: 'tbar' }, h('b', { style: { color: nv.color } }, String(nv.n)), h('div', { class: 'tbar-track' }, h('i', { style: { width: Math.round(m * 100) + '%', background: nv.color } })), h('small', null, nv.nom + ' · ' + Math.round(m * 100) + '%')); }))));
    // mapa de les hores: 12 hores × 12 posicions de 5 minuts
    const fets = H.dades(p).fets;
    const cel = (hh, m) => {
      const fs = Object.entries(fets).filter(([k]) => { if (!k.startsWith('h:')) return false; const [, x, y] = k.split(':'); return (+x % 12) === hh % 12 && Math.floor(+y / 5) * 5 === m; }).map(([, f]) => f);
      if (!fs.length) return 'new';
      const f = fs.reduce((a, b) => ({ b: Math.min(a.b, b.b), ok: a.ok + b.ok, ko: a.ko + b.ko, last: Math.max(a.last, b.last) }));
      return H.level(f);
    };
    const heat = h('div', { class: 'heat heat-hora' });
    heat.append(h('span', { class: 'hh' }, ''));
    for (let m = 0; m < 60; m += 5) heat.append(h('span', { class: 'hh' }, ':' + String(m).padStart(2, '0')));
    for (let hh = 1; hh <= 12; hh++) {
      heat.append(h('span', { class: 'hh' }, String(hh)));
      for (let m = 0; m < 60; m += 5) heat.append(h('span', { class: 'hc ' + cel(hh, m), title: R.dig(hh * 60 + m) + ' · ' + R.diu(hh * 60 + m) }));
    }
    wrap.append(h('div', { class: 'card' }, h('h3', null, 'Mapa de les hores'),
      h('p', { class: 'muted small' }, 'Cada fila és una hora i cada columna, 5 minuts més. La primera columna són les hores en punt; :30, els dos quarts; :15 i :45, els quarts.'),
      heat, h('div', { class: 'legend' }, h('span', { class: 'lg new' }, 'No feta'), h('span', { class: 'lg low' }, 'Costa'), h('span', { class: 'lg mid' }, 'En camí'), h('span', { class: 'lg good' }, 'Dominada'))));
    // hores que costen
    const dures = Object.entries(fets).filter(([, f]) => f.ko > 0).sort((a, b) => (b[1].ko - b[1].b) - (a[1].ko - a[1].b)).slice(0, 6);
    const nomClau = k => { const [t, x, y] = k.split(':'); if (t === 'q') return 'Durada de ' + R.durada(+x); const min = +x * 60 + +y; return t === 'd' ? R.dig(min, true) + ' · ' + R.diu(min, { moment: true }) : R.dig(min) + ' · ' + R.diu(min); };
    wrap.append(h('div', { class: 'card' }, h('h3', null, 'Hores que costen'),
      dures.length ? h('div', { class: 'hard' }, dures.map(([k, f]) => h('div', { class: 'hard-row' }, h('b', null, nomClau(k)), h('small', null, `${f.ko} ${M.plural(f.ko, 'error', 'errors')} · ${f.ok} ${M.plural(f.ok, 'encert', 'encerts')}`))))
        : h('p', { class: 'muted' }, 'Encara no hi ha errors registrats.'),
      h('p', { class: 'muted small' }, 'Idea per a casa: pregunteu l’hora en moments reals del dia (abans de sopar, en sortir de l’escola) i que la digui amb quarts.')));
    // el seu dia
    wrap.append(h('div', { class: 'card' }, h('h3', null, 'El seu dia'), H.franja(0, { marca: false, activitats: H.dia(p) }),
      h('p', { class: 'muted small' }, H.dia(p).map(a => a.e + ' ' + R.dig(a.t, true)).join(' · '))));
    // activitat
    const last = meves(p).slice(-8).reverse();
    wrap.append(h('div', { class: 'card' }, h('h3', null, 'Darreres activitats'),
      last.length ? h('ul', { class: 'act' }, last.map(s => h('li', null, h('span', null, new Date(s.d).toLocaleDateString('ca-ES', { day: 'numeric', month: 'short' }) + ' · ' + (MODES[s.mode] || s.mode) + (s.nv ? ' (nivell ' + s.nv + ')' : '')), h('small', null, `${s.ok} ✓ · ${s.ko} ✗`))))
        : h('p', { class: 'muted' }, 'Encara no ha fet cap activitat.'),
      h('p', { class: 'muted small' }, 'Eines explorades: ' + (Object.keys(H.dades(p).eines).map(k => (H.EINES || []).find(e => e.id === k)).filter(Boolean).map(e => e.t).join(', ') || 'cap'))));
    return wrap;
  }

  M.registraPares({ id: 'hora', resum, detall });
})(window.M);
