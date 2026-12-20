// Trojúhelník (téma 2.28): druhy podle stran a podle úhlů, trojúhelníková nerovnost, součet
// vnitřních úhlů, úhly rovnoramenného trojúhelníku, vnější úhel, výšky a ortocentrum, těžnice
// a těžiště, kružnice opsaná a vepsaná. Úhly počítá knihovna uhly.ts (přesně ve vteřinách),
// délky jsou přesná racionální čísla (mocniny-deseti.ts). Geometrie pro obrázky a model
// (souřadnice vrcholů, průsečíky výšek, těžnic, os stran a os úhlů) je v reálných číslech.
//
// Pojmy, vztahy a postupy ověřeny z více zdrojů, které se shodují:
//   - RVP ZV 2025, MAT-MAT-003-ZV9-007 „Rozpozná geometrické útvary a využívá jejich vlastnosti
//     k řešení problémů.“: Na začátku „Rozpozná a pojmenuje typy n-úhelníků.“, Splněno „Používá
//     definující vlastnosti dvourozměrných útvarů pro jejich klasifikaci.“, ilustrativní úloha
//     „Žák přiřazuje odpovídající vlastnosti trojúhelníku.“;
//   - Wikipedie (cs), Trojúhelník: „Obecný trojúhelník (též různostranný) – žádné dvě strany
//     nejsou shodné“, „Rovnoramenný trojúhelník – dvě strany jsou navzájem shodné, ale nejsou
//     shodné s třetí stranou“, „Rovnostranný trojúhelník – všechny strany jsou shodné“,
//     „Ostroúhlý trojúhelník – všechny vnitřní úhly jsou ostré“, „Pravoúhlý trojúhelník – jeden
//     vnitřní úhel je pravý, zbývající dva jsou ostré“, „Tupoúhlý trojúhelník – jeden vnitřní úhel
//     je tupý, zbývající dva jsou ostré“, „Součet dvou libovolných stran trojúhelníku je vždy
//     delší než strana třetí“ (a + b > c, ostrá nerovnost), „Součet všech vnitřních úhlů je
//     v každém trojúhelníku 180°.“, „vnější úhel je doplněk vnitřního úhlu do 180°“;
//   - Wikipedie (cs), Trojúhelníková nerovnost: „Součet délek kterýchkoliv dvou stran je vždy
//     větší než délka strany třetí.“;
//   - Mgr. Petra Toboříková, Trojúhelník a jeho vlastnosti (výukové snímky): různostranný,
//     „rovnoramenný – dvě shodné strany (ramena) a třetí strana (základna)“, rovnostranný;
//     „součet každých dvou stran je větší než třetí strana“; „proti shodným stranám leží shodné
//     úhly“; „Výška trojúhelníku = … kolmice vedená z vrcholu na protější stranu“, „Průsečík výšek
//     V = ortocentrum, výška může ležet mimo trojúhelník (tupoúhlý trojúhelník)“; „Těžnice =
//     úsečka, která spojuje vrchol a střed protější strany“, „bod T = těžiště, vzdálenost těžiště
//     od vrcholu je rovna 2/3 délky těžnice“; kružnice opsaná „středem je průsečík os stran“,
//     Thaletova kružnice „poloměr je roven polovině délky úsečky AB“; kružnice vepsaná „se dotýká
//     … všech stran trojúhelníku“, „středem je průsečík os úhlů“;
//   - Wikipedie (cs), Rovnoramenný trojúhelník: „Shodné strany se nazývají ramena.“, „Strana,
//     která není shodná s rameny, se nazývá základna.“, „Vrchol naproti základně se nazývá hlavní
//     vrchol.“, „Úhly při základně jsou shodné.“; Rovnostranný trojúhelník: „Všechny vnitřní úhly
//     jsou shodné a jejich velikost je 60°.“, „Poloměr kružnice vepsané je roven třetině výšky“,
//     „Poloměr kružnice opsané je dvakrát větší“, „Střed kružnice vepsané, střed kružnice opsané,
//     průsečík těžnic (těžiště) a průsečík výšek (ortocentrum) splývají.“;
//   - Wikipedie (cs), Těžnice: „úsečku, která spojuje vrchol se středem protilehlé strany“, „Všechny
//     tři těžnice se protínají v jediném vnitřním bodě trojúhelníka – těžišti, který je dělí
//     v poměru 2:1 (úsek těžnice od vrcholu k těžišti : úsek těžnice od strany k těžišti)“;
//     matweb.cz, Jak narýsovat trojúhelník: výška „kolmice z protějšího bodu na určenou stranu“,
//     „Všechny výšky se pak protínají v bodě, který se nazývá ortocentrum.“, těžiště „dělí těžnice
//     vždy v poměru 2:1“;
//   - Wikipedie (cs), Výška (geometrie): „Ortocentrum leží uvnitř trojúhelníku, pokud je
//     ostroúhlý“, u pravoúhlého „splývá s jeho vrcholem, při němž je pravý úhel“, „U tupoúhlého
//     trojúhelníku leží ortocentrum vně.“; Wikipedia (en), Altitude (triangle): totéž;
//   - Wikipedie (cs), Kružnice opsaná: „Střed kružnice opsané trojúhelníku je průsečík os stran
//     trojúhelníku“, „Kružnice opsaná pravoúhlému trojúhelníku se nazývá Thaletova kružnice.“,
//     „Střed Thaletovy kružnice leží ve středu přepony trojúhelníku.“; Wikipedia (en), Circumcircle:
//     střed uvnitř ostroúhlého, ve středu přepony pravoúhlého, vně tupoúhlého trojúhelníku;
//   - Wikipedie (cs), Kružnice vepsaná: střed „v průsečíku os vrcholových úhlů trojúhelníku“;
//     Wikipedia (en), Incircle and excircles: kružnice se dotýká všech tří stran, střed leží uvnitř;
//   - Wikipedia (en), Exterior angle theorem: vnější úhel „equals the sum of the sizes of the
//     interior angles“ u zbývajících vrcholů, což je ekvivalentní se součtem úhlů 180°.
// Výsledky testy porovnávají se zdroji a s nezávislým výpočtem ze souřadnic (trojuhelnik.test.ts).

