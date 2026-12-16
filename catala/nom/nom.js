/* El nom · preguntes, pantalles i jocs del tema (català de 3r, unitats 3 i 5 del llibre).
   Pistes: mai diuen la resposta, expliquen com trobar-la. Sense àudio ni temporitzadors. */
'use strict';
(function (M) {
  const { h } = M;
  const COLOR = '#e5484d';
  const PRAISE = ['Molt bé!', 'Genial!', 'Correcte!', 'Fantàstic!', 'Ho has clavat!', 'Bravo!', 'Perfecte!'];

  /* ---------- Pistes (estratègia, mai la resposta) ---------- */
  const PISTES = {
    frase: () => pista('Com es troba un nom?', 'Un nom diu com es diu una persona, un animal, una cosa o un lloc. Busca les paraules que podries dibuixar.',
      h('div', { class: 'nm-mini' }, ['🧒 persona', '🐾 animal', '🎒 cosa', '🏞️ lloc'].map(t => h('span', null, t)))),
    tipus: () => pista('Comú o propi?', 'El nom comú serveix per a tots els de la mateixa classe. El propi és el nom d’un de sol: una persona, un animal o un lloc concret.',
      h('div', { class: 'nm-mini' }, h('span', null, '🐶🐶🐶 tots són «gossos»'), h('span', null, '🐶 només un es diu «Floc»'))),
    genere: () => pista('La prova de «un» o «una»', 'Digues la paraula en veu baixa amb «un» al davant i després amb «una». Quina sona bé? Si és una persona o un animal, pensa si és mascle o femella.'),
    nombre: () => pista('Un o més d’un?', 'Prova de posar-hi «un» o «uns» al davant. Si parla de més d’un, és plural. Fixa’t també en com acaba la paraula.'),
    femeni: () => pista('Com es fa el femení?', 'Moltes vegades hi afegim una -a: nen → nena. Si acaba en -e, la -e es canvia per -a. Però alguns canvien del tot, com pare → mare.'),
    plural: () => pista('Com es fa el plural?', 'Normalment hi afegim una -s: llibre → llibres. Si acaba en -a, la -a es canvia per -e i hi afegim -s: cadira → cadires. Els que acaben en -ó fan -ons: camió → camions.')
  };
  function pista(titol, text, extra) { return h('div', { class: 'hint' }, h('div', { class: 'hint-title' }, '💡 ' + titol), h('p', null, text), extra || null); }
  M.pistaNom = tipus => PISTES[tipus]();

  /* ---------- Preguntes ----------
     Cada pregunta: { tipus, clau, enunciat (node), opcions: [{ t, ok }], linia: bool (paraules d'una frase), despres? } */
  const paraula = (w, e) => h('div', { class: 'nm-word' }, h('span', { class: 'nm-e', 'aria-hidden': 'true' }, e), h('b', null, w));
  const FER = {
    frase(i) {
      const frase = i != null ? M.FRASES[i] : M.pick(M.FRASES);
      const idx = M.FRASES.indexOf(frase);
      return { tipus: 'frase', clau: 'frase:' + idx, linia: true, enunciat: h('p', { class: 'nm-ask' }, 'Toca un nom de la frase.'),
        opcions: M.tokens(frase).map(t => ({ t: t.t, punt: t.punt, ok: t.nom })) };
    },
    tipus(x) {
      if (!x) x = Math.random() < 0.45 ? M.pick(M.PROPIS) : M.pick(M.COMUNS);
      const propi = M.PROPIS.includes(x);
      // en majúscules, perquè la majúscula inicial no doni la resposta
      return { tipus: 'tipus', clau: 'tipus:' + x.w, enunciat: h('div', null, h('p', { class: 'nm-ask' }, 'És un nom comú o un nom propi?'), paraula(x.w.toUpperCase(), x.e)),
        opcions: [{ t: 'Comú', ok: !propi }, { t: 'Propi', ok: propi }],
        despres: propi ? `«${x.w}» és el nom d’un de sol: s’escriu amb majúscula.` : `«${x.w}» serveix per a tots els de la seva classe.` };
    },
    genere(x) {
      x = x || M.pick(M.COMUNS);
      return { tipus: 'genere', clau: 'genere:' + x.w, enunciat: h('div', null, h('p', { class: 'nm-ask' }, 'Com ho diem?'), paraula('___ ' + x.w, x.e)),
        opcions: [{ t: 'un', ok: x.g === 'm' }, { t: 'una', ok: x.g === 'f' }],
        despres: `${M.art(x.g)} ${x.w}: és ${M.genereNom(x.g)}.` };
    },
    nombre(x) {
      x = x || M.pick(M.ambPlural());
      const pl = Math.random() < 0.5;
      const w = pl ? x.pl : x.w;
      return { tipus: 'nombre', clau: 'nombre:' + x.w, enunciat: h('div', null, h('p', { class: 'nm-ask' }, 'Singular o plural?'), paraula(w, x.e)),
        opcions: [{ t: 'Singular (un, una)', ok: !pl }, { t: 'Plural (uns, unes)', ok: pl }],
        despres: `${M.art(x.g, pl)} ${w}: és ${pl ? 'plural' : 'singular'}.` };
    },
    femeni(x) {
      x = x || M.pick(M.ambFemeni());
      const ops = M.shuffle([{ t: x.fem, ok: true }, ...M.shuffle(M.distractorsFemeni(x)).slice(0, 2).map(t => ({ t, ok: false }))]);
      return { tipus: 'femeni', clau: 'femeni:' + x.w, enunciat: h('div', null, h('p', { class: 'nm-ask' }, 'Quin és el femení?'),
        h('div', { class: 'nm-pair' }, paraula('un ' + x.w, x.e), h('span', { class: 'nm-arrow', 'aria-hidden': 'true' }, '→'), paraula('una ___', x.fe))),
        opcions: ops, despres: `un ${x.w} → una ${x.fem}` };
    },
    plural(x) {
      x = x || M.pick(M.ambPlural());
      const ops = M.shuffle([{ t: x.pl, ok: true }, ...M.shuffle(M.distractorsPlural(x)).slice(0, 2).map(t => ({ t, ok: false }))]);
      return { tipus: 'plural', clau: 'plural:' + x.w, enunciat: h('div', null, h('p', { class: 'nm-ask' }, 'Quin és el plural?'),
        h('div', { class: 'nm-pair' }, paraula(M.art(x.g) + ' ' + x.w, x.e), h('span', { class: 'nm-arrow', 'aria-hidden': 'true' }, '→'), paraula(M.art(x.g, true) + ' ___', x.e + x.e))),
        opcions: ops, despres: `${M.art(x.g)} ${x.w} → ${M.art(x.g, true)} ${x.pl}` };
    }
  };
  M.ferPregunta = (tipus, x) => FER[tipus](x);

  /* Tria una paraula per a una habilitat, sobretot de les que costen (caixa baixa) */
  function triaPerHabilitat(tipus, usades) {
    if (tipus === 'frase') {
      const cands = M.FRASES.map((f, i) => i).filter(i => !usades.has('frase:' + i));
      return FER.frase(pesada(cands, i => M.caixa('frase:' + i)));
    }
    const banc = tipus === 'tipus' ? [...M.COMUNS.filter((x, i) => i % 2 === 0), ...M.PROPIS] : tipus === 'femeni' ? M.ambFemeni() : tipus === 'genere' ? M.COMUNS : M.ambPlural();
    const cands = banc.filter(x => !usades.has(tipus + ':' + x.w));
    return FER[tipus](pesada(cands, x => M.caixa(tipus + ':' + x.w)));
  }
  function pesada(llista, caixa) {
    const pesos = llista.map(x => 1 / Math.pow(2, caixa(x)));
    let r = Math.random() * pesos.reduce((a, b) => a + b, 0);
    for (let i = 0; i < llista.length; i++) { r -= pesos[i]; if (r <= 0) return llista[i]; }
    return llista[llista.length - 1];
  }
  M.preguntesNom = function (tipusList, n) {
    const usades = new Set(), out = [];
    let ordre = [];
    while (out.length < n) {
      if (!ordre.length) ordre = M.shuffle(tipusList);
      const q = triaPerHabilitat(ordre.pop(), usades);
      usades.add(q.clau); out.push(q);
    }
    return out;
  };

  /* ---------- Final comú: estrelles, adhesiu i botons ---------- */
  M.finalNom = function (container, { stars, lines = [], again, extra }) {
    stars = Math.max(1, Math.min(3, stars));
    const won = M.addStars(stars);
    container.replaceChildren(h('div', { class: 'finish card' },
      h('div', { class: 'finish-stars', 'aria-label': stars + ' estrelles' }, [1, 2, 3].map(i => h('span', { class: i <= stars ? 'on' : '', style: { animationDelay: (i * 0.18) + 's' } }, '★'))),
      h('h2', null, stars === 3 ? 'Ets un crac!' : stars === 2 ? 'Molt bona feina!' : 'Bon esforç! Cada intent compta.'),
      lines.map(l => h('p', null, l)), extra || null,
      h('div', { class: 'row-btns' },
        again ? h('button', { class: 'btn btn-primary', type: 'button', onclick: again }, '↻ Torna-hi') : null,
        h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => M.go('inici') }, '🏠 Inici'))));
    if (stars >= 2) M.confetti(stars === 3 ? 60 : 30);
    if (won) setTimeout(() => M.modal(h('div', { class: 'center' }, h('div', { class: 'sticker-big pop' }, won), h('h2', null, 'Nou adhesiu!'),
      h('p', null, "L'has guanyat amb les teves estrelles. Mira'l a l'àlbum.")), { buttons: [{ label: 'Genial!', primary: true, value: 1 }] }), 900);
  };

  /* ---------- Motor de preguntes de triar ---------- */
  M.quizNom = function (container, { preguntes, mode = 'practica', again, onEnd }) {
    const total = preguntes.length;
    const cua = preguntes.map(q => Object.assign({ retry: false }, q));
    let idx = 0, primera = 0, fetes = 0;
    const costen = [];
    const bar = h('i');
    const prog = h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': total }, bar);
    const card = h('div', { class: 'quiz-card card' });
    container.replaceChildren(prog, card);
    const setProg = () => { bar.style.width = (100 * fetes / total) + '%'; prog.setAttribute('aria-valuenow', fetes); };
    setProg();

    function ask() {
      if (idx >= cua.length) return end();
      const q = cua[idx];
      let intents = 0, ajudat = q.retry;
      const pistaSlot = h('div', { class: 'hint-slot' });
      const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
      const pistaBtn = h('button', { class: 'btn btn-soft btn-sm', type: 'button', onclick: () => { ajudat = true; mostraPista(); } }, '💡 Pista');
      const botons = q.opcions.map(o => h('button', { class: q.linia ? 'nm-tok' : 'nm-opt', type: 'button', onclick: () => tria(o, botons[q.opcions.indexOf(o)]) }, o.t));
      const ops = q.linia
        ? h('p', { class: 'nm-sent' }, q.opcions.map((o, i) => [botons[i], o.punt ? h('span', { class: 'nm-punt' }, o.punt) : null, ' ']))
        : h('div', { class: 'nm-opts' + (q.opcions.length > 2 ? ' tres' : '') }, botons);
      card.replaceChildren(
        h('div', { class: 'q-meta' }, q.retry ? h('span', { class: 'tag tag-warm' }, '🔁 La repassem') : h('span', null, `Pregunta ${fetes + 1} de ${total}`), pistaBtn),
        q.enunciat, ops, fb, pistaSlot);
      function mostraPista() { pistaSlot.replaceChildren(M.pistaNom(q.tipus)); pistaBtn.disabled = true; }
      function tria(o, btn) {
        if (btn.disabled) return;
        if (o.ok) {
          botons.forEach(b => { b.disabled = true; });
          btn.classList.add('good'); M.bounce(btn);
          if (!q.retry && intents === 0) { M.anota(q.clau, true); if (!ajudat) primera++; }
          fb.className = 'feedback good'; fb.textContent = M.pick(PRAISE) + (q.despres ? ' ' + q.despres : '');
          if (!q.retry) fetes++;
          idx++; setProg();
          setTimeout(ask, intents || ajudat || q.despres ? 1700 : 900);
          return;
        }
        intents++;
        btn.classList.add('bad'); btn.disabled = true; M.shake(btn);
        if (intents === 1 && q.opcions.filter(x => !x.ok && !botons[q.opcions.indexOf(x)].disabled).length > 0) {
          if (!q.retry) { M.anota(q.clau, false); costen.push(q); cua.push(Object.assign({}, q, { retry: true })); }
          fb.className = 'feedback bad'; fb.textContent = 'Gairebé! Mira la pista i torna-ho a provar.';
          ajudat = true; mostraPista();
        } else {
          if (intents === 1 && !q.retry) { M.anota(q.clau, false); costen.push(q); cua.push(Object.assign({}, q, { retry: true })); }
          botons.forEach((b, i) => { b.disabled = true; if (q.opcions[i].ok) b.classList.add('shown'); });
          fb.className = 'feedback bad';
          fb.textContent = (q.despres ? 'Era així: ' + q.despres + ' ' : 'Mira la resposta marcada. ') + (q.retry ? '' : 'La tornarem a fer al final.');
          if (!q.retry) fetes++;
          idx++; setProg();
          const next = h('button', { class: 'btn btn-primary', type: 'button', onclick: ask }, 'Continua →');
          card.append(h('div', { class: 'row-btns' }, next)); next.focus();
        }
      }
    }
    function end() {
      const ratio = primera / total;
      const stars = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1;
      M.logSession(mode, primera, total - primera);
      if (onEnd) onEnd();
      M.finalNom(container, { stars, again, lines: [`Has encertat ${primera} de ${total} a la primera.`],
        extra: costen.length ? h('div', { class: 'missed' }, h('p', { class: 'muted' }, 'Aquestes et costen una mica. Les tornarem a fer aviat:'),
          h('div', { class: 'chips static' }, [...new Set(costen.map(q => q.despres || M.HABILITATS[q.tipus]))].map(t => h('span', { class: 'chip on', style: { '--c': '#ff8a3d' } }, t)))) : null });
    }
    ask();
  };

  /* ---------- Inici del tema ---------- */
  M.JOCS_NOM = [
    { id: 'classifica', e: '🧺', t: 'Classifica', d: 'Posa cada paraula a la seva caixa.', c: '#2fb67c' },
    { id: 'majuscules', e: '🔠', t: 'Majúscules perdudes', d: 'Troba els noms propis sense majúscula.', c: '#7b68ee' },
    { id: 'memoria', e: '🃏', t: 'Memòria', d: 'Parelles de masculí i femení o de singular i plural.', c: '#ec5f9e' },
    { id: 'error', e: '🕵️', t: "Caça l'error", d: 'Està ben dit o no?', c: '#f08a24' }
  ];
  M.routes.inici = function (main) {
    const p = M.me();
    const fetes = M.partsFetes(p);
    const nova = M.PARTS.find(x => !fetes.includes(x.id));
    main.append(
      h('div', { class: 'hello' },
        h('div', null, h('h1', null, `Hola, ${p.name}!`), h('p', { class: 'muted' }, 'Avui juguem amb els noms.')),
        h('a', { class: 'sticker-progress', href: M.portal('album'), 'aria-label': 'Àlbum' }, h('span', null, '🎁'), h('small', null, `${M.ESTRELLES_PER_ADHESIU - (p.stars % M.ESTRELLES_PER_ADHESIU)} ★ per al proper adhesiu`))),
      h('a', { class: 'cta nm-cta', href: '#/practica' },
        h('span', { class: 'cta-emoji' }, '✍️'),
        h('span', null, h('b', null, 'Practica'), h('small', null, fetes.length ? 'Deu preguntes de tot el que has entès' : 'Deu preguntes barrejades')),
        h('span', { class: 'cta-go' }, '▶')),
      nova ? h('div', null, h('h2', { class: 'sec small-sec' }, 'Avui et proposo'),
        h('a', { class: 'suggest', href: '#/entendre/' + nova.id, style: { '--c': nova.c } }, h('span', { class: 'sg-n' }, nova.e), h('span', null, h('small', null, fetes.length ? 'Part nova per entendre' : 'Comença per'), h('b', null, nova.t)))) : null,
      h('h2', { class: 'sec' }, 'Entén-ho'),
      h('div', { class: 'nm-parts' }, M.PARTS.map(x => h('a', { class: 'nm-part' + (fetes.includes(x.id) ? ' fet' : ''), href: '#/entendre/' + x.id, style: { '--c': x.c } },
        h('span', { class: 'nm-pe', 'aria-hidden': 'true' }, x.e), h('b', null, x.t), h('small', null, x.d), fetes.includes(x.id) ? h('span', { class: 'nm-check', 'aria-label': 'Entesa' }, '✓') : null))),
      h('div', { class: 'sec-row' }, h('h2', { class: 'sec' }, 'Jocs'), h('a', { href: '#/jocs' }, 'Tots →')),
      h('div', { class: 'hscroll' }, M.JOCS_NOM.map(j => h('a', { class: 'mini', href: '#/joc/' + j.id, style: { '--c': j.c } }, h('span', null, j.e), h('b', null, j.t)))));
  };

  M.routes.practica = function (main) {
    main.append(M.pageHead('Practica', { back: 'inici', emoji: '✍️', color: COLOR, sub: 'Deu preguntes. Si t’equivoques, la pista t’ajuda.' }));
    const area = h('div');
    main.append(area);
    const start = () => M.quizNom(area, { preguntes: M.preguntesNom(['frase', 'tipus', 'genere', 'nombre', 'femeni', 'plural'], 10), again: start });
    start();
  };

  M.routes.jocs = function (main) {
    main.append(M.pageHead('Jocs', { back: 'inici', emoji: '🎮', color: COLOR, sub: 'Juga amb els noms.' }));
    main.append(h('div', { class: 'cards-list' }, M.JOCS_NOM.map(j => h('a', { class: 'big-card', href: '#/joc/' + j.id, style: { '--c': j.c } },
      h('span', { class: 'bc-emoji' }, j.e), h('span', { class: 'bc-txt' }, h('b', null, j.t), h('small', null, j.d)), h('span', { class: 'bc-go' }, '›')))));
  };
  M.routes.joc = function (main, [id]) {
    const j = M.JOCS_NOM.find(x => x.id === id);
    if (!j) return M.go('jocs');
    main.append(M.pageHead(j.t, { back: 'jocs', emoji: j.e, color: j.c, sub: j.d }));
    const area = h('div', { class: 'game-area' });
    main.append(area);
    const d = M.dadesNom(); d.j[id] = (d.j[id] || 0) + 1; M.saveSoon();
    M.jocsNom[id](area);
  };
})(window.M);
