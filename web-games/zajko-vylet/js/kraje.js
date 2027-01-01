// Les coins de Slovaquie : ou sont les donnees, d'ou l'on part, ce qu'on y trouve et ce qu'on y dit.
import { PLACES as SPIS, CHAT as SPIS_CHAT } from './miesta.js';
import { buildBojnice } from './bojnice.js';
import { buildPresov } from './presov.js';
import { buildCity } from './mesto.js';
import { buildBratislava } from './bratislava.js';
import { buildTrencin } from './trencin.js';
import { buildOrava, oravaTextures } from './orava.js';
import { buildSaintMarc, buildPontrieux } from './bretagne.js';
import { buildLyon } from './lyon.js';

const KE = [
  { id: 'dom', p: [-32, 38], r: 30, sk: 'Dóm svätej Alžbety', fr: 'la cathédrale Sainte-Élisabeth', who: 'andrea-bravo', line: ['Najväčší kostol na Slovensku!', 'La plus grande église de Slovaquie !'] },
  { id: 'fontana', p: [-22, -62], r: 24, sk: 'Spievajúca fontána', fr: 'la fontaine chantante', who: 'gab-bravo', line: ['Počúvaj, voda tancuje!', 'Écoute, l’eau danse !'] },
  { id: 'divadlo', p: [-50, -88], r: 20, sk: 'Štátne divadlo', fr: 'le théâtre d’État', who: 'andrea-think', line: ['Čo dnes hrajú?', 'Qu’est-ce qu’on joue, aujourd’hui ?'] },
  { id: 'urban', p: [22, 6], r: 17, sk: 'Urbanova veža', fr: 'la tour Saint-Urbain', who: 'gab-content', line: ['Tá veža mala obrovský zvon.', 'Cette tour avait une énorme cloche.'] },
  { id: 'brana', p: [82, 226], r: 30, sk: 'Dolná brána', fr: 'la porte basse', who: 'gab-content', line: ['Tu sa vchádzalo do mesta.', 'C’est par ici qu’on entrait en ville.'] },
  { id: 'remesla', p: [150, -222], r: 34, sk: 'Ulička remesiel', fr: 'la ruelle des artisans', who: 'andrea-content', line: ['Tu pracovali hrnčiari.', 'Ici travaillaient les potiers.'] },
  { id: 'jakab', p: [335, -115], r: 34, sk: 'Jakabov palác', fr: 'le palais Jakab', who: 'andrea-think', line: ['Vyzerá ako malý hrad.', 'On dirait un petit château.'] },
  { id: 'park', p: [470, -205], r: 50, sk: 'Mestský park', fr: 'le parc municipal', who: 'gab-bravo', line: ['Dáme si zmrzlinu?', 'On se prend une glace ?'] },
  { id: 'stanica', p: [600, -150], r: 50, sk: 'Železničná stanica', fr: 'la gare', who: 'gab-content', line: ['Odtiaľto ide vlak do Bratislavy.', 'D’ici, il y a un train pour Bratislava.'] },
  { id: 'maraton', p: [-290, -712], r: 55, sk: 'Námestie Maratónu mieru', fr: 'la place du Marathon de la paix', who: 'gab-bravo', line: ['Tu sa beží najstarší maratón v Európe!', 'C’est ici que se court le plus vieux marathon d’Europe !'] },
  { id: 'domin', p: [-262, -38], r: 38, sk: 'Dominikánske námestie', fr: 'la place des Dominicains, et son marché', who: 'andrea-content', line: ['Kúpime čerstvé jablká?', 'On achète des pommes fraîches ?'] },
  { id: 'aupark', p: [205, 385], r: 55, sk: 'Námestie osloboditeľov', fr: 'la place des Libérateurs', who: 'andrea-think', line: ['Pozor na električky!', 'Attention aux tramways !'] },
];
const BA = [
  { id: 'hrad', p: [-548, 92], r: 30, sk: 'Bratislavský hrad', fr: 'le château de Bratislava', who: 'andrea-bravo', line: ['Odtiaľto vidno tri krajiny!', 'D’ici, on voit trois pays !'] },
  { id: 'dom', p: [-150, 105], r: 26, sk: 'Dóm svätého Martina', fr: 'la cathédrale Saint-Martin', who: 'andrea-content', line: ['Tu korunovali kráľov.', 'Ici, on couronnait des rois.'] },
  { id: 'michal', p: [-58, -270], r: 20, sk: 'Michalská brána', fr: 'la porte Saint-Michel', who: 'gab-content', line: ['Táto brána je stredoveká.', 'Cette porte date du Moyen Âge.'] },
  { id: 'namestie', p: [55, -115], r: 24, sk: 'Hlavné námestie', fr: 'la grand-place', who: 'gab-bravo', line: ['Stretneme sa pri fontáne!', 'On se retrouve à la fontaine !'] },
  { id: 'cumil', p: [97, -47], r: 13, sk: 'Čumil', fr: 'le curieux de la bouche d’égout', who: 'andrea-think', line: ['Ahoj, Čumil! Čo tam robíš?', 'Salut, Čumil ! Qu’est-ce que tu fais là ?'] },
  { id: 'snd', p: [160, 42], r: 22, sk: 'Hviezdoslavovo námestie', fr: 'la place Hviezdoslav et l’opéra', who: 'andrea-content', line: ['Dnes večer hrajú balet.', 'Ce soir, il y a un ballet.'] },
  { id: 'modry', p: [682, -124], r: 36, sk: 'Modrý kostolík', fr: 'la petite église bleue', who: 'gab-bravo', line: ['Celý kostol je modrý!', 'L’église est toute bleue !'] },
  { id: 'grasa', p: [15, -690], r: 40, sk: 'Grasalkovičov palác', fr: 'le palais présidentiel', who: 'andrea-think', line: ['Tu pracuje prezident.', 'C’est ici que travaille le président.'] },
  { id: 'most', p: [-220, 500], r: 60, sk: 'Most SNP', fr: 'le pont SNP et sa soucoupe', who: 'gab-bravo', line: ['Pozri, UFO! Hore je reštaurácia.', 'Regarde, un OVNI ! Il y a un restaurant en haut.'] },
  { id: 'stary', p: [724, 460], r: 60, sk: 'Starý most', fr: 'le vieux pont', who: 'gab-content', line: ['Po tomto moste jazdia električky.', 'Sur ce pont, il y a des tramways.'] },
  { id: 'sad', p: [150, 690], r: 60, sk: 'Sad Janka Kráľa', fr: 'le grand parc au bord du Danube', who: 'andrea-bravo', line: ['Tento park má vyše dvesto rokov.', 'Ce parc a plus de deux cents ans.'] },
  { id: 'nabrezie', p: [60, 285], r: 40, sk: 'Nábrežie Dunaja', fr: 'le quai du Danube', who: 'andrea-content', line: ['Dunaj je tu veľmi široký.', 'Le Danube est très large, ici.'] },
];
const VIAN = [['andrea-bravo', 'Veselé Vianoce!', 'Joyeux Noël !'], ['gab-content', 'Dáme si detský punč?', 'On prend un punch sans alcool ?'], ['andrea-content', 'Vonia tu škorica.', 'Ça sent la cannelle, ici.'], ['gab-bravo', 'Sneží! Konečne!', 'Il neige ! Enfin !'], ['andrea-think', 'Kúpime medovníky pre babku?', 'On achète des pains d’épices pour mamie ?']];
export const KRAJE = {
  spis: { id: 'spis', medaily: [137, 165, 214], dir: 'data/', start: [310, 42], places: SPIS, chat: SPIS_CHAT, hint: 'Le château est devant toi. Tout ce que tu vois, tu peux y aller.', load: ['On construit le château…', 'On plante les arbres…'], hill: 470, tatry: true, edge: 140 },
  ke: { id: 'ke', fasady: 'ke_fasady', trat: 'ke_trat', mobilier: 'ke_mobilier', volno: [[200, 417, 30], [240, 378, 22], [190, -252, 34], [125, -230, 16], [-178, -33, 14], [-281, -40, 16]], medaily: [124, 150, 194], dir: 'data/ke/', start: [92, 262], look: [40, 80], places: KE, hint: 'La Hlavná est devant toi. Normalement elle est piétonne, mais le renard a une dérogation.', load: ['On monte les façades…', 'On plante le parc…'], hill: 215, edge: 45, mesto: buildCity,
    chat: [['gab-content', 'Kam teraz?', 'On va où, maintenant ?'], ['andrea-content', 'Košice sú krásne.', 'Košice, c’est beau.'], ['gab-content', 'Kde sa dá zaparkovať?', 'On peut se garer où ?'], ['andrea-think', 'Dóm vidno odvšadiaľ.', 'On voit la cathédrale de partout.'], ['gab-bravo', 'Som hladný. Kde je cukráreň?', 'J’ai faim. Elle est où, la pâtisserie ?']] },
};
KRAJE.ba = { id: 'ba', medaily: [132, 159, 206], dir: 'data/ba/', start: [-20, 290], look: [-215, 285], places: BA, hint: 'Le château est en haut, le Danube en bas, et on peut traverser les deux ponts.', load: ['On remplit le Danube…', 'On fleurit les quais…'], hill: 140, edge: 45, mesto: buildCity, pamiatky: buildBratislava,
  chat: [['gab-content', 'Kam teraz?', 'On va où, maintenant ?'], ['andrea-content', 'Dáme si bratislavský rožok?', 'On prend un croissant de Bratislava ?'], ['gab-content', 'Kde sa tu dá zaparkovať?', 'On peut se garer où, ici ?'], ['andrea-bravo', 'Hrad vidno odvšadiaľ!', 'On voit le château de partout !'], ['andrea-think', 'Viedeň je odtiaľto hodinu cesty.', 'Vienne est à une heure de route d’ici.']] };
