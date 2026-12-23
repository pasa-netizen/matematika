import Postup from './Postup';
import Tex from './Tex';
import TextSMat from './TextSMat';
import { nasobDelPostup, prevracenePostup, slozenyPostup } from '../lib/zlomky-nasobeni';
import { nacistOperand, precti, resPostup, type Operace, type Zlomek } from '../lib/zlomky';
import { doplnPostup, porovnejPostup, rozsirNaPostup, rozsirPostup, texDoplneni, zkratPostup } from '../lib/zlomky-zaklady';
import { delitelePostup, nasobkyPostup, prvocisloPostup, rozkladPostup, znakPostup } from '../lib/delitelnost';
import { euklidPostup, nsdRozkladPostup, nsdVypisPostup, nsnRozkladPostup, nsnVypisPostup, soudelnaPostup, vycet } from '../lib/nsd-nsn';
import {
  des,
  desNaZlomekPostup,
  JEDNOTKY,
  porovnejPostup as porovnejDesPostup,
  rozborPostup,
  scitaniPostup,
  textD,
  velicinaPostup,
  vyberPostup,
  zaokrouhliPostup,
  zlomekNaDesPostup,
  naRad,
} from '../lib/desetinna';
import { operacePostup, prectiPriklad } from '../lib/desetinna-nasobeni';
import { konecnePostup, naDesetinnePostup, naNepravyPostup, naSmisenePostup, naZlomekPostup, porovnejCislaPostup, type Cislo } from '../lib/prevody';
import { prectiZadani, resUlohu, type ZadaniTextem } from '../lib/zlomky-ulohy';
import { resCela, type OsaZadani, type ZadaniCela } from '../lib/cela-cisla';
import OsaCelych, { textCislo } from './OsaCelych';
import { doplnPostup as doplnCelaPostup, posun, prectiVypocet, resVypocet, type Doplneni } from '../lib/cela-operace';
import { resQ, type ZadaniQ } from '../lib/racionalni';
import { resM, type ZadaniM } from '../lib/mocniny';
import { resMD, type ZadaniMD } from '../lib/mocniny-deseti';
import { resP, type ZadaniP } from '../lib/poradi';
import { resJ, type StupniceZadani, type ZadaniJ } from '../lib/jednotky';
import Stupnice from './Stupnice';
import ObrazekPyth from './ObrazekPyth';
import { resPy, type ObrazekP, type ZadaniPy } from '../lib/pythagoras';
import ObrazekObsah from './ObrazekObsah';
import { resO, type ObrazekO, type ZadaniO } from '../lib/obsahy';
import ObrazekTeleso from './ObrazekTeleso';
import { resT, type ObrazekT, type ZadaniT } from '../lib/telesa';
import { resH, type ZadaniH } from '../lib/hranoly';
import { resVal, type ZadaniVal } from '../lib/valec';
import { resJKK, type ZadaniJKK } from '../lib/jehlan-kuzel-koule';
import ObrazekKruh from './ObrazekKruh';
import { resK, type ObrazekKruhu, type ZadaniK } from '../lib/kruh';
import { resC, type JizdniRadZadani, type ZadaniC } from '../lib/cas';
import JizdniRad from './JizdniRad';
import Dilky from './Dilky';
import { resPom, type DilkyZadani, type ZadaniPom } from '../lib/pomer';
import GrafUmernosti from './GrafUmernosti';
import { resUm, type GrafZadani, type ZadaniUm } from '../lib/umernost';
import ProcentovyPruh from './ProcentovyPruh';
import { resPr, type PruhZadani, type ZadaniPr } from '../lib/procenta';
import { resV, type DruhVzoru, type ZadaniV } from '../lib/vyrazy';
import VzorObrazek from './VzorObrazek';
import ObrazekObrazce, { Koralky } from './ObrazekObrazce';
import { resRad, type DruhObrazce, type ZadaniRad } from '../lib/rady';
import { resMn, type DlazdiceZadani, type ZadaniMn } from '../lib/mnohocleny';
import DlazdiceObrazek from './Dlazdice';
import { resR, type ZadaniR } from '../lib/rozklad';
import { resL, type ZadaniL } from '../lib/lomene-vyrazy';
import { resRov, type ZadaniRov } from '../lib/rovnice';
import Vahy from './Vahy';
import { resSl, type ReseniSl, type ZadaniSl } from '../lib/slovni-rovnice';
import PohybObrazek from './PohybObrazek';
import { resNer, type ZadaniNer } from '../lib/nerovnice';
import { resSou, type ZadaniSou } from '../lib/soustavy';
import { resLF, type GrafFunkceZadani, type ZadaniLF } from '../lib/linearni-funkce';
import { resF, type ZadaniF } from '../lib/funkce';
import { resNK, type ZadaniNK } from '../lib/neprima-kvadraticka';
import GrafFunkce from './GrafFunkce';
import { resFin, type ZadaniFin } from '../lib/finance';
import Diagram from './Diagram';
import { resG, type DiagramZadani, type ZadaniG } from '../lib/grafy';
import { resS, type ZadaniS } from '../lib/statistika';
import { resPst, type ZadaniPst } from '../lib/pravdepodobnost';
import { resKomb, type ZadaniKomb } from '../lib/kombinatorika';
import ObrazekUhel from './ObrazekUhel';
import { resU, type ObrazekU, type ZadaniU } from '../lib/uhly';
import ObrazekTrojuhelnik from './ObrazekTrojuhelnik';
import { resT as resTroj, type ObrazekTr, type ZadaniT as ZadaniTroj } from '../lib/trojuhelnik';
import ObrazekZobrazeni from './ObrazekZobrazeni';
import { resZ, type ObrazekZ, type ZadaniZ } from '../lib/zobrazeni';
import ObrazekCtyruhelnik from './ObrazekCtyruhelnik';
import { resC as resCtyr, type ObrazekC, type ZadaniC as ZadaniCtyr } from '../lib/ctyruhelniky';
import { resKon, type ZadaniKon } from '../lib/konstrukce';
import { resMB, type ZadaniMB } from '../lib/mnoziny-bodu';
import { resKP, type ZadaniKP } from '../lib/kruznice-poloha';
import { resPT, type ZadaniPT } from '../lib/promitani';
import { resSou as resSour, type ZadaniSou as ZadaniSour } from '../lib/souradnice';
import ObrazekShodnost from './ObrazekShodnost';
import ObrazekGonio from './ObrazekGonio';
import { resGon, type ObrazekG, type ZadaniG as ZadaniGon } from '../lib/goniometrie';
import ObrazekPodobnost from './ObrazekPodobnost';
import { resP as resPodob, type ObrazekPd, type ZadaniP as ZadaniPodob } from '../lib/podobnost';
import { resS as resShod, type ObrazekS, type ZadaniS as ZadaniShod } from '../lib/shodnost';
import type { ReseniZobrazeni } from '../lib/priklad';

