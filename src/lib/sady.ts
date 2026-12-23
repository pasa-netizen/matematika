// Sady příkladů pro procvičování a kontrolní test. Komponenta dostane jen název sady
// (do ostrůvku Astro nejde předat funkci), generátor si najde tady.

import { generuj as genScitani } from './generator-zlomky.ts';
import { generuj as genZaklady } from './generator-zlomky-zaklady.ts';
import { generuj as genNasobeni } from './generator-zlomky-nasobeni.ts';
import { generuj as genDelitelnost } from './generator-delitelnost.ts';
import { generuj as genNsdNsn } from './generator-nsd-nsn.ts';
import { generuj as genDesetinna } from './generator-desetinna.ts';
import { generuj as genDesNasobeni } from './generator-desetinna-nasobeni.ts';
import { generuj as genPrevody } from './generator-prevody.ts';
import { generuj as genUlohy } from './generator-zlomky-ulohy.ts';
import { generuj as genCela } from './generator-cela-cisla.ts';
import { generuj as genCelaOperace } from './generator-cela-operace.ts';
import { generuj as genRacionalni } from './generator-racionalni.ts';
import { generuj as genMocniny } from './generator-mocniny.ts';
import { generuj as genMocninyDeseti } from './generator-mocniny-deseti.ts';
import { generuj as genPoradi } from './generator-poradi.ts';
import { generuj as genJednotky } from './generator-jednotky.ts';
import { generuj as genPythagoras } from './generator-pythagoras.ts';
import { generujMnohouhelniky, generujRovnobezniky, generujTrojuhelniky } from './generator-obsahy.ts';
import { generuj as genTelesa } from './generator-telesa.ts';
import { generuj as genHranoly } from './generator-hranoly.ts';
import { generuj as genKruh } from './generator-kruh.ts';
import { generuj as genValec } from './generator-valec.ts';
import { generuj as genJehlan } from './generator-jehlan-kuzel-koule.ts';
import { generuj as genCas } from './generator-cas.ts';
import { generuj as genPomer } from './generator-pomer.ts';
import { generuj as genUmernost } from './generator-umernost.ts';
import { generuj as genProcenta } from './generator-procenta.ts';
import { generuj as genFinance } from './generator-finance.ts';
import { generuj as genRady } from './generator-rady.ts';
import { generuj as genVyrazy } from './generator-vyrazy.ts';
import { generuj as genMnohocleny } from './generator-mnohocleny.ts';
import { generuj as genRozklad } from './generator-rozklad.ts';
import { generuj as genLomene } from './generator-lomene.ts';
import { generuj as genRovnice } from './generator-rovnice.ts';
import { generuj as genSlovniRovnice } from './generator-slovni-rovnice.ts';
import { generuj as genNerovnice } from './generator-nerovnice.ts';
import { generuj as genSoustavy } from './generator-soustavy.ts';
import { generuj as genLinFunkce } from './generator-linearni-funkce.ts';
import { generuj as genFunkce } from './generator-funkce.ts';
import { generuj as genNeprimaKvadraticka } from './generator-neprima-kvadraticka.ts';
import { generuj as genGrafy } from './generator-grafy.ts';
import { generuj as genPrumer } from './generator-prumer.ts';
import { generuj as genMedian } from './generator-median.ts';
import { generuj as genPst } from './generator-pravdepodobnost.ts';
import { generuj as genKombinatorika } from './generator-kombinatorika.ts';
import { generuj as genUhly } from './generator-uhly.ts';
import { generuj as genTrojuhelnik } from './generator-trojuhelnik.ts';
import { generuj as genOsova } from './generator-osova.ts';
import { generuj as genShodnosti } from './generator-shodnosti.ts';
import { generuj as genCtyruhelniky } from './generator-ctyruhelniky.ts';
import { generuj as genShodnost } from './generator-shodnost.ts';
import { generuj as genPodobnost } from './generator-podobnost.ts';
import { generuj as genGoniometrie } from './generator-goniometrie.ts';
import { generuj as genKonstrukce } from './generator-konstrukce.ts';
import { generuj as genMnoziny } from './generator-mnoziny.ts';
import { generuj as genPolohaKruznic } from './generator-poloha-kruznic.ts';
import { generuj as genPromitani } from './generator-promitani.ts';
import { generuj as genSouradnice } from './generator-souradnice.ts';
import type { Priklad, Uroven } from './priklad.ts';

export interface Sada {
  generuj: (uroven: Uroven, seed: number, volby?: { slovni?: boolean; typ?: string }) => Priklad;
  popisUrovni: Record<Uroven, string>;
  /** klíč pro uložení skóre v prohlížeči */
  klic: string;
  /** co žák po úspěšném testu „ovládá“ */
  dovednost: string;
  /** složení kontrolního testu */
  test: { u: Uroven; slovni?: boolean; typ?: string }[];
  /** pokyn nad testem */
  pokynTestu: string;
}

