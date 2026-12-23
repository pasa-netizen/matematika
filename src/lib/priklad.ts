// Společné typy pro generátory příkladů a kontrolu odpovědí.

import { jeZakladniTvar, precti, rovnaSe, tex, zkontroluj, type Hodnoceni, type Krok, type Zlomek } from './zlomky.ts';
import type { Znak } from './zlomky-zaklady.ts';
import { jePrvocislo, prectiRozklad, prectiSeznam } from './delitelnost.ts';
import { naRad, prectiDes, rovnaSe as rovnaSeDes, texD, texDesZlomek, type Des } from './desetinna.ts';
import { prectiCelaCisla, seznamTex, type OsaZadani } from './cela-cisla.ts';
import { prectiSeznamQ } from './racionalni.ts';
import { zkontrolujZavorky } from './poradi.ts';
import { prectiJednotku, prectiUdaj, type StupniceZadani } from './jednotky.ts';
import type { ObrazekP } from './pythagoras.ts';
import type { ObrazekO } from './obsahy.ts';
import type { ObrazekT } from './telesa.ts';
import { zkontrolujMriz, type RadaMrize, type Smer } from './pohledy.ts';
import type { ObrazekKruhu } from './kruh.ts';
import { textCas, zkontrolujCas, zkontrolujDobu, type JizdniRadZadani } from './cas.ts';
import { zkontrolujCasti, zkontrolujPomer, type DilkyZadani } from './pomer.ts';
import { zkontrolujHodnoty, type GrafZadani, type HlaskyHodnot } from './umernost.ts';
import { zkontrolujVyraz, type DruhVzoru } from './vyrazy.ts';
import { zkontrolujMnohoclen, type ChybaOdpovedi, type DlazdiceZadani } from './mnohocleny.ts';
import { zkontrolujSoucin } from './rozklad.ts';
import { zkontrolujKorenL, zkontrolujLom } from './lomene-vyrazy.ts';
import { zkontrolujKoren, zkontrolujVzorec, type VahyZadani } from './rovnice.ts';
import type { PohybObrazek } from './slovni-rovnice.ts';
import { zkontrolujNer, type FormaNer, type Mnozina, type OsaNer } from './nerovnice.ts';
import { zkontrolujDvojici, type GrafSoustavyZadani } from './soustavy.ts';
import { zkontrolujBod, zkontrolujPredpis, type GrafFunkceZadani } from './linearni-funkce.ts';
import { zkontrolujPredpisNK } from './neprima-kvadraticka.ts';
import type { PruhZadani, SitZadani } from './procenta.ts';
import type { DiagramZadani } from './grafy.ts';
import type { DruhObrazce } from './rady.ts';
import { zkontrolujPst } from './pravdepodobnost.ts';
import { zkontrolujVypis } from './kombinatorika.ts';
import { zkontrolujUhel, type ObrazekU, type RadaUhlu, type TvarUhlu } from './uhly.ts';
import type { ObrazekTr } from './trojuhelnik.ts';
import type { ObrazekC } from './ctyruhelniky.ts';
import type { ObrazekS } from './shodnost.ts';
import type { ObrazekPd } from './podobnost.ts';
import type { ObrazekG } from './goniometrie.ts';
import type { ObrazekKon } from './konstrukce.ts';
import { zkontrolujBodSite, type ObrazekSit, type ObrazekZ, type RadaBodu } from './zobrazeni.ts';
import { jeNormovany, minusR, mocR, plusR, porovnejR, prectiCislo, prectiMocninu, prectiVed, r, rovnaR, texMocB, texR, textR, texVed, vedHodnota, type R } from './mocniny-deseti.ts';

export type Uroven = 1 | 2 | 3;

export const NAZVY_UROVNI: Record<Uroven, string> = {
  1: 'Na začátku',
  2: 'Na cestě',
  3: 'Splněno',
};

