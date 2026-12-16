/* Quina hora és? · pantalla d'inici del tema */
'use strict';
(function (M) {
  const { h } = M;
  const R = M.REL, H = M.HORA;

  M.routes.inici = function (main) {
    const p = M.me();
    const est = H.estudiats(p);
    const repassa = est.filter(n => H.domini(n, p) < 0.85).sort((a, b) => H.domini(a, p) - H.domini(b, p))[0];
    const nou = H.NIVELLS.find(x => !est.includes(x.n));
    const sug = (nv, label, tab) => h('a', { class: 'suggest', href: `#/nivell/${nv.n}/${tab}`, style: { '--c': nv.color } },
      h('span', { class: 'sg-n' }, String(nv.n)), h('span', null, h('small', null, label), h('b', null, nv.nom)), h('span', { class: 'sg-e' }, nv.e));
    const sugs = [];
    if (nou) sugs.push(sug(nou, est.length ? 'Nivell nou per descobrir' : 'Comença per', 'entendre'));
    if (repassa != null) sugs.push(sug(H.nivell(repassa), 'Per repassar', 'practica'));
    if (!sugs.length) sugs.push(h('div', { class: 'suggest done-all' }, h('span', { class: 'sg-n' }, '🏆'), h('span', null, h('small', null, 'Els has estudiat tots!'), h('b', null, 'Fes el repàs i els jocs'))));
    const ara = new Date();
    const tAra = ara.getHours() * 60 + ara.getMinutes();
    let araObert = false;
    const araBox = h('div', { class: 'ara-box' });
    main.append(
      h('div', { class: 'hello' },
        h('div', null, h('h1', null, 'Quina hora és?'), h('p', { class: 'muted' }, `Hola, ${p.name}! Aprenem a llegir el rellotge.`)),
        h('a', { class: 'sticker-progress', href: M.portal('album'), 'aria-label': 'Àlbum' }, h('span', null, '🎁'), h('small', null, `${M.ESTRELLES_PER_ADHESIU - (p.stars % M.ESTRELLES_PER_ADHESIU)} ★ per al proper adhesiu`))),
      h('a', { class: 'cta', href: '#/repas' },
        h('span', { class: 'cta-emoji' }, '🧠'),
        h('span', null, h('b', null, 'Repàs intel·ligent'), h('small', null, est.length ? 'Dels nivells que has estudiat: ' + est.join(', ') : 'Primer estudia algun nivell')),
        h('span', { class: 'cta-go' }, '▶')),
      h('h2', { class: 'sec small-sec' }, 'Avui et proposo'),
      h('div', { class: 'suggests' }, sugs),
      h('h2', { class: 'sec' }, 'Les hores'),
      h('div', { class: 'nivells' }, H.NIVELLS.map(nv => {
        const st = H.estrelles(nv.n, p);
        return h('a', { class: 'nv-tile' + (est.includes(nv.n) ? ' studied' : ''), href: `#/nivell/${nv.n}`, style: { '--c': nv.color }, title: est.includes(nv.n) ? 'Estudiat' : null },
          h('span', { class: 'nv-n' }, String(nv.n)), h('span', { class: 'nv-e', 'aria-hidden': 'true' }, nv.e),
          h('span', { class: 'nv-txt' }, h('b', null, nv.nom), h('small', null, nv.desc)),
          h('span', { class: 'tt-s', 'aria-label': st + ' estrelles' }, [1, 2, 3].map(i => h('i', { class: i <= st ? 'on' : '' }, '★'))));
      })),
      h('div', { class: 'card center' },
        h('button', { class: 'btn btn-soft', type: 'button', onclick: e => {
          araObert = !araObert; araBox.replaceChildren();
          if (araObert) araBox.append(R.rellotge({ t: tAra % 720, amagaTitol: true }).el, h('p', { class: 'say' }, 'Aquesta és l’hora d’ara en aquest aparell. Saps llegir-la?'),
            h('details', null, h('summary', null, 'Comprova-ho'), R.digital(tAra, true), h('p', { class: 'ex-diu' }, R.diu(tAra, { moment: true, punt: true }))));
          e.currentTarget.textContent = araObert ? 'Amaga el rellotge' : '⏰ I ara, quina hora és?';
        } }, '⏰ I ara, quina hora és?'), araBox),
      h('div', { class: 'sec-row' }, h('h2', { class: 'sec' }, "Caixa d'eines"), h('a', { href: '#/eines' }, 'Totes →')),
      h('div', { class: 'hscroll' }, H.EINES.map(t => h('a', { class: 'mini', href: '#/eina/' + t.id, style: { '--c': t.c } }, h('span', null, t.e), h('b', null, t.t)))),
      h('div', { class: 'sec-row' }, h('h2', { class: 'sec' }, 'Jocs'), h('a', { href: '#/jocs' }, 'Tots →')),
      h('div', { class: 'hscroll' }, H.JOCS.filter(j => j.id !== 'repas').map(j => h('a', { class: 'mini', href: '#/joc/' + j.id, style: { '--c': j.c } }, h('span', null, j.e), h('b', null, j.t)))));
  };
})(window.M);
