// Druhá a třetí mocnina a druhá odmocnina, odhad (téma 2.13): mocnina celého, desetinného
// a záporného čísla i zlomku, odmocnina (zpaměti, z čísel s nulami na konci, z desetinných čísel
// a zlomků), odmocnina ze záporného čísla neexistuje, odhad odmocniny mezi dvěma čísly
// a její zaokrouhlení, odhad mocniny zaokrouhlením základu, porovnání a výpočty s mocninami
// a odmocninami. Všechno s postupem, jak ho žák píše do sešitu, a přesně (zlomky v celých číslech).
//
// Pojmy, pravidla a příklady ověřeny z pěti zdrojů, které se shodují:
//   - Matematika – Výrazy a rovnice 1, kap. 1 Někdy násobíme stejné činitele (Nakladatelství Nová
//     škola, ukázka učebnice, nns.cz): „Zápis 3² pak čteme tři na druhou. Tento zápis i výsledek
//     výpočtu, tedy číslo 9, nazýváme druhou mocninou čísla 3. Podobně zápis 5³ čteme pět na třetí
//     a číslo 125 nazýváme třetí mocninou čísla 5.“; základ mocniny, mocnitel (exponent); závorka
//     u zlomku a záporného čísla; 0,3² = 0,3 · 0,3 = 0,09; 4³ = 64; „Lichá mocnina záporného čísla
//     je číslo záporné, sudá mocnina záporného čísla je číslo kladné.“; (−2)⁵ = −32;
//   - Mocniny a odmocniny (matematik.cz): „Druhá mocnina jakéhokoliv čísla je vždy číslo kladné
//     (−3)² = (−3) · (−3) = 9“ (u nuly je to nula); „Při umocňování zlomků umocníme zvlášť čitatele
//     a zvlášť jmenovatele“ (2/3)² = 4/9; „Při umocňování čísel s nulou na konci můžeme umocnit číslo
//     ‚bez nuly‘ a následně přidat dvojnásobný počet nul“ 30² = 900, 400² = 160 000; „Při umocňování
//     desetinných čísel můžeme umocnit číslo ‚bez desetinné čárky‘ a následně přidat dvojnásobný
//     počet desetinných míst“ 0,2² = 0,04, 0,04² = 0,0016; „Odmocnina je opak mocniny“ √16 = 4,
//     protože 4² = 16; „Nelze odmocnit záporné číslo“;
//   - Druhá mocnina a druhá odmocnina, kap. 1 sbírky úloh s výsledky (londynska.cz, 2017):
//     −4² = −16, (−4)² = 16; 0,3² = 0,09; 0,03² = 0,0009; 50² = 2 500; 31,4² = 985,96;
//     3,1² = 9,61; 7,2² = 51,84; 13,8² = 190,44; √1 600 = 40, √160 000 = 400; √0,49 = 0,7,
//     √0,0049 = 0,07; √1,21 = 1,1; √(9/16) = 3/4; √(9 · 4) = √9 · √4 = 6; √(−1) „nelze“;
//     „Nadále uvažujte po odmocnění čísla pouze jeho kladnou hodnotu.“; odhad mocnin a odmocnin
//     a kontrola v tabulkách nebo na kalkulačce; slovní úlohy (čtvercový pozemek 16 arů má obvod
//     160 m, šachovnice 256 cm², pan Sova 3 600 m² a strana o 5 m delší: o 625 m² víc);
//   - V. Honzlová Exnerová: Výpočet odmocnin od starověku po současnost (MFF UK, 2014): odmocniny
//     jsou často iracionální čísla, proto se počítá s přibližnými hodnotami; důkaz, že √2 je
//     iracionální; √2 = 1,414 213 562…; babylonská tabulka YBC 7289; Hérónova metoda zpřesňování
//     a_n = ½(a_{n−1} + A/a_{n−1}); „Pokud odmocňujeme číslo mezi 1 a 100, víme, že odmocnina leží
//     mezi 1 a 10“;
//   - Wikipedie: Druhá odmocnina a Odmocnina: druhá odmocnina je definována jen pro nezáporná
//     čísla jako nezáporné číslo b, pro které b · b = a, proto √4 = 2; geometricky je √S délka
//     strany čtverce o obsahu S; odmocniny přirozených čísel, která nejsou druhými mocninami, jsou
//     iracionální; číslo pod odmocnítkem je odmocněnec.
// Výsledky testy porovnávají s příklady ze zdrojů (mocniny.test.ts).

import { tex, zkrat, zl, type Krok, type Zlomek } from './zlomky.ts';
import { RADY, bezNul, texD, zaokrouhli, mist, type Des } from './desetinna.ts';
import { desHodnota, qZHodnoty, texQ, texV, prectiQ, ChybaQ, type Q, type Rezim } from './racionalni.ts';
import type { ReseniZobrazeni } from './priklad.ts';

export class ChybaM extends Error {}

const P10 = (k: number) => 10 ** k;
const $ = (t: string) => `$${t}$`;

export interface ReseniM extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  /** přesná hodnota; null, když neexistuje nebo není racionální */
  vysl: Zlomek | null;
  /** zaokrouhlená odmocnina nebo odhad mocniny */
  priblizne?: Des;
  /** odmocnina leží mezi dvěma celými čísly */
  mezi?: [number, number];
  /** výsledek zapsaný desetinným číslem (des), nebo zlomkem */
  rez: Rezim;
}

// ---------------------------------------------------------------------------
// Zápis čísel

/** Celé číslo v LaTeXu, od 10 000 s mezerami mezi trojicemi číslic. */
export const texC = (n: number) => texD({ n, d: 0 });
/** Číslo jako text („90 000“, „0,09“) pro věty mimo LaTeX. */
const tisT = (n: number) => (Math.abs(n) >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(n));

/** Racionální číslo v LaTeXu tak, jak je zapsané (celá čísla s mezerami mezi trojicemi). */
export function tq(x: Q): string {
  return x.zapis === 'cele' ? texC(x.h.c / x.h.j) : texQ(x);
}

/** Základ mocniny: záporné číslo, zlomek a smíšené číslo v závorce. */
export function zakladTex(x: Q): string {
  const t = tq(x);
  const vysoke = t.includes('\\frac');
  if (x.h.c < 0 || x.zapis === 'smisene' || (x.zapis === 'zlomek' && x.h.j !== 1)) return vysoke ? `\\left(${t}\\right)` : `(${t})`;
  return t;
}

