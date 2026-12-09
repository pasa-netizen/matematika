// Převody jednotek délky, obsahu a objemu; čtení stupnic (téma 2.16).
// Převod jednotek s postupem (převodní vztah po „schodech“, násobení nebo dělení, posun desetinné
// čárky), složený údaj (2 m 35 cm) na jednu jednotku a zpět, porovnání a sčítání údajů v různých
// jednotkách, převod mezi metrickou a anglickou soustavou (palec, stopa, yard, míle), čtení hodnoty
// ze stupnice měřidla včetně hodnoty mezi dílky. Počítá se přesně (zlomky v BigInt z tématu 2.14).
//
// Převodní vztahy ověřeny ze zdrojů, které se shodují:
//   - Vyhláška č. 264/2000 Sb., o základních měřicích jednotkách (příloha, znění 424/2009 Sb.):
//     předpony kilo 10³, hekto 10², deka 10¹, deci 10⁻¹, centi 10⁻², mili 10⁻³, mikro 10⁻⁶;
//     „Objem | litr | l nebo L | 1 l = 1 dm³ = 10⁻³ m³“; „ar | a | 1 ar = 10² m²“, „Násobek 10²
//     aru se však nazývá „hektar“.“;
//   - Wikipedie (cs): Hektar „1 ha je roven 10⁴ m²“, „Hektar je stonásobkem jednotky ar“,
//     „100 hektarů dává 1 kilometr čtvereční“; Ar „Ar je obsahem čtverce o straně 10 m, je tedy
//     roven ploše 100 m².“; Litr: 1 l = 1 dm³ = 1 000 cm³, mililitr „přesně rovno 1 cm³“,
//     centilitr setina litru, decilitr desetina litru, hektolitr 100 litrů = 0,1 m³;
//   - převody obsahu po stovkách: 1 m² = 100 dm², 1 dm² = 100 cm², 1 cm² = 100 mm², 1 km² =
//     1 000 000 m² (kurzy.cz, Převody jednotek obsahu; DUM dum.rvp.cz, Převody jednotek
//     fyzikálních veličin; peda.net, Units of area);
//   - palec, stopa, yard, míle (mezinárodní, od roku 1959): NIST (Unit conversion, 1 in = 2,54 cm
//     přesně, 1 yd = 0,914 4 m přesně, míle = 5 280 stop), Wikipedie (cs) Palec „definován přesně
//     jako 25,4 milimetru“, Stopa „1 ft = 0,3048 metrů nebo 30,48 cm (přesně)“, Yard „1 yd =
//     0,9144 m“, „1 yd = 3 ft“, Míle „mezinárodní míle rovna 1 609,344 m (přesně)“, „5 280 stopám,
//     resp. 1 760 yardům“;
//   - čtení stupnice: hodnota dílku = rozdíl dvou sousedních popsaných hodnot děleno počtem dílků
//     mezi nimi (Save My Exams, Reading Scales: rozsah 10 °C a 5 dílků dávají 2 °C na dílek;
//     The Open University, OpenLearn: popsaný každý 1 kg a 10 dílků, tedy 0,1 kg na dílek;
//     Byrchall High School, How To Guide – Reading Scales);
//   - RVP ZV 2025, MAT-MAT-002-ZV9-004, a modelový ŠVP NPI (6. a 7. ročník): „Přečte hodnoty ze
//     stupnice na různých měřicích nástrojích (včetně úhloměru).“, „i mezi vyznačenými dílky
//     (interpolace)“, „Převádí jednotky délky, obsahu a objemu v rámci standardní soustavy
//     měření.“, „Vyjádří délku, obsah a objem v jednotkách různých měrných soustav, pokud zná
//     převodní vztahy.“
// Výsledky testy porovnávají s příklady ze zdrojů (jednotky.test.ts).

import type { Krok } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';
import { delR, kratR, minusR, P10, plusR, porovnejR, prectiCislo, r, rozvoj, texR, textR, type R } from './mocniny-deseti.ts';

export class ChybaJ extends Error {}

const $ = (t: string) => `$${t}$`;

// ---------------------------------------------------------------------------
// Jednotky

export type Druh = 'delka' | 'obsah' | 'objem';

export interface Jednotka {
  /** krátký identifikátor: cm, cm2, cm3, l, in */
  id: string;
  /** značka v obyčejném textu: cm, cm², l */
  text: string;
  /** značka v LaTeXu (za číslem se píše \ ) */
  tex: string;
  druh: Druh;
  /** kolik je to metrů, m², m³ */
  f: R;
  /** anglická soustava (palec, stopa, yard, míle) */
  anglicka?: boolean;
  /** jméno pro větu, např. „palec“ */
  nazev?: string;
}

const J = (id: string, text: string, tex: string, druh: Druh, f: R, dalsi: Partial<Jednotka> = {}): Jednotka => ({ id, text, tex, druh, f, ...dalsi });

