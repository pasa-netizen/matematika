// Smíšená čísla a převody zlomek ↔ desetinné číslo (téma 2.08): nepravý zlomek na smíšené číslo
// a zpět, zlomek na desetinné číslo (rozšířením na 10, 100, 1 000 … nebo dělením), periodická čísla
// a jejich zaokrouhlení, desetinné číslo na zlomek v základním tvaru a porovnání zlomku
// s desetinným číslem. Všechno s postupem, jak ho žák píše do sešitu, a přesně v celých číslech.
//
// Postupy ověřeny ze čtyř zdrojů, které se shodují:
//   - M. Krynický: Matematika pro 7. ročník, lekce 2.2.9 a 2.2.10 Zlomky a desetinná čísla I a II
//     (realisticky.cz): smíšená čísla „25/4 = 24/4 + 1/4 = 6 1/4“, „38/8 = 32/8 + 6/8 = 4 6/8 = 4 3/4“,
//     „2 7/9 = 18/9 + 7/9 = 25/9“; desetinné číslo na zlomek (0,25 = 25/100 = 1/4;
//     0,125 = 125/1000 = 1/8; 1,5 = 15/10 = 3/2); „Ze zlomků na desetinné číslo převádíme dělením
//     nebo rozšířením na mocninu desítky. Nejde to vždy.“ (3/5 = 6/10 = 0,6; 11/25 = 44/100 = 0,44;
//     7/8 = 875/1000 = 0,875; 1 : 3 = 0,333…; 5 : 6 = 0,833…; 8 : 11 = 0,727…);
//     „pokud prvočíselný rozklad jmenovatele obsahuje jiná prvočísla než 2 a 5, nemůžeme ho rozšířit“;
//     „Opakující se číslice … vyznačujeme pomocí vodorovné čáry“ (5/6 = 0,83̄; 8/11 = 0,7̄2̄;
//     5/7 = 0,714285 s pruhem; 2/3 = 0,6̄; 9/8 = 1,125; 5/11 = 0,4̄5̄); 3 4/5 = 3,8; 250 g = 1/4 kg;
//   - G. Stejskalová: Zlomky – přehled (ZŠ, 7. ročník, stejskalovag.websnadno.cz): „Zlomek je jiný
//     zápis dělení“, dva způsoby: rozšíření (3/4 = 75/100 = 0,75; 23/16 = 14375/10000 = 1,4375;
//     11/25 = 0,44) a dělení (3,00 : 4 = 0,75); jmenovatele 2, 4, 5, 8, 25, 125 a jejich násobky
//     10, 100 …; „zbytek vyjde 0 – desetinný rozvoj je ukončený“, „opakuje se určitý nenulový zbytek –
//     desetinný rozvoj je neukončený a periodický“ (1/3 = 0,3̄; 16/11 = 1,4̄5̄; 5/3 = 1,6̄);
//     desetinné číslo na zlomek: „do jmenovatele napíšeme tolik nul, kolik je míst“, pak základní tvar
//     a smíšené číslo (0,8 = 8/10 = 4/5; 4,08 = 408/100 = 4 2/25; 6,35 = 635/100 = 127/20 = 6 7/20;
//     1,1 = 1 1/10); smíšené číslo je „zkrácený zápis součtu přirozeného čísla a zlomku“;
//   - G. Stejskalová: Zlomky polopatě (tamtéž): 3 1/2 = 3 + 1/2 = 6/2 + 1/2 = 7/2, zkráceně
//     „vynásobíme 2 s 3, přičteme čitatel“; „7 : 2 je 3 a zbytek 1 … ten zapsat do čitatele, jmenovatel
//     opsat“; dvojice 2 · 5 = 10, 4 · 25 = 100, 8 · 125 = 1000 (2/5 = 0,4; 6/125 = 48/1000 = 0,048;
//     3/20 = 0,15); 7 : 12 = 0,58333…, předperioda a perioda (ryze a neryze periodická čísla);
//   - Katedra matematiky PF UJEP: Aritmetika s didaktikou II, přednáška 10 Desetinná čísla:
//     „Zlomek nejprve co nejvíce zkrátíme … Pak rozložíme jmenovatele na součin prvočísel“, rozklad
//     „obsahuje jen prvočísla 2 nebo 5 (číslo je desetinné)“, jinak „číslo není desetinné“;
//     3/8 = 375/10³; 31/40 = 775/10³; „buď bude některý zbytek 0 …, anebo … se musí vyskytnout stejný
//     zbytek, číslice desetinného rozvoje se začnou opakovat“ (1 : 7 = 0,142857…).
// Výsledky testy porovnávají s příklady ze zdrojů a s nezávislým výpočtem (prevody.test.ts).

import { jeNepravy, jeZakladniTvar, naSmisene, nsd, tex, zkrat, zl, type Krok, type Operand, type Zlomek } from './zlomky.ts';
import { bezNul, mist, naRad, texD, texDesZlomek, textD, zaokrouhli, type Des } from './desetinna.ts';
import { rozklad } from './delitelnost.ts';
import { bunkyZTextu, radekKonci, type BunkaM, type Mrizka, type RadekM } from './mrizka.ts';
import type { ReseniZobrazeni } from './priklad.ts';

export interface ReseniPrevodu extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
}

const P10 = (k: number) => 10 ** k;