const soucinTex = (t: string, n: number) => Array.from({ length: n }, () => t).join(' \\cdot ');
const NAZEV_MOCNINY: Record<number, string> = { 2: 'druhá', 3: 'třetí' };
const cinitelu = (n: number) => (n === 2 ? 'dvou' : n === 3 ? 'tří' : n === 4 ? 'čtyř' : `${n}`);
const nul = (k: number) => (k === 1 ? 'jednu nulu' : k <= 4 ? `${k} nuly` : `${k} nul`);
const mista = (k: number) => mist(k);

/** Nezáporné celé číslo jako druhá mocnina celého čísla, jinak null. */
export function celaOdmocnina(n: number): number | null {
  if (!Number.isInteger(n) || n < 0) return null;
  const r = Math.round(Math.sqrt(n));
  return r * r === n ? r : null;
}

/** Hodnota zlomku jako zlomek odmocnin (když jsou čitatel i jmenovatel druhé mocniny), jinak null. */
function odmocninaZ(v: Zlomek): Zlomek | null {
  if (v.c < 0) return null;
  const c = celaOdmocnina(v.c);
  const j = celaOdmocnina(v.j);
  return c === null || j === null ? null : zl(c, j);
}

const mocZ = (v: Zlomek, n: number): Zlomek => zl(v.c ** n, v.j ** n);

/** Hlídá, aby čísla zůstala přesná. */
function hlidej(v: Zlomek) {
  if (Math.abs(v.c) > 1e12 || v.j > 1e12) throw new ChybaM('Výsledek je moc velký. Zkus menší čísla.');
}

/** Zápis desetinného čísla: číslo bez čárky a počet desetinných míst (0,30 → 30 a 2). */
function bezCarky(x: Q): { N: number; d: number } {
  const d = x.d ?? 0;
  return { N: Math.round((Math.abs(x.h.c) * P10(d)) / x.h.j), d };
}

/** Výsledek mocniny nebo odmocniny v LaTeXu, u nepravého zlomku i smíšeným číslem. */
function texVysl(v: Zlomek, rez: Rezim): string {
  const t = texV(v, rez);
  const z = zkrat(v);
  if (rez === 'zlomek' && z.j !== 1 && Math.abs(z.c) > z.j) return `${t} = ${tex(z, { smisene: true })}`;
  return t;
}

// ---------------------------------------------------------------------------
// Mocnina

/** Kroky mocniny nezáporného celého čísla (bez nul na konci) jako součin. */
function soucinKrok(m: number, n: number): string {
  if (n === 1) return `${texC(m)}^1 = ${texC(m)}`;
  const parts = [`${texC(m)}^${n}`, soucinTex(texC(m), n)];
  let v = m;
  for (let i = 2; i < n; i++) {
    v *= m;
    parts.push(`${texC(v)} \\cdot ${texC(m)}`);
  }
  parts.push(texC(m ** n));
  return parts.join(' = ');
}

function mocninaNezaporna(x: Q, n: number, kroky: Krok[]): Zlomek {
  const v = mocZ(x.h, n);
  hlidej(v);
  const nazev = NAZEV_MOCNINY[n] ? `${NAZEV_MOCNINY[n]} mocnina` : `${n}. mocnina`;
  if (x.zapis === 'cele') {
    const m0 = x.h.c / x.h.j;
    let z = 0;
    let m = m0;
    while (m !== 0 && m % 10 === 0) {
      m /= 10;
      z++;
    }
    if (z > 0) {
      kroky.push({
        popis: `Číslo ${tisT(m0)} končí ${z === 1 ? 'jednou nulou' : `${z} nulami`}. Umocni nejdřív číslo bez nul na konci:`,
        latex: soucinKrok(m, n),
      });
      kroky.push({
        popis: `Každá nula se při násobení ${cinitelu(n)} stejných činitelů objeví ve výsledku ${n === 2 ? 'dvakrát' : n === 3 ? 'třikrát' : `${n}krát`}. Za výsledek proto připiš ${n} · ${z} = ${nul(n * z)}:`,
        latex: `${texC(m0)}^${n} = ${soucinTex(texC(m0), n)} = ${texC(m0 ** n)}`,
      });
    } else {
      kroky.push({
        popis: `${nazev[0].toUpperCase()}${nazev.slice(1)} je součin ${cinitelu(n)} stejných činitelů:`,
        latex: soucinKrok(m0, n),
      });
    }
    return v;
  }
  if (x.zapis === 'desetinne') {
    const { N, d } = bezCarky(x);
    kroky.push({ popis: 'Umocni číslo bez desetinné čárky:', latex: soucinKrok(N, n) });
    const vD: Des = { n: N ** n, d: n * d };
    const vyslD = desHodnota(v) ?? vD;
    const nulyPred = String(N ** n).length < n * d;
    const nulyZa = vD.d !== vyslD.d;
    kroky.push({
      popis: `Číslo ${texQ(x).replace('{,}', ',')} má ${mista(d)}. Při násobení ${cinitelu(n)} stejných činitelů se počty desetinných míst sečtou, výsledek jich bude mít ${n} · ${d} = ${n * d}.${nulyPred ? ' Chybějící místa doplň nulami před číslem.' : ''}${nulyZa ? ' Nuly na konci desetinné části můžeš vynechat.' : ''}`,
      latex: `${tq(x)}^${n} = ${soucinTex(tq(x), n)} = ${texD(vD)}${vD.d !== vyslD.d ? ` = ${texD(vyslD)}` : ''}`,
    });
    return v;
  }
  if (x.zapis === 'smisene' || x.zapis === 'zlomek') {
    let h = x.h;
    if (x.zapis === 'smisene') {
      kroky.push({ popis: 'Smíšené číslo nejdřív převeď na nepravý zlomek:', latex: `${tq(x)} = ${tex(h)}` });
    }
    const zv = zkrat(v);
    const kraceni = zv.j !== v.j ? ` = ${tex(zv)}` : '';
    kroky.push({
      popis: 'Umocni zvlášť čitatele a zvlášť jmenovatele:',
      latex: `\\left(${tex(h)}\\right)^${n} = \\frac{${h.c}^${n}}{${h.j}^${n}} = \\frac{${texC(v.c)}}{${texC(v.j)}}${kraceni}`,
    });
    return zv;
  }
  throw new ChybaM('Periodické číslo nejdřív převeď na zlomek (téma 2.12).');
}