KRAJE.kez = { ...KRAJE.ke, id: 'kez', medaily: [136, 163, 212], zima: true, chat: VIAN, hint: 'Košice sous la neige. Doucement dans les virages, ça glisse !', load: ['On allume les vitrines…', 'On installe le marché de Noël…'], places: [...KE.filter((p) => p.id !== 'fontana'), { id: 'kolo', p: [60, 226], r: 34, sk: 'Ruské koleso', fr: 'la grande roue', who: 'andrea-bravo', line: ['Zhora vidno celé Košice!', 'De là-haut, on voit tout Košice !'] }, { id: 'trhy', p: [-128, -340], r: 34, sk: 'Vianočné trhy', fr: 'le marché de Noël', who: 'gab-bravo', line: ['Lokše! Dám si dve.', 'Des lokše ! J’en prends deux.'] }, { id: 'stromcek', p: [-80, -228], r: 22, sk: 'Vianočný stromček', fr: 'le sapin de Noël', who: 'andrea-bravo', line: ['Ten je ale vysoký!', 'Qu’est-ce qu’il est haut !'] }] };

const OR = [
  { id: 'hrad', p: [-20, 17], r: 26, sk: 'Oravský hrad', fr: 'le château d’Orava', who: 'andrea-bravo', line: ['Ten hrad visí nad riekou!', 'Ce château est suspendu au-dessus de la rivière !'] },
  { id: 'podzamok', p: [-128, 160], r: 55, sk: 'Oravský Podzámok', fr: 'le village au pied du château', who: 'gab-content', line: ['Podzámok znamená „pod zámkom“.', 'Podzámok, ça veut dire « sous le château ».'] },
  { id: 'most', p: [128, 138], r: 45, sk: 'Most cez Oravu', fr: 'le pont sur l’Orava', who: 'andrea-think', line: ['Voda je ľadová!', 'L’eau est glacée !'] },
  { id: 'stanica', p: [385, 130], r: 60, sk: 'Železničná stanica', fr: 'la gare', who: 'gab-bravo', line: ['Pozri, ide vláčik!', 'Regarde, voilà le petit train !'] },
  { id: 'pila', p: [780, -390], r: 80, sk: 'Píla', fr: 'la scierie', who: 'gab-content', line: ['Tu vonia drevo.', 'Ça sent le bois, ici.'] },
  { id: 'lehota', p: [1165, -440], r: 60, sk: 'Dolná Lehota', fr: 'le village de l’autre rive', who: 'andrea-content', line: ['Aké pekné drevenice!', 'Quelles jolies maisons en bois !'] },
  { id: 'polia', p: [1500, -270], r: 70, sk: 'Políčka', fr: 'les petits champs en lanières', who: 'andrea-think', line: ['Každé pole je iné.', 'Chaque champ est différent.'] },
  { id: 'dolina', p: [1640, 960], r: 90, sk: 'Lesná dolina', fr: 'la vallée dans la forêt', who: 'gab-content', line: ['Psst! Možno tu býva medveď.', 'Chut ! Il y a peut-être un ours, ici.'] },
  { id: 'viadukt', p: [80, 480], r: 70, sk: 'Viadukt', fr: 'le viaduc', who: 'gab-bravo', line: ['Odtiaľto je najkrajší výhľad na hrad!', 'C’est d’ici qu’on voit le mieux le château !'] },
  { id: 'zeliezo', p: [-1440, 1500], r: 90, sk: 'Istebné', fr: 'le village de la vieille usine', who: 'andrea-think', line: ['Tá fabrika je obrovská.', 'Cette usine est immense.'] },
  { id: 'luka', p: [900, -900], r: 90, sk: 'Horská lúka', fr: 'la prairie d’altitude', who: 'andrea-bravo', line: ['Tu by som zostala celý deň.', 'Je resterais bien ici toute la journée.'] },
  { id: 'kopec', p: [330, 1620], r: 110, sk: 'Na kopci', fr: 'en haut de la colline', who: 'gab-bravo', line: ['Zvládli sme to až hore!', 'On a réussi à monter jusqu’en haut !'] },
];
KRAJE.or = { id: 'or', medaily: [174, 209, 271], dir: 'data/or/', start: [-60, 82], look: [-5, 15], places: OR, hint: 'Le château est juste au-dessus. La rue qui grimpe mène au portail.', load: ['On empile le château…', 'On plante les épicéas…'], hill: 620, tatry: true, edge: 140, pamiatky: buildOrava, obrazky: oravaTextures, skala: 'art/tex/skala_or.webp',
  vidiek: { drevo: .62, dediny: [['Oravský Podzámok', -120, 100], ['Oravský Podzámok', 800, 0], ['Dolná Lehota', 1200, -420], ['Dolná Lehota', 1850, 100], ['Istebné', -1450, 1550]], stanica: ['Oravský Podzámok', 392, 120], bociany: [[-60, 330], [620, 120], [1300, -330]], ovce: [[900, -880, 16], [1120, -960, 12], [330, 1560, 14], [560, 1050, 10]], znacky: [] },
  chat: [['gab-content', 'Kam teraz?', 'On va où, maintenant ?'], ['andrea-content', 'Tu vonia les.', 'Ça sent la forêt, ici.'], ['gab-bravo', 'Dáme si bryndzové halušky?', 'On mange des halušky au fromage de brebis ?'], ['andrea-think', 'Rieka Orava je studená.', 'La rivière Orava est froide.'], ['gab-content', 'V tom hrade natočili film o upírovi!', 'Dans ce château, on a tourné un film de vampire !']] };