/** Víc řádků pod sebou (dlouhý výpočet se pak vejde i na úzký telefon). */
const podSebou = (...r: string[]) => `\\begin{array}{l} ${r.join(' \\\\ ')} \\end{array}`;

// ---------------------------------------------------------------------------
// Názvy dílů

const DILY: Record<number, [string, string, string]> = {
  2: ['polovina', 'poloviny', 'polovin'],
  3: ['třetina', 'třetiny', 'třetin'],
  4: ['čtvrtina', 'čtvrtiny', 'čtvrtin'],
  5: ['pětina', 'pětiny', 'pětin'],
  6: ['šestina', 'šestiny', 'šestin'],
  7: ['sedmina', 'sedminy', 'sedmin'],
  8: ['osmina', 'osminy', 'osmin'],
  9: ['devítina', 'devítiny', 'devítin'],
  10: ['desetina', 'desetiny', 'desetin'],
  11: ['jedenáctina', 'jedenáctiny', 'jedenáctin'],
  12: ['dvanáctina', 'dvanáctiny', 'dvanáctin'],
  20: ['dvacetina', 'dvacetiny', 'dvacetin'],
  100: ['setina', 'setiny', 'setin'],
  1000: ['tisícina', 'tisíciny', 'tisícin'],
};

/** Tvar po číslovce: 1 → jednotné číslo, 2–4 → množné, jinak 2. pád množného čísla. */
function tvarPo(n: number, [jedna, dve, pet]: [string, string, string]): string {
  if (n === 1) return jedna;
  if (n >= 2 && n <= 4) return dve;
  return pet;
}

/** „8 čtvrtin“, „2 třetiny“, „13 dílků“ (pro jmenovatele bez názvu). */
export function dilu(n: number, j: number): string {
  const nazev = DILY[j];
  return `${n} ${nazev ? tvarPo(n, nazev) : tvarPo(n, ['dílek', 'dílky', 'dílků'])}`;
}

/** „celek“, „2 celky“, „5 celků“ */
const celku = (n: number) => `${n} ${tvarPo(n, ['celek', 'celky', 'celků'])}`;

// ---------------------------------------------------------------------------
// Smíšená čísla

export interface SmiseneZapis {
  cele: number;
  c: number;
  j: number;
}

/** LaTeX smíšeného čísla tak, jak je zapsané (zlomková část nemusí být v základním tvaru). */
export const texSmisene = (s: SmiseneZapis) => (s.c === 0 ? String(s.cele) : `${s.cele}\\frac{${s.c}}{${s.j}}`);

/** Hodnota smíšeného čísla jako zlomek (nekrácený). */
export const hodnotaSmisene = (s: SmiseneZapis): Zlomek => zl(s.cele * s.j + s.c, s.j);

/**
 * Kladný nepravý zlomek zapíše jako smíšené číslo (nebo celé číslo). Pro pravý zlomek vrací null:
 * ten je menší než 1, celou část nemá.
 */
export function naSmisenePostup(z: Zlomek): (ReseniPrevodu & { vysledek: Zlomek }) | null {
  if (z.c <= 0 || !jeNepravy(z)) return null;
  const kroky: Krok[] = [];
  const zadaniTex = tex(z);
  const q = Math.floor(z.c / z.j);
  const r = z.c % z.j;
  kroky.push({
    popis: `Jeden celek má ${dilu(z.j, z.j)}. Kolik celků poskládáme z ${z.c} ${DILY[z.j]?.[2] ?? 'dílků'}? Vydělíme čitatele jmenovatelem se zbytkem.`,
    latex: `${z.c} : ${z.j} = ${q} \\;(\\text{zb. } ${r})`,
  });
  if (r === 0) {
    kroky.push({
      popis: `Zbytek je 0, dílky vyplní přesně ${celku(q)}. Zlomek je celé číslo ${q}.`,
      latex: `${zadaniTex} = ${q}`,
    });
    return { zadaniTex, kroky, vysledek: zl(q), zaverTex: `${zadaniTex} = ${q}` };
  }
  kroky.push({
    popis: `Podíl ${q} je celá část. Zbytek ${r} je počet dílků, které do celku nestačí: ty zůstanou jako zlomek. Jmenovatel opíšeme.`,
    latex: podSebou(`${zadaniTex} = \\frac{${q * z.j}}{${z.j}} + \\frac{${r}}{${z.j}}`, `\\phantom{${zadaniTex}} = ${q} + \\frac{${r}}{${z.j}} = ${q}\\frac{${r}}{${z.j}}`),
  });
  const g = nsd(r, z.j);
  let vysl = `${q}\\frac{${r}}{${z.j}}`;
  if (g > 1) {
    const zz = zl(r / g, z.j / g);
    kroky.push({
      popis: `Zlomek ve smíšeném čísle zkrátíme na základní tvar: čitatele i jmenovatele vydělíme číslem ${g}.`,
      latex: `${vysl} = ${q}\\frac{${r} : ${g}}{${z.j} : ${g}} = ${q}${tex(zz)}`,
    });
    vysl = `${q}${tex(zz)}`;
  }
  return { zadaniTex, kroky, vysledek: zkrat(z), zaverTex: `${zadaniTex} = ${vysl}` };
}