/** Co žák odpovídá a jak se to kontroluje. */
export type Odpoved =
  /** zlomek, správně je jen základní tvar (smíšené číslo je v pořádku) */
  | { typ: 'zlomek'; hodnota: Zlomek }
  /** zlomek v přesně daném tvaru (rozšiřování): hodnota i čitatel a jmenovatel */
  | { typ: 'tvar'; hodnota: Zlomek }
  /** celé číslo */
  | { typ: 'cislo'; hodnota: number }
  /** znak porovnání; u slovní úlohy mohou mít strany popisky */
  | { typ: 'porovnani'; znak: Znak; leva?: string; prava?: string }
  /** odpověď ano / ne */
  | { typ: 'anoNe'; ano: boolean }
  /** seznam přirozených čísel, na pořadí nezáleží (např. všichni dělitelé) */
  | { typ: 'seznam'; hodnoty: number[] }
  /** rozklad čísla na prvočinitele, na pořadí nezáleží */
  | { typ: 'rozklad'; cislo: number; cinitele: number[] }
  /** desetinné číslo; když je dané mist (zaokrouhlování), musí mít výsledek přesně tolik desetinných míst */
  | { typ: 'desetinne'; hodnota: Des; mist?: number }
  /** desetinný zlomek (jmenovatel 10, 100, 1 000 …) */
  | { typ: 'desZlomek'; hodnota: Des }
  /** smíšené číslo (zlomková část v základním tvaru), u celého čísla jen celé číslo */
  | { typ: 'smisene'; hodnota: Zlomek }
  /** nepravý zlomek v základním tvaru (ne smíšené číslo) */
  | { typ: 'nepravy'; hodnota: Zlomek }
  /** seznam celých čísel (i záporných), na pořadí nezáleží */
  | { typ: 'celaSeznam'; hodnoty: number[] }
  /** celá čísla seřazená v daném pořadí */
  | { typ: 'poradi'; hodnoty: number[] }
  /** racionální čísla seřazená v daném pořadí, oddělená středníkem (téma 2.12) */
  | { typ: 'poradiQ'; hodnoty: Zlomek[]; tex?: string }
  /** dvě po sobě jdoucí celá čísla, mezi kterými leží odmocnina (téma 2.13) */
  | { typ: 'mezi'; a: number; b: number }
  /** přesné číslo zapsané bez mocniny deseti, i velké nebo s mnoha desetinnými místy, např. „310000“, „-0.0003“ (téma 2.14) */
  | { typ: 'presne'; hodnota: string }
  /** číslo ve tvaru a · 10ⁿ, kde 1 ≤ a < 10; a zapsané jako „3.1“ (téma 2.14) */
  | { typ: 'vedecky'; a: string; n: number }
  /** jedna mocnina s daným základem, např. 2⁷ (téma 2.14) */
  | { typ: 'mocnina'; zaklad: number; n: number }
  /** číslo v jakémkoli zápisu: celé, desetinné, zlomek v základním tvaru, smíšené číslo; tex je výsledek, jak ho ukáže postup (téma 2.15); rady k typickým chybným hodnotám (téma 2.39) */
  | { typ: 'hodnota'; hodnota: Zlomek; tex: string; rady?: RadaHodnoty[] }
  /** doplnění závorek do zadání tak, aby vyšel cíl; tex je jedno správné řešení (téma 2.15) */
  | { typ: 'zavorky'; zadani: string; cil: Zlomek; tex: string }
  /** údaj v dané jednotce, např. „3500“ (cm); jednotka je id z jednotky.ts, nebo jen text (°C, g); tex je výsledek s jednotkou, jak ho ukáže postup (téma 2.16); tolerance: žák měří na vlastním narýsovaném obrázku, uzná se odchylka do této hodnoty (téma 2.33); zaokrouhleno: hodnota vznikla zaokrouhlením na daný počet míst, nezaokrouhlená odpověď dostane radu zaokrouhlit (téma 2.39) */
  | { typ: 'velicina'; hodnota: string; jednotka: string; tex: string; rady?: RadaOdpovedi[]; tolerance?: string; zaokrouhleno?: Zaokrouhleno }
  /** denní doba v minutách od půlnoci, např. 17.25 (téma 2.17) */
  | { typ: 'cas'; min: number; tex: string }
  /** doba v daných jednotkách času; hodnota je v sekundách (u roků a měsíců v měsících), např. 2 h 35 min (téma 2.17) */
  | { typ: 'doba'; hodnota: string; jednotky: string[]; tex: string }
  /** poměr, např. 3 : 2 nebo 2 : 3 : 5; hodnoty jako „3“, „0.5“; v základním tvaru, u měřítka s jedničkou (téma 2.45) */
  | { typ: 'pomer'; hodnoty: string[]; meritko?: boolean; tex: string }
  /** části celku v daném pořadí oddělené středníkem, např. 21; 35 (téma 2.45) */
  | { typ: 'casti'; hodnoty: string[]; tex: string }
  /** výběr jedné z možností (tlačítka); odpověď je index možnosti (téma 2.46) */
  | { typ: 'volba'; moznosti: string[]; spravne: number }
  /** chybějící hodnoty tabulky v daném pořadí oddělené středníkem, např. 48; 84 (téma 2.46); hlasky: vlastní rady k chybám, priklad: vzor zápisu v políčku (téma 2.60) */
  | { typ: 'hodnoty'; hodnoty: string[]; tex: string; obecne?: boolean; hlasky?: HlaskyHodnot; priklad?: string }
  /** výraz s proměnnou, např. „2x - 3“; správně je každý výraz, který se mu rovná pro všechna čísla (téma 2.49) */
  | { typ: 'vyraz'; vyraz: string; tex: string }
  /** upravený mnohočlen, např. „3x^2 - x + 2“: musí se rovnat a být upravený (bez závorek a podobných členů); chyby jsou typické chybné výsledky s radou (téma 2.50) */
  | { typ: 'mnohoclen'; vyraz: string; tex: string; chyby?: ChybaOdpovedi[] }
  /** rozklad na součin, např. „4x(3x - 2)“: musí se rovnat a být součin, ze kterého už nejde nic vytknout; vzorce: závorky nesmějí jít rozložit ani podle vzorců (téma 2.51) */
  | { typ: 'soucin'; vyraz: string; tex: string; vzorce?: boolean; chyby?: ChybaOdpovedi[] }
  /** kořen lineární rovnice, např. „3“ nebo „x = 3“; rovnice je zápis zadání (u špatné odpovědi ukáže zkoušku); tex je „x = 3“ (téma 2.52) */
  | { typ: 'koren'; rovnice: string; hodnota: Zlomek; tex: string }
  /** lomený výraz (téma 2.56): jeden zlomek v základním tvaru */
  | { typ: 'lomeny'; vyraz: string; tex: string; chyby?: ChybaOdpovedi[] }
  /** řešení rovnice s neznámou ve jmenovateli (téma 2.56); null = rovnice nemá řešení */
  | { typ: 'korenL'; rovnice: string; hodnota: Zlomek | null; tex: string }
  /** veličina vyjádřená ze vzorce, např. „s/t“ nebo „v = s/t“; musí se rovnat výrazu vyraz pro všechna čísla; tex je „v = \frac{s}{t}“ (téma 2.52) */
  | { typ: 'vzorec'; nezname: string; vyraz: string; tex: string; chyby?: ChybaOdpovedi[] }
  /** řešení nerovnice: nerovnost „x < 3“, interval „(-∞; 3)“, ℝ nebo ∅; forma říká, v jakém tvaru má být; u formy osa žák vyznačí řešení na ose v rozsahu osa; nerovnice je zadání (u špatné odpovědi ukáže dosazení); tex je správný zápis (téma 2.54) */
  | { typ: 'nerovnice'; mnozina: Mnozina; x: string; forma: FormaNer; nerovnice?: string; tex: string; osa?: { od: number; do: number } }
  /** řešení soustavy dvou rovnic jako uspořádaná dvojice [x; y], např. „[2; -3]“ nebo „x = 2, y = -3“; soustava je zadání (u špatné odpovědi ukáže, kterou rovnici dvojice nesplní); u slovní úlohy popisky říkají, co je první a co druhé číslo; tex je správný zápis (téma 2.55) */
  | { typ: 'dvojice'; x: Zlomek; y: Zlomek; nez: [string, string]; soustava?: [string, string]; popisky?: [string, string]; tex: string }
  /** předpis lineární funkce, např. „y = -x + 5“ nebo jen „5 - x“; správně je každý zápis se stejnými k a q; body jsou body grafu (rada u špatné odpovědi); tex je „y = -x + 5“ (téma 2.58) */
  | { typ: 'predpis'; k: Zlomek; q: Zlomek; x: string; y: string; body?: [[Zlomek, Zlomek], [Zlomek, Zlomek]]; tex: string }
  /** bod [x; y], např. průsečík s osou; osa radí u prohozených souřadnic, rady k typickým chybným bodům (téma 2.37); tex je „[5;\\ 0]“ (téma 2.58) */
  | { typ: 'bod'; x: Zlomek; y: Zlomek; osa?: 'x' | 'y'; rady?: RadaBodu[]; tex: string }
  /** předpis nepřímé úměrnosti y = k/x (a = k), nebo kvadratické funkce y = ax² + c, např. „y = 12/x“, „2x^2 - 3“; správně je každý zápis stejné funkce; text je správná odpověď tak, jak ji žák napíše; tex je „y = \frac{12}{x}“ (téma 2.59) */
  | { typ: 'predpisNK'; druh: 'neprima' | 'kvadraticka'; a: Zlomek; c: Zlomek; x: string; y: string; text: string; tex: string }
  /** pravděpodobnost: zlomek v základním tvaru, přesné desetinné číslo, nebo procenta, např. „3/8“, „0,375“, „37,5 %“; tex je zápis, kterým končí postup (téma 2.44) */
  | { typ: 'pst'; hodnota: Zlomek; tex: string }
  /** výpis všech výsledků, např. „AB, AC, BC“; symboly jsou jednotlivé znaky; poradi: záleží-li na pořadí uvnitř výsledku; tex je správný výpis (téma 2.43) */
  | { typ: 'vypis'; vysledky: string[]; symboly: string[]; poradi: boolean; tex: string }
  /** velikost úhlu ve vteřinách; tvar: stupně a minuty (normované), jen minuty, nebo desetinné stupně; rady k typickým chybám; tex je výsledek, jak ho ukáže postup (téma 2.27); zaokrouhleno: nezaokrouhlený úhel a krok zaokrouhlení ve vteřinách (téma 2.39) */
  | { typ: 'uhel'; s: number; tvar: TvarUhlu; tex: string; rady?: RadaUhlu[]; zaokrouhleno?: { cele: number; krok: number } }
  /** bod čtvercové sítě, na který žák klikne v obrázku (x; y); rady k typickým chybným bodům; tex je poloha výsledku slovy (témata 2.29, 2.30, 2.37) */
  | { typ: 'bodSite'; x: number; y: number; obrazek: ObrazekSit; jmeno: string; tex: string; rady?: RadaBodu[] }
  /** pohled ve čtvercové síti, který žák vybarví; vzor jsou řádky shora („01/11“), na umístění v síti nezáleží; rady k typickým chybám; tex je popis výsledku slovy (téma 2.36) */
  | { typ: 'mrizka'; vzor: string; sirka: number; vyska: number; smer: Smer; tex: string; rady?: RadaMrize[] };

