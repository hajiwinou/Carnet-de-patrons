/* Patch 165 : « Le Fil manquant » façon Homestuck : prologue vu par ton compagnon, messagerie colorée, narration à la deuxième personne. Sauvegarde : knitos.story2. */
(function () {
  var KEY = 'knitos.story2', B;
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
  /* ===== DONNÉES : « Le Fil manquant » (enquête) ===== */
  var C = function (l, to, o) { var c = o || {}; c.l = l; c.to = to; return c; };
  var CAST = { F: ['cat', 'crab'], L: ['yarn', 'sheep'], S: ['narwhal', 'snail'], O: ['ophanim', 'starfish'], G: ['giraffe', 'dalmatian'], A: ['frog', 'kiwi'], C: ['octo', 'llama'], H: ['starfish', 'koala'] };
  /* dossier : catégorie T témoignage, O objet, L lieu, S secret */
  var CL = {
    autres: ['T', '« Les autres »', '{moi} t’a dit que les autres aussi étaient en retard. Il y a donc eu des arrivants avant toi.'],
    fil_poignet: ['O', 'Le fil au poignet', 'Un fil d’argent, tiède, est noué au poignet de {moi}. Il ne le sent pas, et personne ne semble le voir.'],
    cal: ['O', 'Le calendrier de {moi}', 'Dans la chambre de {moi} : sept 10 décembre rayés en rouge, d’une encre qu’il ne possède pas. Aujourd’hui est entouré.'],
    tiroir: ['S', 'Le tiroir qui ferme mal', 'Un dessin sans fin, une lettre sans dernière phrase, une chanson sans refrain : des choses laissées à moitié, que {moi} garde sans savoir pourquoi.'],
    fibre: ['O', 'Fil d’argent', 'Au pied de l’étoile éteinte : un fil plus fin qu’un cheveu, tiède comme une main. Rien de l’île : un fil de chez toi.'],
    h313: ['T', '3h13', '{O} a vu l’étoile s’éteindre à 3h13 pile, et l’heure défiler deux fois.'],
    traces: ['L', 'Traces qui s’arrêtent', 'Des traces palmées mènent à l’étang et s’arrêtent net. Quelqu’un est entré dans l’eau, ou a été effacé.'],
    empreinte: ['O', 'Empreinte inversée', 'Une empreinte à ta pointure dans la cendre du phare. Mais le talon est devant : c’est un pas fait à l’envers.'],
    mot: ['O', 'Le mot de la bobine', 'Le mot trouvé avec la bobine d’argent est écrit de ta main. Tu ne l’as jamais écrit.'],
    al_L: ['T', 'Alibi de {L}', '{L} était au marché jusqu’à l’aube, des dizaines de témoins. Il n’a pas pu éteindre l’étoile.'],
    cendre: ['O', 'Cendre sur les pattes', 'Les pattes de {S} sont grises de la cendre du phare, alors qu’il jure avoir dormi chez lui.'],
    al_S: ['T', 'Alibi de {S}', '{S} est allé au phare cette nuit, pour couvrir quelqu’un qu’il a vu marcher dans son sommeil.'],
    al_C: ['T', 'Alibi de {C}', '{C} a réparé des montres toute la nuit avec des témoins. Il n’y est pour rien.'],
    boucle_h: ['S', 'Le temps sonne deux fois', 'À 3h13, la première montre de {C} a sonné deux fois. Le même instant s’est produit deux fois : quelque chose rejoue.'],
    sept_echelles: ['L', 'Sept échelles', 'Dans l’atelier : sept échelles de corde trop courtes, sept tentatives ratées de rejoindre ton monde. Une huitième place est vide.'],
    carnet_J: ['S', 'Le carnet de J', 'Carnet signé « J ». Il veut sceller l’île pour mettre fin aux boucles. Sceller, c’est la figer à jamais.'],
    derniere: ['S', 'Dernière entrée', '« Demain, le huitième ira au phare. Si tu me lis, c’est que tu es en retard. »'],
    arc_phare: ['L', 'L’arc vers le phare', 'Les pas de {moi}, chaque nuit, dessinent le même arc : de la falaise au phare.'],
    fil_tendu: ['S', 'Le fil est tendu', 'Le fil d’argent de {moi} est tendu : quelqu’un, très loin, tire dessus. Le couper sans comprendre l’effacerait.'],
    voix: ['S', 'La voix dans le fil', 'À travers le fil, une voix. La tienne. Mais plus âgée, plus fatiguée.'],
    oph_huit: ['S', 'Huit versions de toi', '{O} a vu huit versions de toi tomber. Aucune ne regardait au bon endroit.'],
    curie: ['O', 'Fil du monde réel', 'Le fil d’argent vient de ton monde : un câble filé récemment, d’une main très précise.'],
    newton: ['T', 'Tu as été lâché', 'Newton : « Tu n’es pas tombé. Tu as été lâché. »'],
    dessin: ['O', 'Le dessin de l’enfant', 'Sept silhouettes avec ton visage. La huitième n’a pas de visage.'],
    enfant: ['T', 'Compter à voix haute', 'La Dame de la tour compte les boucles à voix haute. Elle en est à sept.'],
    boucle1: ['S', 'Boucle 1', 'Boucle 1 : ce n’était pas un no-clip. Tu as été invitée par une Première Main que personne n’a vue.'],
    boucle3: ['S', 'Boucle 3', 'Boucle 3 : Joueur 3 a choisi de rester. C’était toi. Tu es devenue la gardienne du phare.'],
    boucle7: ['S', 'Boucle 7', 'Boucle 7 : tu as réussi à rentrer. L’île a été scellée derrière toi et tous les compagnons se sont figés en statues.'],
    ufo: ['S', 'Commencements en plan', 'Les dix-huit compagnons sont des choses laissées à moitié faites. Ils vivent tant que rien n’est fini.']
  };
  var LINES = {
    ophanim: 'Huit. Tu es le huitième. Je n’aurais pas dû le dire.',
    cat: 'Je tiens le registre des étoiles. Hier, il y en avait sept. Ce soir, six. Je n’invente rien.',
    giraffe: 'Mon compteur s’arrête à 3h13. C’est la troisième fois que je le note. Pourquoi « la troisième » ?',
    frog: 'Je n’ai rien vu. Je n’étais pas là. Ne demande pas où.',
    yarn: 'On m’accuse parce que j’ai du fil d’argent. Je l’ai trouvé devant ma porte. Qui offre sans rien demander ?',
    narwhal: 'Où étais-je ? Peut-on jamais le dire, quand on n’est plus celui qui y était ?',
    octo: 'Huit montres. Une seule dit vrai. Devine laquelle, et je te dirai ce que j’ai vu.',
    turtle: 'Doucement. Tout va trop vite, depuis hier.',
    sheep: 'La lune était fausse, cette nuit. Je n’aime pas quand elle ment.',
    kiwi: 'Bienvenue ! Il reste de la tarte. Ne pose pas de question sur la tarte.',
    crab: 'Interdit d’entrer. Ça sent la peur et la vanille.',
    button: 'Il dort, mais il s’use. Quelque chose le tire par le poignet.',
    starfish: 'Chaque nuit, ses pas dessinent un arc vers le phare. Je l’ai tracé.',
    snail: 'Ce qu’on croit perdu attend parfois derrière soi.',
    llama: 'Les sept qui t’ont précédé avaient peur de moi. Pas toi ?',
    dalmatian: 'Ce qui tombe a une raison de tomber. Toi, c’est laquelle ?',
    koala: 'Ici, les enseignes se lisent à l’envers. Moi, je lis encore à l’endroit. Pour combien de temps ?',
    bunny: 'Je me souviens de toi. Ce n’est pas possible, mais je me souviens.'
  };
  /* quêtes d'amis : [demande, prix, confidence, indice] */
  var QUEST = {
    moi: ['Rester près de moi cette nuit', 2, 'Je crois que je suis ta toute première chose laissée à moitié. Je ne sais pas comment je le sais.'],
    cat: ['Recompter une étoile avec moi', 2, 'Je suis un calcul interrompu au terme 233, à un chiffre de la fin. Je compte pour ne pas penser à celui qui manque.'],
    ophanim: ['Fermer quelques-uns de mes yeux', 3, 'J’ai vu huit versions de toi tomber. Dans aucune tu ne regardais dans la bonne direction.', 'oph_huit'],
    giraffe: ['Réparer mon compteur', 2, 'J’étais une expérience laissée allumée à 3h13, un soir où on est parti sans éteindre. Mon compteur s’est arrêté là.'],
    yarn: ['Démêler ma bobine', 2, 'Je suis tout ce qu’on n’a jamais osé commencer. Le fil d’argent ne vient pas de moi : il descendait du phare.'],
    narwhal: ['Écouter ma question jusqu’au bout', 2, 'Si une chose abandonnée est quelqu’un, qui l’a abandonnée ?'],
    turtle: ['Marcher lentement jusqu’à l’étang', 1, 'On m’a promis de me finir « bientôt ». Je compte encore les années.'],
    frog: ['Suivre une piste à l’aube', 2, 'On m’a effacé à moitié, puis on a oublié de finir. Je connais le goût d’une boucle.'],
    crab: ['Analyser un fil au laboratoire', 3, 'Ce fil vient de ton monde. Quelqu’un te suit d’un monde à l’autre.', 'curie'],
    snail: ['Regarder les ombres avec moi', 1, 'Les ombres de l’Envers sont plus réelles que nous. Ne te trompe pas de côté.'],
    sheep: ['Veiller sous la lune', 1, 'Je suis une berceuse dont on a oublié la fin. Je la fredonne depuis toujours, sans jamais la finir.'],
    button: ['Ranger l’infirmerie', 1, 'Je suis la dernière lettre d’un mot jamais écrit en entier. Je l’attends comme on attend quelqu’un.'],
    llama: ['Recoudre mes ailes de toile', 2, 'Mes ailes n’ont jamais eu d’épaules. Les sept avant toi m’ont toujours demandé de voler. Pas toi.'],
    starfish: ['Tracer la carte de ta chute', 2, 'Ta chambre, vue d’ici, est juste au-dessus du phare. Quelqu’un a creusé un tunnel exprès.'],
    dalmatian: ['Ramasser mes pommes', 1, 'Tu n’es pas tombé. Tu as été lâché. Quelqu’un a ouvert la main.', 'newton'],
    koala: ['Nettoyer ma lunette', 2, 'L’Envers ne tourne pas autour de nous. C’est nous qui tournons autour de lui.'],
    octo: ['Remonter mes huit montres', 2, 'Huit montres, une par boucle. La neuvième est vide. Je ne sais pas pour qui elle est.'],
    bunny: ['Rester un moment sans parler', 1, 'Je me souviens de toi. Ce n’est pas possible, mais je me souviens.'],
    kiwi: ['Cuisiner une tarte', 1, 'Je suis une chanson dont il manque le refrain. Je suis très heureux. Je te mens très bien.']
  };
  var PRIVE = {
    cat: ['village', 'nuit', 'Sous la lampe, {n} arrête de compter. « Je mens sur le nombre d’étoiles depuis trois jours. Je ne voulais pas t’effrayer. »'],
    ophanim: ['prairie', 'nuit', '{n} ferme tous ses yeux sauf un. « Celui-là te regarde. Les autres ont trop vu. »'],
    giraffe: ['atelier', 'fete', '{n} allume un compteur secret. « Il mesure le temps qu’il te reste ici. Je ne te dirai pas le chiffre. »'],
    yarn: ['atelier', 'aube', '{n} te montre un plan resté dans un tiroir. La dernière ligne porte un prénom, pas le tien. « Ce n’est pas mon histoire. »'],
    narwhal: ['mer', 'aube', '« Une seule affirmation, pour une fois : je ne te trahirai pas. » Puis {n} se tait, comme s’il en doutait.'],
    turtle: ['etang', 'aube', 'Vous regardez l’eau sans parler. « J’ai vu sept personnes s’asseoir ici. Tu es la première à ne pas pleurer. »'],
    frog: ['prairie', 'jour', '{n} t’apprend à lire les traces. « Les miennes s’arrêtent à l’eau. Les tiennes, nulle part. »'],
    crab: ['atelier', 'argent', '{n} te confie son carnet d’échecs. « Personne ne l’a lu. Je veux que ce soit toi, au cas où. »'],
    snail: ['etang', 'argent', '« Ton ombre est plus longue que ton corps. Elle sait quelque chose que toi, non. » {n} semble en avoir peur.'],
    sheep: ['prairie', 'nuit', 'Allongés sous la lune, {n} avoue : « Je rêve que je suis scellée. C’est paisible. C’est ça qui me terrifie. »'],
    button: ['village', 'aube', '{n} répare l’anse de ton sac. « Si je disparais, ne cherche pas à me réparer. »'],
    llama: ['phare', 'fete', 'Du haut du phare, {n} déplie ses ailes de toile. « Je n’ai jamais volé. Aucun des sept ne m’a laissé essayer. »'],
    starfish: ['mer', 'nuit', '{n} trace une constellation. « Elle n’existait pas avant ton arrivée. Je ne sais pas si c’est bon signe. »'],
    dalmatian: ['village', 'fete', '{n} te tend sa plus belle pomme. « Elle tombe toujours à la même heure. Tu sais laquelle. »'],
    koala: ['phare', 'nuit', 'Dans la lunette de {n}, tu aperçois ta fenêtre, toute petite, avec quelqu’un derrière qui te regarde aussi.'],
    octo: ['village', 'argent', '{n} arrête une montre. « Pour garder cette minute. C’est la seule qui ne recommence pas. »'],
    kiwi: ['village', 'fete', 'La tarte brûle. {n} rit trop fort. « Tout va bien. » Rien ne va bien, et vous le savez tous les deux.'],
    bunny: ['prairie', 'aube', '{n} pose sa tête sur ton épaule. « Quoi qu’il arrive là-haut, n’oublie pas que j’étais là. »']
  };
  var STEPS = [['Passer un moment ensemble', 1], ['Offrir un petit cadeau', 2]];

  var N = {
    /* ===== PROLOGUE : tu es {moi}, le compagnon ===== */
    p0: { ch: '[S] Prologue · Être {moi}', a: ['cabane', 'aube', 'sleep'], t: "==> Être {moi}.\n\nTu es {moi}. Tu viens de te réveiller, ce qui est généralement le début des problèmes. On est le 10 décembre, une date qui ne signifie rien pour toi et qui te serre pourtant l’estomac. Tu es dans ta chambre, au bord d’une falaise, sur une île dont on dit seulement qu’elle est « en cours ». Sur ta table de nuit : un calendrier, une tasse, un tiroir qui ferme mal. Dans ta tête : l’impression tenace d’avoir oublié quelque chose d’important.\n\nQuelque chose brille à ton poignet. Tu ne l’as pas encore remarqué. Ça viendra.", c: [C('Examiner le calendrier', 'p0', { k: 'cal' }), C('Examiner ton poignet', 'p0', { k: 'fil_poignet' }), C('Ouvrir le tiroir', 'p0', { k: 'tiroir' }), C('Répondre à la sonnerie', 'p1')] },
    p1: { a: ['cabane', 'aube', 'idle'], lg: [['ophanim', 'tu es réveillé.'], ['moi', 'Je viens d’ouvrir un œil. Un seul, comme tout le monde.'], ['ophanim', 'il manque une étoile à la voûte. pas éteinte. manquante.'], ['moi', 'On avait dit qu’on ne comptait pas les étoiles avant le petit-déjeuner.'], ['ophanim', 'il en reste six. avant-hier sept. hier soir six. à 3h13 pile. j’ai vu l’heure hoqueter.'], ['moi', 'Hoqueter ?'], ['ophanim', 'trois fois. je note tout. toi aussi, tu devrais.'], ['ophanim', 'viens à la falaise ce soir. n’emporte rien. surtout pas ce que tu as au poignet.'], ['moi', 'Qu’est-ce que j’ai au poignet ?']], lgyou: 1, lgb: 1, t: "{O} s’est déconnecté. Tu regardes ton poignet. Il y a bien quelque chose, fin comme un cheveu, qui brille quand tu ne le regardes pas. Tu décides de ne pas y penser jusqu’au soir. C’est une excellente décision, au sens où personne ne te reprochera de l’avoir prise.", c: [C('Aller à la falaise', 'p2')] },
    p2: { a: ['prairie', 'nuit', 'idle'], m: ['ophanim'], t: "==> Aller à la falaise.\n\nLe soir tombe comme un meuble. {O} t’attend au bord du vide, ses yeux tournés vers un ciel trop proche pour être honnête. Les étoiles sont là, plus brillantes que d’habitude, comme si elles savaient qu’on les comptait. « Ça va arriver bientôt, dit {O}. » Tu demandes quoi. « Je ne sais pas. Mais je l’ai déjà vu. » Tu ouvres la bouche pour demander comment on voit deux fois une chose qui n’est pas encore arrivée, quand l’horloge du village sonne onze heures quarante-sept.", c: [C('Lever les yeux', 'p3')] },
    p3: { a: ['prairie', 'nuit', 'action'], t: "Le ciel hoquette. Les étoiles se figent une demi-seconde, comme une image qui charge. La Voûte s’ouvre en un trou de la forme d’un plancher, et quelque chose tombe.\n\nCe n’est pas une étoile. Ça a des jambes. Ça a l’expression de quelqu’un à qui on vient de retirer le sol. Ça atterrit dans l’herbe à vos pieds avec un bruit de sac de linge et ça te regarde, la bouche ouverte. C’est un humain. Tu n’en as jamais vu. Tu en reconnais pourtant la silhouette, avec un malaise que tu ne sais pas nommer.\n\n{O} murmure : « Huit. » Tu ne sais pas encore ce que ça veut dire. Ça n’a pas d’importance. Ça en aura bientôt.", c: [C('Être toi (l’humain)', 'pa')] },

    /* ===== ACTE 1 : tu es l'humain ===== */
    pa: { ch: '[S] Acte 1 · Être toi', a: ['chambre', 'nuit', 'action'], t: "==> Être toi.\n\nTu es toi, c’est-à-dire la personne qui, il y a trois secondes, vidait un carton de projets jamais terminés dans sa chambre, à 23h47, sans rien demander à personne. La lampe a bégayé. Un fil d’argent qui dépassait du carton t’a mordu le poignet. Le plancher s’est comporté comme de l’eau. Tu as traversé trois étages de rien, puis du ciel, puis de l’herbe.\n\nTu es allongé sur une pelouse tiède, sous des étoiles beaucoup trop proches, avec le cœur d’un sprinter. Une patte se tend vers toi : {moi}. « Te voilà. Tu es en retard. Les autres l’étaient aussi. »", c: [C('Prendre la patte', 'pb'), C('« Quels autres ? »', 'pb', { k: 'autres' })] },
    pb: { a: ['prairie', 'nuit', 'idle'], t: "{O} déroule les explications avec la gravité de quelqu’un qui les a déjà données. La Voûte, ce ciel d’étoiles, protège l’île de l’Extinction : un blanc, au-delà de la mer, où plus rien n’existe. Elle repose sur huit étoiles gardiennes. Il en reste six. Une s’éteint chaque nuit, sans fumée ni cause. « Cinq nuits avant la dernière. » Tu demandes pourquoi tu es là. « Je ne sais pas », dit {O}, ce qui est probablement un mensonge.\n\nPrès de toi, {moi} frissonne. Son poignet brille. Tu viens de remarquer qu’il brille depuis le début.", c: [C('Examiner le fil d’argent', 'n1', { k: 'fil_poignet' }), C('Ne rien dire, pour l’instant', 'n1')] },

    /* ===== NUIT 1 : toi, {moi} et {O} ===== */
    n1: { ch: 'Acte 1 · Nuit 1 · L’étoile éteinte', cost: 3, g: 5, teaser: 'Une étoile a disparu. Sans fumée, sans cause. Quelqu’un l’a éteinte avec une patience de chirurgien.', a: ['prairie', 'aube', 'action'], t: "==> Mener l’enquête.\n\nSous la Voûte, une étoile manque : un trou net, sans éclat ni fumée, comme si elle n’avait jamais existé. Tu t’accroupis au pied de la falaise, là où ses derniers éclats ont dû tomber. Rien. Un détective sérieux dirait que « rien » est un indice. Tu n’es pas encore un détective sérieux.\n\nDans l’herbe, pourtant, luit un fil si fin qu’il coupe : argenté, tendu, tiède.", c: [C('Prélever le fil d’argent', 'n1', { k: 'fibre' }), C('Demander à {O} ce qu’il a vu', 'n1', { k: 'h313', p: 1 }), C('Suivre les traces dans l’herbe', 'n1b')] },
    n1b: { a: ['etang', 'aube', 'idle'], t: "De petites traces palmées traversent la prairie jusqu’à l’étang, puis s’arrêtent net au bord de l’eau. {O} flotte au-dessus de la rive, tous les yeux fixés sur la surface. « Elles ne repartent pas. Quelqu’un est entré dans l’étang… ou a été effacé. » Tu fais remarquer que les deux hypothèses sont également désagréables. {O} acquiesce, avec tous ses yeux à la fois, ce qui est impressionnant.", c: [C('Examiner les traces de près', 'n1b', { k: 'traces', p: 1 }), C('Rentrer avec {moi}', 'n1c')] },
    n1c: { a: ['village', 'nuit', 'sleep'], lg: [['ophanim', 'deuxième étoile. 3h13. encore.'], ['ophanim', 'il y a une empreinte dans la cendre du phare éteint.'], ['ophanim', 'elle est à ta pointure. je dis ça, je dis rien.']], lgyou: 1, t: "Tu dors à peine. Au réveil, tu découvres que le monde, lui, n’a pas attendu. Une deuxième étoile s’est éteinte pendant la nuit, et le coupable a eu la courtoisie de laisser une trace : une empreinte de pas dans la cendre du phare. Elle est à ta pointure.\n\nTu n’as jamais mis les pieds dans ce phare. Du moins, tu en es à peu près certain.", c: [C('Examiner l’empreinte', 'n1c', { k: 'empreinte' }), C('Demander à {O} qui était dehors cette nuit', 'n2')] },

    /* ===== NUIT 2 : le village apparaît ===== */
    n2: { ch: 'Acte 1 · Nuit 2 · Les alibis', cost: 3, g: 4, teaser: 'Une empreinte à ta pointure. Quelqu’un veut que tu sois le coupable, ou veut que tu comprennes.', a: ['marche', 'jour', 'idle'], m: ['cat'], lg: [['cat', 'témoins : 233. suspects : 3. coupables : 1, approximativement.'], ['cat', 'j’ai préparé trois entretiens. dans l’ordre que tu veux.'], ['moi', 'Elle a préparé des fiches. Je te préviens, ce n’est pas rassurant.']], t: "==> Interroger.\n\nLe village s’assemble et te regarde avec cette attention polie qu’on réserve aux accusés qui l’ignorent encore. {F} tient le registre des étoiles et des témoins, un carnet par heure. Trois habitants étaient près de la falaise au moment du crime. Interroge-les dans l’ordre que tu veux, puis il faudra un nom. Les noms, ici, ont tendance à coller.", c: [C('Interroger {L}', 'n2L'), C('Interroger {S}', 'n2S'), C('Interroger {C}', 'n2C'), C('Désigner un coupable', 'n2x')] },
    n2L: { a: ['marche', 'jour', 'idle'], m: ['yarn'], t: "{L} fait tourner une bobine de fil d’argent pâle sans te regarder. « Elle était devant ma porte il y a trois nuits, avec un mot. Je ne l’ai pas volée. Je l’ai juste… utilisée. » Il ajoute, très vite, qu’il n’aime pas les enquêtes. Ça, tu peux le vérifier : il pâlit à chaque question.", c: [C('Lire le mot', 'n2L', { k: 'mot' }), C('Demander son alibi', 'n2L', { k: 'al_L' }), C('Revenir', 'n2')] },
    n2S: { a: ['village', 'aube', 'idle'], m: ['narwhal'], t: "{S} te reçoit les yeux mi-clos. « Où étais-je ? Voilà une question sans fond. » Une odeur de cendre froide flotte dans la pièce. Tu aimerais lui faire remarquer que c’est précisément le genre de détail qui vous perd les gens, mais il vient de commencer un long silence philosophique.", c: [C('Regarder ses pattes', 'n2S', { k: 'cendre' }), C('Lui montrer que tu sais, et exiger la vérité', 'n2S', { k: 'al_S', n: ['cendre'], p: 1 }), C('Revenir', 'n2')] },
    n2C: { a: ['village', 'jour', 'action'], m: ['octo'], t: "{C} range ses huit montres, avec la précision d’un horloger. « La première dit vrai : il était 3h13, et elle a sonné deux fois. Le même instant s’est produit deux fois cette nuit. » Il baisse la voix. « Ça n’arrive que dans les boucles. » Tu lui demandes ce qu’est une boucle. Il te répond qu’il aimerait ne pas avoir à le savoir.", c: [C('Noter ce que tu viens d’entendre', 'n2C', { k: 'boucle_h' }), C('Vérifier son alibi', 'n2C', { k: 'al_C' }), C('Revenir', 'n2')] },
    n2x: { a: ['conseil', 'nuit', 'idle'], t: "Le feu du conseil crépite. {L} et {C} ont des alibis solides. {S} cache quelque chose. Et il y a cette empreinte à ta pointure. Tout le village te regarde : qui accuses-tu ?\n\nC’est le genre de moment où l’on regrette de ne pas avoir pris de notes.", c: [C('Accuser {L}', 'n2y', { f: ['acc', 'L'] }), C('Accuser {S}', 'n2y', { f: ['acc', 'S'] }), C('Ne rien affirmer, exiger une veillée', 'n2y', { f: ['acc', '0'], n: ['al_L', 'al_S', 'al_C'] }), C('Te désigner toi-même', 'n2y', { f: ['acc', 'moi'], n: ['empreinte'] })] },
    n2y: { a: ['village', 'nuit', 'idle'], v: { acc: { L: "{L} ne se défend pas. Ses yeux se remplissent d’eau. « Si ça peut vous calmer… » Cette nuit-là, une étoile s’éteint encore. Tu t’es trompé.", S: "{S} sourit tristement. « Mauvaise question, mauvaise réponse. » Il était devant toi quand la troisième étoile s’est éteinte. Tu t’es trompé.", 0: "Tu refuses de désigner un coupable sans preuve. Murmures, puis un silence respectueux. Ce soir, {L} et {S} veillent avec toi.", moi: "Silence. Puis {moi} se place devant toi : « Alors punissez-moi aussi. » Sa patte tremble, sans qu’il sache pourquoi." } }, t: "Une troisième étoile s’éteint à 3h13, dans un claquement sec comme un verre qui se fend. Au matin, la Voûte n’en compte plus que quatre. Et derrière le moulin, dans un vieil atelier condamné, quelqu’un a laissé une porte entrouverte.\n\nUne porte entrouverte, dans une histoire, c’est une invitation. Dans la vie, aussi, mais on y réfléchit moins.", c: [C('Aller à l’atelier abandonné', 'n3')] },

    /* ===== NUIT 3 ===== */
    n3: { ch: 'Acte 1 · Nuit 3 · L’atelier', cost: 4, g: 3, teaser: 'Sept échelles trop courtes. Sept boucles. Et un carnet qui connaît ton écriture.', a: ['atelier', 'aube', 'idle'], m: ['crab', 'giraffe'], t: "==> Entrer dans l’atelier.\n\nL’atelier sent la poussière, la vanille et la peur. Sur un établi, sept échelles de corde, toutes trop courtes, sont alignées. Une huitième place est vide. Au mur, un calendrier : sept cases rayées en rouge, chacune au 10 décembre. Aujourd’hui est entouré.\n\nTu as déjà vu ce calendrier. Dans la chambre de {moi}. Tu n’aimes pas du tout la façon dont ça s’emboîte.", c: [C('Compter les échelles', 'n3', { k: 'sept_echelles' }), C('Fouiller l’établi', 'n3b', { p: 1 })] },
    n3b: { a: ['atelier', 'nuit', 'idle'], t: "Le carnet est écrit à l’encre d’argent, signé d’un seul « J ». Une fois le mot déchiffré, tout s’éclaire : sceller l’île, la fermer pour toujours. Une île scellée ne change plus. Plus d’étoiles perdues, plus de boucles, plus de huitième. Mais plus de vie non plus.\n\nL’auteur veut sceller l’île. Pour la sauver ? Pour l’achever ? Le carnet ne le dit pas. Il laisse une marge, comme si quelqu’un devait y répondre.", c: [C('Retenir le carnet', 'n3b', { k: 'carnet_J' }), C('Lire la dernière entrée', 'n3b', { k: 'derniere', p: 1 }), C('Sortir de l’atelier', 'n3c')] },
    n3c: { a: ['atelier', 'nuit', 'sleep'], m: ['bunny'], t: "Devant l’atelier, {moi} est debout, les yeux ouverts mais vides. Il te regarde sans te voir et murmure : « Plus que quatre. » Puis ses genoux cèdent. À son poignet, le fil d’argent saigne de la lumière.\n\nTu le rattrapes de justesse. Il est léger comme quelqu’un qui a perdu quelque chose.", c: [C('Le porter au dispensaire', 'n4')] },

    /* ===== NUIT 4 ===== */
    n4: { ch: 'Acte 1 · Nuit 4 · La veille', cost: 4, g: 2, teaser: '{moi} marche en dormant. Quelqu’un le tire par le poignet. Cette nuit, tu veilles.', a: ['village', 'aube', 'idle'], m: ['button', 'starfish', 'turtle'], t: "==> Veiller.\n\nAu dispensaire, tout le monde parle bas. Les analyses inquiètent : {moi} s’use sans rien faire, comme une bougie qu’on consumerait à distance. Tu prends conscience que « à distance » est la partie la plus importante de cette phrase.", c: [C('Étudier la carte de {H}', 'n4', { k: 'arc_phare', p: 1 }), C('Faire analyser le fil par Curie', 'n4', { k: 'fil_tendu', p: 2 }), C('Veiller cette nuit', 'n4b')] },
    n4b: { a: ['prairie', 'nuit', 'sleep'], m: ['frog', 'sheep'], t: "Minuit. Tu t’allonges dans l’herbe, un œil sur {moi}. À 3h12, il se lève, le fil d’argent se tend comme une corde de piano et il marche, les yeux fermés. Tu as une seconde pour décider. Tu en prends deux, par principe.", c: [C('Le réveiller en criant', 'n4c', { f: ['cried', 1] }), C('Le suivre sans bruit', 'n4c'), C('Saisir le fil à mains nues', 'n4c', { k: 'voix', n: ['fil_tendu'], p: 2 })] },
    n4c: { a: ['phare', 'nuit', 'action'], m: ['kiwi'], lg: [['j3', 'tu as cru que le phare était éteint ?'], ['j3', 'il ne l’a jamais été. il attendait.'], ['j3', 'monte. et laisse {moi} où il est : je ne le lâcherai pas avant que tu arrives.']], lgyou: 1, v: { cried: { 1: "Ton cri a réveillé {moi}, terrifié, et le fil a claqué : une quatrième étoile s’est éteinte de plus. La Voûte n’en compte plus que deux." } }, t: "Le phare, éteint depuis toujours, s’allume dans la nuit. Tout en haut, quelqu’un manœuvre la grande lampe. La silhouette se retourne et te fait signe, comme on fait signe à quelqu’un qu’on attend depuis longtemps. « Entre. Je t’attendais depuis sept hivers. »\n\nTa poche vibre. Tu n’as pas de poche qui vibre.", c: [C('Gravir le phare', 'n5')] },

    /* ===== NUIT 5 ===== */
    n5: { ch: 'Acte 1 · Nuit 5 · Le phare', cost: 5, g: 1, teaser: 'Une silhouette tient la grande lampe au sommet du phare. Elle connaît ton prénom. Et elle porte ton visage.', a: ['phare', 'nuit', 'idle'], m: ['dalmatian', 'snail', 'llama'], t: "==> Gravir le phare.\n\nAu sommet, une femme se tient au centre d’un cercle de miroirs, la grande lampe entre les mains. De chacun de ses doigts part un fil d’argent. Au bout de chaque fil, un compagnon endormi. Pas seulement {moi} : les dix-huit. Elle lève la tête. La cicatrice au sourcil, la façon de froncer le nez… Elle te ressemble comme un reflet vieilli de vingt ans.\n\nTu cherches quelque chose d’intelligent à dire. Tu n’en trouves pas. C’est normal.", c: [C('« Qui es-tu ? »', 'n5b')] },
    n5b: { a: ['phare', 'nuit', 'idle'], t: "« Joueur 3. Il y en a eu sept avant toi. Chaque boucle, l’un de nous arrive à 23h47, enquête, échoue, et tout recommence. Moi, je suis restée. J’ai appris à tenir les fils des autres. Si on scelle l’île, elle ne recommence plus. Elle ne souffre plus. » Elle te tend ses ciseaux d’argent. « Aide-moi. Ou arrête-moi. »\n\nLes miroirs te renvoient huit versions de toi-même. Aucune ne sourit.", c: [
      C('Refuser et fuir, sans preuve', 'z1'),
      C('Couper le fil de {moi}', 'z2', { n: ['fil_tendu'] }),
      C('Lui prouver que tu sais tout', 'z3', { n: ['carnet_J', 'boucle_h', 'sept_echelles', 'voix'] }),
      C('Appeler les dix-huit à ton secours', 'z4', { a: 6 }),
      C('Tirer sur ton propre fil', 'z5', { q: 'all1', n: ['fibre', 'mot', 'empreinte'] })] },
    z1: { end: 'Fin 1 · Neuvième boucle', a: ['chambre', 'nuit', 'sleep'], lg: [['j3', 'à la prochaine boucle.'], ['j3', 'cette fois, souviens-toi.']], lgyou: 1, t: "Tu cours. Rien ne te retient, sauf le temps. Quand tu atteins le bas de l’escalier, les murs se répètent. La lampe bégaie. 23h47. Tu te réveilles dans ta chambre, un vieux carton de projets sur les genoux. Mais cette fois, tu te souviens. Tout. Et sur ton poignet, un fil d’argent." },
    z2: { end: 'Fin 2 · Le fil coupé', a: ['phare', 'aube', 'sleep'], t: "Le fil casse, dans un son de verre. {moi} s’effondre, libre. Quand il rouvre les yeux, il ne te reconnaît plus : c’est le prix. Joueur 3 s’efface, mais au pied de la lampe, un trou en forme de toi reste béant. La Voûte tient. Pour combien de nuits ?" },
    z3: { end: 'Fin 3 · Face à face', a: ['phare', 'argent', 'happy'], t: "Tu lui racontes les échelles, le carnet, la voix, le 3h13. Ses ciseaux tremblent. « Tu as compris plus vite que moi. » Elle les repose, et d’un geste écarte le cercle de miroirs : derrière, une île identique, mais à l’envers. « L’Envers. Viens voir ce que je n’ai jamais osé regarder seule. »" },
    z4: { end: 'Fin 4 · Les dix-huit', a: ['conseil', 'fete', 'happy'], t: "Un à un, les dix-huit se réveillent. Aucun ne parle. Tous s’approchent, lèvent la main, et au-dessus de chacun une étoile se rallume. Joueur 3 recule, effrayée par ce qu’elle n’avait pas prévu : qu’ils choisissent. « Alors c’est vrai. Ils sont vivants. » Elle ouvre la porte de l’Envers, en tremblant." },
    z5: { end: 'Fin 5 · Le fil de ton poignet', a: ['phare', 'argent', 'idle'], t: "Tu tires sur le fil d’argent de ton propre poignet, celui que tu portais à l’arrivée. À l’autre bout, Joueur 3 manœuvre la lampe… à l’envers. C’est toi qu’elle tient, depuis le début. Elle sourit, épuisée. « Il fallait huit boucles pour que tu le voies. » L’île se retourne comme un gant. À suivre, de l’autre côté." },

    /* ===== ACTE 2 : L'ENVERS ===== */
    sa: { ch: '[S] Acte 2 · L’Envers', cost: 4, teaser: 'Même île, autre côté du miroir. Ici, on lit à rebours, et les habitants portent un fil coupé.', a: ['ile', 'argent', 'idle'], v: { s1: { z1: "Tu te souviens de tout, et c’est neuf. Le fil d’argent sur ton poignet te guide sans que tu le demandes.", z2: "{moi} marche devant toi sans te reconnaître. Son poignet est nu. Tu le suis quand même.", z3: "Joueur 3 marche devant toi sans se retourner. Elle connaît le chemin par cœur.", z4: "Dix-huit silhouettes te suivent, la main levée.", z5: "Ton fil traîne derrière toi comme une queue d’argent, et les habitants s’écartent." } }, t: "==> Traverser.\n\nL’Envers est l’île vue du mauvais côté du miroir : mêmes collines, tout inversé. Les enseignes se lisent à rebours, le soleil se couche à l’est, et chaque habitant porte au poignet un fil coupé. Ils te sourient poliment, comme on sourit à un souvenir.", c: [C('Entrer dans le village', 'sb')] },
    sb: { a: ['village', 'argent', 'idle'], m: ['koala'], t: "Aucun habitant ne se souvient de son nom. Une enfant te tend un dessin : sept silhouettes alignées, toutes avec ton visage, et une huitième sans visage. Elle précise que c’est « pour plus tard ». Elle ne sait pas pour quoi.", c: [C('Prendre le dessin', 'sb', { k: 'dessin' }), C('Interroger l’enfant', 'sb', { k: 'enfant', p: 1 }), C('Monter à la tour', 'sc')] },
    sc: { a: ['tour', 'nuit', 'idle'], t: "Au pied de la tour, une salle ronde dont les murs sont des étagères de bocaux étiquetés de dates. Sept d’entre eux portent ton nom. Chacun contient une boucle : tu peux en ouvrir quelques-uns avant que la porte ne se ferme.", c: [C('Ouvrir la boucle 1', 'sc', { k: 'boucle1', p: 1 }), C('Ouvrir la boucle 3', 'sc', { k: 'boucle3', p: 1 }), C('Ouvrir la boucle 7', 'sc', { k: 'boucle7', p: 2 }), C('Monter retrouver Joueur 3', 'sd')] },
    sd: { ch: 'Acte 2 · La gardienne', cost: 4, teaser: 'Elle sait pourquoi les compagnons existent. Elle attend que tu décides à sa place.', a: ['tour', 'nuit', 'idle'], t: "En haut, Joueur 3 repose sa lampe. « Les dix-huit sont des commencements laissés en plan : un calcul, une chanson, une promesse, un projet… Ici, ils vivent tant que rien n’est fini. Mais ils savent qu’ils sont inachevés, et ça fait mal. Sceller l’île, c’est les libérer… ou les tuer. Je n’ai jamais su. Décide à ma place. »", c: [C('Retenir sa confidence', 'sd', { k: 'ufo' }), C('Descendre prendre ta décision', 'se')] },
    se: { ch: 'Acte 2 · La décision', cost: 5, teaser: 'Sceller, garder, ou défaire. Chaque choix coûte à quelqu’un.', a: ['faille', 'nuit', 'idle'], t: "Au centre de l’Envers, un grand mécanisme à manivelle tient les deux îles ensemble. Un geste suffit : sceller, laisser ouvert, ou tout défaire. Tout le monde attend. {moi} aussi.", c: [
      C('Sceller l’île', 'y1'),
      C('La garder ouverte, avec tes souvenirs', 'y2', { n: ['boucle3'] }),
      C('Défaire ton propre fil', 'y3', { n: ['boucle7', 'boucle1', 'dessin'] }),
      C('Donner ton fil à Joueur 3', 'y4', { nf: ['s1_z3'] }),
      C('Laisser voter les dix-huit', 'y5', { a: 9 }),
      C('Écouter, derrière le miroir', 'y6', { q: 'all2', n: ['ufo', 'enfant', 'newton'] })] },
    y1: { end: 'Fin 1 · Scellée', a: ['ile', 'aube', 'sleep'], t: "Le dernier verrou claque. Tout devient doux, immobile, fini. Les dix-huit s’endorment, enfin au repos. Tu rentres chez toi avec la sensation d’avoir tout réussi. Sur ton étagère, une boîte que tu n’as jamais achetée. Elle respire encore." },
    y2: { end: 'Fin 2 · Œuvre en cours', a: ['ile', 'nuit', 'idle'], t: "Tu laisses l’île ouverte. Les boucles continuent, mais tu les traverses en mémoire. À chaque 23h47, tu te souviens d’un peu plus. Quelqu’un, de l’autre côté du miroir, note chacun de tes choix dans un cahier." },
    y3: { end: 'Fin 3 · Fil perdu', a: ['chambre', 'aube', 'idle'], t: "Tu défais ton fil. Tu rentres chez toi, au matin, dans ta chambre silencieuse. Sur ton poignet, une cicatrice d’argent. Dans ta poche, un bout de fil. Il bouge." },
    y4: { end: 'Fin 4 · Deux mains', a: ['tour', 'argent', 'happy'], t: "Tu lui donnes ton fil. Deux mains manœuvrent la même lampe. Elle te regarde comme on regarde quelqu’un qui a le droit de la juger. « Alors on finit ensemble. » Elle ne dit pas ce que ça veut dire." },
    y5: { end: 'Fin 5 · Le vote', a: ['conseil', 'fete', 'happy'], t: "Dix-huit voix, dix-huit mains levées. Aucun ne vote comme tu le prévoyais. Quelques-uns choisissent d’être finis, d’autres de rester ouverts. L’île se sépare en deux, volontairement, et chacun garde le droit de changer d’avis." },
    y6: { end: 'Fin secrète · La Première Main', a: ['faille', 'argent', 'idle'], lg: [['lecteur', 'bonjour.'], ['lecteur', 'tu m’entends depuis un moment, je crois.'], ['lecteur', 'ne t’arrête pas. pas maintenant.']], lgyou: 1, t: "Tu tends l’oreille. Derrière le miroir, un cliquetis de touches. Ce n’est pas Joueur 3. Ce n’est pas toi. C’est quelqu’un qui te lit, qui écrit ton histoire une phrase à la fois, et qui vient de lever la tête. « Tu n’es pas la première à qui ça arrive. Tu n’es pas la dernière. » À suivre." }
  };

  /* Énigmes : questions sur ce que tu as lu ou déchiffré */
  var Q = {
    p2: ['Souviens-toi du message d’Ophanim ce matin : combien d’étoiles restait-il à la Voûte ?', ['6', 'six'], 'Avant-hier sept, hier soir… un de moins.'],
    n2C: ['Les montres de {C} avancent d’1h13 de l’une à l’autre : 3h13, 4h26, 5h39, 6h52… Quelle heure affiche la cinquième ?', ['8h05', '805', '8 h 05', '8 05'], 'Ajoute 1h13 à 6h52.'],
    n3b: ['La dernière page du carnet ne contient qu’un mot chiffré : TDFMMFS. Chaque lettre a avancé d’un cran. Quel mot ?', ['sceller'], 'On le fait à une lettre, ou à une île, pour la fermer pour toujours.'],
    n5: ['Combien d’échelles trop courtes y avait-il alignées dans l’atelier ?', ['7', 'sept'], 'Une par boucle.'],
    sb: ['Combien de silhouettes l’enfant a-t-elle dessinées, en tout ?', ['8', 'huit'], 'Sept avec ton visage, plus une.'],
    sd: ['Quel mot du carnet signifie fermer l’île pour toujours ?', ['sceller', 'scelle', 'scellement'], 'Il était chiffré avec un cran de décalage.']
  };
  var QS1 = ['p2', 'n2C', 'n3b', 'n5'], QS2 = ['sb', 'sd'];
  var E = {
    p0: 'Sur ta table de nuit, un post-it : « ==> Se lever ».',
    p1: 'Une notification : « Nouvelle session ». Tu ne l’as jamais lancée.',
    p2: 'Au loin, une petite planète verte que personne ne regarde.',
    p3: 'Une boîte étiquetée « INSTALLATION » flotte une seconde, puis tombe.',
    pa: 'Sur ton écran, qui n’existe pas : « Chargement de la session… ».',
    pb: 'Une porte blanche flotte au-dessus de la falaise. Elle disparaît quand tu la regardes.',
    n1: 'Quelqu’un a griffonné « ==> » dans la cendre.',
    n1b: 'La grenouille te fixe, puis regarde ailleurs, puis te fixe. Elle contient peut-être un univers.',
    n1c: 'Une énorme météorite traverse le ciel. Personne ne lève la tête.',
    n2: 'Sur le tableau d’affichage : « Qui a tué le temps ? ».',
    n2L: 'L’étiquette de la bobine : « SBURN-0 ». Ne cherche pas.',
    n2S: '{S} demande ton signe astral. Tu mens. Il le sait.',
    n2C: 'La montre n°8 indique l’heure de la prochaine boucle : jamais.',
    n2x: 'Quelqu’un propose un procès. Un seau est apporté. On le remporte vite.',
    n2y: 'Au loin, un chat jouant du violon. C’est probablement normal.',
    n3: 'Le 13 avril est entouré trois fois sur le calendrier.',
    n3b: 'La page est tachée d’une encre qui n’existe qu’à l’envers.',
    n3c: 'Un message écrit dans la poussière : « Pas de panique, ce n’est qu’une boucle. »',
    n4: '{O} : « Ne regarde pas la lune dorée. Ni la violette. » Il n’y en a qu’une.',
    n4b: 'Une flèche peinte sur le sol : « ==> ».',
    n4c: 'Le phare clignote en morse : « HONK ».',
    n5: 'Une ombre en forme d’as de pique sur le mur.',
    n5b: 'Joueur 3 a un briquet marqué « Hache ». Elle ne le prête jamais.',
    sa: 'Une enseigne : « Terre des Brumes et des Horloges ».',
    sb: 'Une enfant dessine un soleil. Vert.',
    sc: 'Une étagère porte l’étiquette « Sauvegarde automatique (ne pas éteindre) ».',
    sd: 'Joueur 3 boit dans une tasse ornée d’une araignée à huit yeux.',
    se: 'Une manivelle porte le nom « Sburb ». Quelqu’un l’a barré.',
    z1: 'La lampe bégaie : « Veux-tu recommencer ? [O]ui / [N]on / [O]ui ».',
    z2: 'Dans la poussière : le contour d’un casque de jeu vidéo.',
    z3: 'Un losange rouge et un losange noir, côte à côte dans le sable.',
    z4: 'Les dix-huit forment un cercle qui ressemble étrangement à un zodiaque.',
    z5: 'Le trou dans le ciel a la forme d’un « 8 » couché.',
    y1: 'La boîte sur ton étagère porte une étiquette : « Retrouve-moi ».',
    y2: 'Une horloge de grand-père sonne douze fois, treize, quatorze.',
    y3: 'Dans ta poche, le bout de fil dessine un petit « ? ».',
    y4: 'Deux lames croisées : un symbole que tu reconnais sans savoir pourquoi.',
    y5: 'Une urne en forme de bocal. Dessus : « Vote Kiwi, il ment bien ».',
    y6: 'Quelqu’un tape : « Ceci est la dernière page. » Une autre page apparaît.'
  };

  /* ===== MOTEUR ===== */
  var QS = { 1: QS1, 2: QS2 };
  function norm(v) { return String(v).toLowerCase().normalize('NFD').replace(/['’-]/g, ' ').replace(/[^a-z0-9 ]/g, '').trim(); }
  function castId(k) { var a = CAST[k]; return a[0] === B.pal() ? a[1] : a[0]; }
  function txt(t) {
    var me = B.names[B.pal()];
    return String(t).replace(/\{moi\}/g, me).replace(/\{([FLSOGACH])\}/g, function (_, k) { return B.names[castId(k)]; }).replace(/\{n\}/g, me);
  }
  function fresh() { return { at: 'p0', paid: {}, solved: {}, cl: {}, f: {}, ends: [], eggs: [], met: [], helped: {}, love: {}, g: 6, loop: 0, seen: 0, hist: [] }; }
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && N[s.at]) { var d = fresh(); Object.keys(d).forEach(function (k) { if (s[k] === undefined) s[k] = d[k]; }); if (!Array.isArray(s.hist)) s.hist = []; s.hist = s.hist.filter(function (h) { return h && N[h.at]; }); return s; } } catch (e) { /* partie absente */ }
    return fresh();
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* stockage plein */ } }
  function el(tag, text, css) { var e = document.createElement(tag); if (text) e.textContent = text; if (css) e.style.cssText = css; return e; }
  var BTN = 'display:block;width:100%;box-sizing:border-box;margin:10px 0 0;padding:13px 14px;min-height:52px;border-radius:16px;border:2px solid #d9a6c4;background:#fff;color:#3a2a35;font:inherit;font-size:16px;line-height:1.35;text-align:left;cursor:pointer';
  var KIND = { primary: ';background:#d9467a;border-color:#b5305f;color:#fff;font-weight:700;text-align:center', soft: ';background:#fdf1f7;text-align:center', danger: ';border-color:#c53030;color:#9b1c1c;text-align:center', locked: ';background:#f3eaf0;border-style:dashed;color:#6b5a65;cursor:not-allowed' };
  var BOX, SC, BAR, RESET = 0;
  function isS2(id) { return id[0] === 's' || id[0] === 'y'; }
  function mkBtn(box, label, fn, off, kind) { var b = el('button', label, BTN + (off && !kind ? KIND.locked : (KIND[kind] || '') + (off ? ';opacity:.5' : ''))); b.type = 'button'; b.disabled = !!off; b.onclick = fn; box.appendChild(b); return b; }
  function note(box, t) { box.appendChild(el('p', t, 'margin:4px 2px 0;font-size:13.5px;line-height:1.4;opacity:.8')); }
  function injectCss() {
    if (document.getElementById('kx-css')) return;
    var st = el('style'); st.id = 'kx-css';
    st.textContent = '#kxd::backdrop{background:rgba(40,20,35,.55)}#kxd button,.kxs button{touch-action:manipulation;-webkit-tap-highlight-color:transparent}#kxd button:not(:disabled):active,.kxs button:not(:disabled):active{transform:scale(.98)}#kxd button:focus-visible,#kxd input:focus-visible,.kxs button:focus-visible,.kxs input:focus-visible{outline:3px solid #d9467a;outline-offset:2px}';
    document.head.appendChild(st);
  }
  /* Retours en arrière : chaque choix garde une photo de l'état (chemin, drapeaux, étoiles). Dossier, contacts et 🧶 déjà payées restent acquis. */
  function snap(s) { s.hist.push({ at: s.at, f: JSON.parse(JSON.stringify(s.f)), g: s.g }); if (s.hist.length > 40) s.hist.shift(); }
  function back() {
    var s = load(), h = s.hist.pop(); if (!h) return;
    s.at = h.at; s.f = h.f; s.g = h.g; save(s); RESET = 1; draw(BOX, undefined, '↶ Tu es revenue un pas en arrière. Ce que tu as déjà payé reste payé : rien à repayer.');
  }
  function restart(kind) {
    var s = load(), two = isS2(s.at);
    if (kind === 'zero') { s = fresh(); save(s); RESET = 1; draw(BOX, undefined, '🌱 Histoire remise à zéro. Bonne chance !'); return; }
    snap(s); s.f = {}; s.g = 6; s.at = kind === 'prologue' ? 'p0' : (two ? 'sa' : 'pa'); save(s); RESET = 1;
    draw(BOX, undefined, '↺ Tu repars du début. Dossier, contacts et tout ce que tu as payé sont conservés. (↶ pour annuler)');
  }
  function armed(box, label, sure, fn) {
    var b = mkBtn(box, label, function () {
      if (b.dataset.arm) { fn(); return; }
      b.dataset.arm = 1; b.textContent = sure; b.style.cssText = BTN + KIND.danger + ';background:#fdeaea';
      setTimeout(function () { if (b.isConnected && b.dataset.arm) { delete b.dataset.arm; b.textContent = label; b.style.cssText = BTN + KIND.danger; } }, 4500);
    }, false, 'danger');
    return b;
  }
  /* Barre toujours visible : Histoire · Dossier · Contacts · Retour · Options */
  function chrome(view, s) {
    s = s || load(); BAR.textContent = '';
    var nNew = Object.keys(s.cl).length - (s.seen || 0);
    var items = [
      ['story', '📖', 'Histoire', function () { RESET = 1; draw(BOX); }, 0],
      ['dossier', '📁', 'Dossier', function () { RESET = 1; dossier(BOX); }, 0],
      ['contacts', '💬', 'Contacts', function () { RESET = 1; friends(BOX); }, 0],
      ['back', '↶', 'Retour', back, !s.hist.length],
      ['options', '⚙️', 'Options', function () { RESET = 1; options(BOX); }, 0]
    ];
    items.forEach(function (it) {
      var on = it[0] === view, hot = it[0] === 'dossier' && nNew > 0 && !on;
      var b = el('button', '', 'flex:1;min-width:0;min-height:58px;padding:4px 2px;border-radius:14px;border:2px solid ' + (on ? '#b5305f' : hot ? '#e0b34a' : '#d9a6c4') + ';background:' + (on ? '#d9467a' : hot ? '#fff3c4' : '#fff') + ';color:' + (on ? '#fff' : '#3a2a35') + ';font:inherit;font-size:12px;line-height:1.2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;position:relative' + (it[4] ? ';opacity:.4' : ''));
      b.type = 'button'; b.disabled = !!it[4]; b.onclick = it[3]; if (on) b.setAttribute('aria-current', 'page');
      b.appendChild(el('span', it[1], 'font-size:20px;line-height:1')); b.appendChild(el('span', it[2]));
      if (it[0] === 'dossier' && nNew > 0) b.appendChild(el('span', String(nNew), 'position:absolute;top:2px;right:6px;min-width:18px;height:18px;border-radius:9px;background:#d9467a;color:#fff;font-size:11px;line-height:18px;text-align:center'));
      BAR.appendChild(b);
    });
  }
  function options(box) {
    var s = load(), two = isS2(s.at); BOX = box; box.textContent = ''; chrome('options', s);
    box.appendChild(el('h3', '⚙️ Options', 'margin:4px 0 2px'));
    note(box, 'Coincée ? Choisis comment repartir. Les 🧶 déjà dépensées ne sont jamais rendues, mais ce qui est payé reste payé.');
    box.appendChild(el('h4', 'Revenir en arrière', 'margin:16px 0 0'));
    mkBtn(box, '↶ Revenir d’un pas' + (s.hist.length ? '  (' + s.hist.length + ' possible' + (s.hist.length > 1 ? 's' : '') + ')' : ''), back, !s.hist.length, 'soft');
    note(box, 'Défait ton dernier choix. Tu peux le faire plusieurs fois de suite.');
    box.appendChild(el('h4', 'Refaire', 'margin:18px 0 0'));
    mkBtn(box, two ? '↺ Reprendre l’Envers au début' : '↺ Reprendre l’enquête au début', function () { restart('start'); }, false, 'primary');
    note(box, 'Ton chemin repart du début, mais tu gardes ton dossier, tes contacts, tes fins et tout ce que tu as déjà payé. Tu peux annuler avec ↶.');
    if (!two) { mkBtn(box, '⏮ Revoir le prologue', function () { restart('prologue'); }, false, 'soft'); note(box, 'Retour tout au début, avec ton compagnon. Rien n’est perdu.'); }
    box.appendChild(el('h4', 'Tout effacer', 'margin:18px 0 0'));
    armed(box, '🗑️ Tout effacer et recommencer à zéro', '⚠️ Appuie encore pour confirmer', function () { restart('zero'); });
    note(box, 'Efface dossier, contacts, fins et progression. Les 🧶 déjà dépensées ne reviennent pas.');
  }

  function picture(at) {
    var a = N[at].a || ['prairie', 'jour', 'idle'], id = B.pal();
    var box = el('div', '', 'position:relative;height:210px;border-radius:18px;overflow:hidden;margin:0 0 10px');
    box.innerHTML = landscape(a[0], a[1]);
    box.firstChild.setAttribute('aria-hidden', 'true'); box.firstChild.style.display = 'block';
    var photo = el('img', '', 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover'); photo.alt = ''; photo.onerror = function () { photo.remove(); }; photo.src = 'assets/histoire/' + at + '.jpg'; box.appendChild(photo);
    var img = el('img', '', 'position:absolute;left:50%;bottom:4px;transform:translateX(-50%);height:130px'); img.alt = B.names[id]; img.onerror = function () { img.remove(); };
    img.src = 'assets/companion/' + id + '-' + a[2] + '.png'; box.appendChild(img);
    return box;
  }
  function card(id, text) {
    var row = el('div', '', 'display:flex;gap:10px;align-items:center;background:#fff;border-radius:16px;padding:8px;margin:8px 0');
    var img = el('img', '', 'width:64px;height:64px;object-fit:contain;flex:none'); img.alt = ''; img.onerror = function () { img.replaceWith(el('span', '🧶', 'font-size:36px;width:64px;text-align:center;flex:none')); };
    img.src = 'assets/companion/' + id + '-' + (id === B.pal() ? 'happy' : 'idle') + '.png';
    row.appendChild(img); row.appendChild(el('span', B.names[id] + ' : ' + text)); return row;
  }
  /* Messagerie : une couleur par personnage, aucune particularité d'écriture */
  var COL = { moi: '#d9467a', toi: '#2f7d6d', ophanim: '#6a4fb3', cat: '#2f8f4e', yarn: '#c2562d', narwhal: '#2b6cb0', octo: '#a0275c', giraffe: '#b7791f', turtle: '#3b7a57', frog: '#2f855a', sheep: '#718096', crab: '#c53030', snail: '#7b5e3a', llama: '#9c4221', starfish: '#d53f8c', dalmatian: '#4a5568', koala: '#4c51bf', kiwi: '#68870f', button: '#97266d', bunny: '#d9467a', j3: '#c0392b', lecteur: '#111111' };
  function who(k) {
    if (k === 'toi') return { id: 'toi', name: 'toi', tag: 'TOI' };
    if (k === 'j3') return { id: 'j3', name: 'gardienneDuPhare', tag: 'GP' };
    if (k === 'lecteur') return { id: 'lecteur', name: 'lecteur', tag: 'LE' };
    var id = k === 'moi' ? B.pal() : /^[A-Z]$/.test(k) ? castId(k) : k, nm = B.names[id] || id;
    return { id: k === 'moi' ? 'moi' : id, name: nm, tag: nm.slice(0, 2).toUpperCase() };
  }
  function chat(box, lg, you) {
    var w = el('div', '', 'background:#fff;border:2px solid #d9a6c4;border-radius:12px;padding:10px;margin:10px 0;font:14px/1.5 ui-monospace,Menlo,Consolas,monospace'), a = who(lg[0][0]), b = lg.map(function (l) { return who(l[0]); }).filter(function (x) { return x.id !== a.id; })[0];
    function tag(x) { return '' + x.name + ' [' + x.tag + ']'; }
    w.appendChild(el('div', '— ' + tag(a) + ' a commencé à ' + (you ? 'te harceler' : b ? 'harceler ' + tag(b) : 'écrire') + ' —', 'color:' + (COL[a.id] || '#555') + ';font-weight:700;margin-bottom:6px'));
    lg.forEach(function (l) { var x = who(l[0]), r = el('div', '', 'color:' + (COL[x.id] || '#555')); r.appendChild(el('b', x.tag + ' : ')); r.appendChild(document.createTextNode(txt(l[1]))); w.appendChild(r); });
    box.appendChild(w);
  }
  function role(m) { return /^[A-Z]$/.test(m) ? castId(m) : m; }

  function dossier(box) {
    var s = load(); s.seen = Object.keys(s.cl).length; save(s);
    var cats = [['T', '🗣️ Témoignages'], ['O', '🔍 Objets'], ['L', '📍 Lieux'], ['S', '🕳️ Secrets']], n = Object.keys(s.cl).length;
    BOX = box; box.textContent = ''; chrome('dossier', s);
    box.appendChild(el('h3', '📁 Dossier · ' + n + '/' + Object.keys(CL).length + ' preuves', 'margin:10px 0 4px'));
    if (!n) box.appendChild(el('p', 'Rien pour l’instant. Cherche, interroge, recoupe.'));
    cats.forEach(function (c) {
      var ks = Object.keys(s.cl).filter(function (k) { return CL[k] && CL[k][0] === c[0]; });
      if (!ks.length) return;
      box.appendChild(el('h4', c[1], 'margin:12px 0 4px'));
      ks.forEach(function (k) { var d = el('div', '', 'background:#fff;border-radius:12px;padding:8px 10px;margin:6px 0'); d.appendChild(el('b', txt(CL[k][1]))); d.appendChild(el('div', txt(CL[k][2]), 'font-size:14px;margin-top:2px')); box.appendChild(d); });
    });
  }
  function secret(box, id) {
    var v = PRIVE[id], scene = el('div', '', 'position:relative;height:210px;border-radius:18px;overflow:hidden');
    BOX = box; box.textContent = ''; chrome('contacts');
    scene.innerHTML = landscape(v[0], v[1]);
    var img = el('img', '', 'position:absolute;left:50%;bottom:4px;transform:translateX(-50%);height:130px'); img.alt = B.names[id]; img.onerror = function () { img.remove(); }; img.src = 'assets/companion/' + id + '-happy.png'; scene.appendChild(img);
    box.appendChild(el('h3', '💞 Confidence · ' + B.names[id])); box.appendChild(scene);
    box.appendChild(el('p', v[2].replace(/\{n\}/g, B.names[id]), 'line-height:1.5'));
    mkBtn(box, '← Contacts', function () { friends(box); }, false, 'soft');
  }
  function friends(box) {
    var s = load(), me = B.pal(), ids = [me].concat(Object.keys(QUEST).filter(function (k) { return k !== 'moi' && k !== me; }));
    BOX = box; box.textContent = ''; chrome('contacts', s);
    box.appendChild(el('p', '🧶 ' + B.pel() + '  ·  💬 ' + s.met.length + '/18  ·  🤝 ' + Object.keys(s.helped).length + ' confidences', 'font-weight:700'));
    ids.forEach(function (id) {
      if (s.met.indexOf(id) < 0) return;
      var q = id === me ? QUEST.moi : QUEST[id], upset = s.f.acc && CAST[s.f.acc] && castId(s.f.acc) === id && !s.f.sorry, lv = s.love[id] || 0, hearts = (s.helped[id] ? 1 : 0) + lv;
      box.appendChild(card(id, '💗'.repeat(hearts) + '🤍'.repeat(3 - hearts) + ' ' + (s.helped[id] && !upset ? '« ' + txt(q[2]) + ' »' : upset ? '💔 te boude.' : '« ' + (LINES[id] || LINES.bunny) + ' »')));
      if (upset) mkBtn(box, 'S’excuser · 2 🧶', function () { if (!B.spend(2)) return; s.f.sorry = 1; save(s); friends(box); }, B.pel() < 2);
      else if (!s.helped[id]) mkBtn(box, q[0] + ' · ' + q[1] + ' 🧶', function () { if (!B.spend(q[1])) return; s.helped[id] = 1; if (q[3]) s.cl[q[3]] = 1; save(s); friends(box); }, B.pel() < q[1]);
      else if (lv < 2) mkBtn(box, STEPS[lv][0] + ' · ' + STEPS[lv][1] + ' 🧶', function () { if (!B.spend(STEPS[lv][1])) return; s.love[id] = lv + 1; save(s); if (lv) secret(box, id); else friends(box); }, B.pel() < STEPS[lv][1]);
      else mkBtn(box, '💞 Revoir la confidence', function () { secret(box, id); });
    });
    if (s.met.length < 18) box.appendChild(el('p', '❔ ' + (18 - s.met.length) + ' personnages à rencontrer en avançant.'));
  }

  function draw(box, msg, info) {
    var s = load(), n = N[s.at], two = isS2(s.at);
    if (s.met.indexOf(B.pal()) < 0) s.met.push(B.pal());
    if (n.g !== undefined && s.g !== n.g) s.g = n.g;
    var won = QS[two ? 2 : 1].filter(function (k) { return s.solved[k] === 1; }).length, aided = Object.keys(s.helped).length;
    var ends = s.ends.filter(function (k) { return (k[0] === 'y') === two; }).length;
    BOX = box; if (RESET && SC) { SC.scrollTop = 0; RESET = 0; }
    box.textContent = '';
    var top = el('p', '🧶 ' + B.pel() + '  ·  📁 ' + Object.keys(s.cl).length + '  ·  🏁 ' + ends + '/' + (two ? 6 : 5) + '  ·  🥚 ' + s.eggs.length + '/' + (Object.keys(E).length + 1), 'margin:0 0 8px;font-weight:700;font-size:14px;background:#fff;border-radius:999px;padding:7px 14px;display:inline-block');
    box.appendChild(top);
    if (info) { var inf = el('div', info, 'background:#e8f1ff;border-radius:12px;padding:10px 12px;margin:0 0 10px;font-size:14px;line-height:1.45'); inf.setAttribute('role', 'status'); box.appendChild(inf); }
    if (!two && s.at[0] !== 'p') box.appendChild(el('p', '🌌 Étoiles de la Voûte : ' + '✦'.repeat(s.g) + '✧'.repeat(8 - s.g), 'margin:0 0 8px;font-weight:700;color:#8a3f66'));
    chrome('story', s);
    function pay(key, price) { if (!price || s.paid[key]) return true; if (!B.spend(price)) return false; s.paid[key] = 1; return true; }
    function egg(id, text) {
      if (s.eggs.indexOf(id) < 0) { s.eggs.push(id); save(s); top.textContent = top.textContent.replace(/🥚 \d+/, '🥚 ' + s.eggs.length); }
      var p = el('p', '🥚 ' + text, 'background:#e6f7e0;padding:8px;border-radius:10px'); p.setAttribute('role', 'status'); return p;
    }
    if (!Object.keys(s.cl).length && ['pa', 'pb', 'pc', 'n1'].indexOf(s.at) >= 0) box.appendChild(el('p', '💡 Mode d’emploi : tu es un détective. Chaque indice trouvé s’ajoute au 📁 Dossier (bouton en haut) : relis-le souvent. Certains choix se déverrouillent (🔒) quand tu as la bonne preuve.', 'background:#e8f1ff;padding:10px;border-radius:12px;font-size:14px;line-height:1.45'));
    if (n.ch) box.appendChild(el('h3', txt(n.ch), 'margin:10px 0 8px;font-size:20px'));
    if (n.cost && !s.paid[s.at]) {
      if (n.teaser) box.appendChild(el('p', '« ' + txt(n.teaser) + ' »', 'font-style:italic;line-height:1.5'));
      mkBtn(box, 'Lire la suite · ' + n.cost + ' 🧶', function () { pay(s.at, n.cost); save(s); draw(box); }, B.pel() < n.cost);
      if (B.pel() < n.cost) box.appendChild(el('p', 'Tricote encore : 10 rangs = 1 pelote, et chaque niveau en donne 5.'));
      return;
    }
    box.appendChild(picture(s.at));
    if (E[s.at]) {
      var spot = el('button', '✨', 'display:block;margin:0 0 0 auto;border:0;background:none;cursor:pointer;font-size:18px'); spot.type = 'button'; spot.setAttribute('aria-label', 'Quelque chose brille');
      var at = s.at; spot.onclick = function () { spot.replaceWith(egg(at, txt(E[at]))); }; box.appendChild(spot);
    }
    if (msg && CL[msg]) { var nb = el('div', '', 'background:#fff3c4;padding:10px;border-radius:12px;margin:8px 0;line-height:1.45'); nb.setAttribute('role', 'status'); nb.appendChild(el('b', '🔎 Nouvel indice : ' + txt(CL[msg][1]))); nb.appendChild(el('div', txt(CL[msg][2]), 'margin-top:4px')); nb.appendChild(el('small', 'Il est ajouté à ton 📁 Dossier (bouton en haut), où tu retrouves tous tes indices.', 'display:block;margin-top:6px;opacity:.75')); box.appendChild(nb); }
    var q = Q[s.at];
    if (q && !s.solved[s.at]) {
      box.appendChild(el('p', '🧩 ' + txt(q[0]), 'font-weight:700;line-height:1.5'));
      var inp = el('input', '', BTN); inp.setAttribute('aria-label', 'Ta réponse'); inp.placeholder = 'Ta réponse…'; box.appendChild(inp);
      var no = el('p'); no.setAttribute('role', 'status');
      mkBtn(box, 'Valider', function () {
        if (inp.value.trim() === '413') { no.textContent = ''; no.appendChild(egg('413', 'Tu connais le nombre. Joyeux anniversaire à quelqu’un, quelque part. ==>')); return; }
        var said = ' ' + norm(inp.value) + ' ';
        if (!q[1].some(function (r) { return said.indexOf(' ' + norm(txt(r)) + ' ') >= 0; })) { no.textContent = 'Pas encore… relis ce que tu sais 🤔'; return; }
        s.solved[s.at] = 1; save(s); draw(box);
      });
      var hk = 'h' + s.at, sk = 'k' + s.at;
      if (s.paid[hk]) box.appendChild(el('p', '💡 ' + txt(q[2]))); else mkBtn(box, 'Indice · 1 🧶', function () { if (pay(hk, 1)) { save(s); draw(box); } }, B.pel() < 1);
      mkBtn(box, 'Passer · 2 🧶 (ne compte pas comme résolue)', function () { if (pay(sk, 2)) { s.solved[s.at] = 2; save(s); draw(box); } }, B.pel() < 2);
      box.appendChild(no);
      return;
    }
    if (n.lg && n.lgb) chat(box, n.lg, n.lgyou);
    box.appendChild(el('p', txt(n.t), 'line-height:1.65;font-size:16.5px;white-space:pre-line'));
    if (n.lg && !n.lgb) chat(box, n.lg, n.lgyou);
    Object.keys(n.v || {}).forEach(function (k) { var tx = n.v[k][s.f[k]]; if (tx) box.appendChild(el('p', txt(tx), 'font-style:italic;color:#8a3f66;line-height:1.5')); });
    (n.m || []).forEach(function (m) { var id = role(m); if (s.met.indexOf(id) < 0) { s.met.push(id); save(s); } box.appendChild(card(id, '« ' + (LINES[id] || '…') + ' »')); });
    var shown = 0, avail = 0, anyMiss = false;
    if ((n.c || []).length && !n.end) box.appendChild(el('div', 'Que fais-tu ?', 'margin:18px 0 0;font-weight:700;color:#8a3f66;font-size:13px;text-transform:uppercase;letter-spacing:.05em'));
    (n.c || []).forEach(function (c) {
      if (c.to === s.at && c.k && s.cl[c.k]) return;
      if (c.nf && !c.nf.every(function (f) { return s.f[f]; })) return;
      var miss = (c.n || []).filter(function (k) { return !s.cl[k]; }).length, price = s.paid[s.at + c.l] ? 0 : c.p || 0;
      var locked = miss || (c.q && c.q === 'all1' && won < QS1.length) || (c.q && c.q === 'all2' && won < QS2.length) || (c.a && aided < c.a) || B.pel() < price;
      var label = '==> ' + txt(c.l) + (price ? ' · ' + price + ' 🧶' : '') + (miss ? '  🔒 Preuve' + (miss > 1 ? 's' : '') + ' : ' + (c.n || []).filter(function (k) { return !s.cl[k]; }).map(function (k) { return '« ' + txt(CL[k][1]) + ' »'; }).join(', ') : '') + (c.a && aided < c.a ? '  🔒 ' + c.a + ' confidences' : '') + (c.q && locked && !miss ? '  🔒 énigmes' : '');
      shown++; if (!locked) avail++; if (miss) anyMiss = true;
      mkBtn(box, label, function () {
        if (!pay(s.at + c.l, price)) return;
        snap(s); RESET = 1;
        var found = '';
        if (c.k && CL[c.k] && !s.cl[c.k]) { s.cl[c.k] = 1; found = c.k; }
        if (c.f) s.f[c.f[0]] = c.f[1];
        if (c.to[0] === 'z') { s.f.s1 = c.to; s.f['s1_' + c.to] = 1; }
        if (N[c.to].end && s.ends.indexOf(c.to) < 0) s.ends.push(c.to);
        s.at = c.to; save(s); draw(box, found);
      }, locked);
    });
    if (shown && !avail && !n.end) {
      var hp = el('div', '', 'background:#fff3c4;border:2px solid #e0b34a;border-radius:16px;padding:12px 14px;margin:16px 0 0;line-height:1.45');
      hp.appendChild(el('b', '🧭 Tu es bloquée ?'));
      hp.appendChild(el('p', anyMiss ? 'Il te manque des preuves. Relis ton 📁 Dossier, parle aux personnages dans 💬 Contacts (leurs confidences donnent des indices), ou reviens en arrière pour prendre un autre chemin.' : 'Il te manque des 🧶 ou des énigmes résolues. Tricote encore (10 rangs = 1 pelote), ou reviens en arrière.', 'margin:6px 0 0;font-size:14.5px'));
      box.appendChild(hp);
      mkBtn(box, '↶ Revenir d’un pas', back, !s.hist.length, 'soft');
      mkBtn(box, '⚙️ Voir toutes les options (refaire…)', function () { RESET = 1; options(box); }, false, 'soft');
    }
    if (n.end) {
      box.appendChild(el('p', n.end, 'font-weight:700;text-align:center;margin-top:16px;font-size:17px;line-height:1.5'));
      function leave(fn) { return function () { snap(s); fn(); save(s); RESET = 1; draw(box); }; }
      if (s.at === 'z1') mkBtn(box, '▶ Reprendre à 23h47 (boucle ' + (s.loop + 9) + ')', leave(function () { s.loop++; s.f = {}; s.g = 6; s.at = 'pa'; }), false, 'primary');
      else if (!two) mkBtn(box, '▶ Passer à l’Envers', leave(function () { s.at = 'sa'; }), false, 'primary');
      mkBtn(box, two ? '↺ Rejouer la décision' : '↺ Rejouer l’enquête (ton dossier est conservé)', leave(function () { if (two) s.at = 'se'; else { s.f = {}; s.g = 6; s.at = 'pa'; } }), false, 'soft');
      if (two) mkBtn(box, 'Revenir à l’enquête', leave(function () { s.f = {}; s.g = 6; s.at = 'pa'; }), false, 'soft');
      mkBtn(box, '↶ Revenir d’un pas (changer mon dernier choix)', back, !s.hist.length, 'soft');
    }
  }
  /* Patch 198 : kxStory(bridge, mount). Sans `mount` : fenêtre modale comme avant. Avec `mount` (un élément positionné, de hauteur définie) : l'histoire s'affiche directement dedans (ex. plein écran du Sprint), sans bouton Fermer. */
  window.kxStory = function (bridge, mount) {
    B = bridge; injectCss();
    if (mount) {
      mount.textContent = '';
      var w = el('div', '', 'position:absolute;inset:0;display:flex;flex-direction:column;min-height:0;background:#fdf1f7;color:#3a2a35;font-size:16px;line-height:1.4;text-align:left;border-radius:18px;overflow:hidden');
      w.className = 'kxs';
      BAR = el('div', '', 'flex:none;display:flex;gap:6px;padding:8px 8px 8px;border-bottom:2px solid #f0d3e3');
      SC = el('div', '', 'flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:12px 14px 20px');
      var bx = el('div'); BOX = bx; SC.appendChild(bx);
      w.appendChild(BAR); w.appendChild(SC); mount.appendChild(w); draw(bx);
      return;
    }
    var d = el('dialog', '', 'width:min(480px,94vw);max-width:none;max-height:92dvh;border:0;border-radius:22px;padding:0;background:#fdf1f7;color:#3a2a35;font-size:16px;overflow:hidden');
    d.id = 'kxd'; d.setAttribute('aria-label', 'Le Fil manquant');
    var wrap = el('div', '', 'display:flex;flex-direction:column;max-height:92dvh');
    var head = el('div', '', 'flex:none;display:flex;align-items:center;gap:10px;padding:12px 12px 8px 18px');
    head.appendChild(el('h2', '📖 Le Fil manquant', 'margin:0;flex:1;font-size:19px'));
    var x = el('button', '✕ Fermer', 'min-height:44px;padding:0 14px;border:2px solid #d9a6c4;border-radius:999px;background:#fff;cursor:pointer;color:inherit;font:inherit;font-size:14px'); x.type = 'button'; x.onclick = function () { d.close(); };
    head.appendChild(x);
    BAR = el('div', '', 'flex:none;display:flex;gap:6px;padding:0 12px 10px;border-bottom:2px solid #f0d3e3');
    SC = el('div', '', 'flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:12px 18px calc(24px + env(safe-area-inset-bottom,0px))');
    var box = el('div'); BOX = box; SC.appendChild(box);
    wrap.appendChild(head); wrap.appendChild(BAR); wrap.appendChild(SC); d.appendChild(wrap);
    d.onclose = function () { d.remove(); };
    document.body.appendChild(d); draw(box); d.showModal();
  };
})();