interface Props {
  /** sčítání, odčítání, násobení a dělení: a op b (op je +, -, · nebo :) */
  a?: string;
  op?: Operace | '·' | ':';
  b?: string;
  /** převrácené číslo, např. prevracene="2 1/3" */
  prevracene?: string;
  /** složený zlomek, např. slozeny="3/4" pod="9/10" */
  slozeny?: string;
  pod?: string;
  /** slovní úloha: zadání a odpověď (matematika mezi $…$) */
  uloha?: string;
  /** u slovní úlohy: proč násobíme / dělíme (matematika mezi $…$) */
  uvaha?: string;
  odpoved?: string;
  /** krácení na základní tvar, např. zkrat="18/24" */
  zkrat?: string;
  /** rozšíření, např. rozsir="2/3" cislem={5}, nebo rozsir="3/4" na={20} */
  rozsir?: string;
  cislem?: number;
  na?: number;
  /** porovnání, např. porovnej="3/4" s="5/7" */
  porovnej?: string;
  s?: string;
  /** doplnění, např. dopln="6/8" jmenovatel={12} (nebo citatel={…}) */
  dopln?: string;
  jmenovatel?: number;
  citatel?: number;
  /** dělitelnost: všichni dělitelé, např. delitele={36} */
  delitele?: number;
  /** násobky, např. nasobky={7} pocet={5} */
  nasobky?: number;
  pocet?: number;
  /** znak dělitelnosti, např. znak={4572} delitel={9} */
  znak?: number;
  delitel?: number;
  /** je číslo prvočíslo? např. prvocislo={91} */
  prvocislo?: number;
  /** rozklad na prvočinitele, např. rozklad={360} */
  rozklad?: number;
  /** NSD, např. nsd={[12, 18]} metoda="vypis" (výchozí je rozklad, pro dvě čísla i "euklid") */
  nsd?: number[];
  /** NSN, např. nsn={[6, 8]} metoda="vypis" (výchozí je rozklad) */
  nsn?: number[];
  metoda?: 'vypis' | 'rozklad' | 'euklid';
  /** soudělná, nebo nesoudělná? např. soudelna={[21, 35]} */
  soudelna?: number[];
  /** desetinná čísla: písemné sčítání nebo odčítání, např. desVypocet="12,5 + 3,75" */
  desVypocet?: string;
  /** porovnání desetinných čísel, např. desPorovnej={['8,7', '8,65']} */
  desPorovnej?: string[];
  /** zaokrouhlení, např. desZaokrouhli="15,96" rad={1} (2 setiny, 1 desetiny, 0 jednotky, −1 desítky) */
  desZaokrouhli?: string;
  rad?: number;
  /** rozbor čísla: řády, desetinný zlomek, čtení, např. desRozbor="3,25" */
  desRozbor?: string;
  /** desetinné číslo jako desetinný zlomek, např. desZlomek="0,45" */
  desZlomek?: string;
  /** desetinný zlomek jako desetinné číslo, např. zlomekDes="7/100" */
  zlomekDes?: string;
  /** veličina, např. velicina={[2, 35]} jednotky="m/cm" */
  velicina?: number[];
  jednotky?: string;
  /** největší z čísel, např. desVyber={['0,5', '0,45']} (nebo nejmensi) */
  desVyber?: string[];
  nejmensi?: boolean;
  /** násobení nebo dělení desetinných čísel, např. desOperace="2,14 · 3,9" (dělení může mít zaokrouhlit={2}) */
  desOperace?: string;
  zaokrouhlit?: number;
  /** nepravý zlomek jako smíšené číslo, např. naSmisene="11/4" */
  naSmisene?: string;
  /** smíšené číslo jako nepravý zlomek, např. naNepravy="2 3/4" */
  naNepravy?: string;
  /** zlomek nebo smíšené číslo jako desetinné číslo, např. naDesetinne="3/8" (metodaPrevodu="deleni", zaokrouhlit={2}) */
  naDesetinne?: string;
  metodaPrevodu?: 'rozsireni' | 'deleni';
  /** desetinné číslo jako zlomek, např. naZlomek="6,35" */
  naZlomek?: string;
  /** porovnání zlomku a desetinného čísla, např. porovnejCisla={['3/8', '0,4']} */
  porovnejCisla?: string[];
  /** dá se zlomek zapsat konečným desetinným číslem? např. konecne="7/12" */
  konecne?: string;
  /** slovní úloha se zlomky (téma 2.09), čísla textem, např. {{ typ: 'castZeZbytku', celek: '1750', prvni: '4/7', druhy: '1/3', jednotka: 'Kč' }} */
  ulohaZlomky?: ZadaniTextem;
  /** celá čísla (téma 2.10), např. {{ typ: 'porovnej', a: '-7', b: '-3' }} */
  celaCisla?: ZadaniCela;
  /** výpočet s celými čísly (téma 2.11), např. celaOperace="-6 - (-4)" nebo "10 + (-3) · 2 - 5" */
  celaOperace?: string;
  /** u sčítání a odčítání dvou čísel nakreslit posun na číselné ose */
  naOse?: boolean;
  /** doplnění chybějícího čísla (téma 2.11), null je okénko: {{ a: null, op: ':', b: -6, c: 12 }} */
  celaDopln?: Doplneni;
  /** racionální čísla (téma 2.12), např. {{ typ: 'vypocet', zapis: '-1/2 + 1/3' }} nebo {{ typ: 'periodicke', x: '0,8(3)' }} */
  racionalni?: ZadaniQ;
  /** mocniny a odmocniny (téma 2.13), např. {{ typ: 'mocnina', x: '0,3', n: 2 }} nebo {{ typ: 'odmocnina', x: '50', zaokrouhlit: 1 }} */
  mocniny?: ZadaniM;
  /** mocniny s přirozeným mocnitelem a mocniny deseti (téma 2.14), např. {{ typ: 'pravidlo', zapis: '2^3 · 2^4' }} nebo {{ typ: 'naTvar', x: '620 000 000' }} */
  mocninyDeseti?: ZadaniMD;
  /** pořadí operací s různými typy čísel (téma 2.15), např. {{ typ: 'vypocet', zapis: '2 + 3 · 4' }} nebo {{ typ: 'zavorky', reseni: '(2 + 3) · 4' }} */
  poradi?: ZadaniP;
  /** převody jednotek a čtení stupnic (téma 2.16), např. {{ typ: 'prevod', x: '3,5 km', na: 'm' }} */
  mereni?: ZadaniJ;
  /** Pythagorova věta (téma 2.24), např. {{ typ: 'prepona', a: '6', b: '8', jednotka: 'cm' }} */
  pythagoras?: ZadaniPy;
  /** obvody a obsahy (témata 2.18–2.20), např. {{ typ: 'obdelnik', a: '3 dm', b: '25 cm' }} nebo {{ typ: 'lichobeznik', a: '10', c: '6', v: '5', jednotka: 'cm' }} */
  obsahy?: ZadaniO;
  /** povrch a objem krychle a kvádru (téma 2.21), např. {{ typ: 'kvadr', a: '50', b: '30', c: '40', jednotka: 'cm', na: 'l' }} nebo {{ typ: 'sitKrychle', bunky: [[0, 0], …] }} */
  telesa?: ZadaniT;
  /** povrch a objem hranolů (téma 2.22), např. {{ typ: 'hranol', podstava: { druh: 'pravouhly', a: '3', b: '4', c: '5' }, v: '10', co: 'povrch', jednotka: 'cm' }} */
  hranoly?: ZadaniH;
  /** válec (téma 2.25), např. {{ typ: 'valec', dano: 'd', x: '12', v: '2,5 dm', co: 'S', jednotka: 'cm' }}, {{ typ: 'vyska', z: 'V', U: '1 l', dano: 'r', x: '4', jednotka: 'cm' }}; pi jako u kruhu; obrázek přes obrazekTeleso */
  valec?: ZadaniVal;
  /** jehlan, kužel a koule (téma 2.26), např. {{ typ: 'jehlan', a: '12', dano: 'v', x: '5', co: 'S', jednotka: 'cm' }}, {{ typ: 'kuzel', d: '20', v: '12', co: 'V', jednotka: 'cm' }}, {{ typ: 'koule', dano: 'r', x: '3', co: 'V', jednotka: 'cm' }}; pi jako u kruhu; obrázek přes obrazekTeleso */
  jkk?: ZadaniJKK;
  /** kruh a kružnice (téma 2.23), např. {{ typ: 'kruh', dano: 'r', x: '5', hledam: 'S', jednotka: 'cm' }} nebo {{ typ: 'mezikruzi', R: '6', r: '4', jednotka: 'cm' }}; pi: '3,14' (výchozí), '22/7' nebo 'kalkulacka' */
  kruh?: ZadaniK;
  /** u kruhu: obrázek místo výchozího, nebo false (bez obrázku) */
  obrazekKruh?: ObrazekKruhu | false;
  /** u těles: obrázek místo výchozího, nebo false (bez obrázku) */
  obrazekTeleso?: ObrazekT | false;
  /** u obvodů a obsahů: obrázek místo výchozího, nebo false (bez obrázku) */
  obrazekObsah?: ObrazekO | false;
  /** u Pythagorovy věty: obrázek místo výchozího, nebo false (bez obrázku) */
  obrazek?: ObrazekP | false;
  /** čas (téma 2.17), např. {{ typ: 'doba', od: '7.45', do: '10.20' }} nebo {{ typ: 'prevod', x: '2 h 15 min', na: 'min' }} */
  cas?: ZadaniC;
  /** jízdní řád u zadání (téma 2.17) */
  jizdniRad?: JizdniRadZadani;
  /** poměr a měřítko (téma 2.45), např. {{ typ: 'rozdel', celek: '56', pomer: '3 : 5' }} nebo {{ typ: 'skutecnost', meritko: '1 : 50 000', mapa: '4 cm', na: 'km' }} */
  pomer?: ZadaniPom;
  /** přímá a nepřímá úměrnost, trojčlenka (téma 2.46), např. {{ typ: 'trojclenka', druh: 'prima', a1: '5 praček', b1: '260 kg', a2: '7 praček' }} */
  umernost?: ZadaniUm;
  /** procenta a promile (téma 2.47), např. {{ typ: 'cast', z: '350 Kč', p: '20' }} nebo {{ typ: 'zmena', z: '1 250 Kč', p: '12', smer: 'sniz' }} */
  procenta?: ZadaniPr;
  /** výrazy s proměnnou (téma 2.49), např. {{ typ: 'hodnota', vyraz: '3a + 5', hodnoty: { a: '4' } }} */
  vyrazy?: ZadaniV;
  /** rostoucí vzor nakreslený u zadání: první tři obrázky (téma 2.49) */
  vzor?: DruhVzoru;
  /** mnohočleny (téma 2.50), např. {{ typ: 'uprav', zapis: '(x + 2)(x - 1)' }} */
  mnohocleny?: ZadaniMn;
  /** vytýkání a vzorce (téma 2.51), např. {{ typ: 'rozloz', zapis: '12x^2 - 8x', vytkni: true }} nebo {{ typ: 'vzorec', zapis: '(3x + 2)^2' }} */
  vytykani?: ZadaniR;
  /** lomené výrazy a rovnice s neznámou ve jmenovateli (téma 2.56), např. {{ typ: 'uprav', zapis: 'x/(x - 5) + 2/x' }} nebo {{ typ: 'rovnice', zapis: '3/(x - 1) = 2/x', zkouska: true }} */
  lomene?: ZadaniL;
  /** lineární rovnice, zkouška a vzorce (téma 2.52), např. {{ typ: 'rovnice', zapis: '4(x + 1) = 3x + 7', zkouska: true }}; u typu 'vahy' se nakreslí i váhy */
  rovnice?: ZadaniRov;
  /** slovní úloha řešená rovnicí (téma 2.53), např. {{ typ: 'protiSobe', s: 90, v: [70, 50] }}; zadání a odpověď se vezmou z knihovny, u pohybu se nakreslí trasa */
  slovni?: ZadaniSl;
  /** lineární nerovnice (téma 2.54), např. {{ typ: 'nerovnice', zapis: '3x - 2 < x + 4', obor: 'N', zkouska: true }}; řešení se nakreslí na číselné ose v postupu */
  nerovnice?: ZadaniNer;
  /** soustava dvou lineárních rovnic (téma 2.55), např. {{ typ: 'soustava', rovnice: ['2x + y = 1', 'x - 2y = 8'], metoda: 'dosazovaci' }}; u grafické metody se graf nakreslí v postupu */
  soustavy?: ZadaniSou;
  /** lineární funkce (téma 2.58), např. {{ typ: 'pruseciky', predpis: 'y = 3x - 6' }} nebo {{ typ: 'dvaBody', body: [[2, 3], [-1, 6]] }}; graf se nakreslí v postupu */
  linFunkce?: ZadaniLF;
  /** funkce, tabulka a graf, čtení z grafu (téma 2.57), např. {{ typ: 'hodnota', graf: 'teplota', x: 10 }}; u slovní úlohy se graf ukáže pod zadáním */
  funkce?: ZadaniF;
  /** nepřímá úměrnost a kvadratická funkce (téma 2.59), např. {{ typ: 'tabulka', predpis: 'y = 12/x', xs: [-4, -2, 2, 4], graf: true }}; graf se nakreslí v postupu */
  nelin?: ZadaniNK;
  /** grafy a diagramy (téma 2.40), např. {{ typ: 'zmena', graf: 'doprava', co: 'pokles' }} nebo {{ typ: 'venn2', mnoziny: ['fotbal', 'florbal'], univerzum: 'třída', celkem: 28, a: 15, b: 10, ab: 4 }}; diagram ze zadání se ukáže nad postupem */
  grafy?: ZadaniG;
  /** průměr, medián, modus, odlehlé hodnoty, vzorek (témata 2.41 a 2.42), např. {{ typ: 'prumer', data: [15, 19, 20, 0, 36] }} nebo {{ typ: 'median', data: [3, 13, 7, 5] }} */
  statistika?: ZadaniS;
  /** pravděpodobnost (téma 2.44), např. {{ typ: 'dveKostky', jev: { typ: 'soucet', k: 7 } }} nebo {{ typ: 'tahy', barvy: […], vraceni: false, jev: { typ: 'obe', b: 0 } }} */
  pst?: ZadaniPst;
  /** kombinatorika (téma 2.43), např. {{ typ: 'soucin', skupiny: [{ nazev: 'pečivo', moznosti: ['rohlík', 'bageta'] }, …] }} nebo {{ typ: 'vyber', prvky: ['A', 'B', 'C'], k: 2, vraceni: false, poradi: false }} */
  kombinatorika?: ZadaniKomb;
  /** úhly (téma 2.27), např. {{ typ: 'vypocet', a: "72° 53'", op: '+', b: "29° 34'" }}, {{ typ: 'prevod', x: "130'", na: 'stupne' }}, {{ typ: 'rovnobezky', x: '110°', dano: 1, hledam: 4 }}, {{ typ: 'hodiny', cas: '17.30' }} */
  uhly?: ZadaniU;
  /** u úhlů: obrázek místo výchozího, nebo false (bez obrázku) */
  obrazekUhel?: ObrazekU | false;
  /** trojúhelník (téma 2.28), např. {{ typ: 'nerovnost', a: '3', b: '4', c: '5' }}, {{ typ: 'tretiUhel', alfa: '50°', beta: '60°' }}, {{ typ: 'teziste', x: '9', dano: 'teznice', hledam: 'kVrcholu' }} */
  trojuhelnik?: ZadaniTroj;
  /** u trojúhelníku: obrázek místo výchozího, nebo false (bez obrázku) */
  obrazekTrojuhelnik?: ObrazekTr | false;
  /** shodná zobrazení (témata 2.29, 2.30), např. {{ typ: 'bod', z: { typ: 'osova', osa: { smer: 'svisla', k: 5 } }, A: [2, 3] }}, {{ typ: 'osy', id: 'obdelnik' }} */
  zobrazeni?: ZadaniZ;
  /** u shodných zobrazení: obrázek místo výchozího, nebo false (bez obrázku) */
  obrazekZobrazeni?: ObrazekZ | false;
  /** čtyřúhelníky (téma 2.31), např. {{ typ: 'ctvrtyUhel', alfa: '80°', beta: '100°', gama: '70°' }}, {{ typ: 'lichobeznik', druh: 'obecny', x: '70°', y: '55°', hledam: 'gama' }} */
  ctyruhelnik?: ZadaniCtyr;
  /** u čtyřúhelníku: obrázek místo výchozího, nebo false (bez obrázku) */
  obrazekCtyruhelnik?: ObrazekC | false;
  /** shodnost trojúhelníků (téma 2.32), např. {{ typ: 'rozhodni', t1: { v: 'ABC', s: { AB: '5' }, u: { A: '40', B: '75' } }, t2: { … } }}, {{ typ: 'dopocitej', zapis: ['ABC', 'MKL'], t1: { … }, hledam: 'KL' }} */
  shodnost?: ZadaniShod;
  /** u shodnosti: obrázek místo výchozího, nebo false (bez obrázku) */
  obrazekShodnost?: ObrazekS | false;
  /** podobnost (téma 2.38), např. {{ typ: 'rozhodni', t1: { v: 'ABC', s: { AB: '4', BC: '6', AC: '8' } }, t2: { … } }}, {{ typ: 'vyska', druh: 'stin', vA: '2', sA: '1,5', sB: '12' }}, {{ typ: 'zmena', co: 'obsah', k: '3', x1: '5' }} */
  podobnost?: ZadaniPodob;
  /** u podobnosti: obrázek místo výchozího, nebo false (bez obrázku) */
  obrazekPodobnost?: ObrazekPd | false;
  /** finanční matematika (téma 2.48), např. {{ typ: 'urok', j: '12 000 Kč', p: '13', doba: '6 měsíců' }}, {{ typ: 'smena', smer: 'kupuji', castka: '200 EUR', kurz: '25,96' }}; u porovnání nabídek se tabulka ukáže nad postupem */
  finance?: ZadaniFin;
  /** číselné řady (téma 2.60), např. {{ typ: 'dalsi', rada: '1, 4, 9, 16' }} nebo {{ typ: 'patri', vyraz: 'n^2 + 2', cislo: '123' }} */
  rady?: ZadaniRad;
  /** rostoucí obrazce nakreslené u zadání (téma 2.60), např. {{ druh: 'schody', pocet: 3 }} */
  obrazce?: { druh: DruhObrazce; pocet?: number };
  /** opakující se vzor tvarů u zadání (téma 2.60) */
  koralky?: { vzor: string[]; pocet: number };
  /** goniometrické funkce (téma 2.39), např. {{ typ: 'strana', uhel: '35', znam: 'prep', x: '8', hledam: 'prot', jednotka: 'cm' }}, {{ typ: 'uhel', strany: { prot: '3', pril: '4' } }}, {{ typ: 'stoupani', procenta: '12' }} */
  goniometrie?: ZadaniGon;
  /** u goniometrických funkcí: obrázek místo výchozího, nebo false (bez obrázku) */
  obrazekGon?: ObrazekG | false;
  /** konstrukce (téma 2.33), např. {{ typ: 'trojuhelnik', v: 'ABC', s: { AB: '6', AC: '4' }, u: { A: '50' } }}, {{ typ: 'osaUsecky', delka: '6' }} */
  konstrukce?: ZadaniKon;
  /** množiny bodů a Thaletova kružnice (téma 2.34), např. {{ typ: 'mnozina', druh: 'thalet', delka: '6' }}, {{ typ: 'spolecne', ab: '6', podminky: [{ stejne: true }, { pravy: true }] }} */
  mnozinaBodu?: ZadaniMB;
  /** vzájemná poloha kružnice a přímky, dvou kružnic, tečna (téma 2.35), např. {{ typ: 'primka', r: '5', v: '3' }}, {{ typ: 'tecnyZBodu', r: '2,5', d: '6' }} */
  polohaKruznice?: ZadaniKP;
  /** pohledy, volné rovnoběžné promítání, sítě a řezy (téma 2.36), např. {{ typ: 'pohledy', plan: '210/110' }}, {{ typ: 'vrp', teleso: 'krychle', a: '4' }}, {{ typ: 'rez', teleso: 'valec', r: '3', v: '8', rez: 'osa' }}; obrázek přes obrazekTeleso */
  promitani?: ZadaniPT;
  /** soustava souřadnic (téma 2.37), např. {{ typ: 'cti', A: [3, -2] }}, {{ typ: 'zobrazeni', z: { typ: 'posunuti', v: [4, -3] }, body: [[1, 2], [3, 2], [2, 5]] }}; obrázek jde vypnout přes obrazekZobrazeni={false} */
  souradnice?: ZadaniSour;
  /** algebraické dlaždice nakreslené u zadání (téma 2.50) */
  dlazdice?: DlazdiceZadani;
  /** u procent: procentový pruh (výchozí ano, když ho typ úlohy má), nebo false */
  pruh?: boolean;
  /** u rozdělení v poměru: obrázek s dílky (výchozí ano), nebo false */
  dilky?: boolean;
  nadpis?: string;
}

