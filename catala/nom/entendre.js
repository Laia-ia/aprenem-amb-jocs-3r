/* El nom · «Entén-ho»: quatre parts amb explicació, exemples per tocar i un «Prova-ho» de 5 preguntes.
   Una part queda entesa quan acaba el «Prova-ho» o hi ha estat uns 20 segons. */
'use strict';
(function (M) {
  const { h } = M;
  const PROVA = { nom: ['frase'], tipus: ['tipus'], genere: ['genere', 'femeni'], nombre: ['nombre', 'plural'] };

  // Targeta que es gira en tocar-la: mostra una cara i després l'altra
  const gira = (davant, darrere, c) => {
    const b = h('button', { class: 'nm-flip', type: 'button', style: c ? { '--c': c } : null, 'aria-pressed': 'false' }, h('span', { class: 'nm-f1' }, davant), h('span', { class: 'nm-f2' }, darrere));
    b.addEventListener('click', () => { const on = b.classList.toggle('on'); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    return b;
  };

  const CONTINGUT = {
    nom: () => [
      h('div', { class: 'card' },
        h('p', null, 'Els ', h('b', null, 'noms'), ' són les paraules que diuen com es diuen les persones, els animals, les coses i els llocs.'),
        h('div', { class: 'nm-cats' },
          [['🧒', 'Persones', 'nen, mestra, Pau'], ['🐾', 'Animals', 'gat, abella, Mixa'], ['🎒', 'Coses', 'llibre, pilota, pa'], ['🏞️', 'Llocs', 'escola, riu, Girona']]
            .map(([e, t, ex]) => h('div', { class: 'nm-cat' }, h('span', { 'aria-hidden': 'true' }, e), h('b', null, t), h('small', null, ex))))),
      h('div', { class: 'card' },
        h('h3', null, 'Truc'),
        h('p', null, 'Un nom gairebé sempre el pots dibuixar, i hi pots posar ', h('b', null, 'el'), ', ', h('b', null, 'la'), ', ', h('b', null, 'un'), ' o ', h('b', null, 'una'), ' al davant.'),
        h('p', { class: 'muted small' }, 'Toca les paraules d’aquesta frase per veure quines són noms:'),
        frase(M.FRASES[0]), frase(M.FRASES[5]))
    ],
    tipus: () => [
      h('div', { class: 'card' },
        h('p', null, 'El ', h('b', null, 'nom comú'), ' serveix per a tots els de la mateixa classe. El ', h('b', null, 'nom propi'), ' és el nom d’un de sol i s’escriu amb ', h('b', null, 'majúscula'), '.'),
        h('p', { class: 'muted small' }, 'Toca cada targeta per veure el nom propi:'),
        h('div', { class: 'nm-flips' }, [['🐶', 'gos', 'Floc'], ['👧', 'nena', 'Júlia'], ['🏙️', 'ciutat', 'Girona'], ['⛰️', 'muntanya', 'Montserrat'], ['🌊', 'riu', 'Ebre'], ['🏝️', 'illa', 'Mallorca']]
          .map(([e, c, p]) => gira(h('span', null, e, ' ', c), h('span', null, e, ' ', h('b', null, p)), '#7b68ee')))),
      h('div', { class: 'card' }, h('h3', null, 'Compte!'),
        h('p', null, 'Els dies de la setmana i els mesos s’escriuen amb minúscula: ', h('i', null, 'dilluns'), ', ', h('i', null, 'gener'), '.'))
    ],
    genere: () => [
      h('div', { class: 'card' },
        h('p', null, 'Els noms són ', h('b', null, 'masculins'), ' o ', h('b', null, 'femenins'), '. Per saber-ho, fem la prova de posar-hi ', h('b', null, 'un'), ' o ', h('b', null, 'una'), ' al davant.'),
        h('div', { class: 'nm-two' },
          h('div', { class: 'nm-col m' }, h('b', null, 'Masculí: un'), ['un llibre 📕', 'un cotxe 🚗', 'un ou 🥚'].map(t => h('span', null, t))),
          h('div', { class: 'nm-col f' }, h('b', null, 'Femení: una'), ['una pilota ⚽', 'una flor 🌸', 'una dent 🦷'].map(t => h('span', null, t))))),
      h('div', { class: 'card' },
        h('p', null, 'Moltes persones i animals tenen parella. Toca per veure el femení:'),
        h('div', { class: 'nm-flips' }, M.ambFemeni().filter(x => ['nen', 'gat', 'mestre', 'lleó', 'pare', 'actor'].includes(x.w))
          .map(x => gira(h('span', null, x.e, ' un ', x.w), h('span', null, x.fe, ' una ', h('b', null, x.fem)), '#16a5a0'))),
        h('p', { class: 'muted small' }, 'Normalment hi afegim -a. Si acaba en -e, canviem la -e per -a. I alguns canvien del tot: pare → mare, home → dona.'))
    ],
    nombre: () => [
      h('div', { class: 'card' },
        h('p', null, 'El nom és ', h('b', null, 'singular'), ' si parla d’un de sol i ', h('b', null, 'plural'), ' si en parla de més d’un.'),
        h('div', { class: 'nm-two' },
          h('div', { class: 'nm-col m' }, h('b', null, 'Singular: un, una'), ['🐱 un gat', '🏠 una casa', '🚚 un camió'].map(t => h('span', null, t))),
          h('div', { class: 'nm-col f' }, h('b', null, 'Plural: uns, unes'), ['🐱🐱🐱 uns gats', '🏠🏠 unes cases', '🚚🚚 uns camions'].map(t => h('span', null, t))))),
      h('div', { class: 'card' },
        h('h3', null, 'Com es fa el plural'),
        h('ul', { class: 'nm-rules' },
          h('li', null, 'Normalment hi afegim ', h('b', null, '-s'), ': llibre → llibres.'),
          h('li', null, 'Si acaba en ', h('b', null, '-a'), ', la -a es fa ', h('b', null, '-e'), ' i hi afegim -s: cadira → cadires.'),
          h('li', null, 'Si acaba en ', h('b', null, '-ó'), ', fa ', h('b', null, '-ons'), ': camió → camions.')),
        h('p', { class: 'muted small' }, 'Toca per veure el plural:'),
        h('div', { class: 'nm-flips' }, M.ambPlural().filter(x => ['flor', 'pilota', 'avió', 'tren', 'abella', 'peu'].includes(x.w))
          .map(x => gira(h('span', null, x.e, ' ', M.art(x.g), ' ', x.w), h('span', null, x.e + x.e, ' ', M.art(x.g, true), ' ', h('b', null, x.pl)), '#f08a24'))))
    ]
  };

  // Frase on es poden tocar les paraules: els noms s'il·luminen
  function frase(text) {
    return h('p', { class: 'nm-sent nm-explora' }, M.tokens(text).map(t => [
      h('button', { class: 'nm-tok', type: 'button', onclick: e => { e.currentTarget.classList.add(t.nom ? 'good' : 'no'); } }, t.t),
      t.punt ? h('span', { class: 'nm-punt' }, t.punt) : null, ' ']));
  }

  M.routes.entendre = function (main, [id]) {
    const part = M.PARTS.find(x => x.id === id) || M.PARTS[0];
    main.append(M.pageHead(part.t, { back: 'inici', emoji: part.e, color: part.c, sub: 'Entén-ho' }));
    main.append(h('div', { class: 'stack' }, CONTINGUT[part.id]()));
    const area = h('div', { class: 'nm-prova' });
    main.append(h('div', { class: 'row-btns' }, h('button', { class: 'btn btn-primary btn-lg', type: 'button', onclick: e => { e.currentTarget.parentNode.remove(); prova(); } }, 'Prova-ho! ▶')), area);
    function prova() {
      M.quizNom(area, { preguntes: M.preguntesNom(PROVA[part.id], 5), mode: 'entendre-' + part.id, again: prova, onEnd: () => M.marcaPart(part.id) });
      area.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
    const t = setTimeout(() => M.marcaPart(part.id), 20000);
    M.onLeave(() => clearTimeout(t));
  };
})(window.M);
