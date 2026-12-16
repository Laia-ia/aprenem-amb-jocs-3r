/* Taules en joc · pantalla d'inici del tema i arrencada.
   Qui juga, l'àlbum i la zona de pares són del portal (comu/js/portal.js i comu/js/pares.js). */
'use strict';
(function (M) {
  const { h } = M;

  /* ---------- Inici ---------- */
  M.routes.inici = function (main) {
    const p = M.me();
    // proposta del dia: la taula menys dominada entre les ja començades, o la següent sense començar
    const started = M.studiedTables(p);
    // per repassar: la taula estudiada que menys domina; nova: la primera no estudiada per ordre numèric
    const review = started.filter(n => M.tableMastery(n, p) < 0.85).sort((a, b) => M.tableMastery(a, p) - M.tableMastery(b, p))[0];
    const fresh = M.TAULES.find(n => !started.includes(n));
    const sugCard = (n, label, tab) => h('a', { class: 'suggest', href: `#/taula/${n}/${tab}`, style: { '--c': M.color(n) } },
      h('span', { class: 'sg-n' }, String(n)), h('span', null, h('small', null, label), h('b', null, `La taula ${M.del(n)}`)), h('span', { class: 'sg-e' }, M.AMICS[n].e));
    const suggestions = [];
    if (fresh != null) suggestions.push(sugCard(fresh, started.length ? 'Taula nova per descobrir' : 'Comença per', 'entendre'));
    if (review != null) suggestions.push(sugCard(review, 'Per repassar', 'practica'));
    if (!suggestions.length) suggestions.push(h('div', { class: 'suggest done-all' }, h('span', { class: 'sg-n' }, '🏆'), h('span', null, h('small', null, 'Les has estudiat totes!'), h('b', null, 'Fes el repàs i els jocs'))));
    const toNext = M.ESTRELLES_PER_ADHESIU - (p.stars % M.ESTRELLES_PER_ADHESIU);

    main.append(
      h('div', { class: 'hello' },
        h('div', null, h('h1', null, `Hola, ${p.name}!`), h('p', { class: 'muted' }, M.pick(['Quina taula descobrim avui?', 'Preparat per a una aventura?', 'Cada dia una mica i seràs un crac!']))),
        h('a', { class: 'sticker-progress', href: M.portal('album'), 'aria-label': 'Àlbum' }, h('span', null, '🎁'), h('small', null, `${toNext} ★ per al proper adhesiu`))),
      h('a', { class: 'cta', href: '#/repas' },
        h('span', { class: 'cta-emoji' }, '🧠'),
        h('span', null, h('b', null, 'Repàs intel·ligent'), h('small', null, started.length ? `De les taules que has estudiat: ${started.join(', ')}` : 'Primer estudia alguna taula')),
        h('span', { class: 'cta-go' }, '▶')),
      h('h2', { class: 'sec small-sec' }, 'Avui et proposo'),
      h('div', { class: 'suggests' }, suggestions),
      h('h2', { class: 'sec' }, 'Les taules'),
      h('div', { class: 'tables' }, M.TAULES.map(n => {
        const st = M.tableStars(n, p);
        return h('a', { class: 'ttile' + (started.includes(n) ? ' studied' : ''), href: `#/taula/${n}`, style: { '--c': M.color(n) }, title: started.includes(n) ? 'Estudiada' : null },
          h('span', { class: 'tt-e', 'aria-hidden': 'true' }, M.AMICS[n].e),
          h('span', { class: 'tt-n' }, String(n)),
          h('span', { class: 'tt-s', 'aria-label': st + ' estrelles' }, [1, 2, 3].map(i => h('i', { class: i <= st ? 'on' : '' }, '★'))));
      })),
      h('div', { class: 'sec-row' }, h('h2', { class: 'sec' }, "Caixa d'eines"), h('a', { href: '#/eines' }, 'Totes →')),
      h('div', { class: 'hscroll' }, M.EINES.map(t => h('a', { class: 'mini', href: '#/eina/' + t.id, style: { '--c': t.c } }, h('span', null, t.e), h('b', null, t.t)))),
      h('div', { class: 'sec-row' }, h('h2', { class: 'sec' }, 'Jocs'), h('a', { href: '#/jocs' }, 'Tots →')),
      h('div', { class: 'hscroll' }, M.JOCS.filter(j => j.id !== 'repas').map(j => h('a', { class: 'mini', href: '#/joc/' + j.id, style: { '--c': j.c } }, h('span', null, j.e), h('b', null, j.t)))));
  };

})(window.M);