import type { Krok } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';
import { STUPEN, texU, textU, uhel, vypocetPostup, ChybaU } from './uhly.ts';
import { delR, kratR, minusR, plusR, porovnejR, prectiCislo, r, rozvoj, texR, textR, type R } from './mocniny-deseti.ts';

export class ChybaT extends Error {}

// ---------------------------------------------------------------------------
// Délky

/** Kladná délka ze zápisu „4,5“, jinak chyba. */
export function delka(vstup: string, co = 'Délka'): R {
  const x = prectiCislo(vstup.replace(/\s*(cm|mm|dm|m|km)\s*$/, ''));
  if (!x) throw new ChybaT(`${co}: tomuhle zápisu nerozumím („${vstup}“). Piš číslo, třeba 4,5.`);
  if (x.c <= 0n) throw new ChybaT(`${co} musí být kladné číslo.`);
  return x;
}

const konecne = (x: R) => rozvoj(x) !== null;
/** Číslo zaokrouhlené na setiny (u nekonečného rozvoje). */
const naSetiny = (x: R): R => r(BigInt(Math.round((Number(x.c) / Number(x.j)) * 100)), 100);
/** „= 3“ nebo „\doteq 3{,}33“ */
const rovno = (x: R) => (konecne(x) ? `= ${texR(x)}` : `\\doteq ${texR(naSetiny(x))}`);
/** Hodnota do odpovědi: přesná, nebo zaokrouhlená na setiny. */
export const hodnotaDelky = (x: R) => (konecne(x) ? x : naSetiny(x));

// ---------------------------------------------------------------------------
// Druhy trojúhelníků

export type DruhStran = 'různostranný' | 'rovnoramenný' | 'rovnostranný';
export type DruhUhlu = 'ostroúhlý' | 'pravoúhlý' | 'tupoúhlý';
export const DRUHY_STRAN: DruhStran[] = ['různostranný', 'rovnoramenný', 'rovnostranný'];
export const DRUHY_UHLU: DruhUhlu[] = ['ostroúhlý', 'pravoúhlý', 'tupoúhlý'];

export function druhPodleStran(a: R, b: R, c: R): DruhStran {
  const ab = porovnejR(a, b) === 0;
  const bc = porovnejR(b, c) === 0;
  const ac = porovnejR(a, c) === 0;
  if (ab && bc) return 'rovnostranný';
  if (ab || bc || ac) return 'rovnoramenný';
  return 'různostranný';
}

/** Druh podle úhlů (ve vteřinách); úhly musí dát dohromady 180°. */
export function druhPodleUhlu(uhly: number[]): DruhUhlu {
  const m = Math.max(...uhly);
  return m < 90 * STUPEN ? 'ostroúhlý' : m === 90 * STUPEN ? 'pravoúhlý' : 'tupoúhlý';
}

// ---------------------------------------------------------------------------
// Postupy

export interface ReseniT extends ReseniZobrazeni {
  zadaniTex: string;
  /** výsledný úhel ve vteřinách */
  uhel?: number;
  /** výsledná délka (přesná, nebo na setiny) */
  delka?: R;
  /** odpověď ano / ne */
  ano?: boolean;
  /** výsledek slovem: druh trojúhelníku, poloha bodu */
  slovo?: string;
}

const tR = texR;
const JMENA_STRAN = ['a', 'b', 'c'];

/** Seřazení tří délek podle velikosti (indexy). */
function serad(s: R[]): number[] {
  return [0, 1, 2].sort((i, j) => porovnejR(s[i], s[j]));
}

/** Trojúhelníková nerovnost: lze ze tří úseček sestrojit trojúhelník? */
export function nerovnostPostup(a: string, b: string, c: string): ReseniT {
  const s = [delka(a, 'Strana a'), delka(b, 'Strana b'), delka(c, 'Strana c')];
  const [i, j, k] = serad(s);
  const soucet = plusR(s[i], s[j]);
  const p = porovnejR(soucet, s[k]);
  const vsechny = porovnejR(s[i], s[k]) === 0;
  const kroky: Krok[] = [];
  kroky.push({
    popis: vsechny
      ? 'Všechny tři strany jsou stejně dlouhé. Stačí ověřit, že součet dvou z nich je větší než třetí:'
      : `Nejdelší strana je $${JMENA_STRAN[k]} = ${tR(s[k])}$. Stačí ověřit, že součet dvou kratších stran je větší než nejdelší strana. Nejdelší strana s jakoukoli další je delší než třetí strana vždy.`,
  });
  const vztah = p > 0 ? '>' : p === 0 ? '=' : '<';
  const [x, y] = i < j ? [i, j] : [j, i];
  kroky.push({
    popis: `Sečti dvě kratší strany a porovnej součet s nejdelší stranou:`,
    latex: `${JMENA_STRAN[x]} + ${JMENA_STRAN[y]} = ${tR(s[x])} + ${tR(s[y])} = ${tR(soucet)} ${vztah} ${tR(s[k])}`,
  });
  if (p > 0) kroky.push({ popis: 'Součet je větší než nejdelší strana. Trojúhelníková nerovnost platí pro všechny tři strany.' });
  else if (p === 0) kroky.push({ popis: 'Součet se přesně rovná nejdelší straně. Kratší strany by ležely na nejdelší straně a třetí vrchol by ležel přímo na ní. Vznikla by jen úsečka, ne trojúhelník.' });
  else kroky.push({ popis: 'Součet je menší než nejdelší strana. Kratší strany se nad nejdelší stranou nesetkají, nedosáhnou na sebe.' });
  return {
    kroky,
    zadaniTex: `a = ${tR(s[0])},\\ b = ${tR(s[1])},\\ c = ${tR(s[2])}`,
    zaverTex: p > 0 ? '\\text{Ano, trojúhelník lze sestrojit.}' : '\\text{Ne, trojúhelník nelze sestrojit.}',
    ano: p > 0,
  };
}

