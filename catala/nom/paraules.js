/* El nom · banc de paraules propi (no copiat del llibre) i progrés del tema.
   Unitats 3 i 5 del llibre de català de 3r: nom comú i propi, gènere i nombre. */
'use strict';
(function (M) {
  /* Noms comuns: paraula|emoji|gènere (m/f)|plural|femení|emoji del femení (els dos últims, només els masculins que en tenen).
     Plural buit = no el preguntem (plurals difícils que es treballen a la unitat 11). */
  const COMUNS = `
gat|🐱|m|gats|gata|🐱
gos|🐶|m||gossa|🐶
nen|🧒|m|nens|nena|👧
noi|👦|m|nois|noia|👧
avi|👴|m|avis|àvia|👵
pare|👨|m|pares|mare|👩
germà|👦|m|germans|germana|👧
mestre|🧑‍🏫|m|mestres|mestra|👩‍🏫
cuiner|🧑‍🍳|m|cuiners|cuinera|👩‍🍳
conill|🐰|m|conills|conilla|🐰
lleó|🦁|m|lleons|lleona|🦁
rei|🤴|m|reis|reina|👸
home|👨|m|homes|dona|👩
tigre|🐯|m|tigres|tigressa|🐯
actor|🎭|m|actors|actriu|🎭
cavall|🐴|m|cavalls|euga|🐴
ànec|🦆|m|ànecs|ànega|🦆
bomber|🚒|m|bombers|bombera|🚒
metge|🩺|m|metges|metgessa|🩺
llibre|📕|m|llibres
cotxe|🚗|m|cotxes
arbre|🌳|m|arbres
plàtan|🍌|m|plàtans
ou|🥚|m|ous
ocell|🐦|m|ocells
ull|👁️|m|ulls
peu|🦶|m|peus
dit|☝️|m|dits
pa|🍞|m|
formatge|🧀|m|formatges
gelat|🍦|m|gelats
mòbil|📱|m|mòbils
rellotge|⏰|m|rellotges
vaixell|🚢|m|vaixells
tren|🚂|m|trens
avió|✈️|m|avions
camió|🚚|m|camions
barret|🎩|m|barrets
mitjó|🧦|m|mitjons
núvol|☁️|m|núvols
raïm|🍇|m|raïms
tomàquet|🍅|m|tomàquets
castell|🏰|m|castells
llit|🛏️|m|llits
coet|🚀|m|coets
dinosaure|🦕|m|dinosaures
cargol|🐌|m|cargols
cor|❤️|m|cors
regal|🎁|m|regals
riu|🌊|m|rius
poble|🏘️|m|pobles
conte|📖|m|contes
casa|🏠|f|cases
poma|🍎|f|pomes
pilota|⚽|f|pilotes
flor|🌸|f|flors
lluna|🌙|f|llunes
estrella|⭐|f|estrelles
finestra|🪟|f|finestres
porta|🚪|f|portes
maduixa|🍓|f|maduixes
pera|🍐|f|peres
galeta|🍪|f|galetes
bicicleta|🚲|f|bicicletes
motxilla|🎒|f|motxilles
sabata|👟|f|sabates
camisa|👕|f|camises
clau|🔑|f|claus
dent|🦷|f|dents
mà|✋|f|mans
abella|🐝|f|abelles
papallona|🦋|f|papallones
granota|🐸|f|granotes
aranya|🕷️|f|aranyes
balena|🐋|f|balenes
girafa|🦒|f|girafes
serp|🐍|f|serps
ovella|🐑|f|ovelles
gallina|🐔|f|gallines
guitarra|🎸|f|guitarres
muntanya|⛰️|f|muntanyes
illa|🏝️|f|illes
escola|🏫|f|escoles
orella|👂|f|orelles
pizza|🍕|f|pizzes
corona|👑|f|corones
cadira|🪑|f|cadires
ampolla|🍾|f|ampolles
ciutat|🏙️|f|ciutats
tisora|✂️|f|tisores`;

  M.COMUNS = COMUNS.trim().split('\n').map(l => {
    const [w, e, g, pl, fem, fe] = l.split('|');
    return { w, e, g, pl: pl || null, fem: fem || null, fe: fe || e };
  });
  // els femenins de les parelles també són paraules del banc (per al gènere)
  M.COMUNS.filter(x => x.fem).forEach(x => {
    if (!M.COMUNS.some(y => y.w === x.fem)) M.COMUNS.push({ w: x.fem, e: x.fe, g: 'f', pl: null, masc: x.w });
  });

  /* Noms propis (persones, animals amb nom i llocs) */
  M.PROPIS = [
    ['Pau', '🧒'], ['Júlia', '👧'], ['Marc', '👦'], ['Aina', '👧'], ['Nil', '🧒'], ['Jana', '👧'], ['Biel', '👦'], ['Martina', '👧'],
    ['Floc', '🐶'], ['Mixa', '🐱'], ['Pelut', '🐶'],
    ['Girona', '🏙️'], ['Barcelona', '🏙️'], ['Lleida', '🏙️'], ['Tarragona', '🏙️'], ['Montserrat', '⛰️'], ['Ebre', '🌊'],
    ['Pirineus', '🏔️'], ['Mallorca', '🏝️'], ['Catalunya', '🗺️'], ['Europa', '🌍']
  ].map(([w, e]) => ({ w, e }));

  /* Frases per trobar els noms: *paraula* = és un nom. */
  M.FRASES = [
    'El *gat* dorm sobre el *llit*.',
    'La *Júlia* menja una *poma*.',
    'Els *ocells* canten a l’*arbre*.',
    'El *pare* cuina un *pastís* molt bo.',
    'En *Pau* juga a *pilota* al *pati*.',
    'Una *abella* vola entre les *flors*.',
    'La *mestra* llegeix un *conte* llarg.',
    'Demà anirem a *Girona* amb *tren*.',
    'La *lluna* brilla al *cel*.',
    'En *Nil* té dues *germanes*.',
    'La *granota* salta al *riu*.',
    'Porto la *motxilla* a l’*escola*.',
    'La *Mixa* és una *gata* molt dormilega.',
    'Aquell *noi* pinta una *flor* groga.',
    'Al *Pirineu* hi ha *muntanyes* altes.'
  ];
  /* Parteix una frase en paraules: { t: text que es veu, nom: és un nom?, punt: signe enganxat } */
  M.tokens = frase => frase.split(' ').map(tok => {
    const m = tok.match(/^(.*?)([.,!?]*)$/);
    const raw = m[1];
    return { t: raw.replace(/\*/g, ''), nom: raw.includes('*'), punt: m[2] };
  });

  /* Textos amb noms propis escrits en minúscula: ^paraula = cal majúscula. */
  M.TEXTOS_MAJ = [
    'Diumenge la ^júlia i en ^marc van pujar a ^montserrat amb el gos ^floc.',
    'El meu cosí viu a ^lleida i cada estiu va a ^mallorca.',
    'Al gener, la ^jana va veure el riu ^ebre des del pont.',
    'La gata ^mixa dorm al sofà de l’àvia ^aina.',
    'Els ^pirineus són unes muntanyes molt altes de ^catalunya.',
    'Dilluns en ^biel i la ^martina aniran a ^barcelona amb tren.',
    'El gos ^pelut corre per la platja de ^tarragona.'
  ];

  /* ---------- Formes i articles ---------- */
  M.art = (g, pl) => pl ? (g === 'f' ? 'unes' : 'uns') : (g === 'f' ? 'una' : 'un');
  M.genereNom = g => g === 'f' ? 'femení' : 'masculí';
  M.ambPlural = () => M.COMUNS.filter(x => x.pl);
  M.ambFemeni = () => M.COMUNS.filter(x => x.fem);
  // possibles errors per a les preguntes de triar (mai iguals a la resposta)
  const estrany = /[àèéíòóú][aen]s?$|ii|aes$|ee|ns$|[^aeiou]na$/;
  // paraules que existeixen amb un altre significat: no les fem servir com a error
  const REALS = ['mestressa', 'mas', 'pas', 'pes', 'cores', 'portes'];
  const MANUALS = { mà: ['màs', 'manes'], mestre: ['mestros', 'mestrés'] };
  M.distractorsPlural = x => {
    if (MANUALS[x.w]) return MANUALS[x.w];
    const w = x.w, arrel = w.replace(/[aeiouàèéíòóú]$/, '');
    // en els que tenen femení, "-es" seria el plural del femení (nenes): no el posem
    const cands = [w + 's', x.fem ? null : w + 'es', arrel + 'as', arrel + 'es', arrel + 'os'].filter(Boolean);
    return [...new Set(cands)].filter(d => d !== x.pl && !estrany.test(d) && !REALS.includes(d) && !(x.fem && d === x.fem.replace(/a$/, 'e') + 's'));
  };
  M.distractorsFemeni = x => {
    const w = x.w, arrel = w.replace(/[aeiouàèéíòóú]$/, '');
    return [...new Set([w + 'a', arrel + 'a', arrel + 'essa', w + 'essa', arrel + 'ina'])].filter(d => d !== x.fem && !estrany.test(d) && !REALS.includes(d));
  };

  /* ---------- Progrés del tema (a p.conc.nom) ----------
     f[clau] = { b: caixa 0-5, ok, ko }   clau = "habilitat:paraula"
     parts[part] = 1 quan ha entès la part · j[joc] = vegades que hi ha jugat */
  M.PARTS = [
    { id: 'nom', e: '🔎', t: 'Què és un nom', d: 'Persones, animals, coses i llocs.', c: '#e5484d' },
    { id: 'tipus', e: '🏷️', t: 'Comú o propi', d: 'El propi porta majúscula.', c: '#7b68ee' },
    { id: 'genere', e: '👫', t: 'Masculí o femení', d: 'La prova de dir-hi un o una.', c: '#16a5a0' },
    { id: 'nombre', e: '🐱🐱', t: 'Singular o plural', d: 'Un de sol o més d’un.', c: '#f08a24' }
  ];
  M.HABILITATS = {
    frase: 'Trobar els noms',
    tipus: 'Comú o propi',
    genere: 'Masculí o femení',
    nombre: 'Singular o plural',
    femeni: 'Formar el femení',
    plural: 'Formar el plural'
  };
  M.dadesNom = (p = M.me()) => {
    if (!p) return { f: {}, parts: {}, j: {} };
    p.conc = p.conc || {};
    const d = p.conc.nom = p.conc.nom || {};
    d.f = d.f || {}; d.parts = d.parts || {}; d.j = d.j || {};
    return d;
  };
  M.caixa = (clau, p) => (M.dadesNom(p).f[clau] || { b: 0 }).b;
  M.anota = function (clau, ok) {
    const d = M.dadesNom();
    const f = d.f[clau] = d.f[clau] || { b: 0, ok: 0, ko: 0 };
    if (ok) { f.ok++; f.b = Math.min(5, f.b + 1); } else { f.ko++; f.b = Math.max(0, f.b - 2); }
    M.saveSoon();
  };
  M.marcaPart = function (id) {
    const d = M.dadesNom();
    if (!d.parts[id]) { d.parts[id] = 1; M.save(); return true; }
    return false;
  };
  M.partsFetes = (p = M.me()) => M.PARTS.filter(x => M.dadesNom(p).parts[x.id]).map(x => x.id);
  M.dominades = (p = M.me()) => Object.values(M.dadesNom(p).f).filter(f => f.b >= 3).length;
  M.OBJECTIU_DOMINADES = 40; // per al progrés general (zona de pares)
})(window.M);
