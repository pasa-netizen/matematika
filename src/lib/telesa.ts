// Povrch a objem krychle a kvádru (téma 2.21): objem z jednotkových krychliček (vrstvy), objem
// a povrch kvádru a krychle, povrch bez víka (akvárium, krabice), převody na litry a hektolitry,
// neznámá hrana z objemu nebo povrchu, síť kvádru a skládání sítě krychle (je to síť?).
// Všechno přesně (zlomky v BigInt), jednotky převádí.
//
// Pojmy, vzorce a postupy ověřeny z více zdrojů, které se shodují:
//   - Wikipedie (cs): Kvádr („rovnoběžnostěn, jehož stěny tvoří šest pravoúhlých čtyřúhelníků“,
//     8 vrcholů, 12 hran, 6 stěn, protější stěny shodné, V = abc, S = 2(ab + bc + ac));
//     Krychle („stěny tvoří 6 stejných čtverců“, 8 vrcholů a 12 hran, zvláštní případ kvádru,
//     V = a³, S = 6a²);
//   - výukový materiál pro 6. ročník „Krychle a kvádr“ (matika-note6.websnadno.cz): stěny kvádru
//     jsou obdélníky, „přední a zadní jsou stejné, horní a spodní jsou stejné, boční jsou stejné“;
//     povrch je „součet obsahů všech šesti … stěn“, „síť je tvořena třemi různými obdélníky,
//     vypočítáme jejich obsahy a vynásobíme dvěma“, S = 2 · (a·b + a·c + b·c), S = 6 · a · a,
//     V = a · b · c, V = a · a · a; volné rovnoběžné promítání (zadní hrany pod úhlem 45°
//     v poloviční délce, neviditelné hrany čárkovaně); 1 litr = 1 dm³, 1 ml = 1 cm³;
//   - MADIMAT ZČU, pracovní list „Síť krychle“ (6. ročník, MAT-MAT-003-ZV9-008): síť krychle tvoří
//     šest shodných čtverců, „obsah sítě krychle je roven povrchu krychle“; krychle s hranou 3 cm:
//     stěna 9 cm², S = 6 · 9 = 54 cm²; podstava 16 cm² → a = 4 cm, S = 6 · 4 · 4 = 96 cm²;
//     síť krychle lze sestavit více způsoby;
//   - Wolfram MathWorld, Cube („a total of 11 distinct nets for the cube“), Wolfram Demonstrations
//     „All 11 Folding Nets of the Cube“: krychle má 11 různých sítí (šestiminin, ze kterých jde
//     krychle složit, je 11 z 35);
//   - sbírky úloh pro 6. ročník (ucimsadoma.weblahko.sk, Povrch a objem kvádra; ČT edu, Objemy
//     a povrchy těles): bazén 3 m × 2 m × 1,5 m plněný 3 hl za minutu (9 m³ = 90 hl, 30 minut),
//     nádrž bez víka 5 m × 4 m × 2,5 m (50 m³), akvárium 50 cm × 30 cm × 40 cm (60 l), akvárium
//     120 cm × 40 cm, výška 60 cm, voda 5 cm pod okrajem (264 l); povrch bez víka = bez horní stěny;
//   - RVP ZV 2025: MAT-MAT-002-ZV5-005 „Vyjádří objem krychlového tělesa pomocí jednotkových
//     krychlí.“, MAT-MAT-002-ZV9-005 Na cestě „Vypočítá povrch mnohostěnu.“, „Vypočítá objem
//     pravoúhlého hranolu.“, Splněno „Řeší úlohy včetně úloh z reálného světa, které zahrnují
//     výpočet objemu pravoúhlého hranolu.“, MAT-MAT-003-ZV9-008 Na začátku „Přiřadí k sobě těleso
//     a jeho síť.“, „Vytvoří síť krychle a kvádru.“
// Výsledky testy porovnávají s příklady ze zdrojů (telesa.test.ts).

import type { ObrazekPohledu, ObrazekPohleduTelesa, ObrazekRezu, ObrazekSite3, ObrazekStavby, ObrazekVrp } from './promitani.ts';
import type { Plan } from './pohledy.ts';
import type { Krok } from './zlomky.ts';
import { delR, kratR, P10, plusR, porovnejR, prectiCislo, r, rozvoj, texR, zalom, type R } from './mocniny-deseti.ts';
import { jednotka, prectiUdaj, zaokrouhli, type Jednotka } from './jednotky.ts';
import { jObsahu, prevedR, sjednot, texL, textL, type Bod, type Delka } from './obsahy.ts';
import { odmocninaR, zaokrouhlenaOdmocnina } from './pythagoras.ts';
import type { ReseniZobrazeni } from './priklad.ts';
import type { ObrazekHranolu, ObrazekSiteHranolu } from './hranoly.ts';
import type { ObrazekSiteValce, ObrazekValce } from './valec.ts';
import type { ObrazekJehlanu, ObrazekKoule, ObrazekKuzele, ObrazekSiteJehlanu, ObrazekSiteKuzele } from './jehlan-kuzel-koule.ts';

export class ChybaT extends Error {}

const $ = (t: string) => `$${t}$`;
const DVA = r(2);
const SEST = r(6);

// ---------------------------------------------------------------------------
// Jednotky a údaje

const DELKOVE = ['m', 'dm', 'cm', 'mm'];