/** Smíšené číslo zapíše jako nepravý zlomek (v základním tvaru). */
export function naNepravyPostup(s: SmiseneZapis): ReseniPrevodu & { vysledek: Zlomek } {
  if (s.c <= 0 || s.cele < 0 || s.c >= s.j) throw new Error('Smíšené číslo musí mít zlomkovou část menší než 1.');
  const kroky: Krok[] = [];
  const zadaniTex = texSmisene(s);
  const citatel = s.cele * s.j + s.c;
  const surovy = zl(citatel, s.j);
  kroky.push({
    popis:
      `Smíšené číslo je součet celé části a zlomku. Celou část zapíšeme jako zlomek se jmenovatelem ${s.j}: ` +
      `${s.cele === 1 ? 'jeden celek je' : `${celku(s.cele)} ${s.cele <= 4 ? 'jsou' : 'je'}`} ${s.cele} · ${s.j} = ${dilu(s.cele * s.j, s.j)}.`,
    latex: podSebou(`${zadaniTex} = ${s.cele} + \\frac{${s.c}}{${s.j}}`, `\\phantom{${zadaniTex}} = \\frac{${s.cele * s.j}}{${s.j}} + \\frac{${s.c}}{${s.j}} = \\frac{${citatel}}{${s.j}}`),
  });
  kroky.push({
    popis: 'Zkráceně: celou část vynásobíme jmenovatelem a přičteme čitatele. Jmenovatel opíšeme.',
    latex: `${zadaniTex} = \\frac{${s.cele} \\cdot ${s.j} + ${s.c}}{${s.j}} = \\frac{${citatel}}{${s.j}}`,
  });
  const g = nsd(citatel, s.j);
  let zaver = `${zadaniTex} = \\frac{${citatel}}{${s.j}}`;
  if (g > 1) {
    kroky.push({
      popis: `Zlomek ještě zkrátíme číslem ${g}.`,
      latex: `\\frac{${citatel}}{${s.j}} = \\frac{${citatel} : ${g}}{${s.j} : ${g}} = ${tex(zkrat(surovy))}`,
    });
    zaver += ` = ${tex(zkrat(surovy))}`;
  }
  return { zadaniTex, kroky, vysledek: zkrat(surovy), zaverTex: zaver };
}

// ---------------------------------------------------------------------------
// Desetinný rozvoj zlomku

export interface Rozvoj {
  zaporne: boolean;
  cele: number;
  /** číslice za čárkou před periodou (u konečného čísla všechny) */
  pred: string;
  /** číslice, které se opakují (prázdné u konečného desetinného čísla) */
  perioda: string;
}

/** Desetinný rozvoj zlomku: písemné dělení, dokud zbytek není 0 nebo se neopakuje. */
export function rozvoj(z: Zlomek): Rozvoj {
  const zaporne = z.c < 0;
  const c = Math.abs(z.c);
  const j = z.j;
  let r = c % j;
  const cifry: number[] = [];
  const videno = new Map<number, number>();
  while (r !== 0 && !videno.has(r)) {
    videno.set(r, cifry.length);
    r *= 10;
    cifry.push(Math.floor(r / j));
    r %= j;
  }
  const cele = Math.floor(c / j);
  if (r === 0) return { zaporne, cele, pred: cifry.join(''), perioda: '' };
  const od = videno.get(r)!;
  return { zaporne, cele, pred: cifry.slice(0, od).join(''), perioda: cifry.slice(od).join('') };
}

/** LaTeX rozvoje: 0{,}8\overline{3}, 0{,}375, 2. */
export function texRozvoj(r: Rozvoj): string {
  const zn = r.zaporne ? '-' : '';
  if (!r.pred && !r.perioda) return `${zn}${r.cele}`;
  return `${zn}${r.cele}{,}${r.pred}${r.perioda ? `\\overline{${r.perioda}}` : ''}`;
}

/** Text rozvoje s pruhem z kombinační čáry nad číslicemi (pro SVG a popisky): „0,83̄“. */
export function textRozvoj(r: Rozvoj): string {
  const zn = r.zaporne ? '−' : '';
  if (!r.pred && !r.perioda) return `${zn}${r.cele}`;
  return `${zn}${r.cele},${r.pred}${[...r.perioda].map((c) => c + '\u0305').join('')}`;
}

/** Prvních k číslic za čárkou (rozvoj se opakuje podle periody). */
export function cifryZaCarkou(r: Rozvoj, k: number): string {
  let s = r.pred;
  while (s.length < k && r.perioda) s += r.perioda;
  return s.padEnd(k, '0').slice(0, k);
}

/** Desetinné číslo s k místy (useknuté, ne zaokrouhlené). */
export function useknuto(r: Rozvoj, k: number): Des {
  const n = Number(String(r.cele) + cifryZaCarkou(r, k));
  return { n: r.zaporne ? -n : n, d: k };
}

/** Dá se zlomek zapsat konečným desetinným číslem? (jmenovatel v základním tvaru má jen prvočinitele 2 a 5) */
export function jeKonecny(z: Zlomek): boolean {
  let j = zkrat(z).j;
  while (j % 2 === 0) j /= 2;
  while (j % 5 === 0) j /= 5;
  return j === 1;
}

/** Desetinné číslo s přesnou hodnotou zlomku, nebo null, když je rozvoj periodický. */
export function naDesetinne(z: Zlomek): Des | null {
  const r = rozvoj(z);
  if (r.perioda) return null;
  const n = Number(String(r.cele) + r.pred);
  return { n: r.zaporne ? -n : n, d: r.pred.length };
}

/** Desetinné číslo jako zlomek v základním tvaru. */
export const desNaZlomek = (x: Des): Zlomek => zkrat(zl(x.n, P10(x.d)));