/** Meze pro třetí stranu: rozdíl < c < součet. */
export function tretiStranaPostup(a: string, b: string): ReseniT & { od: R; do: R } {
  const A = delka(a, 'Strana a');
  const B = delka(b, 'Strana b');
  const [v, m] = porovnejR(A, B) >= 0 ? [A, B] : [B, A];
  const soucet = plusR(A, B);
  const rozdil = minusR(v, m);
  const kroky: Krok[] = [
    { popis: 'Třetí strana musí být kratší než součet obou daných stran, jinak by na ni nedosáhly:', latex: `c < ${tR(A)} + ${tR(B)} = ${tR(soucet)}` },
    {
      popis: 'Zároveň musí být delší než jejich rozdíl. Kratší daná strana spolu s třetí stranou musí být delší než delší daná strana:',
      latex: `c > ${tR(v)} - ${tR(m)} = ${tR(rozdil)}`,
    },
  ];
  if (rozdil.c === 0n) kroky.push({ popis: 'Obě dané strany jsou stejné, rozdíl je nula. Stačí, aby třetí strana byla kladná.' });
  return { kroky, zadaniTex: `a = ${tR(A)},\\ b = ${tR(B)}`, zaverTex: `${tR(rozdil)} < c < ${tR(soucet)}`, od: rozdil, do: soucet };
}

/** Druh trojúhelníku podle stran (nejdřív ověří trojúhelníkovou nerovnost). */
export function druhStranPostup(a: string, b: string, c: string): ReseniT {
  const s = [delka(a, 'Strana a'), delka(b, 'Strana b'), delka(c, 'Strana c')];
  const n = nerovnostPostup(a, b, c);
  if (!n.ano) throw new ChybaT('Z těchto délek trojúhelník nesestrojíš: součet dvou kratších stran není větší než nejdelší strana.');
  const D = druhPodleStran(s[0], s[1], s[2]);
  const kroky: Krok[] = [{ popis: 'Trojúhelník existuje: součet dvou kratších stran je větší než nejdelší strana.', latex: n.kroky[1].latex }];
  const [i, j, k] = serad(s);
  if (D === 'rovnostranný') kroky.push({ popis: 'Všechny tři strany jsou shodné:', latex: `a = b = c = ${tR(s[0])}` });
  else if (D === 'rovnoramenný') {
    // dvojice shodných stran
    const par = porovnejR(s[i], s[j]) === 0 ? [i, j, k] : [j, k, i];
    kroky.push({
      popis: `Dvě strany jsou shodné, to jsou ramena. Třetí strana je základna:`,
      latex: `${JMENA_STRAN[par[0]]} = ${JMENA_STRAN[par[1]]} = ${tR(s[par[0]])} \\neq ${tR(s[par[2]])}`,
    });
  } else kroky.push({ popis: 'Žádné dvě strany nejsou shodné:', latex: `${tR(s[i])} \\neq ${tR(s[j])} \\neq ${tR(s[k])}` });
  return { kroky, zadaniTex: n.zadaniTex, zaverTex: `\\text{${D} trojúhelník}`, slovo: D };
}

/** Úhel ve vteřinách ze zápisu, který je vnitřním úhlem trojúhelníku. */
function vnitrni(x: string, jmeno: string): number {
  let s: number;
  try {
    s = uhel(x);
  } catch (e) {
    throw new ChybaT(e instanceof ChybaU ? e.message : `Úhlu ${jmeno} nerozumím.`);
  }
  if (s <= 0 || s >= 180 * STUPEN) throw new ChybaT(`Vnitřní úhel ${jmeno} musí být větší než 0° a menší než 180°.`);
  return s;
}

/** Zápis úhlu pro knihovnu uhly.ts. */
const zapisU = (s: number) => textU(s).replace(/′/g, "'").replace(/″/g, "''");

const RECKE: Record<string, string> = { α: '\\alpha', β: '\\beta', γ: '\\gamma' };

/** Třetí vnitřní úhel ze dvou známých: 180° − (α + β). */
export function tretiUhelPostup(x: string, y: string, jmena: [string, string, string] = ['α', 'β', 'γ']): ReseniT {
  const A = vnitrni(x, jmena[0]);
  const B = vnitrni(y, jmena[1]);
  const [ja, jb, jc] = jmena.map((j) => RECKE[j] ?? j);
  if (A + B >= 180 * STUPEN) throw new ChybaT(`Součet úhlů ${jmena[0]} a ${jmena[1]} musí být menší než 180°. Na třetí úhel by už nic nezbylo.`);
  const kroky: Krok[] = [];
  const minuty = A % STUPEN || B % STUPEN;
  if (minuty) {
    kroky.push({ popis: 'Součet vnitřních úhlů v každém trojúhelníku je $180^\\circ$. Nejdřív sečti oba známé úhly:' });
    kroky.push(...vypocetPostup(zapisU(A), '+', zapisU(B)).kroky);
    kroky.push({ popis: 'Oba známé úhly dohromady:', latex: `${ja} + ${jb} = ${texU(A)} + ${texU(B)} = ${texU(A + B)}` });
  } else {
    kroky.push({ popis: 'Součet vnitřních úhlů v každém trojúhelníku je $180^\\circ$. Nejdřív sečti oba známé úhly:', latex: `${ja} + ${jb} = ${texU(A)} + ${texU(B)} = ${texU(A + B)}` });
  }
  if ((A + B) % STUPEN) {
    kroky.push({ popis: `Na úhel $${jc}$ zbývá do $180^\\circ$. Odečti od $180^\\circ$:` });
    kroky.push(...vypocetPostup('180°', '-', zapisU(A + B)).kroky);
  }
  const C = 180 * STUPEN - A - B;
  kroky.push({ popis: 'Kontrola: všechny tři úhly dohromady dají přímý úhel.', latex: `${texU(A)} + ${texU(B)} + ${texU(C)} = 180^\\circ` });
  return {
    kroky,
    zadaniTex: `${ja} = ${texU(A)},\\ ${jb} = ${texU(B)}`,
    zaverTex: `${jc} = 180^\\circ - ${texU(A + B)} = ${texU(C)}`,
    uhel: C,
  };
}