/** Jednotka objemu ke stejnojmenné jednotce délky: cm → cm³. */
export function jObjemu(j: Jednotka): Jednotka {
  if (!DELKOVE.includes(j.id)) throw new ChybaT(`Hrany těles zadávej v mm, cm, dm nebo m, ne v ${j.text}.`);
  return jednotka(`${j.id}3`);
}
/** Jednotka délky k jednotce objemu nebo obsahu: cm³ → cm, l → dm, ml → cm. */
function jDelky(j: Jednotka): Jednotka {
  if (j.id === 'l') return jednotka('dm');
  if (j.id === 'ml') return jednotka('cm');
  if (j.id === 'a' || j.id === 'ha') return jednotka('m');
  const id = j.id.replace(/[23]$/, '');
  if (!DELKOVE.includes(id)) throw new ChybaT(`S jednotkou ${j.text} tady nepočítám. Použij třeba cm³, dm³, m³ nebo litry.`);
  return jednotka(id);
}

const DRUH_TEXT = { delka: 'délka (mm, cm, dm, m)', obsah: 'obsah (mm², cm², dm², m²)', objem: 'objem (cm³, dm³, m³, l, ml)' };

/** Údaj ze zápisu: „12“, „2,5“, „3 dm“, „60 l“; číslo bez jednotky dostane jednotku jid. */
export function prectiT(vstup: string, jid: string | undefined, druh: 'delka' | 'obsah' | 'objem' = 'delka'): Delka {
  const s = vstup.trim();
  if (!s) throw new ChybaT('Vyplň všechny údaje.');
  const x = prectiCislo(s);
  let d: Delka;
  if (x) {
    let j = jid ? jednotka(jid) : null;
    if (j && j.druh === 'delka' && druh === 'obsah') j = jObsahu(j);
    if (j && j.druh === 'delka' && druh === 'objem') j = jObjemu(j);
    d = { x, j };
  } else {
    const u = prectiUdaj(s);
    if (!u) throw new ChybaT(`Údaji „${s}“ nerozumím. Piš třeba 12, 2,5 nebo 3 dm.`);
    if (u.j.anglicka) throw new ChybaT('Použij metrické jednotky: mm, cm, dm, m.');
    if (u.j.druh !== druh) throw new ChybaT(`Tady patří ${DRUH_TEXT[druh]}, ne ${u.j.text}.`);
    d = { x: u.x, j: u.j };
  }
  if (d.x.c <= 0n) throw new ChybaT('Délky, obsahy i objemy musí být kladná čísla.');
  if (d.x.j > 10000n || d.x.c / d.x.j > 10000000n) throw new ChybaT('Zkus čísla s nejvýš čtyřmi desetinnými místy a menší než deset milionů.');
  return d;
}

/** Údaj (obsah nebo objem) převede na jednotku, která odpovídá délkové jednotce j. */
export function udajNa(U: Delka, j: Jednotka | null, druh: 'obsah' | 'objem', kroky: Krok[]): R {
  if (!U.j || !j) {
    if (U.j || j) throw new ChybaT(`Napiš jednotku u ${druh === 'obsah' ? 'povrchu' : 'objemu'} i u délek, nebo u žádné.`);
    return U.x;
  }
  const cil = druh === 'obsah' ? jObsahu(j) : jObjemu(j);
  if (U.j.id === cil.id) return U.x;
  const y = prevedR(U.x, U.j, cil);
  kroky.push({ popis: `${druh === 'obsah' ? 'Povrch' : 'Objem'} převeď na ${cil.text}, aby se jednotky hodily k délkám v ${j.text}:`, latex: `${texL(U.x, U.j)} = ${texL(y, cil)}` });
  return y;
}

/** Jméno jednotky do věty „převeď na …“. */
const NAZVY: Record<string, string> = { l: 'litry', hl: 'hektolitry', dl: 'decilitry', ml: 'mililitry', a: 'ary', ha: 'hektary' };
const naJmeno = (j: Jednotka) => NAZVY[j.id] ?? j.text;

// ---------------------------------------------------------------------------
// Řešení

export interface ReseniT extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  /** výsledek v jednotce výsledku */
  vysl: R;
  /** id jednotky výsledku, nebo null */
  jednotka: string | null;
  /** výsledek je zaokrouhlený */
  priblizne?: boolean;
}

/** Konečné desetinné číslo s nejvýš třemi desetinnými místy? */
export const hezke = (x: R) => {
  const v = rozvoj(x);
  return !!v && v.des.length <= 3;
};

/** Konec výpočtu: „= 12“, nebo „\doteq 6{,}67“, když nevyjde hezky. */
export function konec(x: R): { tex: string; vysl: R; priblizne: boolean } {
  if (hezke(x)) return { tex: `= ${texR(x)}`, vysl: x, priblizne: false };
  const z = zaokrouhli(x, 2);
  return { tex: `\\doteq ${texR(z)}`, vysl: z, priblizne: true };
}

/** Dlouhé řetězy rovností zalomí, aby se vešly na telefon. */
export const zalomKroky = (kroky: Krok[]): Krok[] => kroky.map((k) => (k.latex && !k.latex.includes('\\qquad') ? { ...k, latex: zalom(k.latex, 18) } : k));