export function mocninaPostup(x: Q, n: number, volby: { bezZavorky?: boolean } = {}): ReseniM {
  if (!Number.isInteger(n) || n < 1 || n > 9) throw new ChybaM('Mocnitel musí být přirozené číslo od 1 do 9.');
  const rez: Rezim = x.zapis === 'zlomek' || x.zapis === 'smisene' || x.zapis === 'periodicke' ? 'zlomek' : 'des';
  const kroky: Krok[] = [];
  const abs: Q = { ...x, h: zl(Math.abs(x.h.c), x.h.j) };
  const absTex = zakladTex(abs);
  let v: Zlomek;
  let zadaniTex: string;
  if (x.h.c < 0 && volby.bezZavorky) {
    zadaniTex = `-${absTex}^${n}`;
    kroky.push({
      popis: `Bez závorky se umocňuje jen číslo ${$(tq(abs))}. Minus stojí před mocninou a jen se opíše:`,
      latex: `${zadaniTex} = -(${soucinTex(absTex, n)})`,
    });
    v = mocninaNezaporna(abs, n, kroky);
    v = zl(-v.c, v.j);
  } else if (x.h.c < 0) {
    zadaniTex = `${zakladTex(x)}^${n}`;
    const sude = n % 2 === 0;
    kroky.push({
      popis: `Násobíš ${n === 2 ? 'dvě záporná čísla' : n === 3 ? 'tři záporná čísla' : `${n} záporných čísel`}. ${sude ? 'Sudý počet záporných činitelů dá kladný výsledek.' : 'Lichý počet záporných činitelů dá záporný výsledek.'} Pak už umocníš číslo bez znaménka:`,
      latex: `${zadaniTex} = ${soucinTex(zakladTex(x), n)} = ${sude ? '' : '-'}${absTex}^${n}`,
    });
    v = mocninaNezaporna(abs, n, kroky);
    if (!sude) v = zl(-v.c, v.j);
  } else {
    zadaniTex = `${zakladTex(x)}^${n}`;
    v = mocninaNezaporna(x, n, kroky);
  }
  v = zkrat(v);
  return { kroky, zadaniTex, zaverTex: `${zadaniTex} = ${texVysl(v, rez)}`, vysl: v, rez };
}

// ---------------------------------------------------------------------------
// Odmocnina

/** Největší celé L, pro které L² ≤ v · 10^(2k): dolní odhad odmocniny na k desetinných míst. */
export function dolniOdhad(v: Zlomek, k: number): number {
  const c = BigInt(v.c) * 10n ** BigInt(2 * k);
  const j = BigInt(v.j);
  let L = BigInt(Math.floor(Math.sqrt(Number(c) / Number(j))));
  while ((L + 1n) * (L + 1n) * j <= c) L++;
  while (L > 0n && L * L * j > c) L--;
  return Number(L);
}

/** Druhá mocnina desetinného čísla L/10^k jako desetinné číslo. */
const ctverec = (L: number, k: number): Des => bezNul({ n: L * L, d: 2 * k });
const desT = (L: number, k: number) => texD({ n: L, d: k });

/** Odmocnina z nezáporného celého čísla, které je druhou mocninou (r = √x). */
function odmocninaCele(x: number, r: number, kroky: Krok[]) {
  const xT = texC(x);
  if (x <= 400 || r <= 20) {
    kroky.push({
      popis: `Hledáš nezáporné číslo, jehož druhá mocnina je ${tisT(x)}. Druhé mocniny čísel do 20 se vyplatí znát zpaměti:`,
      latex: `${texC(r)}^2 = ${xT}`,
    });
    return;
  }
  let z = 0;
  let m = x;
  while (m % 10 === 0) {
    m /= 10;
    z++;
  }
  if (z >= 2) {
    const p = Math.floor(z / 2);
    const sto = P10(2 * p);
    const s = celaOdmocnina(m)!;
    kroky.push({
      popis: `Číslo končí ${z} nulami. Rozlož ho na součin čísla bez nul a čísla ${tisT(sto)}. Odmocni každého činitele zvlášť: odmocnina z ${tisT(sto)} má poloviční počet nul, je to ${tisT(P10(p))}.`,
      latex: `\\sqrt{${xT}} = \\sqrt{${texC(m)} \\cdot ${texC(sto)}} = \\sqrt{${texC(m)}} \\cdot \\sqrt{${texC(sto)}} = ${texC(s)} \\cdot ${texC(P10(p))} = ${texC(r)}`,
    });
    kroky.push({ popis: 'Zkouška:', latex: `${texC(r)}^2 = ${xT}` });
    return;
  }
  if (r < 100) {
    const t = Math.floor(r / 10) * 10;
    kroky.push({
      popis: 'Odhadni desítky: najdi druhé mocniny celých desítek, mezi kterými číslo leží.',
      latex: `${texC(t)}^2 = ${texC(t * t)} < ${xT} < ${texC((t + 10) ** 2)} = ${texC(t + 10)}^2`,
    });
    const u = x % 10;
    const cifry = [...Array(10).keys()].filter((c) => (c * c) % 10 === u);
    const kandidati = cifry.map((c) => t + c);
    kroky.push({
      popis: `Odmocnina tedy leží mezi ${t} a ${t + 10}. Číslo ${tisT(x)} končí číslicí ${u} a druhá mocnina končí číslicí ${u} jen u čísel, která končí ${cifry.length === 1 ? `číslicí ${cifry[0]}` : `číslicemi ${cifry.join(' nebo ')}`}. Vyzkoušej ${kandidati.length === 1 ? 'ho' : 'je'}:`,
      latex: kandidati.map((c) => `${texC(c)}^2 = ${texC(c * c)}`).join(' \\qquad '),
    });
    return;
  }
  kroky.push({ popis: 'Odmocninu velkého čísla najdeš v tabulkách nebo na kalkulačce. Zkouška:', latex: `${texC(r)}^2 = ${xT}` });
}