const TN = [
  { id: 'hrad', p: [152, 32], r: 26, sk: 'Trenčiansky hrad', fr: 'le château de Trenčín', who: 'andrea-bravo', line: ['Odtiaľto vidno celé mesto aj Váh!', 'D’ici, on voit toute la ville et le Váh !'] },
  { id: 'studna', p: [184, -118], r: 24, sk: 'Studňa lásky', fr: 'le puits de l’amour', who: 'andrea-think', line: ['Omar ju vraj kopal tri roky. Pre Fatimu!', 'On raconte qu’Omar l’a creusé pendant trois ans. Pour Fatima !'] },
  { id: 'namestie', p: [-66, -104], r: 26, sk: 'Mierové námestie', fr: 'la grand-place', who: 'gab-bravo', line: ['Kde je tu zmrzlina?', 'Elles sont où, les glaces ?'] },
  { id: 'veza', p: [-169, -23], r: 15, sk: 'Mestská veža', fr: 'la tour de ville', who: 'gab-content', line: ['Prejdeme rovno popod vežu!', 'On passe pile sous la tour !'] },
  { id: 'synagoga', p: [-222, -20], r: 24, sk: 'Synagóga', fr: 'la synagogue et sa grande coupole', who: 'andrea-content', line: ['Tá kupola je krásna.', 'Cette coupole est magnifique.'] },
  { id: 'vodnik', p: [-208, 115], r: 26, sk: 'Vodník Valentín', fr: 'la fontaine du vodník, le génie des eaux', who: 'gab-bravo', line: ['Ahoj, vodník! Nestriekaj na nás!', 'Salut, vodník ! Ne nous arrose pas !'] },
  { id: 'fara', p: [-6, 14], r: 20, sk: 'Farský kostol', fr: 'l’église paroissiale, à mi-pente', who: 'andrea-think', line: ['Sme už v polovici kopca.', 'On est déjà à mi-chemin de la colline.'] },
  { id: 'park', p: [380, -190], r: 60, sk: 'Park generála Štefánika', fr: 'le grand parc près de la gare', who: 'andrea-content', line: ['Tu by sme mohli mať piknik.', 'On pourrait pique-niquer ici.'] },
  { id: 'stanica', p: [800, -180], r: 60, sk: 'Železničná stanica', fr: 'la gare', who: 'gab-content', line: ['Do Bratislavy je to vlakom hodina a kúsok.', 'En train, Bratislava est à un peu plus d’une heure.'] },
  { id: 'most', p: [-600, -127], r: 60, sk: 'Most cez Váh', fr: 'le pont sur le Váh', who: 'gab-bravo', line: ['Váh je najdlhšia rieka Slovenska!', 'Le Váh est la plus longue rivière de Slovaquie !'] },
  { id: 'stadion', p: [40, -520], r: 70, sk: 'Štadión', fr: 'le stade', who: 'gab-content', line: ['Dnes sa hrá futbal?', 'Il y a un match, aujourd’hui ?'] },
  { id: 'brezina', p: [222, 440], r: 80, sk: 'Lesopark Brezina', fr: 'la forêt derrière le château', who: 'andrea-bravo', line: ['Počuješ ďatľa?', 'Tu entends le pic-vert ?'] },
];
KRAJE.tn = { id: 'tn', medaily: [132, 159, 206], dir: 'data/tn/', start: [92, -190], look: [30, -164], places: TN, hint: 'Le château est juste au-dessus de toi. La rue qui grimpe part de l’église, à mi-pente.', load: ['On pose le château sur son rocher…', 'On remplit le Váh…'], hill: 205, vrch: true, edge: 45, mesto: buildCity, pamiatky: buildTrencin, skala: 'art/tex/skala_or.webp',
  chat: [['gab-content', 'Kam teraz?', 'On va où, maintenant ?'], ['andrea-bravo', 'Hrad je priamo nad nami!', 'Le château est juste au-dessus de nous !'], ['andrea-content', 'Trenčín bol v roku 2026 európskym hlavným mestom kultúry.', 'En 2026, Trenčín était capitale européenne de la culture.'], ['gab-content', 'Kde sa tu dá zaparkovať?', 'On peut se garer où, ici ?'], ['andrea-think', 'Rimania sa tu podpísali na skalu!', 'Les Romains ont laissé une inscription sur le rocher, ici !']] };

