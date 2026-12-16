/* Quina hora és? · pantalla de cada nivell: Entén-ho, Trucs, El rellotge i Practica */
'use strict';
(function (M) {
  const { h } = M;
  const R = M.REL, H = M.HORA;

  M.routes.nivell = function (main, parts) {
    const n = Math.max(1, Math.min(7, parseInt(parts[0], 10) || 1));
    const tab = parts[1] || 'entendre';
    const nv = H.nivell(n);
    const st = H.estrelles(n);
    main.append(h('div', { class: 'table-hero', style: { '--c': nv.color } },
      h('button', { class: 'back', type: 'button', 'aria-label': 'Enrere', onclick: () => M.go('inici') }, '←'),
      h('div', { class: 'th-num' }, String(n)),
      h('div', { class: 'th-txt' },
        h('h1', null, nv.e + ' ' + nv.nom),
        h('p', null, nv.desc),
        h('div', { class: 'stars-row', 'aria-label': st + ' de 3 estrelles' }, [1, 2, 3].map(i => h('span', { class: i <= st ? 'on' : '' }, '★'))))));
    const TABS = [['entendre', '👀', 'Entén-ho'], ['trucs', '🪄', 'Trucs'], ['rellotge', '🕰️', 'El rellotge'], ['practica', '✏️', 'Practica']];
    main.append(h('nav', { class: 'tabs', style: { '--c': nv.color } }, TABS.map(([id, e, t]) =>
      h('a', { class: 'tab' + (id === tab ? ' on' : ''), href: `#/nivell/${n}/${id}`, 'aria-current': id === tab ? 'page' : null }, h('span', null, e), t))));
    const timer = setTimeout(() => H.estudia(n), 20000);
    M.onLeave(() => clearTimeout(timer));
    const body = h('div', { class: 'tab-body' });
    main.append(body);
    ({ entendre, trucs, rellotge, practica }[tab] || entendre)(body, n);
  };

  /* Un exemple: rellotge + què diu */
  const exemple = (t, text, o = {}) => h('div', { class: 'card ex' },
    h('div', { class: 'ex-rell' }, R.rellotge(Object.assign({ t, petit: true }, o)).el),
    h('div', { class: 'ex-txt' }, h('p', null, text), h('p', { class: 'ex-diu' }, R.diu(t, { punt: true })), R.digital(t, false, 'digital-petit')));
  const p = t => h('p', { class: 'say' }, t);
  /* 1 quart = 15 min, 2 quarts = 30 min… amb els colors de cada quart */
  const quartsMinuts = () => h('div', { class: 'qllegenda q-minuts' }, ['1 quart = 15 min', '2 quarts = 30 min', '3 quarts = 45 min', '4 quarts = 60 min = 1 hora']
    .map((x, i) => h('span', { style: { '--qc': R.QCOLORS[i], '--qt': R.QTEXT[i] } }, x)));
  /* Exemple amb rellotge + passos + recta dels quarts (on es veu el camí més curt) */
  const exempleQ = (t, passos) => h('div', { class: 'card' },
    h('div', { class: 'ex' }, h('div', { class: 'ex-rell' }, R.rellotge({ t, petit: true, anella: true, quarts: true, packs: true, destaca: 'llarga' }).el),
      h('div', { class: 'ex-txt' }, passos.map(x => h('p', null, x)), h('p', { class: 'ex-diu' }, R.diu(t, { punt: true })), R.digital(t, false, 'digital-petit'))),
    H.rectaQuarts(t % 60));
  /* Xuleta: totes les posicions de 5 en 5 i com es diuen (de 2:00 a 3:00) */
  const xuleta = () => h('div', { class: 'card' }, h('p', { class: 'hint-title' }, '📋 Totes les de 5 en 5, per paquets (de les 2 a les 3)'),
    h('table', { class: 'xuleta' }, h('thead', null, h('tr', null, h('th', null, 'Minut'), h('th', null, 'Quart més proper'), h('th', null, 'Com es diu'))),
      [[0, 5], [10, 15, 20], [25, 30, 35], [40, 45, 50], [55, 60]].map(pack => h('tbody', { class: 'xu-pack' }, pack.map(m => {
        const qp = H.quartProper(m), mq = H.QMARQUES[qp.q];
        return h('tr', { class: m % 15 ? '' : 'xu-quart' }, h('td', null, h('b', null, String(m))),
          h('td', null, h('span', { class: 'xu-q', style: { '--qc': R.QCOLORS[(qp.q + 3) % 4], '--qt': R.QTEXT[(qp.q + 3) % 4] } }, mq.nom + (qp.dist ? (qp.passa ? ' + ' : ' − ') + qp.dist : ''))),
          h('td', null, R.frase(2 * 60 + m)));
      })))));

  /* ---------- 1. Entén-ho ---------- */
  function entendre(body, n) {
    const E = {
      1: () => [
        p('El rellotge té dues agulles. L’agulla curta (blava) marca les hores. L’agulla llarga (negra) marca els minuts.'),
        exemple(3 * 60, 'Quan l’agulla llarga és ben amunt, al 12, és una hora en punt. L’agulla curta apunta al 3.', { destaca: 'llarga' }),
        exemple(60, 'Amb la una diem «és la una». Amb totes les altres, «són les…».'),
        exemple(12 * 60, 'Quan les dues agulles miren amunt, són les dotze.')],
      2: () => [
        p('Una hora són 60 minuts: és el que triga l’agulla llarga a fer una volta sencera.'),
        exemple(3 * 60 + 30, 'Quan l’agulla llarga ha fet mitja volta (és al 6), ha passat mitja hora: dos quarts. L’agulla curta és entre el 3 i el 4: va cap a les 4.', { quarts: true }),
        p('En català diem l’hora que ve: a les 3:30 «són dos quarts de quatre», perquè anem cap a les quatre.'),
        exemple(12 * 60 + 30, 'Entre les 12 i la 1: dos quarts d’una.', { quarts: true })],
      3: () => [
        p('Partim el rellotge en 4 quarts, com una pizza. Cada quart són 15 minuts i sempre té el mateix color.'),
        h('div', { class: 'card center' }, R.rellotge({ t: 0, quarts: true, llarga: true, curta: false, amagaTitol: true }).el,
          h('div', { class: 'qllegenda' }, ['1r quart', '2n quart', '3r quart', '4t quart'].map((x, i) => h('span', { style: { '--qc': R.QCOLORS[i], '--qt': R.QTEXT[i] } }, x)))),
        exemple(2 * 60 + 15, 'L’agulla llarga ha fet 1 quart: és un quart de tres (anem cap a les tres).', { quarts: true }),
        exemple(2 * 60 + 30, '2 quarts: dos quarts de tres.', { quarts: true }),
        exemple(2 * 60 + 45, '3 quarts: tres quarts de tres. Quan faci el 4t quart, seran les tres en punt.', { quarts: true })],
      4: () => [
        p('Una hora són 60 minuts, i la partim en 4 quarts. Cada quart són 15 minuts:'),
        quartsMinuts(),
        H.rectaQuarts(null),
        p('Entre dos números del rellotge hi ha 5 minuts. Comptem de 5 en 5 des del 12: 5, 10, 15, 20… (és la taula del 5!).'),
        p('Cada quart va en un paquet de tres, amb el seu «menys cinc» i el seu «i cinc»:'),
        h('div', { class: 'card center' }, R.rellotge({ t: 2 * 60 + 15, anella: true, quarts: true, packs: true, curta: false, llarga: false, amagaTitol: true }).el,
          h('div', { class: 'packs-llista' }, [[0, 'les tres menys cinc', 'les tres', 'les tres i cinc', 55, 5], [1, 'un quart menys cinc', 'un quart', 'un quart i cinc', 10, 20], [2, 'dos quarts menys cinc', 'dos quarts', 'dos quarts i cinc', 25, 35], [3, 'tres quarts menys cinc', 'tres quarts', 'tres quarts i cinc', 40, 50]]
            .map(([k, a, b, c, ma, mc]) => h('div', { class: 'pack' }, h('span', null, h('b', null, ma), ' ', a), h('span', { class: 'pack-q', style: { '--qc': R.QCOLORS[(k + 3) % 4], '--qt': R.QTEXT[(k + 3) % 4] } }, h('b', null, k ? k * 15 : '0/60'), ' ', b), h('span', null, h('b', null, mc), ' ', c))))),
        p('Per saber de quin paquet és l’agulla llarga, busquem el quart més proper: mirem quants minuts hi ha fins al quart d’abans i fins al quart que ve. El camí més curt guanya.'),
        exempleQ(2 * 60 + 10, [
          'L’agulla llarga és al minut 10.',
          'Fins al 0 hi ha 10 minuts. Fins al 15, només 5. El més proper és el 15: un quart.',
          'Encara no hi ha arribat: falten 15 − 10 = 5 minuts. Per això diem «menys cinc».']),
        exempleQ(2 * 60 + 20, [
          'L’agulla llarga és al minut 20.',
          'Fins al 15 hi ha 5 minuts. Fins al 30, n’hi ha 10. El més proper és el 15: un quart.',
          'Ja l’ha passat: 20 − 15 = 5 minuts. Per això diem «i cinc».']),
        exempleQ(2 * 60 + 40, [
          'Minut 40: el més proper és el 45, tres quarts.',
          'Hi falten 45 − 40 = 5 minuts: «tres quarts menys cinc».']),
        exempleQ(2 * 60 + 55, [
          'Minut 55: el més proper és el 60, l’hora en punt de l’hora que ve.',
          'Hi falten 60 − 55 = 5 minuts: «les tres menys cinc».']),
        p('Amb els números de 5 en 5, l’agulla sempre és a 5 minuts d’un quart (o d’en punt): o ja l’ha passat («i cinc») o encara hi ha d’arribar («menys cinc»).'),
        h('p', { class: 'center' }, h('a', { class: 'btn btn-soft', href: '#/eina/barra' }, '📊 Prova-ho a la barra dels minuts'))],
      5: () => [
        p('Entre dos números hi ha 5 ratlletes: cada ratlleta és 1 minut.'),
        exempleQ(2 * 60 + 13, [
          'L’agulla llarga és al minut 13.',
          'Fins al 0 hi ha 13 minuts. Fins al 15, només 2. El més proper és el 15: un quart.',
          'Encara no hi ha arribat: falten 15 − 13 = 2 minuts.']),
        exemple(2 * 60 + 17, 'Ha passat 2 minuts del primer quart: un quart i dos minuts de tres.', { anella: true, quarts: true }),
        exemple(2 * 60 + 28, 'Falten 2 minuts per als dos quarts: falten dos minuts per a dos quarts de tres.', { anella: true, quarts: true }),
        exemple(2 * 60 + 59, 'Falta 1 minut per a les tres.', { anella: true, quarts: true })],
      6: () => [
        p('El dia té 24 hores. El rellotge d’agulles fa 2 voltes cada dia: una de nit i de matí, i una altra de tarda i de vespre.'),
        h('div', { class: 'card' }, H.franja(15 * 60 + 30, { activitats: H.dia() }),
          p('Els rellotges digitals sovint compten fins a 24. Després de les 12 del migdia continuen: 13, 14, 15…')),
        h('div', { class: 'card ex' }, h('div', { class: 'ex-rell' }, R.rellotge({ t: 15 * 60 + 30, petit: true }).el),
          h('div', { class: 'ex-txt' }, R.digital(15 * 60 + 30, true), h('p', null, '15 − 12 = 3. L’agulla curta és entre el 3 i el 4.'), h('p', { class: 'ex-diu' }, R.diu(15 * 60 + 30, { moment: true, punt: true })))),
        p('Per saber si és de dia o de nit diem el moment: del matí, del migdia, de la tarda, del vespre o de la nit.')],
      7: () => [
        p('Per saber quant dura una cosa, o a quina hora acabarà, fem salts a la recta del temps.'),
        p('Hi ha dos camins. Tots dos donen el mateix: tria el que et vagi millor.'),
        h('div', { class: 'card' }, h('p', { class: 'hint-sub' }, H.METODES[0].nom), R.recta(9 * 60 + 40, 11 * 60 + 15, { salts: R.saltsNaturals(9 * 60 + 40, 11 * 60 + 15) }),
          p('De 9:40 a 11:15: primer saltem fins a les 10 en punt (+20 min), després una hora sencera (+1 h) i al final els minuts que queden (+15 min).'),
          p('Sumem els salts: 20 min + 1 h + 15 min = 1 hora i 35 minuts.')),
        h('div', { class: 'card' }, h('p', { class: 'hint-sub' }, H.METODES[1].nom), R.recta(9 * 60 + 40, 11 * 60 + 15, { salts: R.saltsQuarts(9 * 60 + 40, 11 * 60 + 15) }),
          p('De 9:40 a 11:15: primer una hora sencera (+1 h, arribem a les 10:40). Després quarts: +1 quart (10:55) i +1 quart més (11:10). Un altre quart ens passaria, així que al final els minuts que queden (+5 min).'),
          p('Sumem els salts: 1 h + 2 quarts (30 min) + 5 min = 1 hora i 35 minuts.')),
        p('Recorda: 1 hora = 60 minuts. Mitja hora = 30 minuts. Un quart = 15 minuts.')]
    };
    body.append(...E[n](), h('div', { class: 'row-btns center-btns' },
      h('a', { class: 'btn btn-soft', href: `#/nivell/${n}/rellotge` }, '🕰️ Prova-ho al rellotge'),
      h('a', { class: 'btn btn-primary', href: `#/nivell/${n}/practica` }, '✏️ Practica')));
  }

  /* ---------- 2. Trucs ---------- */
  const TRUCS = {
    1: [['🐢', 'L’agulla curta és la lenta: només fa una volta cada 12 hores.'], ['☝️', 'Si la llarga mira amunt, mira on apunta la curta i ja ho tens.'], ['🍽️', 'Pensa en el teu dia: a les dues dines? A les nou entres a l’escola?']],
    2: [['🍕', 'Mitja volta de la llarga = mitja hora = dos quarts.'], ['➡️', 'Dos quarts de… sempre de l’hora que ve: mira cap a on va la curta.'], ['🎯', 'A dos quarts la curta és just al mig de dos números.']],
    3: [['🎨', 'Compta quants quarts de colors ha pintat l’agulla llarga: 1, 2 o 3.'], ['➡️', 'Els quarts sempre es diuen de l’hora que ve.'], ['🕒', 'Si la llarga és al 3 → un quart. Al 6 → dos quarts. Al 9 → tres quarts.']],
    4: [['🍕', '1 quart = 15 minuts. 2 quarts = 30. 3 quarts = 45. 4 quarts = 60 minuts: l’hora sencera.'],
      ['🖐️', 'Cada número del rellotge són 5 minuts: compta de 5 en 5 com la taula del 5.'],
      ['🧲', 'Busca el quart més proper. Minut 10: fins al 0 hi ha 10 minuts, fins al 15 només 5. Guanya el 15!'],
      ['➖', 'Si encara no hi ha arribat, resta: 15 − 10 = 5. Falten 5 → «un quart menys cinc».'],
      ['➕', 'Si ja l’ha passat, també resta: 20 − 15 = 5. Ha passat 5 → «un quart i cinc».'],
      ['📦', 'Cada quart va en un paquet de tres: 10, 15 i 20 → un quart menys cinc, un quart, un quart i cinc.'],
      ['🔁', 'Al 5, 20, 35 i 50 sempre és «i cinc». Al 10, 25, 40 i 55 sempre és «menys cinc».']],
    5: [['🔍', 'Compta primer de 5 en 5 fins a la ratlla gran, i després d’1 en 1.'], ['⏩', 'Mira si és més a prop del quart d’abans (i… minuts) o del que ve (falten… minuts).'],
      ['🧲', 'Minut 13: fins al 0 hi ha 13, fins al 15 només 2. Guanya el 15: falten 15 − 13 = 2 minuts per a un quart.']],
    6: [['➖', 'Si el digital passa de 12, treu-ne 12: 17:00 → les 5 de la tarda.'], ['🌙', 'Les 0:00 són les dotze de la nit (mitjanit). Les 12:00, les dotze del migdia.'], ['🍲', 'Pensa què fas a aquella hora: sopes a les 20:30?']],
    7: [['🦘', 'Camí 1: primer salta fins a l’hora en punt, després hores senceres i al final els minuts.'], ['🍕', 'Camí 2: primer hores senceres, després quarts (15 minuts cada un) i al final els minuts que queden.'], ['🧮', '2 quarts = 30 minuts, 3 quarts = 45 minuts. Suma-ho tot al final.'], ['⏰', '60 minuts = 1 hora. Si et surten més de 60 minuts, fes-ne una hora.'], ['🔁', 'Per saber quant falta, compta des d’ara fins a l’hora que vols.']]
  };
  function trucs(body, n) {
    body.append(h('div', { class: 'trucs' }, TRUCS[n].map(([e, t]) => h('div', { class: 'card truc' }, h('span', { class: 'truc-e', 'aria-hidden': 'true' }, e), h('p', null, t)))));
    if (n === 4) body.append(quartsMinuts(), H.rectaQuarts(10), xuleta());
  }

  /* ---------- 3. El rellotge (per manipular) ---------- */
  function rellotge(body, n) {
    const nv = H.nivell(n);
    if (n === 7) return H.einaRecta(body);
    if (n === 6) return H.einaDia24(body);
    let quarts = n >= 2, anella = n >= 4, packs = n === 4;
    const diu = h('p', { class: 'ex-diu big-diu', 'aria-live': 'polite' });
    const dig = h('div');
    const r = R.rellotgeMou({ t: 3 * 60, pas: nv.pas, quarts, anella, packs, onChange: pinta });
    function pinta() { diu.textContent = R.diu(r.get(), { punt: true }); dig.replaceChildren(R.digital(r.get())); }
    const tog = (txt, get, set) => h('button', { class: 'chip' + (get() ? ' on' : ''), type: 'button', 'aria-pressed': String(get()), onclick: e => { set(!get()); e.currentTarget.classList.toggle('on', get()); e.currentTarget.setAttribute('aria-pressed', String(get())); r.opcions({ quarts, anella, packs }); } }, txt);
    body.append(h('div', { class: 'card center' },
      h('p', { class: 'muted small' }, 'Arrossega l’agulla llarga. La curta es mou sola, com en un rellotge de debò.'),
      r.wrap, diu, dig,
      h('div', { class: 'chips center-chips' }, tog('🍕 Quarts', () => quarts, v => { quarts = v; }), tog('🔢 Minuts', () => anella, v => { anella = v; }), n >= 4 ? tog('📦 Paquets', () => packs, v => { packs = v; }) : null)));
    pinta();
    M.HORA.eina('rellotge');
  }

  /* ---------- 4. Practica ---------- */
  function practica(body, n) {
    const go = () => {
      body.replaceChildren();
      const preguntes = n <= 4 ? H.tria([n], 10).map(x => H.pregunta(n, x.t)) : Array.from({ length: 10 }, () => H.pregunta(n, H.horaDe(n)));
      H.quiz(body, { preguntes, mode: 'nivell', nivell: n, again: go });
    };
    go();
  }
})(window.M);
