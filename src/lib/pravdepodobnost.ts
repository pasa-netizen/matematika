// Pravděpodobnost (téma 2.44): stupnice od 0 do 1, klasická pravděpodobnost (příznivé : všechny),
// opačný jev, relativní četnost a očekávaný počet, tabulka výsledků dvou pokusů (dvě kostky), stromový
// diagram (tahy s vracením i bez vracení, mince, dvoustupňový pokus s desetinnými čísly) a kontingenční
// tabulka. Všechny pravděpodobnosti počítá přesně ve zlomcích.
//
// Pojmy a postupy ověřeny z více zdrojů, které se shodují:
//   - RVP ZV 2025, MAT-MAT-004-ZV9-013 „Určí pravděpodobnost jevu různými způsoby pro rozhodování v dané
//     situaci.“; Na začátku: „Určí, zda výskyt určitého náhodného jevu je jistý, pravděpodobný nebo
//     nemožný.“; Na cestě: porovnání slovy, výpočet pravděpodobnosti elementárního jevu zlomkem nebo
//     desetinným číslem a zařazení na stupnici od 0 (nemožné) do 1 (jisté); Splněno: jevy v konečném
//     prostoru, stromové diagramy a kontingenční tabulky. Ilustrativní úlohy: „Jaká je pravděpodobnost,
//     že na hrací kostce padne 6?“, součet 7 a aspoň jedna šestka při hodu dvěma kostkami;
//   - NPI ČR, Předmětový modelový ŠVP Matematika pro 2. stupeň (2025), 9. ročník: „Vypočítá
//     pravděpodobnost jevů v konečném prostoru; používá širokou škálu zobrazení, jako jsou stromové
//     diagramy a kontingenční tabulky, ke zkoumání pravděpodobnosti náhodných jevů.“;
//   - Wikipedie (cs): Pravděpodobnost (klasická definice P(A) = m/n pro konečně mnoho stejně možných
//     výsledků, „reálným číslem od 0 do 1“, nemožný jev 0, jistý jev 1, opačný jev 1 − P(A), statistická
//     definice: relativní četnost se s rostoucím počtem pokusů blíží pravděpodobnosti), Náhodný jev
//     (náhodný pokus, jev jistý a nemožný na kostce: „padne 0“ je nemožný, „sudé nebo liché“ jistý,
//     opačný jev), Kontingenční tabulka (řádky a sloupce jsou hodnoty dvou znaků, v buňce počet případů,
//     kdy platí obojí, součty řádků a sloupců; leváci a praváci: muži 43 a 9, ženy 44 a 4, celkem 100);
//   - Math is Fun: Probability (pravděpodobnost = počet příznivých způsobů : počet všech výsledků,
//     4 modré a 1 červená kulička → modrá 4/5 = 0,8, stupnice 0 nemožné, 0,5 stejná šance, 1 jisté,
//     ze 100 hodů mincí čekáme asi 50 lícem), Probability Tree Diagrams („násobíme pravděpodobnosti
//     podél větví“, „sčítáme“ koncové cesty, dva hody mincí: dvakrát líc 0,25, aspoň jednou 0,75;
//     trenéři 0,6 · 0,5 + 0,4 · 0,3 = 0,42), Conditional Probability (2 modré a 3 červené kuličky bez
//     vracení: dvě modré 2/5 · 1/4 = 1/10; s vracením se pravděpodobnosti nemění), Complement (dvě
//     kostky, různá čísla: 1 − 6/36 = 5/6), Relative Frequency (9 výher z 12 zápasů = 75 %).
// Výsledky testy porovnávají s příklady ze zdrojů (pravdepodobnost.test.ts).

import { nsd, rovnaSe, tex, zkrat, zl, type Hodnoceni, type Krok, type Zlomek, precti } from './zlomky.ts';
import { texD, textD, type Des } from './desetinna.ts';
import type { ReseniZobrazeni } from './priklad.ts';
import type { DiagramZadani, UzelStromuPst } from './grafy.ts';

export class ChybaP extends Error {}

export interface ReseniP extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
}

const $ = (t: string) => `$${t}$`;
/** Text do LaTeXu bez znaků, které LaTeX nepřečte. */
export const tx = (s: string) => `\\text{${s.replace(/[{}\\$%&#_^~]/g, '')}}`;

// ---------------------------------------------------------------------------
// Zlomky a jejich zápis

export const q = (c: number, j = 1): Zlomek => zkrat(zl(c, j));
export const kratQ = (a: Zlomek, b: Zlomek) => q(a.c * b.c, a.j * b.j);
export const plusQ = (a: Zlomek, b: Zlomek) => q(a.c * b.j + b.c * a.j, a.j * b.j);
export const minusQ = (a: Zlomek, b: Zlomek) => q(a.c * b.j - b.c * a.j, a.j * b.j);
export const naCislo = (z: Zlomek) => z.c / z.j;
export const porovnejQ = (a: Zlomek, b: Zlomek) => Math.sign(a.c * b.j - b.c * a.j);
export const dvojice = (z: Zlomek): [number, number] => [z.c, z.j];
export const zDvojice = ([c, j]: [number, number]): Zlomek => q(c, j);

/** Zlomek m/n v LaTeXu tak, jak je (nekrácený). */
export const texZ = (m: number, n: number) => `\\frac{${m}}{${n}}`;

/** Zlomek jako desetinné číslo, když je konečné a má nejvýš max míst; jinak null. */
export function naDes(z: Zlomek, max = 4): Des | null {
  const r = zkrat(z);
  for (let d = 0; d <= max; d++) {
    const n = (r.c * 10 ** d) / r.j;
    if (Number.isInteger(n)) return { n, d };
  }
  return null;
}
/** Zlomek zaokrouhlený na d desetinných míst (pro „≐“). */
export function zaokrDes(z: Zlomek, d: number): Des {
  return { n: Math.round((z.c * 10 ** d) / z.j + 1e-9), d };
}

/** Pravděpodobnost zlomkem: „\frac{m}{n} = \frac{a}{b}“ (krácení jen když jde), „\frac{0}{n} = 0“. */
export function texPodil(m: number, n: number): string {
  const r = q(m, n);
  if (r.c === m && r.j === n) return texZ(m, n);
  return `${texZ(m, n)} = ${tex(r)}`;
}