const BO = [
  { id: 'hrad', p: [48, -129], r: 15, sk: 'Bojnický zámok', fr: 'le château de Bojnice', who: 'andrea-bravo', line: ['Ako z rozprávky!', 'On se croirait dans un conte de fées !'] },
  { id: 'lipa', p: [26, -172], r: 14, sk: 'Lipa kráľa Mateja', fr: 'le tilleul du roi Mathias', who: 'andrea-think', line: ['Táto lipa má vraj viac ako sedemsto rokov!', 'On dit que ce tilleul a plus de sept cents ans !'] },
  { id: 'jazierko', p: [128, 6], r: 22, sk: 'Zámocké jazierko', fr: 'l’étang du château', who: 'andrea-content', line: ['Pozri, labute!', 'Regarde, des cygnes !'] },
  { id: 'namestie', p: [300, -55], r: 26, sk: 'Hurbanovo námestie', fr: 'la place Hurban', who: 'gab-bravo', line: ['Najprv zmrzlina, potom zámok.', 'D’abord une glace, ensuite le château.'] },
  { id: 'kostol', p: [418, 40], r: 24, sk: 'Kostol svätého Martina', fr: 'l’église Saint-Martin', who: 'andrea-content', line: ['Počuješ zvony?', 'Tu entends les cloches ?'] },
  { id: 'zoo', p: [12, -254], r: 30, sk: 'Zoo Bojnice', fr: 'le zoo de Bojnice', who: 'gab-bravo', line: ['Ten slon je väčší ako naše auto!', 'Cet éléphant est plus gros que notre voiture !'] },
  { id: 'cajka', p: [-165, 135], r: 40, sk: 'Kúpalisko Čajka', fr: 'la piscine Čajka, « la mouette »', who: 'gab-content', line: ['Zabudol som si plavky!', 'J’ai oublié mon maillot de bain !'] },
  { id: 'kupele', p: [-330, 490], r: 60, sk: 'Kúpele Bojnice', fr: 'les thermes', who: 'andrea-content', line: ['Teplá voda priamo zo zeme!', 'De l’eau chaude qui sort toute seule de la terre !'] },
  { id: 'parkovisko', p: [70, 330], r: 50, sk: 'Veľké parkovisko', fr: 'le grand parking', who: 'gab-bravo', line: ['Konečne voľné miesto!', 'Enfin une place libre !'] },
  { id: 'les', p: [-620, -190], r: 70, sk: 'Lesná cesta', fr: 'le chemin forestier', who: 'andrea-think', line: ['Pomaly, tu bývajú srnky.', 'Doucement, il y a des chevreuils, par ici.'] },
  { id: 'kruhac', p: [858, 386], r: 34, sk: 'Kruhový objazd', fr: 'le rond-point', who: 'gab-content', line: ['Ešte jedno kolečko?', 'On refait un petit tour ?'] },
  { id: 'rieka', p: [934, 602], r: 34, sk: 'Rieka Handlovka', fr: 'la rivière Handlovka', who: 'gab-content', line: ['Malá rieka, malý most.', 'Petite rivière, petit pont.'] },
];
KRAJE.bo = { id: 'bo', medaily: [111, 134, 173], dir: 'data/bo/', start: [226, -92], look: [90, -100], places: BO, hint: 'Le château est juste devant toi. La route passe à côté du zoo : l’entrée est au nord.', load: ['On hisse les toits turquoise…', 'On réveille les cygnes…'], hill: 270, vrch: true, edge: 26, mesto: buildCity, pamiatky: buildBojnice, skala: 'art/tex/skala_or.webp',
  chat: [['gab-content', 'Kam teraz?', 'On va où, maintenant ?'], ['andrea-bravo', 'Tie veže sú tyrkysové!', 'Ces tours sont turquoise !'], ['gab-bravo', 'Dáme si langoš?', 'On prend un langoš ?'], ['andrea-think', 'V zámku vraj straší…', 'Il paraît que le château est hanté…'], ['andrea-content', 'Pod zámkom je jaskyňa.', 'Il y a une grotte sous le château.']] };

