// Desetinná čísla (téma 2.03): zápis a řády, čtení slovy, desetinné zlomky, porovnávání,
// zaokrouhlování, písemné sčítání a odčítání. Všechno s postupem, jak ho žák píše do sešitu.
// Počítá se přesně v celých číslech: desetinné číslo je celé číslo n a počet desetinných míst d,
// hodnota je n / 10^d. Počet míst si číslo pamatuje, protože 3,50 a 3,5 se píšou jinak.
//
// Pojmy a postupy ověřeny z více nezávislých zdrojů, které se shodují:
//   - R. Blažková, Desetinná čísla na 1. stupni ZŠ, text k přednášce Didaktika matematiky,
//     PdF MU Brno (is.muni.cz, IMAp07, P8): desetinný zlomek (jmenovatel 10, 100, 1 000, …) a
//     desetinné číslo jako jeho jiný zápis, řádová tabulka „T S D J, d s t“, čtení „nula celá …“,
//     „8,05 čteme osm celých pět setin“, „0,003 nula celá tři tisíciny“; porovnávání a typické
//     chyby 8,7 < 8,65 a 9,78 > 12,3; zaokrouhlování: na desetiny rozhoduje počet setin, 0–4 dolů,
//     5–9 nahoru, příklady 5,32 ≐ 5,3; 7,03 ≐ 7,0; 15,96 ≐ 16,0 (nula musí být zapsána),
//     53,19 ≐ 53; 49,66 ≐ 50; sčítání a odčítání: desetinné čárky pod sebou, odpovídající řády
//     pod sebou, chybějící řády lze doplnit nulou (0,2 + 0,06 = 0,20 + 0,06), chyba 0,7 + 0,5 = 0,12;
//   - tamtéž, Písemné odčítání (SP2MP_MSP1): odčítání „dočítáním“ (8 plus kolik je 12, k desítkám
//     menšitele přičteme 1), zkouška sečtením rozdílu a menšitele; Zaokrouhlování přirozených čísel
//     (SP4MK_MSP3): pravidlo 0–4 / 5–9, postupné zaokrouhlování je nepřípustné;
//   - pracovní list Desetinná čísla – úvod (ZŠ Zaječí, 6. ročník, podle učebnice Odvárko, Kadleček:
//     Matematika pro 6. ročník, Prometheus): čtení a zápis (6,8 šest celých osm desetin,
//     135,024 sto třicet pět celých dvacet čtyři tisíciny, 12,005 dvanáct celých pět tisícin,
//     0,0007 nula celá sedm desetitisícin), desetinné zlomky (23/10 = 2,3; 3,04 = 304/100),
//     porovnání (0,009 < 0,01; 65,0 = 65), zaokrouhlení s nulami (1,008 ≐ 1,0; 7,102 ≐ 7,10);
//   - ČŠI, úlohy pro 2. stupeň (zaokrouhlování): 39,96 ≐ 40,0; 7,545 ≐ 7,5, kdežto postupně
//     7,545 ≐ 7,55 ≐ 7,6;
//   - matweb.cz, Zaokrouhlování: 0,327 na setiny 0,33, na desetiny 0,3; 3,200 je totéž co 3,2;
//     Wikipedie, Zaokrouhlení a Desetinné číslo: symbol ≐, řády desetiny, setiny.
// Výsledky testy porovnávají s nezávislým výpočtem a s příklady ze zdrojů (desetinna.test.ts).

import type { Krok } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';

export interface Des {
  /** číslo bez desetinné čárky (celé, může být záporné) */
  n: number;
  /** počet desetinných míst */
  d: number;
}

export interface ReseniDes extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
}

/** Nejvíc desetinných míst, se kterými web počítá. */
export const MAX_MIST = 4;

const P10 = (k: number) => 10 ** k;

// ---------------------------------------------------------------------------
// Vytvoření a čtení

/** Desetinné číslo ze zápisu „3,25“ (pro texty a testy; při chybě vyhodí výjimku). */
export function des(zapis: string): Des {
  const x = prectiDes(zapis);
  if (!x) throw new Error(`Neplatné desetinné číslo: ${zapis}`);
  return x;
}

/**
 * Přečte desetinné číslo, jak ho napíše žák: „3,25“, „3.25“, „,5“, „12 345,6“, „-0,5“.
 * Vrací null, když zápis nedává smysl.
 */
export function prectiDes(vstup: string): Des | null {
  const s = vstup
    .trim()
    .replace(/[−–]/g, '-')
    .replace(/(\d)[\s  ]+(?=\d{3}(\D|$))/g, '$1');
  const m = s.match(/^(-)?(\d*)(?:[.,](\d+))?$/);
  if (!m || (!m[2] && !m[3])) return null;
  const des = m[3] ?? '';
  if (des.length > 6 || (m[2] ?? '').length > 10) return null;
  const n = Number((m[2] || '0') + des);
  return { n: m[1] ? -n : n, d: des.length };
}