/** Nejmenší mocnina deseti, na kterou jde jmenovatel rozšířit (null, když nejde). */
export function mocninaDeseti(j: number): number | null {
  for (let k = 0; k <= 9; k++) if (P10(k) % j === 0) return k;
  return null;
}

// ---------------------------------------------------------------------------
// Písemné dělení čitatele jmenovatelem (i s periodou)

interface DeleniZlomku {
  mrizka: Mrizka;
  /** dílčí kroky „30 : 8 = 3 (zb. 6)“ v LaTeXu */
  radky: string[];
  /** spočítané číslice za čárkou */
  desetinne: string;
  cele: number;
  /** zbytek po poslední spočítané číslici */
  zbytek: number;
}

/**
 * Písemné dělení c : j (c, j přirozená čísla), jak se píše v české škole: „dělenec : dělitel = podíl“
 * na jednom řádku, pod dělencem jen zbytky s připsanou další číslicí. Za čárkou počítá nejvýš
 * k míst (skončí dřív, když zbytek vyjde 0). Na konci podílu může být „…“ (rozvoj pokračuje).
 */
function pisemneDeleniZlomku(c: number, j: number, k: number, tecky: boolean): DeleniZlomku {
  const cifry = String(c).split('').map(Number);
  const posledniCela = cifry.length - 1;
  const radkyTex: string[] = [];
  const zbytky: { t: string; i: number }[] = [];
  const podil: { c: number; i: number }[] = [];
  let r: number;
  let i: number;
  let prvniNenula = false;
  if (c < j) {
    r = c;
    i = posledniCela;
    podil.push({ c: 0, i });
    radkyTex.push(`${c} : ${j} = 0 \\;(\\text{zb. } ${c})`);
  } else {
    let cur = 0;
    i = -1;
    do {
      i++;
      cur = cur * 10 + cifry[i];
    } while (cur < j);
    const q = Math.floor(cur / j);
    r = cur - q * j;
    podil.push({ c: q, i });
    radkyTex.push(`${cur} : ${j} = ${q} \\;(\\text{zb. } ${r})`);
    prvniNenula = true;
  }
  let desMist = 0;
  for (;;) {
    if (i >= posledniCela && (r === 0 || desMist >= k)) break;
    i++;
    if (i > posledniCela) {
      cifry.push(0);
      desMist++;
    }
    const d = cifry[i];
    const cur = r * 10 + d;
    const q = Math.floor(cur / j);
    if (prvniNenula) zbytky.push({ t: `${r}${d}`, i });
    radkyTex.push(`${cur} : ${j} = ${q} \\;(\\text{zb. } ${cur - q * j})`);
    podil.push({ c: q, i });
    if (q > 0) prvniNenula = true;
    r = cur - q * j;
  }
  zbytky.push({ t: String(r), i });

  const delenecB: BunkaM[] = cifry.map((x, n) => ({ z: String(x), slabe: n > posledniCela, carka: n === posledniCela && desMist > 0 }));
  const podilB: BunkaM[] = podil.map((p, n) => ({
    z: String(p.c),
    vysl: true,
    carka: p.i === posledniCela && n < podil.length - 1,
  }));
  if (tecky) podilB.push({ z: '…', vysl: true });
  const prvni: (BunkaM | null)[] = [...delenecB, { z: ':' }, ...bunkyZTextu(String(j)), { z: '=' }, ...podilB];
  const radky: RadekM[] = [{ bunky: prvni }];
  for (const z of zbytky) radky.push(radekKonci(bunkyZTextu(z.t), z.i));
  const cislice = podil.map((p) => p.c).join('');
  const desetinne = cislice.slice(cislice.length - desMist);
  const cele = Number(cislice.slice(0, cislice.length - desMist));
  const popisM = `Písemné dělení ${c} : ${j} = ${cele}${desMist ? ',' + desetinne : ''}${tecky ? '…' : ''}`;
  return { mrizka: { radky, popis: popisM }, radky: radkyTex, desetinne, cele, zbytek: r };
}

// ---------------------------------------------------------------------------
// Zlomek → desetinné číslo

export interface NaDesVolby {
  /** postup: rozšíření na 10, 100, 1 000 … (jen když jde), nebo písemné dělení; výchozí je rozšíření, když jde */
  metoda?: 'rozsireni' | 'deleni';
  /** zaokrouhlit na tolik desetinných míst (u periodického čísla) */
  mist?: number;
}

export interface ReseniNaDes extends ReseniPrevodu {
  rozvoj: Rozvoj;
  /** přesný výsledek (u periodického čísla null) */
  vysl: Des | null;
  /** zaokrouhlený výsledek, když se zaokrouhlovalo */
  zaokrouhleno?: Des;
}

/** Nejdelší perioda, kterou ještě ukážeme písemným dělením. */
export const MAX_PERIODA = 8;

const krat = (rad: string[]) => rad.join(' \\cdot ');

/**
 * Zlomek, smíšené číslo nebo celé číslo zapíše desetinným číslem. Konečné desetinné číslo vyjde,
 * když jmenovatel (v základním tvaru) má v rozkladu jen 2 a 5; jinak je rozvoj periodický.
 */