const PO = [
  { id: 'dom', p: [398, 14], r: 22, sk: 'Konkatedrála svätého Mikuláša', fr: 'la cathédrale Saint-Nicolas', who: 'andrea-bravo', line: ['Pozri, aká vysoká veža!', 'Regarde comme cette tour est haute !'] },
  { id: 'neptun', p: [449, 66], r: 18, sk: 'Neptúnova fontána', fr: 'la fontaine de Neptune', who: 'gab-content', line: ['Neptún! Ale kde je more?', 'Neptune ! Mais elle est où, la mer ?'] },
  { id: 'rakoci', p: [434, -36], r: 16, sk: 'Rákociho palác', fr: 'le palais Rákoczi', who: 'andrea-think', line: ['Strecha ako koruna!', 'Un toit en forme de couronne !'] },
  { id: 'rovnobezka', p: [354, -183], r: 18, sk: '49. rovnobežka', fr: 'le 49ᵉ parallèle', who: 'gab-bravo', line: ['Polovica auta na severe, polovica na juhu!', 'La moitié de la voiture au nord, l’autre au sud !'] },
  { id: 'synagoga', p: [270, -226], r: 22, sk: 'Synagóga', fr: 'la synagogue et son musée', who: 'andrea-content', line: ['Vnútri je celá maľovaná.', 'À l’intérieur, elle est entièrement peinte.'] },
  { id: 'brana', p: [222, 131], r: 15, sk: 'Floriánova brána', fr: 'la porte Saint-Florian', who: 'andrea-think', line: ['Svätý Florián chráni pred ohňom.', 'Saint Florian protège du feu.'] },
  { id: 'hradby', p: [812, 185], r: 26, sk: 'Mestské hradby', fr: 'les remparts de la ville', who: 'gab-content', line: ['Kedysi hradby stáli okolo celého mesta.', 'Autrefois, les remparts faisaient tout le tour de la ville.'] },
  { id: 'stlp', p: [630, 374], r: 18, sk: 'Immaculata', fr: 'la colonne de la Vierge', who: 'andrea-content', line: ['Pozri hore!', 'Regarde là-haut !'] },
  { id: 'divadlo', p: [700, 520], r: 30, sk: 'Divadlo Jonáša Záborského', fr: 'le théâtre et la fontaine nénuphar', who: 'andrea-bravo', line: ['Dnes večer ideme do divadla?', 'On va au théâtre, ce soir ?'] },
  { id: 'presko', p: [497, 636], r: 24, sk: 'Kvetinový kôň Preško', fr: 'Preško, le cheval en fleurs', who: 'gab-bravo', line: ['Kôň z kvetov! Ten nám neutečie.', 'Un cheval en fleurs ! Celui-là ne va pas se sauver.'] },
  { id: 'torysa', p: [-250, 363], r: 40, sk: 'Rieka Torysa', fr: 'la rivière Torysa', who: 'gab-content', line: ['Torysa tečie až do Hornádu.', 'La Torysa coule jusqu’au Hornád.'] },
  { id: 'kalvaria', p: [-655, 1064], r: 34, sk: 'Prešovská kalvária', fr: 'le calvaire, sur sa colline', who: 'andrea-bravo', line: ['Odtiaľto vidno celý Prešov!', 'D’ici, on voit tout Prešov !'] },
];
KRAJE.po = { id: 'po', volno: [[491.5, 638, 11], [445.4, 62.4, 9], [402, 50, 5], [420, 9, 6], [626.8, 383.8, 6], [694.8, 523.6, 8], [350, -184, 8], [806, 178, 9]], medaily: [129, 155, 201], dir: 'data/po/', start: [463, 48], look: [438, -20], places: PO, hint: 'La cathédrale est droit devant. Le calvaire est de l’autre côté de la rivière, au sud-ouest, tout en haut.', load: ['On plante la flèche de la cathédrale…', 'On arrose le cheval en fleurs…'], hill: 262, vrch: true, edge: 30, mesto: buildCity, pamiatky: buildPresov, skala: 'art/tex/skala_or.webp',
  chat: [['gab-content', 'Kam teraz?', 'On va où, maintenant ?'], ['gab-bravo', 'Prešovčania majú prezývku Koňare!', 'Les gens de Prešov ont un surnom : les Koňare, les gens aux chevaux !'], ['andrea-content', 'Soľ zo Solivaru je slávna.', 'Le sel de Solivar est célèbre.'], ['gab-content', 'Kde sa tu dá zaparkovať?', 'On peut se garer où, ici ?'], ['andrea-bravo', 'Táto ulica vyzerá ako vreteno.', 'Vue d’en haut, cette rue ressemble à un fuseau.']] };