/** Odmocnina z desetinného čísla, které je druhou mocninou desetinného čísla. */
function odmocninaDes(x: Q, kroky: Krok[]): Des {
  let { N, d } = bezCarky(x);
  if (d % 2 === 1) {
    kroky.push({
      popis: 'Počet desetinných míst musí být sudý. Připiš na konec nulu, hodnota čísla se tím nezmění:',
      latex: `${tq(x)} = ${texD({ n: N * 10, d: d + 1 })}`,
    });
    N *= 10;
    d++;
  }
  const R = celaOdmocnina(N)!;
  const pod: Kroky = [];
  odmocninaCele(N, R, pod);
  kroky.push({ popis: `Odmocni číslo bez desetinné čárky, tedy ${tisT(N)}. ${pod[0].popis}`, latex: pod[0].latex });
  kroky.push(...pod.slice(1));
  const vD: Des = { n: R, d: d / 2 };
  kroky.push({
    popis: `Číslo pod odmocninou má ${mista(d)}, odmocnina bude mít polovinu, tedy ${mista(d / 2)}. Zkouška: výsledek umocni na druhou.`,
    latex: `${texD(vD)}^2 = ${texD({ n: N, d })}`,
  });
  return vD;
}
type Kroky = Krok[];

/** Odhad odmocniny: mezi dvěma čísly a případně zaokrouhlení na r desetinných míst. */
function odhadOdmocniny(x: Q, v: Zlomek, kroky: Krok[], zaokrouhlit?: number): { mezi: [number, number]; vysl?: Des; zaverTex: string } {
  const xT = tq(x);
  const odmT = `\\sqrt{${xT}}`;
  // výchozí přesnost: jednotky, u čísla menšího než 1 první platné desetinné místo
  let k0 = 0;
  while (dolniOdhad(v, k0) === 0 && k0 < 6) k0++;
  const L0 = dolniOdhad(v, k0);
  const lo0 = desT(L0, k0);
  const hi0 = desT(L0 + 1, k0);
  const celaCisla = k0 === 0;
  kroky.push({
    popis: celaCisla
      ? `Číslo ${$(xT)} není druhou mocninou žádného ${x.zapis === 'cele' ? 'celého' : 'racionálního'} čísla, odmocnina vyjde jen přibližně. Najdi nejbližší druhé mocniny celých čísel, mezi kterými leží:`
      : `Číslo ${$(xT)} je menší než 1, proto hledej mezi desetinnými čísly. Najdi nejbližší druhé mocniny čísel s ${k0 === 1 ? 'jedním desetinným místem' : `${k0} desetinnými místy`}:`,
    latex: `${lo0}^2 = ${texD(ctverec(L0, k0))} < ${xT} < ${texD(ctverec(L0 + 1, k0))} = ${hi0}^2`,
  });
  kroky.push({
    popis: `Z většího čísla je i větší odmocnina. Proto ${$(odmT)} leží mezi ${$(lo0)} a ${$(hi0)}:`,
    latex: `${lo0} < ${odmT} < ${hi0}`,
  });
  const mezi: [number, number] = [L0 / P10(k0), (L0 + 1) / P10(k0)];
  if (zaokrouhlit === undefined) return { mezi, zaverTex: `${lo0} < ${odmT} < ${hi0}` };

  const r = zaokrouhlit;
  const L = dolniOdhad(v, r);
  if (r > k0) {
    const rad = RADY[r]?.nom ?? `${r}. desetinná místa`;
    kroky.push({
      popis: `Zkoušej ${rad}: hledáš největší číslo s ${r === 1 ? 'jedním desetinným místem' : `${r} desetinnými místy`}, jehož druhá mocnina je ještě menší než ${$(xT)}.`,
      latex: `${desT(L, r)}^2 = ${texD(ctverec(L, r))} < ${xT} < ${texD(ctverec(L + 1, r))} = ${desT(L + 1, r)}^2`,
    });
  }
  // rozhodne číslo přesně uprostřed
  const M = 10 * L + 5;
  const m2: Des = ctverec(M, r + 1);
  // M² > v → odmocnina je menší než M (rovnost nenastane, odmocnina je iracionální)
  const mensi = BigInt(m2.n) * BigInt(v.j) > BigInt(v.c) * 10n ** BigInt(m2.d);
  const vysl: Des = { n: mensi ? L : L + 1, d: r };
  const lo = desT(L, r);
  const hi = desT(L + 1, r);
  kroky.push({
    popis: `Je ${$(odmT)} blíž k ${$(lo)}, nebo k ${$(hi)}? Rozhodne číslo přesně uprostřed, ${$(desT(M, r + 1))}. Umocni ho:`,
    latex: `${desT(M, r + 1)}^2 = ${texD(m2)} ${mensi ? '>' : '<'} ${xT}`,
  });
  const nazev = r === 0 ? 'na celé číslo' : `na ${RADY[r].nom}`;
  kroky.push({
    popis: mensi
      ? `Druhá mocnina čísla ${$(desT(M, r + 1))} je větší než ${$(xT)}, proto je odmocnina menší než ${$(desT(M, r + 1))}. Zaokrouhlí se dolů ${nazev}:`
      : `Druhá mocnina čísla ${$(desT(M, r + 1))} je menší než ${$(xT)}, proto je odmocnina větší než ${$(desT(M, r + 1))}. Zaokrouhlí se nahoru ${nazev}:`,
    latex: `${odmT} \\doteq ${texD(vysl)}`,
  });
  return { mezi, vysl, zaverTex: `${odmT} \\doteq ${texD(vysl)}` };
}