/** Desetinný zápis a procenta: „0{,}25 = 25\,\%“, u nekonečného čísla zaokrouhleně dvěma vztahy. */
export function texDesProc(z: Zlomek): string {
  const r = zkrat(z);
  const d = naDes(r);
  const p = naDes(q(r.c * 100, r.j), 2);
  if (d && p) return `${tex(r)} = ${texD(d)} = ${texD(p)}\\,\\%`;
  return `${tex(r)} \\doteq ${texD(zaokrDes(r, 2))} \\qquad ${tex(r)} \\doteq ${texD(zaokrDes(q(r.c * 100, r.j), 1))}\\,\\%`;
}

/** Pravděpodobnost v procentech: „\frac{1}{4} = 25\,\%“, nebo zaokrouhleně na desetiny „\frac{1}{6} \doteq 16{,}7\,\%“. */
export function texProc(z: Zlomek): string {
  const r = zkrat(z);
  const p = naDes(q(r.c * 100, r.j), 2);
  return p ? `${tex(r)} = ${texD(p)}\\,\\%` : `${tex(r)} \\doteq ${texD(zaokrDes(q(r.c * 100, r.j), 1))}\\,\\%`;
}

/** Pravděpodobnost jako text: „1/6“, „0,25“. */
export function textP(z: Zlomek, desetinne = false): string {
  const r = zkrat(z);
  const d = naDes(r);
  if (desetinne && d) return textD(d);
  return r.j === 1 ? String(r.c) : `${r.c}/${r.j}`;
}
/** Pravděpodobnost v LaTeXu, buď zlomkem, nebo desetinným číslem. */
export function texP(z: Zlomek, desetinne = false): string {
  const d = desetinne ? naDes(z) : null;
  return d ? texD(d) : tex(z);
}

// ---------------------------------------------------------------------------
// Stupnice

export const SLOVA = ['nemožný', 'málo pravděpodobný', 'půl na půl', 'pravděpodobný', 'jistý'] as const;
export type Slovo = (typeof SLOVA)[number];

/** Slovo na stupnici: 0 nemožný, pod 1/2 málo pravděpodobný, 1/2, nad 1/2 pravděpodobný, 1 jistý. */
export function slovo(z: Zlomek): Slovo {
  const r = zkrat(z);
  if (r.c < 0 || r.c > r.j) throw new ChybaP('Pravděpodobnost je vždy číslo od 0 do 1.');
  if (r.c === 0) return 'nemožný';
  if (r.c === r.j) return 'jistý';
  const s = porovnejQ(r, q(1, 2));
  return s < 0 ? 'málo pravděpodobný' : s > 0 ? 'pravděpodobný' : 'půl na půl';
}
/** Věta o poloze na stupnici. */
export function vetaSlovo(z: Zlomek): string {
  const s = slovo(z);
  if (s === 'nemožný') return 'Jev je nemožný: nikdy nenastane. Na stupnici je úplně vlevo, na nule.';
  if (s === 'jistý') return 'Jev je jistý: nastane vždy. Na stupnici je úplně vpravo, na jedničce.';
  if (s === 'půl na půl') return `Jev má stejnou šanci nastat jako nenastat („půl na půl“). Na stupnici je přesně uprostřed, na ${$('\\frac{1}{2}')}.`;
  if (s === 'málo pravděpodobný') return `Pravděpodobnost je menší než ${$('\\frac{1}{2}')}: jev je málo pravděpodobný, spíš nenastane. Na stupnici je v levé polovině.`;
  return `Pravděpodobnost je větší než ${$('\\frac{1}{2}')}: jev je pravděpodobný, spíš nastane. Na stupnici je v pravé polovině.`;
}
export function stupnice(body: { p: Zlomek; popis: string }[]): DiagramZadani {
  return { druh: 'stupnicePst', body: body.map((b) => ({ p: dvojice(zkrat(b.p)), popis: b.popis })) };
}

// ---------------------------------------------------------------------------
// Kontrola odpovědi: zlomek, desetinné číslo i procenta

/** Přečte pravděpodobnost: „3/8“, „0,375“, „37,5 %“, „1“. */
export function prectiPst(vstup: string): { hodnota: Zlomek; zapis: 'zlomek' | 'desetinne' | 'procenta' | 'cele' } | null {
  const s = vstup.trim().replace(/\s+/g, ' ');
  const m = s.match(/^(.*?)\s*%$/);
  if (m) {
    const p = precti(m[1]);
    if (!p || p.zapis === 'smisene') return null;
    return { hodnota: q(p.hodnota.c, p.hodnota.j * 100), zapis: 'procenta' };
  }
  const p = precti(s);
  if (!p || p.zapis === 'smisene') return null;
  return { hodnota: p.hodnota, zapis: p.zapis };
}

/** Náhled vstupu v LaTeXu (pole odpovědi). */
export function nahledPst(vstup: string): string | null {
  const p = prectiPst(vstup);
  if (!p) return null;
  if (p.zapis === 'procenta') return `${vstup.trim().replace(/\s*%$/, '').replace(',', '{,}')}\\,\\%`;
  if (p.zapis === 'desetinne') return vstup.trim().replace(',', '{,}').replace('.', '{,}');
  return tex(p.hodnota);
}

const SPATNE = 'To není správně. Zkus to znovu, nebo si nech poradit.';

export function zkontrolujPst(spravne: Zlomek, vstup: string): Hodnoceni {
  const p = prectiPst(vstup);
  if (!p) return { stav: 'neplatne', zprava: 'Napiš pravděpodobnost zlomkem (3/8), desetinným číslem (0,375) nebo v procentech (37,5 %).' };
  const h = p.hodnota;
  if (rovnaSe(h, spravne)) {
    if (p.zapis === 'zlomek' && nsd(h.c, h.j) !== 1) {
      return { stav: 'zkratit', zprava: h.c % h.j === 0 ? 'Hodnota sedí, ale vyjde celé číslo. Napiš ho bez zlomku.' : 'Hodnota sedí, ale zlomek ještě zkrať na základní tvar.' };
    }
    return { stav: 'spravne', zprava: 'Správně!' };
  }
  if (h.c < 0 || h.c > h.j) {
    return { stav: 'spatne', zprava: 'Pravděpodobnost je vždy číslo od 0 do 1 (v procentech od 0 do 100 %). Nemáš zlomek obráceně? Nahoře je počet příznivých výsledků, dole počet všech.' };
  }
  // zaokrouhlené desetinné číslo nebo procenta místo přesné hodnoty
  if (p.zapis === 'desetinne' || p.zapis === 'procenta') {
    const rozdil = Math.abs(naCislo(h) - naCislo(spravne));
    if (rozdil < (p.zapis === 'procenta' ? 0.0051 : 0.0051) && !naDes(spravne)) {
      return { stav: 'zkratit', zprava: 'Hodnota je jen zaokrouhlená. Tady nevyjde konečné desetinné číslo: napiš pravděpodobnost přesně, zlomkem.' };
    }
  }
  return { stav: 'spatne', zprava: SPATNE };
}