// La France, pour le cours de francais (fr-sk) : `franc` met le francais en grand et le slovaque dessous.
const SM = [
  { id: 'plaz', p: [70, -12], r: 26, sk: 'Pláž', fr: 'La plage', who: 'andrea-bravo', line: ['Pozri, more!', 'Regarde, la mer !'] },
  { id: 'socha', p: [97, -22], r: 13, sk: 'Bronzový dovolenkár', fr: 'Le vacancier de bronze', who: 'gab-content', line: ['Ten už dlho čaká na leto.', 'Celui-là, il attend l’été depuis longtemps.'] },
  { id: 'hotel', p: [160, -22], r: 17, sk: 'Hotel pri pláži', fr: 'L’hôtel de la plage', who: 'andrea-content', line: ['Izba s výhľadom na more, prosím!', 'Une chambre avec vue sur la mer, s’il vous plaît !'] },
  { id: 'kostol', p: [8, -212], r: 26, sk: 'Kostol', fr: 'L’église de Saint-Marc', who: 'andrea-content', line: ['Počuješ čajky aj zvony?', 'Tu entends les mouettes et les cloches ?'] },
  { id: 'pekaren', p: [229, -211], r: 18, sk: 'Pekáreň', fr: 'La boulangerie', who: 'gab-bravo', line: ['Dve bagety a štyri croissanty, prosím!', 'Deux baguettes et quatre croissants, s’il vous plaît !'] },
  { id: 'radnica', p: [225, -340], r: 24, sk: 'Radnica', fr: 'La mairie', who: 'gab-content', line: ['Kde sa tu dá zaparkovať?', 'On peut se garer où, ici ?'] },
  { id: 'skola', p: [84, -270], r: 24, sk: 'Škola', fr: 'L’école', who: 'andrea-think', line: ['Dnes sa neučíme, sú prázdniny!', 'Pas d’école aujourd’hui, c’est les vacances !'] },
  { id: 'courance', p: [411, -99], r: 28, sk: 'Pláž La Courance', fr: 'La plage de la Courance', who: 'gab-bravo', line: ['Kto bude v mori prvý?', 'Le premier à l’eau a gagné !'] },
  { id: 'skaly', p: [250, 0], r: 26, sk: 'Skaly', fr: 'Les rochers', who: 'andrea-think', line: ['Pod kameňom býva krab.', 'Sous le caillou, il y a un crabe.'] },
  { id: 'chodnik', p: [-234, -40], r: 30, sk: 'Pobrežný chodník', fr: 'Le sentier côtier', who: 'andrea-bravo', line: ['Odtiaľto vidno celé pobrežie!', 'D’ici, on voit toute la côte !'] },
];
KRAJE.sm = { id: 'sm', franc: 'vapno', medaily: [92, 112, 145], dir: 'data/sm/', start: [60, -40], look: [95, -20], places: SM, hint: 'La plage est devant toi. Le sentier côtier part vers l’ouest.', load: ['On attend la marée basse…', 'On gonfle les bouées…'], hill: 26, vrch: true, edge: 24, more: () => 60, mesto: buildCity, pamiatky: buildSaintMarc, skala: 'art/tex/skala_or.webp',
  chat: [['gab-content', 'Kam teraz?', 'On va où, maintenant ?'], ['gab-bravo', 'Spolieham sa na teba, GPS nepozná všetky adresy!', 'Je compte sur toi, le GPS n’a pas toutes les adresses !'], ['andrea-content', 'Cítiš more?', 'Tu sens l’odeur de la mer ?'], ['gab-content', 'Teraz je odliv.', 'Là, c’est marée basse.'], ['andrea-bravo', 'Dáme si palacinku?', 'On se prend une crêpe ?']] };