function cislo(zapis: string): Cislo {
  if (/[,.]/.test(zapis)) return { typ: 'des', x: des(zapis) };
  const o = nacistOperand(zapis);
  if (!o) throw new Error(`ResenyPriklad: neplatný zápis ${zapis}`);
  return { typ: 'zlomek', o };
}

function zlomek(zapis: string): Zlomek {
  const p = precti(zapis);
  if (!p) throw new Error(`ResenyPriklad: neplatný zápis ${zapis}`);
  return p.hodnota;
}

/** Řešený příklad v textu: postup se spočítá stejnou knihovnou jako kalkulačka. */
export default function ResenyPriklad(props: Props) {
  let r: ReseniZobrazeni & { zadaniTex: string };
  /** titulek: střídá se text a matematika (liché položky jsou LaTeX) */
  let titulek: string[];
  let osa: OsaZadani | undefined;
  let osaPosun: { od: number; o: number } | undefined;
  let stupnice: StupniceZadani | undefined;
  let obrazek: ObrazekP | undefined;
  let obrazekO: ObrazekO | undefined;
  let obrazekT: ObrazekT | undefined;
  let obrazekK: ObrazekKruhu | undefined;
  let dilky: DilkyZadani | undefined;
  let graf: GrafZadani | undefined;
  let pruh: PruhZadani | undefined;
  let sl: ReseniSl | undefined;
  let grafF: GrafFunkceZadani | undefined;
  let diagram: DiagramZadani | undefined;
  let obrazekU: ObrazekU | undefined;
  let obrazekTr: ObrazekTr | undefined;
  let obrazekZ: ObrazekZ | undefined;
  let obrazekC: ObrazekC | undefined;
  let obrazekS: ObrazekS | undefined;
  let obrazekPd: ObrazekPd | undefined;
  let obrazekGon: ObrazekG | undefined;
  if (props.konstrukce) {
    const x = resKon(props.konstrukce);
    r = x.r;
    titulek = x.titulek;
  } else if (props.mnozinaBodu) {
    const x = resMB(props.mnozinaBodu);
    r = x.r;
    titulek = x.titulek;
  } else if (props.polohaKruznice) {
    const x = resKP(props.polohaKruznice);
    r = x.r;
    titulek = x.titulek;
  } else if (props.promitani) {
    const x = resPT(props.promitani);
    r = x.r;
    titulek = x.titulek;
    obrazekT = props.obrazekTeleso === false ? undefined : props.obrazekTeleso ?? x.obrazek;
  } else if (props.souradnice) {
    const x = resSour(props.souradnice);
    r = x.r;
    titulek = x.titulek;
    obrazekZ = props.obrazekZobrazeni === false ? undefined : props.obrazekZobrazeni ?? x.obrazek;
  } else if (props.goniometrie) {
    const x = resGon(props.goniometrie);
    r = x.r;
    titulek = x.titulek;
    obrazekGon = props.obrazekGon === false ? undefined : props.obrazekGon ?? x.obrazek;
  } else if (props.podobnost) {
    const x = resPodob(props.podobnost);
    r = x.r;
    titulek = x.titulek;
    obrazekPd = props.obrazekPodobnost === false ? undefined : props.obrazekPodobnost ?? x.obrazek;
  } else if (props.shodnost) {
    const x = resShod(props.shodnost);
    r = x.r;
    titulek = x.titulek;
    obrazekS = props.obrazekShodnost === false ? undefined : props.obrazekShodnost ?? x.obrazek;
  } else if (props.ctyruhelnik) {
    const x = resCtyr(props.ctyruhelnik);
    r = x.r;
    titulek = x.titulek;
    obrazekC = props.obrazekCtyruhelnik === false ? undefined : props.obrazekCtyruhelnik ?? x.obrazek;
  } else if (props.zobrazeni) {
    const x = resZ(props.zobrazeni);
    r = x.r;
    titulek = x.titulek;
    obrazekZ = props.obrazekZobrazeni === false ? undefined : props.obrazekZobrazeni ?? x.obrazek;
  } else if (props.trojuhelnik) {
    const x = resTroj(props.trojuhelnik);
    r = x.r;
    titulek = x.titulek;
    obrazekTr = props.obrazekTrojuhelnik === false ? undefined : props.obrazekTrojuhelnik ?? x.obrazek;
  } else if (props.uhly) {
    const x = resU(props.uhly);
    r = x.r;
    titulek = x.titulek;
    obrazekU = props.obrazekUhel === false ? undefined : props.obrazekUhel ?? x.obrazek;
  } else if (props.rady) {
    const x = resRad(props.rady);
    r = x.r;
    titulek = x.titulek;
  } else if (props.finance) {
    const x = resFin(props.finance);
    r = x.r;
    titulek = x.titulek;
    diagram = x.diagram;
  } else if (props.pst) {
    const x = resPst(props.pst);
    r = x.r;
    titulek = x.titulek;
    diagram = x.diagram;
  } else if (props.kombinatorika) {
    const x = resKomb(props.kombinatorika);
    r = x.r;
    titulek = x.titulek;
    diagram = x.diagram;
  } else if (props.statistika) {
    const x = resS(props.statistika);
    r = x.r;
    titulek = x.titulek;
    diagram = x.diagram;
  } else if (props.grafy) {
    const x = resG(props.grafy);
    r = x.r;
    titulek = x.titulek;
    diagram = x.diagram;
  } else if (props.nelin) {
    const x = resNK(props.nelin);
    r = x.r;
    titulek = x.titulek;
  } else if (props.funkce) {
    const x = resF(props.funkce);
    r = x.r;
    titulek = x.titulek;
    grafF = x.graf;
  } else if (props.linFunkce) {
    const x = resLF(props.linFunkce);
    r = x.r;
    titulek = x.titulek;
  } else if (props.soustavy) {
    const x = resSou(props.soustavy);
    r = x.r;
    titulek = x.titulek;
  } else if (props.nerovnice) {
    const x = resNer(props.nerovnice);
    r = x.r;
    titulek = x.titulek;
  } else if (props.slovni) {
    const x = resSl(props.slovni);
    r = x.r;
    sl = x.r;
    titulek = x.titulek;
  } else if (props.rovnice) {
    const x = resRov(props.rovnice);
    r = x.r;
    titulek = x.titulek;
  } else if (props.lomene) {
    const x = resL(props.lomene);
    r = x.r;
    titulek = x.titulek;
  } else if (props.vytykani) {
    const x = resR(props.vytykani);
    r = x.r;
    titulek = x.titulek;
  } else if (props.mnohocleny) {
    const x = resMn(props.mnohocleny);
    r = x.r;
    titulek = x.titulek;
  } else if (props.vyrazy) {
    const x = resV(props.vyrazy);
    r = x.r;
    titulek = x.titulek;
  } else if (props.procenta) {
    const x = resPr(props.procenta);
    r = x.r;
    titulek = x.titulek;
    pruh = props.pruh === false ? undefined : x.pruh;
  } else if (props.umernost) {
    const x = resUm(props.umernost);
    r = x.r;
    titulek = x.titulek;
    graf = x.graf;
  } else if (props.pomer) {
    const x = resPom(props.pomer);
    r = x.r;
    titulek = x.titulek;
    dilky = props.dilky === false ? undefined : x.dilky;
  } else if (props.cas) {
    const x = resC(props.cas);
    r = x.r;
    titulek = x.titulek;
  } else if (props.kruh) {
    const x = resK(props.kruh);
    r = x.r;
    titulek = x.titulek;
    obrazekK = props.obrazekKruh === false ? undefined : props.obrazekKruh ?? x.obrazek;
  } else if (props.jkk) {
    const x = resJKK(props.jkk);
    r = x.r;
    titulek = x.titulek;
    obrazekT = props.obrazekTeleso === false ? undefined : props.obrazekTeleso ?? x.obrazek;
  } else if (props.valec) {
    const x = resVal(props.valec);
    r = x.r;
    titulek = x.titulek;
    obrazekT = props.obrazekTeleso === false ? undefined : props.obrazekTeleso ?? x.obrazek;
  } else if (props.hranoly) {
    const x = resH(props.hranoly);
    r = x.r;
    titulek = x.titulek;
    obrazekT = props.obrazekTeleso === false ? undefined : props.obrazekTeleso ?? x.obrazek;
  } else if (props.telesa) {
    const x = resT(props.telesa);
    r = x.r;
    titulek = x.titulek;
    obrazekT = props.obrazekTeleso === false ? undefined : props.obrazekTeleso ?? x.obrazek;
  } else if (props.obsahy) {
    const x = resO(props.obsahy);
    r = x.r;
    titulek = x.titulek;
    obrazekO = props.obrazekObsah === false ? undefined : props.obrazekObsah ?? x.obrazek;
  } else if (props.pythagoras) {
    const x = resPy(props.pythagoras);
    r = x.r;
    titulek = x.titulek;
    obrazek = props.obrazek === false ? undefined : props.obrazek ?? x.obrazek;
  } else if (props.mereni) {
    const x = resJ(props.mereni);
    r = x.r;
    titulek = x.titulek;
    stupnice = x.stupnice;
  } else if (props.poradi) {
    const x = resP(props.poradi);
    r = x.r;
    titulek = x.titulek;
  } else if (props.mocninyDeseti) {
    const x = resMD(props.mocninyDeseti);
    r = x.r;
    titulek = x.titulek;
  } else if (props.mocniny) {
    const x = resM(props.mocniny);
    r = x.r;
    titulek = x.titulek;
  } else if (props.racionalni) {
    const x = resQ(props.racionalni);
    r = x.r;
    titulek = x.titulek;
  } else if (props.celaOperace) {
    const u = prectiVypocet(props.celaOperace);
    r = resVypocet(u);
    titulek = ['', r.zadaniTex];
    if (props.naOse) {
      const list = (x: typeof u): number | null => (x.t === 'c' ? x.n : x.t === 'z' ? list(x.v) : null);
      const a = u.t === 'o' ? list(u.a) : null;
      const b = u.t === 'o' ? list(u.b) : null;
      if (u.t !== 'o' || (u.op !== '+' && u.op !== '-') || a === null || b === null) throw new Error(`ResenyPriklad: ${props.celaOperace} nejde nakreslit jako posun`);
      const ps = posun(a, u.op, b);
      osaPosun = { od: ps.od, o: ps.o };
    }
  } else if (props.celaDopln) {
    r = doplnCelaPostup(props.celaDopln);
    titulek = ['', r.zadaniTex];
  } else if (props.celaCisla) {
    const x = resCela(props.celaCisla);
    r = x.r;
    titulek = x.titulek;
    osa = x.osa;
  } else if (props.ulohaZlomky) {
    r = resUlohu(prectiZadani(props.ulohaZlomky));
    titulek = ['', r.zadaniTex];
  } else if (props.naSmisene) {
    const x = naSmisenePostup(zlomek(props.naSmisene));
    if (!x) throw new Error(`ResenyPriklad: ${props.naSmisene} není nepravý zlomek`);
    r = x;
    titulek = ['zapiš ', r.zadaniTex, ' jako smíšené číslo'];
  } else if (props.naNepravy) {
    const m = props.naNepravy.trim().match(/^(\d+) (\d+)\/(\d+)$/);
    if (!m) throw new Error(`ResenyPriklad: ${props.naNepravy} není smíšené číslo`);
    r = naNepravyPostup({ cele: Number(m[1]), c: Number(m[2]), j: Number(m[3]) });
    titulek = ['zapiš ', r.zadaniTex, ' jako nepravý zlomek'];
  } else if (props.naDesetinne) {
    const o = nacistOperand(props.naDesetinne);
    if (!o) throw new Error(`ResenyPriklad: neplatný zápis ${props.naDesetinne}`);
    r = naDesetinnePostup(o, { metoda: props.metodaPrevodu, mist: props.zaokrouhlit });
    titulek =
      props.zaokrouhlit !== undefined
        ? ['zapiš ', r.zadaniTex, ` desetinným číslem a zaokrouhli ${naRad(props.zaokrouhlit)}`]
        : ['zapiš ', r.zadaniTex, ` desetinným číslem${props.metodaPrevodu === 'deleni' ? ' (dělením)' : ''}`];
  } else if (props.naZlomek) {
    r = naZlomekPostup(des(props.naZlomek));
    titulek = ['zapiš ', r.zadaniTex, ' zlomkem'];
  } else if (props.porovnejCisla) {
    const [a, b] = props.porovnejCisla.map(cislo);
    r = porovnejCislaPostup(a, b);
    titulek = ['porovnej ', r.zadaniTex.replace('?', '\\square')];
  } else if (props.konecne) {
    r = konecnePostup(zlomek(props.konecne));
    titulek = ['dá se ', r.zadaniTex, ' zapsat konečným desetinným číslem?'];
  } else if (props.desOperace) {
    const p = prectiPriklad(props.desOperace);
    if (!p) throw new Error(`ResenyPriklad: neplatný výpočet ${props.desOperace}`);
    r = operacePostup(p.a, p.op, p.b, props.zaokrouhlit !== undefined ? { mist: props.zaokrouhlit } : {});
    titulek = props.zaokrouhlit !== undefined ? ['', r.zadaniTex, ` (podíl zaokrouhli ${naRad(props.zaokrouhlit)})`] : ['', r.zadaniTex];
  } else if (props.desVypocet) {
    const m = props.desVypocet.replace(/[−–]/g, '-').match(/^\s*([\d,]+)\s*([+-])\s*([\d,]+)\s*$/);
    if (!m) throw new Error(`ResenyPriklad: neplatný výpočet ${props.desVypocet}`);
    r = scitaniPostup(des(m[1]), m[2] as '+' | '-', des(m[3]));
    titulek = ['', r.zadaniTex];
  } else if (props.desPorovnej) {
    const [a, b] = props.desPorovnej.map(des);
    r = porovnejDesPostup(a, b);
    titulek = ['porovnej ', r.zadaniTex.replace('?', '\\square')];
  } else if (props.desZaokrouhli) {
    const rad = props.rad ?? 1;
    r = zaokrouhliPostup(des(props.desZaokrouhli), rad);
    titulek = ['zaokrouhli ', r.zadaniTex, ` ${naRad(rad)}`];
  } else if (props.desRozbor) {
    r = rozborPostup(des(props.desRozbor));
    titulek = ['co znamená číslo ', r.zadaniTex];
  } else if (props.desZlomek) {
    r = desNaZlomekPostup(des(props.desZlomek));
    titulek = ['zapiš ', r.zadaniTex, ' desetinným zlomkem'];
  } else if (props.zlomekDes) {
    const [c, j] = props.zlomekDes.split('/').map((t) => Number(t.trim()));
    const k = Math.log10(j);
    if (!Number.isInteger(k)) throw new Error(`ResenyPriklad: ${props.zlomekDes} není desetinný zlomek`);
    r = zlomekNaDesPostup(c, k);
    titulek = ['zapiš ', r.zadaniTex, ' desetinným číslem'];
  } else if (props.velicina) {
    const [velka, mala] = (props.jednotky ?? 'm/cm').split('/');
    const j = JEDNOTKY.find((x) => x.velka === velka && x.mala === mala);
    if (!j) throw new Error(`ResenyPriklad: neznámé jednotky ${props.jednotky}`);
    r = velicinaPostup(props.velicina[0], props.velicina[1], j);
    titulek = ['zapiš ', r.zadaniTex, ` v ${velka}`];
  } else if (props.desVyber) {
    r = vyberPostup(props.desVyber.map(des), props.nejmensi ? 'min' : 'max');
    titulek = [`${props.nejmensi ? 'nejmenší' : 'největší'} z čísel ${props.desVyber.map((t) => textD(des(t))).join('; ')}`];
  } else if (props.nsd) {
    const c = props.nsd;
    r = props.metoda === 'vypis' ? nsdVypisPostup(c) : props.metoda === 'euklid' ? euklidPostup(c[0], c[1]) : nsdRozkladPostup(c);
    titulek = [`NSD čísel ${vycet(c)}${props.metoda === 'vypis' ? ' výpisem dělitelů' : props.metoda === 'euklid' ? ' Eukleidovým algoritmem' : ' rozkladem'}`];
  } else if (props.nsn) {
    const c = props.nsn;
    r = props.metoda === 'vypis' ? nsnVypisPostup(c) : nsnRozkladPostup(c);
    titulek = [`NSN čísel ${vycet(c)}${props.metoda === 'vypis' ? ' výpisem násobků' : ' rozkladem'}`];
  } else if (props.soudelna) {
    const [a, b] = props.soudelna;
    r = soudelnaPostup(a, b);
    titulek = [`jsou čísla ${a} a ${b} soudělná?`];
  } else if (props.delitele) {
    r = delitelePostup(props.delitele);
    titulek = ['všichni dělitelé čísla ', String(props.delitele)];
  } else if (props.nasobky) {
    r = nasobkyPostup(props.nasobky, props.pocet ?? 5);
    titulek = ['násobky čísla ', String(props.nasobky)];
  } else if (props.znak && props.delitel) {
    r = znakPostup(props.znak, props.delitel);
    titulek = ['je ', String(props.znak), ` dělitelné ${props.delitel}?`];
  } else if (props.prvocislo) {
    r = prvocisloPostup(props.prvocislo);
    titulek = ['je ', String(props.prvocislo), ' prvočíslo?'];
  } else if (props.rozklad) {
    r = rozkladPostup(props.rozklad);
    titulek = ['rozklad čísla ', String(props.rozklad), ' na prvočinitele'];
  } else if (props.zkrat) {
    r = zkratPostup(zlomek(props.zkrat));
    titulek = ['zkrať na základní tvar ', r.zadaniTex];
  } else if (props.rozsir) {
    const z = zlomek(props.rozsir);
    if (props.na) {
      const x = rozsirNaPostup(z, props.na);
      if (!x) throw new Error(`ResenyPriklad: ${props.rozsir} nejde rozšířit na jmenovatele ${props.na}`);
      r = x;
      titulek = ['rozšiř ', r.zadaniTex, ` na jmenovatele ${props.na}`];
    } else {
      r = rozsirPostup(z, props.cislem ?? 2);
      titulek = ['rozšiř ', r.zadaniTex, ` číslem ${props.cislem ?? 2}`];
    }
  } else if (props.porovnej && props.s) {
    r = porovnejPostup(zlomek(props.porovnej), zlomek(props.s));
    titulek = ['porovnej ', r.zadaniTex.replace('?', '\\square')];
  } else if (props.dopln) {
    const d = {
      zlomek: zlomek(props.dopln),
      zname: props.citatel ? { kde: 'citatel' as const, hodnota: props.citatel } : { kde: 'jmenovatel' as const, hodnota: props.jmenovatel ?? 0 },
    };
    const x = doplnPostup(d);
    if (!x) throw new Error(`ResenyPriklad: doplnění ${props.dopln} nemá řešení`);
    r = x;
    titulek = ['doplň ', texDoplneni(d, '\\square')];
  } else if (props.prevracene) {
    const A = nacistOperand(props.prevracene);
    const x = A && prevracenePostup(A);
    if (!x) throw new Error(`ResenyPriklad: k ${props.prevracene} není převrácené číslo`);
    r = x;
    titulek = ['převrácené číslo k ', r.zadaniTex];
  } else if (props.slozeny) {
    const A = nacistOperand(props.slozeny);
    const B = nacistOperand(props.pod ?? '');
    if (!A || !B) throw new Error(`ResenyPriklad: neplatný složený zlomek ${props.slozeny} / ${props.pod}`);
    r = slozenyPostup(A, B);
    titulek = ['', r.zadaniTex];
  } else if (props.op === '·' || props.op === ':') {
    const A = nacistOperand(props.a ?? '');
    const B = nacistOperand(props.b ?? '');
    if (!A || !B) throw new Error(`ResenyPriklad: neplatný zápis ${props.a} ${props.op} ${props.b}`);
    r = nasobDelPostup(A, props.op, B);
    titulek = ['', r.zadaniTex];
  } else {
    const A = nacistOperand(props.a ?? '');
    const B = nacistOperand(props.b ?? '');
    if (!A || !B || !props.op) throw new Error(`ResenyPriklad: neplatný zápis ${props.a} ${props.op} ${props.b}`);
    r = resPostup(A, props.op as Operace, B);
    titulek = ['', r.zadaniTex];
  }
  const uloha = props.uloha ?? sl?.uloha;
  const odpoved = props.odpoved ?? sl?.odpoved;
  return (
    <div class="box box-postup reseny">
      <div class="box-title">
        <span>
          {uloha ? (
            props.nadpis ?? 'Slovní úloha'
          ) : (
            <>
              {props.nadpis ?? 'Řešený příklad'}: {titulek.map((t, i) => (i % 2 ? <Tex key={i} t={t} /> : t.includes('$') ? <TextSMat key={i} text={t} /> : t))}
            </>
          )}
        </span>
      </div>
      {uloha && (
        <p>
          <TextSMat text={uloha} />
        </p>
      )}
      {uloha && grafF && <GrafFunkce g={grafF} />}
      {diagram && <Diagram d={diagram} />}
      {osa && (
        <OsaCelych
          od={osa.od}
          do={osa.od + osa.dilku * osa.krok}
          krok={osa.krok}
          popsane={osa.popsane}
          body={[{ hodnota: osa.bod, barva: 'var(--accent)', popisek: osa.jmeno ?? 'A' }]}
          popis={`Číselná osa, popsaná jsou čísla ${osa.popsane.join(' a ')}. Vyznačený je bod ${osa.jmeno ?? 'A'}.`}
        />
      )}
      {osaPosun && (
        <OsaCelych
          od={-Math.max(6, Math.abs(osaPosun.od) + 1, Math.abs(osaPosun.od + osaPosun.o) + 1)}
          do={Math.max(6, Math.abs(osaPosun.od) + 1, Math.abs(osaPosun.od + osaPosun.o) + 1)}
          popsane={Math.max(Math.abs(osaPosun.od), Math.abs(osaPosun.od + osaPosun.o)) > 7 ? 'sude' : 'vse'}
          body={[
            { hodnota: osaPosun.od, barva: 'var(--frac-a)', popisek: textCislo(osaPosun.od) },
            { hodnota: osaPosun.od + osaPosun.o, barva: 'var(--frac-b)', popisek: textCislo(osaPosun.od + osaPosun.o) },
          ]}
          sipky={[{ od: osaPosun.od, do: osaPosun.od + osaPosun.o, barva: 'var(--frac-b)', text: `${osaPosun.o < 0 ? 'doleva' : 'doprava'} o ${Math.abs(osaPosun.o)}` }]}
          popis={`Číselná osa: začátek na ${textCislo(osaPosun.od)}, posun o ${Math.abs(osaPosun.o)} ${osaPosun.o < 0 ? 'doleva' : 'doprava'}.`}
        />
      )}
      {stupnice && <Stupnice s={stupnice} />}
      {obrazek && <ObrazekPyth o={obrazek} />}
      {obrazekO && <ObrazekObsah o={obrazekO} />}
      {obrazekT && <ObrazekTeleso o={obrazekT} />}
      {obrazekK && <ObrazekKruh o={obrazekK} />}
      {obrazekU && <ObrazekUhel o={obrazekU} />}
      {obrazekTr && <ObrazekTrojuhelnik o={obrazekTr} />}
      {obrazekZ && <ObrazekZobrazeni o={obrazekZ} />}
      {obrazekC && <ObrazekCtyruhelnik o={obrazekC} />}
      {obrazekS && <ObrazekShodnost o={obrazekS} />}
      {obrazekPd && <ObrazekPodobnost o={obrazekPd} />}
      {obrazekGon && <ObrazekGonio o={obrazekGon} />}
      {props.jizdniRad && <JizdniRad j={props.jizdniRad} />}
      {dilky && <Dilky d={dilky} ukazDilek />}
      {graf && <GrafUmernosti g={graf} />}
      {pruh && <ProcentovyPruh p={pruh} />}
      {props.vzor && <VzorObrazek druh={props.vzor} />}
      {props.obrazce && <ObrazekObrazce {...props.obrazce} />}
      {props.koralky && <Koralky {...props.koralky} />}
      {props.dlazdice && <DlazdiceObrazek d={props.dlazdice} />}
      {props.rovnice?.typ === 'vahy' && <Vahy v={props.rovnice.v} />}
      {sl?.obrazek && <PohybObrazek o={sl.obrazek} />}
      {props.uvaha && (
        <p>
          <strong>Úvaha: </strong>
          <TextSMat text={props.uvaha} />
        </p>
      )}
      <Postup reseni={r} />
      {odpoved && (
        <p class="reseny-odpoved">
          <strong>Odpověď: </strong>
          <TextSMat text={odpoved} />
        </p>
      )}
    </div>
  );
}
