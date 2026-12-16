/* Quina hora és? · jocs */
'use strict';
(function (M) {
  const { h } = M;
  const R = M.REL, H = M.HORA;

  H.JOCS = [
    { id: 'repas', e: '🧠', t: 'Repàs intel·ligent', d: 'Et pregunta més les hores que et costen.', c: '#5b5bd6' },
    { id: 'memoria', e: '🃏', t: 'Memòria', d: 'Troba el rellotge i la seva hora.', c: '#ec5f9e' },
    { id: 'uneix', e: '🔗', t: 'Uneix les parelles', d: 'Toca un rellotge i després la seva hora.', c: '#3d9be9' },
    { id: 'posa', e: '👆', t: 'Posa-hi les agulles', d: 'Et diuen una hora i la poses al rellotge.', c: '#2fb67c' },
    { id: 'salta', e: '🦘', t: 'Salta al quart', d: 'Salts de 5 minuts a la barra i el quart més proper.', c: '#A9592A' },
    { id: 'errors', e: '🕵️', t: "Caça l'error", d: 'Troba els rellotges mal posats.', c: '#e64a4a' },
    { id: 'sera', e: '⏳', t: 'Quina hora serà?', d: 'Quan acaba? Quant dura?', c: '#7b68ee' },
    { id: 'ordena', e: '🗓️', t: 'Ordena el dia', d: 'Posa en ordre les coses del teu dia.', c: '#16a5a0' },
    { id: 'problemes', e: '🧩', t: 'Problemes del dia', d: 'Quant falta per sopar? A quina hora dines?', c: '#f08a24' }
  ];

  M.routes.jocs = function (main) {
    main.append(M.pageHead('Jocs', { back: 'inici', emoji: '🎮', sub: 'Tria un joc. Als jocs de rellotge pots triar els nivells.' }),
      h('div', { class: 'cards-list' }, H.JOCS.map(j => h('a', { class: 'big-card', href: j.id === 'repas' ? '#/repas' : '#/joc/' + j.id, style: { '--c': j.c } },
        h('span', { class: 'bc-emoji', 'aria-hidden': 'true' }, j.e), h('span', { class: 'bc-txt' }, h('b', null, j.t), h('small', null, j.d)), h('span', { class: 'bc-go' }, '›')))));
  };

  /* Nivells dels jocs de rellotge (1–5): per defecte els estudiats */
  function nivellsJoc() {
    const d = H.dades();
    const est = H.estudiats().filter(n => n <= 5);
    const n = (d.nivellsJoc && d.nivellsJoc.length) ? d.nivellsJoc : est.length ? est : [1, 2, 3];
    return n.filter(x => x >= 1 && x <= 5);
  }
  function triaNivells(onChange) {
    let sel = new Set(nivellsJoc());
    const wrap = h('div', { class: 'chips', role: 'group', 'aria-label': 'Nivells' });
    const paint = () => wrap.replaceChildren(...H.NIVELLS.filter(x => x.n <= 5).map(x => h('button', { class: 'chip' + (sel.has(x.n) ? ' on' : ''), type: 'button', style: { '--c': x.color }, 'aria-pressed': String(sel.has(x.n)),
      onclick: () => { if (sel.has(x.n)) { if (sel.size <= 1) return M.toast('Tria com a mínim un nivell'); sel.delete(x.n); } else sel.add(x.n); paint(); H.dades().nivellsJoc = [...sel].sort(); M.saveSoon(); onChange([...sel].sort()); } }, x.e + ' ' + x.nom)));
    paint();
    return h('details', { class: 'picker card' }, h('summary', null, 'Nivells del joc'), wrap);
  }
  function shell(main, id, onStart, { nivells = true } = {}) {
    const j = H.JOCS.find(x => x.id === id);
    main.append(M.pageHead(j.t, { back: 'jocs', sub: j.d, emoji: j.e, color: j.c }));
    const area = h('div', { class: 'game-area' });
    if (nivells) main.append(triaNivells(ns => { area.replaceChildren(); onStart(area, ns); }));
    main.append(area);
    onStart(area, nivellsJoc());
  }
  const hores = (ns, k) => { const out = []; let guard = 0; while (out.length < k && guard++ < 200) { const t = H.horaDe(M.pick(ns)); if (!out.some(x => R.diu(x) === R.diu(t))) out.push(t); } return out; };

  /* ---------- Repàs intel·ligent ---------- */
  M.routes.repas = function (main) {
    const est = H.estudiats();
    main.append(M.pageHead('Repàs intel·ligent', { back: 'inici', emoji: '🧠', color: '#5b5bd6', sub: est.length ? 'Deu preguntes dels nivells que has estudiat, sobretot de les que costen.' : 'Primer estudia algun nivell.' }));
    const area = h('div'); main.append(area);
    if (!est.length) {
      area.append(h('div', { class: 'card center' }, h('p', { class: 'big-eq small' }, '📚'), h('p', null, 'El repàs només pregunta el que ja has estudiat. Comença per un nivell de «Les hores»!'),
        h('a', { class: 'btn btn-primary', href: '#/nivell/1' }, 'Comença: Hores en punt')));
      return;
    }
    const go = () => {
      area.replaceChildren();
      const baixos = est.filter(n => n <= 4), alts = est.filter(n => n >= 5);
      const preguntes = [];
      const nb = alts.length ? (baixos.length ? 7 : 0) : 10;
      if (nb) H.tria(baixos, nb).forEach(x => preguntes.push(H.pregunta(x.n, x.t)));
      while (preguntes.length < 10) { const n = M.pick(alts); preguntes.push(H.pregunta(n, H.horaDe(n))); }
      H.quiz(area, { preguntes: M.shuffle(preguntes), mode: 'repas', again: go });
    };
    go();
  };

  M.routes.joc = function (main, parts) {
    const id = parts[0];
    if (!JOCS[id]) return M.go('jocs');
    JOCS[id](main);
  };

  const JOCS = {
    /* ---------- Salta al quart: la barra dels minuts (0–60) amb els paquets ----------
       Per a cada hora de 5 en 5: 1) a quin minut és? (salts de 5) 2) toca el paquet del quart més proper
       3) ja l'ha passat («i cinc») o encara hi ha d'arribar («menys cinc»)? */
    salta(main) {
      const RONDES = 6;
      shell(main, 'salta', area => {
        let ronda = 0, bons = 0, total = 0;
        const usats = new Set();
        function nova() {
          area.replaceChildren();
          let m; do m = M.pick([5, 10, 20, 25, 35, 40, 50, 55]); while (usats.has(m) && usats.size < 8); usats.add(m);
          const t = M.rand(1, 12) % 12 * 60 + m, qp = H.quartProper(m), marca = H.QMARQUES[qp.q];
          const barra = h('div', { class: 'salta-barra' });
          const pas = h('p', { class: 'say center' });
          const zona = h('div', { class: 'salta-zona' });
          const fb = h('p', { class: 'feedback', 'aria-live': 'polite' });
          area.append(h('p', { class: 'muted small center' }, `Ronda ${ronda + 1} de ${RONDES}`),
            R.rellotge({ t, anella: true, quarts: true, packs: true, amagaTitol: true, petit: true }).el, barra, pas, fb, zona);
          const dibuixa = o => barra.replaceChildren(H.rectaQuarts(m, Object.assign({ valors: false, camins: false }, o)));
          const punt = ok => { total++; if (ok) bons++; };
          // 1. A quin minut és?
          function pas1() {
            dibuixa({});
            pas.textContent = 'Compta de 5 en 5: a quin minut és l’agulla llarga?';
            let primer = true;
            const ops = M.shuffle([...new Set([m, m + 5, m - 5, m + 10, m - 10].filter(v => v > 0 && v < 60))].slice(0, 4)).sort((a, b) => a - b);
            if (!ops.includes(m)) ops[0] = m;
            zona.replaceChildren(h('div', { class: 'opts opts-num' }, ops.sort((a, b) => a - b).map(v => h('button', { class: 'opt opt-gran', type: 'button', onclick: e => {
              if (v === m) { punt(primer); fb.className = 'feedback good'; fb.textContent = 'Sí! ' + Array.from({ length: m / 5 }, (_, i) => (i + 1) * 5).join(', ') + '.'; dibuixa({ salts: true }); zona.replaceChildren(); setTimeout(pas2, 1300); }
              else { primer = false; e.currentTarget.disabled = true; e.currentTarget.classList.add('ko'); M.shake(zona); dibuixa({ salts: 'sense' }); fb.className = 'feedback bad'; fb.textContent = 'Segueix els salts de 5 en 5 fins a l’agulla.'; }
            } }, String(v)))));
          }
          // 2. Toca el paquet del quart més proper
          function pas2() {
            fb.textContent = ''; fb.className = 'feedback';
            pas.textContent = 'Toca el paquet del quart més proper a l’agulla.';
            let primer = true, fet = false;
            const onPack = (k, r) => {
              if (fet) return;
              if (k === qp.q) { fet = true; punt(primer); r.setAttribute('fill', '#ffe58a'); fb.className = 'feedback good'; fb.textContent = `Sí! ${marca.nom} (${m < marca.m ? marca.m + ' − ' + m : m + ' − ' + marca.m} = ${qp.dist} minuts).`;
                setTimeout(() => { barra.replaceChildren(H.rectaQuarts(m)); pas3(); }, 1300); }
              else { primer = false; r.setAttribute('fill', '#f6c9c9'); M.shake(barra); fb.className = 'feedback bad'; fb.textContent = 'Mira els dos camins: compta els minuts de cadascun. Quin és més curt?'; barra.replaceChildren(H.rectaQuarts(m, { valors: false, salts: false, camins: true, onPack })); }
            };
            barra.replaceChildren(H.rectaQuarts(m, { valors: false, salts: true, camins: false, onPack }));
          }
          // 3. Ja l'ha passat o encara hi ha d'arribar?
          function pas3() {
            pas.textContent = `El més proper és ${marca.el}. L’agulla ja l’ha passat o encara hi ha d’arribar?`;
            let primer = true;
            const fi = () => { zona.replaceChildren(h('p', { class: 'ex-diu big-diu center' }, R.diu(t, { punt: true })), h('div', { class: 'center' }, h('button', { class: 'btn btn-primary', type: 'button', onclick: () => { ronda++; ronda < RONDES ? nova() : acaba(); } }, ronda + 1 < RONDES ? 'Següent →' : 'Acaba'))); };
            zona.replaceChildren(h('div', { class: 'opts' }, [[true, '✅ Ja l’ha passat: «i cinc»'], [false, '⏳ Encara hi ha d’arribar: «menys cinc»']].map(([v, txt]) => h('button', { class: 'opt', type: 'button', onclick: e => {
              if (v === qp.passa) { punt(primer); fb.className = 'feedback good'; fb.textContent = M.pick(M.PRAISE); fi(); }
              else { primer = false; e.currentTarget.disabled = true; e.currentTarget.classList.add('ko'); M.shake(zona); fb.className = 'feedback bad'; fb.textContent = 'Mira la fletxa: l’agulla és abans o després del quart?'; }
            } }, txt))));
          }
          pas1();
        }
        function acaba() {
          M.logSession('salta', bons, total - bons);
          M.finish(area, { stars: bons / total >= 0.9 ? 3 : bons / total >= 0.7 ? 2 : 1, lines: [`Has encertat ${bons} de ${total} passos a la primera.`], again: () => { ronda = bons = total = 0; usats.clear(); nova(); } });
        }
        nova();
      }, { nivells: false });
    },
    /* ---------- Memòria ---------- */
    memoria(main) {
      const start = (area, ns) => {
        const parells = hores(ns, 6);
        const amb = Math.random() < 0.5 ? 'digital' : 'paraules';
        const cartes = M.shuffle(parells.flatMap((t, i) => [{ i, tipus: 'rell', t }, { i, tipus: amb, t }]));
        let obertes = [], trobades = 0, moviments = 0, bloc = false;
        const grid = h('div', { class: 'memo mem-hora', style: { '--n': 3 } });
        cartes.forEach(c => {
          const front = c.tipus === 'rell' ? R.rellotge({ t: c.t, petit: true }).el : c.tipus === 'digital' ? R.digital(c.t) : h('span', { class: 'mem-txt' }, R.diu(c.t));
          const b = h('button', { class: 'mcard', type: 'button', 'aria-label': 'Carta tapada' }, h('span', { class: 'mback' }, '🕰️'), h('span', { class: 'mface' }, front));
          b.onclick = () => {
            if (bloc || b.classList.contains('open') || b.classList.contains('done')) return;
            b.classList.add('open'); b.setAttribute('aria-label', c.tipus === 'rell' ? 'Rellotge' : R.diu(c.t));
            obertes.push({ b, c });
            if (obertes.length === 2) {
              moviments++;
              const [x, y] = obertes;
              if (x.c.i === y.c.i) {
                x.b.classList.add('done'); y.b.classList.add('done'); obertes = []; trobades++;
                H.record(H.clau(4, x.c.t), true, false);
                if (trobades === parells.length) setTimeout(() => { M.logSession('memoria', parells.length, moviments - parells.length); M.finish(area, { stars: moviments <= 9 ? 3 : moviments <= 13 ? 2 : 1, lines: [`Ho has fet en ${moviments} moviments.`], again: () => { area.replaceChildren(); start(area, ns); } }); }, 600);
              } else { bloc = true; setTimeout(() => { x.b.classList.remove('open'); y.b.classList.remove('open'); x.b.setAttribute('aria-label', 'Carta tapada'); y.b.setAttribute('aria-label', 'Carta tapada'); obertes = []; bloc = false; }, 1200); }
            }
          };
          grid.append(b);
        });
        area.append(h('p', { class: 'muted small center' }, amb === 'digital' ? 'Cada rellotge d’agulles té el seu rellotge digital.' : 'Cada rellotge té la seva hora en paraules.'), grid);
      };
      shell(main, 'memoria', start);
    },

    /* ---------- Uneix les parelles ---------- */
    uneix(main) {
      shell(main, 'uneix', (area, ns) => {
        let errors = 0, ok = 0, ronda = 0;
        const RONDES = 2;
        function nova() {
          area.replaceChildren();
          const ts = hores(ns, 4);
          let sel = null;
          const esq = h('div', { class: 'un-col' }), dre = h('div', { class: 'un-col' });
          const bt = ts.map(t => { const b = h('button', { class: 'un-item un-rell', type: 'button', 'aria-label': 'Rellotge' }, R.rellotge({ t, petit: true, amagaTitol: true }).el); b.onclick = () => { if (b.disabled) return; esq.querySelectorAll('.on').forEach(x => x.classList.remove('on')); b.classList.add('on'); sel = { b, t }; }; return b; });
          M.shuffle(ts).forEach(t => {
            const b = h('button', { class: 'un-item un-txt', type: 'button' }, R.diu(t));
            b.onclick = () => {
              if (!sel || b.disabled) return M.toast('Primer toca un rellotge');
              if (sel.t === t) { H.record(H.clau(4, t), true, false); ok++; sel.b.classList.remove('on'); sel.b.classList.add('done'); b.classList.add('done'); sel.b.disabled = b.disabled = true; sel = null;
                if (!esq.querySelector('button:not([disabled])')) { ronda++; if (ronda < RONDES) setTimeout(nova, 700); else { M.logSession('uneix', ok, errors); M.finish(area, { stars: errors <= 1 ? 3 : errors <= 3 ? 2 : 1, lines: [errors ? `${errors} ${M.plural(errors, 'error', 'errors')}.` : 'Sense cap error!'], again: () => { errors = ok = ronda = 0; nova(); } }); } } }
              else { errors++; H.record(H.clau(4, sel.t), false); M.shake(b); }
            };
            dre.append(b);
          });
          esq.append(...bt);
          area.append(h('p', { class: 'muted small center' }, `Ronda ${ronda + 1} de ${RONDES}`), h('div', { class: 'un-grid' }, esq, dre));
        }
        nova();
      });
    },

    /* ---------- Posa-hi les agulles ---------- */
    posa(main) {
      shell(main, 'posa', (area, ns) => {
        const go = () => { area.replaceChildren(); H.quiz(area, { preguntes: H.tria(ns, 8).map(x => H.pregunta(x.n, x.t, 'posa')), mode: 'posa', again: go }); };
        go();
      });
    },

    /* ---------- Caça l'error ---------- */
    errors(main) {
      shell(main, 'errors', (area, ns) => {
        let ronda = 0, punts = 0, total = 0;
        function nova() {
          area.replaceChildren();
          const ts = hores(ns, 6);
          const dolents = new Set(M.shuffle([0, 1, 2, 3, 4, 5]).slice(0, M.rand(1, 3)));
          const items = ts.map((t, i) => {
            const nivell = Math.max(...ns);
            const mostrat = dolents.has(i) ? (H.errors(t, Math.max(nivell, 3))[0]) : t;
            return { t, mostrat, dolent: dolents.has(i) && mostrat !== t };
          });
          const triats = new Set();
          const grid = h('div', { class: 'err-grid' }, items.map((it, i) => {
            const b = h('button', { class: 'err-item card', type: 'button', 'aria-pressed': 'false' }, R.rellotge({ t: it.mostrat, petit: true, amagaTitol: true }).el, h('small', null, R.diu(it.t)));
            b.onclick = () => { if (triats.has(i)) triats.delete(i); else triats.add(i); b.classList.toggle('on', triats.has(i)); b.setAttribute('aria-pressed', String(triats.has(i))); };
            return b;
          }));
          const fb = h('p', { class: 'feedback', 'aria-live': 'polite' });
          const comprova = h('button', { class: 'btn btn-primary', type: 'button', onclick: () => {
            let bons = 0;
            items.forEach((it, i) => { const b = grid.children[i]; b.disabled = true; const encert = triats.has(i) === it.dolent; if (encert) bons++; b.classList.add(it.dolent ? 'dolent' : 'bo'); if (!encert) b.classList.add('fallat'); });
            punts += bons; total += items.length; ronda++;
            fb.className = 'feedback ' + (bons === items.length ? 'good' : 'bad');
            fb.textContent = bons === items.length ? M.pick(M.PRAISE) : 'Els vermells eren els mal posats. Mira’ls bé!';
            comprova.replaceWith(h('button', { class: 'btn btn-primary', type: 'button', onclick: () => ronda < 3 ? nova() : (M.logSession('errors', punts, total - punts), M.finish(area, { stars: punts / total >= 0.95 ? 3 : punts / total >= 0.7 ? 2 : 1, again: () => { ronda = punts = total = 0; nova(); } })) }, ronda < 3 ? 'Següent →' : 'Acaba'));
          } }, '✓ Comprova');
          area.append(h('p', { class: 'say center' }, `Ronda ${ronda + 1} de 3. Toca els rellotges que no marquen l’hora que diu a sota.`), grid, fb, h('div', { class: 'center' }, comprova));
        }
        nova();
      });
    },

    /* ---------- Quina hora serà? ---------- */
    sera(main) {
      shell(main, 'sera', area => {
        const go = () => { area.replaceChildren(); H.quiz(area, { preguntes: Array.from({ length: 8 }, () => H.pregunta(7, H.horaDe(7))), mode: 'sera', again: go }); };
        go();
      }, { nivells: false });
    },

    /* ---------- Ordena el dia ---------- */
    ordena(main) {
      shell(main, 'ordena', area => {
        let ronda = 0, errors = 0;
        function nova() {
          area.replaceChildren();
          const acts = M.shuffle(H.dia()).slice(0, 5);
          const bona = [...acts].sort((a, b) => a.t - b.t);
          const fet = [];
          const fila = h('ol', { class: 'ord-fila' });
          const fb = h('p', { class: 'feedback', 'aria-live': 'polite' });
          const cartes = h('div', { class: 'ord-cartes' }, acts.map(a => {
            const b = h('button', { class: 'ord-carta card', type: 'button' }, h('span', { class: 'dia-e', 'aria-hidden': 'true' }, a.e), h('b', null, a.nom), R.rellotge({ t: a.t, petit: true }).el, h('small', null, R.moment(a.t)));
            b.onclick = () => {
              if (a.id === bona[fet.length].id) {
                fet.push(a); b.disabled = true; b.classList.add('done');
                fila.append(h('li', null, a.e + ' ' + R.dig(a.t, true)));
                fb.className = 'feedback good'; fb.textContent = fet.length === bona.length ? M.pick(M.PRAISE) : 'Molt bé! I després?';
                if (fet.length === bona.length) { ronda++; setTimeout(() => ronda < 3 ? nova() : (M.logSession('ordena', 3, errors), M.finish(area, { stars: errors === 0 ? 3 : errors <= 3 ? 2 : 1, again: () => { ronda = errors = 0; nova(); } })), 900); }
              } else { errors++; M.shake(b); fb.className = 'feedback bad'; fb.textContent = 'Encara no! Busca la que va abans: mira si és de matí, de tarda o de vespre, i després l’hora.'; }
            };
            return b;
          }));
          area.append(h('p', { class: 'say center' }, `Ronda ${ronda + 1} de 3. Toca les coses del teu dia per ordre: primer la que fas més d’hora.`), fila, cartes, fb,
            h('p', { class: 'muted small center' }, h('a', { href: '#/eina/dia' }, 'Canvia les hores del teu dia')));
        }
        nova();
      }, { nivells: false });
    },

    /* ---------- Problemes del dia ---------- */
    problemes(main) {
      shell(main, 'problemes', area => {
        const go = () => { area.replaceChildren(); H.quiz(area, { preguntes: Array.from({ length: 8 }, problema), mode: 'problemes', again: go }); };
        go();
      }, { nivells: false });
    }
  };

  function problema() {
    const acts = H.dia();
    const a = M.pick(acts);
    const tipus = M.pick(['quan', 'falta', 'falta', 'entre']);
    if (tipus === 'quan') {
      return { clau: null, tipus: 'opcions', enunciat: `${a.e} A quina hora: «${a.nom}»?`, visual: () => R.digital(a.t, true),
        opcions: H.opcions24(a.t, x => R.aLes(x, { moment: true })), pista: () => H.pistaDia(a.t), solucio: () => h('p', { class: 'say center' }, R.aLes(a.t, { moment: true, punt: true })) };
    }
    if (tipus === 'falta') {
      const ara = a.t - M.pick([10, 15, 20, 25, 30, 40, 45, 50, 60, 75, 90]);
      return { clau: null, tipus: 'teclat', unitat: 'minuts', enunciat: `Ara ${R.diu(ara, { moment: true }).replace(/^É/, 'é').replace(/^S/, 's').replace(/^F/, 'f')}. Quants minuts falten per a «${a.nom}» (${R.dig(a.t, true)})?`,
        visual: () => R.rellotge({ t: ara, petit: true }).el, objectiu: a.t - ara, pista: () => H.pistaDurada(ara, a.t, false),
        solucio: () => h('div', { class: 'center' }, R.recta(ara, a.t, { salts: R.saltsNaturals(ara, a.t) }), h('p', { class: 'say' }, `Falten ${a.t - ara} minuts.`)) };
    }
    const parelles = [];
    acts.forEach((x, i) => acts.slice(i + 1).forEach(y => { if (y.t - x.t > 0 && y.t - x.t <= 180) parelles.push([x, y]); }));
    if (!parelles.length) return problema();
    const [x, y] = M.pick(parelles);
    return { clau: null, tipus: 'teclat', unitat: 'minuts', enunciat: `${x.e} «${x.nom}» a les ${R.dig(x.t, true)} i ${y.e} «${y.nom}» a les ${R.dig(y.t, true)}. Quants minuts passen entre l’una i l’altra?`,
      objectiu: y.t - x.t, pista: () => H.pistaDurada(x.t, y.t, false),
      solucio: () => h('div', { class: 'center' }, R.recta(x.t, y.t, { salts: R.saltsNaturals(x.t, y.t) }), h('p', { class: 'say' }, `Passen ${y.t - x.t} minuts (${R.durada(y.t - x.t)}).`)) };
  }
})(window.M);