/** Hotové řešení: případný převod výsledku na jinou jednotku a závěr. */
export function hotovo(kroky: Krok[], vel: string, x: R, j: Jednotka | null, zadaniTex: string, priblizne: boolean, na?: string): ReseniT {
  let vysl = x;
  let jj = j;
  if (na && j && na !== j.id) {
    const cil = jednotka(na);
    if (cil.druh !== j.druh) throw new ChybaT(`Výsledek je ${j.druh === 'objem' ? 'objem' : j.druh === 'obsah' ? 'obsah' : 'délka'}, na ${cil.text} ho převést nejde.`);
    vysl = prevedR(x, j, cil);
    // převodní vztah mezi jednotkami: 1 l = 1 000 cm³, 1 m³ = 10 hl
    const [vetsi, mensi] = porovnejR(cil.f, j.f) > 0 ? [cil, j] : [j, cil];
    const f = prevedR(r(1), vetsi, mensi);
    const ma = (id: string) => cil.id === id || j.id === id;
    const krychlova = (x: Jednotka) => x.druh === 'objem' && /3$/.test(x.id);
    const litr =
      krychlova(cil) === krychlova(j) || j.druh !== 'objem'
        ? ''
        : ma('l')
          ? ' Litr je krychlový decimetr: $1\\ \\text{l} = 1\\ \\text{dm}^3$.'
          : ma('ml')
            ? ' Mililitr je krychlový centimetr: $1\\ \\text{ml} = 1\\ \\text{cm}^3$.'
            : ma('hl')
              ? ' Hektolitr je sto litrů a do krychle s hranou 1 m se vejde tisíc litrů: $1\\ \\text{m}^3 = 1\\,000\\ \\text{l} = 10\\ \\text{hl}$.'
              : '';
    kroky.push({
      popis: `Výsledek převeď na ${naJmeno(cil)}. Platí ${$(`1\\ ${vetsi.tex} = ${texL(f, mensi)}`)}.${litr}`,
      latex: `${texL(x, j)} ${priblizne ? '\\doteq' : '='} ${texL(vysl, cil)}`,
    });
    jj = cil;
  }
  return {
    kroky: zalomKroky(kroky),
    zadaniTex,
    zaverTex: `${vel} ${priblizne ? '\\doteq' : '='} ${texL(vysl, jj)}`,
    vysl,
    jednotka: jj?.id ?? null,
    priblizne,
  };
}

export const dosad = (pary: [string, R, Jednotka | null][]) => {
  const t = pary.map(([p, x, j]) => $(`${p} = ${texL(x, j)}`));
  return t.length === 1 ? t[0] : `${t.slice(0, -1).join(', ')} a ${t[t.length - 1]}`;
};

export interface VolbyT {
  /** převést výsledek na tuto jednotku (id) */
  na?: string;
  /** jiný úvodní popis vzorce */
  uvod?: string;
  /** kroky před výpočtem */
  predtim?: Krok[];
}

const zadKvadru = (a: Delka, b: Delka, c: Delka) => `a = ${texL(a.x, a.j)},\\ b = ${texL(b.x, b.j)},\\ c = ${texL(c.x, c.j)}`;

// ---------------------------------------------------------------------------
// Objem

/** Objem kvádru: V = a · b · c (vrstvy krychliček). */
export function objemKvadruPostup(a: Delka, b: Delka, c: Delka, v: VolbyT = {}): ReseniT {
  const s = sjednot([a, b, c]);
  const [A, B, C] = s.x;
  const AB = kratR(A, B);
  const V = kratR(AB, C);
  const kroky: Krok[] = [...(v.predtim ?? []), ...s.kroky];
  kroky.push({
    popis: v.uvod ?? 'Představ si, že kvádr vyplníš krychličkami. Na dno $a \\times b$ se vejde $a \\cdot b$ krychliček (to je obsah dna) a takových vrstev je $c$. Objem je proto součin všech tří rozměrů:',
    latex: 'V = a \\cdot b \\cdot c',
  });
  kroky.push({ popis: `Dosaď ${dosad([['a', A, s.j], ['b', B, s.j], ['c', C, s.j]])}. Nejdřív obsah dna, pak krát výška:`, latex: `V = ${texR(A)} \\cdot ${texR(B)} \\cdot ${texR(C)} = ${texR(AB)} \\cdot ${texR(C)} = ${texR(V)}` });
  return hotovo(kroky, 'V', V, s.j && jObjemu(s.j), zadKvadru(a, b, c), false, v.na);
}

/** Objem krychle: V = a · a · a = a³. */
export function objemKrychlePostup(a: Delka, v: VolbyT = {}): ReseniT {
  const s = sjednot([a]);
  const [A] = s.x;
  const AA = kratR(A, A);
  const V = kratR(AA, A);
  const kroky: Krok[] = [...(v.predtim ?? [])];
  kroky.push({ popis: v.uvod ?? 'Krychle je kvádr, který má všechny hrany stejně dlouhé. Objem je proto hrana krát hrana krát hrana, třetí mocnina hrany:', latex: 'V = a \\cdot a \\cdot a = a^3' });
  kroky.push({ popis: `Dosaď ${dosad([['a', A, s.j]])}:`, latex: `V = ${texR(A)} \\cdot ${texR(A)} \\cdot ${texR(A)} = ${texR(AA)} \\cdot ${texR(A)} = ${texR(V)}` });
  return hotovo(kroky, 'V', V, s.j && jObjemu(s.j), `a = ${texL(a.x, a.j)}`, false, v.na);
}

/** Počet krychliček s hranou 1 v kvádru a × b × c (celá čísla): po vrstvách. */
export function krychlickyPostup(a: number, b: number, c: number, j = 'cm'): ReseniT {
  for (const x of [a, b, c]) if (!Number.isInteger(x) || x < 1 || x > 30) throw new ChybaT('Rozměry zadej jako celá čísla od 1 do 30.');
  const vrstva = a * b;
  const n = vrstva * c;
  const J = jednotka(j);
  const J3 = jObjemu(J);
  const kroky: Krok[] = [
    { popis: `Spočítej krychličky ve spodní vrstvě. Vpředu je jich v řadě ${a} a takových řad je dozadu ${b}:`, latex: `${a} \\cdot ${b} = ${vrstva}` },
    { popis: `Vrstev je nad sebou ${c}, v každé je ${vrstva} krychliček:`, latex: `${vrstva} \\cdot ${c} = ${n}` },
    { popis: `Jedna krychlička má hranu $1\\ ${J.tex}$, tedy objem $1\\ ${J3.tex}$. Kvádr má proto objem ${n} ${J3.text}. Stejně to vyjde vzorcem:`, latex: `V = a \\cdot b \\cdot c = ${a} \\cdot ${b} \\cdot ${c} = ${n}` },
  ];
  return { kroky: zalomKroky(kroky), zadaniTex: `${a} \\times ${b} \\times ${c}`, zaverTex: `${a} \\cdot ${b} \\cdot ${c} = ${n}`, vysl: r(n), jednotka: null };
}

