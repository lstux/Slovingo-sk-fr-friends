// Les coins de Slovaquie : ou sont les donnees, d'ou l'on part, ce qu'on y trouve et ce qu'on y dit.
import { PLACES as SPIS, CHAT as SPIS_CHAT } from './miesta.js';
import { buildCity } from './mesto.js';

const KE = [
  { id: 'dom', p: [-32, 38], r: 30, sk: 'Dóm svätej Alžbety', fr: 'la cathédrale Sainte-Élisabeth', who: 'andrea-bravo', line: ['Najväčší kostol na Slovensku!', 'La plus grande église de Slovaquie !'] },
  { id: 'fontana', p: [-22, -62], r: 24, sk: 'Spievajúca fontána', fr: 'la fontaine chantante', who: 'gab-bravo', line: ['Počúvaj, voda tancuje!', 'Écoute, l’eau danse !'] },
  { id: 'divadlo', p: [-50, -88], r: 20, sk: 'Štátne divadlo', fr: 'le théâtre d’État', who: 'andrea-think', line: ['Čo dnes hrajú?', 'Qu’est-ce qu’on joue, aujourd’hui ?'] },
  { id: 'urban', p: [22, 6], r: 17, sk: 'Urbanova veža', fr: 'la tour Saint-Urbain', who: 'gab-content', line: ['Tá veža mala obrovský zvon.', 'Cette tour avait une énorme cloche.'] },
  { id: 'brana', p: [82, 226], r: 30, sk: 'Dolná brána', fr: 'la porte basse', who: 'gab-content', line: ['Tu sa vchádzalo do mesta.', 'C’est par ici qu’on entrait en ville.'] },
  { id: 'remesla', p: [160, -120], r: 34, sk: 'Ulička remesiel', fr: 'la ruelle des artisans', who: 'andrea-content', line: ['Tu pracovali hrnčiari.', 'Ici travaillaient les potiers.'] },
  { id: 'jakab', p: [335, -115], r: 34, sk: 'Jakabov palác', fr: 'le palais Jakab', who: 'andrea-think', line: ['Vyzerá ako malý hrad.', 'On dirait un petit château.'] },
  { id: 'park', p: [470, -205], r: 50, sk: 'Mestský park', fr: 'le parc municipal', who: 'gab-bravo', line: ['Dáme si zmrzlinu?', 'On se prend une glace ?'] },
  { id: 'stanica', p: [600, -150], r: 50, sk: 'Železničná stanica', fr: 'la gare', who: 'gab-content', line: ['Odtiaľto ide vlak do Bratislavy.', 'D’ici, il y a un train pour Bratislava.'] },
  { id: 'maraton', p: [-190, -560], r: 60, sk: 'Námestie Maratónu mieru', fr: 'la place du Marathon de la paix', who: 'gab-bravo', line: ['Tu sa beží najstarší maratón v Európe!', 'C’est ici que se court le plus vieux marathon d’Europe !'] },
  { id: 'domin', p: [-240, 14], r: 34, sk: 'Dominikánske námestie', fr: 'la place des Dominicains, et son marché', who: 'andrea-content', line: ['Kúpime čerstvé jablká?', 'On achète des pommes fraîches ?'] },
  { id: 'aupark', p: [160, 335], r: 50, sk: 'Námestie osloboditeľov', fr: 'la place des Libérateurs', who: 'andrea-think', line: ['Pozor na električky!', 'Attention aux tramways !'] },
];
const VIAN = [['andrea-bravo', 'Veselé Vianoce!', 'Joyeux Noël !'], ['gab-content', 'Dáme si detský punč?', 'On prend un punch sans alcool ?'], ['andrea-content', 'Vonia tu škorica.', 'Ça sent la cannelle, ici.'], ['gab-bravo', 'Sneží! Konečne!', 'Il neige ! Enfin !'], ['andrea-think', 'Kúpime medovníky pre babku?', 'On achète des pains d’épices pour mamie ?']];
export const KRAJE = {
  spis: { id: 'spis', dir: 'data/', start: [310, 42], places: SPIS, chat: SPIS_CHAT, hint: 'Le château est devant toi. Tout ce que tu vois, tu peux y aller.', load: ['On construit le château…', 'On plante les arbres…'], hill: 470, tatry: true, edge: 140 },
  ke: { id: 'ke', dir: 'data/ke/', start: [92, 262], look: [40, 80], places: KE, hint: 'La Hlavná est devant toi. Normalement elle est piétonne, mais le renard a une dérogation.', load: ['On monte les façades…', 'On plante le parc…'], hill: 215, edge: 45, mesto: buildCity,
    chat: [['gab-content', 'Kam teraz?', 'On va où, maintenant ?'], ['andrea-content', 'Košice sú krásne.', 'Košice, c’est beau.'], ['gab-content', 'Kde sa dá zaparkovať?', 'On peut se garer où ?'], ['andrea-think', 'Dóm vidno odvšadiaľ.', 'On voit la cathédrale de partout.'], ['gab-bravo', 'Som hladný. Kde je cukráreň?', 'J’ai faim. Elle est où, la pâtisserie ?']] },
};
KRAJE.kez = { ...KRAJE.ke, id: 'kez', zima: true, chat: VIAN, hint: 'Košice sous la neige. Doucement dans les virages, ça glisse !', load: ['On allume les vitrines…', 'On installe le marché de Noël…'], places: [...KE.filter((p) => p.id !== 'fontana'), { id: 'trhy', p: [38, 118], r: 34, sk: 'Vianočné trhy', fr: 'le marché de Noël', who: 'gab-bravo', line: ['Lokše! Dám si dve.', 'Des lokše ! J’en prends deux.'] }, { id: 'stromcek', p: [-10, -22], r: 22, sk: 'Vianočný stromček', fr: 'le sapin de Noël', who: 'andrea-bravo', line: ['Ten je ale vysoký!', 'Qu’est-ce qu’il est haut !'] }] };