/** Desetinné číslo z celé části a desetinné části zapsané jako text („2“, „035“). */
export function zCasti(cela: number, desetinna: string): Des {
  return { n: cela * P10(desetinna.length) + (desetinna ? Number(desetinna) : 0), d: desetinna.length };
}

// ---------------------------------------------------------------------------
// Úpravy zápisu a výpočty

/** Totéž číslo zapsané na k desetinných míst (doplní nuly; k nesmí být menší než x.d). */
export function naMista(x: Des, k: number): Des {
  if (k < x.d) throw new Error('naMista: nelze ubrat desetinná místa');
  return { n: x.n * P10(k - x.d), d: k };
}

/** Odstraní nuly na konci desetinné části. */
export function bezNul(x: Des): Des {
  let { n, d } = x;
  while (d > 0 && n % 10 === 0) {
    n /= 10;
    d--;
  }
  return { n, d };
}

export function porovnej(a: Des, b: Des): -1 | 0 | 1 {
  const k = Math.max(a.d, b.d);
  const x = naMista(a, k).n;
  const y = naMista(b, k).n;
  return x < y ? -1 : x > y ? 1 : 0;
}

export const rovnaSe = (a: Des, b: Des) => porovnej(a, b) === 0;

export function secti(a: Des, b: Des): Des {
  const k = Math.max(a.d, b.d);
  return { n: naMista(a, k).n + naMista(b, k).n, d: k };
}

export function odecti(a: Des, b: Des): Des {
  return secti(a, { n: -b.n, d: b.d });
}

/** Hodnota jako běžné číslo (jen pro kreslení, ne pro výpočty). */
export const hodnota = (x: Des) => x.n / P10(x.d);

/** Celá část (pro kladná čísla). */
export const celaCast = (x: Des) => Math.trunc(x.n / P10(x.d));

/** Desetinná část jako text s d číslicemi („05“). */
export const desetinnaCast = (x: Des) => (x.d ? String(Math.abs(x.n) % P10(x.d)).padStart(x.d, '0') : '');

/**
 * Zaokrouhlí na řád r: r = 2 setiny, 1 desetiny, 0 jednotky, −1 desítky, −2 stovky, −3 tisíce.
 * Pětka nahoru (pro záporná čísla podle absolutní hodnoty). Výsledek má přesně max(r, 0)
 * desetinných míst, takže nula vzniklá zaokrouhlením zůstane (15,96 ≐ 16,0).
 */
export function zaokrouhli(x: Des, r: number): Des {
  if (r >= x.d) return naMista(x, Math.max(r, 0));
  const f = P10(x.d - r);
  const abs = Math.abs(x.n);
  let q = Math.floor(abs / f);
  if ((abs % f) * 2 >= f) q++;
  const zn = x.n < 0 ? -1 : 1;
  return r >= 0 ? { n: zn * q, d: r } : { n: zn * q * P10(-r), d: 0 };
}

/** Číslice na řádu r (1 desetiny, 0 jednotky, −1 desítky …). */
export function cifra(x: Des, r: number): number {
  if (r > x.d) return 0;
  return Math.floor(Math.abs(x.n) / P10(x.d - r)) % 10;
}

/** Nejvyšší řád čísla (0 pro čísla menší než 10). */
export function nejvyssiRad(x: Des): number {
  const c = Math.abs(celaCast(x));
  return c === 0 ? 0 : -(String(c).length - 1);
}

// ---------------------------------------------------------------------------
// Zápis

/** Celá část s mezerou mezi trojicemi číslic (od 10 000 výš), jako u přirozených čísel. */
function celaText(c: number, mezera: string): string {
  const s = String(Math.abs(c));
  return Math.abs(c) >= 10000 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, mezera) : s;
}

/** Text „12,05“ (bez LaTeXu). */
export function textD(x: Des): string {
  const zn = x.n < 0 ? '−' : '';
  const c = Math.floor(Math.abs(x.n) / P10(x.d));
  return `${zn}${celaText(c, ' ')}${x.d ? ',' + desetinnaCast(x) : ''}`;
}

/** LaTeX „12{,}05“. */
export function texD(x: Des): string {
  const zn = x.n < 0 ? '-' : '';
  const c = Math.floor(Math.abs(x.n) / P10(x.d));
  return `${zn}${celaText(c, '\\,')}${x.d ? '{,}' + desetinnaCast(x) : ''}`;
}

/** LaTeX s podtrženou číslicí na řádu r. */
export function texPodtrzeno(x: Des, r: number): string {
  const t = texD(x);
  // pozice číslice: od desetinné čárky (nebo konce) vlevo pro r ≤ 0, vpravo pro r > 0
  const c = String(Math.floor(Math.abs(x.n) / P10(x.d)));
  const zn = x.n < 0 ? '-' : '';
  const ds = desetinnaCast(x);
  if (r > 0) {
    if (r > x.d) return t;
    return `${zn}${celaText(Number(c), '\\,')}{,}${ds.slice(0, r - 1)}\\underline{${ds[r - 1]}}${ds.slice(r)}`;
  }
  const i = c.length - 1 + r;
  if (i < 0) return t;
  const cc = `${c.slice(0, i)}\\underline{${c[i]}}${c.slice(i + 1)}`;
  return `${zn}${cc}${x.d ? '{,}' + ds : ''}`;
}