// ---------------------------------------------------------------------------
// Povrch

/** Povrch kvádru: S = 2 · (ab + ac + bc), nebo bez víka: ab + 2ac + 2bc (dno a × b). */
export function povrchKvadruPostup(a: Delka, b: Delka, c: Delka, v: VolbyT & { bezVika?: boolean } = {}): ReseniT {
  const s = sjednot([a, b, c]);
  const [A, B, C] = s.x;
  const AB = kratR(A, B);
  const AC = kratR(A, C);
  const BC = kratR(B, C);
  const kroky: Krok[] = [...(v.predtim ?? []), ...s.kroky];
  let S: R;
  if (!v.bezVika) {
    const sum = plusR(plusR(AB, AC), BC);
    S = kratR(DVA, sum);
    kroky.push({
      popis:
        v.uvod ??
        'Povrch je součet obsahů všech šesti stěn, tedy obsah sítě kvádru. Protější stěny jsou shodné obdélníky: dno a víko mají obsah $a \\cdot b$, přední a zadní stěna $a \\cdot c$, boční stěny $b \\cdot c$. Každý obdélník je v síti dvakrát:',
      latex: 'S = 2 \\cdot (a \\cdot b + a \\cdot c + b \\cdot c)',
    });
    kroky.push({ popis: `Dosaď ${dosad([['a', A, s.j], ['b', B, s.j], ['c', C, s.j]])}. Spočítej obsahy tří různých stěn:`, latex: `${texR(A)} \\cdot ${texR(B)} = ${texR(AB)} \\qquad ${texR(A)} \\cdot ${texR(C)} = ${texR(AC)} \\qquad ${texR(B)} \\cdot ${texR(C)} = ${texR(BC)}` });
    kroky.push({ popis: 'Sečti je a součet vynásob dvěma:', latex: `S = 2 \\cdot (${texR(AB)} + ${texR(AC)} + ${texR(BC)}) = 2 \\cdot ${texR(sum)} = ${texR(S)}` });
  } else {
    const AC2 = kratR(DVA, AC);
    const BC2 = kratR(DVA, BC);
    S = plusR(plusR(AB, AC2), BC2);
    kroky.push({
      popis:
        v.uvod ??
        'Nádoba bez víka má jen pět stěn. Dno $a \\times b$ je jednou, přední a zadní stěna ($a \\cdot c$) i obě boční stěny ($b \\cdot c$) jsou dvakrát:',
      latex: 'S = a \\cdot b + 2 \\cdot a \\cdot c + 2 \\cdot b \\cdot c',
    });
    kroky.push({ popis: `Dosaď ${dosad([['a', A, s.j], ['b', B, s.j], ['c', C, s.j]])}. Obsah dna, přední a boční stěny:`, latex: `${texR(A)} \\cdot ${texR(B)} = ${texR(AB)} \\qquad ${texR(A)} \\cdot ${texR(C)} = ${texR(AC)} \\qquad ${texR(B)} \\cdot ${texR(C)} = ${texR(BC)}` });
    kroky.push({ popis: 'Dno vezmi jednou, ostatní stěny dvakrát a sečti:', latex: `S = ${texR(AB)} + 2 \\cdot ${texR(AC)} + 2 \\cdot ${texR(BC)} = ${texR(AB)} + ${texR(AC2)} + ${texR(BC2)} = ${texR(S)}` });
  }
  return hotovo(kroky, 'S', S, s.j && jObsahu(s.j), zadKvadru(a, b, c), false, v.na);
}

/** Povrch krychle: S = 6 · a · a. */
export function povrchKrychlePostup(a: Delka, v: VolbyT = {}): ReseniT {
  const s = sjednot([a]);
  const [A] = s.x;
  const AA = kratR(A, A);
  const S = kratR(SEST, AA);
  const kroky: Krok[] = [...(v.predtim ?? [])];
  kroky.push({ popis: v.uvod ?? 'Povrch krychle tvoří šest stejných čtverců (síť krychle). Obsah jednoho čtverce je $a \\cdot a$, proto:', latex: 'S = 6 \\cdot a \\cdot a = 6 \\cdot a^2' });
  kroky.push({ popis: `Dosaď ${dosad([['a', A, s.j]])}. Nejdřív obsah jedné stěny, pak krát šest:`, latex: `S = 6 \\cdot ${texR(A)} \\cdot ${texR(A)} = 6 \\cdot ${texR(AA)} = ${texR(S)}` });
  return hotovo(kroky, 'S', S, s.j && jObsahu(s.j), `a = ${texL(a.x, a.j)}`, false, v.na);
}

// ---------------------------------------------------------------------------
// Neznámá hrana

export type HledanaT =
  /** výška (třetí hrana) kvádru z objemu a dvou hran */
  | 'vyskaKvadru'
  /** hrana krychle z objemu */
  | 'hranaKrychleObjem'
  /** hrana krychle z povrchu */
  | 'hranaKrychlePovrch';