// ---------------------------------------------------------------------------
// Jeden pokus: příznivé : všechny

export interface ZakladZadani {
  /** počet příznivých výsledků */
  m: number;
  /** počet všech stejně možných výsledků */
  n: number;
  /** jev slovy, např. „padne šestka“ */
  jev: string;
  /** všechny výsledky slovy, např. „čísla 1, 2, 3, 4, 5, 6“, nebo „3 + 5 = 8 kuliček“ */
  vsechny: string;
  /** příznivé výsledky slovy, např. „jen číslo 6“ */
  priznive: string;
  /** ukázat i desetinné číslo a procenta */
  des?: boolean;
  /** zařadit na stupnici */
  stupnice?: boolean;
}

export function zakladPostup(z: ZakladZadani): ReseniP & { p: Zlomek } {
  const { m, n } = z;
  if (!Number.isInteger(m) || !Number.isInteger(n) || n < 1 || m < 0) throw new ChybaP('Počty výsledků musí být celá čísla, všech výsledků aspoň 1.');
  if (m > n) throw new ChybaP('Příznivých výsledků nemůže být víc než všech.');
  const p = q(m, n);
  const kroky: Krok[] = [
    { popis: z.vsechny ? `Všechny možné výsledky pokusu: ${z.vsechny}. Je jich ${$(String(n))} a každý má stejnou šanci.` : `Všech možných výsledků je ${$(String(n))} a každý má stejnou šanci.` },
    {
      popis:
        m === 0
          ? `Příznivé výsledky (jev „${z.jev}“ nastane): žádný. Je jich ${$('0')}.`
          : z.priznive
            ? `Příznivé výsledky (jev „${z.jev}“ nastane): ${z.priznive}. ${m === 1 ? 'Je jen jeden' : `Je jich ${$(String(m))}`}.`
            : `Příznivých výsledků (jev „${z.jev}“ nastane) je ${$(String(m))}.`,
    },
    { popis: 'Pravděpodobnost je počet příznivých výsledků dělený počtem všech možných výsledků:', latex: `P = ${texPodil(m, n)}` },
  ];
  if (z.des && m > 0 && m < n) kroky.push({ popis: 'Stejnou pravděpodobnost zapíšeš desetinným číslem i v procentech:', latex: texDesProc(p) });
  if (z.stupnice) kroky.push({ popis: vetaSlovo(p), diagram: stupnice([{ p, popis: z.jev }]) });
  return { kroky, zadaniTex: `P(${tx(z.jev)})`, zaverTex: `P = ${texPodil(m, n)}`, p };
}

/** Opačný jev: P(ne A) = 1 − P(A). */
export function opacnyPostup(p: Zlomek, jev: string, opak: string, volby: { desetinne?: boolean } = {}): ReseniP & { p: Zlomek } {
  const r = zkrat(p);
  if (r.c < 0 || r.c > r.j) throw new ChybaP('Pravděpodobnost musí být od 0 do 1.');
  const o = minusQ(q(1), r);
  const D = volby.desetinne && naDes(r) && naDes(o);
  const pT = texP(r, !!D);
  const kroky: Krok[] = [
    { popis: `Jev „${opak}“ je opačný k jevu „${jev}“: nastane přesně tehdy, když „${jev}“ nenastane. Jeden z nich nastane vždy, a tak jejich pravděpodobnosti dají dohromady ${$('1')}.` },
    D
      ? { popis: 'Od jedničky odečti pravděpodobnost původního jevu:', latex: `1 - ${pT} = ${texP(o, true)}` }
      : { popis: 'Od jedničky odečti pravděpodobnost původního jevu. Jedničku zapiš jako zlomek se stejným jmenovatelem:', latex: `1 - ${pT} = ${texZ(r.j, r.j)} - ${pT} = ${tex(o)}` },
    { popis: `Kontrola: ${$(`${pT} + ${texP(o, !!D)} = 1`)}.` },
  ];
  return { kroky, zadaniTex: `P(${tx(opak)})`, zaverTex: `P = 1 - ${pT} = ${texP(o, !!D)}`, p: o };
}

/** Relativní četnost k z n pokusů jako odhad pravděpodobnosti; teorie: porovnat s přesnou pravděpodobností. */
export function relativniPostup(k: number, n: number, volby: { jev?: string; teorie?: Zlomek } = {}): ReseniP & { p: Zlomek } {
  if (!Number.isInteger(k) || !Number.isInteger(n) || n < 1 || k < 0 || k > n) throw new ChybaP('Počet úspěchů musí být celé číslo od 0 do počtu pokusů.');
  const p = q(k, n);
  const kroky: Krok[] = [
    { popis: `Relativní četnost je počet pokusů, ve kterých jev${volby.jev ? ` „${volby.jev}“` : ''} nastal, dělený počtem všech pokusů:`, latex: `${texPodil(k, n)}` },
  ];
  if (k > 0 && k < n) kroky.push({ popis: 'Desetinným číslem a v procentech:', latex: texDesProc(p) });
  if (volby.teorie) {
    const t = zkrat(volby.teorie);
    const s = porovnejQ(p, t);
    kroky.push({
      popis: `Spočítaná pravděpodobnost je ${$(tex(t))}${naDes(t) ? '' : `, asi ${$(texD(zaokrDes(t, 2)))}`}. Relativní četnost ${s === 0 ? 'jí přesně odpovídá' : `vyšla ${s > 0 ? 'o trochu větší' : 'o trochu menší'}`}. To je u náhodných pokusů běžné: čím víc pokusů, tím blíž se relativní četnost obvykle dostane k pravděpodobnosti.`,
    });
  } else {
    kroky.push({ popis: 'Relativní četnost z mnoha pokusů je odhad pravděpodobnosti. Přesná pravděpodobnost to být nemusí: další pokusy by vyšly trochu jinak.' });
  }
  return { kroky, zadaniTex: tx('relativní četnost'), zaverTex: `${tx('relativní četnost')} = ${texPodil(k, n)}`, p };
}