/** Názvy řádů. */
export const RADY: Record<number, { nom: string; gen: string; zkr: string; jedn: string }> = {
  [-3]: { nom: 'tisíce', gen: 'tisíců', zkr: 'T', jedn: 'tisíc' },
  [-2]: { nom: 'stovky', gen: 'stovek', zkr: 'S', jedn: 'stovka' },
  [-1]: { nom: 'desítky', gen: 'desítek', zkr: 'D', jedn: 'desítka' },
  0: { nom: 'jednotky', gen: 'jednotek', zkr: 'J', jedn: 'jednotka' },
  1: { nom: 'desetiny', gen: 'desetin', zkr: 'd', jedn: 'desetina' },
  2: { nom: 'setiny', gen: 'setin', zkr: 's', jedn: 'setina' },
  3: { nom: 'tisíciny', gen: 'tisícin', zkr: 't', jedn: 'tisícina' },
  4: { nom: 'desetitisíciny', gen: 'desetitisícin', zkr: '', jedn: 'desetitisícina' },
};

/** „na místě setin“ */
export const naMiste = (r: number) => `na místě ${RADY[r].gen}`;

/** „1 desetinné místo“, „2 desetinná místa“, „5 desetinných míst“ */
export function mist(k: number): string {
  return `${k} ${k === 1 ? 'desetinné místo' : k >= 2 && k <= 4 ? 'desetinná místa' : 'desetinných míst'}`;
}

/** Desetinný zlomek v LaTeXu: \frac{325}{100}. */
export const texDesZlomek = (x: Des) => `\\frac{${x.n}}{${celaText(P10(x.d), '\\,')}}`;

/** Jmenovatel 10^k jako text („1 000“ od 10 000 výš s mezerou). */
export const jmenovatel = (k: number) => celaText(P10(k), ' ');

// ---------------------------------------------------------------------------
// Čtení slovy

const JEDNOTKY_F = ['nula', 'jedna', 'dvě', 'tři', 'čtyři', 'pět', 'šest', 'sedm', 'osm', 'devět', 'deset', 'jedenáct', 'dvanáct', 'třináct', 'čtrnáct', 'patnáct', 'šestnáct', 'sedmnáct', 'osmnáct', 'devatenáct'];
const DESITKY = ['', '', 'dvacet', 'třicet', 'čtyřicet', 'padesát', 'šedesát', 'sedmdesát', 'osmdesát', 'devadesát'];
const STOVKY = ['', 'sto', 'dvě stě', 'tři sta', 'čtyři sta', 'pět set', 'šest set', 'sedm set', 'osm set', 'devět set'];

/** Číslovka 0–999 v ženském rodě (jedna celá, dvě setiny). */
function slovaF(n: number): string {
  if (n < 20) return JEDNOTKY_F[n];
  if (n < 100) return DESITKY[Math.floor(n / 10)] + (n % 10 ? ' ' + JEDNOTKY_F[n % 10] : '');
  return STOVKY[Math.floor(n / 100)] + (n % 100 ? ' ' + slovaF(n % 100) : '');
}

/**
 * Tvar podstatného jména po číslovce: 1 → jednotné číslo, 2–4 (i 22, 34 …) → množné číslo,
 * ostatní → 2. pád množného čísla. Číslovky končící jedničkou (21, 101 …) mají v češtině
 * kolísavé tvary, ty neřešíme (vrací null).
 */
function tvar(n: number, [jedna, dve, pet]: [string, string, string]): string | null {
  if (n === 1) return jedna;
  const t = n % 100;
  const j = n % 10;
  if (t >= 11 && t <= 19) return pet;
  if (j === 1) return null;
  if (j >= 2 && j <= 4) return dve;
  return pet;
}

const ZLOMKY_SLOVY: Record<number, [string, string, string]> = {
  1: ['desetina', 'desetiny', 'desetin'],
  2: ['setina', 'setiny', 'setin'],
  3: ['tisícina', 'tisíciny', 'tisícin'],
  4: ['desetitisícina', 'desetitisíciny', 'desetitisícin'],
};

/**
 * Desetinné číslo slovy, jak se čte ve škole: „osm celých pět setin“, „nula celá tři tisíciny“.
 * Celá i desetinná část do 999. U čísel, která neumíme spolehlivě vyskloňovat
 * (celá část 2–4 je v pořádku, ale např. 21 nebo 102 ne), vrací null.
 */