const absB = (x: bigint) => (x < 0n ? -x : x);
/** Celá část třetí odmocniny z nezáporného celého čísla. */
export function icbrt(n: bigint): bigint {
  if (n < 0n) throw new ChybaT('Záporné číslo.');
  if (n < 2n) return n;
  let x = BigInt(Math.floor(Math.cbrt(Number(n)))) + 2n;
  // Newtonova metoda shora
  for (;;) {
    const y = (2n * x + n / (x * x)) / 3n;
    if (y >= x) break;
    x = y;
  }
  while (x * x * x > n) x--;
  while ((x + 1n) ** 3n <= n) x++;
  return x;
}
/** Přesná třetí odmocnina zlomku, nebo null. */
export function tretiOdmocninaR(V: R): R | null {
  if (V.c < 0n) return null;
  const c = icbrt(absB(V.c));
  const j = icbrt(V.j);
  return c ** 3n === V.c && j ** 3n === V.j ? r(c, j) : null;
}
/** ∛V zaokrouhlená na d desetinných míst: ⌊∛(8 · V · 10^(3d))⌋ = ⌊2t⌋, výsledek je ⌊(⌊2t⌋ + 1) / 2⌋. */
export function zaokrouhlenaTretiOdmocnina(V: R, d: number): R {
  const X = (8n * V.c * P10(3 * d)) / V.j;
  return r((icbrt(X) + 1n) / 2n, P10(d));
}

/** Výška kvádru z objemu a hran dna: c = V : (a · b). */
export function vyskaKvadruPostup(V: Delka, a: Delka, b: Delka, v: VolbyT = {}): ReseniT {
  const s = sjednot([a, b]);
  const [A, B] = s.x;
  const kroky: Krok[] = [...(v.predtim ?? []), ...s.kroky];
  const VV = udajNa(V, s.j, 'objem', kroky);
  const AB = kratR(A, B);
  const k = konec(delR(VV, AB));
  kroky.push({ popis: 'Objem kvádru je $V = a \\cdot b \\cdot c$, tedy obsah dna krát výška. Nejdřív spočítej obsah dna:', latex: `a \\cdot b = ${texR(A)} \\cdot ${texR(B)} = ${texR(AB)}` });
  kroky.push({ popis: `Výšku dostaneš, když objem vydělíš obsahem dna. Dosaď ${dosad([['V', VV, s.j && jObjemu(s.j)]])}:`, latex: `c = V : (a \\cdot b) = ${texR(VV)} : ${texR(AB)} ${k.tex}` });
  kroky.push({ popis: `Zkouška: dno krát výška musí dát objem${k.priblizne ? ' (přibližně)' : ''}:`, latex: `${texR(AB)} \\cdot ${texR(k.vysl)} ${k.priblizne ? '\\doteq' : '='} ${texR(kratR(AB, k.vysl))}` });
  return hotovo(kroky, 'c', k.vysl, s.j, `V = ${texL(V.x, V.j)},\\ a = ${texL(a.x, a.j)},\\ b = ${texL(b.x, b.j)}`, k.priblizne, v.na);
}

/** Hrana krychle z objemu: číslo, které vynásobené třikrát samo sebou dá objem. */
export function hranaKrychleObjemPostup(V: Delka, v: VolbyT = {}): ReseniT {
  const kroky: Krok[] = [...(v.predtim ?? [])];
  const j = V.j ? jDelky(V.j) : null;
  const VV = j ? udajNa(V, j, 'objem', kroky) : V.x;
  const a = tretiOdmocninaR(VV);
  if (a) {
    kroky.push({ popis: 'Objem krychle je $V = a \\cdot a \\cdot a$. Hledáš číslo, které vynásobené třikrát samo sebou dá objem:', latex: `a \\cdot a \\cdot a = ${texR(VV)}` });
    kroky.push({ popis: 'Zkoušej (třetí mocniny malých čísel: 1, 8, 27, 64, 125, 216 …), nebo použij třetí odmocninu. Vyjde:', latex: `${texR(a)} \\cdot ${texR(a)} \\cdot ${texR(a)} = ${texR(VV)}` });
    return hotovo(kroky, 'a', a, j, `V = ${texL(V.x, V.j)}`, false, v.na);
  }
  const z = zaokrouhlenaTretiOdmocnina(VV, 2);
  kroky.push({ popis: 'Objem krychle je $V = a^3$. Hrana je třetí odmocnina z objemu. Ta nevyjde přesně, spočítej ji na kalkulačce a zaokrouhli na setiny:', latex: `a = \\sqrt[3]{${texR(VV)}} \\doteq ${texR(z)}` });
  return hotovo(kroky, 'a', z, j, `V = ${texL(V.x, V.j)}`, true, v.na);
}

/** Hrana krychle z povrchu: jedna stěna je šestina povrchu, hrana je odmocnina z obsahu stěny. */
export function hranaKrychlePovrchPostup(S: Delka, v: VolbyT = {}): ReseniT {
  const kroky: Krok[] = [...(v.predtim ?? [])];
  const j = S.j ? jDelky(S.j) : null;
  const SS = j ? udajNa(S, j, 'obsah', kroky) : S.x;
  const st = delR(SS, SEST);
  if (!hezke(st)) throw new ChybaT('Obsah jedné stěny nevyjde jako desetinné číslo. Zkontroluj zadání.');
  kroky.push({ popis: 'Povrch krychle tvoří šest stejných čtverců. Obsah jedné stěny je šestina povrchu:', latex: `${texR(SS)} : 6 = ${texR(st)}` });
  const a = odmocninaR(st);
  if (a) {
    kroky.push({ popis: 'Stěna je čtverec s obsahem $a \\cdot a$. Hledáš číslo, které vynásobené samo sebou dá obsah stěny:', latex: `${texR(a)} \\cdot ${texR(a)} = ${texR(st)}` });
    return hotovo(kroky, 'a', a, j, `S = ${texL(S.x, S.j)}`, false, v.na);
  }
  const z = zaokrouhlenaOdmocnina(st, 2);
  kroky.push({ popis: 'Hrana je druhá odmocnina z obsahu stěny. Ta nevyjde přesně, spočítej ji na kalkulačce a zaokrouhli na setiny:', latex: `a = \\sqrt{${texR(st)}} \\doteq ${texR(z)}` });
  return hotovo(kroky, 'a', z, j, `S = ${texL(S.x, S.j)}`, true, v.na);
}