/** Druh trojúhelníku podle úhlů ze dvou známých úhlů (třetí dopočítá). */
export function druhUhluPostup(x: string, y: string): ReseniT {
  const t = tretiUhelPostup(x, y);
  const A = uhel(x);
  const B = uhel(y);
  const C = t.uhel!;
  const uhly = [A, B, C];
  const D = druhPodleUhlu(uhly);
  const m = Math.max(...uhly);
  const jm = ['\\alpha', '\\beta', '\\gamma'][uhly.indexOf(m)];
  const kroky: Krok[] = [
    { popis: 'Nejdřív dopočítej třetí úhel. Součet vnitřních úhlů je $180^\\circ$:', latex: t.zaverTex },
    {
      popis:
        D === 'ostroúhlý'
          ? `Největší úhel je $${jm} = ${texU(m)}$. I ten je ostrý, proto jsou ostré všechny tři úhly:`
          : D === 'pravoúhlý'
            ? `Úhel $${jm}$ je pravý:`
            : `Úhel $${jm}$ je tupý, je větší než pravý úhel:`,
      latex: D === 'ostroúhlý' ? `${texU(m)} < 90^\\circ` : D === 'pravoúhlý' ? `${jm} = 90^\\circ` : `${texU(m)} > 90^\\circ`,
    },
  ];
  if (D !== 'ostroúhlý') kroky.push({ popis: 'Zbylé dva úhly jsou ostré. Trojúhelník nemůže mít dva pravé ani dva tupé úhly, jejich součet by byl aspoň $180^\\circ$.' });
  return { kroky, zadaniTex: t.zadaniTex, zaverTex: `\\text{${D} trojúhelník}`, slovo: D, uhel: C };
}

/** Úhly rovnoramenného trojúhelníku: z úhlu při základně, nebo z úhlu při hlavním vrcholu. */
export function rovnoramennyPostup(x: string, dano: 'zakladna' | 'vrchol'): ReseniT {
  const s = vnitrni(x, dano === 'zakladna' ? 'při základně' : 'při hlavním vrcholu');
  const kroky: Krok[] = [];
  if (dano === 'zakladna') {
    if (s >= 90 * STUPEN) throw new ChybaT('Úhel při základně musí být ostrý. Dva pravé nebo tupé úhly by daly aspoň 180°.');
    kroky.push({ popis: 'Úhly při základně rovnoramenného trojúhelníku jsou shodné:', latex: `\\beta = \\alpha = ${texU(s)}` });
    if (s % STUPEN) {
      kroky.push({ popis: 'Oba úhly při základně dohromady jsou dvojnásobek. Vynásob dvěma:' });
      kroky.push(...vypocetPostup(zapisU(s), '·', '2').kroky);
    }
    kroky.push({ popis: 'Oba úhly při základně dohromady:', latex: `\\alpha + \\beta = 2 \\cdot ${texU(s)} = ${texU(2 * s)}` });
    if ((2 * s) % STUPEN) {
      kroky.push({ popis: 'Na úhel při hlavním vrcholu zbývá do $180^\\circ$:' });
      kroky.push(...vypocetPostup('180°', '-', zapisU(2 * s)).kroky);
    }
    const g = 180 * STUPEN - 2 * s;
    kroky.push({ popis: 'Kontrola:', latex: `${texU(s)} + ${texU(s)} + ${texU(g)} = 180^\\circ` });
    return { kroky, zadaniTex: `\\alpha = ${texU(s)}`, zaverTex: `\\gamma = 180^\\circ - ${texU(2 * s)} = ${texU(g)}`, uhel: g };
  }
  const zb = 180 * STUPEN - s;
  if (s % STUPEN) {
    kroky.push({ popis: 'Na oba úhly při základně dohromady zbývá do $180^\\circ$:' });
    kroky.push(...vypocetPostup('180°', '-', zapisU(s)).kroky);
  }
  kroky.push({ popis: 'Oba úhly při základně dohromady:', latex: `\\alpha + \\beta = 180^\\circ - ${texU(s)} = ${texU(zb)}` });
  if (zb % (2 * STUPEN)) {
    kroky.push({ popis: 'Úhly při základně jsou shodné. Rozděl zbytek na dva stejné díly:' });
    kroky.push(...vypocetPostup(zapisU(zb), ':', '2').kroky);
  } else kroky.push({ popis: 'Úhly při základně jsou shodné. Rozděl zbytek na dva stejné díly.' });
  const a = zb / 2;
  kroky.push({ popis: 'Kontrola:', latex: `${texU(a)} + ${texU(a)} + ${texU(s)} = 180^\\circ` });
  return { kroky, zadaniTex: `\\gamma = ${texU(s)}`, zaverTex: `\\alpha = \\beta = ${texU(zb)} : 2 = ${texU(a)}`, uhel: a };
}

/** Vnější úhel: ze dvou vnitřních úhlů u zbývajících vrcholů, nebo z přilehlého vnitřního úhlu. */
export function vnejsiPostup(x: string, y?: string): ReseniT {
  if (y === undefined || y.trim() === '') {
    const g = vnitrni(x, 'γ');
    const v = 180 * STUPEN - g;
    const kroky: Krok[] = [{ popis: "Vnější úhel $\\gamma'$ a vnitřní úhel $\\gamma$ u stejného vrcholu jsou vedlejší úhly. Dohromady dají $180^\\circ$:" }];
    if (g % STUPEN) kroky.push(...vypocetPostup('180°', '-', zapisU(g)).kroky);
    return { kroky, zadaniTex: `\\gamma = ${texU(g)}`, zaverTex: `\\gamma' = 180^\\circ - ${texU(g)} = ${texU(v)}`, uhel: v };
  }
  const A = vnitrni(x, 'α');
  const B = vnitrni(y, 'β');
  if (A + B >= 180 * STUPEN) throw new ChybaT('Součet dvou vnitřních úhlů musí být menší než 180°.');
  const C = 180 * STUPEN - A - B;
  const kroky: Krok[] = [
    { popis: "Vnější úhel $\\gamma'$ je vedlejší k vnitřnímu úhlu $\\gamma$, proto $\\gamma' = 180^\\circ - \\gamma$. A úhel $\\gamma$ je to, co do $180^\\circ$ zbývá po úhlech $\\alpha$ a $\\beta$. Vnější úhel je proto přesně součet $\\alpha + \\beta$." },
  ];
  if (A % STUPEN || B % STUPEN) kroky.push(...vypocetPostup(zapisU(A), '+', zapisU(B)).kroky);
  kroky.push({ popis: 'Kontrola přes vnitřní úhel $\\gamma$:', latex: `\\gamma = 180^\\circ - ${texU(A + B)} = ${texU(C)}` });
  kroky.push({ latex: `\\gamma' = 180^\\circ - ${texU(C)} = ${texU(A + B)}`, popis: 'A vnější úhel:' });
  return { kroky, zadaniTex: `\\alpha = ${texU(A)},\\ \\beta = ${texU(B)}`, zaverTex: `\\gamma' = \\alpha + \\beta = ${texU(A)} + ${texU(B)} = ${texU(A + B)}`, uhel: A + B };
}

