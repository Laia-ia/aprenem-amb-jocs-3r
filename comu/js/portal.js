/* Aprenem amb jocs 3r · portal del curs: qui juga, matèries i àlbum */
'use strict';
(function (M) {
  const { h } = M;

  /* Editor de perfil (nom + avatar) */
  M.editProfile = async function (p, isNew) {
    let av = p.avatar;
    const name = h('input', { class: 'input', maxlength: 20, value: p.name || '', placeholder: 'Nom', id: 'nomPerfil', autocomplete: 'off' });
    const grid = h('div', { class: 'av-grid', role: 'group', 'aria-labelledby': 'triaAnimal' });
    const paint = () => { grid.replaceChildren(); M.AVATARS.forEach(a => grid.append(h('button', { class: 'av' + (a === av ? ' on' : ''), type: 'button', 'aria-label': 'Avatar ' + a, 'aria-pressed': a === av ? 'true' : 'false', onclick: () => { av = a; paint(); } }, a))); };
    paint();
    const ok = await M.modal(h('div', null, h('h2', null, isNew ? 'Nou jugador' : 'Edita el perfil'), h('label', { class: 'lbl', for: 'nomPerfil' }, 'Com et dius?'), name, h('p', { class: 'lbl', id: 'triaAnimal' }, 'Tria el teu animal'), grid),
      { buttons: [{ label: 'Cancel·la', value: false }, { label: isNew ? 'Crea' : 'Desa', value: true, primary: true }] });
    if (!ok) return false;
    const nm = name.value.trim();
    if (!nm) { M.toast('Cal escriure un nom'); return false; }
    p.name = nm.slice(0, 20); p.avatar = av; p.nameAt = Date.now();
    return true;
  };

  /* ---------- Qui juga? ---------- */
  M.routes.perfils = function (main) {
    const ps = M.state.profiles;
    if (!ps.length) {
      main.append(h('div', { class: 'welcome' },
        h('div', { class: 'welcome-art', 'aria-hidden': 'true' }, ['🔢', '✖️', '🕒', '📖', '⭐', '🌱'].map((e, i) => h('span', { style: { animationDelay: i * 0.15 + 's' } }, e))),
        h('h1', null, 'Aprenem amb jocs 3r'),
        h('p', null, 'Jocs per entendre i repassar el que fem a 3r: les taules de multiplicar, el nom en català i, aviat, el rellotge i molt més.'),
        h('button', { class: 'btn btn-primary btn-lg', type: 'button', onclick: create }, 'Comencem! →'),
        h('p', { class: 'muted small' }, 'Tot es guarda en aquest aparell. No cal internet ni cap compte.'),
        M.nuvol && M.nuvol.available ? h('p', { class: 'muted small' }, 'Ja teniu un compte de família? Entreu-hi a la ', h('a', { href: '#/pares' }, 'zona de pares'), ' i apareixeran els vostres infants.') : null));
    } else {
      main.append(h('h1', { class: 'center who-title' }, 'Qui juga avui?'),
        h('div', { class: 'players' }, ps.map(p => h('button', { class: 'player', type: 'button', onclick: () => { M.state.active = p.id; M.save(); M.go('inici'); } },
          h('span', { class: 'pl-av' }, p.avatar), h('b', null, p.name), h('small', null, '★ ' + p.stars))),
          h('button', { class: 'player add', type: 'button', onclick: create }, h('span', { class: 'pl-av' }, '＋'), h('b', null, 'Nou jugador'))));
    }
    main.append(h('a', { class: 'parents-link', href: '#/pares' }, '👪 Zona de pares'));
    async function create() {
      const p = M.newProfile('', M.pick(M.AVATARS));
      if (await M.editProfile(p, true)) { M.state.profiles.push(p); M.state.active = p.id; M.save(); M.go('inici'); }
    }
  };

  /* ---------- Inici del curs: les matèries ---------- */
  M.routes.inici = function (main) {
    const p = M.me();
    const toNext = M.ESTRELLES_PER_ADHESIU - (p.stars % M.ESTRELLES_PER_ADHESIU);
    main.append(h('div', { class: 'hello' },
      h('div', null, h('h1', null, `Hola, ${p.name}!`), h('p', { class: 'muted' }, 'Què vols aprendre avui?')),
      h('a', { class: 'sticker-progress', href: '#/album', 'aria-label': 'Àlbum' }, h('span', null, '🎁'), h('small', null, `${toNext} ★ per al proper adhesiu`))));
    main.append(h('div', { class: 'subjects' }, M.MATERIES.map(m => {
      const inner = [h('span', { class: 'sub-e', 'aria-hidden': 'true' }, m.e), h('b', null, m.nom),
        m.aviat ? h('small', { class: 'soon' }, 'Aviat') : h('small', { class: 'sub-stars' }, '★ ' + M.estrellesDe(m.id, p))];
      return m.aviat
        ? h('div', { class: 'subject off', style: { '--c': m.color }, 'aria-disabled': 'true' }, inner)
        : h('a', { class: 'subject', style: { '--c': m.color }, href: M.BASE + m.href }, inner);
    })));
  };

  /* ---------- Àlbum d'adhesius ---------- */
  M.routes.album = function (main) {
    const p = M.me();
    const toNext = M.ESTRELLES_PER_ADHESIU - (p.stars % M.ESTRELLES_PER_ADHESIU);
    main.append(M.pageHead("L'àlbum", { back: 'inici', emoji: '⭐', sub: `Tens ${p.stars} estrelles. Cada ${M.ESTRELLES_PER_ADHESIU} estrelles guanyes un adhesiu.` }));
    main.append(h('div', { class: 'card' },
      h('div', { class: 'progress big' }, h('i', { style: { width: (100 * (M.ESTRELLES_PER_ADHESIU - toNext) / M.ESTRELLES_PER_ADHESIU) + '%' } })),
      h('p', { class: 'center small muted' }, p.stickers.length >= M.ADHESIUS.length ? 'Has completat l’àlbum! 🏆' : `Et falten ${toNext} ★ per al proper adhesiu.`)));
    main.append(h('div', { class: 'album' }, M.ADHESIUS.map((s, i) => {
      const have = p.stickers.includes(s);
      return h('div', { class: 'stk' + (have ? ' have' : '') + (p.newSticker === s ? ' fresh' : '') }, have ? s : h('span', null, String(i + 1)));
    })));
    main.append(h('div', { class: 'chips static center-chips' }, M.MATERIES.filter(m => !m.aviat).map(m => h('span', { class: 'chip on', style: { '--c': m.color } }, m.e + ' ' + m.nom + ': ★ ' + M.estrellesDe(m.id, p)))));
    main.append(h('p', { class: 'center muted small' }, 'Les estrelles es guanyen practicant, jugant i fent el repàs, a totes les matèries.'));
    if (p.newSticker) { p.newSticker = null; M.saveSoon(); }
  };

})(window.M);