// ---------------------------------------------------------------------------
// Síť krychle: složí se, nebo ne?

/** Stěny krychle při skládání sítě (vzhledem ke čtverci, který je dnem). */
export type Stena = 'dno' | 'víko' | 'přední' | 'zadní' | 'levá' | 'pravá';
interface Kostka {
  D: Stena;
  U: Stena;
  N: Stena;
  S: Stena;
  E: Stena;
  W: Stena;
}

/** Překlopení kostky přes hranu do sousedního čtverce (y roste nahoru = dozadu). */
function preklop(k: Kostka, dx: number, dy: number): Kostka {
  if (dx === 1) return { ...k, D: k.E, E: k.U, U: k.W, W: k.D };
  if (dx === -1) return { ...k, D: k.W, W: k.U, U: k.E, E: k.D };
  if (dy === 1) return { ...k, D: k.N, N: k.U, U: k.S, S: k.D };
  return { ...k, D: k.S, S: k.U, U: k.N, N: k.D };
}

export interface Slozeni {
  /** stěna krychle u každého čtverce sítě (ve stejném pořadí jako čtverce) */
  steny: Stena[];
  /** pořadí, ve kterém se čtverce přikládaly (indexy), a od kterého čtverce */
  poradi: { i: number; od: number }[];
  /** je to síť krychle (šest čtverců, každá stěna jednou)? */
  jeSit: boolean;
  /** dvojice čtverců, které by po složení byly stejnou stěnou */
  kolize: [number, number][];
}

/**
 * Složí síť ze čtverců [x, y]: první čtverec je dno, sousední čtverce se postupně přiklápějí
 * (prohledávání do šířky) jako kostka překlápěná přes hranu. Síť krychle to je, když je čtverců
 * šest, jsou spojené a každý je jinou stěnou.
 */
export function slozSit(bunky: Bod[]): Slozeni {
  const kl = (b: Bod) => `${b[0]},${b[1]}`;
  const idx = new Map(bunky.map((b, i) => [kl(b), i]));
  const stav: (Kostka | null)[] = bunky.map(() => null);
  stav[0] = { D: 'dno', U: 'víko', N: 'zadní', S: 'přední', E: 'pravá', W: 'levá' };
  const poradi: Slozeni['poradi'] = [{ i: 0, od: -1 }];
  const fronta = [0];
  while (fronta.length) {
    const i = fronta.shift()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const j = idx.get(kl([bunky[i][0] + dx, bunky[i][1] + dy]));
      if (j === undefined || stav[j]) continue;
      stav[j] = preklop(stav[i]!, dx, dy);
      poradi.push({ i: j, od: i });
      fronta.push(j);
    }
  }
  const steny = stav.map((k) => k?.D ?? ('dno' as Stena));
  const kolize: [number, number][] = [];
  for (let i = 0; i < bunky.length; i++) for (let j = i + 1; j < bunky.length; j++) if (stav[i] && stav[j] && steny[i] === steny[j]) kolize.push([i, j]);
  const spojene = stav.every((k) => k);
  return { steny, poradi, jeSit: bunky.length === 6 && spojene && kolize.length === 0, kolize };
}

/** Normalizovaný tvar polyomina (posun do nuly, seřazení) pro porovnání. */
export function normalizuj(b: Bod[]): string {
  const x0 = Math.min(...b.map((p) => p[0]));
  const y0 = Math.min(...b.map((p) => p[1]));
  return b
    .map(([x, y]) => [x - x0, y - y0])
    .sort((p, q) => p[1] - q[1] || p[0] - q[0])
    .map((p) => p.join(','))
    .join(' ');
}
/** Všech 8 otočení a zrcadlení polyomina. */
export function otoceni(b: Bod[]): Bod[][] {
  const out: Bod[][] = [];
  let t = b;
  for (let k = 0; k < 4; k++) {
    t = t.map(([x, y]) => [-y, x] as Bod);
    out.push(t, t.map(([x, y]) => [-x, y] as Bod));
  }
  return out;
}
/** Kanonický tvar bez ohledu na otočení a zrcadlení. */
export const kanon = (b: Bod[]) => otoceni(b).map(normalizuj).sort()[0];

/** Všechna volná polyomina z n čtverců (bez otočení a zrcadlení). */
export function polyomina(n: number): Bod[][] {
  let vrstva = new Map<string, Bod[]>([[kanon([[0, 0]]), [[0, 0]]]]);
  for (let k = 1; k < n; k++) {
    const dalsi = new Map<string, Bod[]>();
    for (const p of vrstva.values()) {
      const obs = new Set(p.map((b) => b.join(',')));
      for (const [x, y] of p) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nb: Bod = [x + dx, y + dy];
          if (obs.has(nb.join(','))) continue;
          const q = [...p, nb];
          const kk = kanon(q);
          if (!dalsi.has(kk)) dalsi.set(kk, kk.split(' ').map((s) => s.split(',').map(Number) as Bod));
        }
      }
    }
    vrstva = dalsi;
  }
  return [...vrstva.values()];
}

/** Poloha čtverce b vůči sousedovi a s číslem n: „vpravo od čtverce 1“, „nad čtvercem 2“. */
function smer(a: Bod, b: Bod, n: number): string {
  if (b[0] > a[0]) return `vpravo od čtverce ${n}`;
  if (b[0] < a[0]) return `vlevo od čtverce ${n}`;
  if (b[1] > a[1]) return `nad čtvercem ${n}`;
  return `pod čtvercem ${n}`;
}
const STENA_1: Record<Stena, string> = { dno: 'dno', víko: 'víko', přední: 'přední stěna', zadní: 'zadní stěna', levá: 'levá stěna', pravá: 'pravá stěna' };
const STENA_7: Record<Stena, string> = { dno: 'dnem', víko: 'víkem', přední: 'přední stěnou', zadní: 'zadní stěnou', levá: 'levou stěnou', pravá: 'pravou stěnou' };
const STENY: Stena[] = ['dno', 'víko', 'přední', 'zadní', 'levá', 'pravá'];