/**
 * Typická chybná odpověď s radou (téma 2.23): odpověď v jednotce úlohy, která se od hodnoty
 * liší nejvýš o toleranci (výchozí 0, tedy přesně), dostane místo obecného „špatně“ tuhle radu.
 */
export interface RadaOdpovedi {
  hodnota: string;
  zprava: string;
  tolerance?: string;
}

/** Typická chybná hodnota s radou (téma 2.39). */
export interface RadaHodnoty extends Zlomek {
  zprava: string;
}

/** Nezaokrouhlený výsledek a počet desetinných míst, na který se má zaokrouhlit (téma 2.39). */
export interface Zaokrouhleno {
  cele: number;
  mist: number;
}

/** Postup, jak ho umí zobrazit komponenta Postup. */
export interface ReseniZobrazeni {
  kroky: Krok[];
  zadaniTex: string;
  /** výsledek jako zlomek (pak se poslední řádek složí ze zadání a výsledku) */
  vysledek?: Zlomek;
  /** hotový poslední řádek, má přednost před vysledek */
  zaverTex?: string;
  /** odstavce před očíslovanými kroky, u konstrukcí rozbor (téma 2.33) */
  uvod?: { nadpis: string; text: string }[];
  /** obrázek konstrukce za kroky (téma 2.33) */
  konstrukce?: ObrazekKon;
  /** odstavce za kroky, u konstrukcí diskuse a zkouška (téma 2.33) */
  dodatky?: { nadpis: string; text: string }[];
}

export interface Priklad {
  id: string;
  uroven: Uroven;
  /** slovní zadání; matematika je mezi znaky $…$ */
  slovni?: string;
  /** krátký pokyn nad výpočtem, např. „Zkrať na základní tvar.“ */
  pokyn?: string;
  /** výpočet v LaTeXu */
  zadaniTex: string;
  /** jak výpočet ukázat žákovi; výchozí je „zadaniTex = ?“ */
  zobrazeniTex?: string;
  odpoved: Odpoved;
  /** postup řešení, u slovních úloh může mít víc částí */
  reseni: { nadpis?: string; reseni: ReseniZobrazeni }[];
  /** jednotka odpovědi u slovní úlohy, např. „km“ */
  jednotka?: string;
  /** číselná osa nakreslená u zadání (téma 2.10) */
  osa?: OsaZadani;
  /** stupnice měřidla nakreslená u zadání (téma 2.16) */
  stupnice?: StupniceZadani;
  /** obrázek k Pythagorově větě: trojúhelník, obdélník, čtvercová síť (téma 2.24) */
  obrazek?: ObrazekP;
  /** obrázek útvaru k obvodům a obsahům: obdélník, trojúhelník, lichoběžník, útvar ve čtvercové síti (témata 2.18–2.20) */
  obrazekObsah?: ObrazekO;
  /** obrázek tělesa nebo sítě: kvádr, krychle, síť krychle (téma 2.21) */
  obrazekTeleso?: ObrazekT;
  /** obrázek kruhu, kružnice, půlkruhu, mezikruží nebo kola (téma 2.23) */
  obrazekKruh?: ObrazekKruhu;
  /** jízdní řád u zadání (téma 2.17) */
  jizdniRad?: JizdniRadZadani;
  /** celek rozdělený na dílky podle poměru (téma 2.45) */
  dilky?: DilkyZadani;
  /** graf úměrnosti u zadání (téma 2.46) */
  graf?: GrafZadani;
  /** rostoucí vzor (sirky, stoly) u zadání: první tři obrázky (téma 2.49) */
  vzor?: DruhVzoru;
  /** rostoucí obrazce u zadání: tečky, schody, dlaždice, sad (téma 2.60) */
  obrazce?: { druh: DruhObrazce; pocet?: number };
  /** opakující se vzor tvarů u zadání (téma 2.60) */
  koralky?: { vzor: string[]; pocet: number };
  /** rovnoramenné váhy u zadání: neznámá závaží a závaží 1 kg na obou miskách (téma 2.52) */
  vahy?: VahyZadani;
  /** algebraické dlaždice u zadání: mnohočleny nebo obdélník (téma 2.50) */
  dlazdice?: DlazdiceZadani;
  /** obrázek k úloze o pohybu: trasa, místa, kdo jede kam (téma 2.53) */
  pohyb?: PohybObrazek;
  /** číselná osa s vyznačenou množinou u zadání (téma 2.54) */
  osaNer?: OsaNer;
  /** graf soustavy dvou lineárních rovnic u zadání: dvě přímky (téma 2.55) */
  grafSoustavy?: GrafSoustavyZadani;
  /** graf lineární funkce u zadání: přímky, úsečky, body (téma 2.58) */
  grafFunkce?: GrafFunkceZadani;
  /** procentový pruh u zadání (téma 2.47) */
  pruh?: PruhZadani;
  /** čtvercová síť s vybarvenými políčky (téma 2.47) */
  sit?: SitZadani;
  /** úhel, úhloměr, různoběžky, rovnoběžky s příčkou nebo hodiny u zadání (téma 2.27) */
  obrazekUhel?: ObrazekU;
  /** trojúhelník s popisky stran a úhlů, výškami, těžnicemi, osami a kružnicemi, nebo trojúhelníková nerovnost (téma 2.28) */
  obrazekTrojuhelnik?: ObrazekTr;
  /** diagram nebo tabulka dat u zadání: sloupcový, kruhový, spojnicový, bodový, Vennův (téma 2.40) */
  diagram?: DiagramZadani;
  /** čtvercová síť s osou, středem, šipkou a útvary, nebo souměrný útvar (témata 2.29, 2.30) */
  obrazekZobrazeni?: ObrazekZ;
  /** obrázek k postupu řešení: vzor, obraz a konstrukce (témata 2.29, 2.30) */
  obrazekReseni?: ObrazekZ;
  /** čtyřúhelník s popisky úhlů a stran, značkami rovnoběžných a shodných stran, úhlopříčkami a osami (téma 2.31) */
  obrazekCtyruhelnik?: ObrazekC;
  /** dva trojúhelníky (vedle sebe, nebo jako části útvaru) se značkami shodných stran a úhlů (téma 2.32) */
  obrazekShodnost?: ObrazekS;
  /** podobné trojúhelníky, obdélníky, stín nebo zrcadlo, útvary ve čtvercové síti (téma 2.38) */
  obrazekPodobnost?: ObrazekPd;
  /** pravoúhlý trojúhelník s úhlem a popisky stran, nebo trojúhelník s výškou (téma 2.39) */
  obrazekGon?: ObrazekG;
  /** konstrukce kružítkem a pravítkem u zadání (téma 2.33) */
  obrazekKonstrukce?: ObrazekKon;
  /** zápis konstrukce u zadání: očíslované kroky v LaTeXu, null = chybějící krok (téma 2.33) */
  zapisKonstrukce?: (string | null)[];
  napoveda: string;
}

