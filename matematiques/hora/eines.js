/* Quina hora és? · caixa d'eines: rellotges per manipular, quarts, recta del temps i el meu dia */
'use strict';
(function (M) {
  const { h } = M;
  const R = M.REL, H = M.HORA;

  H.EINES = [
    { id: 'rellotge', e: '🕰️', t: 'Rellotge per moure', d: 'Mou l’agulla llarga i mira com avança la curta.', c: '#5b5bd6' },
    { id: 'anella', e: '🔢', t: 'L’anella dels minuts', d: 'Els minuts de 5 en 5 per fora del rellotge.', c: '#e64a4a' },
    { id: 'quarts', e: '🍕', t: 'El rellotge de quarts', d: 'Quatre quarts, sempre dels mateixos colors.', c: '#f0a020' },
    { id: 'curta', e: '🐢', t: 'Només l’agulla curta', d: 'Endevina l’hora a ull, sense la llarga.', c: '#2fb67c' },
    { id: 'recta', e: '📏', t: 'Recta del temps', d: 'Salts per saber quant dura i quan acaba.', c: '#7b68ee' },
    { id: 'dia', e: '🗓️', t: 'El meu dia', d: 'Posa l’hora de les coses que fas cada dia.', c: '#16a5a0' }
  ];

  M.routes.eines = function (main) {
    main.append(M.pageHead("Caixa d'eines", { back: 'inici', emoji: '🧰', sub: 'Rellotges i materials per entendre les hores.' }),
      h('div', { class: 'cards-list' }, H.EINES.map(t => h('a', { class: 'big-card', href: '#/eina/' + t.id, style: { '--c': t.c } },
        h('span', { class: 'bc-emoji', 'aria-hidden': 'true' }, t.e), h('span', { class: 'bc-txt' }, h('b', null, t.t), h('small', null, t.d)), h('span', { class: 'bc-go' }, H.dades().eines[t.id] ? '✓' : '›')))));
  };

  M.routes.eina = function (main, parts) {
    const t = H.EINES.find(x => x.id === parts[0]) || H.EINES[0];
    main.append(M.pageHead(t.t, { back: 'eines', emoji: t.e, sub: t.d, color: t.c }));
    const body = h('div');
    main.append(body);
    ({ rellotge, anella, quarts, curta, recta: H.einaRecta, dia: H.einaDia }[t.id])(body);
    H.eina(t.id);
  };

  /* Rellotge per moure, amb l'hora en paraules i en digital */
  function manipulable(body, o, extra) {
    const diu = h('p', { class: 'ex-diu big-diu', 'aria-live': 'polite' });
    const dig = h('div');
    const r = R.rellotgeMou(Object.assign({ t: 4 * 60 + 15, pas: 5, onChange: pinta }, o));
    function pinta() { diu.textContent = R.diu(r.get(), { punt: true }); dig.replaceChildren(R.digital(r.get())); }
    body.append(h('div', { class: 'card center' }, r.wrap, o.amagaTot ? null : diu, o.amagaTot ? null : dig, extra ? extra(r) : null));
    pinta();
    return r;
  }

  function rellotge(body) {
    let pas = 5;
    const seg = h('div', { class: 'seg' });
    const paint = () => seg.replaceChildren(...[[60, 'Hores'], [15, 'Quarts'], [5, 'De 5 en 5'], [1, 'Minuts']].map(([v, t]) =>
      h('button', { class: 'seg-btn' + (v === pas ? ' on' : ''), type: 'button', 'aria-pressed': String(v === pas), onclick: () => { pas = v; paint(); dibuixa(); } }, t)));
    const zona = h('div');
    function dibuixa() { zona.replaceChildren(); manipulable(zona, { pas, quarts: true, anella: pas <= 5 }); }
    body.append(h('p', { class: 'say' }, 'De quant en quant vols moure l’agulla llarga?'), seg, zona);
    paint(); dibuixa();
  }

  function anella(body) {
    body.append(h('p', { class: 'say' }, 'Per fora hi ha els minuts. Comptem de 5 en 5, com la taula del 5. Els paquets ajunten cada quart amb el seu «menys cinc» i el seu «i cinc». Quan ja te’ls sàpigues, amaga’ls!'));
    let mostra = true, packs = true;
    manipulable(body, { pas: 5, anella: true, packs, t: 2 * 60 + 20 }, r => h('div', { class: 'row-btns center-btns' }, h('button', { class: 'btn btn-soft', type: 'button', 'aria-pressed': 'true', onclick: e => { packs = !packs; r.opcions({ packs }); e.currentTarget.setAttribute('aria-pressed', String(packs)); } }, '📦 Paquets'), h('button', { class: 'btn btn-soft', type: 'button', onclick: e => { mostra = !mostra; r.opcions({ anella: mostra }); e.currentTarget.textContent = mostra ? '🙈 Amaga els minuts' : '👀 Mostra els minuts'; } }, '🙈 Amaga els minuts')));
  }

  function quarts(body) {
    body.append(h('p', { class: 'say' }, 'El rellotge és com una pizza de 4 trossos. Cada quart són 15 minuts i sempre té el mateix color.'),
      h('div', { class: 'qllegenda' }, ['1r quart · un quart', '2n quart · dos quarts', '3r quart · tres quarts', '4t quart · en punt'].map((x, i) => h('span', { style: { '--qc': R.QCOLORS[i], '--qt': R.QTEXT[i] } }, x))));
    manipulable(body, { pas: 15, quarts: true, t: 5 * 60 + 15 });
    body.append(h('p', { class: 'say' }, 'Recorda: els quarts es diuen de l’hora que ve. Si l’agulla curta va del 5 cap al 6, és «un quart de sis».'));
  }

  function curta(body) {
    body.append(h('p', { class: 'say' }, 'Només hi ha l’agulla curta. Si és just sobre un número, és en punt. Si és al mig, són dos quarts. Prova d’endevinar-ho i després mira l’agulla llarga.'));
    let t = H.horaDe(3);
    const zona = h('div', { class: 'card center' });
    function nova() {
      zona.replaceChildren();
      const r = R.rellotge({ t, llarga: false });
      const resp = h('p', { class: 'ex-diu big-diu', 'aria-live': 'polite' });
      zona.append(r.el, resp, h('div', { class: 'row-btns center-btns' },
        h('button', { class: 'btn btn-soft', type: 'button', onclick: () => { r.opcions({ llarga: true, quarts: true }); resp.textContent = R.diu(t, { punt: true }); } }, '👀 Mostra la llarga'),
        h('button', { class: 'btn btn-primary', type: 'button', onclick: () => { t = H.horaDe(3); nova(); } }, '↻ Una altra')));
    }
    body.append(zona); nova();
  }

  /* Recta del temps: inici + durada → final, amb els salts */
  H.einaRecta = function (body) {
    let des = 9 * 60 + 40, dur = 95;
    const zona = h('div');
    const r = R.rellotgeMou({ t: des, pas: 5, onChange: t => { des = t; dibuixa(); } });
    const st = M.stepper('Quant dura? (minuts)', dur, 5, 240, v => { dur = v; dibuixa(); });
    // el comptador va de 5 en 5
    const sel = h('div', { class: 'chips center-chips' }, [15, 30, 45, 60, 90, 120].map(v => h('button', { class: 'chip', type: 'button', onclick: () => { dur = v; st.setValue(v); dibuixa(); } }, R.durada(v))));
    function dibuixa() {
      zona.replaceChildren(R.recta(des, des + dur, { salts: R.saltsNaturals(des, des + dur) }),
        h('p', { class: 'say center' }, `Comença: ${R.diu(des).toLowerCase()} (${R.dig(des)}). Dura ${R.durada(dur)}.`),
        h('p', { class: 'ex-diu center' }, `Acaba: ${R.diu(des + dur).toLowerCase()} (${R.dig(des + dur)}).`));
    }
    body.append(h('div', { class: 'card center' }, h('p', { class: 'muted small' }, 'Posa l’hora d’inici al rellotge i tria quant dura.'), r.wrap, st, sel), h('div', { class: 'card' }, zona));
    dibuixa();
  };

  /* Rellotge de 24 hores: agulles + matí/tarda + digital de 24 h */
  H.einaDia24 = function (body) {
    let tarda = true;
    const out = h('div', { 'aria-live': 'polite' });
    const r = R.rellotgeMou({ t: 3 * 60 + 30, pas: 5, onChange: pinta });
    const seg = h('div', { class: 'seg' });
    const dia = () => (r.get() % 720) + (tarda ? 720 : 0);
    const paintSeg = () => seg.replaceChildren(...[[false, '🌙🌅 De 0 a 12 h'], [true, '☀️🌆 De 12 a 24 h']].map(([v, t]) =>
      h('button', { class: 'seg-btn' + (v === tarda ? ' on' : ''), type: 'button', 'aria-pressed': String(v === tarda), onclick: () => { tarda = v; paintSeg(); pinta(); } }, t)));
    function pinta() { out.replaceChildren(R.digital(dia(), true), h('p', { class: 'ex-diu big-diu' }, R.diu(dia(), { moment: true, punt: true })), H.franja(dia(), { activitats: H.dia() })); }
    body.append(h('div', { class: 'card center' }, h('p', { class: 'muted small' }, 'El rellotge d’agulles fa dues voltes cada dia. Tria quina volta és i mou les agulles.'), seg, r.wrap, out));
    paintSeg(); pinta();
    H.eina('dia24');
  };

  /* ---------- El meu dia ---------- */
  const EMOJIS = ['🎨', '🎹', '⚽', '🏊', '📚', '🧸', '🐶', '🚲', '🎮', '🩰', '🥋', '🍎'];
  async function triaHora(titol, t0) {
    let tarda = t0 >= 720;
    const r = R.rellotgeMou({ t: t0 % 720, pas: 5, onChange: () => pinta() });
    const out = h('p', { class: 'ex-diu center', 'aria-live': 'polite' });
    const seg = h('div', { class: 'seg' });
    const dia = () => r.get() + (tarda ? 720 : 0);
    const paintSeg = () => seg.replaceChildren(...[[false, 'Nit i matí'], [true, 'Migdia, tarda i vespre']].map(([v, t]) =>
      h('button', { class: 'seg-btn' + (v === tarda ? ' on' : ''), type: 'button', onclick: () => { tarda = v; paintSeg(); pinta(); } }, t)));
    function pinta() { out.textContent = R.dig(dia(), true) + ' · ' + R.diu(dia(), { moment: true }); }
    paintSeg(); pinta();
    const ok = await M.modal(h('div', null, h('h2', null, titol), seg, r.wrap, out), { buttons: [{ label: 'Cancel·la', value: false }, { label: 'Desa', value: true, primary: true }] });
    return ok ? dia() : null;
  }
  H.einaDia = function (body) {
    const llista = h('div', { class: 'dia-llista' });
    const franja = h('div', { class: 'card' });
    function pinta() {
      const acts = H.dia();
      franja.replaceChildren(H.franja(0, { marca: false, activitats: acts }));
      llista.replaceChildren(...acts.map(a => h('div', { class: 'card dia-act' },
        h('span', { class: 'dia-e', 'aria-hidden': 'true' }, a.e),
        h('span', { class: 'dia-txt' }, h('b', null, a.nom), h('small', { class: 'muted' }, R.diu(a.t, { moment: true }))),
        h('span', { class: 'dia-rell' }, R.rellotge({ t: a.t, petit: true }).el),
        R.digital(a.t, true, 'digital-petit'),
        h('button', { class: 'btn btn-soft btn-sm', type: 'button', 'aria-label': 'Canvia l’hora de ' + a.nom, onclick: async () => {
          const t = await triaHora(a.e + ' ' + a.nom, a.t);
          if (t != null) { const d = H.dades(); d.dia[a.id] = Object.assign({}, d.dia[a.id] || {}, a.nou ? a : {}, { t }); M.save(); pinta(); }
        } }, '🕰️'),
        a.nou ? h('button', { class: 'btn btn-ghost btn-sm', type: 'button', 'aria-label': 'Treu ' + a.nom, onclick: () => { delete H.dades().dia[a.id]; M.save(); pinta(); } }, '🗑') : null)));
    }
    async function afegeix() {
      let e = EMOJIS[0];
      const nom = h('input', { class: 'input', maxlength: 24, placeholder: 'Què fas?', id: 'nomAct', autocomplete: 'off' });
      const grid = h('div', { class: 'av-grid', role: 'group', 'aria-label': 'Dibuix' });
      const paint = () => grid.replaceChildren(...EMOJIS.map(x => h('button', { class: 'av' + (x === e ? ' on' : ''), type: 'button', 'aria-pressed': String(x === e), onclick: () => { e = x; paint(); } }, x)));
      paint();
      const ok = await M.modal(h('div', null, h('h2', null, 'Una cosa nova del teu dia'), h('label', { class: 'lbl', for: 'nomAct' }, 'Com es diu?'), nom, grid),
        { buttons: [{ label: 'Cancel·la', value: false }, { label: 'Següent: l’hora', value: true, primary: true }] });
      if (!ok || !nom.value.trim()) return;
      const t = await triaHora(e + ' ' + nom.value.trim(), 17 * 60 + 30);
      if (t == null) return;
      const id = 'a' + Date.now().toString(36);
      H.dades().dia[id] = { id, e, nom: nom.value.trim().slice(0, 24), t, nou: true };
      M.save(); pinta();
    }
    body.append(h('p', { class: 'say' }, 'Aquest és un dia d’escola. Canvia les hores perquè sigui el teu dia! Els jocs et preguntaran per les teves hores.'),
      franja, llista, h('div', { class: 'center' }, h('button', { class: 'btn btn-primary', type: 'button', onclick: afegeix }, '＋ Afegeix una cosa')),
      M.h('p', { class: 'muted small center' }, 'Es guarda al teu perfil.'));
    pinta();
  };
})(window.M);