/** Postup: složí síť krychle ze čtverců očíslovaných 1–6 a rozhodne, jestli je to síť. */
export function sitKrychlePostup(bunky: Bod[]): ReseniT {
  if (bunky.length !== 6) throw new ChybaT('Síť krychle má šest čtverců.');
  const s = slozSit(bunky);
  const kroky: Krok[] = [
    {
      popis: 'Představ si, že síť skládáš. Čtverec 1 polož jako dno. Sousední čtverce přiklápěj nahoru podél společné hrany: čtverec vpravo od dna bude pravá stěna, vlevo levá, nad ním zadní, pod ním přední. Čtverec, který se přiklopí na stěnu, se ohne ještě jednou.',
    },
  ];
  const popisy = s.poradi.slice(1).map(({ i, od }) => `čtverec ${i + 1} (${smer(bunky[od], bunky[i], od + 1)}) bude ${STENA_1[s.steny[i]]}`);
  kroky.push({ popis: `Postupně: ${popisy.join(', ')}.`, teleso: { sitKrychle: { bunky, popisky: s.steny.map((x, i) => `${i + 1}: ${x}`), zvyraznit: s.kolize.flat() } } });
  let zaverTex: string;
  if (s.jeSit) {
    kroky.push({ popis: 'Každá ze šesti stěn (dno, víko, přední, zadní, levá, pravá) vyšla právě jednou. Čtverce se nepřekryjí a krychle se uzavře.' });
    zaverTex = '\\text{Ano, je to síť.}';
  } else {
    const [p, q] = s.kolize[0];
    const chybi = STENY.filter((x) => !s.steny.includes(x)).map((x) => STENA_1[x]);
    kroky.push({
      popis: `Čtverce ${p + 1} a ${q + 1} by obě byly ${STENA_7[s.steny[p]]}: při skládání se překryjí${chybi.length ? ` a ${chybi.length === 1 ? `${chybi[0]} chybí` : `chybí ${chybi.join(' a ')}`}` : ''}. Krychle se z této sítě složit nedá.`,
    });
    zaverTex = '\\text{Ne, není to síť.}';
  }
  return { kroky, zadaniTex: '', zaverTex, vysl: r(s.jeSit ? 1 : 0), jednotka: null };
}

// ---------------------------------------------------------------------------
// Obrázky

export interface ObrazekKvadru {
  /** délka (vpředu vodorovně), šířka (do hloubky), výška: rozměry v obrázku */
  a: number;
  b: number;
  c: number;
  /** popisky hran a, b, c (prázdný řetězec = bez popisku) */
  popisky?: [string, string, string];
  /** nakreslit krychličky na viditelných stěnách (rozměry jsou celá čísla) */
  krychlicky?: boolean;
  /** výška hladiny vody */
  voda?: number;
  /** popisek hladiny */
  vodaText?: string;
  /** nádoba bez víka (horní stěna průhledná, hrany plnou čarou) */
  bezVika?: boolean;
  /** vrcholy ABCDEFGH */
  vrcholy?: boolean;
}

export interface ObrazekSiteKvadru {
  a: number;
  b: number;
  c: number;
  bezVika?: boolean;
  /** popisky hran a, b, c */
  popisky?: [string, string, string];
  /** jména stěn uvnitř obdélníků */
  jmena?: boolean;
}

export interface ObrazekSiteKrychle {
  bunky: Bod[];
  /** popisky čtverců (čísla 1–6 nebo stěny) */
  popisky?: string[];
  /** zvýraznit čtverce (kolize) */
  zvyraznit?: number[];
}

export interface ObrazekT {
  kvadr?: ObrazekKvadru;
  sitKvadru?: ObrazekSiteKvadru;
  sitKrychle?: ObrazekSiteKrychle;
  /** hranol ve volném rovnoběžném promítání (téma 2.22) */
  hranol?: ObrazekHranolu;
  /** síť hranolu: plášť jako pás obdélníků a dvě podstavy (téma 2.22) */
  sitHranolu?: ObrazekSiteHranolu;
  /** válec, stojící nebo ležící, i trubka a nádoba s vodou (téma 2.25) */
  valec?: ObrazekValce;
  /** síť válce: obdélník pláště a dva kruhy (téma 2.25) */
  sitValce?: ObrazekSiteValce;
  /** pravidelný čtyřboký jehlan (i s obdélníkovou podstavou), pravoúhlý trojúhelník se stěnovou výškou (téma 2.26) */
  jehlan?: ObrazekJehlanu;
  /** síť jehlanu: podstava a čtyři trojúhelníky (téma 2.26) */
  sitJehlanu?: ObrazekSiteJehlanu;
  /** rotační kužel, i špičkou dolů (kornout) (téma 2.26) */
  kuzel?: ObrazekKuzele;
  /** síť kužele: kruhová výseč a kruh (téma 2.26) */
  sitKuzele?: ObrazekSiteKuzele;
  /** koule nebo polokoule (téma 2.26) */
  koule?: ObrazekKoule;
  /** stavba z krychlí ve volném rovnoběžném promítání (téma 2.36) */
  stavba?: ObrazekStavby;
  /** plán stavby s výškami sloupců (téma 2.36) */
  plan?: Plan;
  /** nárys, půdorys a bokorys stavby (téma 2.36) */
  pohledy?: ObrazekPohledu;
  /** nárys, půdorys a bokorys základního tělesa (téma 2.36) */
  pohledyTelesa?: ObrazekPohleduTelesa;
  /** těleso v prostoru, případně s řezem a jeho skutečným tvarem (téma 2.36) */
  rez?: ObrazekRezu;
  /** rýsování ve volném rovnoběžném promítání po krocích (téma 2.36) */
  vrp?: ObrazekVrp;
  /** síť libovolného tělesa, i chybná (téma 2.36) */
  sit3?: ObrazekSite3;
  /** obrázky A, B, C, D k výběru (téma 2.36) */
  nabidka?: ObrazekT[];
}

