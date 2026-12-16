/* Aprenem amb jocs 3r · combinar el progrés del mateix infant entre aparells
   (compte de família i codi d'exportació). Es carrega a totes les pàgines. */
'use strict';
(function (M) {
  /* ---------- Codi d'exportació (comprimit si el navegador ho permet) ---------- */
  const toB64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const fromB64 = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const b = atob(s); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  M.encodeProfiles = async function (profiles) {
    const json = JSON.stringify({ app: 'taules-en-joc', v: 1, at: Date.now(), profiles });
    const bytes = new TextEncoder().encode(json);
    if ('CompressionStream' in window) {
      try {
        const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
        return 'TJ2-' + toB64(new Uint8Array(await new Response(stream).arrayBuffer()));
      } catch (e) { /* tornem al format simple */ }
    }
    return 'TJ1-' + toB64(bytes);
  };
  M.decodeProfiles = async function (code) {
    code = String(code).replace(/\s+/g, '');
    let bytes;
    if (code.startsWith('TJ2-')) {
      if (!('DecompressionStream' in window)) throw new Error('Aquest navegador no pot llegir el codi comprimit.');
      const stream = new Blob([fromB64(code.slice(4))]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    } else if (code.startsWith('TJ1-')) bytes = fromB64(code.slice(4));
    else if (code.startsWith('{')) bytes = new TextEncoder().encode(code);
    else throw new Error('Aquest codi no és d’Aprenem amb jocs 3r ni de Taules en joc.');
    const data = JSON.parse(new TextDecoder().decode(bytes));
    if (!data || data.app !== 'taules-en-joc' || !Array.isArray(data.profiles)) throw new Error('El codi no té dades vàlides.');
    return data.profiles;
  };
  /* Combina dos progressos del mateix infant (p. ex. mòbil i tauleta): es queda amb el més recent de cada operació.
     Si en un dels dos s'ha esborrat el progrés (resetAt), només compta el que s'ha fet després d'esborrar-lo. */
  const PROGRES = ['facts', 'stars', 'estrelles', 'stickers', 'days', 'sessions', 'tools', 'studied', 'conc'];
  // per als temes nous (conc): de cada número es queda el més gran i les llistes s'ajunten
  function deepMax(cur, inc) {
    for (const [k, v] of Object.entries(inc || {})) {
      const c = cur[k];
      if (typeof v === 'number' && typeof c === 'number') cur[k] = Math.max(c, v);
      else if (Array.isArray(v) && Array.isArray(c)) cur[k] = [...new Set([...c, ...v])];
      else if (v && typeof v === 'object' && !Array.isArray(v) && c && typeof c === 'object' && !Array.isArray(c)) deepMax(c, v);
      else if (c == null) cur[k] = structuredClone(v);
    }
  }
  function sinceReset(p, t) {
    const facts = {}, studied = {}, tools = {};
    for (const [k, f] of Object.entries(p.facts || {})) if ((f.last || 0) > t) facts[k] = f;
    for (const [k, d] of Object.entries(p.studied || {})) if (d > t) studied[k] = d;
    for (const [k, d] of Object.entries(p.tools || {})) if (d > t) tools[k] = d;
    return { facts, studied, tools, stars: 0, estrelles: {}, stickers: [], days: {}, conc: {}, sessions: (p.sessions || []).filter(x => x.d > t) };
  }
  function mergeProgress(cur, inc) {
    for (const [k, f] of Object.entries(inc.facts || {})) {
      const c = cur.facts[k];
      if (!c) cur.facts[k] = f;
      else {
        const newer = (f.last || 0) > (c.last || 0) ? f : c;
        cur.facts[k] = Object.assign({}, newer, { ok: Math.max(c.ok, f.ok), ko: Math.max(c.ko, f.ko) });
      }
    }
    cur.stars = Math.max(cur.stars || 0, inc.stars || 0);
    cur.estrelles = cur.estrelles || {}; cur.conc = cur.conc || {};
    for (const [m, n] of Object.entries(inc.estrelles || {})) cur.estrelles[m] = Math.max(cur.estrelles[m] || 0, n);
    deepMax(cur.conc, inc.conc);
    cur.stickers = [...new Set([...(cur.stickers || []), ...(inc.stickers || [])])];
    for (const [d, s] of Object.entries(inc.days || {})) cur.days[d] = Math.max(cur.days[d] || 0, s);
    const seen = new Set(cur.sessions.map(s => s.d + s.mode));
    (inc.sessions || []).forEach(s => { if (!seen.has(s.d + s.mode)) cur.sessions.push(s); });
    cur.sessions.sort((a, b) => a.d - b.d);
    if (cur.sessions.length > 150) cur.sessions.splice(0, cur.sessions.length - 150);
    Object.assign(cur.tools, inc.tools || {});
    cur.studied = Object.assign({}, inc.studied || {}, cur.studied || {});
  }
  M.mergeProfile = function (cur, inc) {
    const cr = cur.resetAt || 0, ir = inc.resetAt || 0;
    if (ir > cr) {
      // l'altre aparell va esborrar el progrés més tard: ens quedem el seu i hi afegim només el que s'ha fet aquí després
      const mine = sinceReset(cur, ir);
      PROGRES.forEach(k => { cur[k] = structuredClone(inc[k]); });
      cur.resetAt = ir;
      mergeProgress(cur, mine);
    } else if (ir < cr) mergeProgress(cur, sinceReset(inc, cr));
    else mergeProgress(cur, inc);
    if ((inc.nameAt || 0) > (cur.nameAt || 0)) { cur.name = inc.name; cur.avatar = inc.avatar; cur.nameAt = inc.nameAt; }
  };
  const mergeProfile = M.mergeProfile;
  M.sanitizeProfile = sanitize;
  function sanitize(p) {
    const base = M.newProfile(p.name, p.avatar);
    return M.fixProfile(Object.assign(base, {
      id: typeof p.id === 'string' ? p.id : base.id, created: p.created || Date.now(),
      facts: p.facts && typeof p.facts === 'object' ? p.facts : {}, stars: +p.stars || 0,
      stickers: Array.isArray(p.stickers) ? p.stickers : [], days: p.days || {}, sessions: Array.isArray(p.sessions) ? p.sessions : [],
      studied: p.studied && typeof p.studied === 'object' ? p.studied : {}, tools: p.tools || {}, lastTables: Array.isArray(p.lastTables) ? p.lastTables : [],
      estrelles: p.estrelles && typeof p.estrelles === 'object' ? p.estrelles : null, conc: p.conc && typeof p.conc === 'object' ? p.conc : null,
      resetAt: +p.resetAt || 0, nameAt: +p.nameAt || 0
    }));
  }
  M.importProfiles = function (list) {
    const msgs = [];
    list.forEach(raw => {
      const p = sanitize(raw);
      if (M.state.deleted && M.state.deleted[p.id]) p.id = M.newProfile('x').id; // s'havia eliminat: torna com a perfil nou
      const cur = M.state.profiles.find(x => x.id === p.id);
      if (cur) { mergeProfile(cur, p); msgs.push(`${cur.name}: progrés combinat`); }
      else { M.state.profiles.push(p); msgs.push(`${p.name}: afegit`); }
    });
    if (!M.state.active && M.state.profiles.length) M.state.active = M.state.profiles[0].id;
    M.save();
    return msgs;
  };

})(window.M);