export function odmocninaPostup(x: Q, volby: { zaokrouhlit?: number } = {}): ReseniM {
  const xT = tq(x);
  const zadaniTex = `\\sqrt{${xT}}`;
  const kroky: Krok[] = [];
  const rez: Rezim = x.zapis === 'zlomek' || x.zapis === 'smisene' || x.zapis === 'periodicke' ? 'zlomek' : 'des';
  if (x.h.c < 0) {
    const a = zl(-x.h.c, x.h.j);
    const r = odmocninaZ(zkrat(a));
    kroky.push({
      popis: 'Druhá mocnina žádného čísla není záporná: kladné i záporné číslo dá na druhou kladný výsledek a nula dá nulu. Proto druhá odmocnina ze záporného čísla neexistuje.',
      latex: r ? `${texV(r, rez)}^2 = ${texV(a, rez)} \\qquad (-${texV(r, rez)})^2 = ${texV(a, rez)}` : undefined,
    });
    return { kroky, zadaniTex, zaverTex: `${zadaniTex}\\ \\text{neexistuje}`, vysl: null, rez };
  }
  if (x.zapis === 'periodicke') throw new ChybaM('Periodické číslo nejdřív převeď na zlomek (téma 2.12).');
  const v = zkrat(x.h);
  hlidej(v);
  const presne = odmocninaZ(v);
  if (presne) {
    if (x.zapis === 'cele') {
      odmocninaCele(v.c, presne.c, kroky);
      return { kroky, zadaniTex, zaverTex: `${zadaniTex} = ${texC(presne.c)}`, vysl: presne, rez };
    }
    if (x.zapis === 'desetinne') {
      const vD = odmocninaDes(x, kroky);
      return { kroky, zadaniTex, zaverTex: `${zadaniTex} = ${texD(vD)}`, vysl: presne, rez };
    }
    let h = x.h;
    if (x.zapis === 'smisene') kroky.push({ popis: 'Smíšené číslo nejdřív převeď na nepravý zlomek:', latex: `${xT} = ${tex(h)}` });
    if (!odmocninaZ(h)) {
      kroky.push({ popis: 'Zlomek nejdřív zkrať:', latex: `${tex(h)} = ${tex(v)}` });
      h = v;
    }
    const c = celaOdmocnina(h.c)!;
    const j = celaOdmocnina(h.j)!;
    kroky.push({
      popis: 'Odmocni zvlášť čitatele a zvlášť jmenovatele:',
      latex: `\\sqrt{${tex(h)}} = \\frac{\\sqrt{${texC(h.c)}}}{\\sqrt{${texC(h.j)}}} = \\frac{${c}}{${j}}${zkrat(zl(c, j)).j !== j ? ` = ${tex(zkrat(zl(c, j)))}` : ''}`,
    });
    kroky.push({ popis: 'Zkouška: výsledek umocni na druhou.', latex: `\\left(${tex(presne)}\\right)^2 = ${tex(v)}` });
    return { kroky, zadaniTex, zaverTex: `${zadaniTex} = ${texVysl(presne, 'zlomek')}`, vysl: presne, rez: 'zlomek' };
  }
  const o = odhadOdmocniny(x, v, kroky, volby.zaokrouhlit);
  return { kroky, zadaniTex, zaverTex: o.zaverTex, vysl: null, priblizne: o.vysl, mezi: o.mezi, rez: 'des' };
}

// ---------------------------------------------------------------------------
// Odhad mocniny

/** Odhad mocniny: základ zaokrouhlíme na řád r (0 jednotky, −1 desítky, 1 desetiny …) a umocníme zpaměti. */
export function odhadMocninyPostup(x: Q, n: number, r: number): ReseniM {
  if (x.zapis !== 'desetinne' && x.zapis !== 'cele') throw new ChybaM('Odhad mocniny umím u celých a desetinných čísel.');
  if (x.h.c < 0) throw new ChybaM('Odhad mocniny umím u kladných čísel.');
  const { N, d } = bezCarky(x);
  const xD: Des = { n: N, d };
  const y = zaokrouhli(xD, r);
  const yQ: Q = { h: zl(y.n, P10(y.d)), zapis: y.d ? 'desetinne' : 'cele', d: y.d };
  const odhad = mocZ(yQ.h, n);
  const presne = mocZ(x.h, n);
  hlidej(presne);
  const odhadD = desHodnota(odhad)!;
  const presneD = desHodnota(presne)!;
  const zadaniTex = `${tq(x)}^${n}`;
  const kroky: Krok[] = [
    { popis: `Zaokrouhli základ ${r === 0 ? 'na celé číslo' : `na ${RADY[r].nom}`}, aby šel umocnit zpaměti:`, latex: `${tq(x)} \\doteq ${texD(y)}` },
    { popis: 'Zaokrouhlené číslo umocni. Dostaneš odhad:', latex: `${zadaniTex} \\doteq ${tq(yQ)}^${n} = ${texD(odhadD)}` },
    { popis: 'Pro srovnání přesný výsledek (písemně nebo na kalkulačce). Odhad ti pomůže poznat, jestli je výsledek z kalkulačky rozumný:', latex: `${zadaniTex} = ${texD(presneD)}` },
  ];
  return { kroky, zadaniTex, zaverTex: `${zadaniTex} \\doteq ${tq(yQ)}^${n} = ${texD(odhadD)}`, vysl: presne, priblizne: odhadD, rez: 'des' };
}

// ---------------------------------------------------------------------------
// Výpočet s mocninami a odmocninami

export type Op = '+' | '-' | '·' | ':';

export type UzelM =
  | { t: 'c'; q: Q }
  /** závorka napsaná v zadání */
  | { t: 'z'; v: UzelM }
  /** minus před mocninou, odmocninou nebo závorkou: −3², −(…) */
  | { t: 'neg'; v: UzelM }
  | { t: 'pow'; a: UzelM; n: number }
  | { t: 'sqrt'; v: UzelM }
  | { t: 'o'; op: Op; a: UzelM; b: UzelM };

type Tok = { t: 'n'; q: Q } | { t: 'op'; v: Op } | { t: '(' | ')' | '√' } | { t: '^'; n: number };

function normalizuj(s: string): string {
  return s
    .replace(/\\cdot/g, '·')
    .replace(/\\sqrt/g, '√')
    .replace(/\\left|\\right/g, '')
    .replace(/[−–—]/g, '-')
    .replace(/[*⋅×]/g, '·')
    .replace(/÷/g, ':')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/\b(sqrt|odm)\s*/gi, '√')
    .replace(/(\d)[\s  ]+(?=\d{3}(?!\d))/g, '$1')
    .replace(/\{,\}/g, ',')
    .trim();
}