export const ZNAKY: Znak[] = ['<', '=', '>'];

export function zkontrolujOdpoved(o: Odpoved, vstup: string): Hodnoceni {
  const s = vstup.trim();
  if (o.typ === 'zlomek') return zkontroluj(s, o.hodnota);

  if (o.typ === 'porovnani') {
    if (!ZNAKY.includes(s as Znak)) return { stav: 'neplatne', zprava: 'Vyber jeden ze znaků <, = nebo >.' };
    return s === o.znak
      ? { stav: 'spravne', zprava: 'Správně!' }
      : { stav: 'spatne', zprava: 'To není správně. Zkus to znovu, nebo si nech poradit.' };
  }

  if (o.typ === 'anoNe') {
    if (s !== 'ano' && s !== 'ne') return { stav: 'neplatne', zprava: 'Vyber Ano, nebo Ne.' };
    return (s === 'ano') === o.ano
      ? { stav: 'spravne', zprava: 'Správně!' }
      : { stav: 'spatne', zprava: 'To není správně. Zkus to znovu, nebo si nech poradit.' };
  }

  if (o.typ === 'volba') {
    const i = Number(s);
    if (!s || !Number.isInteger(i) || i < 0 || i >= o.moznosti.length) return { stav: 'neplatne', zprava: 'Vyber jednu z možností.' };
    return i === o.spravne ? { stav: 'spravne', zprava: 'Správně!' } : { stav: 'spatne', zprava: 'To není správně. Zkus to znovu, nebo si nech poradit.' };
  }
  if (o.typ === 'hodnoty') return zkontrolujHodnoty(o.hodnoty, s, o.obecne, o.hlasky);
  if (o.typ === 'vyraz') return zkontrolujVyraz(o.vyraz, s);
  if (o.typ === 'mnohoclen') return zkontrolujMnohoclen(o.vyraz, s, o.chyby);
  if (o.typ === 'soucin') return zkontrolujSoucin(o.vyraz, s, { vzorce: o.vzorce, chyby: o.chyby });
  if (o.typ === 'lomeny') return zkontrolujLom(o.vyraz, s, o.chyby);
  if (o.typ === 'korenL') return zkontrolujKorenL(o.rovnice, o.hodnota, s);
  if (o.typ === 'koren') return zkontrolujKoren(o.rovnice, o.hodnota, s);
  if (o.typ === 'vzorec') return zkontrolujVzorec(o.nezname, o.vyraz, s, o.chyby);
  if (o.typ === 'nerovnice') return zkontrolujNer(o, s);
  if (o.typ === 'dvojice') return zkontrolujDvojici(o, s);
  if (o.typ === 'predpis') return zkontrolujPredpis(o, s);
  if (o.typ === 'bod') return zkontrolujBod(o, s);
  if (o.typ === 'predpisNK') return zkontrolujPredpisNK(o, s);
  if (o.typ === 'pst') return zkontrolujPst(o.hodnota, s);
  if (o.typ === 'vypis') return zkontrolujVypis(o.vysledky, o.symboly, o.poradi, s);
  if (o.typ === 'uhel') return zkontrolujUhel(o.s, o.tvar, s, o.rady, o.zaokrouhleno);
  if (o.typ === 'bodSite') return zkontrolujBodSite([o.x, o.y], s, o.rady);
  if (o.typ === 'mrizka') return zkontrolujMriz(o.vzor, s, o.rady);
  if (o.typ === 'seznam') return zkontrolujSeznam(o.hodnoty, s);
  if (o.typ === 'celaSeznam') return zkontrolujCelaSeznam(o.hodnoty, s);
  if (o.typ === 'poradi') return zkontrolujPoradi(o.hodnoty, s);
  if (o.typ === 'poradiQ') return zkontrolujPoradiQ(o.hodnoty, s);
  if (o.typ === 'mezi') return zkontrolujMezi(o.a, o.b, s);
  if (o.typ === 'presne') return zkontrolujPresne(o.hodnota, s);
  if (o.typ === 'vedecky') return zkontrolujVedecky(o.a, o.n, s);
  if (o.typ === 'mocnina') return zkontrolujMocninu(o.zaklad, o.n, s);
  if (o.typ === 'hodnota') return zkontrolujHodnotu(o.hodnota, s, o.rady);
  if (o.typ === 'zavorky') return zkontrolujZavorky(o.zadani, o.cil, s);
  if (o.typ === 'velicina') return zkontrolujVelicinu(o.hodnota, o.jednotka, s, o.rady, o.tolerance, o.zaokrouhleno);
  if (o.typ === 'cas') return zkontrolujCas(o.min, s);
  if (o.typ === 'doba') return zkontrolujDobu(o.hodnota, o.jednotky, s);
  if (o.typ === 'pomer') return zkontrolujPomer(o.hodnoty, s, o.meritko);
  if (o.typ === 'casti') return zkontrolujCasti(o.hodnoty, s);
  if (o.typ === 'rozklad') return zkontrolujRozklad(o.cislo, s);
  if (o.typ === 'desetinne') return zkontrolujDesetinne(o.hodnota, o.mist, s);
  if (o.typ === 'desZlomek') return zkontrolujDesZlomek(o.hodnota, s);
  if (o.typ === 'smisene' || o.typ === 'nepravy') return zkontrolujTvarZlomku(o.hodnota, o.typ, s);

  const p = precti(s);
  if (o.typ === 'cislo') {
    if (!p) return { stav: 'neplatne', zprava: 'Napiš jedno celé číslo, třeba 12.' };
    if (!rovnaSe(p.hodnota, { c: o.hodnota, j: 1 })) {
      return { stav: 'spatne', zprava: 'To není správně. Zkus to znovu, nebo si nech poradit.' };
    }
    if (p.zapis !== 'cele') return { stav: 'zkratit', zprava: 'Hodnota sedí, ale napiš ji jako celé číslo.' };
    return { stav: 'spravne', zprava: 'Správně!' };
  }

  // typ 'tvar'
  if (!p) {
    return { stav: 'neplatne', zprava: 'Tomuhle zápisu nerozumím. Zlomek piš takto: 3/4.' };
  }
  if (!rovnaSe(p.hodnota, o.hodnota)) {
    return { stav: 'spatne', zprava: 'To není správně. Rozšířený zlomek musí mít stejnou hodnotu jako původní.' };
  }
  if (p.zapis !== 'zlomek' || p.hodnota.c !== o.hodnota.c || p.hodnota.j !== o.hodnota.j) {
    return {
      stav: 'zkratit',
      zprava: `Hodnota sedí, ale zlomek má mít jmenovatele ${o.hodnota.j}. Vynásob čitatele i jmenovatele stejným číslem.`,
    };
  }
  return { stav: 'spravne', zprava: 'Správně!' };
}

const SPATNE = 'To není správně. Zkus to znovu, nebo si nech poradit.';