/** Kolikrát jev přibližně nastane při N pokusech: P · N. */
export function ocekavanyPostup(p: Zlomek, N: number, jev: string): ReseniP & { pocet: number } {
  const r = zkrat(p);
  const x = (r.c * N) / r.j;
  if (!Number.isInteger(x)) throw new ChybaP('Očekávaný počet tu nevyjde celé číslo.');
  const kroky: Krok[] = [
    { popis: `Pravděpodobnost ${$(tex(r))} znamená, že jev „${jev}“ nastane přibližně v ${$(tex(r))} všech pokusů.` },
    { popis: `Z ${$(String(N))} pokusů je to:`, latex: `${tex(r)} \\cdot ${N} = ${x}` },
    { popis: 'Je to jen odhad. Ve skutečnosti může jev nastat o něco víckrát i méněkrát: náhoda se nedá předpovědět přesně.' },
  ];
  return { kroky, zadaniTex: tx('očekávaný počet'), zaverTex: `${tex(r)} \\cdot ${N} = ${x}`, pocet: x };
}

/** Porovnání dvou jevů (dvou sáčků): která pravděpodobnost je větší. */
export function porovnaniPostup(a: { nazev: string; m: number; n: number }, b: { nazev: string; m: number; n: number }, jev: string): ReseniP & { vetsi: 0 | 1 | -1 } {
  const pa = q(a.m, a.n);
  const pb = q(b.m, b.n);
  const s = porovnejQ(pa, pb);
  const L = (pa.j * pb.j) / nsd(pa.j, pb.j);
  const kroky: Krok[] = [
    { popis: `${a.nazev}: pravděpodobnost, že ${jev}, je`, latex: `P = ${texPodil(a.m, a.n)}` },
    { popis: `${b.nazev}: pravděpodobnost je`, latex: `P = ${texPodil(b.m, b.n)}` },
  ];
  if (pa.j === pb.j) kroky.push({ popis: 'Zlomky mají stejného jmenovatele, stačí porovnat čitatele:', latex: `${tex(pa)} ${s < 0 ? '<' : s > 0 ? '>' : '='} ${tex(pb)}` });
  else kroky.push({ popis: `Zlomky převeď na společného jmenovatele ${$(String(L))} a porovnej:`, latex: `${tex(pa)} = ${texZ((pa.c * L) / pa.j, L)} ${s < 0 ? '<' : s > 0 ? '>' : '='} ${texZ((pb.c * L) / pb.j, L)} = ${tex(pb)}` });
  kroky.push({ popis: s === 0 ? 'Šance je v obou případech stejná, i když počty kuliček jsou různé.' : `Větší šanci má ${s > 0 ? a.nazev.toLowerCase() : b.nazev.toLowerCase()}. Rozhoduje podíl příznivých výsledků ze všech, ne jejich počet.` });
  const zaver = s === 0 ? 'Stejná šance' : s > 0 ? a.nazev : b.nazev;
  return { kroky, zadaniTex: tx('porovnání'), zaverTex: `\\text{${zaver}}: ${tex(pa)} ${s < 0 ? '<' : s > 0 ? '>' : '='} ${tex(pb)}`, vetsi: s as 0 | 1 | -1 };
}

// ---------------------------------------------------------------------------
// Tabulka všech výsledků dvou pokusů (dvě kostky)

export type JevDvou =
  | { typ: 'soucet'; k: number }
  | { typ: 'soucetAspon'; k: number }
  | { typ: 'soucetNejvys'; k: number }
  | { typ: 'aspon'; k: number }
  | { typ: 'zadna'; k: number }
  | { typ: 'stejna' }
  | { typ: 'ruzna' }
  | { typ: 'obeSuda' }
  | { typ: 'rozdil'; k: number };

const NAZVY_CISEL = ['nula', 'jednička', 'dvojka', 'trojka', 'čtyřka', 'pětka', 'šestka'];

export function textJevuDvou(j: JevDvou): string {
  if (j.typ === 'soucet') return `součet je ${j.k}`;
  if (j.typ === 'soucetAspon') return `součet je aspoň ${j.k}`;
  if (j.typ === 'soucetNejvys') return `součet je nejvýš ${j.k}`;
  if (j.typ === 'aspon') return `padne aspoň jedna ${NAZVY_CISEL[j.k]}`;
  if (j.typ === 'zadna') return `nepadne ani jedna ${NAZVY_CISEL[j.k]}`;
  if (j.typ === 'stejna') return 'na obou kostkách padne stejné číslo';
  if (j.typ === 'ruzna') return 'na kostkách padnou různá čísla';
  if (j.typ === 'obeSuda') return 'na obou kostkách padne sudé číslo';
  return `čísla se liší o ${j.k}`;
}
export function plati(j: JevDvou, a: number, b: number): boolean {
  if (j.typ === 'soucet') return a + b === j.k;
  if (j.typ === 'soucetAspon') return a + b >= j.k;
  if (j.typ === 'soucetNejvys') return a + b <= j.k;
  if (j.typ === 'aspon') return a === j.k || b === j.k;
  if (j.typ === 'zadna') return a !== j.k && b !== j.k;
  if (j.typ === 'stejna') return a === b;
  if (j.typ === 'ruzna') return a !== b;
  if (j.typ === 'obeSuda') return a % 2 === 0 && b % 2 === 0;
  return Math.abs(a - b) === j.k;
}