export function naDesetinnePostup(o: Operand, volby: NaDesVolby = {}): ReseniNaDes {
  if (o.hodnota.c < 0) throw new Error('Počítáme s kladnými čísly.');
  const kroky: Krok[] = [];
  const smisene = o.zapis === 'smisene' && jeNepravy(o.hodnota);
  const zadaniTex = o.zapis === 'cele' ? String(o.hodnota.c / o.hodnota.j) : tex(o.hodnota, { smisene: o.zapis === 'smisene' });
  const hodnota = o.hodnota;
  const r0 = rozvoj(hodnota);

  // smíšené číslo: celá část zůstane, převádíme jen zlomek
  let celaCast = 0;
  let z = hodnota;
  if (smisene) {
    const s = naSmisene(hodnota);
    celaCast = s.cele;
    z = zl(s.c, s.j);
    kroky.push({
      popis: `Smíšené číslo je součet celé části a zlomku. Celá část ${celaCast} zůstane před desetinnou čárkou, desetinným číslem zapíšeme jen zlomek ${'$'}${tex(z)}${'$'}.`,
      latex: `${zadaniTex} = ${celaCast} + ${tex(z)}`,
    });
  }

  // základní tvar
  let zz = z;
  if (!jeZakladniTvar(z)) {
    zz = zkrat(z);
    const g = z.c / zz.c;
    kroky.push({
      popis: `Zlomek nejdřív zkrátíme na základní tvar (čitatele i jmenovatele vydělíme číslem ${g}). S menšími čísly se počítá snáz a podle jmenovatele v základním tvaru poznáme, jaké desetinné číslo vyjde.`,
      latex: `${tex(z)} = \\frac{${z.c} : ${g}}{${z.j} : ${g}} = ${tex(zz)}`,
    });
  }

  const pridejCelou = (t: string) => (smisene ? `${celaCast} + ${t}` : t);
  const zaverZacatek = zadaniTex;

  if (zz.j === 1) {
    kroky.push({ popis: `Jmenovatel je 1, takže zlomek je celé číslo ${zz.c}.` });
    const v: Des = { n: celaCast + zz.c, d: 0 };
    return { zadaniTex, kroky, rozvoj: r0, vysl: v, zaverTex: `${zaverZacatek} = ${texD(v)}` };
  }

  const prvocinitele = rozklad(zz.j);
  const jen25 = prvocinitele.every((p) => p === 2 || p === 5);
  const rozkladTex = prvocinitele.length > 1 ? `${zz.j} = ${krat(prvocinitele.map(String))}` : `${zz.j}`;
  const k = mocninaDeseti(zz.j);
  const metoda = volby.metoda ?? (jen25 && k !== null && k <= 4 ? 'rozsireni' : 'deleni');

  if (metoda === 'rozsireni' && jen25 && k !== null) {
    const nasobitel = P10(k) / zz.j;
    const x: Des = { n: zz.c * nasobitel, d: k };
    if (nasobitel !== 1) kroky.push({
      popis:
        `Jmenovatel ${zz.j} má v rozkladu na prvočinitele ${prvocinitele.length > 1 ? 'jen dvojky a pětky' : prvocinitele[0] === 2 ? 'jen dvojku' : 'jen pětku'}, proto ho jde rozšířit na 10, 100, 1 000 … ` +
        `Hledáme nejmenší takové číslo, které je násobkem ${zz.j}: je to ${textD({ n: P10(k), d: 0 })}. Zlomek rozšíříme číslem ${textD({ n: P10(k), d: 0 })} : ${zz.j} = ${nasobitel}.`,
      latex: prvocinitele.length > 1 ? podSebou(rozkladTex, `${P10(k)} : ${zz.j} = ${nasobitel}`) : `${P10(k)} : ${zz.j} = ${nasobitel}`,
    });
    const desZl = texDesZlomek(x);
    kroky.push({
      popis: `Desetinný zlomek se jmenovatelem ${textD({ n: P10(k), d: 0 })} zapíšeme desetinným číslem ${['', 's jedním desetinným místem', 'se dvěma desetinnými místy', 'se třemi desetinnými místy', 'se čtyřmi desetinnými místy'][k]}: kolik nul má jmenovatel, tolik desetinných míst.`,
      latex: nasobitel === 1 ? `${tex(zz)} = ${texD(x)}` : podSebou(`${tex(zz)} = \\frac{${zz.c} \\cdot ${nasobitel}}{${zz.j} \\cdot ${nasobitel}} = ${desZl}`, `\\phantom{${tex(zz)}} = ${texD(x)}`),
    });
    return dokonci(x);
  }

  // dělení
  const r = rozvoj(zz);
  if (r.pred.length + r.perioda.length > MAX_PERIODA + 4 && volby.mist === undefined) {
    throw new Error(`Desetinný rozvoj zlomku má periodu dlouhou ${r.perioda.length} číslic. To je na písemné dělení moc, zadej, na kolik míst výsledek zaokrouhlit.`);
  }
  if (!jen25) {
    const jine = [...new Set(prvocinitele.filter((p) => p !== 2 && p !== 5))];
    kroky.push(
      prvocinitele.length === 1
        ? { popis: `Jmenovatel ${zz.j} je prvočíslo různé od 2 a 5. Na 10, 100, 1 000 … zlomek rozšířit nejde, proto budeme dělit.` }
        : {
            popis: `Rozklad jmenovatele obsahuje ${jine.length === 1 ? `prvočíslo ${jine[0]}` : `prvočísla ${jine.join(' a ')}`}, ne jen dvojky a pětky. Na 10, 100, 1 000 … zlomek rozšířit nejde, proto budeme dělit.`,
            latex: rozkladTex,
          },
    );
  }
  // kolik míst spočítat: konečné celé; periodické aspoň dvakrát krátkou periodu; při zaokrouhlení o místo navíc
  const opak = r.perioda.length === 1 ? 3 : r.perioda.length === 2 ? 2 : 1;
  let cil = r.perioda ? r.pred.length + r.perioda.length * opak : r.pred.length;
  if (volby.mist !== undefined) cil = Math.max(volby.mist + 1, r.perioda && r.perioda.length <= MAX_PERIODA ? cil : 0);
  const del = pisemneDeleniZlomku(zz.c, zz.j, cil, !!r.perioda);
  const vety = [
    `Zlomková čára znamená dělení: ${'$'}${tex(zz)} = ${zz.c} : ${zz.j}${'$'}. Dělíme písemně, pod dělenec píšeme jen zbytky.`,
  ];
  if (zz.c < zz.j) vety.push(`Číslo ${zz.c} je menší než ${zz.j}, celek se do něj nevejde ani jednou. Podíl začíná nulou celých: napíšeme 0 a desetinnou čárku.`);
  vety.push('Když číslice dělence dojdou, připisujeme nuly (stačí si je myslet, v zápisu jsou šedé) a do podílu napíšeme desetinnou čárku.');
  if (!r.perioda) vety.push('Zbytek vyšel 0, dělení skončilo.');
  kroky.push({ popis: vety.join(' '), mrizka: del.mrizka, latex: `\\begin{array}{l} ${del.radky.join(' \\\\ ')} \\end{array}` });

  if (!r.perioda) {
    const x: Des = { n: Number(`${r.cele}${r.pred}`), d: r.pred.length };
    return dokonci(x);
  }

  // periodický rozvoj
  const vypsane = `${r.cele}{,}${cifryZaCarkou(r, Math.max(cil, r.pred.length + r.perioda.length))}`;
  if (r.perioda.length <= MAX_PERIODA) {
    const per = r.perioda.length === 1 ? `číslice ${r.perioda}` : `skupina číslic ${r.perioda}`;
    kroky.push({
      popis:
        `Zbytek ${del.zbytek} už jsme jednou měli. Dělení se proto bude opakovat donekonečna a v podílu se pořád dokola bude opakovat ${per}. ` +
        `Zlomek nejde zapsat konečným desetinným číslem, je to periodické číslo. Opakující se číslice (periodu) označíme vodorovnou čarou${r.pred ? `, číslice ${r.pred} před periodou se neopakuje (předperioda)` : ''}.`,
      latex: `${tex(zz)} = ${vypsane}\\ldots = ${texRozvoj(r)}`,
    });
  }
  const rCelk = smisene ? { ...r, cele: r.cele + celaCast } : r;
  if (smisene) {
    kroky.push({
      popis: `Přičteme celou část ${celaCast}.`,
      latex: `${zadaniTex} = ${celaCast} + ${texRozvoj(r)} = ${texRozvoj(rCelk)}`,
    });
  }
  if (volby.mist !== undefined) {
    const usek = useknuto(rCelk, volby.mist + 1);
    const zaokr = zaokrouhli(usek, volby.mist);
    const rozhodne = Number(cifryZaCarkou(rCelk, volby.mist + 1).slice(-1));
    kroky.push({
      popis: `Zaokrouhlíme ${naRad(volby.mist)}. Rozhoduje číslice za tím místem: je to ${rozhodne}, proto zaokrouhlíme ${rozhodne >= 5 ? 'nahoru' : 'dolů'}.`,
      latex: `${texRozvoj(rCelk)} \\doteq ${texD(zaokr)}`,
    });
    return { zadaniTex, kroky, rozvoj: r0, vysl: null, zaokrouhleno: zaokr, zaverTex: `${zaverZacatek} \\doteq ${texD(zaokr)}` };
  }
  return { zadaniTex, kroky, rozvoj: r0, vysl: null, zaverTex: `${zaverZacatek} = ${texRozvoj(rCelk)}` };

  function dokonci(x: Des): ReseniNaDes {
    let v = x;
    if (smisene) {
      v = { n: celaCast * P10(x.d) + x.n, d: x.d };
      kroky.push({ popis: `Přičteme celou část ${celaCast}.`, latex: `${zadaniTex} = ${pridejCelou(texD(x))} = ${texD(v)}` });
    }
    if (volby.mist !== undefined && v.d > volby.mist) {
      const zaokr = zaokrouhli(v, volby.mist);
      kroky.push({ popis: `Zaokrouhlíme ${naRad(volby.mist)}.`, latex: `${texD(v)} \\doteq ${texD(zaokr)}` });
      return { zadaniTex, kroky, rozvoj: r0, vysl: v, zaokrouhleno: zaokr, zaverTex: `${zaverZacatek} \\doteq ${texD(zaokr)}` };
    }
    return { zadaniTex, kroky, rozvoj: r0, vysl: v, zaverTex: `${zaverZacatek} = ${texD(v)}` };
  }
}