export const JEDNOTKY: Jednotka[] = [
  J('km', 'km', '\\text{km}', 'delka', r(1000)),
  J('m', 'm', '\\text{m}', 'delka', r(1)),
  J('dm', 'dm', '\\text{dm}', 'delka', r(1, 10)),
  J('cm', 'cm', '\\text{cm}', 'delka', r(1, 100)),
  J('mm', 'mm', '\\text{mm}', 'delka', r(1, 1000)),
  J('km2', 'km²', '\\text{km}^2', 'obsah', r(1000000)),
  J('ha', 'ha', '\\text{ha}', 'obsah', r(10000)),
  J('a', 'a', '\\text{a}', 'obsah', r(100)),
  J('m2', 'm²', '\\text{m}^2', 'obsah', r(1)),
  J('dm2', 'dm²', '\\text{dm}^2', 'obsah', r(1, 100)),
  J('cm2', 'cm²', '\\text{cm}^2', 'obsah', r(1, 10000)),
  J('mm2', 'mm²', '\\text{mm}^2', 'obsah', r(1, 1000000)),
  J('m3', 'm³', '\\text{m}^3', 'objem', r(1)),
  J('hl', 'hl', '\\text{hl}', 'objem', r(1, 10)),
  J('dm3', 'dm³', '\\text{dm}^3', 'objem', r(1, 1000)),
  J('l', 'l', '\\text{l}', 'objem', r(1, 1000)),
  J('dl', 'dl', '\\text{dl}', 'objem', r(1, 10000)),
  J('cl', 'cl', '\\text{cl}', 'objem', r(1, 100000)),
  J('cm3', 'cm³', '\\text{cm}^3', 'objem', r(1, 1000000)),
  J('ml', 'ml', '\\text{ml}', 'objem', r(1, 1000000)),
  J('mm3', 'mm³', '\\text{mm}^3', 'objem', r(1, 1000000000)),
  J('in', 'in', '\\text{in}', 'delka', r(254, 10000), { anglicka: true, nazev: 'palec' }),
  J('ft', 'ft', '\\text{ft}', 'delka', r(3048, 10000), { anglicka: true, nazev: 'stopa' }),
  J('yd', 'yd', '\\text{yd}', 'delka', r(9144, 10000), { anglicka: true, nazev: 'yard' }),
  J('mi', 'mi', '\\text{mi}', 'delka', r(1609344, 1000), { anglicka: true, nazev: 'míle' }),
];

export const jednotka = (id: string): Jednotka => {
  const j = JEDNOTKY.find((x) => x.id === id);
  if (!j) throw new ChybaJ(`Jednotku „${id}“ neznám.`);
  return j;
};

/** Sousední převodní vztahy (větší → menší jednotka) a rovnosti mezi litry a krychlovými jednotkami. */
const SCHODY: [string, string, number][] = [
  ['km', 'm', 1000],
  ['m', 'dm', 10],
  ['dm', 'cm', 10],
  ['cm', 'mm', 10],
  ['km2', 'ha', 100],
  ['ha', 'a', 100],
  ['a', 'm2', 100],
  ['m2', 'dm2', 100],
  ['dm2', 'cm2', 100],
  ['cm2', 'mm2', 100],
  ['m3', 'dm3', 1000],
  ['dm3', 'cm3', 1000],
  ['cm3', 'mm3', 1000],
  ['m3', 'hl', 10],
  ['hl', 'l', 100],
  ['l', 'dl', 10],
  ['dl', 'cl', 10],
  ['cl', 'ml', 10],
  ['dm3', 'l', 1],
  ['l', 'dm3', 1],
  ['cm3', 'ml', 1],
  ['ml', 'cm3', 1],
  ['mi', 'yd', 1760],
  ['yd', 'ft', 3],
  ['ft', 'in', 12],
];

/** Řada jednotek od větší k menší po známých převodních vztazích (nejkratší cesta). */
export function schody(z: Jednotka, na: Jednotka): Jednotka[] | null {
  const cesty: string[][] = [[z.id]];
  const videne = new Set([z.id]);
  while (cesty.length) {
    const c = cesty.shift()!;
    const posl = c[c.length - 1];
    if (posl === na.id) return c.map(jednotka);
    for (const [a, b] of SCHODY) {
      if (a === posl && !videne.has(b)) {
        videne.add(b);
        cesty.push([...c, b]);
      }
    }
  }
  return null;
}

/** Jak anglická jednotka odpovídá metrické (definice): 1 in = 2,54 cm, 1 mi = 1 609,344 m. */
const DEFINICE: Record<string, [R, string]> = {
  in: [r(254, 100), 'cm'],
  ft: [r(3048, 100), 'cm'],
  yd: [r(9144, 10000), 'm'],
  mi: [r(1609344, 1000), 'm'],
};

// ---------------------------------------------------------------------------
// Zápis