/** Těžiště dělí těžnici v poměru 2 : 1: z délky těžnice (část u vrcholu, nebo u strany), nebo z části u vrcholu celou těžnici. */
export function tezistePostup(x: string, dano: 'teznice' | 'kVrcholu' | 'keStrane', hledam: 'kVrcholu' | 'keStrane' | 'teznice'): ReseniT {
  const d = delka(x, 'Délka');
  if (dano === hledam) throw new ChybaT('Vyber jinou hledanou část.');
  const nazvy = { teznice: 't_a', kVrcholu: '|AT|', keStrane: '|TS_a|' };
  const cast = (k: 'teznice' | 'kVrcholu' | 'keStrane', n: number) => `${k === 'teznice' ? 'Těžnice' : 'Úsek'} $${nazvy[k]}$ má ${n} ${n === 1 ? 'díl' : 'díly'}`;
  const dilu = { teznice: 3, kVrcholu: 2, keStrane: 1 };
  const kroky: Krok[] = [
    { popis: 'Těžiště $T$ dělí těžnici v poměru $2 : 1$. Úsek od vrcholu k těžišti jsou 2 díly, úsek od těžiště ke středu strany 1 díl. Celá těžnice má 3 díly.' },
  ];
  const dil = delR(d, r(dilu[dano]));
  if (dilu[dano] !== 1) kroky.push({ popis: `${cast(dano, dilu[dano])}. Jeden díl:`, latex: `${tR(d)} : ${dilu[dano]} ${rovno(dil)}` });
  else kroky.push({ popis: `${cast(dano, 1)}.` });
  const vysl = kratR(dil, r(dilu[hledam]));
  const presne = konecne(dil) ? vysl : null;
  if (dilu[hledam] !== 1) {
    kroky.push({ popis: `${cast(hledam, dilu[hledam])}:`, latex: presne ? `${dilu[hledam]} \\cdot ${tR(dil)} = ${tR(vysl)}` : `${dilu[hledam]} \\cdot ${tR(d)} : ${dilu[dano]} ${rovno(vysl)}` });
  } else kroky.push({ popis: `${cast(hledam, 1)}, ten už znáš.` });
  const h = hodnotaDelky(vysl);
  return { kroky, zadaniTex: `${nazvy[dano]} = ${tR(d)}`, zaverTex: `${nazvy[hledam]} ${konecne(vysl) ? '=' : '\\doteq'} ${tR(h)}`, delka: h };
}

/** Kružnice opsaná pravoúhlému trojúhelníku (Thaletova): střed ve středu přepony, poloměr polovina přepony. */
export function thaletPostup(c: string): ReseniT {
  const C = delka(c, 'Přepona');
  const rr = delR(C, r(2));
  return {
    kroky: [
      { popis: 'Kružnice opsaná pravoúhlému trojúhelníku je Thaletova kružnice. Její střed leží ve středu přepony a přepona je její průměr.' },
      { popis: 'Poloměr je polovina průměru, tedy polovina přepony:', latex: `${tR(C)} : 2 = ${tR(rr)}` },
    ],
    zadaniTex: `c = ${tR(C)}`,
    zaverTex: `r = ${tR(rr)}`,
    delka: rr,
  };
}

/** Rovnostranný trojúhelník: z výšky poloměr kružnice opsané (2/3 v) a vepsané (1/3 v). */
export function rovnostrannyPostup(v: string, hledam: 'opsana' | 'vepsana'): ReseniT {
  const V = delka(v, 'Výška');
  const dil = delR(V, r(3));
  const vysl = hledam === 'opsana' ? kratR(dil, r(2)) : dil;
  const kroky: Krok[] = [
    { popis: 'V rovnostranném trojúhelníku je každá výška zároveň těžnicí, osou strany i osou úhlu. Proto splývá ortocentrum, těžiště, střed kružnice opsané i vepsané v jednom bodě $S$.' },
    { popis: 'Bod $S$ je těžiště, dělí výšku v poměru $2 : 1$. Výška má 3 díly, jeden díl je:', latex: `${tR(V)} : 3 ${rovno(dil)}` },
  ];
  if (hledam === 'opsana') {
    kroky.push({ popis: 'Kružnice opsaná prochází vrcholem. Její poloměr je úsek od vrcholu ke středu, 2 díly:', latex: konecne(dil) ? `2 \\cdot ${tR(dil)} = ${tR(vysl)}` : `2 \\cdot ${tR(V)} : 3 ${rovno(vysl)}` });
  } else kroky.push({ popis: 'Kružnice vepsaná se dotýká strany v jejím středu. Její poloměr je úsek od středu ke straně, 1 díl.' });
  const h = hodnotaDelky(vysl);
  return { kroky, zadaniTex: `v = ${tR(V)}`, zaverTex: `${hledam === 'opsana' ? 'r' : '\\rho'} ${konecne(vysl) ? '=' : '\\doteq'} ${tR(h)}`, delka: h };
}

// ---------------------------------------------------------------------------
// Poloha význačných bodů

export type VyznacnyBod = 'ortocentrum' | 'opsana' | 'vepsana' | 'teziste';
export const NAZEV_BODU: Record<VyznacnyBod, string> = {
  ortocentrum: 'průsečík výšek (ortocentrum)',
  opsana: 'střed kružnice opsané',
  vepsana: 'střed kružnice vepsané',
  teziste: 'těžiště',
};
export type Poloha = 'uvnitř' | 've vrcholu pravého úhlu' | 've středu přepony' | 'vně';
export const POLOHY: Poloha[] = ['uvnitř', 've vrcholu pravého úhlu', 've středu přepony', 'vně'];

export function polohaBodu(bod: VyznacnyBod, d: DruhUhlu): Poloha {
  if (bod === 'teziste' || bod === 'vepsana') return 'uvnitř';
  if (d === 'ostroúhlý') return 'uvnitř';
  if (d === 'tupoúhlý') return 'vně';
  return bod === 'ortocentrum' ? 've vrcholu pravého úhlu' : 've středu přepony';
}

