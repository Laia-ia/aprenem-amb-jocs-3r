/* Aprenem amb jocs 3r · pàgina d'una matèria: agrupa les webs (temes) d'aquesta matèria */
'use strict';
(function (M) {
  const { h } = M;
  M.routes.inici = function (main) {
    const m = M.materia(M.MATERIA);
    const p = M.me();
    main.append(M.pageHead(m.nom, { back: M.portal('inici'), emoji: m.e, color: m.color, sub: 'Tria què vols aprendre.' }));
    main.append(h('div', { class: 'concepts' }, M.conceptesDe(m.id).map(c => {
      const pr = !c.aviat && c.progres ? c.progres(p) : null;
      const inner = [
        h('span', { class: 'cc-e', 'aria-hidden': 'true' }, c.e),
        h('span', { class: 'cc-txt' }, h('b', null, c.nom), h('small', { class: 'muted' }, c.desc)),
        c.aviat ? h('small', { class: 'soon' }, 'Aviat')
          : pr ? h('span', { class: 'cc-prog', role: 'img', 'aria-label': pr.fets + ' de ' + pr.total + ' fets' }, Array.from({ length: pr.total }, (_, i) => h('i', { class: i < pr.fets ? 'on' : '' }))) : null
      ];
      return c.aviat
        ? h('div', { class: 'concept off', style: { '--c': c.color }, 'aria-disabled': 'true' }, inner)
        : h('a', { class: 'concept', style: { '--c': c.color }, href: M.BASE + c.href }, inner);
    })));
  };
})(window.M);