export function slovy(x: Des): string | null {
  if (x.n < 0 || x.d > 4) return null;
  const c = celaCast(x);
  const f = Math.abs(x.n) % P10(x.d);
  if (c > 999 || f > 999) return null;
  // celá část: 0 a 1 → celá, 2–4 → celé, jinak celých; složené číslovky končící 1–4 neřešíme
  let cela: string;
  if (c === 0) cela = 'nula celá';
  else if (c === 1) cela = 'jedna celá';
  else if (c <= 4) cela = `${slovaF(c)} celé`;
  else if (c % 10 >= 1 && c % 10 <= 4 && !(c % 100 >= 11 && c % 100 <= 14)) return null;
  else cela = `${slovaF(c)} celých`;
  if (f === 0) return cela;
  const jm = tvar(f, ZLOMKY_SLOVY[x.d]);
  if (!jm) return null;
  return `${cela} ${slovaF(f)} ${jm}`;
}

// ---------------------------------------------------------------------------
// Pomocné části postupů

const pole = (radky: string[], zarovnani = 'l') => `\\begin{array}{${zarovnani}} ${radky.join(' \\\\ ')} \\end{array}`;

/** Řádová tabulka v LaTeXu pro jedno nebo víc čísel (řády od nejvyššího po nejnižší). */
export function texTabulka(cisla: Des[]): string {
  const hore = Math.min(...cisla.map(nejvyssiRad));
  const dole = Math.max(...cisla.map((x) => x.d), 1);
  const rady: number[] = [];
  for (let r = hore; r <= dole; r++) rady.push(r);
  const sloupce = rady.map(() => 'c').join('');
  const hlavicka = rady.map((r) => `\\text{${RADY[r].zkr}}`).join(' & ');
  const radky = cisla.map((x) =>
    rady
      .map((r) => {
        const c = String(Math.floor(Math.abs(x.n) / P10(x.d)));
        if (r <= 0) {
          const i = c.length - 1 + r;
          return i >= 0 ? (r === 0 ? `${c[i]}{,}` : c[i]) : '';
        }
        return r <= x.d ? desetinnaCast(x)[r - 1] : '';
      })
      .join(' & '),
  );
  return `\\begin{array}{${sloupce}} ${hlavicka} \\\\ \\hline ${radky.join(' \\\\ ')} \\end{array}`;
}

/** Rozložení podle řádů: 3,25 = 3 + 0,2 + 0,05 (jen nenulové číslice). */
export function texRozlozeni(x: Des): string {
  const casti: string[] = [];
  const c = celaCast(x);
  if (c) casti.push(String(c));
  for (let r = 1; r <= x.d; r++) {
    const k = cifra(x, r);
    if (k) casti.push(texD({ n: k, d: r }));
  }
  if (!casti.length) casti.push('0');
  return `${texD(x)} = ${casti.join(' + ')}`;
}

// ---------------------------------------------------------------------------
// Rozbor čísla: řády, rozložení, desetinný zlomek, čtení

export function rozborPostup(x: Des): ReseniDes {
  if (x.n < 0) throw new Error('Rozbor umím jen u kladných čísel.');
  if (x.d < 1 || x.d > 3) throw new Error('Zadej číslo s jedním až třemi desetinnými místy.');
  const kroky: Krok[] = [];
  kroky.push({
    popis: `Číslo zapíšeme do řádové tabulky. Vlevo od desetinné čárky jsou jednotky (J), desítky (D), stovky (S) …, vpravo desetiny (d), setiny (s) a tisíciny (t).`,
    latex: texTabulka([x]),
  });
  const c = celaCast(x);
  kroky.push({
    popis: `Každá číslice říká, kolik je v čísle jednotek daného řádu. Číslo ${textD(x)} má ${c === 0 ? '0 celých' : `celou část ${c}`} a za čárkou ${mist(x.d)}: ${Array.from({ length: x.d }, (_, i) => `${cifra(x, i + 1)} ${RADY[i + 1].gen}`).join(', ')}.`,
    latex: texRozlozeni(x),
  });
  kroky.push({
    popis: `Poslední číslice je ${naMiste(x.d)}. Číslo je proto ${x.n} ${RADY[x.d].gen}, jako desetinný zlomek se jmenovatelem ${jmenovatel(x.d)}:`,
    latex: `${texD(x)} = ${texDesZlomek(x)}`,
  });
  const s = slovy(x);
  if (s) kroky.push({ popis: `Čteme: ${s}.${desetinnaCast(x).startsWith('0') ? ` Nuly hned za čárkou nečteme, řekneme jen, kolik je ${RADY[x.d].gen}.` : ''}` });
  return { zadaniTex: texD(x), kroky, zaverTex: `${texD(x)} = ${texDesZlomek(x)}` };
}

// ---------------------------------------------------------------------------
// Desetinný zlomek ↔ desetinné číslo

