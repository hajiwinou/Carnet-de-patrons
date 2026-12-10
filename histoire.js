/* Patch 150 : « Le Fil manquant », histoire à choix payée en pelotes gagnées (aucun achat). */
(function () {
  var KEY = 'knitos.story', B;
  /* scène : t = texte, c = choix [libellé, scène suivante, prix, indice]. Prix absent = gratuit. */
  var N = {
    a: { ch: 'Chapitre 1 · La nuit du rang disparu', t: "À l'aube, {moi} te secoue. « La Grande Couverture qui protège WIP Island a perdu un rang cette nuit. Un rang entier. Et il n'y a ni nœud, ni coupure… »", c: [['Courir voir la Couverture', 'b'], ['Demander qui veillait cette nuit', 'c', 2]] },
    b: { t: "Le bord ondule tout seul. Dans l'herbe, des traces minuscules partent vers la mer… puis s'arrêtent net.", c: [['Rentrer au village', 'd'], ['Fouiller là où les traces s’arrêtent', 'd', 4, 'Un bouton de nacre gravé « Ne me réveillez pas »']] },
    c: { t: "{F} baisse les yeux. « C'était moi. J'ai compté les rangs jusqu'à minuit. Ensuite… je ne me souviens de rien. »", c: [['La croire et partir', 'd'], ['Lire son carnet de comptes', 'd', 4, 'Le carnet : il manque aussi un rang chaque 10 décembre, depuis des années']] },
    d: { ch: 'Chapitre 2 · Trois suspects', cost: 5, t: "Au marché, les rumeurs filent. {L} a vendu un fil argenté que personne n'avait jamais vu. {S} refuse de sortir de chez lui. Et le phare, éteint depuis toujours, a brillé cette nuit.", c: [['Interroger {L}', 'e', 2], ['Frapper chez {S}', 'f', 2], ['Monter au phare', 'g', 3]] },
    e: { t: "{L} rougit. « Ce fil, je l'ai trouvé enroulé devant ma porte. Avec un mot : merci de ne rien demander. »", c: [['Respecter le secret', 'h'], ['Comparer l’écriture du mot', 'h', 5, 'L’écriture du mot ressemble à celle de {moi}']] },
    f: { t: "{S} entrouvre. « Certaines questions détricotent plus que des couvertures. » Derrière lui, une tasse encore chaude… et une deuxième.", c: [['Partir poliment', 'h'], ['« Qui est votre invité ? »', 'h', 5, '{S} protège quelqu’un qui marche en dormant']] },
    g: { t: "En haut : un métier à tisser, face à la mer. Quelqu'un y travaille en secret à une toute petite couverture.", c: [['Redescendre sans toucher', 'h'], ['Examiner l’ouvrage', 'h', 5, 'La petite couverture porte TON prénom, inachevée']] },
    h: { ch: 'Chapitre 3 · Celui qui défait', cost: 8, t: "Minuit. Caché près de la Couverture, tu vois une silhouette avancer, les yeux fermés, et tirer doucement sur le fil. C'est {moi}.", c: [['Crier pour arrêter {moi}', 'x'], ['Suivre sans bruit', 'i', 6], ['Prendre sa patte et l’accompagner', 'i', 10, '{moi} murmure en dormant : « Avant l’hiver… il faut finir le cadeau. »']] },
    x: { t: "{moi} se réveille en sursaut. Le fil file dans la nuit et se perd. « Qu'est-ce que je fais là ? J'ai peur… »", c: [['Rassurer {moi} et chercher le fil ensemble', 'i', 3]] },
    i: { ch: 'Final · Le dernier rang', cost: 8, t: "Le fil mène au phare. {moi} s'assoit au métier, toujours endormi. Que fais-tu ?", c: [['Réveiller {moi} et tout lui dire', 'z1'], ['Tricoter le dernier rang à ses côtés', 'z2', 12], ['Révéler la vérité des indices (3 indices requis)', 'z3', 0, null, 3]] },
    z1: { end: 'Fin douce-amère', t: "{moi} pleure un peu : la surprise est gâchée, et la Couverture gardera un trou. Vous le raccommoderez ensemble… un jour. Mais pourquoi tous les 10 décembre ?" },
    z2: { end: 'Fin chaleureuse', t: "Au matin, {moi} découvre le cadeau terminé et ne comprend pas qui l'a aidé. Tu souris. Au loin, le phare clignote deux fois. Il y avait donc quelqu'un d'autre ?" },
    z3: { end: 'Fin secrète ✨', t: "Tu rassembles tout. Chaque hiver, {moi} emprunte un rang à la Couverture pour offrir un cadeau à la personne qui prend soin de lui, puis oublie. Cette année, c'est toi. {F}, {L} et {S} le savaient. Ensemble, vous rendez le rang… et sur la mer apparaît une seconde île, tricotée d'argent. À suivre." },
    sa: { ch: 'Saison 2 · Chapitre 1 · L’île d’argent', cost: 5, t: "Le phare clignote encore. Sur la mer, l'île d'argent s'est rapprochée. {moi} frissonne : « Je ne l'ai jamais vue… alors pourquoi je connais son nom ? Elle s'appelle l'Envers. »", c: [['Prendre la barque', 'sb'], ['Interroger d’abord {S}', 'sc', 3]] },
    sb: { t: "Sur la plage de l'Envers, tout est tricoté à l'envers. Une cabane, une lampe allumée, personne.", c: [['Avancer dans les terres', 'sd'], ['Entrer dans la cabane', 'sd', 5, 'Un portrait de {moi}, plus jeune, à côté d’une inconnue au crochet d’argent']] },
    sc: { t: "{S} soupire. « Mon invité venait de là-bas. Il a laissé ceci avant de disparaître. »", c: [['Partir pour l’île', 'sd'], ['Accepter l’objet', 'sd', 5, 'Une lettre : « La Fileuse attend son rang depuis sept hivers »']] },
    sd: { ch: 'Chapitre 2 · Le village sans souvenirs', cost: 8, t: "Les habitants sourient mais ne se rappellent rien, pas même leur prénom. Chacun porte au poignet un fil coupé.", c: [['Aider une enfant à retrouver sa maison', 'se', 4, 'L’enfant fredonne la chanson que {moi} chante en dormant'], ['Suivre les fils coupés', 'se', 2], ['Filer droit vers la tour', 'se']] },
    se: { ch: 'Chapitre 3 · La Fileuse', cost: 8, t: "En haut de la tour, une silhouette file les souvenirs en pelotes. « {moi} m'a quittée en emportant un rang. Je reprends ce qu'on me doit. »", c: [['Défendre {moi}', 'sf', 3], ['Lui demander qui elle était avant', 'sf', 8, 'La Fileuse a tricoté {moi} maille après maille, puis a eu peur de la solitude'], ['Se taire et observer', 'sf']] },
    sf: { ch: 'Final · Les deux îles', cost: 10, t: "La Fileuse tend ses ciseaux vers le fil de {moi}. « Un souvenir contre tous les autres. Choisis. »", c: [['Offrir ton souvenir de votre rencontre', 'y1'], ['Offrir tes pelotes pour tisser un nouveau fil', 'y2', 15], ['Lui rappeler son histoire (3 indices requis)', 'y3', 0, null, 3]] },
    y1: { end: 'Fin mélancolique', t: "Les villageois retrouvent leur nom. Toi, tu regardes {moi} sans savoir d'où vient cette tendresse. {moi} sourit : « Pas grave. On recommence ? »" },
    y2: { end: 'Fin courageuse', t: "Ton fil neuf relie les deux îles. Les souvenirs reviennent. La Fileuse repose ses ciseaux, mais remonte seule dans sa tour." },
    y3: { end: 'Fin secrète ✨', t: "Tu racontes le portrait, la chanson, les sept hivers. La Fileuse pleure : elle voulait seulement qu'on revienne. {moi} lui tend la patte. Les deux îles sont cousues ensemble… et sous la dernière couture, quelque chose bat. À suivre." }
  };
  /* énigmes : [question, réponses acceptées, aide] */
  var Q = {
    d: ["Avant d'aller plus loin : qu'est-ce que la Grande Couverture a perdu la première nuit ?", ['rang'], 'On les compte en tricotant.'],
    h: ["Au marché, de quelle couleur était le fil que personne n'avait jamais vu ?", ['argent', 'argente'], 'Comme un bijou, mais pas de l’or.'],
    i: ["Quand tu as surpris {moi} près de la Couverture, comment étaient ses yeux ?", ['ferme', 'fermes', 'clos'], '{moi} ne voyait rien.'],
    sa: ["Souviens-toi de la saison 1 : qui tirait sur le fil de la Couverture à minuit ?", ['{moi}'], 'Quelqu’un de très proche de toi.'],
    sd: ["Quel nom {moi} a-t-il donné à l'île d'argent ?", ['envers'], 'Le contraire de « l’endroit ».'],
    se: ["Au village sans souvenirs, qu'est-ce que chaque habitant portait au poignet (coupé) ?", ['fil'], 'On tricote avec.'],
    sf: ["En quoi la Fileuse transforme-t-elle les souvenirs ?", ['pelote', 'pelotes'], 'Tu en dépenses ici.']
  };
  N.i.c.push(['Ouvrir le tiroir secret du métier (6 énigmes résolues)', 'z4', 0, null, 0, null, 6]);
  N.z4 = { end: 'Fin de la tisseuse d’énigmes 🗝️', t: "Dans le tiroir : une clé d'argent et un mot. « À qui sait chercher, l'Envers ouvrira sa porte. » {moi} se réveille, et la clé est tiède dans ta main." };
  N.sa.v = { z1: "Depuis que tu lui as tout dit, {moi} ne dort plus et guette la mer.", z2: "Tu as emporté le cadeau terminé. Il brille quand l'île approche.", z3: "La Couverture est entière, et l'île d'argent vous salue comme des amis.", z4: "La clé d'argent vibre dans ta poche." };
  N.sf.c.push(
    ['Laisser {moi} dire toute la vérité', 'y4', 4, null, 0, 'z1'],
    ['Poser le cadeau sur les épaules de la Fileuse', 'y5', 4, null, 0, 'z2'],
    ['Rendre le rang de la Grande Couverture', 'y6', 4, null, 0, 'z3'],
    ['Tourner la clé d’argent', 'y7', 4, null, 0, 'z4'],
    ['Défaire le sortilège des énigmes (4 énigmes résolues)', 'y8', 0, null, 0, null, 4]);
  N.y4 = { end: 'Fin de la franchise', t: "{moi} ne cache plus rien. « Je suis parti pour vivre, pas pour t'abandonner. » La Fileuse écoute enfin, et repose ses ciseaux." };
  N.y5 = { end: 'Fin du cadeau', t: "Personne ne lui avait jamais rien tricoté. La Fileuse serre la couverture contre elle, et tous les souvenirs s'envolent vers leurs propriétaires." };
  N.y6 = { end: 'Fin des gardiens', t: "Le rang rendu coud les deux îles. {moi} et toi devenez les gardiens de la couture." };
  N.y7 = { end: 'Fin de la porte cachée 🗝️', t: "La clé ouvre une porte sous la tour. Derrière : des centaines de compagnons endormis, qui ouvrent les yeux un à un." };
  N.y8 = { end: 'Fin légendaire 👑', t: "Chaque énigme était une maille du sortilège. Il se défait entier. La Fileuse redevient une simple tricoteuse et te demande, timide, de lui apprendre à nouveau." };
  /* easter eggs : clins d'œil à Homestuck, un par scène (+ 413 dans une énigme) */
  var E = {
    a: "Sur ton calendrier, quelqu'un a entouré le 13 avril. Trois fois.",
    b: "Une boîte aux lettres, vide. Tu as pourtant l'impression d'attendre un disque de jeu.",
    c: "Le carnet de {F} est signé en texte gris : « -- carnetGrincheux [CG] a commencé à te harceler -- ».",
    d: "Un étal vend des « cartes captchalogue ». Ton sac refuse de rendre le dernier objet rangé.",
    e: "Au fond de la boutique : une horloge, des rouages rouges, deux platines.",
    f: "Sur l'étagère de {S}, un pantin arlequin. Tu aurais juré qu'il regardait ailleurs.",
    g: "Choisis ton strife specibus : AIGUILLEKIND.",
    h: "Une étoile filante. Grosse. Très grosse. Elle ressemble un peu trop à un météore.",
    x: "{moi} bredouille : « J'ai rêvé que je dormais sur une lune dorée… »",
    i: "Dans l'escalier, une flèche peinte : « ==> »",
    z1: "Le vent se lève, comme s'il obéissait à un héritier.",
    z2: "Une écharpe très, très longue est pliée dans un coin. Quatre teintes.",
    z3: "Une petite grenouille te fixe depuis la barque. Elle contient peut-être un univers.",
    z4: "La clé porte une petite spirographe gravée.",
    sa: "Écrit sur la coque : « Terre des Mailles et des Pelotes ».",
    sb: "Dans la cabane, un seau. Personne ne veut expliquer pourquoi c'est gênant.",
    sc: "{S} ajoute : « m4is f4is 4tt3nt1on >:] »",
    sd: "Une enfant dessine un soleil. Vert.",
    se: "La Fileuse boit dans une tasse marquée d'une araignée à huit yeux. Elle compte tout par huit : ::::)",
    sf: "Les engrenages s'arrêtent. Quelqu'un chuchote : « [S] Tricoter : ==> »",
    y1: "« Tu veux recommencer ? » Une session ratée n'est jamais tout à fait finie.",
    y2: "Au loin, une porte blanche flotte sur l'eau.",
    y3: "Sous la couture, quelque chose fait : honk.",
    y4: "Deux compagnons échangent un losange du bout de la patte. <>",
    y5: "La couverture a un capuchon. Titre débloqué : Page du Fil.",
    y6: "Rang des gardiens atteint : « Tisseur d'Espace ».",
    y7: "Derrière la porte, douze berceaux portent un signe du zodiaque.",
    y8: "Trophée : une grenouille d'argent. L'univers est sauvé, probablement."
  };
  /* illustration par scène : [pose du compagnon, décor, ciel] */
  var SKY = { aube: '#ffd9c2,#fdeef6', jour: '#bfe3ff,#eafbe7', nuit: '#2d2a55,#6b5a8e', argent: '#c9d3e6,#f4f1fa', fete: '#ffe9a8,#ffd3e6' };
  var P = {
    a: ['action', '🌅🧶', 'aube'], b: ['idle', '🌊🐾', 'jour'], c: ['idle', '📒🕛', 'aube'], d: ['action', '🏪🧺', 'jour'], e: ['idle', '🧵✉️', 'jour'], f: ['idle', '🚪🍵', 'aube'], g: ['action', '🗼🪡', 'nuit'],
    h: ['sleep', '🌙🧶', 'nuit'], x: ['action', '🌙💨', 'nuit'], i: ['sleep', '🗼🕯️', 'nuit'], z1: ['idle', '🌧️🕳️', 'argent'], z2: ['happy', '🎁🧣', 'aube'], z3: ['happy', '🏝️✨', 'fete'], z4: ['happy', '🗝️✨', 'argent'],
    sa: ['action', '🛶🏝️', 'argent'], sb: ['idle', '🛖🕯️', 'argent'], sc: ['idle', '💌🍵', 'aube'], sd: ['idle', '🏘️✂️', 'argent'], se: ['action', '🗼🕸️', 'nuit'], sf: ['action', '✂️🧶', 'nuit'],
    y1: ['idle', '🍂💭', 'argent'], y2: ['happy', '🌉🧵', 'jour'], y3: ['happy', '🏝️💞', 'fete'], y4: ['happy', '💬🤍', 'aube'], y5: ['happy', '🎁🕊️', 'fete'], y6: ['happy', '🛡️🪡', 'jour'], y7: ['action', '🚪✨', 'nuit'], y8: ['happy', '👑🎉', 'fete']
  };
  /* Paysages dessinés en SVG. Une image assets/histoire/<scène>.jpg, si elle existe, les remplace. */
  var PLACE = {
    pa: 'chambre', n: 'faille', pb: 'prairie', pc: 'prairie', pd: 'etang', pe: 'village', pf: 'atelier', pg: 'village', ph: 'prairie',
    a: 'prairie', b: 'mer', c: 'village', j: 'prairie', d: 'marche', e: 'marche', f: 'village', g: 'phare', k: 'atelier', m: 'conseil', ml: 'village', ms: 'village', mt: 'conseil', h: 'prairie', x: 'prairie', i: 'phare',
    z1: 'prairie', z2: 'phare', z3: 'ile', z4: 'atelier', sa: 'ile', sb: 'cabane', sc: 'village', sd: 'village', se: 'tour', sf: 'tour', y1: 'mer', y2: 'ile', y3: 'ile', y4: 'tour', y5: 'tour', y6: 'ile', y7: 'faille', y8: 'ile'
  };
  var SKIES = { aube: ['#7f6aa8', '#ffc4a3'], jour: ['#6fb7e8', '#e4f5ff'], nuit: ['#141233', '#4b3f78'], argent: ['#8d9ab8', '#e8e6f2'], fete: ['#f08fb4', '#ffe7a6'] };
  function landscape(place, mood) {
    var night = mood === 'nuit', c = SKIES[mood], o = '', i, x, uid = 'k' + place + mood;
    function r(x, y, w, h, f, rx) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '" fill="' + f + '"/>'; }
    function p(d, f, extra) { return '<path d="' + d + '" fill="' + f + '"' + (extra || '') + '/>'; }
    function dot(x, y, rad, f, op) { return '<circle cx="' + x + '" cy="' + y + '" r="' + rad + '" fill="' + f + '" opacity="' + (op || 1) + '"/>'; }
    function house(x, y, k, wall, roof) { return r(x, y, 46 * k, 36 * k, wall, 3) + p('M' + (x - 7 * k) + ' ' + y + 'L' + (x + 23 * k) + ' ' + (y - 28 * k) + 'L' + (x + 53 * k) + ' ' + y + 'Z', roof) + r(x + 8 * k, y + 9 * k, 11 * k, 11 * k, night ? '#ffd86b' : '#7fa8c9', 2) + r(x + 28 * k, y + 14 * k, 11 * k, 22 * k, '#6b4a4a', 5); }
    function tree(x, y, k) { return r(x - 3 * k, y, 6 * k, 18 * k, '#6b4a3a') + dot(x, y - 6 * k, 16 * k, night ? '#2f5a55' : '#5f9e6e') + dot(x - 9 * k, y + 2 * k, 10 * k, night ? '#275049' : '#4f8a5f'); }
    function sea(y) { var w = r(0, y, 400, 200 - y, night ? '#232a5c' : '#5b9ec4'); for (var j = 0; j < 14; j++) w += p('M' + (j * 61 % 390) + ' ' + (y + 8 + j * 17 % (190 - y)) + 'q8 -4 16 0t16 0', 'none', ' stroke="#fff" stroke-opacity=".35" stroke-width="2"'); return w; }
    function hills() { return p('M0 140Q90 95 200 135T400 120V200H0Z', night ? '#2c4660' : '#8cc79a') + p('M0 170Q110 135 230 165T400 155V200H0Z', night ? '#1f3550' : '#6aae7c'); }
    if (place === 'chambre' || place === 'atelier' || place === 'cabane') {
      o = r(0, 0, 400, 200, place === 'chambre' ? '#4a3b63' : '#7a5c4a') + r(0, 150, 400, 50, '#533a33');
      for (i = 0; i < 400; i += 50) o += r(i, 150, 1.5, 50, '#3d2924');
      o += r(28, 24, 96, 82, '#e9d3b8', 6) + r(34, 30, 84, 70, place === 'chambre' ? '#161433' : c[0]) + dot(92, 52, 10, '#fff6c9') + r(75, 30, 3, 70, '#e9d3b8') + r(34, 64, 84, 3, '#e9d3b8');
      o += r(270, 44, 112, 7, '#c99a74') + r(270, 90, 112, 7, '#c99a74');
      ['#e88aa8', '#8fc3b5', '#f2c56b', '#a99bd6'].forEach(function (col, j) { o += dot(286 + j * 27, 33, 11, col) + dot(286 + (3 - j) * 27, 79, 11, col); });
      o += p('M318 150L330 112H358L370 150Z', '#c9895f') + dot(344, 108, 34, '#ffd86b', 0.25) + dot(344, 112, 9, '#ffe9a8');
      if (place === 'chambre') o += p('M200 170q60 -30 40 40', 'none', ' stroke="#e88aa8" stroke-width="3"') + '<ellipse cx="210" cy="180" rx="70" ry="13" fill="#120f26" opacity=".8"/>';
    } else {
      o = '<defs><linearGradient id="' + uid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient></defs>' + r(0, 0, 400, 200, 'url(#' + uid + ')');
      if (night) { for (i = 0; i < 40; i++) o += dot(i * 97 % 400, i * 37 % 105, i % 3 ? 1 : 1.8, '#fff', 0.8); o += dot(330, 42, 20, '#fff3c4') + dot(339, 36, 18, c[0]); }
      else { o += dot(328, 46, 23, '#fff3c4') + dot(328, 46, 34, '#fff3c4', 0.25); [[70, 44], [230, 30]].forEach(function (q) { o += dot(q[0], q[1], 14, '#fff', 0.8) + dot(q[0] + 18, q[1] - 7, 18, '#fff', 0.8) + dot(q[0] + 38, q[1], 13, '#fff', 0.8); }); }
      /* la Grande Couverture */
      ['#e88aa8', '#f2c56b', '#8fc3b5'].forEach(function (col, j) { o += p('M0 ' + (6 + j * 7) + 'q25 9 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0', 'none', ' stroke="' + col + '" stroke-width="5" opacity=".85"'); });
      if (place === 'prairie') { o += hills() + tree(44, 130, 1) + tree(362, 126, 1.2) + house(292, 122, 0.6, '#f3dcc4', '#c9677f'); for (i = 0; i < 28; i++) o += dot(i * 53 % 400, 172 + i * 11 % 26, 2.5, ['#fff', '#ffd1e0', '#ffe27a'][i % 3]); }
      if (place === 'etang') o += hills() + '<ellipse cx="200" cy="174" rx="150" ry="24" fill="' + (night ? '#2b3a74' : '#7cc0d8') + '"/>' + dot(110, 172, 8, '#5f9e6e') + dot(286, 180, 10, '#5f9e6e') + tree(40, 122, 1.3) + tree(76, 134, 0.8);
      if (place === 'village' || place === 'marche' || place === 'conseil') {
        o += hills() + house(26, 112, 1.1, '#f3dcc4', '#c9677f') + house(104, 124, 0.9, '#d9e6f2', '#7a6bb0') + house(262, 120, 1, '#f6e7b8', '#4f8a8b') + house(330, 108, 1.1, '#f3d1d9', '#b5654a') + p('M150 200Q190 150 205 132Q222 155 260 200Z', night ? '#6b5f6e' : '#e6cfa8');
        if (place === 'marche') [14, 292].forEach(function (x) { o += r(x + 6, 154, 4, 34, '#6b4a3a') + r(x + 82, 154, 4, 34, '#6b4a3a') + r(x, 172, 92, 16, '#c99a74'); for (i = 0; i < 6; i++) o += r(x + i * 15.4, 146, 15.4, 13, i % 2 ? '#fff' : '#d9627f', 3) + dot(x + 8 + i * 15, 170, 6, ['#e88aa8', '#8fc3b5', '#f2c56b'][i % 3]); });
        if (place === 'conseil') o += dot(200, 170, 44, '#ffb347', 0.3) + p('M182 186q-4 -26 18 -42q-2 16 10 20q12 12 4 22Z', '#ff7a45') + p('M192 186q0 -14 10 -22q8 14 4 22Z', '#ffd86b');
      }
      if (place === 'mer') o += sea(112) + p('M0 150Q110 135 190 200H0Z', '#e9cf9c') + p('M262 115l20 -32l24 32Z', '#6b7d8f') + dot(60, 170, 3, '#8a6d4a') + dot(80, 182, 3, '#8a6d4a') + dot(102, 192, 3, '#8a6d4a');
      if (place === 'phare') { o += sea(128) + p('M240 200Q270 140 330 142Q380 140 400 165V200Z', night ? '#37385a' : '#8a8fa6') + p('M323 56L60 20V100Z', '#fff3a8', ' opacity="' + (night ? 0.28 : 0.12) + '"') + p('M308 146L314 66H334L342 146Z', '#fdf6ee'); [82, 112].forEach(function (y) { o += r(311, y, 27, 13, '#d9627f'); }); o += r(311, 50, 26, 17, '#ffd86b', 3) + p('M308 50L324 34L340 50Z', '#7a3f55'); }
      if (place === 'ile') { o += sea(125); for (i = 0; i < 3; i++) o += p('M' + (150 - i * 28) + ' ' + (130 + i * 7) + 'Q250 ' + (40 + i * 22) + ' ' + (350 + i * 18) + ' ' + (130 + i * 7) + 'Z', ['#f4f4fb', '#d5d8ea', '#b8bdd8'][i]); o += r(246, 62, 10, 34, '#aeb3d1', 3) + p('M241 64l10 -16l10 16Z', '#8a8fbc'); for (i = 0; i < 14; i++) o += dot(130 + i * 71 % 260, 55 + i * 29 % 70, 1.8, '#fff'); o += p('M52 168h66l-12 16h-42Z', '#8a5a44') + r(83, 140, 3, 28, '#8a5a44') + p('M88 142l22 22h-22Z', '#fff'); }
      if (place === 'tour') { o += hills() + r(274, 40, 62, 140, '#9aa0bd') + p('M262 44L305 4L348 44Z', '#5b4f7d') + r(293, 62, 24, 30, '#ffd86b', 12); for (i = 0; i < 5; i++) o += p('M305 78Q' + (150 + i * 20) + ' ' + (40 + i * 38) + ' ' + i * 30 + ' ' + (90 + i * 25), 'none', ' stroke="#eef0ff" stroke-width="1.5" opacity=".75"'); }
      if (place === 'faille') o += hills() + p('M196 14L232 52L214 70L250 118L205 150L165 112L182 90L150 58Z', '#fff3c4', ' stroke="#e88aa8" stroke-width="4"') + r(178, 62, 44, 34, '#4a3b63') + r(185, 68, 16, 13, '#161433') + p('M206 96l5 -14h12l5 14Z', '#ffd86b');
    }
    return '<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">' + o + '</svg>';
  }
  function picture(at) {
    var p = P[at] || ['idle', '', at === 'pb' || at === 'pc' ? 'jour' : at === 'pf' ? 'fete' : 'aube'], id = B.pal();
    var box = el('div', '', 'position:relative;height:210px;border-radius:18px;overflow:hidden;margin:0 0 10px');
    box.innerHTML = landscape(PLACE[at], p[2]);
    box.firstChild.setAttribute('aria-hidden', 'true'); box.firstChild.style.display = 'block';
    var photo = el('img', '', 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover'); photo.alt = ''; photo.onerror = function () { photo.remove(); }; photo.src = 'assets/histoire/' + at + '.jpg'; box.appendChild(photo);
    if (P[at]) {
      var img = el('img', '', 'position:absolute;left:50%;bottom:4px;transform:translateX(-50%);height:130px'); img.alt = B.names[id]; img.onerror = function () { img.remove(); };
      img.src = 'assets/companion/' + id + '-' + p[0] + '.png'; box.appendChild(img);
    }
    return box;
  }
  /* Prologue : le no-clip et la rencontre des 18 compagnons (m = [id, réplique]) */
  var go = function (t) { return [['==>', t]]; };
  N.pa = { ch: 'Prologue · No-clip', t: "23h47. Tu tricotes chez toi quand la lampe se met à bégayer. Les murs se répètent, l'horloge recule, ton fil s'enfonce dans le plancher… et toi avec. Tu traverses le sol sans un bruit. Tu atterris sur quelque chose de doux, immense, tricoté. Quelqu'un te tend la patte : {moi}. « Toi ! Tu es enfin là… Enfin ? Pourquoi j'ai dit enfin ? »", c: [['Suivre {moi}', 'pb'], ['« Où suis-je ? »', 'pb']] };
  N.pb = { ch: 'Prologue · Les veilleurs', t: "« Tu es sur WIP Island. Viens, il faut que tout le monde te voie. »", m: [['ophanim', "Mille yeux. Je t'ai vu tomber avant que tu tombes."], ['cat', "Je compte les rangs de la Grande Couverture. Tous. Chaque soir."], ['turtle', "Doucement. Ici, rien ne presse, sauf cette nuit."]], c: go('pc') };
  N.pc = { t: "Au bord de la prairie, on se bouscule pour te saluer.", m: [['yarn', "J'écris des instructions. Toi, tu n'étais dans aucune."], ['octo', "Huit bras, huit montres. Les miennes se sont toutes arrêtées à ton arrivée."], ['narwhal', "Es-tu tombé ici, ou est-ce ici qui t'a attrapé ?"]], c: go('pd') };
  N.pd = { t: "Près de l'étang, trois voix discutent déjà de ton cas.", m: [['snail', "Chez toi n'était peut-être que l'ombre de cet endroit."], ['frog', "J'ai suivi ta chute à la trace. Elle n'en laisse aucune."], ['sheep', "La lune était bizarre. Je n'aime pas ça."]], c: go('pe') };
  N.pe = { t: "Au dispensaire, on vérifie que tu n'es pas décousu.", m: [['button', "Pouls normal. Une petite maille filée au cœur, rien de grave."], ['llama', "Tu es arrivé sans ailes ? Il faudra m'expliquer."], ['starfish', "J'ai calculé ta trajectoire : tu viens d'un endroit qui n'est sur aucune carte."]], c: go('pf') };
  N.pf = { t: "Un atelier plein d'étincelles et de lunettes.", m: [['giraffe', "Mon compteur a bondi. Il y a un trou quelque part, là-haut."], ['dalmatian', "Ce qui tombe a forcément une raison de tomber."], ['koala', "Et pourtant elle tourne… cette couverture."]], c: go('pg') };
  N.pg = { t: "Enfin, les derniers arrivent, essoufflés.", m: [['crab', "Ton pull émet quelque chose. Ne le lave pas, j'étudie."], ['kiwi', "Bienvenue ! Il reste de la tarte. Pas à moi : au kiwi, non."], ['bunny', "Si tu as peur, reste près de nous. Les nuits sont étranges en décembre."]], c: go('ph') };
  N.ph = { t: "{moi} lève les yeux. Juste au-dessus de vous, la Grande Couverture qui sépare l'île du reste a un accroc, exactement à ta taille. « Dors chez moi. Demain, on cherchera comment te ramener. »", c: [['S’endormir', 'a']] };

  /* Saison 1 étoffée */
  N.b.c.forEach(function (c) { c[1] = 'j'; }); N.c.c.forEach(function (c) { c[1] = 'j'; });
  ['e', 'f', 'g'].forEach(function (k) { N[k].c.forEach(function (c) { c[1] = 'k'; }); });
  N.h.c[1][1] = N.h.c[2][1] = N.x.c[0][1] = 'n';
  N.j = { t: "Les témoins se contredisent. {G} jure que son compteur a sauté à minuit pile. {O} a tout vu, mais répond : « Si je le dis, quelqu'un cessera de dormir en paix. » Et le trou par lequel tu es tombé a grandi d'exactement un rang.", c: [['Retourner au village', 'd'], ['Mesurer le trou avec {G}', 'd', 4, 'Le trou grandit chaque fois qu’un rang disparaît : quelqu’un l’ouvre exprès'], ['Insister auprès de {O}', 'd', 5, '{O} : « Celui qui défait le fait par amour. »']] };
  N.k = { ch: 'Chapitre 3 · L’atelier abandonné', cost: 5, t: "Derrière le moulin, un atelier fermé depuis longtemps. La poussière est intacte, sauf autour d'une corbeille de fil argenté. Pris dans une boucle, tu reconnais l'étiquette de TON pull, celui que tu avais perdu chez toi l'hiver dernier.", c: [['Emporter l’étiquette', 'm'], ['Chercher sous le plancher', 'm', 6, 'Sept petites échelles de laine, toutes trop courtes. La huitième manque'], ['Lire le journal sans signature', 'm', 6, '« Je veux revoir la personne qui prenait soin de moi, de l’autre côté. »']] };
  N.m = { ch: 'Chapitre 4 · Le grand conseil', cost: 5, t: "Tout le village se réunit. La Couverture craque, le froid entre. On réclame un coupable. {O} murmure : « Le coupable ne sait pas qu'il l'est. » Puis tous les regards se tournent vers toi : qui accuses-tu ?", c: [['Personne, pas sans preuve', 'h'], ['Accuser {L} et son fil argenté', 'ml', 2], ['Accuser {S} et ses secrets', 'ms', 2], ['Prendre la faute sur toi', 'mt', 4]] };
  N.ml = { t: "{L} ne se défend pas. Ses yeux se remplissent d'eau. « Si ça peut calmer tout le monde… » Cette nuit-là, un rang disparaît encore. Tu t'es trompé.", c: [['Présenter tes excuses et veiller', 'h']] };
  N.ms = { t: "{S} sourit tristement. « Mauvaise question, mauvaise réponse. » La nuit même, un rang s'envole pendant qu'il est devant toi.", c: [['Reconnaître ton erreur et veiller', 'h']] };
  N.mt = { t: "Silence. Puis {moi} se place devant toi : « Alors punissez-moi avec. » Sa patte tremble, sans que {moi} sache pourquoi.", c: [['Veiller tous les deux', 'h', 0, '{moi} avait les pattes pleines de fil argenté']] };
  N.n = { ch: 'Chapitre 6 · La faille', cost: 8, t: "La Couverture s'ouvre. De l'autre côté, tu vois ta chambre : la lampe, ton ouvrage, l'horloge arrêtée à 23h47. Tu peux rentrer maintenant. Mais {moi}, toujours endormi, s'éloigne vers le phare avec le fil.", c: [['Rester et suivre {moi}', 'i'], ['Passer la main de l’autre côté', 'i', 5, 'Sur ta table, un petit mot au fil argenté : « Merci d’avoir pris soin de moi. »']] };
  N.h.ch = 'Chapitre 5 · Celui qui défait'; N.h.cost = 8;
  N.z3.t = "Tu rassembles tout. {moi} a pris soin de toi sans le savoir, parce que c'est toi qui prenais soin de lui, de l'autre côté de la Couverture. Chaque 10 décembre, endormi, il empruntait un rang pour tisser une échelle jusqu'à toi. La huitième a réussi : voilà ton no-clip. Vous recousez le ciel en gardant une petite porte… et sur la mer apparaît une île tricotée d'argent. À suivre.";
  Q.ph = ["Tu te souviens de l'heure à laquelle tout a basculé chez toi ?", ['23h47', '2347', '23 47', '23 h 47'], 'Un peu avant minuit.'];
  Q.j = ["Combien de rangs la Couverture avait-elle perdus la première nuit ?", ['un', '1'], '{moi} te l’a dit en te réveillant.'];
  Q.k = ["D'après les rumeurs du marché, qui refusait de sortir de chez lui ?", ['{S}'], 'Il aime les questions.'];
  Q.m = ["Dans l'atelier, qu'as-tu reconnu, pris dans le fil argenté ?", ['etiquette'], 'Cousue à l’intérieur d’un vêtement.'];
  Q.n = ["Complète la phrase de {O} : « Le coupable ne sait pas qu'il… »", ['est'], 'Deux mots, finissant par « est ».'];
  Object.assign(P, { pa: ['action', '🌀🛋️', 'nuit'], ph: ['sleep', '🌙🕳️', 'nuit'], j: ['idle', '📏👁️', 'jour'], k: ['action', '🏚️🧺', 'aube'], m: ['idle', '⚖️🔥', 'nuit'], ml: ['idle', '🌧️🧵', 'argent'], ms: ['idle', '🌧️🍵', 'argent'], mt: ['action', '🛡️🌙', 'nuit'], n: ['sleep', '🛏️✨', 'nuit'] });
  ['pb', 'pc', 'pd', 'pe', 'pf', 'pg'].forEach(function (k) { P[k] = null; });
  Object.assign(E, { pa: "L'écran de ton ordinateur affiche : « Chargement de la session… »", ph: "Au loin, une lune violette et une lune dorée.", j: "{G} note tout sur un post-it : « paradoxe temporel, ne pas toucher ».", k: "Une vieille boîte étiquetée « Alchimiseur : hors service ».", m: "Quelqu'un propose un procès. Un seau est apporté. On le remporte vite.", n: "Une fenêtre. Dehors, c'est un 13 avril." });
  /* Rencontres progressives, quêtes des amis et conséquences */
  var LINES = {}; ['pb', 'pc', 'pd', 'pe', 'pf', 'pg'].forEach(function (k) { N[k].m.forEach(function (m) { LINES[m[0]] = m[1]; }); delete N[k].m; });
  var MEET = { pb: ['cat', 'ophanim', 'giraffe'], d: ['yarn', 'narwhal'], j: ['turtle'], k: ['frog', 'crab'], m: ['snail', 'sheep', 'button'], h: ['llama'], n: ['starfish'], i: ['dalmatian'], sa: ['koala'], sd: ['octo'], se: ['kiwi'], sf: ['bunny'] };
  N.pb.c = go('ph');
  /* quête : [demande, prix, récompense, indice ?] */
  var QUEST = {
    cat: ['Recompter un rang avec moi', 3, 'La suite des rangs volés suit la mienne. Ce voleur compte avec soin.', 1],
    ophanim: ['Fermer quelques-uns de mes yeux fatigués', 5, 'J’ai vu {moi} pleurer en dormant, tourné vers ton monde.', 1],
    giraffe: ['Réparer mon compteur', 4, 'Le trou s’ouvre toujours du côté de chez toi.', 1],
    yarn: ['Démêler mon grand écheveau', 3, 'Le fil argenté ne casse que si on l’oublie.'],
    narwhal: ['Écouter ma question jusqu’au bout', 3, 'Peut-on rentrer chez soi quand on a deux chez-soi ?'],
    turtle: ['Marcher lentement jusqu’à l’étang', 2, 'Autrefois, {moi} attendait chaque soir près de l’eau.'],
    frog: ['Suivre une piste à l’aube', 4, 'Des traces de pas endormis, huit hivers de suite.', 1],
    crab: ['Analyser un fil au laboratoire', 5, 'Ce fil contient de la laine de ton monde.', 1],
    snail: ['Regarder les ombres avec moi', 2, 'Ce que tu crois perdu attend parfois derrière toi.'],
    sheep: ['Veiller sous la lune', 2, 'La lune rit quand quelqu’un tricote en secret.'],
    button: ['Rouler des bandages', 2, 'Un somnambule ne doit jamais être secoué. Retiens-le.'],
    llama: ['Coudre mes ailes', 4, 'Vue d’en haut, la Couverture dessine un visage. Le tien.'],
    starfish: ['Tracer la carte de ta chute', 4, 'Ta chambre est juste au-dessus du phare.'],
    dalmatian: ['Ramasser mes pommes', 2, 'Rien ne tombe sans que quelque chose l’attire.'],
    koala: ['Nettoyer ma lunette', 3, 'L’île d’argent tourne autour de nous, pas l’inverse.'],
    octo: ['Remonter mes huit montres', 3, 'Sur l’Envers, les heures filent à rebours.'],
    kiwi: ['Cuisiner une tarte', 2, 'La Fileuse adorait la tarte, avant.'],
    bunny: ['Rester un moment sans parler', 2, 'Merci. Les amis, ça se tricote lentement.']
  };
  var SORRY = { ml: 'yarn', ms: 'narwhal' };
  N.i.c.push(['Appeler tes amis à l’aide (6 amis aidés)', 'z5', 0, null, 0, null, 0, 6]);
  N.z5 = { end: 'Fin du village uni 🤝', t: "Tous arrivent avec une aiguille. Personne ne réveille {moi} : chacun tricote une maille du rang. Au matin, la Couverture est entière, avec une petite porte vers chez toi, et dix-huit signatures." };
  N.sf.c.push(['Appeler tous tes amis à travers la mer', 'y9', 4, null, 0, 'z5']);
  N.y9 = { end: 'Fin des mille mailles', t: "Chacun lui offre un souvenir heureux. La Fileuse n'a plus besoin d'en voler : elle en reçoit." };
  P.z5 = ['happy', '', 'fete']; P.y9 = ['happy', '', 'fete']; PLACE.z5 = 'conseil'; PLACE.y9 = 'ile'; N.sa.v.z5 = "Tout le village t'accompagne jusqu'à la plage.";
  N.n.c.push(['Accepter l’aide de {L} et {S}', 'i', 0, '{S} avoue : « {moi} nous a demandé le secret, une nuit, les yeux fermés. »', 0, null, 0, 0, 'h']);
  function react(s) {
    var A = s.acc, t = [];
    if (s.at === 'h') t.push({ h: '{L} et {S}, touchés que tu n’aies accusé personne, veillent avec toi.', ml: '{L} t’évite depuis ton accusation.', ms: '{S} ne répond plus à tes bonjours.', mt: '{moi} se blottit contre toi depuis que tu as pris la faute.' }[A]);
    if (s.at === 'n' && s.cried) t.push('{moi} sursaute encore dans son sommeil depuis ton cri.');
    if (s.at === 'i') t.push(A === 'ml' ? '{L} n’est pas venu.' : A === 'ms' ? '{S} n’est pas venu.' : A === 'h' ? '{L} a laissé une lanterne pour toi.' : '');
    if (s.at === 'sa' && SORRY[A]) t.push('Au village, on n’a pas tout à fait oublié ton accusation.');
    return t.filter(Boolean);
  }
  function card(id, text) {
    var row = el('div', '', 'display:flex;gap:10px;align-items:center;background:#fff;border-radius:16px;padding:8px;margin:8px 0');
    var img = el('img', '', 'width:64px;height:64px;object-fit:contain;flex:none'); img.alt = ''; img.onerror = function () { img.replaceWith(el('span', '🧶', 'font-size:36px;width:64px;text-align:center;flex:none')); };
    img.src = 'assets/companion/' + id + '-' + (id === B.pal() ? 'happy' : 'idle') + '.png';
    row.appendChild(img); row.appendChild(el('span', B.names[id] + ' : ' + text)); return row;
  }
  function friends(box) {
    var s = load(), ids = Object.keys(QUEST);
    box.textContent = '';
    box.appendChild(el('p', '🧶 ' + B.pel() + '  ·  👥 ' + s.met.length + '/18  ·  🤝 ' + Object.keys(s.helped).length + ' aidés', 'font-weight:700'));
    function btn(label, fn, off) { var b = el('button', label, BTN + (off ? ';opacity:.5' : '')); b.type = 'button'; b.disabled = !!off; b.onclick = fn; box.appendChild(b); }
    btn('← Retour à l’histoire', function () { draw(box); });
    ids.forEach(function (id) {
      if (s.met.indexOf(id) < 0) return;
      var q = QUEST[id], upset = SORRY[s.acc] === id && !s.sorry, lv = s.love[id] || 0, hearts = (s.helped[id] ? 1 : 0) + lv;
      box.appendChild(card(id, '💗'.repeat(hearts) + '🤍'.repeat(3 - hearts) + ' ' + (s.helped[id] && !upset ? '« ' + txt(q[2]) + ' »' : upset ? '💔 te boude.' : '« ' + LINES[id] + ' »')));
      if (upset) btn('S’excuser · 2 🧶', function () { if (!B.spend(2)) return; s.sorry = 1; save(s); friends(box); }, B.pel() < 2);
      else if (!s.helped[id]) btn(q[0] + ' · ' + q[1] + ' 🧶', function () {
        if (!B.spend(q[1])) return;
        s.helped[id] = 1; if (q[3]) s.clues.push('q' + id); save(s); friends(box);
      }, B.pel() < q[1]);
      else if (lv < 2) btn(STEPS[lv][0] + ' · ' + STEPS[lv][1] + ' 🧶', function () {
        if (!B.spend(STEPS[lv][1])) return;
        s.love[id] = lv + 1; save(s); if (lv) secret(box, id); else friends(box);
      }, B.pel() < STEPS[lv][1]);
      else btn('💞 Revoir notre moment privé', function () { secret(box, id); });
    });
    if (s.met.length < 18) box.appendChild(el('p', '❔ ' + (18 - s.met.length) + ' amis à rencontrer en avançant dans l’histoire.'));
  }
  /* Équilibre : tous les prix de l'histoire et des quêtes sont divisés par deux */
  var half = function (n) { return n ? Math.ceil(n / 2) : n; };
  Object.keys(N).forEach(function (k) { if (N[k].cost) N[k].cost = half(N[k].cost); (N[k].c || []).forEach(function (c) { if (c[2]) c[2] = half(c[2]); }); });
  Object.keys(QUEST).forEach(function (k) { QUEST[k][1] = half(QUEST[k][1]); });
  /* Affinité : quête (♥), moment ensemble (♥♥), cadeau (♥♥♥) puis scène privée : [lieu, ciel, texte] */
  var PRIVE = {
    cat: ['village', 'nuit', 'Sous la lampe, {n} arrête de compter. « Avec toi, perdre le fil ne me fait plus peur. »'],
    ophanim: ['prairie', 'nuit', '{n} ferme tous ses yeux, sauf un. « Celui-là te regarde. Les autres peuvent enfin dormir. »'],
    giraffe: ['atelier', 'fete', '{n} allume une ampoule sans fil. « Je l’ai réglée sur ton rire. »'],
    yarn: ['atelier', 'aube', '{n} te montre un patron inédit, dont la dernière ligne porte ton prénom.'],
    narwhal: ['mer', 'aube', '« Une seule affirmation, pour une fois : tu comptes. » Puis {n} rougit.'],
    turtle: ['etang', 'aube', 'Vous regardez l’eau sans parler. « Les meilleurs rangs sont les lents. »'],
    frog: ['prairie', 'jour', '{n} t’apprend à lire les traces. Les tiennes mènent toujours ici.'],
    crab: ['atelier', 'argent', '{n} te confie un carnet : « Mes échecs. Personne d’autre ne les a lus. »'],
    snail: ['etang', 'argent', '« Ton ombre et la mienne se ressemblent, ce soir. » {n} semble en être fier.'],
    sheep: ['prairie', 'nuit', 'Allongés sous la lune, {n} te raconte sa peur du noir.'],
    button: ['village', 'aube', '{n} recoud ta manche. « Prends soin de toi aussi, pas seulement des autres. »'],
    llama: ['phare', 'fete', 'Du haut du phare, {n} saute avec ses ailes de laine… et vole trois secondes !'],
    starfish: ['mer', 'nuit', '{n} trace une constellation. « Elle n’existait pas avant ton arrivée. »'],
    dalmatian: ['village', 'fete', '{n} t’offre sa plus belle pomme, sans calculer sa chute.'],
    koala: ['phare', 'nuit', 'Dans la lunette de {n}, tu aperçois ta fenêtre, toute petite et allumée.'],
    octo: ['village', 'argent', '{n} arrête une montre. « Pour garder cette minute. »'],
    kiwi: ['village', 'fete', 'La tarte brûle, vous riez quand même. Meilleure soirée de l’île.'],
    bunny: ['prairie', 'aube', '{n} pose sa tête sur ton épaule. Rien à dire, tout est là.']
  };
  var STEPS = [['Passer un moment ensemble', 1], ['Offrir un petit cadeau', 2]];
  function secret(box, id) {
    var v = PRIVE[id], scene = el('div', '', 'position:relative;height:210px;border-radius:18px;overflow:hidden');
    box.textContent = '';
    scene.innerHTML = landscape(v[0], v[1]);
    var img = el('img', '', 'position:absolute;left:50%;bottom:4px;transform:translateX(-50%);height:130px'); img.alt = B.names[id]; img.onerror = function () { img.remove(); }; img.src = 'assets/companion/' + id + '-happy.png'; scene.appendChild(img);
    box.appendChild(el('h3', '💞 Moment privé · ' + B.names[id])); box.appendChild(scene);
    box.appendChild(el('p', v[2].replace(/\{n\}/g, B.names[id]), 'line-height:1.5'));
    var back = el('button', '← Mes amis', BTN); back.type = 'button'; back.onclick = function () { friends(box); }; box.appendChild(back);
  }
  function norm(v) { return String(v).toLowerCase().normalize('NFD').replace(/['’-]/g, ' ').replace(/[^a-z0-9 ]/g, '').trim(); }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && N[s.at]) { s.eggs = s.eggs || []; s.met = s.met || []; s.helped = s.helped || {}; s.love = s.love || {}; s.solved = s.solved || {}; s.s1 = s.s1 || s.ends.filter(function (k) { return k[0] === 'z'; }).pop(); return s; } } catch (e) {} return { at: 'pa', paid: {}, clues: [], ends: [], solved: {}, eggs: [], met: [], helped: {}, love: {} }; }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function txt(t) {
    var id = B.pal(), me = B.names[id], used = [me];
    var cast = { F: ['cat', 'crab'], L: ['yarn', 'sheep'], S: ['narwhal', 'snail'], O: ['ophanim', 'starfish'], G: ['giraffe', 'dalmatian'] };
    return t.replace(/\{moi\}/g, me).replace(/\{([FLSOG])\}/g, function (_, k) { return B.names[cast[k][cast[k][0] === id ? 1 : 0]]; });
  }
  function el(tag, text, css) { var e = document.createElement(tag); if (text) e.textContent = text; if (css) e.style.cssText = css; return e; }
  var BTN = 'display:block;width:100%;margin:8px 0 0;padding:12px;border-radius:14px;border:2px solid #d9a6c4;background:#fff;color:#3a2a35;font:inherit;text-align:left;cursor:pointer';
  function draw(box, msg) {
    var s = load(), n = N[s.at], ch = n.ch, two = s.at[0] === 's' || s.at[0] === 'y';
    var clues = s.clues.filter(function (k) { return (k[0] === 's') === two; }).length;
    var ends = s.ends.filter(function (k) { return k[0] === (two ? 'y' : 'z'); }).length;
    box.textContent = '';
    box.appendChild(el('p', '🧶 ' + B.pel() + '  ·  🔎 ' + clues + ' indice(s)  ·  🏁 ' + ends + '/' + (two ? 9 : 5) + ' fins  ·  🥚 ' + s.eggs.length + '/' + (Object.keys(E).length + 1), 'margin:0 0 8px;font-weight:700'));
    function btn(label, fn, off) { var b = el('button', label, BTN + (off ? ';opacity:.5' : '')); b.type = 'button'; b.disabled = !!off; b.onclick = fn; box.appendChild(b); }
    function pay(key, price) {
      if (!price || s.paid[key]) return true;
      if (!B.spend(price)) return false;
      s.paid[key] = 1; return true;
    }
    function egg(id, text) {
      if (s.eggs.indexOf(id) < 0) { s.eggs.push(id); save(s); box.firstChild.textContent = box.firstChild.textContent.replace(/🥚 \d+/, '🥚 ' + s.eggs.length); }
      var p = el('p', '🥚 ' + text, 'background:#e6f7e0;padding:8px;border-radius:10px'); p.setAttribute('role', 'status'); return p;
    }
    btn('👥 Mes amis (' + s.met.length + '/18)', function () { friends(box); });
    if (ch) box.appendChild(el('h3', ch, 'margin:0 0 8px'));
    if (n.cost && !s.paid[s.at]) {
      btn('Débloquer le chapitre · ' + n.cost + ' 🧶', function () { pay(s.at, n.cost); save(s); draw(box); }, B.pel() < n.cost);
      if (B.pel() < n.cost) box.appendChild(el('p', 'Tricote encore : 10 rangs = 1 pelote, et chaque niveau en donne 5.'));
    } else {
      box.appendChild(picture(s.at));
      if (E[s.at]) {
        var spot = el('button', '✨', 'display:block;margin:0 0 0 auto;border:0;background:none;cursor:pointer;font-size:18px'); spot.type = 'button'; spot.setAttribute('aria-label', 'Quelque chose brille');
        var at = s.at; spot.onclick = function () { spot.replaceWith(egg(at, txt(E[at]))); }; box.appendChild(spot);
      }
      if (msg) box.appendChild(el('p', '🔎 Indice trouvé : ' + msg, 'background:#fff3c4;padding:8px;border-radius:10px'));
      var q = Q[s.at];
      if (q && !s.solved[s.at]) {
        box.appendChild(el('p', '🧩 ' + txt(q[0]), 'font-weight:700'));
        var inp = el('input', '', BTN); inp.setAttribute('aria-label', 'Ta réponse'); inp.placeholder = 'Ta réponse…'; box.appendChild(inp);
        var no = el('p'); no.setAttribute('role', 'status');
        btn('Valider', function () {
          if (inp.value.trim() === '413') { no.textContent = ''; no.appendChild(egg('413', 'Tu connais le nombre. Joyeux anniversaire à quelqu’un, quelque part. ==>')); return; }
          var said = ' ' + norm(inp.value) + ' ';
          if (!q[1].some(function (r) { return said.indexOf(' ' + norm(txt(r)) + ' ') >= 0; })) { no.textContent = 'Pas encore… essaie à nouveau 🤔'; return; }
          s.solved[s.at] = 1; save(s); draw(box);
        });
        var hk = 'h' + s.at, sk = 'k' + s.at;
        if (s.paid[hk]) box.appendChild(el('p', '💡 ' + q[2]));
        else btn('Aide · 1 🧶', function () { if (pay(hk, 1)) { save(s); draw(box); } }, B.pel() < 1);
        btn('Passer · 3 🧶 (ne compte pas comme résolue)', function () { if (pay(sk, 3)) { s.solved[s.at] = 2; save(s); draw(box); } }, B.pel() < 3);
        box.appendChild(no);
        return;
      }
      box.appendChild(el('p', txt(n.t), 'line-height:1.5'));
      if (n.v && n.v[s.s1]) box.appendChild(el('p', txt(n.v[s.s1]), 'font-style:italic'));
      react(s).forEach(function (t) { box.appendChild(el('p', txt(t), 'font-style:italic;color:#8a3f66')); });
      (MEET[s.at] || []).forEach(function (id) {
        if (s.met.indexOf(id) < 0) { s.met.push(id); save(s); }
        box.appendChild(card(id, '« ' + LINES[id] + ' »'));
      });
      var won = Object.keys(Q).filter(function (k) { return (k[0] === 's') === two && s.solved[k] === 1; }).length;
      var aided = Object.keys(s.helped).length;
      (n.c || []).forEach(function (c, i) {
        if (c[8] && c[8] !== s.acc) return;
        if (c[5] && c[5] !== s.s1) return;
        var key = s.at + i, price = s.paid[key] ? 0 : c[2] || 0, locked = (c[4] && clues < c[4]) || (c[6] && won < c[6]) || (c[7] && aided < c[7]) || B.pel() < price;
        btn(txt(c[0]) + (price ? ' · ' + price + ' 🧶' : ''), function () {
          if (!pay(key, price)) return;
          var found = '';
          if (c[3] && s.clues.indexOf(key) < 0) { s.clues.push(key); found = txt(c[3]); }
          if (s.at === 'm') { s.acc = c[1]; s.sorry = 0; } if (s.at === 'h') s.cried = c[1] === 'x'; s.at = c[1]; if (s.at[0] === 'z') s.s1 = s.at; if (N[s.at].end && s.ends.indexOf(s.at) < 0) s.ends.push(s.at);
          save(s); draw(box, found);
        }, locked);
      });
      if (n.end) {
        box.appendChild(el('p', n.end, 'font-weight:700;text-align:center'));
        if (!two) btn('▶ Continuer vers la saison 2', function () { s.at = 'sa'; save(s); draw(box); });
        btn('Rejouer cette saison (choix déjà payés gratuits)', function () { Object.keys(s.solved).forEach(function (k) { if (s.solved[k] === 2 && (k[0] === 's') === two) delete s.solved[k]; }); if (!two) { s.acc = s.cried = s.sorry = 0; } s.at = two ? 'sa' : 'pa'; save(s); draw(box); });
        if (two) btn('Revenir à la saison 1', function () { s.acc = s.cried = s.sorry = 0; s.at = 'pa'; save(s); draw(box); });
      }
    }
  }
  window.kxStory = function (bridge) {
    B = bridge;
    var d = el('dialog', '', 'max-width:440px;width:92vw;max-height:88vh;overflow:auto;border:0;border-radius:22px;padding:18px;background:#fdf1f7;color:#3a2a35');
    var x = el('button', '✕ Fermer', 'float:right;border:0;background:none;cursor:pointer;color:inherit'); x.type = 'button'; x.onclick = function () { d.close(); };
    var box = el('div');
    d.appendChild(x); d.appendChild(el('h2', 'Le Fil manquant', 'margin:0 0 10px')); d.appendChild(box);
    d.onclose = function () { d.remove(); };
    document.body.appendChild(d); draw(box); d.showModal();
  };
})();