function zkontrolujDesetinne(spravne: Des, mist: number | undefined, vstup: string): Hodnoceni {
  const p = prectiDes(vstup);
  if (!p) return { stav: 'neplatne', zprava: 'Napiš desetinné číslo s desetinnou čárkou, třeba 3,25.' };
  if (!rovnaSeDes(p, spravne)) return { stav: 'spatne', zprava: SPATNE };
  if (mist !== undefined && p.d !== mist) {
    const rad = naRad(mist);
    if (mist === 0) return { stav: 'zkratit', zprava: `Hodnota sedí, ale zaokrouhluješ ${rad}: napiš výsledek bez desetinné čárky.` };
    if (p.d < mist) return { stav: 'zkratit', zprava: `Hodnota sedí, ale při zaokrouhlení ${rad} musí výsledek mít ${mist === 1 ? 'jedno desetinné místo' : `${mist} desetinná místa`}. Nulu na konci nevynechávej.` };
    return { stav: 'zkratit', zprava: `Hodnota sedí, ale zaokrouhluješ ${rad}: napiš jen ${mist === 1 ? 'jedno desetinné místo' : `${mist} desetinná místa`}.` };
  }
  return { stav: 'spravne', zprava: 'Správně!' };
}

function zkontrolujDesZlomek(spravne: Des, vstup: string): Hodnoceni {
  const p = precti(vstup);
  if (!p) return { stav: 'neplatne', zprava: 'Napiš zlomek takto: 45/100.' };
  if (!rovnaSe(p.hodnota, { c: spravne.n, j: 10 ** spravne.d })) return { stav: 'spatne', zprava: SPATNE };
  if (p.zapis !== 'zlomek') return { stav: 'zkratit', zprava: 'Hodnota sedí, ale napiš ji jako zlomek, třeba 45/100.' };
  const j = Number(vstup.split('/')[1]?.trim());
  if (!/^10*$/.test(String(j)) || j === 1) {
    return { stav: 'zkratit', zprava: 'Hodnota sedí, ale desetinný zlomek má ve jmenovateli 10, 100, 1 000 … Zlomek nekrať.' };
  }
  return { stav: 'spravne', zprava: 'Správně!' };
}

/** Smíšené číslo, nebo nepravý zlomek: hodnota i tvar zápisu. */
function zkontrolujTvarZlomku(spravne: Zlomek, tvar: 'smisene' | 'nepravy', vstup: string): Hodnoceni {
  const p = precti(vstup);
  const priklad = tvar === 'smisene' ? '2 3/4 (celá část, mezera, zlomek)' : '11/4';
  if (!p) return { stav: 'neplatne', zprava: `Tomuhle zápisu nerozumím. ${tvar === 'smisene' ? 'Smíšené číslo' : 'Zlomek'} piš takto: ${priklad}.` };
  if (!rovnaSe(p.hodnota, spravne)) return { stav: 'spatne', zprava: SPATNE };
  if (spravne.j === 1 || spravne.c % spravne.j === 0) {
    return p.zapis === 'cele' ? { stav: 'spravne', zprava: 'Správně!' } : { stav: 'zkratit', zprava: 'Hodnota sedí, ale vyjde celé číslo. Napiš ho bez zlomku.' };
  }
  if (p.zapis === 'desetinne') return { stav: 'zkratit', zprava: `Hodnota sedí, ale napiš ji ${tvar === 'smisene' ? 'jako smíšené číslo' : 'zlomkem'}, třeba ${priklad}.` };
  if (tvar === 'smisene') {
    if (p.zapis !== 'smisene' || !p.zlomkovaCast) return { stav: 'zkratit', zprava: `Hodnota sedí, ale napiš ji jako smíšené číslo, třeba ${priklad}.` };
    if (p.zlomkovaCast.c >= p.zlomkovaCast.j) return { stav: 'zkratit', zprava: 'Hodnota sedí, ale ve smíšeném čísle musí být zlomek menší než 1.' };
    if (!jeZakladniTvar(p.zlomkovaCast)) return { stav: 'zkratit', zprava: 'Hodnota sedí, ale zlomek ve smíšeném čísle ještě zkrať.' };
    return { stav: 'spravne', zprava: 'Správně!' };
  }
  if (p.zapis === 'smisene') return { stav: 'zkratit', zprava: 'Hodnota sedí, ale napiš ji jako nepravý zlomek, třeba 11/4.' };
  if (!jeZakladniTvar(p.hodnota)) return { stav: 'zkratit', zprava: 'Hodnota sedí, ale zlomek ještě zkrať na základní tvar.' };
  return { stav: 'spravne', zprava: 'Správně!' };
}

function zkontrolujSeznam(spravne: number[], vstup: string): Hodnoceni {
  const p = prectiSeznam(vstup);
  if (!p) return { stav: 'neplatne', zprava: 'Napiš čísla oddělená čárkou, třeba 1, 2, 4.' };
  const mnozina = new Set(spravne);
  const navic = [...new Set(p)].filter((x) => !mnozina.has(x));
  if (navic.length) {
    const t = navic.slice(0, 3).join(', ');
    return { stav: 'spatne', zprava: `${navic.length === 1 ? `Číslo ${t} sem nepatří` : `Čísla ${t} sem nepatří`}. Zkus to znovu, nebo si nech poradit.` };
  }
  const chybi = spravne.filter((x) => !p.includes(x)).length;
  if (chybi) {
    return {
      stav: 'spatne',
      zprava: `Všechna napsaná čísla jsou správně, ale ${chybi === 1 ? 'jedno číslo chybí' : `chybí ještě ${chybi} ${chybi <= 4 ? 'čísla' : 'čísel'}`}. Zkus to znovu, nebo si nech poradit.`,
    };
  }
  return { stav: 'spravne', zprava: 'Správně!' };
}

const tvarCisla = (n: number) => (n === 1 ? 'Číslo' : 'Čísla');
const cisel = (n: number) => (n === 1 ? 'jedno číslo' : n <= 4 ? `${n} čísla` : `${n} čísel`);
const textCC = (x: number) => (x < 0 ? `−${-x}` : String(x));

function zkontrolujCelaSeznam(spravne: number[], vstup: string): Hodnoceni {
  const p = prectiCelaCisla(vstup);
  if (!p) return { stav: 'neplatne', zprava: 'Napiš celá čísla oddělená čárkou nebo středníkem, třeba -2, 0, 3.' };
  const mnozina = new Set(spravne);
  const navic = [...new Set(p)].filter((x) => !mnozina.has(x));
  if (navic.length) {
    const t = navic.slice(0, 3).map(textCC).join(', ');
    return { stav: 'spatne', zprava: `${tvarCisla(navic.length)} ${t} sem nepatří. Zkus to znovu, nebo si nech poradit.` };
  }
  const chybi = spravne.filter((x) => !p.includes(x)).length;
  if (chybi) return { stav: 'spatne', zprava: `Všechna napsaná čísla jsou správně, ale ${chybi === 1 ? 'jedno číslo chybí' : `chybí ještě ${cisel(chybi)}`}. Zkus to znovu, nebo si nech poradit.` };
  if (p.length !== new Set(p).size) return { stav: 'zkratit', zprava: 'Čísla jsou správně, ale některé jsi napsal/a dvakrát.' };
  return { stav: 'spravne', zprava: 'Správně!' };
}