/** Zlomek se jmenovatelem 10, 100, 1 000 … zapíše desetinným číslem. */
export function zlomekNaDesPostup(citatel: number, k: number): ReseniDes {
  if (!Number.isInteger(citatel) || citatel < 0 || k < 1 || k > MAX_MIST) throw new Error('Jmenovatel musí být 10, 100, 1 000 nebo 10 000.');
  const x: Des = { n: citatel, d: k };
  const zadaniTex = `\\frac{${citatel}}{${jmenovatel(k).replace(/ /g, '\\,')}}`;
  const kroky: Krok[] = [
    {
      popis: `Jmenovatel ${jmenovatel(k)} má ${k} ${k === 1 ? 'nulu' : k <= 4 ? 'nuly' : 'nul'}, proto bude mít desetinné číslo ${mist(k)}: zlomek znamená ${citatel} ${tvar(citatel, ZLOMKY_SLOVY[k]) ?? RADY[k].gen}.`,
    },
    {
      popis:
        String(citatel).length <= k
          ? `Čitatel ${citatel} napíšeme za desetinnou čárku tak, aby jeho poslední číslice byla ${naMiste(k)}. Chybějící místa hned za čárkou doplníme nulami a před čárku napíšeme 0.`
          : `V čitateli ${citatel} oddělíme desetinnou čárkou ${k === 1 ? 'poslední číslici' : `posledních ${k} číslic`} zprava.`,
      latex: `${zadaniTex} = ${texD(x)}`,
    },
  ];
  return { zadaniTex, kroky, zaverTex: `${zadaniTex} = ${texD(x)}` };
}

/** Desetinné číslo zapíše jako desetinný zlomek. */
export function desNaZlomekPostup(x: Des): ReseniDes {
  if (x.d < 1) throw new Error('Číslo nemá desetinnou část.');
  const kroky: Krok[] = [
    {
      popis: `Číslo ${textD(x)} má ${mist(x.d)}, poslední číslice je ${naMiste(x.d)}. Jmenovatel zlomku bude proto ${jmenovatel(x.d)}.`,
    },
    {
      popis: `Do čitatele napíšeme číslo bez desetinné čárky${celaCast(x) === 0 ? ' (nuly na začátku vynecháme)' : ''}.`,
      latex: `${texD(x)} = ${texDesZlomek(x)}`,
    },
  ];
  return { zadaniTex: texD(x), kroky, zaverTex: `${texD(x)} = ${texDesZlomek(x)}` };
}

// ---------------------------------------------------------------------------
// Porovnávání

const ZNAK = { [-1]: '<', 0: '=', 1: '>' } as const;

export function porovnejPostup(a: Des, b: Des): ReseniDes & { znak: '<' | '=' | '>' } {
  const v = porovnej(a, b);
  const znak = ZNAK[v];
  const zadaniTex = `${texD(a)} \\;?\\; ${texD(b)}`;
  const kroky: Krok[] = [];
  const ca = celaCast(a);
  const cb = celaCast(b);
  if (ca !== cb) {
    kroky.push({
      popis: `Nejdřív porovnáme celé části. ${ca} ${ca < cb ? '<' : '>'} ${cb}, takže ${ca < cb ? 'menší' : 'větší'} je číslo ${textD(a)}. Na desetinných místech už nezáleží, i kdyby jich bylo víc nebo byla větší.`,
      latex: `${ca} ${ca < cb ? '<' : '>'} ${cb}`,
    });
  } else {
    kroky.push({ popis: `Celé části jsou stejné (${ca}). Rozhodnou desetinná místa.` });
    const k = Math.max(a.d, b.d);
    let A = a;
    let B = b;
    if (a.d !== b.d) {
      const kratsi = a.d < b.d ? a : b;
      const doplneno = naMista(kratsi, k);
      kroky.push({
        popis: `Číslo ${textD(kratsi)} má méně desetinných míst. Doplníme ${k - kratsi.d === 1 ? 'nulu' : 'nuly'}, hodnota se tím nezmění. Teď mají obě čísla ${mist(k)}.`,
        latex: `${texD(kratsi)} = ${texD(doplneno)}`,
      });
      A = naMista(a, k);
      B = naMista(b, k);
    }
    if (v === 0) {
      kroky.push({ popis: 'Všechny číslice jsou stejné, čísla se rovnají.', latex: pole([texTabulka([A, B])]) });
    } else {
      let r = 1;
      while (cifra(A, r) === cifra(B, r)) r++;
      const stejne = r > 1 ? `${Array.from({ length: r - 1 }, (_, i) => RADY[i + 1].nom).join(' i ')} jsou stejné, ` : '';
      const veta = `${stejne}${naMiste(r)}`;
      kroky.push({
        popis: `Porovnáváme číslice zleva, řád po řádu. ${veta[0].toUpperCase()}${veta.slice(1)} má ${textD(a)} číslici ${cifra(A, r)} a ${textD(b)} číslici ${cifra(B, r)}. Protože ${cifra(A, r)} ${cifra(A, r) < cifra(B, r) ? '<' : '>'} ${cifra(B, r)}, je ${v < 0 ? 'menší' : 'větší'} číslo ${textD(a)}.`,
        latex: `${texPodtrzeno(A, r)} ${znak} ${texPodtrzeno(B, r)}`,
      });
    }
  }
  return { zadaniTex, kroky, zaverTex: `${texD(a)} ${znak} ${texD(b)}`, znak };
}