// ---------------------------------------------------------------------------
// Desetinné číslo → zlomek

/** Desetinné číslo zapíše zlomkem v základním tvaru, číslo větší než 1 i smíšeným číslem. */
export function naZlomekPostup(x0: Des): ReseniPrevodu & { vysledek: Zlomek } {
  if (x0.n < 0) throw new Error('Počítáme s kladnými čísly.');
  const kroky: Krok[] = [];
  const zadaniTex = texD(x0);
  const x = bezNul(x0);
  if (x.d !== x0.d) {
    kroky.push({ popis: 'Nuly na konci desetinné části hodnotu nemění, vynecháme je.', latex: `${texD(x0)} = ${texD(x)}` });
  }
  if (x.d === 0) {
    kroky.push({ popis: `Číslo nemá desetinnou část, je to celé číslo ${x.n}.` });
    return { zadaniTex, kroky, vysledek: zl(x.n), zaverTex: `${zadaniTex} = ${x.n}` };
  }
  const J = P10(x.d);
  const desZl = texDesZlomek(x);
  kroky.push({
    popis: `Číslo ${textD(x)} má ${mist(x.d)}, zapíšeme ho jako desetinný zlomek se jmenovatelem ${textD({ n: J, d: 0 })} (kolik desetinných míst, tolik nul). Do čitatele napíšeme číslo bez desetinné čárky${Math.abs(x.n) < J ? ', nuly na začátku vynecháme' : ''}.`,
    latex: `${texD(x)} = ${desZl}`,
  });
  const g = nsd(x.n, J);
  const v = zl(x.n / g, J / g);
  let zaver = `${zadaniTex} = ${desZl}`;
  if (g > 1) {
    kroky.push({
      popis: `Zlomek zkrátíme na základní tvar. Největší společný dělitel čísel ${x.n} a ${textD({ n: J, d: 0 })} je ${g}, čitatele i jmenovatele vydělíme číslem ${g}. Krátit můžeš i postupně, třeba dvěma nebo pěti, dokud to jde.`,
      latex: `${desZl} = \\frac{${x.n} : ${g}}{${J} : ${g}} = ${tex(v)}`,
    });
    zaver += ` = ${tex(v)}`;
  } else {
    kroky.push({ popis: `Čitatel ${x.n} není dělitelný dvěma ani pěti, zlomek už je v základním tvaru.` });
  }
  if (v.j !== 1 && jeNepravy(v)) {
    const s = naSmisene(v);
    kroky.push({
      popis: `Výsledek je nepravý zlomek, zapíšeme ho i jako smíšené číslo. Celá část je ${s.cele} (stejná jako před desetinnou čárkou), zbytek ${s.c} zůstane v čitateli.`,
      latex: podSebou(`${v.c} : ${v.j} = ${s.cele} \\;(\\text{zb. } ${s.c})`, `${tex(v)} = ${tex(v, { smisene: true })}`),
    });
    zaver += ` = ${tex(v, { smisene: true })}`;
  }
  return { zadaniTex, kroky, vysledek: v, zaverTex: zaver };
}