export function polohaPostup(bod: VyznacnyBod, d: DruhUhlu): ReseniT {
  const P = polohaBodu(bod, d);
  const vysvetleni: Record<VyznacnyBod, string> = {
    teziste: 'Těžnice spojují vrcholy se středy protějších stran. Všechny leží uvnitř trojúhelníku, proto i jejich průsečík, těžiště, leží vždy uvnitř.',
    vepsana: 'Střed kružnice vepsané je průsečík os vnitřních úhlů. Osy vnitřních úhlů vedou dovnitř trojúhelníku, proto je střed vždy uvnitř. Kružnice vepsaná se musí vejít dovnitř a dotknout se všech tří stran.',
    ortocentrum:
      d === 'ostroúhlý'
        ? 'V ostroúhlém trojúhelníku leží všechny tři výšky uvnitř, proto i jejich průsečík leží uvnitř.'
        : d === 'pravoúhlý'
          ? 'V pravoúhlém trojúhelníku jsou odvěsny navzájem kolmé. Výška na jednu odvěsnu je druhá odvěsna. Dvě výšky proto procházejí vrcholem pravého úhlu, tam se protínají.'
          : 'V tupoúhlém trojúhelníku leží dvě výšky mimo něj: vedou na prodloužení stran. Přímky výšek se protínají až za vrcholem tupého úhlu, vně trojúhelníku.',
    opsana:
      d === 'ostroúhlý'
        ? 'Střed kružnice opsané je průsečík os stran. V ostroúhlém trojúhelníku leží uvnitř.'
        : d === 'pravoúhlý'
          ? 'Kružnice opsaná pravoúhlému trojúhelníku je Thaletova kružnice. Přepona je její průměr, střed leží ve středu přepony.'
          : 'Střed kružnice opsané je průsečík os stran. U tupoúhlého trojúhelníku leží vně, za nejdelší stranou naproti tupému úhlu.',
  };
  return { kroky: [{ popis: vysvetleni[bod] }], zadaniTex: `\\text{${d} trojúhelník}`, zaverTex: `\\text{${P}}`, slovo: P };
}

// ---------------------------------------------------------------------------
// Geometrie (reálná čísla) pro obrázky a model

export type Bod = [number, number];
const odcti = (p: Bod, q: Bod): Bod => [p[0] - q[0], p[1] - q[1]];
const skal = (p: Bod, q: Bod) => p[0] * q[0] + p[1] * q[1];
export const vzdal = (p: Bod, q: Bod) => Math.hypot(p[0] - q[0], p[1] - q[1]);
export const stred = (p: Bod, q: Bod): Bod => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];

/** Vrcholy A = [0; 0], B = [c; 0] a C nad AB ze stran a = |BC|, b = |CA|, c = |AB|. */
export function bodyZeStran(a: number, b: number, c: number): [Bod, Bod, Bod] {
  const x = (b * b + c * c - a * a) / (2 * c);
  const y = Math.sqrt(Math.max(0, b * b - x * x));
  return [[0, 0], [c, 0], [x, y]];
}

/** Vrcholy z úhlů α (u A) a β (u B) ve stupních a strany c. */
export function bodyZUhlu(alfa: number, beta: number, c = 1): [Bod, Bod, Bod] {
  const ra = (alfa * Math.PI) / 180;
  const rb = (beta * Math.PI) / 180;
  // C je průsečík polopřímek z A pod úhlem α a z B pod úhlem 180° − β
  const t = (c * Math.sin(rb)) / Math.sin(ra + rb);
  return [[0, 0], [c, 0], [t * Math.cos(ra), t * Math.sin(ra)]];
}

/** Délky stran a = |BC|, b = |CA|, c = |AB|. */
export const strany = ([A, B, C]: Bod[]): [number, number, number] => [vzdal(B, C), vzdal(C, A), vzdal(A, B)];

/** Vnitřní úhly ve stupních u A, B, C. */
export function uhlyBodu([A, B, C]: Bod[]): [number, number, number] {
  const u = (V: Bod, P: Bod, Q: Bod) => {
    const p = odcti(P, V);
    const q = odcti(Q, V);
    return (Math.acos(Math.max(-1, Math.min(1, skal(p, q) / (Math.hypot(...p) * Math.hypot(...q))))) * 180) / Math.PI;
  };
  return [u(A, B, C), u(B, C, A), u(C, A, B)];
}

/** Pata kolmice z bodu P na přímku XY. */
export function pata(P: Bod, X: Bod, Y: Bod): Bod {
  const d = odcti(Y, X);
  const t = skal(odcti(P, X), d) / skal(d, d);
  return [X[0] + t * d[0], X[1] + t * d[1]];
}

/** Parametr paty na úsečce XY: 0 = X, 1 = Y; mimo [0; 1] leží pata na prodloužení. */
export function parametrPaty(P: Bod, X: Bod, Y: Bod): number {
  const d = odcti(Y, X);
  return skal(odcti(P, X), d) / skal(d, d);
}

export const teziste = ([A, B, C]: Bod[]): Bod => [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];

/** Střed kružnice opsané (průsečík os stran). */
export function stredOpsane([A, B, C]: Bod[]): Bod {
  const d = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]));
  const a2 = skal(A, A);
  const b2 = skal(B, B);
  const c2 = skal(C, C);
  return [(a2 * (B[1] - C[1]) + b2 * (C[1] - A[1]) + c2 * (A[1] - B[1])) / d, (a2 * (C[0] - B[0]) + b2 * (A[0] - C[0]) + c2 * (B[0] - A[0])) / d];
}

/** Ortocentrum (průsečík výšek): H = A + B + C − 2 · O. */
export function ortocentrum(T: Bod[]): Bod {
  const O = stredOpsane(T);
  const [A, B, C] = T;
  return [A[0] + B[0] + C[0] - 2 * O[0], A[1] + B[1] + C[1] - 2 * O[1]];
}

/** Střed kružnice vepsané (průsečík os úhlů): vážený průměr vrcholů délkami protějších stran. */
export function stredVepsane(T: Bod[]): Bod {
  const [a, b, c] = strany(T);
  const [A, B, C] = T;
  const o = a + b + c;
  return [(a * A[0] + b * B[0] + c * C[0]) / o, (a * A[1] + b * B[1] + c * C[1]) / o];
}