/** Největší, nebo nejmenší z několika čísel: doplnění nul, porovnání řád po řádu a seřazení. */
export function vyberPostup(cisla: Des[], co: 'max' | 'min'): ReseniDes & { vysl: Des } {
  if (cisla.length < 2) throw new Error('Zadej aspoň dvě čísla.');
  const k = Math.max(...cisla.map((x) => x.d));
  const kroky: Krok[] = [];
  const doplnit = cisla.filter((x) => x.d < k);
  if (doplnit.length) {
    kroky.push({
      popis: `Doplníme nuly, aby všechna čísla měla ${mist(k)}. Hodnota se tím nezmění a čísla se snáz porovnají.`,
      latex: pole(doplnit.map((x) => `${texD(x)} = ${texD(naMista(x, k))}`)),
    });
  }
  const serazena = [...cisla].sort((a, b) => porovnej(a, b));
  kroky.push({
    popis: 'Čísla zapíšeme pod sebe do řádové tabulky a porovnáváme zleva: nejdřív celé části, pak desetiny, setiny …',
    latex: texTabulka(cisla.map((x) => naMista(x, k))),
  });
  kroky.push({
    popis: 'Čísla seřadíme od nejmenšího po největší:',
    // stejná čísla v řadě spojíme znakem =
    latex: serazena.map((x, i) => (i === 0 ? '' : porovnej(serazena[i - 1], x) === 0 ? ' = ' : ' < ') + texD(x)).join(''),
  });
  const v = co === 'max' ? serazena[serazena.length - 1] : serazena[0];
  return {
    zadaniTex: cisla.map(texD).join(';\\; '),
    kroky,
    zaverTex: `\\text{${co === 'max' ? 'největší' : 'nejmenší'}} = ${texD(v)}`,
    vysl: v,
  };
}

// ---------------------------------------------------------------------------
// Zaokrouhlování

/** „na setiny“, „na jednotky“, „na desítky“ */
export const naRad = (r: number) => `na ${RADY[r].nom}`;

export function zaokrouhliPostup(x: Des, r: number): ReseniDes & { vysl: Des } {
  if (!(r in RADY) || r > 3) throw new Error('Neznámý řád.');
  if (x.n < 0) throw new Error('Zaokrouhlování tu ukazujeme pro kladná čísla.');
  const y = zaokrouhli(x, r);
  const zadaniTex = texD(x);
  const kroky: Krok[] = [];
  if (r >= x.d) {
    kroky.push({
      popis: `Číslo ${textD(x)} nemá za místem ${RADY[r].gen} žádné další číslice, zaokrouhlovat není co.${r > x.d ? ' Na chybějící místa můžeme doplnit nuly.' : ''}`,
      latex: r > x.d ? `${texD(x)} = ${texD(y)}` : undefined,
    });
    return { zadaniTex, kroky, zaverTex: `${texD(x)} \\doteq ${texD(y)}`, vysl: y };
  }
  if (r < nejvyssiRad(x)) throw new Error('Číslo je menší než řád, na který zaokrouhluješ.');
  const rozh = cifra(x, r + 1);
  kroky.push({
    popis: `Zaokrouhlujeme ${naRad(r)}. Číslici ${naMiste(r)} si podtrhneme: je to ${cifra(x, r)}. Rozhoduje číslice hned za ní, ${naMiste(r + 1)}: ${rozh}.`,
    latex: texPodtrzeno(x, r),
  });
  const zbytek = r >= 0 ? (r === 0 ? 'desetinnou část vynecháme' : `číslice za místem ${RADY[r].gen} vynecháme`) : `na místa nižších řádů napíšeme nuly a desetinnou část vynecháme`;
  if (rozh <= 4) {
    kroky.push({
      popis: `Číslice ${rozh} je 0, 1, 2, 3 nebo 4, zaokrouhlujeme dolů: číslici ${naMiste(r)} necháme a ${zbytek}.`,
    });
  } else {
    const prechod = cifra(x, r) === 9;
    kroky.push({
      popis:
        `Číslice ${rozh} je 5, 6, 7, 8 nebo 9, zaokrouhlujeme nahoru: číslici ${naMiste(r)} zvětšíme o 1 a ${zbytek}.` +
        (prechod ? ` Z devítky je 10, takže se zvětší o 1 i vyšší řád, stejně jako při sčítání.` : ''),
    });
  }
  const konciNulou = r > 0 && cifra(y, r) === 0;
  if (konciNulou) {
    kroky.push({
      popis: `Nula ${naMiste(r)} je výsledek zaokrouhlení a musí zůstat. Podle ní pozná každý, že číslo je zaokrouhlené ${naRad(r)}: výsledek má ${mist(r)}.`,
    });
  }
  return { zadaniTex, kroky, zaverTex: `${texD(x)} \\doteq ${texD(y)}`, vysl: y };
}