// ---------------------------------------------------------------------------
// Porovnání zlomku a desetinného čísla

/** Číslo zapsané zlomkem (i smíšeným nebo celým číslem), nebo desetinným číslem. */
export type Cislo = { typ: 'zlomek'; o: Operand } | { typ: 'des'; x: Des };

export function hodnotaCisla(c: Cislo): Zlomek {
  return c.typ === 'zlomek' ? c.o.hodnota : zl(c.x.n, P10(c.x.d));
}

export function texCisla(c: Cislo): string {
  if (c.typ === 'des') return texD(c.x);
  if (c.o.zapis === 'cele') return String(c.o.hodnota.c / c.o.hodnota.j);
  return tex(c.o.hodnota, { smisene: c.o.zapis === 'smisene' });
}

export type ZnakP = '<' | '=' | '>';

/**
 * Porovná dvě čísla: zlomky převede na desetinná čísla a porovná je po řádech.
 * (Dá se i obráceně: desetinné číslo převést na zlomek. Tady volíme desetinná čísla.)
 */
export function porovnejCislaPostup(a: Cislo, b: Cislo): ReseniPrevodu & { znak: ZnakP } {
  const A = hodnotaCisla(a);
  const B = hodnotaCisla(b);
  const rozdil = A.c * B.j - B.c * A.j;
  const znak: ZnakP = rozdil < 0 ? '<' : rozdil > 0 ? '>' : '=';
  const zadaniTex = `${texCisla(a)} \\;?\\; ${texCisla(b)}`;
  const kroky: Krok[] = [];
  const rA = rozvoj(A);
  const rB = rozvoj(B);
  for (const c of [a, b]) {
    if (c.typ !== 'zlomek' || c.o.zapis === 'cele') continue;
    const r = c === a ? rA : rB;
    const zz = zkrat(c.o.hodnota);
    const smis = c.o.zapis === 'smisene' && jeNepravy(c.o.hodnota);
    const k = mocninaDeseti(zz.j);
    let latex: string;
    if (smis) {
      latex = `${texCisla(c)} = ${naSmisene(c.o.hodnota).cele} + ${tex(zl(naSmisene(c.o.hodnota).c, c.o.hodnota.j))} = ${texRozvoj(r)}`;
    } else if (!r.perioda && k !== null && P10(k) !== zz.j) {
      const m = P10(k) / zz.j;
      latex = `${texCisla(c)} = ${zz.c !== c.o.hodnota.c ? `${tex(zz)} = ` : ''}\\frac{${zz.c} \\cdot ${m}}{${zz.j} \\cdot ${m}} = ${texDesZlomek({ n: zz.c * m, d: k })} = ${texRozvoj(r)}`;
    } else {
      latex = `${texCisla(c)} = ${zz.c} : ${zz.j} = ${texRozvoj(r)}`;
    }
    kroky.push({
      popis: `Zlomek ${'$'}${texCisla(c)}${'$'} zapíšeme desetinným číslem${r.perioda ? ' (vyjde periodické číslo, dělením)' : smis ? ' (celá část zůstane)' : ''}.`,
      latex,
    });
  }
  // počet míst pro porovnání
  const delka = (c: Cislo, r: Rozvoj) => (c.typ === 'des' ? c.x.d : r.pred.length + r.perioda.length);
  let k = Math.max(delka(a, rA), delka(b, rB), 1);
  if (rA.perioda || rB.perioda) k += 1;
  // aspoň tolik míst, aby se čísla lišila (pokud se liší)
  while (znak !== '=' && cifryZaCarkou(rA, k) === cifryZaCarkou(rB, k) && rA.cele === rB.cele && k < 12) k++;
  const vypis = (r: Rozvoj) => `${r.cele}{,}${cifryZaCarkou(r, k)}${r.perioda ? '\\ldots' : ''}`;
  const sA = vypis(rA);
  const sB = vypis(rB);
  if (rA.cele !== rB.cele) {
    kroky.push({
      popis: `Porovnáme celé části: ${rA.cele} ${rA.cele < rB.cele ? '<' : '>'} ${rB.cele}. Na desetinných místech už nezáleží.`,
      latex: `${texRozvoj(rA)} ${znak} ${texRozvoj(rB)}`,
    });
  } else {
    const ca = cifryZaCarkou(rA, k);
    const cb = cifryZaCarkou(rB, k);
    let i = 0;
    while (i < k && ca[i] === cb[i]) i++;
    kroky.push({
      popis:
        znak === '='
          ? `Desetinná čísla se rovnají${rA.perioda ? ', obě mají stejnou periodu' : ''}.`
          : `Celé části jsou stejné (${rA.cele}). Zapíšeme obě čísla se stejným počtem desetinných míst${rA.perioda || rB.perioda ? ' (periodické číslo rozepíšeme)' : ', chybějící místa doplníme nulami'} a porovnáme je po řádech zleva. ` +
            `${i === 0 ? 'Liší se hned první číslice za čárkou' : `${i === 1 ? 'První číslice za čárkou je stejná' : `Prvních ${i} číslic za čárkou je stejných`}, rozhoduje ${i + 1}. číslice`}: ${ca[i]} ${ca[i] < cb[i] ? '<' : '>'} ${cb[i]}.`,
      latex: `${sA} \\;${znak}\\; ${sB}`.replace(/\\;=\\;/, '='),
    });
  }
  return { zadaniTex, kroky, znak, zaverTex: `${texCisla(a)} ${znak} ${texCisla(b)}` };
}