/** Vzdálenost bodu od přímky XY. */
export const vzdalOdPrimky = (P: Bod, X: Bod, Y: Bod) => vzdal(P, pata(P, X, Y));

export const polomerOpsane = (T: Bod[]) => vzdal(stredOpsane(T), T[0]);
export const polomerVepsane = (T: Bod[]) => vzdalOdPrimky(stredVepsane(T), T[0], T[1]);

/** Leží bod uvnitř trojúhelníku (s tolerancí na hraně)? −1 vně, 0 na obvodu, 1 uvnitř. */
export function polohaVTrojuhelniku(P: Bod, [A, B, C]: Bod[], eps = 1e-9): -1 | 0 | 1 {
  const z = (X: Bod, Y: Bod) => (Y[0] - X[0]) * (P[1] - X[1]) - (Y[1] - X[1]) * (P[0] - X[0]);
  const s = Math.sign((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]));
  const d = [z(A, B), z(B, C), z(C, A)].map((x) => x * s);
  const m = Math.max(...[vzdal(A, B), vzdal(B, C), vzdal(C, A)]);
  if (d.some((x) => x < -eps * m)) return -1;
  if (d.some((x) => Math.abs(x) <= eps * m)) return 0;
  return 1;
}

/** Druh podle úhlů z vrcholů (s tolerancí pro pravý úhel v modelu). */
export function druhUhluBodu(T: Bod[], tol = 1e-9): DruhUhlu {
  const [A, B, C] = T;
  // znaménko skalárního součinu u každého vrcholu: < 0 tupý, = 0 pravý
  const sk = [skal(odcti(B, A), odcti(C, A)), skal(odcti(C, B), odcti(A, B)), skal(odcti(A, C), odcti(B, C))];
  const [a, b, c] = strany(T);
  const n = [b * c, c * a, a * b];
  const cos = sk.map((x, i) => x / n[i]);
  if (cos.some((x) => x < -tol)) return 'tupoúhlý';
  if (cos.some((x) => Math.abs(x) <= tol)) return 'pravoúhlý';
  return 'ostroúhlý';
}

/** Druh podle stran z vrcholů (s tolerancí). */
export function druhStranBodu(T: Bod[], tol = 1e-9): DruhStran {
  const [a, b, c] = strany(T);
  const m = Math.max(a, b, c);
  const eq = (x: number, y: number) => Math.abs(x - y) <= tol * m;
  if (eq(a, b) && eq(b, c)) return 'rovnostranný';
  if (eq(a, b) || eq(b, c) || eq(a, c)) return 'rovnoramenný';
  return 'různostranný';
}

// ---------------------------------------------------------------------------
// Obrázky (kreslí komponenta ObrazekTrojuhelnik)

export type Cara = 'vysky' | 'teznice' | 'osyStran' | 'osyUhlu';

export type ObrazekTr =
  | {
      druh: 'trojuhelnik';
      /** vrcholy A, B, C v libovolných jednotkách (osa y nahoru) */
      body: [Bod, Bod, Bod];
      /** jména vrcholů (výchozí A, B, C) */
      vrcholy?: [string, string, string];
      /** popisky stran a = BC, b = CA, c = AB */
      strany?: (string | null)[];
      /** popisky vnitřních úhlů u A, B, C */
      uhly?: (string | null)[];
      /** vnější úhel u vrcholu (prodlouží stranu za vrchol) */
      vnejsi?: { vrchol: 0 | 1 | 2; popisek: string };
      /** čáry: všechny tři výšky, těžnice, osy stran nebo osy úhlů; jen u jednoho vrcholu: jen */
      cary?: Cara[];
      jen?: 0 | 1 | 2;
      /** kružnice opsaná nebo vepsaná se středem */
      kruznice?: ('opsana' | 'vepsana')[];
      /** shodné strany označené čárkou */
      shodne?: number[];
      /** oblouky úhlů ve třech barvách (α, β, γ) */
      barevne?: boolean;
      /** bez pojmenovaných bodů (těžiště, střed strany) u jedné čáry: obrázek nesmí prozradit odpověď */
      bezBodu?: boolean;
    }
  /** trojúhelníková nerovnost: strana c a kružnicové oblouky s poloměry a (z B) a b (z A) */
  | { druh: 'nerovnost'; a: number; b: number; c: number };

const st = (s: number) => s / STUPEN;

/** Obrázek trojúhelníku se stranami (čísla) s popisky. */
export function obrazekZeStran(a: number, b: number, c: number, popisky?: (string | null)[], shodne?: number[]): ObrazekTr {
  // nejdelší stranu dáme dolů jako AB, aby se trojúhelník dobře vešel
  return { druh: 'trojuhelnik', body: bodyZeStran(a, b, c), strany: popisky ?? [String(a), String(b), String(c)].map((x) => x.replace('.', ',')), shodne };
}

// ---------------------------------------------------------------------------
// Řešené příklady a kalkulačka

export type ZadaniT =
  | { typ: 'nerovnost'; a: string; b: string; c: string }
  | { typ: 'tretiStrana'; a: string; b: string }
  | { typ: 'druhStran'; a: string; b: string; c: string }
  | { typ: 'tretiUhel'; alfa: string; beta: string }
  | { typ: 'druhUhlu'; alfa: string; beta: string }
  | { typ: 'rovnoramenny'; x: string; dano: 'zakladna' | 'vrchol' }
  | { typ: 'vnejsi'; alfa: string; beta?: string }
  | { typ: 'teziste'; x: string; dano: 'teznice' | 'kVrcholu' | 'keStrane'; hledam: 'kVrcholu' | 'keStrane' | 'teznice' }
  | { typ: 'thalet'; c: string }
  | { typ: 'rovnostranny'; v: string; hledam: 'opsana' | 'vepsana' }
  | { typ: 'poloha'; bod: VyznacnyBod; druh: DruhUhlu };

/** Délka jako číslo do obrázku. */
const cislo = (x: R) => Number(x.c) / Number(x.j);
const txt = (x: R) => textR(x);

/** Typický trojúhelník daného druhu podle úhlů (do obrázků). */
export function vzorovyTrojuhelnik(d: DruhUhlu): [Bod, Bod, Bod] {
  return d === 'ostroúhlý' ? bodyZUhlu(64, 52, 6) : d === 'pravoúhlý' ? bodyZUhlu(90, 34, 4.4) : bodyZUhlu(28, 118, 6);
}