// ---------------------------------------------------------------------------
// Písemné sčítání a odčítání

export type OpDes = '+' | '-';

/** Popis sloupce „setiny“, „jednotky“. */
const sloupec = (r: number) => RADY[r]?.nom ?? `${-r}. řád`;

/** Čísla zapsaná pod sebou (desetinné čárky pod sebou), s výsledkem pod čarou. */
function texPodSebou(a: Des, op: OpDes, b: Des, v: Des): string {
  return `\\begin{array}{r} ${texD(a)} \\\\ ${op === '+' ? '+' : '-'}\\; ${texD(b)} \\\\ \\hline ${texD(v)} \\end{array}`;
}

export function scitaniPostup(a: Des, op: OpDes, b: Des): ReseniDes & { vysl: Des } {
  if (a.n < 0 || b.n < 0) throw new Error('Počítáme s kladnými desetinnými čísly.');
  if (op === '-' && porovnej(a, b) < 0) throw new Error('Menšitel je větší než menšenec, výsledek by byl záporný.');
  const k = Math.max(a.d, b.d);
  const A = naMista(a, k);
  const B = naMista(b, k);
  const v = op === '+' ? secti(A, B) : odecti(A, B);
  const zadaniTex = `${texD(a)} ${op === '+' ? '+' : '-'} ${texD(b)}`;
  const kroky: Krok[] = [];

  // 1) zarovnání a doplnění nul
  const doplnit = [a, b].filter((x) => x.d < k);
  kroky.push({
    popis:
      `Čísla zapíšeme pod sebe tak, aby desetinné čárky byly přesně pod sebou. Pak jsou pod sebou i stejné řády: jednotky pod jednotkami, desetiny pod desetinami.` +
      (doplnit.length ? ` Číslo ${textD(doplnit[0])} má méně desetinných míst, doplníme ${k - doplnit[0].d === 1 ? 'nulu' : 'nuly'}. Hodnota se tím nezmění.` : ''),
    latex: doplnit.length ? `${texD(doplnit[0])} = ${texD(naMista(doplnit[0], k))}` : undefined,
  });

  // 2) výpočet po sloupcích zprava
  const radky: string[] = [];
  const hore = Math.min(nejvyssiRad(A), nejvyssiRad(B));
  let prenos = 0;
  for (let r = k; r >= hore; r--) {
    const x = cifra(A, r);
    const y = cifra(B, r);
    const maA = r > 0 || r >= nejvyssiRad(A);
    const maB = r > 0 || r >= nejvyssiRad(B);
    const nazev = `\\text{${sloupec(r)}: }`;
    if (op === '+') {
      const cleny = [...(maA ? [x] : []), ...(maB ? [y] : []), ...(prenos ? [prenos] : [])];
      const s = x + y + prenos;
      if (cleny.length === 1) radky.push(`${nazev} ${cleny[0]} \\;\\text{(opíšeme)}`);
      else {
        // poznámka o přenosu na zvláštním řádku, aby se řádek vešel i na úzký displej
        radky.push(`${nazev} ${cleny.join(' + ')} = ${s}`);
        if (s >= 10) radky.push(`\\quad \\text{píšeme ${s % 10}, 1 dál}`);
      }
      prenos = s >= 10 ? 1 : 0;
    } else {
      // dočítání: k číslici menšitele (zvětšené o přenos) hledáme, kolik chybí do číslice menšence
      const dole = (maB ? y : 0) + prenos;
      const cil = x < dole ? x + 10 : x;
      const rozdil = cil - dole;
      if (!maB && !prenos) radky.push(`${nazev} ${x} \\;\\text{(opíšeme)}`);
      else {
        if (prenos && maB) {
          radky.push(`${nazev} ${y} + 1 = ${dole}`);
          radky.push(`\\quad ${dole} + ${rozdil} = ${cil}`);
        } else radky.push(`${nazev} ${dole} + ${rozdil} = ${cil}`);
        radky.push(`\\quad \\text{píšeme ${rozdil}${cil >= 10 ? ', 1 dál' : ''}}`);
      }
      prenos = cil >= 10 ? 1 : 0;
    }
  }
  if (op === '+' && prenos) radky.push(`\\text{${sloupec(hore - 1)}: } 1 \\;\\text{(z přenosu)}`);
  kroky.push({
    popis:
      op === '+'
        ? 'Sčítáme po sloupcích zprava, stejně jako u přirozených čísel. Když je součet ve sloupci 10 nebo víc, napíšeme jen poslední číslici a 1 přičteme v dalším sloupci vlevo.'
        : 'Odčítáme po sloupcích zprava jako u přirozených čísel, dočítáním: ptáme se, kolik musíme přičíst k dolní číslici, abychom dostali horní. Když je horní číslice menší, přidáme k ní 10 a 1 přičteme k dolní číslici v dalším sloupci vlevo.',
    latex: pole(radky),
  });
  kroky.push({
    popis: `Desetinnou čárku ve výsledku napíšeme pod desetinné čárky.${op === '+' ? '' : ' Nulu na začátku celé části nepíšeme (kromě nuly před čárkou).'}`,
    latex: texPodSebou(A, op, B, v),
  });

  // 3) kontrola
  if (op === '-') {
    kroky.push({ popis: 'Zkouška: rozdíl a menšitel musí dát dohromady menšence.', latex: `${texD(v)} + ${texD(B)} = ${texD(A)}` });
  } else if (celaCast(a) >= 1 && celaCast(b) >= 1) {
    const ra = zaokrouhli(a, 0);
    const rb = zaokrouhli(b, 0);
    const odhad = secti(ra, rb);
    kroky.push({
      popis: `Kontrola odhadem: sčítance zaokrouhlíme na jednotky. Výsledek ${textD(v)} má být blízko čísla ${textD(odhad)}.`,
      latex: pole([`${texD(a)} \\doteq ${texD(ra)}`, `${texD(b)} \\doteq ${texD(rb)}`, `${texD(ra)} + ${texD(rb)} = ${texD(odhad)}`]),
    });
  }
  return { zadaniTex, kroky, zaverTex: `${zadaniTex} = ${texD(v)}`, vysl: v };
}