/** Údaj s jednotkou v LaTeXu: 3{,}5\ \text{km}. */
export const texU = (x: R, j: Jednotka) => `${texR(x)}\\ ${j.tex}`;
/** Údaj s jednotkou do věty: 3,5 km. */
export const textU = (x: R, j: Jednotka) => `${textR(x)} ${j.text}`;

const mist = (k: number) => `${k} ${k === 1 ? 'místo' : k <= 4 ? 'místa' : 'míst'}`;

/** Kolik míst posune čárku násobení (dělení) číslem k = 10ⁿ, nebo null. */
function rad10(k: R): number | null {
  if (k.j !== 1n) return null;
  const s = k.c.toString();
  return /^10*$/.test(s) ? s.length - 1 : null;
}

/** Zaokrouhlení na daný počet desetinných míst (pětka nahoru). */
export function zaokrouhli(x: R, d: number): R {
  const n = x.c * P10(d) * 2n + x.j * (x.c < 0n ? -1n : 1n);
  const q = n / (2n * x.j);
  return r(q, P10(d));
}

/** Má číslo rozumný desetinný zápis (konečný, nejvýš 6 desetinných míst)? */
const hezke = (x: R) => {
  const v = rozvoj(x);
  return !!v && v.des.length <= 6;
};

// ---------------------------------------------------------------------------
// Čtení vstupu

