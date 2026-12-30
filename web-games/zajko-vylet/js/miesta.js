// Les lieux : position en metres (x vers l'est, z vers le sud, origine au chateau), rayon, slovaque, francais, replique.
const h = (a, b) => [(2 * a - 2080) * 1.56711, (2 * b - 900) * 1.56711];
export const PLACES = [
  { id: 'hrad', p: [2, 12], r: 34, sk: 'Spišský hrad', fr: 'le château de Spiš', who: 'andrea-bravo', line: ['Konečne sme na hrade!', 'Enfin, on est au château !'] },
  { id: 'luka', p: h(1115, 455), r: 45, sk: 'Lúka pod hradom', fr: 'la prairie sous le château', who: 'andrea-content', line: ['Pozri, aký výhľad!', 'Regarde, quelle vue !'] },
  { id: 'kapitula', p: h(386, 420), r: 60, sk: 'Spišská Kapitula', fr: 'la cité des chanoines', who: 'andrea-think', line: ['Dve veže, jedna katedrála.', 'Deux tours, une cathédrale.'] },
  { id: 'podhradie', p: h(657, 418), r: 60, sk: 'Spišské Podhradie', fr: 'le bourg au pied du château', who: 'gab-content', line: ['Kde zaparkujeme?', 'On se gare où ?'] },
  { id: 'zehra', p: h(1592, 1185), r: 80, sk: 'Žehra', fr: 'le village et son église blanche', who: 'andrea-content', line: ['Ten kostolík má na veži cibuľu!', 'Cette petite église a un oignon sur le clocher !'] },
  { id: 'kastiel', p: h(1383, 812), r: 60, sk: 'Kaštieľ Hodkovce', fr: 'le manoir de Hodkovce', who: 'andrea-think', line: ['Kaštieľ! Tu by sa mi páčilo bývať.', 'Un manoir ! J’aimerais bien habiter ici.'] },
  { id: 'drevenik', p: h(1160, 1076), r: 60, sk: 'Dreveník', fr: 'le plateau de travertin', who: 'gab-content', line: ['Pozor, skaly!', 'Attention, les rochers !'] },
  { id: 'sobotisko', p: h(1435, 455), r: 75, sk: 'Sobotisko', fr: 'la colline d’en face', who: 'andrea-bravo', line: ['Odtiaľto vidno celý Spiš.', 'D’ici, on voit tout le Spiš.'] },
  { id: 'hora', p: h(185, 290), r: 70, sk: 'Pažica', fr: 'la colline au-dessus de Kapitula', who: 'gab-bravo', line: ['Autom až na kopec!', 'En voiture jusqu’en haut de la colline !'] },
  { id: 'lom', p: h(1088, 760), r: 60, sk: 'Lom', fr: 'la carrière de travertin', who: 'gab-bravo', line: ['To je obrovské pieskovisko!', 'C’est un énorme bac à sable !'] },
  { id: 'stanica', p: h(744, 590), r: 45, sk: 'Stanica', fr: 'la gare', who: 'gab-content', line: ['Vlak mešká. Ešte že máme auto!', 'Le train est en retard. Heureusement qu’on a la voiture !'] },
  { id: 'studenec', p: h(990, 118), r: 60, sk: 'Studenec', fr: 'le village au nord', who: 'andrea-think', line: ['Dáme si prestávku?', 'On fait une pause ?'] },
];
export const CHAT = [['gab-content', 'Kam teraz?', 'On va où, maintenant ?'], ['andrea-content', 'Nikam sa neponáhľame.', 'On n’est pas pressés.'], ['gab-bravo', 'Milujem poľné cesty!', 'J’adore les chemins de terre !'], ['andrea-think', 'Hrad vidno odvšadiaľ.', 'On voit le château de partout.'], ['andrea-content', 'Tu je krásne ticho.', 'Il y a un beau silence, ici.']];
export const TRAIN = ['andrea-think', 'Gabi, stojíme na koľajniciach!', 'Gab, on est arrêtés sur les rails !'];
export const SHEEP = ['andrea-think', 'Pomaly, ovce!', 'Doucement, des moutons !'], BALE = ['gab-bravo', 'Ups, to bolo seno.', 'Oups, c’était du foin.'], CRASH = ['andrea-think', 'Au! Dávaj pozor!', 'Aïe ! Fais attention !'], FIELD = ['andrea-think', 'Gabi, toto nie je cesta.', 'Gab, ça, ce n’est pas une route.'], EDGE = ['andrea-think', 'Tu mapa končí. Otočme sa!', 'La carte s’arrête ici. Faisons demi-tour !'], STEEP = ['andrea-think', 'Je to príliš strmé!', 'C’est trop raide !'], SYSLE = ['andrea-content', 'Pozri, sysle!', 'Regarde, des sousliks !'], FENCE = ['andrea-think', 'Gabi, ten plot tam stál!', 'Gab, cette clôture était là avant toi !'], SHOTS = ['andrea-bravo', 'Úsmev!', 'Souriez !'];
