/* El nom · mòdul per a la zona de pares (el carrega comu/js/pares.js després de paraules.js) */
'use strict';
(function (M) {
  const { h } = M;
  const P = M.PARES;
  const MODES = { practica: 'Pràctica', classifica: 'Classifica', majuscules: 'Majúscules perdudes', memoria: 'Memòria', error: "Caça l'error",
    'entendre-nom': 'Prova-ho: què és un nom', 'entendre-tipus': 'Prova-ho: comú o propi', 'entendre-genere': 'Prova-ho: gènere', 'entendre-nombre': 'Prova-ho: nombre' };
  const meves = p => p.sessions.filter(s => s.conc === 'nom');

  function resum(p) {
    const parts = M.partsFetes(p).length, dom = M.dominades(p);
    return { pct: 0.4 * parts / M.PARTS.length + 0.6 * Math.min(1, dom / M.OBJECTIU_DOMINADES),
      linia: ` · ${parts} de ${M.PARTS.length} parts enteses · ${dom} ${M.plural(dom, 'paraula dominada', 'paraules dominades')}` };
  }

  function detall(p) {
    const d = M.dadesNom(p);
    const wrap = h('div');
    const recent = meves(p).filter(s => Date.now() - s.d < 30 * 86400000);
    const ok = recent.reduce((s, x) => s + (x.ok || 0), 0), ko = recent.reduce((s, x) => s + (x.ko || 0), 0);
    wrap.append(h('div', { class: 'kpis' }, P.kpi('🎯', P.pct(ok, ko), 'encerts (30 dies)'), P.kpi('✅', String(M.dominades(p)), 'dominades')));
    wrap.append(h('div', { class: 'card' }, h('h3', null, 'Parts enteses'),
      h('div', { class: 'chips static' }, M.PARTS.map(x => h('span', { class: 'chip' + (d.parts[x.id] ? ' on' : ''), style: { '--c': x.c } }, (d.parts[x.id] ? '✓ ' : '') + x.t))),
      h('p', { class: 'muted small' }, 'Una part queda entesa quan fa el «Prova-ho» o s’hi queda uns 20 segons.')));
    // encerts per habilitat
    const per = {};
    for (const [k, f] of Object.entries(d.f)) { const t = k.split(':')[0]; const x = per[t] = per[t] || { ok: 0, ko: 0, n: 0, dom: 0 }; x.ok += f.ok; x.ko += f.ko; x.n++; if (f.b >= 3) x.dom++; }
    wrap.append(h('div', { class: 'card' }, h('h3', null, 'Com va cada cosa'),
      h('div', { class: 'tbars' }, Object.entries(M.HABILITATS).map(([t, nom]) => {
        const x = per[t] || { ok: 0, ko: 0, n: 0, dom: 0 };
        const frac = x.ok + x.ko ? x.ok / (x.ok + x.ko) : 0;
        return h('div', { class: 'tbar', style: { gridTemplateColumns: '9.5rem 1fr 2.75rem' } }, h('b', null, nom), h('div', { class: 'tbar-track' }, h('i', { style: { width: Math.round(frac * 100) + '%', background: '#e5484d' } })),
          h('small', null, x.ok + x.ko ? P.pct(x.ok, x.ko) : '—'));
      })),
      h('p', { class: 'muted small' }, 'Percentatge d’encerts de cada tipus de pregunta.')));
    // el que costa
    const costen = Object.entries(d.f).filter(([, f]) => f.ko > 0).sort((a, b) => (b[1].ko - b[1].b) - (a[1].ko - a[1].b)).slice(0, 8);
    wrap.append(h('div', { class: 'card' }, h('h3', null, 'El que costa'),
      costen.length ? h('div', { class: 'hard' }, costen.map(([k, f]) => { const [t, w] = k.split(':'); return h('div', { class: 'hard-row' }, h('b', null, t === 'frase' ? '«' + M.FRASES[+w].replace(/\*/g, '') + '»' : w), h('small', null, M.HABILITATS[t] || t), h('small', { class: 'muted' }, `${f.ko} ${M.plural(f.ko, 'error', 'errors')} · ${f.ok} ${M.plural(f.ok, 'encert', 'encerts')}`)); }))
        : h('p', { class: 'muted' }, 'Encara no hi ha errors registrats.'),
      costen.length ? h('p', { class: 'muted small' }, 'La pràctica ja les pregunta més sovint.') : null));
    const last = [...meves(p)].reverse().slice(0, 8);
    wrap.append(h('div', { class: 'card' }, h('h3', null, 'Darreres activitats'),
      last.length ? h('ul', { class: 'act' }, last.map(s => h('li', null, h('span', null, new Date(s.d).toLocaleDateString('ca-ES', { day: 'numeric', month: 'short' }) + ' · ' + (MODES[s.mode] || s.mode)), h('small', null, `${s.ok} ✓ · ${s.ko} ✗`))))
        : h('p', { class: 'muted' }, 'Encara no ha fet cap activitat.')));
    return wrap;
  }

  M.registraPares({ id: 'nom', resum, detall });
})(window.M);