export const SADY = {
  scitani: {
    generuj: genScitani,
    popisUrovni: {
      1: 'Stejní jmenovatelé, nebo je jeden jmenovatel násobkem druhého.',
      2: 'Různí jmenovatelé: hledáš společného jmenovatele (NSN).',
      3: 'Smíšená čísla, celá čísla a slovní úlohy ze života.',
    },
    klic: 'procvicovani-zlomky-scitani',
    dovednost: 'Sčítání a odčítání zlomků ovládáš.',
    test: [{ u: 1 }, { u: 1 }, { u: 2 }, { u: 2 }, { u: 2 }, { u: 3, slovni: false }, { u: 3, slovni: false }, { u: 3, slovni: true }],
    pokynTestu: 'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Výsledky zapiš v základním tvaru.',
  },
  zaklady: {
    generuj: genZaklady,
    popisUrovni: {
      1: 'Rozšiř daným číslem, zkrať jedním krokem, doplň chybějící číslo, porovnej zlomky se stejným jmenovatelem nebo čitatelem.',
      2: 'Základní tvar u větších čísel, doplňování přes krácení, porovnání zlomků s různými jmenovateli.',
      3: 'Slovní úlohy: jaká je to část celku, kolik je to kusů, kdo má víc.',
    },
    klic: 'procvicovani-zlomky-zaklady',
    dovednost: 'Rozšiřování, krácení i porovnávání zlomků ovládáš.',
    test: [
      { u: 1, typ: 'rozsir' },
      { u: 1, typ: 'porovnej' },
      { u: 2, typ: 'zkrat' },
      { u: 2, typ: 'dopln' },
      { u: 2, typ: 'porovnej' },
      { u: 3, typ: 'cast' },
      { u: 3, typ: 'kdoVic' },
      { u: 3, typ: 'mnozstvi' },
    ],
    pokynTestu: 'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Zkrácené zlomky zapiš v základním tvaru.',
  },
  nasobeni: {
    generuj: genNasobeni,
    popisUrovni: {
      1: 'Zlomek krát celé číslo, zlomek z čísla, převrácené číslo, součin malých zlomků, dělení celým číslem.',
      2: 'Násobení s krácením křížem, dělení zlomkem, složený zlomek.',
      3: 'Smíšená čísla a slovní úlohy ze života, ve kterých násobíš nebo dělíš.',
    },
    klic: 'procvicovani-zlomky-nasobeni',
    dovednost: 'Násobení a dělení zlomků ovládáš.',
    test: [
      { u: 1, typ: 'celym' },
      { u: 1, typ: 'prevracene' },
      { u: 2, typ: 'nasob' },
      { u: 2, typ: 'del' },
      { u: 2, typ: 'slozeny' },
      { u: 3, typ: 'smisene' },
      { u: 3, typ: 'slovniNasob' },
      { u: 3, typ: 'slovniDel' },
    ],
    pokynTestu: 'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Výsledky zapiš v základním tvaru, nepravý zlomek můžeš zapsat i jako smíšené číslo.',
  },
  ulohy: {
    generuj: genUlohy,
    popisUrovni: {
      1: 'Zlomek z celku po dílcích, jakou částí celku je daný počet, jaká část zbývá (stejní jmenovatelé).',
      2: 'Kolik zbylo, celek ze známé části, jaká část zbývá (různí jmenovatelé), zdražení a sleva o část, smíšená čísla.',
      3: 'Část ze zbytku, celek ze zbytku, původní cena před zdražením nebo slevou, násobení a dělení zlomků v úloze.',
    },
    klic: 'procvicovani-zlomky-ulohy',
    dovednost: 'Slovní úlohy se zlomky ovládáš.',
    test: [
      { u: 1, typ: 'castZCelku' },
      { u: 1, typ: 'jakaCast' },
      { u: 2, typ: 'zbytek' },
      { u: 2, typ: 'celekZCasti' },
      { u: 2, typ: 'zbyvajiciCast' },
      { u: 3, typ: 'castZeZbytku' },
      { u: 3, typ: 'celekZeZbytku' },
      { u: 3, typ: 'puvodni' },
    ],
    pokynTestu: 'Vyřeš všechny úlohy, pak klikni na Vyhodnotit. Počty a částky piš jako číslo, části celku jako zlomek v základním tvaru (3/4).',
  },
  delitelnost: {
    generuj: genDelitelnost,
    popisUrovni: {
      1: 'Násobky, je to násobek nebo dělitel, dělitelé malých čísel, znaky dělitelnosti 2, 5 a 10.',
      2: 'Znaky dělitelnosti 3, 4, 6 a 9, všichni dělitelé čísla do 100, prvočísla, rozklad malých čísel.',
      3: 'Rozklad na prvočinitele, doplnění číslice, znaky 8 a 25 a slovní úlohy ze života.',
    },
    klic: 'procvicovani-delitelnost',
    dovednost: 'Dělitelnost, prvočísla i rozklad na prvočinitele ovládáš.',
    test: [
      { u: 1, typ: 'nasobky' },
      { u: 1, typ: 'znak' },
      { u: 2, typ: 'delitele' },
      { u: 2, typ: 'znak' },
      { u: 2, typ: 'prvocislo' },
      { u: 3, typ: 'rozklad' },
      { u: 3, typ: 'doplnCifru' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu: 'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Seznam čísel piš oddělený čárkami (1, 2, 4), rozklad jako součin (2*2*3).',
  },
  nsdNsn: {
    generuj: genNsdNsn,
    popisUrovni: {
      1: 'Malá čísla: společní dělitelé a NSD výpisem dělitelů, NSN výpisem násobků, soudělná a nesoudělná čísla.',
      2: 'NSD a NSN rozkladem na prvočinitele, všichni společní dělitelé, soudělnost větších čísel.',
      3: 'Tři čísla najednou, větší čísla a slovní úlohy, ve kterých sám/sama poznáš, jestli hledáš NSD, nebo NSN.',
    },
    klic: 'procvicovani-nsd-nsn',
    dovednost: 'NSD, NSN i soudělnost čísel ovládáš.',
    test: [
      { u: 1, typ: 'nsd' },
      { u: 1, typ: 'nsn' },
      { u: 2, typ: 'soudelna' },
      { u: 2, typ: 'nsd' },
      { u: 2, typ: 'nsn' },
      { u: 2, typ: 'spolecniDelitele' },
      { u: 3, typ: 'tri' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu: 'Vyřeš všechny příklady, pak klikni na Vyhodnotit. NSD a NSN zapiš jako číslo, seznam společných dělitelů odděl čárkami (1, 2, 4).',
  },
  desetinna: {
    generuj: genDesetinna,
    popisUrovni: {
      1: 'Řády, čtení a zápis, desetinné zlomky, porovnání, zaokrouhlení na jednotky a desetiny, sčítání a odčítání čísel se stejným počtem desetinných míst, zápis veličin.',
      2: 'Tisíciny, různý počet desetinných míst (8,7 a 8,65), zaokrouhlení s přechodem (15,96 na desetiny), odčítání od celého čísla, výběr největšího čísla.',
      3: 'Tři čísla najednou, náročnější zaokrouhlování a slovní úlohy ze života s více desetinnými místy.',
    },
    klic: 'procvicovani-desetinna',
    dovednost: 'Zápis, porovnávání, zaokrouhlování, sčítání i odčítání desetinných čísel ovládáš.',
    test: [
      { u: 1, typ: 'cteni' },
      { u: 2, typ: 'desNaZlomek' },
      { u: 2, typ: 'porovnej' },
      { u: 2, typ: 'zaokrouhli' },
      { u: 2, typ: 'secti' },
      { u: 2, typ: 'odecti' },
      { u: 3, typ: 'tri' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu: 'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Desetinná čísla piš s čárkou (3,25), desetinný zlomek jako 45/100. Zaokrouhlený výsledek piš se všemi místy, i s nulou na konci (16,0).',
  },
  desetinnaNasobeni: {
    generuj: genDesNasobeni,
    popisUrovni: {
      1: 'Násobení a dělení 10, 100 a 1 000, desetinné číslo krát přirozené číslo zpaměti i písemně, jednoduché slovní úlohy.',
      2: 'Násobení dvou desetinných čísel, dělení přirozeným i desetinným číslem beze zbytku (0 celých, připisování nul).',
      3: 'Dělení se zaokrouhlením podílu, příklady se dvěma operacemi a slovní úlohy ze života.',
    },
    klic: 'procvicovani-desetinna-nasobeni',
    dovednost: 'Násobení a dělení desetinných čísel ovládáš.',
    test: [
      { u: 1, typ: 'posun' },
      { u: 1, typ: 'nasobPrir' },
      { u: 2, typ: 'nasobZpameti' },
      { u: 2, typ: 'nasob' },
      { u: 2, typ: 'delPrir' },
      { u: 2, typ: 'delDes' },
      { u: 3, typ: 'zaokrouhli' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu: 'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Desetinná čísla piš s čárkou (3,25). Zaokrouhlený výsledek piš se zadaným počtem desetinných míst, i s nulou na konci (4,30).',
  },
  prevody: {
    generuj: genPrevody,
    popisUrovni: {
      1: 'Malá smíšená čísla tam a zpět, známé zlomky (polovina, čtvrtiny, pětiny, desetiny) jako desetinné číslo, desetinné číslo s jedním místem jako zlomek.',
      2: 'Rozšíření na 10, 100, 1 000 nebo dělení, zlomky, které je třeba nejdřív zkrátit, desetinná čísla se dvěma a třemi místy na zlomek a smíšené číslo, konečné, nebo periodické?',
      3: 'Periodická čísla a jejich zaokrouhlení, porovnání zlomku s desetinným číslem a slovní úlohy ze života.',
    },
    klic: 'procvicovani-prevody',
    dovednost: 'Smíšená čísla i převody mezi zlomky a desetinnými čísly ovládáš.',
    test: [
      { u: 1, typ: 'naSmisene' },
      { u: 1, typ: 'naNepravy' },
      { u: 2, typ: 'naDesetinne' },
      { u: 2, typ: 'naZlomek' },
      { u: 2, typ: 'konecne' },
      { u: 3, typ: 'periodicke' },
      { u: 3, typ: 'porovnej' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Smíšené číslo piš s mezerou (2 3/4), zlomek takto: 11/4, desetinné číslo s čárkou (0,75). Zaokrouhlený výsledek piš se zadaným počtem desetinných míst.',
  },
  cela: {
    generuj: genCela,
    popisUrovni: {
      1: 'Záporné číslo v běžné situaci (teploměr, výtah, hladina, účet), číslo na ose s malým dílkem, opačné číslo, absolutní hodnota, porovnání dvou čísel.',
      2: 'Osa s dílkem 5, 10 nebo 25, zápis −(−7), výpočty s absolutními hodnotami, porovnání výrazů, seřazení pěti čísel, |x| = 5.',
      3: 'Celá čísla v rozmezí (−4 < x < 3), |x| < 4, vzdálenost dvou čísel na ose, seřazení s absolutními hodnotami a slovní úlohy.',
    },
    klic: 'procvicovani-cela-cisla',
    dovednost: 'Celá čísla na ose, opačné číslo, absolutní hodnotu i porovnávání ovládáš.',
    test: [
      { u: 1, typ: 'situace' },
      { u: 1, typ: 'osa' },
      { u: 2, typ: 'opacne' },
      { u: 2, typ: 'absVyraz' },
      { u: 2, typ: 'porovnej' },
      { u: 2, typ: 'usporadej' },
      { u: 3, typ: 'mezi' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu: 'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Záporné číslo piš se znaménkem minus (-5), víc čísel odděl čárkou nebo středníkem (-2, 0, 3).',
  },
  celaOperace: {
    generuj: genCelaOperace,
    popisUrovni: {
      1: 'Sčítání a odčítání čísel do 10 (představ si osu), násobení a dělení v malé násobilce se znaménky, jednoduché slovní úlohy (teplota, výtah, účet).',
      2: 'Větší čísla, odečítání záporného čísla, víc sčítanců najednou, součin tří a více čísel, doplnění chybějícího čísla.',
      3: 'Pořadí operací se závorkami, doplnění u násobení a dělení a slovní úlohy, ve kterých násobíš nebo dělíš záporné číslo.',
    },
    klic: 'procvicovani-cela-operace',
    dovednost: 'Sčítání, odčítání, násobení i dělení celých čísel ovládáš.',
    test: [
      { u: 1, typ: 'scitani' },
      { u: 1, typ: 'nasobeni' },
      { u: 2, typ: 'odcitani' },
      { u: 2, typ: 'retez' },
      { u: 2, typ: 'deleni' },
      { u: 2, typ: 'soucin' },
      { u: 3, typ: 'poradi' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu: 'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Záporné číslo piš se znaménkem minus (-5).',
  },
  racionalni: {
    generuj: genRacionalni,
    popisUrovni: {
      1: 'Záporné číslo zlomkem i desetinným číslem, opačné číslo a absolutní hodnota, porovnání, sčítání se stejným jmenovatelem, násobení a dělení celým číslem.',
      2: 'Porovnání záporných zlomků a desetinných čísel, sčítání a odčítání s různými jmenovateli, násobení a dělení se znaménky, ryze periodické číslo na zlomek.',
      3: 'Neryze periodické číslo na zlomek, seřazení čísel zapsaných různě, pořadí operací a slovní úlohy (teplota, hloubka, účet, dluh).',
    },
    klic: 'procvicovani-racionalni',
    dovednost: 'Racionální čísla, počítání s nimi i převod periodického čísla na zlomek ovládáš.',
    test: [
      { u: 1, typ: 'zapis' },
      { u: 2, typ: 'porovnej' },
      { u: 2, typ: 'scitani' },
      { u: 2, typ: 'odcitani' },
      { u: 2, typ: 'nasobeni' },
      { u: 3, typ: 'periodicke' },
      { u: 3, typ: 'poradi' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Záporné číslo piš se znaménkem minus (-3/4, -2,5), zlomek v základním tvaru, smíšené číslo s mezerou (-1 1/2), desetinné číslo s čárkou.',
  },
  mocniny: {
    generuj: genMocniny,
    popisUrovni: {
      1: 'Druhá mocnina čísel do 30 a celých desítek a stovek, třetí mocnina čísel do 12, odmocnina z druhých mocnin, obsah čtverce a objem krychle.',
      2: 'Mocniny desetinných čísel, zlomků a záporných čísel, odmocnina z desetinného čísla a zlomku, mezi kterými čísly leží odmocnina, platí rovnost?',
      3: 'Zaokrouhlení odmocniny, odhad mocniny, porovnání s odmocninou, výpočty s mocninami a odmocninami a slovní úlohy.',
    },
    klic: 'procvicovani-mocniny',
    dovednost: 'Druhou a třetí mocninu, druhou odmocninu i odhady ovládáš.',
    test: [
      { u: 1, typ: 'ctverec' },
      { u: 1, typ: 'odmocnina' },
      { u: 2, typ: 'desetinne' },
      { u: 2, typ: 'zaporne' },
      { u: 2, typ: 'odmocninaDes' },
      { u: 2, typ: 'mezi' },
      { u: 3, typ: 'zaokrouhli' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Desetinné číslo piš s čárkou (0,09), záporné se znaménkem minus (-8), zlomek takto: 4/9. Dvě čísla odděl středníkem (7; 8). Zaokrouhlený výsledek piš se zadaným počtem desetinných míst.',
  },
  mocninyDeseti: {
    generuj: genMocninyDeseti,
    popisUrovni: {
      1: 'Mocnina jako součin stejných činitelů, součin zapsaný mocninou, mocniny deseti, číslo z tvaru a · 10ⁿ, miliony a miliardy.',
      2: 'Mocniny záporných a desetinných čísel a zlomků, pravidla pro počítání s mocninami, velká a malá čísla ve tvaru a · 10ⁿ, porovnávání, platí rovnost?',
      3: 'Násobení, dělení, sčítání a odčítání čísel ve tvaru a · 10ⁿ, výpočty s mocninami a slovní úlohy.',
    },
    klic: 'procvicovani-mocniny-deseti',
    dovednost: 'Mocniny s přirozeným mocnitelem i zápis velkých a malých čísel pomocí mocnin deseti ovládáš.',
    test: [
      { u: 1, typ: 'mocnina' },
      { u: 1, typ: 'zTvaru' },
      { u: 2, typ: 'znamenko' },
      { u: 2, typ: 'pravidlo' },
      { u: 2, typ: 'naTvar' },
      { u: 2, typ: 'porovnej' },
      { u: 3, typ: 'nasob' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Mocninu piš takto: 2^7, číslo ve tvaru a · 10ⁿ takto: 3,1*10^5 nebo 2*10^-3. Velká čísla můžeš psát s mezerami (310 000), desetinná s čárkou, zlomek takto: 8/27.',
  },
  poradi: {
    generuj: genPoradi,
    popisUrovni: {
      1: 'Násobení a dělení před sčítáním a odčítáním, operace stejné úrovně zleva doprava, jedna závorka, jednoduchá desetinná čísla.',
      2: 'Mocniny a odmocniny, záporná čísla, hranaté závorky, zlomky, platí rovnost? a doplň závorky.',
      3: 'Zlomky i desetinná čísla v jednom příkladu, zlomková čára s výpočtem, složené závorky, mocniny zlomků a slovní úlohy.',
    },
    klic: 'procvicovani-poradi',
    dovednost: 'Pořadí operací s různými typy čísel ovládáš.',
    test: [
      { u: 1, typ: 'prednost' },
      { u: 1, typ: 'zleva' },
      { u: 2, typ: 'mocniny' },
      { u: 2, typ: 'zaporna' },
      { u: 2, typ: 'vnorene' },
      { u: 3, typ: 'smisene' },
      { u: 3, typ: 'slozeny' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Výsledek můžeš zapsat celým číslem, desetinným číslem s čárkou (2,5), zlomkem v základním tvaru (3/4) nebo smíšeným číslem (1 1/2). Záporné číslo piš se znaménkem minus (-8).',
  },
  jednotky: {
    generuj: genJednotky,
    popisUrovni: {
      1: 'Čtení stupnice na pravítku, teploměru, odměrném válci, váze a úhloměru, hodnota dílku, převody délky mezi sousedními jednotkami.',
      2: 'Převody délky, obsahu a objemu (i litry a dm³), složené údaje jako 2 m 35 cm, porovnání údajů v různých jednotkách.',
      3: 'Čtení mezi dílky, velké převody obsahu a objemu (km², ha, m³, ml), palce, stopy a míle, sčítání údajů a slovní úlohy.',
    },
    klic: 'procvicovani-jednotky',
    dovednost: 'Převody jednotek a čtení stupnic ovládáš.',
    test: [
      { u: 1, typ: 'stupnice' },
      { u: 1, typ: 'delka' },
      { u: 2, typ: 'obsah' },
      { u: 2, typ: 'objem' },
      { u: 2, typ: 'slozeny' },
      { u: 3, typ: 'interpolace' },
      { u: 3, typ: 'anglicke' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Piš jen číslo, jednotka je u políčka. Desetinné číslo piš s čárkou (2,5), velké číslo můžeš psát s mezerami (25 000).',
  },
  cas: {
    generuj: genCas,
    popisUrovni: {
      1: 'Jízdní řád (jak dlouho pojedu, kterým spojem, zpoždění), kolik času uplyne mezi dvěma časy, čas plus a minus doba, rozvrh hodin.',
      2: 'Převody mezi sousedními jednotkami (rok, měsíc, týden, den, h, min, s), čtvrt, půl a desetina hodiny, údaj jako 2 h 35 min na minuty a zpět.',
      3: 'Časová pásma, desetinné hodiny (2,4 h = 2 h 24 min), převody přes víc jednotek, dny mezi daty, přestupný rok, čas přes půlnoc a slovní úlohy.',
    },
    klic: 'procvicovani-cas',
    dovednost: 'Počítání s časem, jízdní řády i časová pásma ovládáš.',
    test: [
      { u: 1, typ: 'jizdniRad' },
      { u: 1, typ: 'doba' },
      { u: 2, typ: 'prevod' },
      { u: 2, typ: 'slozeny' },
      { u: 2, typ: 'rozloz' },
      { u: 3, typ: 'pasma' },
      { u: 3, typ: 'desetinne' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Denní dobu piš s tečkou nebo dvojtečkou (17.25 nebo 17:25), dobu s jednotkami (2 h 35 min). Když je u políčka jednotka, stačí číslo.',
  },
  pythagoras: {
    generuj: genPythagoras,
    popisUrovni: {
      1: 'Přepona a odvěsna, když výsledek vyjde celé číslo, délka úsečky ve čtvercové síti, obsahy čtverců nad stranami.',
      2: 'Odmocnina nevyjde přesně a zaokrouhluješ, desetinná čísla, obrácená věta: je trojúhelník pravoúhlý?',
      3: 'Úhlopříčka obdélníku a čtverce, výška rovnoramenného a rovnostranného trojúhelníku, různé jednotky a slovní úlohy.',
    },
    klic: 'procvicovani-pythagoras',
    dovednost: 'Pythagorovu větu ovládáš.',
    test: [
      { u: 1, typ: 'prepona' },
      { u: 1, typ: 'odvesna' },
      { u: 1, typ: 'mrizka' },
      { u: 2, typ: 'zaokrouhli' },
      { u: 2, typ: 'desetinne' },
      { u: 2, typ: 'pravouhly' },
      { u: 3, typ: 'vyska' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Piš jen číslo, jednotka je u políčka. Desetinné číslo piš s čárkou (9,4). Zaokrouhluj až výsledek, ne mezivýsledky.',
  },
  mnohouhelniky: {
    generuj: generujMnohouhelniky,
    popisUrovni: {
      1: 'Obsah útvaru ve čtvercové síti (celé čtverečky a půlky), obvod útvaru ve čtvercové síti, obvod a obsah obdélníku a čtverce.',
      2: 'Desetinná čísla a strany v různých jednotkách, obvod mnohoúhelníku, neznámá strana z obsahu nebo obvodu, útvar tvaru L.',
      3: 'Slovní úlohy: plot, dlažba, koberec, pozemek v arech a hektarech, malování stěny, stejný obvod a jiný obsah, zvětšený čtverec.',
    },
    klic: 'procvicovani-mnohouhelniky',
    dovednost: 'Obvod a obsah čtverce, obdélníku a mnohoúhelníku ovládáš, i ve čtvercové síti.',
    test: [
      { u: 1, typ: 'sitObsah' },
      { u: 1, typ: 'sitObvod' },
      { u: 1, typ: 'obdelnik' },
      { u: 2, typ: 'jednotky' },
      { u: 2, typ: 'mnohouhelnik' },
      { u: 2, typ: 'strana' },
      { u: 2, typ: 'slozeny' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Piš jen číslo, jednotka je u políčka. Desetinné číslo piš s čárkou (7,5), velké číslo můžeš psát s mezerami (43 200).',
  },
  trojuhelniky: {
    generuj: generujTrojuhelniky,
    popisUrovni: {
      1: 'Obsah trojúhelníku ze strany a výšky, pravoúhlý trojúhelník z odvěsen, trojúhelník ve čtvercové síti se stranou po čáře sítě.',
      2: 'Desetinná čísla a různé jednotky, výška nebo strana z obsahu, trojúhelník ve čtvercové síti doplněním na obdélník.',
      3: 'Složené útvary (rozklad a doplnění) a slovní úlohy: štít chaty, plachta, pozemek, šestiúhelník, praporek.',
    },
    klic: 'procvicovani-trojuhelniky',
    dovednost: 'Obsah trojúhelníku i složených útvarů ovládáš.',
    test: [
      { u: 1, typ: 'trojuhelnik' },
      { u: 1, typ: 'sit' },
      { u: 2, typ: 'desetinne' },
      { u: 2, typ: 'zpet' },
      { u: 2, typ: 'doplneni' },
      { u: 3, typ: 'slozeny' },
      { u: 3, typ: 'slozeny' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Piš jen číslo, jednotka je u políčka. Desetinné číslo piš s čárkou (7,5). Nezapomeň dělit dvěma.',
  },
  rovnobezniky: {
    generuj: generujRovnobezniky,
    popisUrovni: {
      1: 'Obsah rovnoběžníku a kosočtverce ze strany a výšky, obsah lichoběžníku, rovnoběžník a lichoběžník ve čtvercové síti.',
      2: 'Desetinná čísla a různé jednotky, kosočtverec z úhlopříček, rovnoběžník se zbytečným údajem, výška z obsahu.',
      3: 'Druhá základna lichoběžníku a slovní úlohy: střecha, zahrada, pole v hektarech, příkop, dlažba, stěna stodoly.',
    },
    klic: 'procvicovani-rovnobezniky',
    dovednost: 'Obsah rovnoběžníku, kosočtverce i lichoběžníku ovládáš.',
    test: [
      { u: 1, typ: 'rovnobeznik' },
      { u: 1, typ: 'lichobeznik' },
      { u: 1, typ: 'sit' },
      { u: 2, typ: 'desetinne' },
      { u: 2, typ: 'kosoctverec' },
      { u: 2, typ: 'past' },
      { u: 2, typ: 'zpet' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Piš jen číslo, jednotka je u políčka. Desetinné číslo piš s čárkou (4,5). Násob stranu výškou, ne dvě strany.',
  },
  telesa: {
    generuj: genTelesa,
    popisUrovni: {
      1: 'Počet krychliček v kvádru, je to síť krychle?, objem a povrch krychle a kvádru s celými čísly.',
      2: 'Desetinná čísla, hrany v různých jednotkách, objem v litrech, povrch nádoby bez víka, hrana nebo výška z objemu či povrchu.',
      3: 'Slovní úlohy: akvárium, bazén v hektolitrech, nátěr nádrže, krabice a kostky, pískoviště, kámen pod vodou, zvětšená krychle.',
    },
    klic: 'procvicovani-telesa',
    dovednost: 'Povrch a objem krychle a kvádru ovládáš.',
    test: [
      { u: 1, typ: 'krychlicky' },
      { u: 1, typ: 'sit' },
      { u: 1, typ: 'objem' },
      { u: 1, typ: 'povrch' },
      { u: 2, typ: 'jednotky' },
      { u: 2, typ: 'bezVika' },
      { u: 2, typ: 'zpet' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Piš jen číslo, jednotka je u políčka. Desetinné číslo piš s čárkou (2,5), velké číslo můžeš psát s mezerami (60 000).',
  },
  hranoly: {
    generuj: genHranoly,
    popisUrovni: {
      1: 'Vrcholy, hrany a stěny hranolu, objem z obsahu podstavy, trojboký hranol s pravoúhlou podstavou, obsah pláště.',
      2: 'Objem a povrch hranolu s podstavou trojúhelník, rovnoběžník, kosočtverec, lichoběžník a šestiúhelník, litry a různé jednotky, výška z objemu.',
      3: 'Slovní úlohy: stan, žlab, půda, příkop, bazén se šikmým dnem, tyčinka, sloupky plotu, rohové akvárium.',
    },
    klic: 'procvicovani-hranoly',
    dovednost: 'Povrch a objem hranolů ovládáš.',
    test: [
      { u: 1, typ: 'prvky' },
      { u: 1, typ: 'objemTroj' },
      { u: 1, typ: 'plast' },
      { u: 2, typ: 'objem' },
      { u: 2, typ: 'povrch' },
      { u: 2, typ: 'jednotky' },
      { u: 2, typ: 'vyska' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Piš jen číslo, jednotka je u políčka. Desetinné číslo piš s čárkou (2,5), velké číslo můžeš psát s mezerami (36 000).',
  },
  kruh: {
    generuj: genKruh,
    popisUrovni: {
      1: 'Kruh a kružnice, poloměr, průměr a tětiva, převod poloměru na průměr, odhad a výpočet délky kružnice z průměru.',
      2: 'Délka kružnice a obsah kruhu z poloměru i průměru, π ≐ 3,14 i 22/7, převody jednotek, půlkruh a čtvrtkruh.',
      3: 'Poloměr a průměr z délky kružnice nebo obsahu, mezikruží, slovní úlohy: kolo a otáčky, pastva, záhon, ubrus, bazén, studna, hodiny, dráha, plech, pizza.',
    },
    klic: 'procvicovani-kruh',
    dovednost: 'Délku kružnice a obsah kruhu ovládáš.',
    test: [
      { u: 1, typ: 'pojmy' },
      { u: 1, typ: 'prumer' },
      { u: 2, typ: 'obvod' },
      { u: 2, typ: 'obsah' },
      { u: 2, typ: 'cast' },
      { u: 3, typ: 'zpet' },
      { u: 3, typ: 'mezikruzi' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Počítej s π, které je v zadání (většinou 3,14). Piš jen číslo, jednotka je u políčka. Desetinné číslo piš s čárkou (2,5).',
  },
  valec: {
    generuj: genValec,
    popisUrovni: {
      1: 'Válec mezi tělesy, podstavy a plášť, síť válce, délka pláště, obsah podstavy a objem s celými čísly.',
      2: 'Objem, plášť a povrch z poloměru i průměru, desetinná čísla, π ≐ 3,14 i 22/7, objem v litrech, nádoba bez víka.',
      3: 'Výška a poloměr z objemu, pláště nebo povrchu, trubka, slovní úlohy: plechovka, sud, bazén, omítka, válec silnice, roura, odměrný válec, příklop, žlab, rovnostranný válec, hrnek.',
    },
    klic: 'procvicovani-valec',
    dovednost: 'Povrch a objem válce ovládáš.',
    test: [
      { u: 1, typ: 'pojmy' },
      { u: 1, typ: 'objemZ' },
      { u: 2, typ: 'objem' },
      { u: 2, typ: 'povrch' },
      { u: 2, typ: 'litry' },
      { u: 3, typ: 'vyska' },
      { u: 3, typ: 'slovni' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Počítej s π, které je v zadání (většinou 3,14). Piš jen číslo, jednotka je u políčka. Desetinné číslo piš s čárkou (2,5).',
  },
  jehlan: {
    generuj: genJehlan,
    popisUrovni: {
      1: 'Jehlan, kužel a koule mezi tělesy, stěny a hrany jehlanu, síť jehlanu a kužele, plášť a povrch jehlanu ze stěnové výšky, objem jehlanu s celými čísly.',
      2: 'Stěnová výška z Pythagorovy věty, povrch a objem pravidelného čtyřbokého jehlanu, objem a povrch kužele, objem a povrch koule, litry.',
      3: 'Výška a hrana jehlanu z objemu, stěnová výška z povrchu, boční hrana, kužel a koule zpátky, slovní úlohy: střecha věže, stan, těžítko, hromada písku, kornout, míč, kopule, kulička, dopravní kužel, trychtýř.',
    },
    klic: 'procvicovani-jehlan',
    dovednost: 'Jehlan, kužel a kouli ovládáš.',
    test: [
      { u: 1, typ: 'pojmy' },
      { u: 1, typ: 'plastJehlanu' },
      { u: 2, typ: 'povrchJehlanu' },
      { u: 2, typ: 'objemKuzele' },
      { u: 2, typ: 'koule' },
      { u: 3, typ: 'zpetJehlan' },
      { u: 3, typ: 'slovni' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Počítej s π, které je v zadání (většinou 3,14). Mezivýsledky nezaokrouhluj. Piš jen číslo, jednotka je u políčka. Desetinné číslo piš s čárkou (2,5).',
  },
  pomer: {
    generuj: genPomer,
    popisUrovni: {
      1: 'Poměr ze situace, základní tvar, doplnění chybějícího členu, rozdělení celku na dílky a míchání podle receptu.',
      2: 'Základní tvar s desetinnými čísly, zlomky a jednotkami, zvětšení a zmenšení v poměru, rovnost poměrů, měřítko mapy, tři členy.',
      3: 'Úměra s neznámým členem, určení měřítka, postupný poměr ze dvou poměrů, celek z části nebo rozdílu a slovní úlohy.',
    },
    klic: 'procvicovani-pomer',
    dovednost: 'Poměr, rozdělení v poměru i měřítko ovládáš.',
    test: [
      { u: 1, typ: 'zapis' },
      { u: 1, typ: 'dopln' },
      { u: 1, typ: 'rozdel' },
      { u: 2, typ: 'zakladni2' },
      { u: 2, typ: 'zmena' },
      { u: 2, typ: 'meritko' },
      { u: 3, typ: 'umera' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Poměr piš s dvojtečkou v základním tvaru (3 : 4), měřítko s jedničkou (1 : 50 000). Více částí odděl středníkem (21; 35). Když je u políčka jednotka, stačí číslo.',
  },
  umernost: {
    generuj: genUmernost,
    popisUrovni: {
      1: 'Poznáš přímou a nepřímou úměrnost ze situace, doplníš tabulku přímé úměrnosti a vyřešíš jednoduchou trojčlenku.',
      2: 'Rozpoznáš úměrnost z tabulky a zdůvodníš to, doplníš tabulku nepřímé úměrnosti, čteš z grafu a sám/sama určíš druh úměrnosti v trojčlence.',
      3: 'Trojčlenka s převodem jednotek, složená trojčlenka a slovní úlohy o více krocích.',
    },
    klic: 'procvicovani-umernost',
    dovednost: 'Přímou a nepřímou úměrnost i trojčlenku ovládáš.',
    test: [
      { u: 1, typ: 'rozpoznej' },
      { u: 1, typ: 'prima' },
      { u: 1, typ: 'neprima' },
      { u: 2, typ: 'tabulka2' },
      { u: 2, typ: 'graf' },
      { u: 2, typ: 'troj' },
      { u: 3, typ: 'slozena' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. U výběru klikni na správnou možnost. Více čísel odděl středníkem (48; 84), desetinnou čárku piš normálně. Když je u políčka jednotka, stačí číslo.',
  },
  procenta: {
    generuj: genProcenta,
    popisUrovni: {
      1: 'Část obrázku v procentech, převody procent na zlomek a desetinné číslo a zpět, jednoduché procentové části a počty procent.',
      2: 'Procentová část, základ a počet procent ve slovních úlohách, promile a převody s desetinnými procenty.',
      3: 'Zdražení a sleva, původní cena, o kolik procent, dvě změny po sobě a slovní úlohy o více krocích.',
    },
    klic: 'procvicovani-procenta',
    dovednost: 'Procenta i promile ovládáš.',
    test: [
      { u: 1, typ: 'sit' },
      { u: 1, typ: 'cast1' },
      { u: 1, typ: 'pocet1' },
      { u: 2, typ: 'zaklad' },
      { u: 2, typ: 'promile' },
      { u: 3, typ: 'zmena' },
      { u: 3, typ: 'puvodni' },
      { u: 3, typ: 'oKolik' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Když je u políčka jednotka (%, Kč, g), stačí napsat číslo. Desetinnou čárku piš normálně (2,5). Zlomek piš takto: 3/4.',
  },
  finance: {
    generuj: genFinance,
    popisUrovni: {
      1: 'Pojmy, úrok za celý rok, daň z úroku, zdražení při inflaci a jednoduchá směna peněz.',
      2: 'Úrok za měsíce a dny, počet dní, úroková sazba, přeplatek úvěru a směna podle kurzovního lístku.',
      3: 'Jistina a doba, porovnání úvěrů, složené úročení, víc let inflace, poplatky ve směnárně a slovní úlohy.',
    },
    klic: 'procvicovani-finance',
    dovednost: 'Ve světě peněz se neztratíš.',
    test: [
      { u: 1, typ: 'pojmy' },
      { u: 1, typ: 'rok' },
      { u: 1, typ: 'inflace' },
      { u: 2, typ: 'urok' },
      { u: 2, typ: 'uver' },
      { u: 2, typ: 'listek' },
      { u: 3, typ: 'jistina' },
      { u: 3, typ: 'slozene' },
    ],
    pokynTestu: 'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Klidně používej kalkulačku. Jednotku (Kč, %) psát nemusíš, stačí číslo. Desetinnou čárku piš normálně (2,5).',
  },
  rady: {
    generuj: genRady,
    popisUrovni: {
      1: 'Řada podle pravidla, kontrola hotové řady, další členy při stálém rozdílu a násobení, opakující se vzor.',
      2: 'Rostoucí obrázky, řady s druhou mocninou, chybějící číslo a rozlišení lineární a nelineární řady.',
      3: 'Náročnější řady bez obrázku, vetřelec, výraz pro n-tý člen, daleký člen, poslední číslice mocniny a slovní úlohy.',
    },
    klic: 'procvicovani-rady',
    dovednost: 'V číselných řadách umíš najít pravidlo a pokračovat v nich, i když je v něm druhá mocnina.',
    test: [
      { u: 1, typ: 'tvor' },
      { u: 1, typ: 'posud' },
      { u: 1, typ: 'dalsi1' },
      { u: 2, typ: 'obrazec' },
      { u: 2, typ: 'dalsi2' },
      { u: 2, typ: 'chybi' },
      { u: 3, typ: 'dalsi3' },
      { u: 3, typ: 'vyraz' },
    ],
    pokynTestu: 'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Víc čísel odděl středníkem (25; 36). Druhou mocninu napiš n² nebo n^2.',
  },
  vyrazy: {
    generuj: genVyrazy,
    popisUrovni: {
      1: 'Hodnota jednoduchého výrazu, slovní spojení výrazem (o 5 větší, dvojnásobek, polovina), jednoduchá situace výrazem a dosazení do vzorce.',
      2: 'Hodnota výrazu pro záporná čísla, zlomky a desetinná čísla, tabulka hodnot, složitější slovní spojení a situace o dvou krocích.',
      3: 'Situace s více proměnnými, rostoucí vzory ze sirek a stolů, kdy výraz nemá smysl a náročnější dosazování.',
    },
    klic: 'procvicovani-vyrazy',
    dovednost: 'Výrazy s proměnnou ovládáš: umíš je sestavit i spočítat jejich hodnotu.',
    test: [
      { u: 1, typ: 'hodnota1' },
      { u: 1, typ: 'zapis1' },
      { u: 1, typ: 'vzorec1' },
      { u: 2, typ: 'hodnota2' },
      { u: 2, typ: 'tabulka' },
      { u: 2, typ: 'zapis2' },
      { u: 3, typ: 'vzor' },
      { u: 3, typ: 'vice' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Výraz piš s proměnnou, třeba 2x - 3 nebo (a + b)/2; násobení můžeš vynechat (3x) nebo psát hvězdičkou. Více čísel odděl středníkem, zlomek piš 3/4.',
  },
  mnohocleny: {
    generuj: genMnohocleny,
    popisUrovni: {
      1: 'Mnohočlen z algebraických dlaždic, sčítání a odčítání mnohočlenů z dlaždic, obsah obdélníku z dlaždic, sčítání podobných členů a pojmy (člen, koeficient, stupeň).',
      2: 'Sčítání a odčítání mnohočlenů, násobení, dělení a umocnění jednočlenů, pravidla pro mocniny, mnohočlen krát jednočlen, dělení jednočlenem a dvojčlen krát dvojčlen s obrázkem.',
      3: 'Násobení mnohočlenů i se dvěma proměnnými, zjednodušení výrazů s více závorkami, mocninné výrazy a jejich hodnota a slovní úlohy.',
    },
    klic: 'procvicovani-mnohocleny',
    dovednost: 'Mnohočleny ovládáš: umíš je sčítat, odčítat, násobit i dělit jednočlenem a používáš pravidla pro mocniny.',
    test: [
      { u: 1, typ: 'dlazdiceSecti' },
      { u: 1, typ: 'podobne' },
      { u: 2, typ: 'scitani' },
      { u: 2, typ: 'pravidla' },
      { u: 2, typ: 'kratJednoclen' },
      { u: 2, typ: 'deleno' },
      { u: 3, typ: 'kratMn' },
      { u: 3, typ: 'zjednodus' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Výsledek napiš upravený, bez závorek a se sečtenými podobnými členy. Mocninu piš se stříškou: 3x^2 - x + 2, a^5. Násobení můžeš vynechat (6ab).',
  },
  lomene: {
    generuj: genLomene,
    popisUrovni: {
      1: 'Kdy má výraz smysl, hodnota po dosazení, krácení jednočlenů a hotových činitelů, sčítání se stejnými jmenovateli, je úprava správně? a rovnice typu 12/x = 3.',
      2: 'Podmínky po rozkladu jmenovatele, krácení po vytknutí, násobení a dělení, rozšiřování, sčítání s různými jmenovateli a rovnice se dvěma zlomky.',
      3: 'Krácení podle vzorců, sčítání, násobení a dělení s rozkladem na součin, složený zlomek, rovnice, u kterých musíš výsledek porovnat s podmínkami, a slovní úlohy.',
    },
    klic: 'procvicovani-lomene',
    dovednost: 'Lomené výrazy ovládáš: umíš určit podmínky, krátit, počítat se zlomky s proměnnou a vyřešit rovnici s neznámou ve jmenovateli.',
    test: [
      { u: 1, typ: 'smysl' },
      { u: 1, typ: 'cinitele' },
      { u: 2, typ: 'vytkni' },
      { u: 2, typ: 'podil' },
      { u: 2, typ: 'ruzni' },
      { u: 2, typ: 'rovnice2' },
      { u: 3, typ: 'vzorce' },
      { u: 3, typ: 'rovnice3' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Lomený výraz napiš jako jeden zkrácený zlomek, čitatele i jmenovatele s více členy dej do závorky: (x + 3)/(2x). Když rovnice nemá řešení, klikni na tlačítko pod polem.',
  },
  rozklad: {
    generuj: genRozklad,
    popisUrovni: {
      1: 'Vytknutí čísla a proměnné, obdélník z dlaždic, doplnění závorky, vytýkání při počítání zpaměti a čtverec z dlaždic (x + b)².',
      2: 'Vytknutí jednočlenu i se znaménkem minus, umocnění dvojčlenu a součin součtu a rozdílu podle vzorců, rozklad a² − b² a a² ± 2ab + b² a vzorce při počítání zpaměti.',
      3: 'Vytknutí společné závorky, postupné vytýkání, vzorce s koeficienty, nejdřív vytknout a pak vzorec, poznat, kdy vzorec nejde, a slovní úlohy.',
    },
    klic: 'procvicovani-rozklad',
    dovednost: 'Vytýkání a vzorce ovládáš: umíš rozložit mnohočlen na součin a umocnit dvojčlen.',
    test: [
      { u: 1, typ: 'cislo' },
      { u: 1, typ: 'promenna' },
      { u: 2, typ: 'jednoclen' },
      { u: 2, typ: 'umocni' },
      { u: 2, typ: 'rozdil' },
      { u: 3, typ: 'zavorka' },
      { u: 3, typ: 'vzorce' },
      { u: 3, typ: 'kombinace' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Rozklad napiš jako součin a vytkni všechno, co jde, třeba 4x(3x - 2) nebo (x + 3)^2. Mocninu piš se stříškou, násobení můžeš vynechat.',
  },
  rovnice: {
    generuj: genRovnice,
    popisUrovni: {
      1: 'Rovnice z vah, rovnice na jednu a dvě úpravy, zkouška dosazením (je číslo řešením?) a myslím si číslo.',
      2: 'Neznámá na obou stranách, závorky a minus před závorkou, kořen zlomkem, vyjádření neznámé z jednoduchého vzorce a výpočet neznámé ze vzorce.',
      3: 'Rovnice se zlomky a desetinnými čísly, kolik má rovnice řešení, rovnice s druhými mocninami, které se odečtou, vzorce s více operacemi a slovní úlohy.',
    },
    klic: 'procvicovani-rovnice',
    dovednost: 'Lineární rovnice ovládáš: umíš je vyřešit ekvivalentními úpravami, ověřit zkouškou a vyjádřit neznámou ze vzorce.',
    test: [
      { u: 1, typ: 'vahy' },
      { u: 1, typ: 'dveUpravy' },
      { u: 2, typ: 'obeStrany' },
      { u: 2, typ: 'zavorky' },
      { u: 2, typ: 'vzorec1' },
      { u: 3, typ: 'zlomky' },
      { u: 3, typ: 'kolik' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Kořen rovnice napiš třeba jako x = 3 nebo x = -2/3. Ze vzorce napiš jen pravou stranu, třeba s/t nebo (o - 2b)/2. Výsledek si ověř zkouškou.',
  },
  slovniRovnice: {
    generuj: genSlovniRovnice,
    popisUrovni: {
      1: 'Dráha za dobu v minutách, doba z rovnice, část práce za několik hodin, která rovnice odpovídá úloze a jednoduchý pohyb proti sobě.',
      2: 'Pohyb proti sobě, dohánění se zpožděním a s náskokem, společná práce dvou, směs dvou druhů zboží, kusy za dvě ceny a smíchání roztoků.',
      3: 'Pohyb se zpožděním a denní dobou, dohoní ho před cílem?, cesta tam a zpět, práce s předstihem a tři přítoky, přítok a odtok, doba jednoho z dvojice, ředění a míchání vody o různé teplotě.',
    },
    klic: 'procvicovani-slovni-rovnice',
    dovednost: 'Slovní úlohy o pohybu, společné práci a směsích umíš převést na rovnici, vyřešit ji a ověřit, že výsledek v úloze dává smysl.',
    test: [
      { u: 1, typ: 'draha' },
      { u: 1, typ: 'ktera' },
      { u: 2, typ: 'proti' },
      { u: 2, typ: 'dohanen' },
      { u: 2, typ: 'prace' },
      { u: 2, typ: 'smes' },
      { u: 3, typ: 'protiCas' },
      { u: 3, typ: 'pracePredem' },
      { u: 3, typ: 'redeni' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Piš jen číslo v jednotce, která je u políčka (desetinné číslo s čárkou, část práce jako zlomek, třeba 2/5), denní dobu jako 10.45. Výsledek si ověř v textu úlohy.',
  },
  nerovnice: {
    generuj: genNerovnice,
    popisUrovni: {
      1: 'Zápis podmínky nerovností (nejvýše, alespoň), nerovnost jako interval, čtení a kreslení řešení na číselné ose, je číslo řešením? a nerovnice na jednu úpravu.',
      2: 'Nerovnice na dvě úpravy, záporné číslo u neznámé (obrácení znaku), neznámá na obou stranách, závorky, řešení v oboru přirozených čísel a řešení vyznačené na ose.',
      3: 'Nerovnice se zlomky a desetinnými čísly, kolik má nerovnice řešení, druhé mocniny, které se odečtou, která přirozená čísla jsou řešením a slovní úlohy.',
    },
    klic: 'procvicovani-nerovnice',
    dovednost: 'Lineární nerovnice ovládáš: umíš je vyřešit, obrátit znak při násobení záporným číslem a zapsat řešení nerovností, intervalem i na číselné ose.',
    test: [
      { u: 1, typ: 'slovy' },
      { u: 1, typ: 'naInterval' },
      { u: 2, typ: 'zaporny' },
      { u: 2, typ: 'obeStrany' },
      { u: 2, typ: 'osaReseni' },
      { u: 3, typ: 'zlomky' },
      { u: 3, typ: 'kolik' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Řešení napiš nerovností, třeba x < 3 nebo x >= -2 (≥ piš jako >=), nebo intervalem, třeba (-inf; 3) nebo <2; inf). Na ose klikni na hraniční číslo a vyber kolečko a směr.',
  },
  soustavy: {
    generuj: genSoustavy,
    popisUrovni: {
      1: 'Je dvojice řešením?, řešení přečtené z grafu, vyjádření neznámé z rovnice, soustava s jednou neznámou už vyjádřenou a součet a rozdíl dvou čísel.',
      2: 'Dosazovací metoda, sčítací metoda (s jedním i dvěma násobeními), soustava, kterou je potřeba nejdřív upravit na základní tvar, a grafické řešení.',
      3: 'Soustavy se zlomky a desetinnými čísly, kolik má soustava řešení, slovní úlohy a která soustava popisuje úlohu.',
    },
    klic: 'procvicovani-soustavy',
    dovednost: 'Soustavy dvou lineárních rovnic ovládáš: umíš je vyřešit dosazovací, sčítací i grafickou metodou, poznat, kolik mají řešení, a vyřešit jimi slovní úlohu.',
    test: [
      { u: 1, typ: 'jeReseni' },
      { u: 1, typ: 'zGrafu' },
      { u: 2, typ: 'dosazovaci' },
      { u: 2, typ: 'scitaci2' },
      { u: 2, typ: 'zakladni' },
      { u: 3, typ: 'zlomky' },
      { u: 3, typ: 'kolik' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Řešení soustavy napiš jako uspořádanou dvojici, třeba [2; -3], nebo jako x = 2, y = -3. U slovní úlohy napiš dvě čísla oddělená středníkem v pořadí, které je v zadání. Výsledek si ověř zkouškou.',
  },
  linearniFunkce: {
    generuj: genLinFunkce,
    popisUrovni: {
      1: 'Hodnota funkce pro dané x, tabulka hodnot podle předpisu, hodnota přečtená z grafu, rostoucí, klesající, nebo konstantní funkce a rozpoznání přímé úměrnosti a lineární funkce z předpisu.',
      2: 'Průsečíky grafu s osami, leží bod na grafu?, přiřazení grafu k předpisu, tabulky k předpisu a předpisu ke grafu, pro které x má funkce danou hodnotu.',
      3: 'Předpis ze dvou bodů a z grafu, předpis po částech lineární funkce, slovní úlohy a rozpoznání přímé úměrnosti z textu.',
    },
    klic: 'procvicovani-linearni-funkce',
    dovednost: 'Lineární funkci ovládáš: sestavíš tabulku a graf, určíš průsečíky s osami, najdeš předpis ze dvou bodů i z grafu, poznáš přímou úměrnost a vyřešíš slovní úlohy.',
    test: [
      { u: 1, typ: 'hodnota' },
      { u: 1, typ: 'druh' },
      { u: 2, typ: 'pruseciky' },
      { u: 2, typ: 'priradTabulku' },
      { u: 3, typ: 'dvaBody' },
      { u: 3, typ: 'zGrafuPredpis' },
      { u: 3, typ: 'poCastech' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Předpis piš jako y = 2x - 3 (zlomek lomítkem: y = x/2 + 1, desetinné číslo čárkou: y = 0,5x). Bod piš jako [2; 0]: nejdřív x, pak y.',
  },
  funkce: {
    generuj: genFunkce,
    popisUrovni: {
      1: 'Která veličina je nezávisle proměnná, čtení z tabulky, hodnota přečtená z grafu, pro které x má funkce danou hodnotu, největší a nejmenší hodnota a graf cesty (jak daleko byl, kdy se vrátil).',
      2: 'Tabulka podle předpisu (i y = x² − 3 nebo y = 12/x), který graf patří k tabulce, který předpis patří ke grafu, kdy funkce roste a kdy klesá, jak dlouho stál a rychlost z grafu.',
      3: 'Je tabulka funkcí? Je čára grafem funkce? Definiční obor a obor hodnot, schodovitá funkce (parkovné), zastávky a nejrychlejší úsek cesty a kdy se dva potkají.',
    },
    klic: 'procvicovani-funkce',
    dovednost: 'Funkce ovládáš: poznáš závislost dvou veličin, sestavíš tabulku podle předpisu, vyčteš z grafu hodnoty, největší a nejmenší hodnotu i to, kde funkce roste a klesá, a poznáš, co je a co není funkce.',
    test: [
      { u: 1, typ: 'zavislost' },
      { u: 1, typ: 'hodnotaZGrafu' },
      { u: 1, typ: 'xZGrafu' },
      { u: 2, typ: 'tabulkaPredpis' },
      { u: 2, typ: 'priradTabulku' },
      { u: 2, typ: 'rychlost' },
      { u: 3, typ: 'jeFunkceGraf' },
      { u: 3, typ: 'schody' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Čísla z grafu čti v jednotkách, které jsou u políčka. Víc čísel odděl středníkem (tabulka) nebo čárkou (všechna x). Desetinné číslo piš s čárkou, třeba 2,5.',
  },
  neprimaKvadraticka: {
    generuj: genNeprimaKvadraticka,
    popisUrovni: {
      1: 'Hodnota funkce y = k/x a y = ax² dosazením, hodnota a x přečtené z grafu hyperboly a paraboly, druh funkce podle předpisu a druh závislosti ze situace.',
      2: 'Tabulka podle předpisu, který graf patří k tabulce, leží bod na grafu?, kvadranty hyperboly, vrchol paraboly, kde funkce roste a kde klesá.',
      3: 'Předpis z bodu a z grafu, který předpis patří ke grafu a který graf k předpisu, druh funkce z tabulky, pro která x má funkce danou hodnotu, slovní úlohy.',
    },
    klic: 'procvicovani-neprima-kvadraticka',
    dovednost: 'Nepřímou úměrnost a kvadratickou funkci ovládáš: sestavíš tabulku, poznáš hyperbolu a parabolu, najdeš předpis z bodu, přiřadíš předpis ke grafu a tabulce a vyřešíš slovní úlohy.',
    test: [
      { u: 1, typ: 'hodnota' },
      { u: 1, typ: 'druhPredpisu' },
      { u: 2, typ: 'tabulka' },
      { u: 2, typ: 'priradTabulku' },
      { u: 3, typ: 'predpisZBodu' },
      { u: 3, typ: 'predpisKGrafu' },
      { u: 3, typ: 'druhTabulky' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu:
      'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Předpis piš jako y = 12/x nebo y = 2x^2 - 3 (druhou mocninu stříškou: x^2, zlomek lomítkem: y = x^2/2, desetinné číslo čárkou: y = 0,5x^2).',
  },
  grafy: {
    generuj: genGrafy,
    popisUrovni: {
      1: 'Hodnota, rozdíl a součet ze sloupcového diagramu, četnost z dat, hodnota ze spojnicového grafu, čtení z Vennova diagramu.',
      2: 'Relativní četnost v procentech, úhel výseče, počet z procent v kruhovém diagramu, největší nárůst a pokles, body v bodovém grafu, doplnění Vennova diagramu, volba vhodného grafu.',
      3: 'Počet z úhlu výseče, chybějící výseč, průnik dvou množin, Vennův diagram tří množin, závislost v bodovém grafu, kolikrát víc.',
    },
    klic: 'procvicovani-grafy',
    dovednost: 'Grafy a diagramy ovládáš: přečteš sloupcový, kruhový, spojnicový i bodový graf, spočítáš relativní četnost a úhel výseče, vyplníš Vennův diagram a víš, který graf se kdy hodí.',
    test: [
      { u: 1, typ: 'sloupecRozdil' },
      { u: 1, typ: 'vennCteni2' },
      { u: 2, typ: 'relativni' },
      { u: 2, typ: 'uhelVysece' },
      { u: 2, typ: 'spojniceZmena' },
      { u: 3, typ: 'zUhlu' },
      { u: 3, typ: 'venn3Oblast' },
      { u: 3, typ: 'zavislost' },
    ],
    pokynTestu: 'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Čísla čti z grafů pozorně podle dílků na ose. Procenta a stupně piš jen číslem, desetinnou čárku čárkou (třeba 12,5).',
  },
  prumer: {
    generuj: genPrumer,
    popisUrovni: {
      1: 'Průměr čísel, průměr ze slovní úlohy (i s nulou), průměr ze sloupcového diagramu, součet z průměru.',
      2: 'Průměr desetinných čísel, průměrná známka z tabulky, chybějící hodnota, kolik nejméně pro daný průměr, nový průměr po přidání hodnoty, jak se průměr změní.',
      3: 'Společný průměr dvou tříd, průměr po odebrání hodnoty, oprava chybně zapsané hodnoty, průměr z diagramu četností.',
    },
    klic: 'procvicovani-prumer',
    dovednost: 'Aritmetický průměr ovládáš: spočítáš ho ze seznamu, z tabulky i z diagramu, dopočítáš chybějící hodnotu, víš, jak se průměr změní po přidání nebo odebrání hodnoty, a spojíš průměry dvou skupin.',
    test: [
      { u: 1, typ: 'prumerSlovni' },
      { u: 1, typ: 'prumerZGrafu' },
      { u: 2, typ: 'prumerZnamek' },
      { u: 2, typ: 'chybejici' },
      { u: 2, typ: 'pridani' },
      { u: 3, typ: 'spojeni' },
      { u: 3, typ: 'oprava' },
      { u: 3, typ: 'vazenyZGrafu' },
    ],
    pokynTestu: 'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Desetinnou čárku piš čárkou (třeba 2,35). Když má výsledek zaokrouhlit, napiš přesně tolik desetinných míst, kolik úloha chce.',
  },
  median: {
    generuj: genMedian,
    popisUrovni: {
      1: 'Modus čísel i slov, medián lichého počtu hodnot, rozpětí.',
      2: 'Medián sudého počtu hodnot, porovnání dvou tříd (průměr, medián, rozpětí), jak se změní průměr nebo medián po přidání či odebrání hodnoty, která hodnota je odlehlá.',
      3: 'Medián z tabulky četností, průměr bez odlehlé hodnoty, chybějící číslo z mediánu, která charakteristika se hodí, výběr vzorku, odhad z náhodného vzorku.',
    },
    klic: 'procvicovani-median',
    dovednost: 'Medián, modus a rozpětí ovládáš: spočítáš je ze seznamu i z tabulky, poznáš odlehlou hodnotu a její vliv na průměr a medián, vybereš vhodnou charakteristiku i vhodný vzorek a odhadneš výsledek z náhodného vzorku.',
    test: [
      { u: 1, typ: 'modus' },
      { u: 1, typ: 'medianLichy' },
      { u: 2, typ: 'medianSudy' },
      { u: 2, typ: 'vliv' },
      { u: 3, typ: 'medianTabulka' },
      { u: 3, typ: 'odlehlaPrumer' },
      { u: 3, typ: 'volbaCh' },
      { u: 3, typ: 'vzorek' },
    ],
    pokynTestu: 'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Desetinnou čárku piš čárkou (třeba 12,5). U mediánu vždy nejdřív seřaď hodnoty.',
  },
  pravdepodobnost: {
    generuj: genPst,
    popisUrovni: {
      1: 'Jev jistý, možný, nebo nemožný, slovo na stupnici, pravděpodobnost na kostce a na kole štěstí.',
      2: 'Kuličky v sáčku, losování, tombola a kartičky (zlomkem, desetinným číslem i v procentech), ze kterého sáčku je větší šance, opačný jev, relativní četnost, kolikrát jev přibližně nastane.',
      3: 'Dvě kostky (tabulka 36 výsledků), mince, dva tahy s vracením i bez vracení, aspoň jedna, stromový diagram s desetinnými čísly, kontingenční tabulka.',
    },
    klic: 'procvicovani-pravdepodobnost',
    dovednost: 'Pravděpodobnost ovládáš: poznáš jev jistý a nemožný, spočítáš pravděpodobnost zlomkem, desetinným číslem i v procentech, zařadíš ji na stupnici, využiješ opačný jev a spočítáš pravděpodobnost složeného jevu ze stromového diagramu i z kontingenční tabulky.',
    test: [
      { u: 1, typ: 'jev' },
      { u: 1, typ: 'kostka' },
      { u: 2, typ: 'zaklad' },
      { u: 2, typ: 'porovnani' },
      { u: 2, typ: 'opacny' },
      { u: 3, typ: 'dveKostky' },
      { u: 3, typ: 'bezVraceni' },
      { u: 3, typ: 'kontingencni' },
    ],
    pokynTestu: 'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Pravděpodobnost piš zlomkem v základním tvaru (3/8), přesným desetinným číslem (0,375) nebo v procentech (37,5 %). Když nevyjde konečné desetinné číslo, piš zlomek.',
  },
  kombinatorika: {
    generuj: genKombinatorika,
    popisUrovni: {
      1: 'Čísla, která splňují dvě podmínky (i negaci), dvě skupiny s překryvem (Vennův diagram), počet možností ze dvou voleb, výpis všech možností.',
      2: 'Tři volby za sebou, turnaj každý s každým, kódy s opakováním, pořadí bez opakování, který výpočet se hodí, čtení ze stromového diagramu.',
      3: 'Systematický výpis tahů s vracením i bez vracení, výběr dvojice bez ohledu na pořadí, tah ze sáčku, čísla z číslic s podmínkou, negace „aspoň jeden“.',
    },
    klic: 'procvicovani-kombinatorika',
    dovednost: 'Základy kombinatoriky ovládáš: systematicky vypíšeš všechny možnosti, nakreslíš stromový diagram, použiješ pravidlo součinu, rozlišíš výběr s vracením a bez vracení i situace, kdy na pořadí záleží a kdy ne, a umíš počítat přes negaci.',
    test: [
      { u: 1, typ: 'venn' },
      { u: 1, typ: 'soucinDva' },
      { u: 2, typ: 'turnaj' },
      { u: 2, typ: 'kod' },
      { u: 3, typ: 'vypisBezVraceni' },
      { u: 3, typ: 'vypisDvojice' },
      { u: 3, typ: 'cislaZCifer' },
      { u: 3, typ: 'aspon' },
    ],
    pokynTestu: 'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Počty piš jako celé číslo. Výsledky vypisuj oddělené čárkou, každý výsledek jako písmena nebo čísla bez mezery (třeba AB, AC).',
  },
  uhly: {
    generuj: genUhly,
    popisUrovni: {
      1: 'Čtení úhloměru na vnitřní i vnější stupnici, druhy úhlů, úhel ručiček v celou hodinu, stupně na minuty a zpět, sčítání a odčítání bez převodu.',
      2: 'Sčítání a odčítání s převodem minut (1° = 60′), násobení a dělení úhlu, převody minut a desetinných stupňů, vedlejší a vrcholové úhly, ručičky hodin.',
      3: 'Úhly u dvou rovnoběžek protnutých příčkou, název dvojice úhlů, slovní úlohy: hodiny, vedlejší úhly, osa úhlu, dílky pizzy, otáčení ručiček a robota, ulice.',
    },
    klic: 'procvicovani-uhly',
    dovednost: 'Úhly ovládáš: změříš je úhloměrem, pojmenuješ druh úhlu, počítáš se stupni a minutami a využiješ vedlejší, vrcholové, souhlasné a střídavé úhly.',
    test: [
      { u: 1, typ: 'uhlomer' },
      { u: 1, typ: 'druh' },
      { u: 2, typ: 'scitani' },
      { u: 2, typ: 'odcitani' },
      { u: 2, typ: 'dvojice' },
      { u: 3, typ: 'rovnobezky' },
      { u: 3, typ: 'nazev' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu: "Vyřeš všechny příklady, pak klikni na Vyhodnotit. Úhel piš ve stupních a minutách, třeba 37° 25' nebo jen 37 25 (stupně, mezera, minuty). Minut musí být méně než 60.",
  },
  trojuhelnik: {
    generuj: genTrojuhelnik,
    popisUrovni: {
      1: 'Trojúhelníková nerovnost, druh trojúhelníku podle stran, třetí úhel ze součtu 180°, výška, těžnice, osa strany a osa úhlu v obrázku.',
      2: 'Druh podle úhlů, třetí úhel ve stupních a minutách, úhly rovnoramenného trojúhelníku, vnější úhel, meze pro třetí stranu, těžiště 2 : 1.',
      3: 'Kde leží ortocentrum a středy kružnic, pravdivá tvrzení o trojúhelníku, slovní úlohy: úhly v poměru, střecha, špejle, těžiště, Thaletova kružnice.',
    },
    klic: 'procvicovani-trojuhelnik',
    dovednost: 'Trojúhelník ovládáš: rozhodneš, jestli trojúhelník existuje, určíš jeho druh, dopočítáš úhly a víš, kde leží těžiště, ortocentrum a středy kružnic.',
    test: [
      { u: 1, typ: 'nerovnost' },
      { u: 1, typ: 'druhStran' },
      { u: 1, typ: 'pojmy' },
      { u: 2, typ: 'tretiUhel' },
      { u: 2, typ: 'rovnoramenny' },
      { u: 2, typ: 'teziste' },
      { u: 3, typ: 'poloha' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu: "Vyřeš všechny příklady, pak klikni na Vyhodnotit. Úhel piš ve stupních a minutách, třeba 63° 35' nebo jen 63 35 (stupně, mezera, minuty). Délky piš v centimetrech, jednotku psát nemusíš.",
  },
  osova: {
    generuj: genOsova,
    popisUrovni: {
      1: 'Obraz bodu podle svislé a vodorovné osy ve čtvercové síti, je útvar osově souměrný?, vzdálenost bodu od obrazu.',
      2: 'Obraz vrcholu trojúhelníku, je trojúhelník obrazem jiného?, počet os souměrnosti útvaru, délky a úhly obrazu.',
      3: 'Šikmá osa, která přímka je osou souměrnosti, pravdivá tvrzení, slovní úlohy: přeložený papír, motýl, domeček, dlaždice.',
    },
    klic: 'procvicovani-osova',
    dovednost: 'Osovou souměrnost ovládáš: sestrojíš obraz bodu i podle šikmé osy, poznáš osově souměrné útvary a spočítáš jejich osy.',
    test: [
      { u: 1, typ: 'obrazBodu' },
      { u: 1, typ: 'soumerny' },
      { u: 1, typ: 'vzdalenost' },
      { u: 2, typ: 'obrazVrcholu' },
      { u: 2, typ: 'pocetOs' },
      { u: 2, typ: 'jeObrazem' },
      { u: 3, typ: 'sikmaOsa' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu: 'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Obraz bodu vyber kliknutím do sítě (nebo šipkami pod sítí). Délky piš v centimetrech, jednotku psát nemusíš.',
  },
  shodnosti: {
    generuj: genShodnosti,
    popisUrovni: {
      1: 'Obraz bodu ve středové souměrnosti a v posunutí ve čtvercové síti, vzdálenost bodu od obrazu, je útvar středově souměrný?',
      2: 'Obraz bodu v otočení o 90° a 180°, ve kterém zobrazení vznikl obraz trojúhelníku, obraz vrcholu, úhel a směr otočení.',
      3: 'Dvě zobrazení po sobě: obraz bodu, čím je nahradit, o kolik se útvar posune nebo otočí; tvrzení a slovní úlohy.',
    },
    klic: 'procvicovani-shodnosti',
    dovednost: 'Shodná zobrazení ovládáš: sestrojíš obraz ve středové souměrnosti, v posunutí i v otočení, poznáš typ zobrazení a umíš dvě zobrazení složit.',
    test: [
      { u: 1, typ: 'stredovaBod' },
      { u: 1, typ: 'posunutiBod' },
      { u: 1, typ: 'stredoveSoumerny' },
      { u: 2, typ: 'otoceniBod' },
      { u: 2, typ: 'typZobrazeni' },
      { u: 2, typ: 'otoceniSmer' },
      { u: 3, typ: 'slozeni' },
      { u: 3, typ: 'slozeniTyp' },
    ],
    pokynTestu: 'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Obraz bodu vyber kliknutím do sítě (nebo šipkami pod sítí).',
  },
  ctyruhelniky: {
    generuj: genCtyruhelniky,
    popisUrovni: {
      1: 'Pojmenuj čtyřúhelník podle značek, skupina podle rovnoběžných stran ve čtvercové síti, protější strany a úhlopříčky, čtvrtý úhel ze součtu 360°.',
      2: 'Úhly rovnoběžníku a lichoběžníku, čtvrtý úhel ve stupních a minutách, druh podle vlastností stran a úhlopříček, počet os souměrnosti.',
      3: 'Platí vlastnost pro každý útvar?, pravdivá tvrzení, úhly s úhlopříčkami kosočtverce a obdélníku, slovní úlohy: rám, dlaždice, štít, pozemek, plot.',
    },
    klic: 'procvicovani-ctyruhelniky',
    dovednost: 'Čtyřúhelníky ovládáš: roztřídíš je podle definujících vlastností, víš, které vlastnosti má každý druh, a dopočítáš jejich úhly.',
    test: [
      { u: 1, typ: 'pojmenuj' },
      { u: 1, typ: 'skupina' },
      { u: 1, typ: 'ctvrtyUhel' },
      { u: 2, typ: 'rovnobeznik' },
      { u: 2, typ: 'lichobeznik' },
      { u: 2, typ: 'podleVlastnosti' },
      { u: 3, typ: 'vlastnost' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu: "Vyřeš všechny příklady, pak klikni na Vyhodnotit. Úhel piš ve stupních a minutách, třeba 63° 35' nebo jen 63 35 (stupně, mezera, minuty). Délky piš bez jednotky.",
  },
  'shodnost-trojuhelniku': {
    generuj: genShodnost,
    popisUrovni: {
      1: 'Zápis shodnosti: odpovídající strana a vrchol, délka strany ze zápisu, věta podle značek na obrázku.',
      2: 'Jsou trojúhelníky shodné a podle které věty (sss, sus, usu)?, zápis s přeházenými vrcholy, úhel a obvod ze shodnosti.',
      3: 'Věta Ssu a kdy shodnost nejde rozhodnout, chybějící údaj, shodné trojúhelníky v rovnoběžníku, obdélníku a rovnoramenném trojúhelníku, tvrzení, slovní úlohy: řeka, rybník, drak.',
    },
    klic: 'procvicovani-shodnost-trojuhelniku',
    dovednost: 'Shodnost trojúhelníků ovládáš: správně zapíšeš odpovídající si vrcholy, rozhodneš podle vět sss, sus, usu a Ssu a víš, kdy údaje ke shodnosti nestačí.',
    test: [
      { u: 1, typ: 'odpovidajici' },
      { u: 1, typ: 'znacky' },
      { u: 1, typ: 'delka' },
      { u: 2, typ: 'rozhodni' },
      { u: 2, typ: 'zapis' },
      { u: 2, typ: 'uhel' },
      { u: 3, typ: 'rozhodni' },
      { u: 3, typ: 'dukaz' },
    ],
    pokynTestu: 'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Délky piš bez jednotky, úhly ve stupních (třeba 65).',
  },
  konstrukce: {
    generuj: genKonstrukce,
    popisUrovni: {
      1: 'Základní konstrukce podle obrázku, vhodný poloměr pro osu úsečky, půlení a skládání úhlů, čtení značek v zápisu.',
      2: 'Chybějící krok v zápisu konstrukce trojúhelníku, kde leží hledaný bod, věty sss, sus, usu a Ssu, jde trojúhelník sestrojit?, rýsování s měřením.',
      3: 'Počet řešení, hledání chyby v zápisu, zápis a rýsování čtyřúhelníků, výška a těžnice, tvrzení, slovní úlohy s plánkem: řeka, rybník, poklad, park.',
    },
    klic: 'procvicovani-konstrukce',
    dovednost: 'Konstrukce ovládáš: zvládneš základní konstrukce kružítkem, sestrojíš trojúhelník i čtyřúhelník, zapíšeš postup a určíš počet řešení.',
    test: [
      { u: 1, typ: 'symbol' },
      { u: 1, typ: 'polomer' },
      { u: 1, typ: 'puleni' },
      { u: 2, typ: 'zapis' },
      { u: 2, typ: 'kdeLezi' },
      { u: 2, typ: 'zmer' },
      { u: 3, typ: 'pocet' },
      { u: 3, typ: 'zapisC' },
    ],
    pokynTestu: 'Připrav si papír, kružítko, pravítko a úhloměr. Vyřeš všechny příklady, pak klikni na Vyhodnotit. Délky piš bez jednotky, úhly ve stupních (třeba 65).',
  },
  mnozinyBodu: {
    generuj: genMnoziny,
    popisUrovni: {
      1: 'Jakou množinu tvoří body s danou vlastností, slovy i na obrázku, patří do ní daný bod, poloměr Thaletovy kružnice.',
      2: 'Zápis a rýsování pravoúhlého trojúhelníku, úhly v Thaletově kružnici, kolik bodů má dvě vlastnosti najednou, úlohy ze života.',
      3: 'Až čtyři řešení, hledání chyby v zápisu, úhly přes střed kružnice, rýsování průniku, tvrzení, slovní úlohy s plánkem.',
    },
    klic: 'procvicovani-mnoziny-bodu',
    dovednost: 'Množiny bodů ovládáš: poznáš, co tvoří body s danou vlastností, najdeš body se dvěma vlastnostmi a využiješ Thaletovu kružnici.',
    test: [
      { u: 1, typ: 'poznej' },
      { u: 1, typ: 'obrazek' },
      { u: 1, typ: 'polomer' },
      { u: 2, typ: 'uhel' },
      { u: 2, typ: 'zapis' },
      { u: 2, typ: 'zmer' },
      { u: 3, typ: 'pocet' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu: 'Připrav si papír, kružítko, pravítko a úhloměr. Vyřeš všechny příklady, pak klikni na Vyhodnotit. Délky piš bez jednotky, úhly ve stupních (třeba 65).',
  },
  polohaKruznic: {
    generuj: genPolohaKruznic,
    popisUrovni: {
      1: 'Sečna, tečna, nebo vnější přímka, poloha dvou kružnic na obrázku, počet společných bodů, názvy, vzdálenost tečny od středu.',
      2: 'Poloha dvou kružnic podle středné, vnější a vnitřní dotyk, úhel u tečny, délka tětivy, zápis a rýsování tečen z bodu.',
      3: 'Tětiva a tečna Pythagorovou větou ve všech směrech, vhodná středná, úhel dvou tečen, tvrzení, slovní úlohy: maják, potrubí, obzor.',
    },
    klic: 'procvicovani-poloha-kruznic',
    dovednost: 'Vzájemnou polohu ovládáš: určíš polohu přímky i dvou kružnic, sestrojíš tečnu a vypočítáš tětivu i délku tečny.',
    test: [
      { u: 1, typ: 'poloha' },
      { u: 1, typ: 'obrazek' },
      { u: 1, typ: 'vzdTecny' },
      { u: 2, typ: 'kruznice' },
      { u: 2, typ: 'dotyk' },
      { u: 2, typ: 'uhel' },
      { u: 3, typ: 'tetiva' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu: 'Vezmi si papír na náčrtky a kalkulačku na odmocniny. Vyřeš všechny příklady, pak klikni na Vyhodnotit. Délky piš bez jednotky, úhly ve stupních (třeba 65).',
  },
  promitani: {
    generuj: genPromitani,
    popisUrovni: {
      1: 'Které těleso patří k síti, je to síť krychle, tvar nárysu, půdorysu a bokorysu, pohled na stavbu z krychlí, počet krychlí.',
      2: 'Kreslení pohledů do čtvercové sítě, délka šikmých hran, chyba v obrázku, neviditelné hrany, protější stěny, chybné sítě, počty stěn a hran.',
      3: 'Tvar a rozměry řezu, rozměry sítě válce, kužele a hranolu, nejmenší a největší stavba podle pohledů, tvrzení, slovní úlohy.',
    },
    klic: 'procvicovani-promitani',
    dovednost: 'Tělesa v prostoru ovládáš: poznáš jejich síť, nakreslíš pohledy i obrázek ve volném rovnoběžném promítání a určíš tvar řezu.',
    test: [
      { u: 1, typ: 'telesoSit' },
      { u: 1, typ: 'pohledTeleso' },
      { u: 1, typ: 'ktery' },
      { u: 2, typ: 'nakresli' },
      { u: 2, typ: 'hloubka' },
      { u: 2, typ: 'sitVada' },
      { u: 3, typ: 'rezTvar' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu: 'Vezmi si papír na náčrtky a kalkulačku. Vyřeš všechny příklady, pak klikni na Vyhodnotit. Délky a obsahy piš bez jednotky.',
  },
  souradnice: {
    generuj: genSouradnice,
    popisUrovni: {
      1: 'Čtení souřadnic, zakreslení bodu, který bod má dané souřadnice, kvadranty a body na osách.',
      2: 'Čtvrtý vrchol rovnoběžníku a obdélníku, délka strany, střed úsečky, obsah a obvod, jaký útvar tvoří vrcholy.',
      3: 'Obraz bodu a trojúhelníku ze souřadnic, které zobrazení to bylo, body zjištěné konstrukcí, tvrzení, slovní úlohy.',
    },
    klic: 'procvicovani-souradnice',
    dovednost: 'Soustavu souřadnic ovládáš: najdeš a zakreslíš body, pracuješ s útvary a umíš je zobrazit jen pomocí souřadnic.',
    test: [
      { u: 1, typ: 'cti' },
      { u: 1, typ: 'zakresli' },
      { u: 1, typ: 'kvadrant' },
      { u: 2, typ: 'vrchol' },
      { u: 2, typ: 'obsah' },
      { u: 3, typ: 'obraz' },
      { u: 3, typ: 'konstrukce' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu: 'Vezmi si čtverečkovaný papír a kresli si. Vyřeš všechny příklady, pak klikni na Vyhodnotit. Souřadnice piš v hranaté závorce, třeba [2; -3].',
  },
  podobnost: {
    generuj: genPodobnost,
    popisUrovni: {
      1: 'Podobný útvar ve čtvercové síti, které útvary jsou podobné vždycky, poměr podobnosti, odpovídající strany a vrcholy, délka z poměru.',
      2: 'Jsou trojúhelníky podobné a podle které věty (uu, sus, sss)?, zápis podobnosti, strana a úhel z podobnosti, obdélníky, měřítko modelu a plánu.',
      3: 'Věta Ssu a kdy podobnost nejde rozhodnout, obvod a obsah, trojúhelník proťatý rovnoběžkou, tvrzení, slovní úlohy: stín, zrcadlo, pyramida, plán, rybník.',
    },
    klic: 'procvicovani-podobnost',
    dovednost: 'Podobnost ovládáš: poznáš podobné útvary, rozhodneš podle vět uu, sus, sss a Ssu, dopočítáš délky i obsahy a změříš výšku podle stínu.',
    test: [
      { u: 1, typ: 'sit' },
      { u: 1, typ: 'pomer' },
      { u: 1, typ: 'odpovidajici' },
      { u: 2, typ: 'rozhodni' },
      { u: 2, typ: 'strana' },
      { u: 2, typ: 'meritko' },
      { u: 3, typ: 'obsah' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu: 'Vezmi si papír na náčrtky a kalkulačku. Vyřeš všechny příklady, pak klikni na Vyhodnotit. Délky a obsahy piš bez jednotky.',
  },
  goniometrie: {
    generuj: genGoniometrie,
    popisUrovni: {
      1: 'Protilehlá a přilehlá odvěsna, sinus, kosinus a tangens jako poměr stran, hodnota z délek stran, volba funkce, hodnota na kalkulačce.',
      2: 'Strana z úhlu násobením i dělením, úhel ze dvou stran, úhel z hodnoty na kalkulačce, druhý ostrý úhel.',
      3: 'Rovnoramenný trojúhelník, obsah ze dvou stran a úhlu, stoupání v procentech, tvrzení, slovní úlohy: stín, věž, žebřík, sjezdovka, maják, střecha.',
    },
    klic: 'procvicovani-goniometrie',
    dovednost: 'Sinus, kosinus a tangens ovládáš: pojmenuješ strany podle úhlu, vybereš funkci, dopočítáš stranu i úhel a použiješ to ve slovní úloze.',
    test: [
      { u: 1, typ: 'pomer' },
      { u: 1, typ: 'hodnota' },
      { u: 1, typ: 'funkce' },
      { u: 2, typ: 'nasobeni' },
      { u: 2, typ: 'deleni' },
      { u: 2, typ: 'uhel' },
      { u: 3, typ: 'rovnoramenny' },
      { u: 3, typ: 'slovni' },
    ],
    pokynTestu: 'Vezmi si papír na náčrtky a kalkulačku přepnutou na stupně (DEG). Vyřeš všechny příklady, pak klikni na Vyhodnotit. Zaokrouhluj až výsledek, a to tak, jak říká zadání.',
  },
} satisfies Record<string, Sada>;

export type NazevSady = keyof typeof SADY;