/** Hod dvěma kostkami: tabulka 6 × 6, vyznačené příznivé výsledky, počet a pravděpodobnost. */
export function dveKostkyPostup(j: JevDvou): ReseniP & { p: Zlomek; m: number } {
  const S = [1, 2, 3, 4, 5, 6];
  const souctove = j.typ === 'soucet' || j.typ === 'soucetAspon' || j.typ === 'soucetNejvys';
  const zv: [number, number][] = [];
  const radky = S.map((a, i) =>
    [`$${a}$`, ...S.map((b, k) => {
      if (plati(j, a, b)) zv.push([i, k + 1]);
      return souctove ? `$${a + b}$` : `$${a};${b}$`;
    })],
  );
  const m = zv.length;
  const tab: DiagramZadani = { druh: 'tabulka', hlavicka: ['1. \\ 2.', ...S.map((b) => `$${b}$`)], radky, zvyraznitBunky: zv, mrizka: true };
  const kroky: Krok[] = [
    {
      popis: `Všechny výsledky zapiš do tabulky: řádek je číslo na 1. kostce, sloupec číslo na 2. kostce${souctove ? ', v políčku je součet' : ''}. Kostky rozlišuj: 1 a 6 je jiný výsledek než 6 a 1. Všech výsledků je ${$('6 \\cdot 6 = 36')} a všechny jsou stejně možné.`,
    },
    { popis: `Vyznač políčka, ve kterých ${textJevuDvou(j)}, a spočítej je: ${m === 1 ? 'je jen jedno' : `je jich ${$(String(m))}`}.`, diagram: tab },
    { popis: 'Pravděpodobnost je počet příznivých výsledků dělený počtem všech:', latex: `P = ${texPodil(m, 36)}` },
  ];
  if (j.typ === 'aspon') {
    kroky.push({ popis: `Kontrola přes opačný jev „${textJevuDvou({ typ: 'zadna', k: j.k })}“: na každé kostce je 5 jiných čísel, tedy ${$('5 \\cdot 5 = 25')} výsledků.`, latex: `1 - ${texZ(25, 36)} = ${texZ(11, 36)}` });
  }
  return { kroky, zadaniTex: `P(${tx(textJevuDvou(j))})`, zaverTex: `P = ${texPodil(m, 36)}`, p: q(m, 36), m };
}

// ---------------------------------------------------------------------------
// Stromový diagram

export interface VetevZadani {
  nazev: string;
  /** zkratka do zápisu cesty, např. „Č“ */
  zkratka?: string;
  p: Zlomek;
}
export interface StromZadani {
  /** názvy stupňů pokusu: „1. tah“, „2. tah“ */
  urovne: string[];
  /** větve z uzlu na dané cestě (indexy větví od kořene); větve s nulovou pravděpodobností se vynechají */
  vetve: (cesta: number[]) => VetevZadani[];
  /** patří cesta (list) k jevu? */
  jev: (cesta: number[]) => boolean;
  jevText: string;
  /** pravděpodobnosti zapisovat desetinnými čísly */
  desetinne?: boolean;
  /** úvodní věta o větvích (s vracením / bez vracení) */
  uvod?: string;
  /** spočítat i přes opačný jev (u „aspoň jeden“) */
  opacny?: string;
}

interface List {
  cesta: number[];
  nazvy: string[];
  ps: Zlomek[];
  p: Zlomek;
}

export function stromPostup(z: StromZadani): ReseniP & { p: Zlomek; diagram: DiagramZadani } {
  const D = z.urovne.length;
  const listy: List[] = [];
  const stav = (cesta: number[], nazvy: string[], ps: Zlomek[], zvyr: boolean): UzelStromuPst[] => {
    const vv = z.vetve(cesta).map((v, i) => ({ ...v, i })).filter((v) => v.p.c !== 0);
    const soucet = vv.reduce((s, v) => plusQ(s, v.p), q(0));
    if (!rovnaSe(soucet, q(1))) throw new ChybaP('Pravděpodobnosti větví z jednoho místa musí dát dohromady 1.');
    return vv.map((v) => {
      const c = [...cesta, v.i];
      const n = [...nazvy, v.zkratka ?? v.nazev];
      // na větvi zůstane nekrácený zlomek (2/4: zbyly 2 ze 4 kuliček), zkrátí se až součin
      const pp = [...ps, v.p];
      const u: UzelStromuPst = { nazev: v.nazev, p: [v.p.c, v.p.j] };
      if (c.length < D) u.deti = stav(c, n, pp, zvyr);
      else {
        const p = pp.reduce((a, b) => kratQ(a, b), q(1));
        listy.push({ cesta: c, nazvy: n, ps: pp, p });
        u.konec = n.join('');
        u.soucin = dvojice(p);
        if (zvyr) u.zvyraznit = z.jev(c);
      }
      return u;
    });
  };
  const holy = stav([], [], [], false);
  listy.length = 0;
  const uzly = stav([], [], [], true);
  const d = !!z.desetinne;
  const fmt = (x: Zlomek) => texP(x, d);
  const priznive = listy.filter((l) => z.jev(l.cesta));
  const p = priznive.reduce((s, l) => plusQ(s, l.p), q(0));
  const diagram: DiagramZadani = { druh: 'stromPst', uzly, urovne: z.urovne, desetinne: d };
  const radek = (l: List) => `${tx(`${l.nazvy.join('')}:`)}\\ ${l.ps.map(fmt).join(' \\cdot ')} = ${fmt(l.p)}`;
  const kroky: Krok[] = [
    { popis: `${z.uvod ? `${z.uvod} ` : ''}Nakresli stromový diagram. Na každou větev napiš pravděpodobnost výsledku. Větve, které vycházejí z jednoho místa, dají dohromady ${$('1')}.`, diagram: { druh: 'stromPst', uzly: holy, urovne: z.urovne, desetinne: d } },
  ];
  if (!priznive.length) {
    kroky.push({ popis: `Žádná cesta stromem nevede k jevu „${z.jevText}“. Jev je nemožný.` });
  } else {
    kroky.push({
      popis: `Najdi cesty, na kterých ${z.jevText}. ${priznive.length === 1 ? 'Je jen jedna' : `Jsou ${priznive.length <= 4 ? priznive.length : `celkem ${priznive.length}`}`}. Pravděpodobnost cesty je součin pravděpodobností na jejích větvích:`,
      latex: `\\begin{aligned} ${priznive.map(radek).join(' \\\\ ')} \\end{aligned}`,
      diagram,
    });
    if (priznive.length > 1) kroky.push({ popis: 'Jev nastane na kterékoli z těchto cest. Pravděpodobnosti cest sečti:', latex: `${priznive.map((l) => fmt(l.p)).join(' + ')} = ${fmt(p)}` });
  }
  if (z.opacny) {
    const ne = listy.filter((l) => !z.jev(l.cesta));
    const pn = ne.reduce((s, l) => plusQ(s, l.p), q(0));
    kroky.push({
      popis: `Rychleji to jde přes opačný jev „${z.opacny}“: ${ne.length === 1 ? `ten má jedinou cestu ${ne[0].nazvy.join('')}` : 'sečti jeho cesty'}, a to s pravděpodobností ${$(fmt(pn))}.`,
      latex: `1 - ${fmt(pn)} = ${fmt(p)}`,
    });
  }
  return { kroky, zadaniTex: `P(${tx(z.jevText)})`, zaverTex: `P = ${priznive.length > 1 ? `${priznive.map((l) => fmt(l.p)).join(' + ')} = ` : ''}${fmt(p)}`, p, diagram };
}

