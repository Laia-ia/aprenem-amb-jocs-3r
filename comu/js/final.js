/* Aprenem amb jocs 3r · pantalla final comuna de les activitats (estrelles, confeti i adhesiu nou) */
'use strict';
(function (M) {
  const { h } = M;
  const PRAISE = ['Molt bé!', 'Genial!', 'Correcte!', 'Fantàstic!', 'Ho has clavat!', 'Bravo!', 'Perfecte!', 'Increïble!'];
  M.PRAISE = PRAISE;

  /* ---------- Pantalla final comuna ---------- */
  M.finish = function (container, { stars, title, lines = [], again, extra }) {
    stars = Math.max(1, Math.min(3, stars));
    const won = M.addStars(stars);
    container.replaceChildren();
    const box = h('div', { class: 'finish card' },
      h('div', { class: 'finish-stars', 'aria-label': stars + ' estrelles' }, [1, 2, 3].map(i => h('span', { class: i <= stars ? 'on' : '', style: { animationDelay: (i * 0.18) + 's' } }, '★'))),
      h('h2', null, title || (stars === 3 ? 'Ets un crac!' : stars === 2 ? 'Molt bona feina!' : 'Bon esforç! Cada intent compta.')),
      lines.map(l => typeof l === 'string' ? h('p', null, l) : l),
      extra || null,
      h('div', { class: 'row-btns' },
        again ? h('button', { class: 'btn btn-primary', type: 'button', onclick: again }, '↻ Torna-hi') : null,
        h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => M.go('inici') }, '🏠 Inici')));
    container.append(box);
    if (stars >= 2) M.confetti(stars === 3 ? 60 : 30);
    if (won) setTimeout(() => M.modal(h('div', { class: 'center' },
      h('div', { class: 'sticker-big pop' }, won),
      h('h2', null, 'Nou adhesiu!'),
      h('p', null, "L'has guanyat amb les teves estrelles. Mira'l a l'àlbum.")), { buttons: [{ label: 'Genial!', primary: true, value: 1 }] }), 900);
  };

})(window.M);
