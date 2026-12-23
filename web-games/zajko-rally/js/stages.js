// Les speciales. Une speciale = une route (segments), des reperes reels et son decor.
// Segment : [longueur en m, virage en degres (positif = gauche), pente en %]. Cap de depart : est ; le nord est a gauche.
export const STAGES = [{
  id: 'tatry', name: 'Cesta slobody', region: 'Vysoké Tatry', from: 'Štrbské Pleso', to: 'Tatranská Lomnica',
  heading: 0, turnSky: .8,   // licence artistique : les Tatras sont tournees vers l'est, pour les avoir devant soi
  gold: 135, silver: 160,
  segs: [
    [170, 0, 0], [140, -25, 3], [100, 55, 4], [90, 0, 2], [85, -88, 0], [130, 0, 7], [110, 70, -6], [130, -60, -4],
    [170, 0, 0], [80, 155, 6], [120, 0, 8], [84, -160, 6], [140, 0, 3], [120, 35, 0], [110, -50, -3], [70, 45, 5],
    [60, 0, 9], [200, 0, -8], [75, -75, -6], [95, 95, -5], [110, 0, -2], [150, -40, 0], [160, 60, 2],
    [280, 0, 0], [66, -85, -3], [75, 78, 2], [70, 0, 9], [150, 0, -7], [120, 50, -4], [90, -70, -2], [150, 45, 0],
    [260, 0, 0],
  ],
  // reperes reels, dans l'ordre de la vraie route : s (m), d (m, positif = gauche / nord), nom affiche
  places: [
    { s: 40, sk: 'Štrbské Pleso', fr: 'le lac de Štrba, 1 346 m' },
    { s: 1500, sk: 'Vyšné Hágy', fr: 'le grand sanatorium blanc' },
    { s: 2790, sk: 'Starý Smokovec', fr: 'le Grandhotel et le funiculaire' },
    { s: 3560, sk: 'Tatranská Lomnica', fr: 'au pied du Lomnický štít' },
  ],
  lake: { s: 190, d: 112, r: 88 },
  landmarks: [
    { art: 'patria', s: 330, d: 185, w: 62 }, { art: 'mostiky', s: 215, d: 232, w: 74 },
    { art: 'chata', s: 1090, d: 26, w: 15 }, { art: 'chata', s: 2260, d: -24, w: 15 },
    { art: 'hagy', s: 1560, d: 70, w: 60 },
    { art: 'grandhotel', s: 2900, d: 42, w: 46 }, { art: 'elektricka', s: 2790, d: -17, w: 24 }, { art: 'lanovka', s: 2965, d: 24, w: 18 },
    { art: 'kabinka', s: 3640, d: 34, w: 17, y: 9 }, { art: 'praha', s: 3790, d: 75, w: 52 },
  ],
  // portions ouvertes (prairies) : peu d'arbres, pour voir la montagne
  open: [[0, 330], [780, 1000], [1430, 1660], [1960, 2140], [2660, 3010], [3080, 3300], [3520, 3900]],
}];
