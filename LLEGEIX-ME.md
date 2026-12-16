# Aprenem amb jocs 3r

Portal de webs per entendre i repassar el que es fa a **3r de primària**. Cada web treballa **un sol concepte**.
És la continuació de *Taules en joc*, que ara és el primer tema de la pàgina de Matemàtiques.

Adreça: https://laia-ia.github.io/aprenem-amb-jocs-3r/

Ara hi ha: **Matemàtiques › Taules en joc**, **Matemàtiques › Quina hora és?** i **Llengua catalana › El nom**. Aviat: repartim, números fins al 9.999,
fraccions, mesures i diners, i la pàgina de Llengua catalana.

## Estructura

```
index.html                    portal del curs: qui juga, matèries, àlbum, zona de pares
matematiques/index.html       pàgina de la matèria: agrupa els temes
matematiques/taules/          Taules en joc (un tema = una carpeta)
  index.html                  la web del tema
  taules.js                   amics de cada taula, caixes de Leitner, taules estudiades
  visuals.js, taula.js        material visual, trucs i pantalla de cada taula
  eines.js, jocs.js           caixa d'eines i jocs
  app.js                      inici del tema (Avui et proposo, repàs, taules)
  pares.js                    mòdul del tema per a la zona de pares
catala/index.html             pàgina de Llengua catalana (segueix l'ordre del llibre de l'escola, ProDigi 3r)
catala/nom/                   El nom: comú o propi, gènere i nombre (unitats 3 i 5)
  paraules.js                 banc de paraules propi, frases i progrés del tema (conc.nom)
  nom.js, entendre.js         preguntes, inici, «Entén-ho» (4 parts) i pràctica
  jocs.js, nom.css            Classifica, Majúscules perdudes, Memòria i Caça l'error; estils propis
  pares.js                    mòdul del tema per a la zona de pares
comu/                         part comuna a totes les webs del curs
  js/nucli.js                 dades, perfils, estrelles per matèria, àlbum, finestres, teclat, navegació
  js/cataleg.js               llista de matèries i temes (aquí s'afegeix un tema nou)
  js/combina.js               combinar el progrés entre aparells i codi d'exportació
  js/nuvol.js, nuvol-config.js  compte de família al núvol (Firebase)
  js/portal.js                pantalles del portal
  js/materia.js               pantalla genèrica d'una matèria
  js/pares.js                 zona de pares (part comuna; carrega el mòdul de cada tema)
  js/versio.js                número de versió i data
  css/estils.css              estils
sw.js                         mode sense connexió per a tot el portal
```

## Les dades (no es perd res de Taules en joc)

- Al navegador es guarden amb el mateix nom que feia servir Taules en joc (`taules_en_joc_v1`). Com que les dues webs
  són al mateix domini (laia-ia.github.io), els infants, el PIN i tot el progrés hi són des del primer dia.
- Al núvol, els infants de 3r continuen a `families/{uid}/nens/{id}` (el mateix compte de família que a 1r, que desa
  a `families/{uid}/cursos/1r/nens/{id}`). Les regles de Firestore es mantenen al repositori `taules-en-joc` (és
  l'única font; no se n'han de publicar des d'aquí).
- Les dades de Taules en joc es van quedar a l'arrel del perfil (`facts`, `studied`, `tools`, `lastTables`).
  Els temes nous guarden les seves a `conc[id]`.
- `stars` = totes les estrelles (per a l'àlbum); `estrelles[matèria]` = les de cada matèria.
  Les estrelles d'abans del portal compten com a Matemàtiques.
- El codi d'exportació és compatible amb el de Taules en joc (en totes dues direccions).
- L'adreça antiga (laia-ia.github.io/taules-en-joc/) porta a `matematiques/taules/`.

## Quina hora és? (matematiques/hora/)

- `rellotge.js` és una peça independent (només necessita `M.h` i `M.svg`) que es pot copiar a altres cursos:
  l'hora en paraules amb el **sistema català de quarts** (mai «les tres i quart»), el rellotge d'agulles
  (estàtic o per moure, la curta avança sola), el digital i la recta del temps. Els 4 quarts tenen sempre
  els mateixos colors (`M.REL.QCOLORS`), pensats per al daltonisme (1r i 3r foscos, 2n i 4t clars), amb
  `M.REL.QTEXT` per a la lletra de sobre. Agulles: curta blava, llarga negra, amb vora blanca. Opció `packs`:
  agrupa cada quart amb el seu «menys cinc» i el seu «i cinc». Si canvies `rellotge.js`, copia'l també a 1r.
- Nivell 4 (de 5 en 5): `H.quartProper` i `H.rectaQuarts` (recta 0–60 amb els paquets i el camí més curt);
  preguntes «quin quart és més a prop?» i «ja l'ha passat?»; la pràctica gairebé no pregunta en punt ni quarts.
  Joc «Salta al quart» (salts de 5, tocar el paquet, i/menys cinc) i eina «La barra dels minuts» (+5/−5).
- `onChange(t, delta)` del rellotge per moure: el `delta` permet portar l'hora del dia (0–1439) i passar sol
  de matí a tarda en creuar les 12 (Digital i hores del dia, El meu dia).
- `hora.js`: 7 nivells, caixes de Leitner per hora (`conc.hora.fets`), preguntes i motor de pràctica.
  `nivells.js` (Entén-ho, Trucs, El rellotge, Practica), `eines.js`, `jocs.js`, `app.js` (inici) i `pares.js`.
- «El meu dia» es guarda a `conc.hora.dia` i els jocs «Ordena el dia» i «Problemes del dia» el fan servir.

## Afegir un tema nou (per exemple, «Repartim»)

1. Crea la carpeta `matematiques/repartim/` amb el seu `index.html` (copia el de les taules i canvia
   `data-concepte`, el títol i els scripts propis).
2. A `comu/js/cataleg.js`, treu `aviat: true` del tema i posa-hi `href`, `progres` i `pares`.
3. Crea `matematiques/repartim/pares.js` i registra'l amb `M.registraPares({ id, resum, detall })`.
   La zona de pares el mostrarà sol i el comptarà al progrés general de la matèria.
4. Guarda les dades del tema a `M.me().conc.repartim` i suma estrelles amb `M.addStars(n)` (van a la matèria de la pàgina).
5. Afegeix els fitxers nous a la llista de `sw.js` i puja la versió a `comu/js/versio.js`.

## Versions publicades

- Cada fusió a main porta una etiqueta git `vX.Y.Z` (la de `comu/js/versio.js`), creada per
  `.github/workflows/etiqueta-versio.yml`. Per tornar enrere: un PR de revert, mai force push.

## Criteris acordats

- Un concepte per web. A 3r no hi ha límit diari de temps (l'equilibri de Taules en joc va bé).
- Perfils, PIN i àlbum compartits per tot el curs. Estrelles separades per matèria; un adhesiu cada 10 estrelles.
- Les pistes mai donen el resultat: expliquen l'estratègia i ho mostren amb material.
- Sense àudio i sense temporitzadors.
- Segueix les pautes de Modern Web Guidance de Chrome (finestres `<dialog>`, etc.).
- Cada canvi publicat: puja la versió a `comu/js/versio.js`.