function zkontrolujPoradi(spravne: number[], vstup: string): Hodnoceni {
  const p = prectiCelaCisla(vstup);
  if (!p) return { stav: 'neplatne', zprava: 'Napiš celá čísla oddělená čárkou nebo středníkem, třeba -5, -2, 0, 3.' };
  const serad = (a: number[]) => [...a].sort((x, y) => x - y).join(',');
  if (serad(p) !== serad(spravne)) {
    return {
      stav: 'spatne',
      zprava: p.length !== spravne.length ? `Seřadit máš ${cisel(spravne.length)}, ty jsi napsal/a ${p.length}. Zkus to znovu.` : 'Napsaná čísla neodpovídají zadání. Spočítal/a jsi správně absolutní hodnoty? Zkus to znovu, nebo si nech poradit.',
    };
  }
  if (p.join(',') !== spravne.join(',')) return { stav: 'spatne', zprava: 'Čísla jsou správná, ale pořadí ne. Zkus to znovu, nebo si nech poradit.' };
  return { stav: 'spravne', zprava: 'Správně!' };
}

function zkontrolujPoradiQ(spravne: Zlomek[], vstup: string): Hodnoceni {
  const p = prectiSeznamQ(vstup);
  if (!p) return { stav: 'neplatne', zprava: 'Napiš čísla oddělená středníkem, třeba -3/4; -0,5; 1/3. Čárka je desetinná.' };
  const h = p.map((x) => x.h);
  if (h.length !== spravne.length) return { stav: 'spatne', zprava: `Seřadit máš ${cisel(spravne.length)}, ty jsi napsal/a ${h.length}. Čísla odděl středníkem.` };
  const zbyva = [...spravne];
  for (const x of h) {
    const i = zbyva.findIndex((y) => rovnaSe(x, y));
    if (i < 0) return { stav: 'spatne', zprava: 'Některé napsané číslo v zadání není. Opiš čísla přesně, třeba i jinak zapsaná (−3/4 nebo −0,75), a zkus to znovu.' };
    zbyva.splice(i, 1);
  }
  if (!h.every((x, i) => rovnaSe(x, spravne[i]))) return { stav: 'spatne', zprava: 'Čísla jsou správná, ale pořadí ne. Zkus to znovu, nebo si nech poradit.' };
  return { stav: 'spravne', zprava: 'Správně!' };
}

function zkontrolujMezi(a: number, b: number, vstup: string): Hodnoceni {
  const p = prectiCelaCisla(vstup);
  if (!p || p.length !== 2) return { stav: 'neplatne', zprava: 'Napiš dvě celá čísla oddělená středníkem nebo čárkou, třeba 7; 8.' };
  const [x, y] = [...p].sort((m, n) => m - n);
  if (x === a && y === b) return { stav: 'spravne', zprava: 'Správně!' };
  if (y - x !== 1) return { stav: 'spatne', zprava: 'Hledáš dvě po sobě jdoucí celá čísla, třeba 7 a 8. Zkus to znovu, nebo si nech poradit.' };
  return { stav: 'spatne', zprava: 'To není správně. Umocni obě svá čísla na druhou: číslo pod odmocninou musí ležet mezi výsledky. Zkus to znovu.' };
}

const SPRAVNE: Hodnoceni = { stav: 'spravne', zprava: 'Správně!' };

function zkontrolujPresne(spravne: string, vstup: string): Hodnoceni {
  const h = prectiCislo(spravne)!;
  const x = prectiCislo(vstup);
  if (x) return rovnaR(x, h) ? SPRAVNE : { stav: 'spatne', zprava: SPATNE };
  const v = prectiVed(vstup);
  const m = prectiMocninu(vstup);
  const jinak = v ? vedHodnota(v) : m ? mocR(r(m.zaklad), m.n) : null;
  if (!jinak) return { stav: 'neplatne', zprava: 'Napiš číslo, třeba 310 000 nebo 0,000 3. Desetinná čárka, mezery mezi trojicemi číslic můžeš psát.' };
  if (rovnaR(jinak, h)) return { stav: 'zkratit', zprava: 'Hodnota sedí, ale napiš číslo celé, bez mocniny, třeba 310 000.' };
  return { stav: 'spatne', zprava: SPATNE };
}

function zkontrolujVedecky(a: string, n: number, vstup: string): Hodnoceni {
  const h = vedHodnota({ a: prectiCislo(a)!, n });
  const v = prectiVed(vstup);
  if (!v) {
    const x = prectiCislo(vstup);
    if (!x) return { stav: 'neplatne', zprava: 'Napiš číslo ve tvaru a · 10^n, třeba 3,1 · 10^5 nebo 3,1*10^5. Malé číslo se záporným mocnitelem: 2*10^-3.' };
    if (rovnaR(x, h)) return { stav: 'zkratit', zprava: 'Hodnota sedí, ale zapiš ji ve tvaru a · 10^n, třeba 3,1*10^5.' };
    return { stav: 'spatne', zprava: SPATNE };
  }
  if (rovnaR(vedHodnota(v), h)) {
    if (!jeNormovany(v)) return { stav: 'zkratit', zprava: 'Hodnota sedí, ale číslo před mocninou deseti musí být aspoň 1 a menší než 10. Uprav ho a změň mocnitel.' };
    return SPRAVNE;
  }
  if (rovnaR(v.a, prectiCislo(a)!)) {
    return { stav: 'spatne', zprava: 'Číslo před mocninou sedí, mocnitel ne. Spočítej znovu, o kolik míst se posouvá desetinná čárka (malé číslo má mocnitel záporný).' };
  }
  return { stav: 'spatne', zprava: SPATNE };
}

function zkontrolujMocninu(zaklad: number, n: number, vstup: string): Hodnoceni {
  const h = mocR(r(zaklad), n);
  const m = prectiMocninu(vstup);
  if (m) {
    if (m.zaklad === BigInt(zaklad) && m.n === n) return SPRAVNE;
    if (rovnaR(mocR(r(m.zaklad), m.n), h)) return { stav: 'zkratit', zprava: `Hodnota sedí, ale výsledek má být mocnina se základem ${zaklad}.` };
    if (m.zaklad === BigInt(zaklad)) return { stav: 'spatne', zprava: 'Základ sedí, mocnitel ne. Při násobení mocnitele sčítáš, při dělení odčítáš, u mocniny mocniny je násobíš.' };
    return { stav: 'spatne', zprava: SPATNE };
  }
  const x = prectiCislo(vstup) ?? (prectiVed(vstup) ? vedHodnota(prectiVed(vstup)!) : null);
  if (!x) return { stav: 'neplatne', zprava: 'Mocninu piš takto: 2^7. Záporný základ v závorce: (-2)^5.' };
  if (rovnaR(x, h)) return { stav: 'zkratit', zprava: 'Hodnota sedí, ale zapiš výsledek jako jednu mocninu, třeba 2^7.' };
  return { stav: 'spatne', zprava: SPATNE };
}

/** Číslo v jakémkoli zápisu; zlomek musí být v základním tvaru. */
function zkontrolujHodnotu(spravne: Zlomek, vstup: string, rady: RadaHodnoty[] = []): Hodnoceni {
  const p = precti(vstup);
  if (!p) return { stav: 'neplatne', zprava: 'Napiš jedno číslo: celé (12), desetinné (0,25), zlomek (3/4) nebo smíšené číslo (1 1/2).' };
  if (!rovnaSe(p.hodnota, spravne)) return { stav: 'spatne', zprava: rady.find((x) => rovnaSe(p.hodnota, x))?.zprava ?? SPATNE };
  if (p.zapis === 'smisene' && p.zlomkovaCast) {
    if (p.zlomkovaCast.c >= p.zlomkovaCast.j) return { stav: 'zkratit', zprava: 'Hodnota sedí, ale ve smíšeném čísle musí být zlomek menší než 1.' };
    if (!jeZakladniTvar(p.zlomkovaCast)) return { stav: 'zkratit', zprava: 'Hodnota sedí, ale zlomek ve smíšeném čísle ještě zkrať.' };
  }
  if (p.zapis === 'zlomek' && !jeZakladniTvar(p.hodnota)) {
    return { stav: 'zkratit', zprava: p.hodnota.c % p.hodnota.j === 0 ? 'Hodnota sedí, ale vyjde celé číslo. Napiš ho bez zlomku.' : 'Hodnota sedí, ale zlomek ještě zkrať na základní tvar.' };
  }
  return SPRAVNE;
}