function tokeny(vstup: string): Tok[] {
  const s = normalizuj(vstup);
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    const zbytek = s.slice(i);
    let m = zbytek.match(/^(\d+)\s*\/\s*(\d+)/);
    // zlomek 2/3 jen tam, kde před ním není závorka (jinak je to dělení)
    if (m && out.at(-1)?.t !== ')') {
      const j = Number(m[2]);
      if (j === 0) throw new ChybaM('Jmenovatel nesmí být nula.');
      out.push({ t: 'n', q: { h: zl(Number(m[1]), j), zapis: 'zlomek' } });
      i += m[0].length;
      continue;
    }
    m = zbytek.match(/^(\d+)[,.](\d+)/);
    if (m) {
      if (m[2].length > 6) throw new ChybaM('Zadej nejvýš 6 desetinných míst.');
      out.push({ t: 'n', q: { h: zl(Number(m[1] + m[2]), P10(m[2].length)), zapis: 'desetinne', d: m[2].length } });
      i += m[0].length;
      continue;
    }
    m = zbytek.match(/^\d+/);
    if (m) {
      if (m[0].length > 10) throw new ChybaM('Zadej menší čísla.');
      out.push({ t: 'n', q: { h: zl(Number(m[0])), zapis: 'cele' } });
      i += m[0].length;
      continue;
    }
    m = zbytek.match(/^\^\s*\{?\s*(\d)\s*\}?/);
    if (m) {
      out.push({ t: '^', n: Number(m[1]) });
      i += m[0].length;
      continue;
    }
    if (ch === '^') throw new ChybaM('Za znakem ^ napiš mocnitele, třeba 3^2.');
    if ('+-·:/'.includes(ch)) out.push({ t: 'op', v: ch === '/' ? ':' : (ch as Op) });
    else if (ch === '(' || ch === '[') out.push({ t: '(' });
    else if (ch === ')' || ch === ']') out.push({ t: ')' });
    else if (ch === '√') out.push({ t: '√' });
    else throw new ChybaM(`Znaku „${ch}“ nerozumím. Mocninu piš jako 3^2, odmocninu jako √49 nebo sqrt(49).`);
    i++;
  }
  return out;
}

/** Přečte výpočet s mocninami a odmocninami: „3^2 + 4^2“, „√(0,36) · 5“, „-2^3 + (-2)^2“. */
export function prectiVyrazM(vstup: string): UzelM {
  const tok = tokeny(vstup);
  if (!tok.length) throw new ChybaM('Napiš příklad.');
  let i = 0;
  const peek = () => tok[i];
  const ber = () => tok[i++];

  function vyraz(): UzelM {
    let u = clen();
    for (let x = peek(); x?.t === 'op' && (x.v === '+' || x.v === '-'); x = peek()) {
      ber();
      u = { t: 'o', op: x.v, a: u, b: clen() };
    }
    return u;
  }
  function clen(): UzelM {
    let u = unarni();
    for (let x = peek(); x?.t === 'op' && (x.v === '·' || x.v === ':'); x = peek()) {
      ber();
      u = { t: 'o', op: x.v, a: u, b: unarni() };
    }
    return u;
  }
  function unarni(): UzelM {
    const x = peek();
    if (x?.t === 'op' && x.v === '-') {
      ber();
      const v = unarni();
      if (v.t === 'c') return { t: 'c', q: { ...v.q, h: zl(-v.q.h.c, v.q.h.j) } };
      return { t: 'neg', v };
    }
    return mocnina();
  }
  function mocnina(): UzelM {
    const a = atom();
    const x = peek();
    if (x?.t === '^') {
      ber();
      if (x.n < 1) throw new ChybaM('Mocnitel musí být přirozené číslo, třeba 3^2.');
      return { t: 'pow', a, n: x.n };
    }
    return a;
  }
  function atom(): UzelM {
    const x = ber();
    if (!x) throw new ChybaM('Příklad nečekaně končí. Nechybí na konci číslo?');
    if (x.t === 'n') return { t: 'c', q: x.q };
    if (x.t === '(') {
      const v = vyraz();
      if (ber()?.t !== ')') throw new ChybaM('Chybí zavírací závorka.');
      return { t: 'z', v };
    }
    if (x.t === '√') {
      const a = atom();
      return { t: 'sqrt', v: a.t === 'z' ? a.v : a };
    }
    throw new ChybaM('Tomuhle zápisu nerozumím. Zkontroluj znaménka a závorky.');
  }
  const u = vyraz();
  if (i !== tok.length) throw new ChybaM('Tomuhle zápisu nerozumím. Zkontroluj znaménka a závorky.');
  return u;
}

const OP_TEX: Record<Op, string> = { '+': '+', '-': '-', '·': '\\cdot', ':': ':' };
type Pozice = 'start' | 'pravy' | 'krat';

const zavorka = (t: string) => (t.includes('\\frac') || t.includes('\\sqrt') ? `\\left(${t}\\right)` : `(${t})`);

/** Výraz v LaTeXu. Záporné číslo za znaménkem operace a u násobení a dělení dá do závorky. */
export function texUM(u: UzelM, poz: Pozice = 'start'): string {
  switch (u.t) {
    case 'c':
      return u.q.h.c < 0 && poz !== 'start' ? zavorka(tq(u.q)) : tq(u.q);
    case 'z':
      return zavorka(texUM(u.v));
    case 'neg': {
      const t = `-${texUM(u.v, 'krat')}`;
      return poz === 'start' ? t : `(${t})`;
    }
    case 'pow': {
      const a = u.a;
      const zakl = a.t === 'c' ? zakladTex(a.q) : a.t === 'z' ? texUM(a) : zavorka(texUM(a));
      return `${zakl}^${u.n}`;
    }
    case 'sqrt':
      return `\\sqrt{${texUM(u.v)}}`;
    case 'o': {
      const krat = u.op === '·' || u.op === ':';
      return `${texUM(u.a, krat && u.a.t === 'c' ? 'krat' : poz === 'start' ? 'start' : poz)} ${OP_TEX[u.op]} ${texUM(u.b, krat ? 'krat' : 'pravy')}`;
    }
  }
}

function listy(u: UzelM): Q[] {
  switch (u.t) {
    case 'c':
      return [u.q];
    case 'z':
    case 'neg':
    case 'sqrt':
      return listy(u.v);
    case 'pow':
      return listy(u.a);
    case 'o':
      return [...listy(u.a), ...listy(u.b)];
  }
}

/** Výsledek desetinným číslem, když jsou v zadání jen celá a desetinná čísla. */
export const rezimM = (u: UzelM): Rezim => (listy(u).every((x) => x.zapis === 'cele' || x.zapis === 'desetinne') ? 'des' : 'zlomek');

const plusZ = (a: Zlomek, b: Zlomek) => zkrat(zl(a.c * b.j + b.c * a.j, a.j * b.j));
const kratZ = (a: Zlomek, b: Zlomek) => zkrat(zl(a.c * b.c, a.j * b.j));

