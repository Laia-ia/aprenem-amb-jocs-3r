/* El nom · jocs: Classifica, Majúscules perdudes, Memòria i Caça l'error */
'use strict';
(function (M) {
  const { h } = M;
  M.jocsNom = {};
  const estrellesPerErrors = (errors, total) => errors === 0 ? 3 : errors <= Math.max(1, Math.round(total * 0.2)) ? 2 : 1;

  // botons per triar una opció (modes, nivells)
  function seg(opcions, actual, onChange) {
    const el = h('div', { class: 'seg', role: 'group' });
    const paint = () => { el.replaceChildren(...opcions.map(o => h('button', { class: 'seg-btn' + (o.id === actual ? ' on' : ''), type: 'button', 'aria-pressed': o.id === actual ? 'true' : 'false', onclick: () => { actual = o.id; paint(); onChange(o.id); } }, o.t))); };
    paint();
    return el;
  }

  /* ---------- Classifica: cada paraula a la seva caixa ---------- */
  const MODES_CL = [
    { id: 'tipus', t: 'Comú o propi', caixes: ['Comú', 'Propi'] },
    { id: 'genere', t: 'Masculí o femení', caixes: ['Masculí', 'Femení'] },
    { id: 'nombre', t: 'Singular o plural', caixes: ['Singular', 'Plural'] }
  ];
  function targetesClassifica(mode) {
    if (mode === 'tipus') return M.shuffle([...M.shuffle(M.PROPIS).slice(0, 5).map(x => ({ w: x.w, e: x.e, c: 1, clau: 'tipus:' + x.w })),
      ...M.shuffle(M.COMUNS).slice(0, 5).map(x => ({ w: x.w, e: x.e, c: 0, clau: 'tipus:' + x.w }))]);
    if (mode === 'genere') return M.shuffle(M.COMUNS).slice(0, 10).map(x => ({ w: x.w, e: x.e, c: x.g === 'f' ? 1 : 0, clau: 'genere:' + x.w }));
    return M.shuffle(M.ambPlural()).slice(0, 10).map(x => { const pl = Math.random() < 0.5; return { w: pl ? x.pl : x.w, e: x.e, c: pl ? 1 : 0, clau: 'nombre:' + x.w }; });
  }
  M.jocsNom.classifica = function (area) {
    let mode = 'genere';
    const joc = h('div');
    area.append(seg(MODES_CL, mode, m => { mode = m; comença(); }), joc);
    function comença() {
      const m = MODES_CL.find(x => x.id === mode);
      const cartes = targetesClassifica(mode);
      let i = 0, errors = 0, pistaVista = false;
      const dins = [h('div', { class: 'nm-bin-in' }), h('div', { class: 'nm-bin-in' })];
      const caixes = m.caixes.map((t, k) => h('button', { class: 'nm-bin', type: 'button', onclick: () => posa(k) }, h('b', null, t), dins[k]));
      const actual = h('div', { class: 'nm-current' });
      const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
      const pistaSlot = h('div');
      joc.replaceChildren(h('div', { class: 'card center' }, h('p', { class: 'muted small' }, 'Toca la caixa on va la paraula.'), actual, fb, h('div', { class: 'nm-bins' }, caixes), pistaSlot));
      const mostra = () => { const c = cartes[i]; actual.replaceChildren(h('div', { class: 'nm-word' }, h('span', { class: 'nm-e', 'aria-hidden': 'true' }, c.e), h('b', null, mode === 'tipus' ? c.w.toUpperCase() : c.w))); M.bounce(actual); };
      mostra();
      function posa(k) {
        const c = cartes[i];
        if (!c) return;
        if (k === c.c) {
          M.anota(c.clau, true);
          dins[k].append(h('span', { class: 'nm-chip' }, c.w));
          fb.className = 'feedback good'; fb.textContent = M.pick(['Molt bé!', 'Correcte!', 'Genial!']);
          i++;
          if (i >= cartes.length) { M.logSession('classifica', cartes.length - errors, errors); return setTimeout(() => M.finalNom(joc, { stars: estrellesPerErrors(errors, cartes.length), lines: [errors ? `Has fet ${errors} ${M.plural(errors, 'error', 'errors')}.` : 'Cap error!'], again: comença }), 700); }
          mostra();
        } else {
          errors++; M.anota(c.clau, false);
          M.shake(caixes[k]);
          fb.className = 'feedback bad'; fb.textContent = 'Aquesta caixa no. Torna-ho a provar!';
          if (!pistaVista) { pistaVista = true; pistaSlot.replaceChildren(M.pistaNom(mode)); }
        }
      }
    }
    comença();
  };

  /* ---------- Majúscules perdudes ---------- */
  M.jocsNom.majuscules = function (area) {
    const textos = M.shuffle(M.TEXTOS_MAJ).slice(0, 3);
    let t = 0, errors = 0, total = 0;
    const comença = () => M.jocsNom.majuscules(area.replaceChildren() || area);
    function mostra() {
      const toks = textos[t].split(' ').map(tok => { const m = tok.match(/^(.*?)([.,!?]*)$/); return { t: m[1].replace('^', ''), cal: m[1].includes('^'), punt: m[2] }; });
      let falten = toks.filter(x => x.cal).length;
      total += falten;
      const compta = h('p', { class: 'nm-ask' });
      const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
      const pinta = () => { compta.textContent = falten ? `Hi falten ${falten} ${M.plural(falten, 'majúscula', 'majúscules')}.` : 'Molt bé! Ja estan totes.'; };
      pinta();
      const frase = h('p', { class: 'nm-sent nm-text' }, toks.map((x, k) => [h('button', { class: 'nm-tok', type: 'button', onclick: e => toca(x, e.currentTarget, k) }, x.t), x.punt ? h('span', { class: 'nm-punt' }, x.punt) : null, ' ']));
      area.replaceChildren(h('div', { class: 'card center' }, h('p', { class: 'muted small' }, `Text ${t + 1} de ${textos.length}`), compta, frase, fb));
      function toca(x, btn, k) {
        if (btn.classList.contains('good')) return;
        if (x.cal) {
          btn.textContent = x.t.charAt(0).toUpperCase() + x.t.slice(1);
          btn.classList.add('good'); M.bounce(btn); falten--; pinta();
          M.anota('tipus:' + btn.textContent, true);
          fb.className = 'feedback good'; fb.textContent = 'És un nom propi: va amb majúscula.';
          if (!falten) {
            t++;
            if (t < textos.length) setTimeout(mostra, 1300);
            else { M.logSession('majuscules', total - errors, errors); setTimeout(() => M.finalNom(area, { stars: estrellesPerErrors(errors, total), lines: [`Has trobat ${total} noms propis.`], again: comença }), 1200); }
          }
        } else {
          M.shake(btn);
          fb.className = 'feedback bad';
          fb.textContent = /^[A-ZÀÈÉÍÒÓÚÇ]/.test(x.t) && k === 0 ? 'Aquesta ja té majúscula perquè comença la frase.'
            : /^(dilluns|dimarts|dimecres|dijous|divendres|dissabte|diumenge|gener|febrer|març|abril|maig|juny|juliol|agost|setembre|octubre|novembre|desembre)$/i.test(x.t) ? 'Els dies i els mesos van amb minúscula.'
              : 'Aquesta no és un nom propi.';
          errors++;
        }
      }
    }
    mostra();
  };

  /* ---------- Memòria ---------- */
  M.jocsNom.memoria = function (area) {
    let mode = 'femeni', cartes = 8;
    const joc = h('div');
    area.append(seg([{ id: 'femeni', t: 'Masculí i femení' }, { id: 'plural', t: 'Singular i plural' }], mode, m => { mode = m; comença(); }),
      seg([6, 8, 12].map(n => ({ id: n, t: n + ' cartes' })), cartes, n => { cartes = n; comença(); }), joc);
    function comença() {
      const n = cartes / 2;
      const parelles = (mode === 'femeni' ? M.shuffle(M.ambFemeni()).slice(0, n).map(x => [['un ' + x.w, x.e], ['una ' + x.fem, x.fe]])
        : M.shuffle(M.ambPlural()).slice(0, n).map(x => [[M.art(x.g) + ' ' + x.w, x.e], [M.art(x.g, true) + ' ' + x.pl, x.e + x.e]]));
      const deck = M.shuffle(parelles.flatMap((pr, k) => pr.map(([t, e]) => ({ k, t, e }))));
      let oberta = null, bloc = false, trobades = 0, intents = 0;
      const grid = h('div', { class: 'memo', style: { '--n': cartes === 6 ? 3 : 4 } });
      deck.forEach(c => {
        const b = h('button', { class: 'mcard', type: 'button', 'aria-label': 'Carta tapada' },
          h('span', { class: 'mback', 'aria-hidden': 'true' }, '?'), h('span', { class: 'mface nm-mface' }, h('span', { 'aria-hidden': 'true' }, c.e), h('small', null, c.t)));
        b.addEventListener('click', () => gira(c, b));
        grid.append(b);
      });
      joc.replaceChildren(grid);
      async function gira(c, b) {
        if (bloc || b.classList.contains('open') || b.classList.contains('done')) return;
        b.classList.add('open'); b.setAttribute('aria-label', c.t);
        if (!oberta) { oberta = { c, b }; return; }
        intents++;
        if (oberta.c.k === c.k) {
          b.classList.add('done'); oberta.b.classList.add('done'); oberta = null; trobades++;
          if (trobades === n) {
            const errors = intents - n;
            M.logSession('memoria', n, Math.max(0, errors));
            setTimeout(() => M.finalNom(joc, { stars: errors <= n / 2 ? 3 : errors <= n ? 2 : 1, lines: [`Has trobat les ${n} parelles en ${intents} intents.`], again: comença }), 600);
          }
        } else {
          bloc = true; await M.sleep(1000);
          b.classList.remove('open'); oberta.b.classList.remove('open');
          b.setAttribute('aria-label', 'Carta tapada'); oberta.b.setAttribute('aria-label', 'Carta tapada');
          oberta = null; bloc = false;
        }
      }
    }
    comença();
  };

  /* ---------- Caça l'error: està ben dit? ---------- */
  M.jocsNom.error = function (area) {
    const rondes = 8;
    const items = M.shuffle(M.COMUNS).slice(0, rondes).map(x => {
      const pl = !!x.pl && Math.random() < 0.4;
      const malament = Math.random() < 0.5;
      const g = malament ? (x.g === 'f' ? 'm' : 'f') : x.g;
      return { x, pl, malament, dit: M.art(g, pl) + ' ' + (pl ? x.pl : x.w), bo: M.art(x.g, pl) + ' ' + (pl ? x.pl : x.w) };
    });
    let i = 0, errors = 0;
    const comença = () => M.jocsNom.error(area.replaceChildren() || area);
    function mostra() {
      const it = items[i];
      const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
      const pistaSlot = h('div');
      const bons = [h('button', { class: 'nm-opt', type: 'button', onclick: e => resposta(false, e.currentTarget) }, '✓ Està ben dit'),
        h('button', { class: 'nm-opt', type: 'button', onclick: e => resposta(true, e.currentTarget) }, '✗ Hi ha un error')];
      area.replaceChildren(h('div', { class: 'card center' }, h('p', { class: 'muted small' }, `Frase ${i + 1} de ${rondes}`),
        h('div', { class: 'nm-word' }, h('span', { class: 'nm-e', 'aria-hidden': 'true' }, it.pl ? it.x.e + it.x.e : it.x.e), h('b', null, it.dit)),
        h('div', { class: 'nm-opts' }, bons), fb, pistaSlot));
      function resposta(diuError, btn) {
        const ok = diuError === it.malament;
        M.anota('genere:' + it.x.w, ok);
        bons.forEach(b => { b.disabled = true; });
        btn.classList.add(ok ? 'good' : 'bad');
        if (!ok) { errors++; pistaSlot.replaceChildren(M.pistaNom('genere')); }
        fb.className = 'feedback ' + (ok ? 'good' : 'bad');
        fb.textContent = it.malament ? `Es diu «${it.bo}»: ${it.x.w} és ${M.genereNom(it.x.g)}.` : `Sí, «${it.bo}» està ben dit.`;
        if (ok) fb.textContent = M.pick(['Molt bé! ', 'Correcte! ']) + fb.textContent;
        const next = h('button', { class: 'btn btn-primary', type: 'button', onclick: () => { i++; if (i < rondes) mostra(); else { M.logSession('error', rondes - errors, errors); M.finalNom(area, { stars: estrellesPerErrors(errors, rondes), lines: [`Has encertat ${rondes - errors} de ${rondes}.`], again: comença }); } } }, 'Continua →');
        area.querySelector('.card').append(h('div', { class: 'row-btns' }, next)); next.focus();
      }
    }
    mostra();
  };
})(window.M);