/** Rada k typické chybné odpovědi x (v jednotce úlohy), nebo null. */
function radaK(x: R, rady: RadaOdpovedi[]): Hodnoceni | null {
  for (const rd of rady) {
    const h = prectiCislo(rd.hodnota);
    if (!h) continue;
    const t = prectiCislo(rd.tolerance ?? '0') ?? r(0);
    const d = x.c * h.j - h.c * x.j;
    // |x − h| ≤ t, tj. |d| / (x.j · h.j) ≤ t
    if ((d < 0n ? -d : d) * t.j <= t.c * x.j * h.j) return { stav: 'spatne', zprava: rd.zprava };
  }
  return null;
}

/** Výsledek, který se měl zaokrouhlit: víc míst dostane „zaokrouhli“, malá odchylka radu k předčasnému zaokrouhlení. */
function radaZaokrouhleni(x: R, h: R, z: Zaokrouhleno): Hodnoceni | null {
  const v = Number(x.c) / Number(x.j);
  let mist = 0;
  while (mist < 6 && (x.c * 10n ** BigInt(mist)) % x.j !== 0n) mist++;
  if ((x.c * 10n ** BigInt(z.mist)) % x.j !== 0n && Math.abs(v - z.cele) <= 10 ** -mist) {
    return { stav: 'zkratit', zprava: `Hodnota sedí, ale výsledek ještě zaokrouhli ${naRad(z.mist)}.` };
  }
  if (Math.abs(v - Number(h.c) / Number(h.j)) <= Math.max(10 ** -z.mist, z.cele * 0.015) * 1.0001) {
    return { stav: 'spatne', zprava: 'Jsi blízko, ale zaokrouhlení nesedí. Počítej s nezaokrouhlenou hodnotou na kalkulačce a zaokrouhli až výsledek.' };
  }
  return null;
}

/** Údaj v jednotce: stačí číslo, jednotku žák může připsat (3500, 3 500 cm). */
function zkontrolujVelicinu(spravne: string, jednotka: string, vstup: string, rady: RadaOdpovedi[] = [], tolerance?: string, zaokrouhleno?: Zaokrouhleno): Hodnoceni {
  const h = prectiCislo(spravne)!;
  const j = prectiJednotku(jednotka);
  const nazev = j ? j.text : jednotka;
  const x = prectiCislo(vstup) ?? (vstup.endsWith(jednotka) ? prectiCislo(vstup.slice(0, -jednotka.length)) : null);
  // měření na vlastním obrázku (téma 2.33): malá nepřesnost rýsování nevadí
  const t = tolerance ? prectiCislo(tolerance) : null;
  if (t && x && porovnejR(x, minusR(h, t)) >= 0 && porovnejR(x, plusR(h, t)) <= 0) {
    return { stav: 'spravne', zprava: rovnaR(x, h) ? 'Správně!' : `Správně! Přesně vychází asi ${textR(h)} ${jednotka}, taková odchylka při rýsování nevadí.` };
  }
  if (x) {
    if (rovnaR(x, h)) return SPRAVNE;
    const rada = radaK(x, rady) ?? (zaokrouhleno ? radaZaokrouhleni(x, h, zaokrouhleno) : null);
    if (rada) return rada;
    // počet procent napsaný desetinným číslem (0,25 místo 25 %, téma 2.47)
    const D = jednotka === '%' ? 100n : jednotka === '‰' ? 1000n : 0n;
    if (D && rovnaR(r(x.c * D, x.j), h)) return { stav: 'zkratit', zprava: `Hodnota sedí, ale napiš ji v ${jednotka === '%' ? 'procentech: 0,25 = 25 %' : 'promile: 0,009 = 9 ‰'}.` };
    return { stav: 'spatne', zprava: SPATNE };
  }
  const u = prectiUdaj(vstup);
  if (!u) return { stav: 'neplatne', zprava: `Napiš číslo, třeba 3 500 nebo 0,25. Jednotku ${nazev} psát nemusíš.` };
  if (j && u.j.id === j.id) return rovnaR(u.x, h) ? SPRAVNE : (radaK(u.x, rady) ?? (zaokrouhleno ? radaZaokrouhleni(u.x, h, zaokrouhleno) : null) ?? { stav: 'spatne', zprava: SPATNE });
  if (j && u.j.druh === j.druh && rovnaR(r(u.x.c * u.j.f.c * j.f.j, u.x.j * u.j.f.j * j.f.c), h)) {
    return { stav: 'zkratit', zprava: `Hodnota sedí, ale výsledek napiš v ${j.text}.` };
  }
  return { stav: 'spatne', zprava: j && u.j.id !== j.id ? `${SPATNE} Výsledek má být v ${j.text}.` : SPATNE };
}

function zkontrolujRozklad(n: number, vstup: string): Hodnoceni {
  const p = prectiRozklad(vstup);
  if (!p) return { stav: 'neplatne', zprava: 'Napiš rozklad jako součin, třeba 2 · 2 · 3 nebo 2*2*3.' };
  const soucin = p.reduce((a, b) => a * b, 1);
  if (soucin !== n) return { stav: 'spatne', zprava: `Součin tvých čísel je ${soucin}, ne ${n}. Zkus to znovu, nebo si nech poradit.` };
  if (p.includes(1)) return { stav: 'zkratit', zprava: 'Součin sedí, ale jednička do rozkladu nepatří: není to prvočíslo.' };
  const slozene = p.find((x) => !jePrvocislo(x));
  if (slozene) return { stav: 'zkratit', zprava: `Součin sedí, ale ${slozene} není prvočíslo. Rozlož ho dál.` };
  return { stav: 'spravne', zprava: 'Správně!' };
}

/**
 * Obsah „\text{…}“, když je lepší ho vypsat jako obyčejný text: je dlouhý (KaTeX řádky neláme),
 * nebo v něm jsou geometrické značky, které KaTeX v textu neumí („C ∈ k ∩ l“, téma 2.33).
 */
export function prostyText(t: string, delka: number): string | null {
  const m = /^\\text\{([^{}$\\]+)\}$/.exec(t);
  return m && (m[1].length >= delka || /[∈∩∥⊥∢↦↔△₀-₉≠■□]/.test(m[1])) ? m[1] : null;
}

const ZNACKY_TEX: Record<string, string> = {
  cdot: '·', circ: '°', doteq: '≐', dots: '…', neq: '≠', in: '∈', notin: '∉', cap: '∩', cup: '∪', parallel: '∥', perp: '⊥',
  sphericalangle: '∢', triangle: '△', leftrightarrow: '↔', mapsto: '↦', pi: 'π', le: '≤', ge: '≥',
};

/**
 * Matematika v LaTeXu (i text s $…$) přepsaná do obyčejných znaků. Jen pro místa, kam se vzorec
 * vysázet nedá, hlavně popisy obrázků pro čtečku obrazovky (aria-label).
 */
