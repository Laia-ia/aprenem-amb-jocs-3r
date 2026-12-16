/* Aprenem amb jocs 3r · matèries del curs i temes (webs) de cada matèria.
   Cada tema és una web pròpia (una carpeta) i només treballa una idea.
   Per afegir-ne un: una entrada aquí + la seva carpeta, amb el seu mòdul per a la zona de pares (camp "pares"). */
'use strict';
(function (M) {
  M.MATERIES = [
    { id: 'mat', nom: 'Matemàtiques', e: '🔢', color: '#5b5bd6', href: 'matematiques/index.html' },
    { id: 'cat', nom: 'Llengua catalana', e: '📖', color: '#e5484d', aviat: true },
    { id: 'med', nom: 'Coneixement del medi', e: '🌱', color: '#22a06b', aviat: true },
    { id: 'cas', nom: 'Lengua castellana', e: '📚', color: '#ff8a3d', aviat: true },
    { id: 'ang', nom: 'Anglès', e: '🌍', color: '#3d9be9', aviat: true }
  ];
  M.materia = id => M.MATERIES.find(m => m.id === id);

  M.CONCEPTES = [
    {
      id: 'taules', mat: 'mat', nom: 'Taules en joc', e: '✖️', color: '#5b5bd6',
      href: 'matematiques/taules/index.html',
      // mòdul de la zona de pares (al final) i els scripts del tema que necessita
      pares: ['matematiques/taules/taules.js', 'matematiques/taules/visuals.js', 'matematiques/taules/eines.js', 'matematiques/taules/pares.js'],
      desc: 'Entén i repassa les taules de multiplicar del 0 al 10.',
      // taules estudiades (de les 11)
      progres: p => ({ fets: Object.keys(p.studied || {}).filter(n => +n >= 0 && +n <= 10).length, total: 11 })
    },
    {
      id: 'hora', mat: 'mat', nom: 'Quina hora és?', e: '🕒', color: '#16a5a0',
      href: 'matematiques/hora/index.html',
      pares: ['matematiques/hora/rellotge.js', 'matematiques/hora/hora.js', 'matematiques/hora/eines.js', 'matematiques/hora/pares.js'],
      desc: 'El rellotge d’agulles i el digital, amb quarts, i quant falta.',
      // nivells estudiats (dels 7)
      progres: p => ({ fets: Object.keys(((p.conc || {}).hora || {}).estudiats || {}).length, total: 7 })
    },
    { id: 'repartim', mat: 'mat', nom: 'Repartim', e: '🍪', color: '#f08a24', aviat: true, desc: 'La divisió: repartir a parts iguals.' },
    { id: 'nombres', mat: 'mat', nom: 'Números fins al 9.999', e: '🔟', color: '#e2ab00', aviat: true, desc: 'Unitats, desenes, centenes i milers.' },
    { id: 'fraccions', mat: 'mat', nom: 'Fraccions', e: '🍕', color: '#ec5f9e', aviat: true, desc: 'Meitats, terços i quarts per veure-les.' },
    { id: 'mesures', mat: 'mat', nom: 'Mesures i diners', e: '📏', color: '#2eae63', aviat: true, desc: 'Metres, quilos, litres, euros i cèntims.' }
  ];
  M.concepte = id => M.CONCEPTES.find(c => c.id === id);
  M.conceptesDe = mat => M.CONCEPTES.filter(c => c.mat === mat);
})(window.M);