/** Přesná hodnota výrazu. Odmocnina musí vyjít racionální. */
export function hodnotaUM(u: UzelM): Zlomek {
  let v: Zlomek;
  switch (u.t) {
    case 'c':
      return zkrat(u.q.h);
    case 'z':
      return hodnotaUM(u.v);
    case 'neg': {
      const x = hodnotaUM(u.v);
      return zl(-x.c, x.j);
    }
    case 'pow':
      v = zkrat(mocZ(hodnotaUM(u.a), u.n));
      break;
    case 'sqrt': {
      const x = hodnotaUM(u.v);
      if (x.c < 0) throw new ChybaM(`Odmocnina ze záporného čísla neexistuje: $\\sqrt{${texV(x, rezimM(u))}}$.`);
      const r = odmocninaZ(x);
      if (!r) throw new ChybaM(`Odmocnina $\\sqrt{${texV(x, rezimM(u))}}$ nevyjde přesně. Spočítej ji zvlášť: napiš jen ji a zvol zaokrouhlení.`);
      return r;
    }
    case 'o': {
      const a = hodnotaUM(u.a);
      const b = hodnotaUM(u.b);
      if (u.op === '+') v = plusZ(a, b);
      else if (u.op === '-') v = plusZ(a, zl(-b.c, b.j));
      else if (u.op === '·') v = kratZ(a, b);
      else {
        if (b.c === 0) throw new ChybaM('Nulou dělit nelze.');
        v = kratZ(a, zl(b.j, b.c));
      }
    }
  }
  hlidej(v);
  return v;
}

type Trida = 'mocnina' | 'nasobeni' | 'scitani';
const tridaUzlu = (u: UzelM): Trida | null =>
  u.t === 'pow' || u.t === 'sqrt' ? 'mocnina' : u.t === 'neg' ? 'nasobeni' : u.t === 'o' ? (u.op === '·' || u.op === ':' ? 'nasobeni' : 'scitani') : null;

/** Členy řetězu stejných operací (zleva): 2 · 3 : 4 → [2, 3, 4]. */
function retez(u: UzelM, tr: Trida): UzelM[] {
  if (u.t !== 'o' || tridaUzlu(u) !== tr) return [u];
  return [...retez(u.a, tr), u.b];
}

/** Provede všechny operace dané třídy, které už mají za operandy jen čísla. */
function stupen(u: UzelM, tr: Trida, rez: Rezim, det: string[]): UzelM {
  if (u.t === 'c') return u;
  if (tridaUzlu(u) === tr) {
    const operandy = u.t === 'pow' ? [u.a] : u.t === 'sqrt' || u.t === 'neg' ? [u.v] : retez(u, tr);
    if (operandy.every((x) => x.t === 'c')) {
      const v = hodnotaUM(u);
      const c: UzelM = { t: 'c', q: qZHodnoty(v, rez) };
      det.push($(`${texUM(u)} = ${texUM(c)}`));
      return c;
    }
  }
  switch (u.t) {
    case 'z':
    case 'neg':
    case 'sqrt':
      return { ...u, v: stupen(u.v, tr, rez, det) };
    case 'pow':
      return { ...u, a: stupen(u.a, tr, rez, det) };
    case 'o':
      return { ...u, a: stupen(u.a, tr, rez, det), b: stupen(u.b, tr, rez, det) };
  }
}

/** Závorka kolem čísla a minus před číslem už nic nemění: (7) → 7, −(9) → −9. */
function uklid(u: UzelM): UzelM {
  switch (u.t) {
    case 'c':
      return u;
    case 'z': {
      const v = uklid(u.v);
      return v.t === 'c' ? v : { t: 'z', v };
    }
    case 'neg': {
      const v = uklid(u.v);
      // −(9) je totéž co −9; −(−3) je ale výpočet, ten se ukáže jako krok
      return v.t === 'c' && v.q.h.c >= 0 ? { t: 'c', q: { ...v.q, h: zl(-v.q.h.c, v.q.h.j) } } : { t: 'neg', v };
    }
    case 'sqrt':
      return { t: 'sqrt', v: uklid(u.v) };
    case 'pow':
      return { t: 'pow', a: uklid(u.a), n: u.n };
    case 'o':
      return { ...u, a: uklid(u.a), b: uklid(u.b) };
  }
}

const POPIS: Record<Trida, string> = {
  mocnina: 'Umocni a odmocni:',
  nasobeni: 'Vynásob a vyděl:',
  scitani: 'Sečti a odečti:',
};

export function vypocetPostupM(u0: UzelM): ReseniM {
  const rez = rezimM(u0);
  const v = hodnotaUM(u0);
  const zadaniTex = texUM(u0);
  const kroky: Krok[] = [];
  const tridy = new Set<Trida>();
  const sber = (u: UzelM) => {
    const t = tridaUzlu(u);
    if (t) tridy.add(t);
    if (u.t === 'z' || u.t === 'neg' || u.t === 'sqrt') sber(u.v);
    if (u.t === 'pow') sber(u.a);
    if (u.t === 'o') (sber(u.a), sber(u.b));
  };
  sber(u0);
  let u = u0;
  for (let pojistka = 0; u.t !== 'c' && pojistka < 50; pojistka++) {
    let hotovo = false;
    for (const tr of ['mocnina', 'nasobeni', 'scitani'] as Trida[]) {
      const det: string[] = [];
      const u2 = uklid(stupen(u, tr, rez, det));
      if (!det.length) continue;
      const uvod = !kroky.length && tridy.size > 1 ? 'Nejdřív mocniny a odmocniny, pak násobení a dělení, nakonec sčítání a odčítání. Co je v závorce nebo pod odmocninou, počítej dřív. ' : '';
      let nazev = POPIS[tr];
      if (tr === 'mocnina') {
        const odm = det.filter((d) => d.startsWith('$\\sqrt')).length;
        nazev = odm === 0 ? 'Umocni:' : odm === det.length ? 'Odmocni:' : nazev;
      }
      kroky.push({ popis: `${uvod}${nazev} ${det.join(', ')}.`, latex: `${texUM(u)} = ${texUM(u2)}` });
      u = u2;
      hotovo = true;
      break;
    }
    if (!hotovo) {
      const u2 = uklid(u);
      if (JSON.stringify(u2) === JSON.stringify(u)) throw new ChybaM('Tenhle příklad neumím spočítat.');
      u = u2;
    }
  }
  return { kroky, zadaniTex, zaverTex: `${zadaniTex} = ${texVysl(v, rez)}`, vysl: v, rez };
}

// ---------------------------------------------------------------------------
// Porovnání

type HodnotaP = { q: Zlomek } | { odm: Zlomek };

function hodnotaP(u: UzelM): HodnotaP {
  if (u.t === 'sqrt' && u.v.t === 'c' && u.v.q.h.c >= 0 && !odmocninaZ(zkrat(u.v.q.h))) return { odm: zkrat(u.v.q.h) };
  return { q: hodnotaUM(u) };
}