const PN = [
  { id: 'lavoirs', p: [-48, -208], r: 20, sk: 'Staré práčovne', fr: 'Les lavoirs', who: 'andrea-bravo', line: ['Toľko kvetov!', 'Il y en a, des fleurs !'] },
  { id: 'fontana', p: [22, -230], r: 15, sk: 'Fontána', fr: 'La fontaine', who: 'gab-content', line: ['Voda je studená!', 'Elle est froide, l’eau !'] },
  { id: 'veza', p: [28, -258], r: 12, sk: 'Dom so štvorcovou vežou', fr: 'La maison à la tour carrée', who: 'andrea-think', line: ['Kto býval v tej veži?', 'Qui habitait dans cette tour ?'] },
  { id: 'eiffel', p: [65, -248], r: 14, sk: 'Dom „Eiffelova veža“', fr: 'La maison « Tour Eiffel »', who: 'gab-bravo', line: ['Eiffelova veža? Tá je v Paríži!', 'La tour Eiffel ? Mais elle est à Paris !'] },
  { id: 'kostol', p: [14, -176], r: 22, sk: 'Kostol Panny Márie', fr: 'L’église Notre-Dame-des-Fontaines', who: 'andrea-content', line: ['Tá strecha je z bridlice.', 'Ce toit est en ardoise.'] },
  { id: 'radnica', p: [-222, -190], r: 24, sk: 'Radnica', fr: 'La mairie', who: 'gab-content', line: ['Kde sa tu dá zaparkovať?', 'On peut se garer où, ici ?'] },
  { id: 'palacinky', p: [-132, -212], r: 18, sk: 'Palacinkáreň', fr: 'La crêperie', who: 'gab-bravo', line: ['Jednu so šunkou a jednu s čokoládou!', 'Une au jambon et une au chocolat !'] },
  { id: 'halta', p: [-345, -300], r: 26, sk: 'Vláčik na paru', fr: 'Le train à vapeur', who: 'andrea-bravo', line: ['Už ide! Vidíš tú paru?', 'Il arrive ! Tu vois la vapeur ?'] },
  { id: 'lavka', p: [-131, -142], r: 18, sk: 'Lávka cez Trieux', fr: 'La passerelle sur le Trieux', who: 'andrea-content', line: ['Rieka Trieux tečie do mora.', 'Le Trieux coule jusqu’à la mer.'] },
  { id: 'ilis', p: [-181, -24], r: 26, sk: 'Coz Ilis', fr: 'Coz Ilis, « la vieille église » en breton', who: 'andrea-think', line: ['To je po bretónsky!', 'Ça, c’est du breton !'] },
  { id: 'pristav', p: [-85, -560], r: 34, sk: 'Prístav', fr: 'Le port de plaisance', who: 'gab-bravo', line: ['Ktorá loď je naša?', 'C’est lequel, notre bateau ?'] },
  { id: 'most', p: [-50, -657], r: 26, sk: 'Severný most', fr: 'Le pont du nord', who: 'gab-content', line: ['Pozor, kapitán pláva dole!', 'Attention, un capitaine passe en dessous !'] },
];
KRAJE.pn = { id: 'pn', franc: 'granit', medaily: [82, 100, 130], dir: 'data/pn/', start: [0, -224], look: [-40, -214], places: PN, hint: 'La rivière et ses lavoirs sont juste devant. Le train à vapeur passe à l’ouest.', load: ['On fleurit les lavoirs…', 'On chauffe la locomotive…'], hill: 62, vrch: true, edge: 24, mesto: buildCity, pamiatky: buildPontrieux, skala: 'art/tex/skala_or.webp',
  chat: [['gab-content', 'Kam teraz?', 'On va où, maintenant ?'], ['gab-bravo', 'Spolieham sa na teba, GPS nepozná všetky adresy!', 'Je compte sur toi, le GPS n’a pas toutes les adresses !'], ['andrea-content', 'Tie kvety krásne voňajú.', 'Elles sentent bon, ces fleurs.'], ['andrea-bravo', 'Dáme si palacinku?', 'On se prend une crêpe ?']] };

