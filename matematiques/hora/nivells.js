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

  /* ---------- 1. Entén-ho ---------- */
  function entendre(body, n) {
    const E = {
      1: () => [
        p('El rellotge té dues agulles. L’agulla curta (lila) marca les hores. L’agulla llarga (fosca) marca els minuts.'),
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
        p('Entre dos números del rellotge hi ha 5 minuts. Comptem de 5 en 5 des del 12: 5, 10, 15, 20… (és la taula del 5!).'),
        exemple(2 * 60 + 20, 'L’agulla llarga ha passat 5 minuts del primer quart: un quart i cinc de tres.', { anella: true, quarts: true }),
        exemple(2 * 60 + 40, 'Li falten 5 minuts per arribar als tres quarts: tres quarts menys cinc de tres.', { anella: true, quarts: true }),
        exemple(2 * 60 + 5, 'Just després de l’hora en punt: les dues i cinc.', { anella: true, quarts: true }),
        exemple(2 * 60 + 55, 'Just abans de l’hora en punt: les tres menys cinc.', { anella: true, quarts: true })],
      5: () => [
        p('Entre dos números hi ha 5 ratlletes: cada ratlleta és 1 minut.'),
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
        h('div', { class: 'card' }, R.recta(9 * 60 + 40, 11 * 60 + 15, { salts: R.saltsNaturals(9 * 60 + 40, 11 * 60 + 15) }),
          p('De 9:40 a 11:15: primer saltem fins a les 10 en punt (+20 min), després una hora sencera (+1 h) i al final els minuts que queden (+15 min).'),
          p('Sumem els salts: 1 hora i 35 minuts.')),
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
    4: [['🖐️', 'Cada número del rellotge són 5 minuts: compta de 5 en 5 com la taula del 5.'], ['➕', 'Si l’agulla ha passat un quart per 5 minuts, «i cinc».'], ['➖', 'Si li falten 5 minuts per arribar a un quart, «menys cinc».']],
    5: [['🔍', 'Compta primer de 5 en 5 fins a la ratlla gran, i després d’1 en 1.'], ['⏩', 'Mira si és més a prop del quart d’abans (i… minuts) o del que ve (falten… minuts).']],
    6: [['➖', 'Si el digital passa de 12, treu-ne 12: 17:00 → les 5 de la tarda.'], ['🌙', 'Les 0:00 són les dotze de la nit (mitjanit). Les 12:00, les dotze del migdia.'], ['🍲', 'Pensa què fas a aquella hora: sopes a les 20:30?']],
    7: [['🦘', 'Primer salta fins a l’hora en punt, després hores senceres i al final els minuts.'], ['⏰', '60 minuts = 1 hora. Si et surten més de 60 minuts, fes-ne una hora.'], ['🔁', 'Per saber quant falta, compta des d’ara fins a l’hora que vols.']]
  };
  function trucs(body, n) {
    body.append(h('div', { class: 'trucs' }, TRUCS[n].map(([e, t]) => h('div', { class: 'card truc' }, h('span', { class: 'truc-e', 'aria-hidden': 'true' }, e), h('p', null, t)))));
  }

  /* ---------- 3. El rellotge (per manipular) ---------- */
  function rellotge(body, n) {
    const nv = H.nivell(n);
    if (n === 7) return H.einaRecta(body);
    if (n === 6) return H.einaDia24(body);
    let quarts = n >= 2, anella = n >= 4;
    const diu = h('p', { class: 'ex-diu big-diu', 'aria-live': 'polite' });
    const dig = h('div');
    const r = R.rellotgeMou({ t: 3 * 60, pas: nv.pas, quarts, anella, onChange: pinta });
    function pinta() { diu.textContent = R.diu(r.get(), { punt: true }); dig.replaceChildren(R.digital(r.get())); }
    const tog = (txt, get, set) => h('button', { class: 'chip' + (get() ? ' on' : ''), type: 'button', 'aria-pressed': String(get()), onclick: e => { set(!get()); e.currentTarget.classList.toggle('on', get()); e.currentTarget.setAttribute('aria-pressed', String(get())); r.opcions({ quarts, anella }); } }, txt);
    body.append(h('div', { class: 'card center' },
      h('p', { class: 'muted small' }, 'Arrossega l’agulla llarga. La curta es mou sola, com en un rellotge de debò.'),
      r.wrap, diu, dig,
      h('div', { class: 'chips center-chips' }, tog('🍕 Quarts', () => quarts, v => { quarts = v; }), tog('🔢 Minuts', () => anella, v => { anella = v; }))));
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