const znakZ = (a: Zlomek, b: Zlomek): '<' | '=' | '>' => {
  const d = a.c * b.j - b.c * a.j;
  return d < 0 ? '<' : d > 0 ? '>' : '=';
};

export function porovnejPostupM(a: UzelM, b: UzelM): ReseniM & { znak: '<' | '=' | '>' } {
  const aT = texUM(a);
  const bT = texUM(b);
  const zadaniTex = `${aT} \\ ? \\ ${bT}`;
  const kroky: Krok[] = [];
  const ha = hodnotaP(a);
  const hb = hodnotaP(b);
  let znak: '<' | '=' | '>';
  const rez: Rezim = rezimM(a) === 'des' && rezimM(b) === 'des' ? 'des' : 'zlomek';
  const t = (v: Zlomek) => texV(v, rez);
  if ('q' in ha && 'q' in hb) {
    const radky = [a, b].filter((u) => u.t !== 'c').map((u) => `${texUM(u)} = ${t(hodnotaUM(u))}`);
    if (radky.length) kroky.push({ popis: 'Vypočítej hodnotu obou stran:', latex: radky.join(' \\qquad ') });
    znak = znakZ(ha.q, hb.q);
    kroky.push({ popis: 'Porovnej výsledky:', latex: `${t(ha.q)} ${znak} ${t(hb.q)}` });
  } else {
    // aspoň jedna strana je iracionální odmocnina: porovnáme druhé mocniny nezáporných čísel
    const ctv = (h: HodnotaP) => ('odm' in h ? h.odm : mocZ(h.q, 2));
    const zaporne = 'q' in ha && ha.q.c < 0 ? 'a' : 'q' in hb && hb.q.c < 0 ? 'b' : null;
    if ('q' in ha && a.t !== 'c') kroky.push({ popis: 'Vypočítej levou stranu:', latex: `${aT} = ${t(ha.q)}` });
    if ('q' in hb && b.t !== 'c') kroky.push({ popis: 'Vypočítej pravou stranu:', latex: `${bT} = ${t(hb.q)}` });
    if (zaporne) {
      znak = zaporne === 'a' ? '<' : '>';
      kroky.push({ popis: 'Druhá odmocnina je vždy nezáporná, a proto je větší než každé záporné číslo.' });
    } else {
      const a2 = ctv(ha);
      const b2 = ctv(hb);
      const texCtv = (h: HodnotaP, u: UzelM, x2: Zlomek) => `${'odm' in h ? `\\left(${texUM(u)}\\right)` : zakladTex(qZHodnoty(h.q, rez))}^2 = ${t(x2)}`;
      kroky.push({
        popis: 'Obě čísla jsou nezáporná. Z nich je větší to, které má větší druhou mocninu. Umocni obě na druhou:',
        latex: `${texCtv(ha, a, a2)} \\qquad ${texCtv(hb, b, b2)}`,
      });
      znak = znakZ(a2, b2);
      kroky.push({ popis: 'Porovnej druhé mocniny:', latex: `${t(a2)} ${znak} ${t(b2)}` });
    }
  }
  return { kroky, zadaniTex, zaverTex: `${aT} ${znak} ${bT}`, vysl: null, rez, znak };
}

// ---------------------------------------------------------------------------
// Zadání pro texty a kalkulačku

export type ZadaniM =
  /** mocnina čísla x, např. {{ typ: 'mocnina', x: '-3', n: 2 }}; bezZavorky: −3² */
  | { typ: 'mocnina'; x: string; n: number; bezZavorky?: boolean }
  /** odmocnina, u čísla, které není druhou mocninou, odhad a zaokrouhlení (0 celé, 1 desetiny, 2 setiny) */
  | { typ: 'odmocnina'; x: string; zaokrouhlit?: number }
  /** mezi kterými celými čísly leží √x */
  | { typ: 'mezi'; x: string }
  /** odhad mocniny zaokrouhlením základu na řád rad */
  | { typ: 'odhad'; x: string; n: number; rad: number }
  /** výpočet s mocninami a odmocninami, např. '3^2 + 4^2' */
  | { typ: 'vypocet'; zapis: string }
  /** porovnání, např. a: '√50', b: '7' */
  | { typ: 'porovnej'; a: string; b: string };

/** Číslo ze zápisu; při chybě vysvětlení. */
export function cisloM(vstup: string): Q {
  const x = prectiQ(vstup);
  if (!x) throw new ChybaM(`Číslu „${vstup}“ nerozumím. Piš třeba 12, -3, 0,25, 2/3 nebo 1 1/2.`);
  return x;
}

export function resM(z: ZadaniM): { r: ReseniM; titulek: string[] } {
  try {
    switch (z.typ) {
      case 'mocnina': {
        const r = mocninaPostup(cisloM(z.x), z.n, { bezZavorky: z.bezZavorky });
        return { r, titulek: ['', r.zadaniTex] };
      }
      case 'odmocnina': {
        const r = odmocninaPostup(cisloM(z.x), { zaokrouhlit: z.zaokrouhlit });
        const zaokr = z.zaokrouhlit === undefined || r.vysl ? '' : z.zaokrouhlit === 0 ? ' zaokrouhlená na celé číslo' : ` zaokrouhlená na ${RADY[z.zaokrouhlit].nom}`;
        return { r, titulek: ['', r.zadaniTex, zaokr] };
      }
      case 'mezi': {
        const r = odmocninaPostup(cisloM(z.x));
        return { r, titulek: ['mezi kterými čísly leží ', r.zadaniTex, '?'] };
      }
      case 'odhad': {
        const r = odhadMocninyPostup(cisloM(z.x), z.n, z.rad);
        return { r, titulek: ['odhadni ', r.zadaniTex] };
      }
      case 'vypocet': {
        const r = vypocetPostupM(prectiVyrazM(z.zapis));
        return { r, titulek: ['', r.zadaniTex] };
      }
      case 'porovnej': {
        const r = porovnejPostupM(prectiVyrazM(z.a), prectiVyrazM(z.b));
        return { r, titulek: ['porovnej ', r.zadaniTex.replace('\\ ? \\', '\\ \\square \\')] };
      }
    }
  } catch (e) {
    if (e instanceof ChybaQ) throw new ChybaM(e.message);
    throw e;
  }
}