const fmt = (x: R, j: Jednotka | null) => textL(x, j);

// ---------------------------------------------------------------------------
// Zadání pro texty a kalkulačku

export type ZadaniT =
  | { typ: 'kvadr'; a: string; b: string; c: string; co?: 'objem' | 'povrch' | 'bezVika'; jednotka?: string; na?: string }
  | { typ: 'krychle'; a: string; co?: 'objem' | 'povrch'; jednotka?: string; na?: string }
  | { typ: 'krychlicky'; a: number; b: number; c: number }
  | { typ: 'hledej'; hledam: HledanaT; V?: string; S?: string; a?: string; b?: string; jednotka?: string; na?: string }
  | { typ: 'sitKrychle'; bunky: Bod[] };

const num = (d: Delka | R) => {
  const x = 'x' in d ? d.x : d;
  return Number(x.c) / Number(x.j);
};

/** Délky v různých jednotkách do obrázku ve stejném měřítku. */
function cisla(d: Delka[]): number[] {
  const s = sjednot(d);
  return s.x.map(num);
}

/** Řešení zadání s titulkem a obrázkem (pro řešené příklady a kalkulačku). */
export function resT(z: ZadaniT): { r: ReseniT; titulek: string[]; obrazek?: ObrazekT } {
  const D = (s: string | undefined, co: string) => {
    if (s === undefined || !s.trim()) throw new ChybaT(`Vyplň ${co}.`);
    return prectiT(s, 'jednotka' in z ? z.jednotka : undefined);
  };
  switch (z.typ) {
    case 'kvadr': {
      const a = D(z.a, 'délku a');
      const b = D(z.b, 'šířku b');
      const c = D(z.c, 'výšku c');
      const co = z.co ?? 'objem';
      const res = co === 'objem' ? objemKvadruPostup(a, b, c, { na: z.na }) : povrchKvadruPostup(a, b, c, { na: z.na, bezVika: co === 'bezVika' });
      const [na, nb, nc] = cisla([a, b, c]);
      return {
        r: res,
        titulek: [co === 'objem' ? 'objem kvádru, když ' : co === 'povrch' ? 'povrch kvádru, když ' : 'povrch kvádru bez víka, když ', res.zadaniTex],
        obrazek: { kvadr: { a: na, b: nb, c: nc, popisky: [`a = ${fmt(a.x, a.j)}`, `b = ${fmt(b.x, b.j)}`, `c = ${fmt(c.x, c.j)}`], bezVika: co === 'bezVika' } },
      };
    }
    case 'krychle': {
      const a = D(z.a, 'hranu a');
      const co = z.co ?? 'objem';
      const res = co === 'objem' ? objemKrychlePostup(a, { na: z.na }) : povrchKrychlePostup(a, { na: z.na });
      const n = num(a);
      return { r: res, titulek: [`${co === 'objem' ? 'objem' : 'povrch'} krychle, když `, res.zadaniTex], obrazek: { kvadr: { a: n, b: n, c: n, popisky: [`a = ${fmt(a.x, a.j)}`, '', ''] } } };
    }
    case 'krychlicky': {
      const res = krychlickyPostup(z.a, z.b, z.c);
      return { r: res, titulek: [`počet krychliček v kvádru ${z.a} × ${z.b} × ${z.c}`], obrazek: { kvadr: { a: z.a, b: z.b, c: z.c, krychlicky: true } } };
    }
    case 'sitKrychle': {
      const res = sitKrychlePostup(z.bunky);
      return { r: res, titulek: ['dá se z této sítě složit krychle?'], obrazek: { sitKrychle: { bunky: z.bunky, popisky: z.bunky.map((_, i) => String(i + 1)) } } };
    }
    case 'hledej': {
      if (z.hledam === 'vyskaKvadru') {
        if (!z.V?.trim()) throw new ChybaT('Vyplň objem V.');
        const V = prectiT(z.V, z.jednotka, 'objem');
        const a = D(z.a, 'délku a');
        const b = D(z.b, 'šířku b');
        const res = vyskaKvadruPostup(V, a, b, { na: z.na });
        const [na, nb] = cisla([a, b]);
        return { r: res, titulek: ['výška kvádru, když ', res.zadaniTex], obrazek: { kvadr: { a: na, b: nb, c: Math.max(0.3, Math.min(num(res.vysl), 3 * Math.max(na, nb))), popisky: [`a = ${fmt(a.x, a.j)}`, `b = ${fmt(b.x, b.j)}`, 'c = ?'] } } };
      }
      if (z.hledam === 'hranaKrychleObjem') {
        if (!z.V?.trim()) throw new ChybaT('Vyplň objem V.');
        const V = prectiT(z.V, z.jednotka, 'objem');
        const res = hranaKrychleObjemPostup(V, { na: z.na });
        return { r: res, titulek: ['hrana krychle s objemem ', texL(V.x, V.j)], obrazek: { kvadr: { a: 1, b: 1, c: 1, popisky: ['a = ?', '', ''] } } };
      }
      if (!z.S?.trim()) throw new ChybaT('Vyplň povrch S.');
      const S = prectiT(z.S, z.jednotka, 'obsah');
      const res = hranaKrychlePovrchPostup(S, { na: z.na });
      return { r: res, titulek: ['hrana krychle s povrchem ', texL(S.x, S.j)], obrazek: { kvadr: { a: 1, b: 1, c: 1, popisky: ['a = ?', '', ''] } } };
    }
  }
}