const NAZVY_JEDNOTEK: [RegExp, string][] = [
  [/^(palec|palce|palců|palcích|palci|in|")$/, 'in'],
  [/^(stopa|stopy|stop|stopách|ft|')$/, 'ft'],
  [/^(yard|yardy|yardů|yd)$/, 'yd'],
  [/^(míle|mil|mílí|mi)$/, 'mi'],
  [/^(l|L|litr|litry|litrů)$/, 'l'],
];

/** Jednotka ze zápisu: „cm“, „cm2“, „cm^2“, „cm²“, „L“, „palců“ … */
export function prectiJednotku(vstup: string): Jednotka | null {
  const s = vstup
    .trim()
    .replace(/\\text\{\s*([^}]*?)\s*\}/g, '$1')
    .replace(/\s+/g, '')
    .replace(/\^\{?([23])\}?/, '$1')
    .replace('²', '2')
    .replace('³', '3');
  for (const [re, id] of NAZVY_JEDNOTEK) if (re.test(s)) return jednotka(id);
  const j = JEDNOTKY.find((x) => x.id === s || x.id === s.toLowerCase().replace(/^ml$/, 'ml'));
  return j ?? null;
}

export interface Udaj {
  x: R;
  j: Jednotka;
}

/** Jeden údaj: „3,5 km“, „250 cm2“, „1,5 l“. */
export function prectiUdaj(vstup: string): Udaj | null {
  const s = vstup.trim().replace(/[−–]/g, '-');
  const m = s.match(/^([+-]?[\d\s  ]*[.,]?\d+)\s*([^\d\s].*)$/);
  if (!m) return null;
  const x = prectiCislo(m[1]);
  const j = prectiJednotku(m[2]);
  if (!x || !j) return null;
  return { x, j };
}

/** Složený údaj: „2 m 35 cm“, „1 km 200 m“; každá část jednou, od větší jednotky. */
export function prectiSlozeny(vstup: string): Udaj[] | null {
  const s = vstup.trim().replace(/[−–]/g, '-');
  const casti = s.match(/[+-]?\d[\d  ]*(?:[.,]\d+)?\s*[^\d\s][^\d]*/g);
  if (!casti || casti.join('').replace(/\s+/g, '') !== s.replace(/\s+/g, '')) return null;
  const u = casti.map((c) => prectiUdaj(c.trim()));
  if (u.some((x) => !x)) return null;
  const uu = u as Udaj[];
  if (uu.some((x) => x.j.druh !== uu[0].j.druh)) return null;
  return uu;
}

// ---------------------------------------------------------------------------
// Řešení

export interface ReseniJ extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  /** výsledek (v cílové jednotce) */
  vysl?: R;
  /** jednotka výsledku */
  jednotka?: Jednotka;
  /** výsledek je zaokrouhlený */
  priblizne?: boolean;
  /** porovnání */
  znak?: '<' | '=' | '>';
  /** rozklad na dvě jednotky */
  rozklad?: Udaj[];
}

const druhSlovy: Record<Druh, string> = { delka: 'délky', obsah: 'obsahu', objem: 'objemu' };

function zkontrolujDruh(a: Jednotka, b: Jednotka) {
  if (a.druh !== b.druh) throw new ChybaJ(`Jednotku ${a.text} nejde převést na ${b.text}: ${a.text} je jednotka ${druhSlovy[a.druh]}, ${b.text} jednotka ${druhSlovy[b.druh]}.`);
}

/** Vysvětlení, proč je schod u obsahu 100 a u objemu 1 000 (pro první schod řady). */
function procSchod(rada: Jednotka[]): string {
  for (let i = 0; i + 1 < rada.length; i++) {
    const a = rada[i].id;
    const b = rada[i + 1].id;
    if (/^(m|dm|cm)2$/.test(a)) return ` U obsahu je schod 100: třeba 1 ${rada[i].text} je čtverec se stranou 10 ${rada[i + 1].text.replace('²', '')}, a ten má $10 \\cdot 10 = 100$ ${rada[i + 1].text}.`;
    if (/^(m|dm|cm)3$/.test(a) && /3$/.test(b)) return ` U objemu je schod 1 000: třeba 1 ${rada[i].text} je krychle s hranou 10 ${rada[i + 1].text.replace('³', '')}, a ta má $10 \\cdot 10 \\cdot 10 = 1\\,000$ ${rada[i + 1].text}.`;
    if (a === 'ha' || a === 'a') return ' Hektar je čtverec 100 m × 100 m, ar čtverec 10 m × 10 m.';
  }
  return '';
}

/** Převodní vztah 1 větší = k menší s řadou schodů: 1 km = 1 000 m = 10 000 dm. */
function vztahPoSchodech(vetsi: Jednotka, mensi: Jednotka): { k: R; krok: Krok } {
  const rada = schody(vetsi, mensi);
  if (!rada) throw new ChybaJ(`Mezi ${vetsi.text} a ${mensi.text} neznám převodní vztah.`);
  const k = delR(vetsi.f, mensi.f);
  const clenove = rada.map((j) => texU(delR(vetsi.f, j.f), j));
  const latex = `1\\ ${vetsi.tex} = ${clenove.slice(1).join(' = ')}`;
  let popis: string;
  if (rada.length === 2) popis = `Jednotka ${vetsi.text} je větší než ${mensi.text}. Převodní vztah:`;
  else popis = `Jednotka ${vetsi.text} je větší než ${mensi.text}. Převodní vztah zjistíš po schodech od ${vetsi.text} k ${mensi.text}:`;
  if (rada.some((j) => j.id === 'l') && rada.some((j) => /3$/.test(j.id))) popis += ' Pamatuj, že $1\\ \\text{l} = 1\\ \\text{dm}^3$ a $1\\ \\text{ml} = 1\\ \\text{cm}^3$.';
  popis += procSchod(rada);
  return { k, krok: { popis, latex } };
}

/** Výpočet: násobení nebo dělení převodním číslem, s posunem desetinné čárky. */
function vypocet(x: R, k: R, nasob: boolean): { v: R; krok: Krok } {
  const n = rad10(k);
  const v = nasob ? kratR(x, k) : delR(x, k);
  const posun = n !== null && n > 0 ? ` Desetinná čárka se posune o ${mist(n)} ${nasob ? 'doprava' : 'doleva'}.` : '';
  const popis = nasob
    ? `Převádíš na menší jednotku, a tak vyjde větší číslo: násob ${textR(k)}.${posun}`
    : `Převádíš na větší jednotku, a tak vyjde menší číslo: vyděl ${textR(k)}.${posun}`;
  return { v, krok: { popis, latex: `${texR(x)} ${nasob ? '\\cdot' : ':'} ${texR(k)} = ${texR(v)}` } };
}

/** Převod mezi jednotkami stejné soustavy (u litrů a dm³ i přes rovnost 1 l = 1 dm³). */
function prevodMetricky(x: R, z: Jednotka, na: Jednotka): { v: R; kroky: Krok[] } {
  if (z.id === na.id) return { v: x, kroky: [] };
  if (porovnejR(z.f, na.f) === 0) {
    return { v: x, kroky: [{ popis: `Jednotky ${z.text} a ${na.text} jsou stejně velké, číslo se nemění:`, latex: `1\\ ${z.tex} = 1\\ ${na.tex}` }] };
  }
  const vetsi = porovnejR(z.f, na.f) > 0;
  const { k, krok } = vetsi ? vztahPoSchodech(z, na) : vztahPoSchodech(na, z);
  const vy = vypocet(x, k, vetsi);
  return { v: vy.v, kroky: [krok, vy.krok] };
}

/** Převod s anglickou jednotkou: přes definici (1 in = 2,54 cm) a případně metrický převod. */
function prevodAnglicky(x: R, z: Jednotka, na: Jednotka): { v: R; kroky: Krok[] } {
  if (z.anglicka && na.anglicka) return prevodMetricky(x, z, na);
  const angl = z.anglicka ? z : na;
  const metr = z.anglicka ? na : z;
  const [d, mid] = DEFINICE[angl.id];
  const m = jednotka(mid);
  const kroky: Krok[] = [];
  if (z.anglicka) {
    // x anglických → metrická jednotka definice → cílová metrická
    const v1 = kratR(x, d);
    kroky.push({ popis: `Převodní vztah: 1 ${angl.nazev} je přesně ${textU(d, m)}.`, latex: `1\\ ${angl.tex} = ${texU(d, m)}` });
    kroky.push({ popis: `${textR(x)} ${angl.text} je ${textR(x)}krát víc:`, latex: `${texR(x)} \\cdot ${texR(d)} = ${texR(v1)}` });
    if (m.id === metr.id) return { v: v1, kroky };
    const dal = prevodMetricky(v1, m, metr);
    kroky.push({ popis: `Teď převeď ${textU(v1, m)} na ${metr.text}.`, latex: `${texU(v1, m)} = \\;?\\ ${metr.tex}` }, ...dal.kroky);
    return { v: dal.v, kroky };
  }
  // metrická → jednotka definice → anglická
  let x1 = x;
  if (m.id !== metr.id) {
    const pred = prevodMetricky(x, metr, m);
    kroky.push({ popis: `Nejdřív převeď ${textU(x, metr)} na ${m.text}, protože převodní vztah je v ${m.text}.`, latex: `${texU(x, metr)} = \\;?\\ ${m.tex}` }, ...pred.kroky);
    x1 = pred.v;
  }
  const v = delR(x1, d);
  const kolik = { in: 'palců', ft: 'stop', yd: 'yardů', mi: 'mil' }[angl.id];
  kroky.push({ popis: `Převodní vztah: 1 ${angl.nazev} je přesně ${textU(d, m)}. Kolik ${kolik} je ${textU(x1, m)}, zjistíš dělením:`, latex: `1\\ ${angl.tex} = ${texU(d, m)}` });
  kroky.push({ popis: 'Vyděl:', latex: hezke(v) ? `${texR(x1)} : ${texR(d)} = ${texR(v)}` : `${texR(x1)} : ${texR(d)} \\doteq ${texR(zaokrouhli(v, 2))}` });
  return { v, kroky };
}

/** Převod údaje na jinou jednotku stejné veličiny. */
export function prevodPostup(x: R, z: Jednotka, na: Jednotka): ReseniJ {
  zkontrolujDruh(z, na);
  const zadaniTex = texU(x, z);
  const res = z.anglicka || na.anglicka ? prevodAnglicky(x, z, na) : prevodMetricky(x, z, na);
  const kroky = res.kroky.length ? res.kroky : [{ popis: 'Jednotka je stejná, číslo se nemění.' }];
  if (!hezke(res.v)) {
    const p = zaokrouhli(res.v, 2);
    if (!kroky.some((k) => k.latex?.includes('\\doteq'))) kroky.push({ popis: 'Výsledek nemá krátký desetinný zápis, zaokrouhli ho na setiny.' });
    return { zadaniTex, kroky, zaverTex: `${zadaniTex} \\doteq ${texU(p, na)}`, vysl: p, jednotka: na, priblizne: true };
  }
  return { zadaniTex, kroky, zaverTex: `${zadaniTex} = ${texU(res.v, na)}`, vysl: res.v, jednotka: na };
}

/** Složený údaj (2 m 35 cm) na jednu jednotku. */
export function slozenyPostup(casti: Udaj[], na: Jednotka): ReseniJ {
  for (const c of casti) zkontrolujDruh(c.j, na);
  const zadaniTex = casti.map((c) => texU(c.x, c.j)).join('\\ ');
  const kroky: Krok[] = [{ popis: `Každou část převeď na ${na.text} a pak je sečti.` }];
  const hodnoty: R[] = [];
  for (const c of casti) {
    const p = prevodPostup(c.x, c.j, na);
    if (p.priblizne) throw new ChybaJ('Tenhle převod nevychází přesně.');
    hodnoty.push(p.vysl!);
    if (c.j.id === na.id) kroky.push({ popis: `${textU(c.x, c.j)} už ${c.x.c === 1n && c.x.j === 1n ? 'je' : 'jsou'} v ${na.text}.` });
    else {
      const k = delR(c.j.f, na.f);
      const vetsi = porovnejR(k, r(1)) > 0;
      kroky.push({
        popis: vetsi ? `$1\\ ${c.j.tex} = ${texU(k, na)}$, takže násob ${textR(k)}:` : `$1\\ ${na.tex} = ${texU(delR(r(1), k), c.j)}$, takže vyděl ${textR(delR(r(1), k))}:`,
        latex: `${texU(c.x, c.j)} = ${texU(p.vysl!, na)}`,
      });
    }
  }
  const v = hodnoty.reduce(plusR);
  kroky.push({ popis: 'Sečti:', latex: `${hodnoty.map(texR).join(' + ')} = ${texR(v)}` });
  return { zadaniTex, kroky, zaverTex: `${zadaniTex} = ${texU(v, na)}`, vysl: v, jednotka: na };
}

/** Údaj v jedné jednotce rozloží na dvě: 2,35 m = 2 m 35 cm. */
export function rozlozPostup(x: R, z: Jednotka, vetsi: Jednotka, mensi: Jednotka): ReseniJ {
  zkontrolujDruh(z, vetsi);
  zkontrolujDruh(z, mensi);
  if (porovnejR(vetsi.f, mensi.f) <= 0) throw new ChybaJ('První jednotka musí být větší než druhá.');
  if (x.c < 0n) throw new ChybaJ('Rozložit jde jen kladný údaj.');
  const zadaniTex = texU(x, z);
  const kroky: Krok[] = [];
  const vV = delR(kratR(x, z.f), vetsi.f);
  if (z.id !== vetsi.id) {
    const p = prevodPostup(x, z, vetsi);
    kroky.push({ popis: `Nejdřív převeď celý údaj na ${vetsi.text}.` }, ...p.kroky);
  }
  const cele = r(vV.c / vV.j);
  const zbytek = minusR(vV, cele);
  const k = delR(vetsi.f, mensi.f);
  const vM = kratR(zbytek, k);
  kroky.push({ popis: `Celých ${vetsi.text} je ${textR(cele)}. Zbývá ${textU(zbytek, vetsi)}, převeď ho na ${mensi.text} ($1\\ ${vetsi.tex} = ${texU(k, mensi)}$):`, latex: `${texR(zbytek)} \\cdot ${texR(k)} = ${texR(vM)}` });
  const rozklad = [
    { x: cele, j: vetsi },
    { x: vM, j: mensi },
  ];
  return { zadaniTex, kroky, zaverTex: `${zadaniTex} = ${texU(cele, vetsi)}\\ ${texU(vM, mensi)}`, rozklad, vysl: vM, jednotka: mensi };
}

/** Porovnání dvou údajů: převede je na menší z obou jednotek. */
export function porovnejPostup(a: Udaj, b: Udaj): ReseniJ {
  zkontrolujDruh(a.j, b.j);
  const na = porovnejR(a.j.f, b.j.f) <= 0 ? a.j : b.j;
  const zadaniTex = `${texU(a.x, a.j)} \\ ? \\ ${texU(b.x, b.j)}`;
  const kroky: Krok[] = [];
  const hod: R[] = [];
  for (const u of [a, b]) {
    if (u.j.id === na.id) {
      hod.push(u.x);
      continue;
    }
    const p = prevodPostup(u.x, u.j, na);
    if (p.priblizne) throw new ChybaJ('Tenhle převod nevychází přesně.');
    hod.push(p.vysl!);
    kroky.push({ popis: `Údaje porovnáš, až budou ve stejné jednotce. Převeď ${textU(u.x, u.j)} na ${na.text}:`, latex: `${texU(u.x, u.j)} = ${texU(p.vysl!, na)}` });
  }
  if (!kroky.length) kroky.push({ popis: 'Oba údaje jsou ve stejné jednotce, stačí porovnat čísla.' });
  const s = porovnejR(hod[0], hod[1]);
  const znak = s < 0 ? '<' : s > 0 ? '>' : '=';
  kroky.push({ popis: 'Porovnej čísla:', latex: `${texU(hod[0], na)} ${znak} ${texU(hod[1], na)}` });
  return { zadaniTex, kroky, zaverTex: `${texU(a.x, a.j)} ${znak} ${texU(b.x, b.j)}`, znak };
}

export type OpJ = '+' | '-';

/** Součet nebo rozdíl údajů v různých jednotkách, výsledek v jednotce na. */
export function operacePostup(a: Udaj, op: OpJ, b: Udaj, na: Jednotka): ReseniJ {
  zkontrolujDruh(a.j, b.j);
  zkontrolujDruh(a.j, na);
  const zadaniTex = `${texU(a.x, a.j)} ${op} ${texU(b.x, b.j)}`;
  const kroky: Krok[] = [{ popis: `Sčítat a odčítat můžeš jen údaje ve stejné jednotce. Převeď oba na ${na.text}.` }];
  const hod: R[] = [];
  for (const u of [a, b]) {
    if (u.j.id === na.id) {
      hod.push(u.x);
      continue;
    }
    const p = prevodPostup(u.x, u.j, na);
    if (p.priblizne) throw new ChybaJ('Tenhle převod nevychází přesně.');
    hod.push(p.vysl!);
    kroky.push({ popis: `Převeď ${textU(u.x, u.j)} na ${na.text}:`, latex: `${texU(u.x, u.j)} = ${texU(p.vysl!, na)}` });
  }
  const v = op === '+' ? plusR(hod[0], hod[1]) : minusR(hod[0], hod[1]);
  kroky.push({ popis: op === '+' ? 'Sečti:' : 'Odečti:', latex: `${texR(hod[0])} ${op} ${texR(hod[1])} = ${texR(v)}` });
  return { zadaniTex, kroky, zaverTex: `${zadaniTex} = ${texU(v, na)}`, vysl: v, jednotka: na };
}

// ---------------------------------------------------------------------------
// Stupnice

export type Nastroj = 'pravitko' | 'teplomer' | 'valec' | 'vaha' | 'uhlomer' | 'obecna';

/** Stupnice měřidla: hodnoty jsou desetinná čísla zapsaná s tečkou („0.2“). */
export interface StupniceZadani {
  nastroj: Nastroj;
  /** hodnota první (popsané) čárky */
  od: string;
  /** hodnota jednoho dílku */
  dilek: string;
  /** počet dílků celé stupnice */
  dilku: number;
  /** popsaná je každá kolikátá čárka */
  popis: number;
  /** co ukazuje ručička, hladina, rameno úhlu */
  hodnota: string;
  /** jednotka v textu: cm, °C, ml, g, ° */
  jednotka: string;
}

export const NASTROJE: Record<Nastroj, string> = {
  pravitko: 'pravítko',
  teplomer: 'teploměr',
  valec: 'odměrný válec',
  vaha: 'váha',
  uhlomer: 'úhloměr',
  obecna: 'stupnice',
};

const cislo = (s: string): R => {
  const x = prectiCislo(s);
  if (!x) throw new ChybaJ(`Číslu „${s}“ nerozumím.`);
  return x;
};

/** Jednotka v LaTeXu za číslem: \ \text{cm}, ^\circ, \ {}^\circ\text{C}. */
export function texJednotkyStupnice(j: string): string {
  return j === '°' ? '\\text{°}' : `\\ \\text{${j}}`;
}

/** Záporné číslo v závorce, aby šlo odečítat: (−10). */
const texZ = (x: R) => (x.c < 0n ? `(${texR(x)})` : texR(x));

/** Popsané hodnoty stupnice. */
export function popsaneHodnoty(s: StupniceZadani): R[] {
  const od = cislo(s.od);
  const d = cislo(s.dilek);
  const out: R[] = [];
  for (let i = 0; i <= s.dilku; i += s.popis) out.push(plusR(od, kratR(d, r(i))));
  return out;
}

/** Kontrola zadání stupnice: hodnota leží na stupnici, na čárce nebo uprostřed mezi čárkami. */
export function kontrolaStupnice(s: StupniceZadani): { k: R } {
  const od = cislo(s.od);
  const d = cislo(s.dilek);
  const k = delR(minusR(cislo(s.hodnota), od), d);
  if (porovnejR(k, r(0)) < 0 || porovnejR(k, r(s.dilku)) > 0) throw new ChybaJ('Hodnota leží mimo stupnici.');
  if (k.j !== 1n && k.j !== 2n) throw new ChybaJ('Hodnota musí ležet na čárce, nebo uprostřed mezi dvěma čárkami.');
  if (s.dilku % s.popis !== 0) throw new ChybaJ('Stupnice musí končit popsanou čárkou.');
  return { k };
}

/** Čtení hodnoty ze stupnice: hodnota dílku, počet dílků od popsané čárky, výsledek. */
export function cteniPostup(s: StupniceZadani, jenDilek = false): ReseniJ {
  const { k } = kontrolaStupnice(s);
  const od = cislo(s.od);
  const d = cislo(s.dilek);
  const jt = texJednotkyStupnice(s.jednotka);
  // sousední popsané hodnoty kolem ukazatele (u konce stupnice ty poslední dvě)
  let i = Number(k.c / k.j / BigInt(s.popis)) * s.popis;
  if (i >= s.dilku) i = s.dilku - s.popis;
  const A = plusR(od, kratR(d, r(i)));
  const B = plusR(A, kratR(d, r(s.popis)));
  const zadaniTex = jenDilek ? `\\text{hodnota dílku}` : `\\text{${NASTROJE[s.nastroj]} ukazuje}`;
  const kroky: Krok[] = [
    {
      popis: `Najdi dvě sousední popsané hodnoty, třeba ${textR(A)} a ${textR(B)}. Spočítej dílky mezi nimi: je jich ${s.popis}. Rozdíl hodnot vyděl počtem dílků, to je hodnota jednoho dílku:`,
      latex: `(${texR(B)} - ${texZ(A)}) : ${s.popis} = ${texR(d)}`,
    },
  ];
  if (jenDilek) return { zadaniTex, kroky, zaverTex: `(${texR(B)} - ${texZ(A)}) : ${s.popis} = ${texR(d)}${jt}`, vysl: d };
  const kk = minusR(k, r(i));
  const v = cislo(s.hodnota);
  const pul = kk.j === 2n;
  const kText = pul ? (kk.c === 1n ? 'půl dílku' : `${textR(r(kk.c / 2n))} a půl dílku`) : `${textR(kk)} ${kk.c === 1n ? 'dílek' : kk.c <= 4n && kk.c > 1n ? 'dílky' : 'dílků'}`;
  kroky.push({
    popis: pul
      ? `Ukazatel je ${kText} za čárkou s hodnotou ${textR(A)}, tedy mezi dvěma čárkami, přesně uprostřed. Půl dílku je ${textR(kratR(d, r(1, 2)))}. Přičti:`
      : `Ukazatel je ${kText} za čárkou s hodnotou ${textR(A)}. Přičti hodnotu těch dílků:`,
    latex: `${texR(A)} + ${texR(kk)} \\cdot ${texR(d)} = ${texR(v)}`,
  });
  return { zadaniTex, kroky, zaverTex: `${texR(A)} + ${texR(kk)} \\cdot ${texR(d)} = ${texR(v)}${jt}`, vysl: v };
}

// ---------------------------------------------------------------------------
// Zadání pro texty a kalkulačku

export type ZadaniJ =
  /** převod, např. {{ typ: 'prevod', x: '3,5 km', na: 'cm' }} */
  | { typ: 'prevod'; x: string; na: string }
  /** složený údaj na jednu jednotku, např. {{ typ: 'slozeny', x: '2 m 35 cm', na: 'cm' }} */
  | { typ: 'slozeny'; x: string; na: string }
  /** rozklad na dvě jednotky, např. {{ typ: 'rozloz', x: '2,35 m', na: ['m', 'cm'] }} */
  | { typ: 'rozloz'; x: string; na: [string, string] }
  /** porovnání dvou údajů */
  | { typ: 'porovnej'; a: string; b: string }
  /** součet či rozdíl údajů */
  | { typ: 'operace'; a: string; op: OpJ; b: string; na: string }
  /** čtení stupnice; jenDilek: jen hodnota dílku */
  | { typ: 'stupnice'; s: StupniceZadani; jenDilek?: boolean };

export function udajZVstupu(s: string): Udaj {
  const u = prectiUdaj(s);
  if (!u) throw new ChybaJ(`Údaji „${s}“ nerozumím. Piš číslo a jednotku, třeba 3,5 km, 250 cm2 nebo 1,5 l.`);
  return u;
}

export function jednotkaZVstupu(s: string): Jednotka {
  const j = prectiJednotku(s);
  if (!j) throw new ChybaJ(`Jednotku „${s}“ neznám.`);
  return j;
}

export function resJ(z: ZadaniJ): { r: ReseniJ; titulek: string[]; stupnice?: StupniceZadani } {
  switch (z.typ) {
    case 'prevod': {
      const u = udajZVstupu(z.x);
      const na = jednotkaZVstupu(z.na);
      const res = prevodPostup(u.x, u.j, na);
      return { r: res, titulek: ['převeď ', res.zadaniTex, ` na ${na.text}`] };
    }
    case 'slozeny': {
      const c = prectiSlozeny(z.x);
      if (!c) throw new ChybaJ(`Údaji „${z.x}“ nerozumím. Piš třeba 2 m 35 cm.`);
      const na = jednotkaZVstupu(z.na);
      const res = slozenyPostup(c, na);
      return { r: res, titulek: ['převeď ', res.zadaniTex, ` na ${na.text}`] };
    }
    case 'rozloz': {
      const u = udajZVstupu(z.x);
      const res = rozlozPostup(u.x, u.j, jednotkaZVstupu(z.na[0]), jednotkaZVstupu(z.na[1]));
      return { r: res, titulek: ['zapiš ', res.zadaniTex, ` v ${jednotka(res.rozklad![0].j.id).text} a ${res.rozklad![1].j.text}`] };
    }
    case 'porovnej': {
      const res = porovnejPostup(udajZVstupu(z.a), udajZVstupu(z.b));
      return { r: res, titulek: ['porovnej ', res.zadaniTex.replace('\\ ? \\', '\\ \\square \\')] };
    }
    case 'operace': {
      const na = jednotkaZVstupu(z.na);
      const res = operacePostup(udajZVstupu(z.a), z.op, udajZVstupu(z.b), na);
      return { r: res, titulek: ['', res.zadaniTex, ` v ${na.text}`] };
    }
    case 'stupnice': {
      const res = cteniPostup(z.s, z.jenDilek);
      return { r: res, titulek: [z.jenDilek ? `hodnota jednoho dílku (${NASTROJE[z.s.nastroj]})` : `co ukazuje ${NASTROJE[z.s.nastroj]}?`], stupnice: z.s };
    }
  }
}

/** Náhled vstupu žáka v LaTeXu: číslo, nebo číslo s jednotkou. */
export function nahledJ(s: string): string | null {
  const x = prectiCislo(s);
  if (x) return texR(x);
  const u = prectiUdaj(s);
  if (u) return texU(u.x, u.j);
  const c = prectiSlozeny(s);
  if (c) return c.map((x) => texU(x.x, x.j)).join('\\ ');
  return null;
}