/** Barvy kuliček v sáčku. */
export interface Barva {
  /** 1. pád jednotného čísla ženského rodu: „červená“ */
  nazev: string;
  /** 2. pád množného čísla: „červených“ */
  mn: string;
  /** písmeno do stromu: „Č“ */
  pismeno: string;
  pocet: number;
}
/** „červená“ → „červené“ */
const mnozne = (b: Barva) => b.nazev.replace(/á$/, 'é');
/** Tvar podle počtu: 1 kulička, 2–4 kuličky, 5 kuliček. */
export const tvarPoctu = (n: number, t: [string, string, string]) => (n === 1 ? t[0] : n >= 2 && n <= 4 ? t[1] : t[2]);
/** „3 červené“, „1 červená“, „5 červených“ */
export const pocetBarvy = (b: Barva, n = b.pocet) => `${n} ${tvarPoctu(n, [b.nazev, mnozne(b), b.mn])}`;
export const kulicek = (n: number) => `${n} ${tvarPoctu(n, ['kulička', 'kuličky', 'kuliček'])}`;
export type JevTahu =
  | { typ: 'obe'; b: number }
  | { typ: 'stejne' }
  | { typ: 'ruzne' }
  | { typ: 'aspon'; b: number }
  | { typ: 'zadna'; b: number }
  | { typ: 'poradi'; b1: number; b2: number };

export function textJevuTahu(j: JevTahu, barvy: Barva[]): string {
  if (j.typ === 'obe') return `obě kuličky jsou ${mnozne(barvy[j.b])}`;
  if (j.typ === 'stejne') return 'obě kuličky mají stejnou barvu';
  if (j.typ === 'ruzne') return 'každá kulička má jinou barvu';
  if (j.typ === 'aspon') return `aspoň jedna kulička je ${barvy[j.b].nazev}`;
  if (j.typ === 'zadna') return `žádná kulička není ${barvy[j.b].nazev}`;
  return `první kulička je ${barvy[j.b1].nazev} a druhá ${barvy[j.b2].nazev}`;
}

/** Dva tahy ze sáčku s vracením, nebo bez vracení. */
export function tahyPostup(barvy: Barva[], vraceni: boolean, j: JevTahu, volby: { jevText?: string } = {}): ReseniP & { p: Zlomek; diagram: DiagramZadani } {
  const N = barvy.reduce((s, b) => s + b.pocet, 0);
  if (new Set(barvy.map((b) => b.pismeno)).size !== barvy.length) throw new ChybaP('Každá barva potřebuje jiné písmeno.');
  if (barvy.length < 2 || barvy.some((b) => !Number.isInteger(b.pocet) || b.pocet < 0) || N < 2) throw new ChybaP('V sáčku musí být aspoň dvě kuličky, počty jsou celá čísla.');
  const jev = (c: number[]) => {
    const [a, b] = c;
    if (j.typ === 'obe') return a === j.b && b === j.b;
    if (j.typ === 'stejne') return a === b;
    if (j.typ === 'ruzne') return a !== b;
    if (j.typ === 'aspon') return a === j.b || b === j.b;
    if (j.typ === 'zadna') return a !== j.b && b !== j.b;
    return a === j.b1 && b === j.b2;
  };
  const sloz = barvy.map((b) => pocetBarvy(b)).join(', ');
  const uvod = vraceni
    ? `V sáčku ${tvarPoctu(N, ['je', 'jsou', 'je'])} ${kulicek(N)} (${sloz}). Kuličku po prvním tahu vrátíš, a tak je při druhém tahu v sáčku zase všech ${kulicek(N)} a pravděpodobnosti se nezmění.`
    : `V sáčku ${tvarPoctu(N, ['je', 'jsou', 'je'])} ${kulicek(N)} (${sloz}). Kuličku po prvním tahu nevracíš: při druhém tahu ${tvarPoctu(N - 1, ['zbývá', 'zbývají', 'zbývá'])} v sáčku jen ${kulicek(N - 1)} a té barvy, kterou jsi vytáhl/a, je o jednu méně.`;
  const r = stromPostup({
    urovne: ['1. tah', '2. tah'],
    vetve: (c) => {
      const zbyva = c.length && !vraceni ? barvy.map((b, i) => b.pocet - (i === c[0] ? 1 : 0)) : barvy.map((b) => b.pocet);
      const n = zbyva.reduce((s, x) => s + x, 0);
      return barvy.map((b, i) => ({ nazev: b.pismeno, p: zl(zbyva[i], n) }));
    },
    jev,
    jevText: volby.jevText ?? textJevuTahu(j, barvy),
    uvod,
    opacny: j.typ === 'aspon' ? textJevuTahu({ typ: 'zadna', b: j.b }, barvy) : undefined,
  });
  return r;
}

/** Hod několika mincemi (líc / rub): přesně k líců, nebo aspoň k líců. */
export function mincePostup(n: number, jev: { typ: 'presne' | 'aspon'; k: number }, volby: { desetinne?: boolean } = {}): ReseniP & { p: Zlomek; diagram: DiagramZadani } {
  if (n < 1 || n > 3) throw new ChybaP('Strom nakreslím pro 1 až 3 mince.');
  const pocet = (c: number[]) => c.filter((x) => x === 0).length;
  const t = jev.typ === 'presne' ? `padne přesně ${jev.k}krát líc` : `padne aspoň ${jev.k}krát líc`;
  return stromPostup({
    urovne: Array.from({ length: n }, (_, i) => `${i + 1}. hod`),
    vetve: () => [
      { nazev: 'L', p: q(1, 2) },
      { nazev: 'R', p: q(1, 2) },
    ],
    jev: (c) => (jev.typ === 'presne' ? pocet(c) === jev.k : pocet(c) >= jev.k),
    jevText: t.replace('1krát', 'jednou').replace('2krát', 'dvakrát').replace('3krát', 'třikrát'),
    desetinne: volby.desetinne,
    uvod: 'Mince padne lícem (L), nebo rubem (R), oboje se stejnou pravděpodobností.',
    opacny: jev.typ === 'aspon' && jev.k === 1 ? 'nepadne ani jeden líc' : undefined,
  });
}