export function textBezTex(t: string): string {
  return t
    .replace(/\$/g, '')
    .replace(/\{,\}/g, ',')
    .replace(/\\text\{([^{}]*)\}/g, '$1')
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1/$2')
    .replace(/\\sqrt\{([^{}]*)\}/g, '√($1)')
    .replace(/\\[ ,;]/g, ' ')
    .replace(/\\([a-zA-Z]+)/g, (_, p: string) => ZNACKY_TEX[p] ?? '')
    .replace(/\^\{?([°23])\}?/g, (_, m: string) => ({ '2': '²', '3': '³' })[m] ?? m)
    .replace(/[{}]/g, '')
    .replace(/ {2,}/g, ' ');
}

/** Správná odpověď v LaTeXu (pro vyhodnocení testu). */
export function texSpravne(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'porovnani') return p.reseni[p.reseni.length - 1].reseni.zaverTex ?? o.znak;
  if (o.typ === 'cislo') return String(o.hodnota);
  if (o.typ === 'anoNe') return o.ano ? '\\text{ano}' : '\\text{ne}';
  if (o.typ === 'volba') return `\\text{${o.moznosti[o.spravne]}}`;
  if (o.typ === 'hodnoty' || o.typ === 'vyraz' || o.typ === 'mnohoclen' || o.typ === 'soucin' || o.typ === 'lomeny' || o.typ === 'korenL' || o.typ === 'koren' || o.typ === 'vzorec' || o.typ === 'nerovnice' || o.typ === 'dvojice' || o.typ === 'predpis' || o.typ === 'bod' || o.typ === 'predpisNK' || o.typ === 'vypis' || o.typ === 'pst' || o.typ === 'uhel' || o.typ === 'mrizka' || o.typ === 'bodSite') return o.tex;
  if (o.typ === 'seznam') return o.hodnoty.join(', ');
  if (o.typ === 'celaSeznam' || o.typ === 'poradi') return seznamTex(o.hodnoty);
  if (o.typ === 'poradiQ') return o.tex ?? o.hodnoty.map((z) => tex(z)).join(';\\; ');
  if (o.typ === 'rozklad') return `${o.cislo} = ${o.cinitele.join(' \\cdot ')}`;
  if (o.typ === 'mezi') return p.reseni[p.reseni.length - 1].reseni.zaverTex ?? `${o.a};\\; ${o.b}`;
  if (o.typ === 'presne') return texR(prectiCislo(o.hodnota)!);
  if (o.typ === 'vedecky') return texVed({ a: prectiCislo(o.a)!, n: o.n });
  if (o.typ === 'mocnina') return texMocB(BigInt(o.zaklad), o.n);
  if (o.typ === 'hodnota' || o.typ === 'zavorky' || o.typ === 'velicina' || o.typ === 'cas' || o.typ === 'doba' || o.typ === 'pomer' || o.typ === 'casti') return o.tex;
  if (o.typ === 'tvar') return `\\frac{${o.hodnota.c}}{${o.hodnota.j}}`;
  if (o.typ === 'desetinne') return texD(o.hodnota);
  if (o.typ === 'desZlomek') return texDesZlomek(o.hodnota);
  if (o.typ === 'nepravy') return tex(o.hodnota);
  return tex(o.hodnota, { smisene: true });
}

/** Kontrola, že poslední krok postupu vede ke stejné odpovědi, jakou čeká kontrola (používají testy). */
export function postupSediSOdpovedi(p: Priklad): boolean {
  const r = p.reseni[p.reseni.length - 1].reseni;
  const o = p.odpoved;
  if (o.typ === 'zlomek' || o.typ === 'tvar' || o.typ === 'smisene' || o.typ === 'nepravy') {
    if (!r.vysledek) return !!r.zaverTex;
    return r.vysledek.c === o.hodnota.c && r.vysledek.j === o.hodnota.j;
  }
  if (o.typ === 'porovnani') return !!r.zaverTex && r.zaverTex.includes(` ${o.znak} `);
  if (o.typ === 'anoNe') return !!r.zaverTex && r.zaverTex.startsWith(o.ano ? '\\text{Ano' : '\\text{Ne');
  if (o.typ === 'volba') return !!r.zaverTex && r.zaverTex.startsWith(`\\text{${o.moznosti[o.spravne]}`);
  if (o.typ === 'hodnoty' || o.typ === 'vyraz' || o.typ === 'mnohoclen' || o.typ === 'soucin' || o.typ === 'lomeny') return !!r.zaverTex && r.zaverTex.endsWith(o.tex);
  if (o.typ === 'koren' || o.typ === 'korenL' || o.typ === 'vzorec' || o.typ === 'nerovnice' || o.typ === 'dvojice' || o.typ === 'predpis' || o.typ === 'predpisNK') return r.zaverTex === o.tex;
  if (o.typ === 'bod' || o.typ === 'vypis') return !!r.zaverTex && r.zaverTex.endsWith(o.tex);
  if (o.typ === 'uhel' && o.zaokrouhleno) return !!r.zaverTex && r.zaverTex.endsWith(`\\doteq ${o.tex}`);
  if (o.typ === 'pst' || o.typ === 'uhel') return !!r.zaverTex && r.zaverTex.endsWith(`= ${o.tex}`);
  if (o.typ === 'bodSite' || o.typ === 'mrizka') return r.zaverTex === o.tex;
  if (o.typ === 'seznam') return !!r.zaverTex && r.zaverTex.endsWith(` ${o.hodnoty.join(', ')}`);
  if (o.typ === 'rozklad') return !!r.zaverTex && r.zaverTex.endsWith(`= ${o.cinitele.join(' \\cdot ')}`);
  if (o.typ === 'desetinne') return !!r.zaverTex && new RegExp(`(=|\\\\doteq) ${texD(o.hodnota).replace(/[\\{}]/g, '\\$&')}(\\\\text\\{[^}]*\\})?$`).test(r.zaverTex);
  if (o.typ === 'desZlomek') return !!r.zaverTex && r.zaverTex.endsWith(texDesZlomek(o.hodnota));
  if (o.typ === 'mezi') return !!r.zaverTex && r.zaverTex.startsWith(`${o.a} < `) && r.zaverTex.endsWith(` < ${o.b}`);
  if (o.typ === 'hodnota') return !!r.zaverTex && r.zaverTex.endsWith(`= ${o.tex}`);
  if (o.typ === 'zavorky') return r.zaverTex === o.tex;
  if (o.typ === 'velicina') return !!r.zaverTex && /(=|\\doteq) /.test(r.zaverTex) && r.zaverTex.endsWith(` ${o.tex}`);
  if (o.typ === 'cas') return !!r.zaverTex && new RegExp(`(?<![\\d.])${textCas(o.min).replace('.', '\\.')}(?!\\d)`).test(r.zaverTex);
  if (o.typ === 'doba' || o.typ === 'pomer') return !!r.zaverTex && r.zaverTex.endsWith(` ${o.tex}`);
  if (o.typ === 'casti') return !!r.zaverTex && r.zaverTex.endsWith(`= ${o.tex.replace(/;\\ /g, ' + ')}`);
  if (o.typ === 'presne' || o.typ === 'vedecky' || o.typ === 'mocnina') return !!r.zaverTex && r.zaverTex.endsWith(`= ${texSpravne(p)}`);
  return !!r.zaverTex;
}