export function resT(z: ZadaniT): { r: ReseniT; titulek: string[]; obrazek?: ObrazekTr } {
  switch (z.typ) {
    case 'nerovnost': {
      const res = nerovnostPostup(z.a, z.b, z.c);
      const [a, b, c] = [delka(z.a), delka(z.b), delka(z.c)].map(cislo);
      return { r: res, titulek: ['lze sestrojit trojúhelník se stranami ', res.zadaniTex, '?'], obrazek: { druh: 'nerovnost', a, b, c } };
    }
    case 'tretiStrana': {
      const res = tretiStranaPostup(z.a, z.b);
      return { r: res, titulek: ['jak dlouhá může být třetí strana, když ', res.zadaniTex, '?'] };
    }
    case 'druhStran': {
      const res = druhStranPostup(z.a, z.b, z.c);
      const s = [delka(z.a), delka(z.b), delka(z.c)];
      const shodne = [0, 1, 2].filter((i) => s.some((x, j) => j !== i && porovnejR(x, s[i]) === 0));
      return { r: res, titulek: ['jaký je trojúhelník se stranami ', res.zadaniTex, '?'], obrazek: obrazekZeStran(cislo(s[0]), cislo(s[1]), cislo(s[2]), s.map((x, i) => `${JMENA_STRAN[i]} = ${txt(x)}`), shodne) };
    }
    case 'tretiUhel': {
      const res = tretiUhelPostup(z.alfa, z.beta);
      const [A, B] = [uhel(z.alfa), uhel(z.beta)];
      return { r: res, titulek: ['vypočítej úhel ', '\\gamma', ', když ', res.zadaniTex], obrazek: { druh: 'trojuhelnik', body: bodyZUhlu(st(A), st(B)), uhly: [`α = ${textU(A)}`, `β = ${textU(B)}`, 'γ = ?'] } };
    }
    case 'druhUhlu': {
      const res = druhUhluPostup(z.alfa, z.beta);
      const [A, B] = [uhel(z.alfa), uhel(z.beta)];
      return { r: res, titulek: ['jaký je trojúhelník, když ', res.zadaniTex, '?'], obrazek: { druh: 'trojuhelnik', body: bodyZUhlu(st(A), st(B)), uhly: [`α = ${textU(A)}`, `β = ${textU(B)}`, 'γ'] } };
    }
    case 'rovnoramenny': {
      const res = rovnoramennyPostup(z.x, z.dano);
      const s = uhel(z.x);
      const zakl = z.dano === 'zakladna' ? st(s) : (180 - st(s)) / 2;
      const uhly = z.dano === 'zakladna' ? [`α = ${textU(s)}`, 'β', 'γ = ?'] : ['α = ?', 'β', `γ = ${textU(s)}`];
      return {
        r: res,
        titulek: [z.dano === 'zakladna' ? 'rovnoramenný trojúhelník: úhel při základně ' : 'rovnoramenný trojúhelník: úhel při hlavním vrcholu ', res.zadaniTex],
        obrazek: { druh: 'trojuhelnik', body: bodyZUhlu(zakl, zakl), uhly, shodne: [0, 1] },
      };
    }
    case 'vnejsi': {
      const res = vnejsiPostup(z.alfa, z.beta);
      if (z.beta) {
        const [A, B] = [uhel(z.alfa), uhel(z.beta)];
        return { r: res, titulek: ['vnější úhel ', "\\gamma'", ', když ', res.zadaniTex], obrazek: { druh: 'trojuhelnik', body: bodyZUhlu(st(A), st(B)), uhly: [`α = ${textU(A)}`, `β = ${textU(B)}`, null], vnejsi: { vrchol: 2, popisek: "γ' = ?" } } };
      }
      const g = uhel(z.alfa);
      const zb = (180 - st(g)) / 2;
      return { r: res, titulek: ['vnější úhel ', "\\gamma'", ', když ', res.zadaniTex], obrazek: { druh: 'trojuhelnik', body: bodyZUhlu(zb, zb), uhly: [null, null, `γ = ${textU(g)}`], vnejsi: { vrchol: 2, popisek: "γ' = ?" } } };
    }
    case 'teziste': {
      const res = tezistePostup(z.x, z.dano, z.hledam);
      return { r: res, titulek: ['těžiště: ', res.zadaniTex], obrazek: { druh: 'trojuhelnik', body: bodyZUhlu(62, 50, 6), cary: ['teznice'], jen: 0 } };
    }
    case 'thalet': {
      const res = thaletPostup(z.c);
      const c = cislo(delka(z.c));
      return { r: res, titulek: ['poloměr kružnice opsané pravoúhlému trojúhelníku s přeponou ', res.zadaniTex], obrazek: { druh: 'trojuhelnik', body: [[0, 0], [c, 0], bodyZUhlu(35, 55, c)[2]], kruznice: ['opsana'], strany: [null, null, `c = ${textR(delka(z.c))}`], uhly: [null, null, '90°'] } };
    }
    case 'rovnostranny': {
      const res = rovnostrannyPostup(z.v, z.hledam);
      return { r: res, titulek: [`rovnostranný trojúhelník: poloměr kružnice ${z.hledam === 'opsana' ? 'opsané' : 'vepsané'}, když `, res.zadaniTex], obrazek: { druh: 'trojuhelnik', body: bodyZUhlu(60, 60, 6), kruznice: [z.hledam], cary: ['vysky'], jen: 2, shodne: [0, 1, 2] } };
    }
    case 'poloha': {
      const res = polohaPostup(z.bod, z.druh);
      const cary: Cara[] = z.bod === 'ortocentrum' ? ['vysky'] : z.bod === 'teziste' ? ['teznice'] : z.bod === 'opsana' ? ['osyStran'] : ['osyUhlu'];
      const kruznice: ('opsana' | 'vepsana')[] = z.bod === 'opsana' ? ['opsana'] : z.bod === 'vepsana' ? ['vepsana'] : [];
      return { r: res, titulek: [`kde leží ${NAZEV_BODU[z.bod]}, když je trojúhelník ${z.druh}?`], obrazek: { druh: 'trojuhelnik', body: vzorovyTrojuhelnik(z.druh), cary, kruznice } };
    }
  }
}

export { cislo as cisloR };