// ---------------------------------------------------------------------------
// Kontingenční tabulka

export interface KontTabulka {
  /** názvy řádků (hodnoty prvního znaku), např. chlapci, dívky */
  radky: string[];
  /** názvy sloupců (hodnoty druhého znaku), např. jezdí na kole, nejezdí */
  sloupce: string[];
  /** počty v buňkách [řádek][sloupec] */
  h: number[][];
}
export type KontDotaz =
  /** zároveň řádek r a sloupec s, ze všech */
  | { typ: 'bunka'; r: number; s: number }
  /** řádek r, ze všech */
  | { typ: 'radek'; r: number }
  /** sloupec s, ze všech */
  | { typ: 'sloupec'; s: number }
  /** sloupec s, vybíráme jen z řádku r */
  | { typ: 'zRadku'; r: number; s: number }
  /** řádek r, vybíráme jen ze sloupce s */
  | { typ: 'zeSloupce'; r: number; s: number }
  /** řádek r nebo sloupec s (nebo obojí), ze všech */
  | { typ: 'nebo'; r: number; s: number };

export function kontingencniTabulka(t: KontTabulka, zvyraznit: [number, number][] = [], roh = ''): DiagramZadani {
  const R = t.h.map((r) => r.reduce((a, b) => a + b, 0));
  const S = t.sloupce.map((_, j) => t.h.reduce((a, r) => a + r[j], 0));
  const N = R.reduce((a, b) => a + b, 0);
  return {
    druh: 'tabulka',
    hlavicka: [roh, ...t.sloupce, 'celkem'],
    radky: [...t.radky.map((nazev, i) => [nazev, ...t.h[i].map(String), String(R[i])]), ['celkem', ...S.map(String), String(N)]],
    zvyraznitRadek: t.radky.length,
    souhrnnySloupec: true,
    zvyraznitBunky: zvyraznit,
  };
}

export function kontingencniPostup(t: KontTabulka, d: KontDotaz, volby: { roh?: string } = {}): ReseniP & { p: Zlomek } {
  if (!t.h.length || t.h.some((r) => r.length !== t.sloupce.length) || t.h.length !== t.radky.length) throw new ChybaP('Každý řádek tabulky musí mít číslo v každém sloupci.');
  if (t.h.flat().some((x) => !Number.isInteger(x) || x < 0)) throw new ChybaP('V tabulce mohou být jen celá nezáporná čísla.');
  const R = t.h.map((r) => r.reduce((a, b) => a + b, 0));
  const S = t.sloupce.map((_, j) => t.h.reduce((a, r) => a + r[j], 0));
  const N = R.reduce((a, b) => a + b, 0);
  if (!N) throw new ChybaP('Tabulka je prázdná.');
  const nR = t.radky.length;
  const nS = t.sloupce.length;
  const kroky: Krok[] = [
    {
      popis: `Sečti každý řádek a každý sloupec. Součty patří na okraj tabulky. Vpravo dole je počet všech: ${$(String(N))}. Zkontroluj, že součet řádků i součet sloupců dá totéž číslo.`,
      latex: `${R.join(' + ')} = ${S.join(' + ')} = ${N}`,
    },
  ];
  let m: number;
  let n: number;
  let zv: [number, number][];
  let jevText: string;
  if (d.typ === 'bunka') {
    m = t.h[d.r][d.s];
    n = N;
    zv = [[d.r, d.s + 1], [nR, nS + 1]];
    jevText = `${t.radky[d.r]} a zároveň ${t.sloupce[d.s]}`;
    kroky.push({ popis: `Vybíráš ze všech ${$(String(N))}. Příznivé jsou ty, kdo patří do řádku „${t.radky[d.r]}“ a zároveň do sloupce „${t.sloupce[d.s]}“: to je jedna buňka, ${$(String(m))}.`, diagram: kontingencniTabulka(t, zv, volby.roh) });
  } else if (d.typ === 'radek') {
    m = R[d.r];
    n = N;
    zv = [[d.r, nS + 1], [nR, nS + 1]];
    jevText = t.radky[d.r];
    kroky.push({ popis: `Vybíráš ze všech ${$(String(N))}. Příznivý je celý řádek „${t.radky[d.r]}“: jeho součet je ${$(String(m))}.`, diagram: kontingencniTabulka(t, zv, volby.roh) });
  } else if (d.typ === 'sloupec') {
    m = S[d.s];
    n = N;
    zv = [[nR, d.s + 1], [nR, nS + 1]];
    jevText = t.sloupce[d.s];
    kroky.push({ popis: `Vybíráš ze všech ${$(String(N))}. Příznivý je celý sloupec „${t.sloupce[d.s]}“: jeho součet je ${$(String(m))}.`, diagram: kontingencniTabulka(t, zv, volby.roh) });
  } else if (d.typ === 'zRadku') {
    m = t.h[d.r][d.s];
    n = R[d.r];
    zv = [[d.r, d.s + 1], [d.r, nS + 1]];
    jevText = `${t.sloupce[d.s]}, když víš, že jde o: ${t.radky[d.r]}`;
    kroky.push({ popis: `Vybíráš jen z řádku „${t.radky[d.r]}“, ne ze všech. Možných výsledků je tolik, kolik je součet řádku: ${$(String(n))}. Z nich ${$(String(m))} patří do sloupce „${t.sloupce[d.s]}“.`, diagram: kontingencniTabulka(t, zv, volby.roh) });
  } else if (d.typ === 'zeSloupce') {
    m = t.h[d.r][d.s];
    n = S[d.s];
    zv = [[d.r, d.s + 1], [nR, d.s + 1]];
    jevText = `${t.radky[d.r]}, když víš, že jde o: ${t.sloupce[d.s]}`;
    kroky.push({ popis: `Vybíráš jen ze sloupce „${t.sloupce[d.s]}“, ne ze všech. Možných výsledků je tolik, kolik je součet sloupce: ${$(String(n))}. Z nich ${$(String(m))} patří do řádku „${t.radky[d.r]}“.`, diagram: kontingencniTabulka(t, zv, volby.roh) });
  } else {
    m = R[d.r] + S[d.s] - t.h[d.r][d.s];
    n = N;
    zv = [...t.h[d.r].map((_, j) => [d.r, j + 1] as [number, number]), ...t.h.map((_, i) => [i, d.s + 1] as [number, number]).filter(([i]) => i !== d.r)];
    jevText = `${t.radky[d.r]} nebo ${t.sloupce[d.s]}`;
    kroky.push({
      popis: `Vybíráš ze všech ${$(String(N))}. Příznivý je celý řádek „${t.radky[d.r]}“ i celý sloupec „${t.sloupce[d.s]}“. Buňka, kde se protínají, je v obou: sečti řádek a sloupec a tuto buňku jednou odečti, aby ses ji nepočítal/a dvakrát.`,
      latex: `${R[d.r]} + ${S[d.s]} - ${t.h[d.r][d.s]} = ${m}`,
      diagram: kontingencniTabulka(t, zv, volby.roh),
    });
  }
  kroky.push({ popis: `Pravděpodobnost je počet příznivých dělený počtem všech, ze kterých vybíráš (${$(String(n))}):`, latex: `P = ${texPodil(m, n)}` });
  if (m > 0 && m < n) kroky.push({ popis: 'V procentech:', latex: texProc(q(m, n)) });
  return { kroky, zadaniTex: `P(${tx(jevText)})`, zaverTex: `P = ${texPodil(m, n)}`, p: q(m, n) };
}