// ---------------------------------------------------------------------------
// Konečné, nebo periodické?

/** Dá se zlomek zapsat konečným desetinným číslem? Postup podle rozkladu jmenovatele. */
export function konecnePostup(z: Zlomek): ReseniPrevodu & { ano: boolean } {
  if (z.c <= 0) throw new Error('Počítáme s kladnými zlomky.');
  const kroky: Krok[] = [];
  const zadaniTex = tex(z);
  let zz = z;
  if (!jeZakladniTvar(z)) {
    zz = zkrat(z);
    const g = z.c / zz.c;
    kroky.push({
      popis: `Zlomek nejdřív zkrátíme na základní tvar (číslem ${g}). Rozhoduje až jmenovatel zkráceného zlomku.`,
      latex: `${zadaniTex} = \\frac{${z.c} : ${g}}{${z.j} : ${g}} = ${tex(zz)}`,
    });
  }
  const r = rozvoj(zz);
  if (zz.j === 1) {
    kroky.push({ popis: `Jmenovatel je 1, zlomek je celé číslo ${zz.c}.` });
    return { zadaniTex, kroky, ano: true, zaverTex: `\\text{Ano: } ${zadaniTex} = ${zz.c}` };
  }
  const p = rozklad(zz.j);
  const ano = p.every((x) => x === 2 || x === 5);
  const jine = [...new Set(p.filter((x) => x !== 2 && x !== 5))];
  kroky.push({
    popis: ano
      ? `Rozložíme jmenovatele ${zz.j} na prvočinitele. Jsou v něm jen dvojky a pětky, takže zlomek jde rozšířit na 10, 100, 1 000 … Vyjde konečné desetinné číslo.`
      : p.length === 1
        ? `Jmenovatel ${zz.j} je prvočíslo různé od 2 a 5. Na 10, 100, 1 000 … zlomek rozšířit nejde a při dělení se začnou opakovat zbytky. Vyjde periodické číslo.`
        : `Rozložíme jmenovatele ${zz.j} na prvočinitele. Je v něm ${jine.length === 1 ? `prvočíslo ${jine[0]}` : `prvočísla ${jine.join(' a ')}`}, ne jen dvojky a pětky. Na 10, 100, 1 000 … zlomek rozšířit nejde a při dělení se začnou opakovat zbytky. Vyjde periodické číslo.`,
    latex: p.length > 1 ? `${zz.j} = ${krat(p.map(String))}` : undefined,
  });
  return { zadaniTex, kroky, ano, zaverTex: `\\text{${ano ? 'Ano' : 'Ne'}: } ${zadaniTex} = ${texRozvoj(r)}` };
}