const LY = [
  { id: 'bellecour', p: [42, 402], r: 34, sk: 'Námestie Bellecour', fr: 'La place Bellecour', who: 'gab-bravo', line: ['Ideme na ruské kolo?', 'On fait un tour de grande roue ?'] },
  { id: 'jacobins', p: [145, 170], r: 24, sk: 'Fontána Jakobínov', fr: 'La fontaine des Jacobins', who: 'andrea-content', line: ['Sú tu štyri sirény!', 'Il y a quatre sirènes !'] },
  { id: 'nizier', p: [118, -262], r: 26, sk: 'Kostol svätého Niziera', fr: 'L’église Saint-Nizier', who: 'andrea-think', line: ['Jeho veže nie sú rovnaké!', 'Ses flèches ne sont pas pareilles !'] },
  { id: 'terreaux', p: [150, -560], r: 34, sk: 'Námestie Terreaux', fr: 'La place des Terreaux', who: 'gab-content', line: ['Tá fontána váži dvadsať ton!', 'Elle pèse vingt tonnes, cette fontaine !'] },
  { id: 'opera', p: [350, -600], r: 30, sk: 'Opera', fr: 'L’opéra', who: 'andrea-bravo', line: ['Strecha je zo skla!', 'Le toit est en verre !'] },
  { id: 'dieu', p: [492, 330], r: 30, sk: 'Hôtel-Dieu', fr: 'Le Grand Hôtel-Dieu', who: 'andrea-content', line: ['Kedysi to bola nemocnica.', 'Autrefois, c’était un hôpital.'] },
  { id: 'rhona', p: [650, -146], r: 34, sk: 'Rieka Rhôna', fr: 'Le Rhône', who: 'gab-content', line: ['Rhôna je širšia ako Saôna.', 'Le Rhône est plus large que la Saône.'] },
  { id: 'saona', p: [-64, -116], r: 34, sk: 'Rieka Saôna', fr: 'La Saône', who: 'andrea-bravo', line: ['Lyon má dve rieky!', 'Lyon a deux fleuves… enfin, un fleuve et une rivière !'] },
  { id: 'justica', p: [-212, 40], r: 24, sk: 'Justičný palác', fr: 'Le palais des vingt-quatre colonnes', who: 'gab-bravo', line: ['Dvadsaťdva, dvadsaťtri, dvadsaťštyri!', 'Vingt-deux, vingt-trois, vingt-quatre !'] },
  { id: 'jan', p: [-372, 140], r: 26, sk: 'Katedrála svätého Jána', fr: 'La cathédrale Saint-Jean', who: 'andrea-content', line: ['Vnútri sú staré hodiny.', 'À l’intérieur, il y a une très vieille horloge.'] },
  { id: 'bouchon', p: [-300, -120], r: 26, sk: 'Starý Lyon', fr: 'Le Vieux Lyon', who: 'gab-bravo', line: ['Dáme si niečo v bouchone?', 'On mange dans un bouchon ?'] },
  { id: 'fourviere', p: [-755, 0], r: 32, sk: 'Bazilika Fourvière', fr: 'La basilique de Fourvière', who: 'andrea-bravo', line: ['Celé mesto máme pod nohami!', 'Toute la ville est à nos pieds !'] },
  { id: 'halles', p: [1450, -87], r: 30, sk: 'Tržnica', fr: 'Les Halles', who: 'gab-bravo', line: ['Kúpime si syr na cestu?', 'On achète du fromage pour la route ?'] },
  { id: 'ceruzka', p: [1712, 109], r: 30, sk: 'Mrakodrap „ceruzka“', fr: 'Le « crayon » de la Part-Dieu', who: 'andrea-bravo', line: ['Fakt vyzerá ako ceruzka!', 'C’est vrai qu’on dirait un crayon !'] },
  { id: 'gare', p: [2064, 200], r: 30, sk: 'Stanica Part-Dieu', fr: 'La gare de la Part-Dieu', who: 'gab-content', line: ['Vlakom do Paríža za dve hodiny!', 'Paris en deux heures de train !'] },
  { id: 'park', p: [3422, 299], r: 34, sk: 'Kruhový objazd', fr: 'Le rond-point aux six rues', who: 'andrea-think', line: ['Ktorou ulicou teraz?', 'On prend quelle rue, maintenant ?'] },
  { id: 'priatelia', p: [3722, 618], r: 36, sk: 'U priateľov', fr: 'Chez des amis', who: 'gab-bravo', line: ['Sme tu! A bez GPS!', 'On y est ! Et sans GPS !'] },
];
KRAJE.ly = { id: 'ly', franc: 'lyon', medaily: [178, 215, 280], dir: 'data/ly/', start: [40, 396], look: [10, 470], places: LY, hint: 'La basilique est en haut, à l’ouest. À l’est, on file jusqu’à Villeurbanne.', load: ['On monte la basilique…', 'On remplit les deux fleuves…'], hill: 178, vrch: true, edge: 3, mesto: buildCity, pamiatky: buildLyon, skala: 'art/tex/skala_or.webp',
  chat: [['gab-content', 'Kam teraz?', 'On va où, maintenant ?'], ['gab-bravo', 'Spolieham sa na teba, GPS nepozná všetky adresy!', 'Je compte sur toi, le GPS n’a pas toutes les adresses !'], ['andrea-think', 'Čo je tá vysoká veža tam vzadu?', 'C’est quoi, la grande tour, là-bas ?'], ['andrea-content', 'Prejdeme cez traboulu?', 'On passe par une traboule ?']] };