// ---------------------------------------------------------------------------
// Zápis veličiny desetinným číslem: 2 m 35 cm = 2,35 m

export interface Jednotky {
  velka: string;
  mala: string;
  /** kolik malých jednotek je ve velké (10, 100, 1 000) */
  pomer: 10 | 100 | 1000;
}

export const JEDNOTKY: Jednotky[] = [
  { velka: 'm', mala: 'cm', pomer: 100 },
  { velka: 'm', mala: 'mm', pomer: 1000 },
  { velka: 'cm', mala: 'mm', pomer: 10 },
  { velka: 'km', mala: 'm', pomer: 1000 },
  { velka: 'kg', mala: 'g', pomer: 1000 },
  { velka: 't', mala: 'kg', pomer: 1000 },
  { velka: 'l', mala: 'ml', pomer: 1000 },
];

const GENITIV: Record<string, string> = { m: 'metru', cm: 'centimetru', km: 'kilometru', kg: 'kilogramu', t: 'tuny', l: 'litru' };

export function velicinaPostup(velkych: number, malych: number, j: Jednotky): ReseniDes & { vysl: Des } {
  if (malych < 0 || malych >= j.pomer) throw new Error('Malých jednotek musí být méně než jedna velká.');
  const k = Math.log10(j.pomer);
  const cast: Des = { n: malych, d: k };
  const v: Des = { n: velkych * j.pomer + malych, d: k };
  const zadaniTex = `${velkych}\\text{ ${j.velka} } ${malych}\\text{ ${j.mala}}`;
  const jm = tvar(malych, ZLOMKY_SLOVY[k]);
  const kroky: Krok[] = [
    {
      popis: `1 ${j.velka} = ${jmenovatel(k)} ${j.mala}, takže 1 ${j.mala} je ${RADY[k].jedn} ${GENITIV[j.velka]}.${jm ? ` ${malych} ${j.mala} je ${malych} ${jm} ${GENITIV[j.velka]}:` : ''}`,
      latex: `\\frac{${malych}}{${jmenovatel(k).replace(/ /g, '\\,')}} = ${texD(cast)}`,
    },
    {
      popis: `K ${velkych} ${j.velka} přičteme ${textD(cast)} ${j.velka}.${String(malych).length < k ? ' Pozor na nuly hned za čárkou: číslice malých jednotek musí skončit ' + naMiste(k) + '.' : ''}`,
      latex: `${velkych} + ${texD(cast)} = ${texD(v)}`,
    },
  ];
  return { zadaniTex, kroky, zaverTex: `${zadaniTex} = ${texD(v)}\\text{ ${j.velka}}`, vysl: v };
}

// ---------------------------------------------------------------------------
// Čtení zadání kalkulačky

/** Výraz typu „12,5 + 3,25 − 1,8“: čísla a operace. Null, když zápis nedává smysl. */
export function prectiVyraz(vstup: string): { cisla: Des[]; ops: OpDes[] } | null {
  const s = vstup.replace(/[−–]/g, '-').trim();
  if (!s) return null;
  const casti = s.split(/\s*([+-])\s*/);
  const cisla: Des[] = [];
  const ops: OpDes[] = [];
  for (let i = 0; i < casti.length; i++) {
    if (i % 2 === 0) {
      const x = prectiDes(casti[i]);
      if (!x || x.n < 0) return null;
      cisla.push(x);
    } else ops.push(casti[i] as OpDes);
  }
  if (cisla.length < 2) return null;
  return { cisla, ops };
}