// ---------------------------------------------------------------------------
// Řešený příklad ve výkladu

export type ZadaniPst =
  | ({ typ: 'zaklad' } & ZakladZadani)
  | { typ: 'opacny'; p: [number, number]; jev: string; opak: string; desetinne?: boolean }
  | { typ: 'relativni'; k: number; n: number; jev?: string; teorie?: [number, number] }
  | { typ: 'ocekavany'; p: [number, number]; N: number; jev: string }
  | { typ: 'porovnani'; a: { nazev: string; m: number; n: number }; b: { nazev: string; m: number; n: number }; jev: string }
  | { typ: 'dveKostky'; jev: JevDvou }
  | { typ: 'tahy'; barvy: Barva[]; vraceni: boolean; jev: JevTahu }
  | { typ: 'mince'; n: number; jev: { typ: 'presne' | 'aspon'; k: number }; desetinne?: boolean }
  | { typ: 'dvoustupnovy'; urovne: [string, string]; prvni: { nazev: string; p: number }[]; druhy: { nazev: string; p: number }[][]; jev: [number, number][]; jevText: string }
  | { typ: 'kontingencni'; tabulka: KontTabulka; dotaz: KontDotaz; roh?: string };

/** Desetinné číslo zadané jako number (0,6) na přesný zlomek. */
export function zDes(x: number): Zlomek {
  let d = 0;
  while (d < 6 && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) > 1e-9) d++;
  return q(Math.round(x * 10 ** d), 10 ** d);
}

/** Dvoustupňový pokus s pravděpodobnostmi zadanými desetinnými čísly (trenéři, počasí a autobus). */
export function dvoustupnovyPostup(urovne: [string, string], prvni: { nazev: string; p: number }[], druhy: { nazev: string; p: number }[][], jev: [number, number][], jevText: string): ReseniP & { p: Zlomek; diagram: DiagramZadani } {
  return stromPostup({
    urovne,
    vetve: (c) => (c.length === 0 ? prvni : druhy[c[0]]).map((v) => ({ nazev: v.nazev, zkratka: `${c.length ? ' ' : ''}${v.nazev}`, p: zDes(v.p) })),
    jev: (c) => jev.some(([a, b]) => a === c[0] && b === c[1]),
    jevText,
    desetinne: true,
  });
}

export function resPst(z: ZadaniPst): { r: ReseniP; titulek: string[]; diagram?: DiagramZadani } {
  if (z.typ === 'zaklad') return { r: zakladPostup(z), titulek: [`pravděpodobnost, že ${z.jev}`] };
  if (z.typ === 'opacny') return { r: opacnyPostup(zDvojice(z.p), z.jev, z.opak, { desetinne: z.desetinne }), titulek: ['opačný jev'] };
  if (z.typ === 'relativni') return { r: relativniPostup(z.k, z.n, { jev: z.jev, teorie: z.teorie ? zDvojice(z.teorie) : undefined }), titulek: ['relativní četnost'] };
  if (z.typ === 'ocekavany') return { r: ocekavanyPostup(zDvojice(z.p), z.N, z.jev), titulek: ['kolikrát jev přibližně nastane'] };
  if (z.typ === 'porovnani') return { r: porovnaniPostup(z.a, z.b, z.jev), titulek: ['kde je větší šance'] };
  if (z.typ === 'dveKostky') return { r: dveKostkyPostup(z.jev), titulek: [`dvě kostky, ${textJevuDvou(z.jev)}`] };
  if (z.typ === 'tahy') return { r: tahyPostup(z.barvy, z.vraceni, z.jev), titulek: [`dva tahy ${z.vraceni ? 's vracením' : 'bez vracení'}`] };
  if (z.typ === 'mince') return { r: mincePostup(z.n, z.jev, { desetinne: z.desetinne }), titulek: [`${z.n === 2 ? 'dva hody' : z.n === 3 ? 'tři hody' : 'hod'} mincí`] };
  if (z.typ === 'dvoustupnovy') return { r: dvoustupnovyPostup(z.urovne, z.prvni, z.druhy, z.jev, z.jevText), titulek: ['stromový diagram'] };
  if (z.typ === 'kontingencni') return { r: kontingencniPostup(z.tabulka, z.dotaz, { roh: z.roh }), titulek: ['kontingenční tabulka'], diagram: kontingencniTabulka(z.tabulka, [], z.roh) };
  throw new ChybaP('Neznámý typ příkladu.');
}
