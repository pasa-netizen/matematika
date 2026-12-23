// Úhel (téma 2.27): velikost ve stupních, minutách a vteřinách, převody, sčítání, odčítání,
// násobení a dělení přirozeným číslem, druhy úhlů podle velikosti, čtení úhloměru, dvojice úhlů
// (vedlejší, vrcholové, souhlasné, střídavé) a úhel hodinových ručiček. Úhel se počítá jako celý
// počet vteřin (1° = 3 600″), takže všechny výpočty jsou přesné.
//
// Pojmy, vztahy a postupy ověřeny z více zdrojů, které se shodují:
//   - RVP ZV 2025, MAT-MAT-003-ZV9-007: Na cestě „Rozpozná a pojmenuje typy úhlů (nulový, ostrý,
//     pravý, tupý, přímý, nekonvexní, plný).“ (ilustrativní úloha: „Ve 3:00 svírají hodinové
//     ručičky pravý úhel. Ve který jiný čas ručičky svírají pravý úhel? A) 3:15 B) 3:45 C) 9:00
//     D) 9:45“), Splněno „Používá k řešení úloh vztahy mezi úhly svíranými dvěma různoběžkami,
//     případně úhly, které vzniknou, pokud příčka protne dvě rovnoběžky.“; MAT-MAT-002-ZV9-004,
//     Na začátku „Přečte hodnoty ze stupnice na různých měřicích nástrojích (včetně úhloměru).“;
//   - 1. ZŠ Lovosice, 6. ročník, Úhel a jeho vlastnosti (učební text): úhel je „část roviny
//     ohraničená dvěma polopřímkami se společným počátkem“, ramena, vrchol, „prostřední písmeno
//     označuje vždy vrchol úhlu“; 1° je 1/180 přímého úhlu, „1° = 60´“, „1´ = 60´´“; 420′ = 7°,
//     130′ = 2°10′, 56°87′ = 57°27′, 11°510″ = 11°8′30″; 64°29′ + 110°14′ = 174°43′,
//     72°53′ + 29°34′ = 102°27′ (minuty nad 60 „převedeme … na stupně a minuty“),
//     115° − 20°15′ = 94°45′, 45°25′ − 10°50′ = 34°35′ (35°25′ = 34°85′), 115°47′ · 3 = 347°21′,
//     129°24′ : 4 = 32°21′ (129°24′ = 128°84′); 0,1° = 6′, 0,25° = 15′, 0,5° = 30′, 0,75° = 45′,
//     23,5° = 23°30′; tabulka druhů: nulový = 0°, ostrý 0°–90°, pravý = 90°, tupý 90°–180°,
//     přímý = 180°, nekonvexní 180°–360°, plný = 360°; vedlejší úhly „mají jedno rameno splývající
//     a zbývající ramena … jsou navzájem polopřímky opačné“, „Součet velikostí dvojice vedlejších
//     úhlů je 180°“ (135° → 45°); vrcholové úhly „mají společný vrchol a … ramena jsou navzájem
//     opačné polopřímky“, „Vrcholové úhly jsou shodné.“; přímky a, b rovnoběžné protnuté přímkou c:
//     „Úhly souhlasné jsou shodné.“, „Úhly střídavé jsou shodné.“ (souhlasný 110° → vedlejší 70°);
//     úlohy o úhlu hodinových ručiček v 3.00, 12.00, 15.00, 17.30, 18.15, 19.01, 20.45, 24.00;
//   - Vydavatelství TAKTIK, Matematika – geometrie 6, pracovní sešit (2020), shrnutí učiva:
//     „1° = 60' = 3 600"“, „1' = 60"“, ostrý 0° < α < 90°, tupý 90° < γ < 180°, nekonvexní
//     180° < λ < 360°, „součet velikostí vedlejších úhlů je vždy roven 180°“, vrcholové „jsou
//     shodné“, souhlasné a střídavé úhly: „pokud dvě rovnoběžky protíná různoběžná přímka, mají
//     vyznačené úhly stejnou velikost“; odčítání: „pokud je v menšenci menší počet minut než
//     v menšiteli, „půjčíme“ si 1° = 60'“: 70°21' − 13°48' = 69°81' − 13°48' = 56°33';
//   - Wikipedie (cs): Úhel (ramena a vrchol, zápis ∠AVB s vrcholem uprostřed, nulový α = 0°,
//     ostrý 0° < α < 90°, pravý 90°, tupý 90° < α < 180°, přímý 180°, konkávní 180° < α < 360°,
//     plný 360°; „1° = 60′“, „1′ = 60′′“; vedlejší úhly „Součet vedlejších úhlů je přímý úhel.“,
//     „Vrcholové úhly jsou shodné.“, „Souhlasné úhly jsou shodné.“, „Střídavé úhly jsou shodné.“),
//     Stupeň (úhel) („1° = 60′ = 3600″“), Úhloměr (stupnice, plný kruh je 360°);
//   - poradte.cz, Sčítání a odčítání stupňů a minut: stupně a minuty „připodobnit k hodinám“,
//     180° − (90° + 39°17') = 50°43', 180° − (84°55' + 39°17') = 55°48';
//   - Open University (OpenLearn), How to measure an angle: střed úhloměru na vrchol, jedno rameno
//     na nulu, číst tam, kde druhé rameno protne stupnici; nekonvexní úhel: změřit vnitřní úhel
//     a odečíst od 360°; Math is Fun, Using a Protractor: „two sets of numbers going in opposite
//     directions“, „Be careful which one you use!“, kontrola „bigger or smaller than 90°?“;
//   - Wikipedia (en): Clock angle problem: minutová ručička 6° za minutu, hodinová 0,5° za minutu
//     (30° za hodinu), úhel |0,5° · (60H − 11M)|, nad 180° odečíst od 360° (2:20 → 50°,
//     10:16 → 148°).
// Výsledky testy porovnávají s příklady ze zdrojů (uhly.test.ts).

import type { Krok } from './zlomky.ts';
import type { Hodnoceni } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';
import { r, texR, textR } from './mocniny-deseti.ts';

export class ChybaU extends Error {}

const $ = (t: string) => `$${t}$`;
export const STUPEN = 3600;
export const MINUTA = 60;

// ---------------------------------------------------------------------------
// Zápis úhlu

/** Úhel ve vteřinách rozložený na stupně, minuty a vteřiny. */
export const rozloz = (s: number) => ({ d: Math.floor(s / STUPEN), m: Math.floor((s % STUPEN) / MINUTA), v: s % MINUTA });

/** Stupně, minuty a vteřiny v LaTeXu, i nenormované (101° 87′); nulové části se vynechají. */
export function texDMV(d: number, m = 0, v = 0, vzdyStupne = false): string {
  const casti: string[] = [];
  if (d || vzdyStupne || (!m && !v)) casti.push(`${d}^\\circ`);
  if (m) casti.push(`${m}'`);
  if (v) casti.push(`${v}''`);
  return casti.join('\\,');
}

/** Úhel (ve vteřinách) v LaTeXu: 37^\circ\,25'. */
export const texU = (s: number) => {
  const { d, m, v } = rozloz(s);
  return texDMV(d, m, v);
};

/** Úhel do věty: „37° 25′“. */
export const textU = (s: number) => {
  const { d, m, v } = rozloz(s);
  const casti: string[] = [];
  if (d || (!m && !v)) casti.push(`${d}°`);
  if (m) casti.push(`${m}′`);
  if (v) casti.push(`${v}″`);
  return casti.join(' ');
};

/** Úhel ve stupních desetinným číslem (když je konečné), jinak null: 12,75°. */
export function desStupne(s: number): string | null {
  const t = texR(r(s, STUPEN));
  return t.includes('frac') ? null : t;
}

/** Úhel jako desetinné číslo do věty: „12,75“. */
export const textDes = (s: number) => textR(r(s, STUPEN));

export type ZapisUhlu = 'stupne' | 'minuty' | 'vteriny' | 'desetinne' | 'dmv';

export interface PrectenyUhel {
  /** velikost ve vteřinách (u desetinných stupňů nemusí být celé číslo) */
  s: number;
  zapis: ZapisUhlu;
  /** minuty i vteřiny menší než 60 */
  normovany: boolean;
  /** jak žák úhel napsal (do náhledu) */
  tex: string;
}

/**
 * Úhel ze zápisu: „37° 25'“, „37°25′“, „37 25“ (stupně, mezera, minuty), „2245'“, „23,5°“,
 * „11° 8′ 30″“; číslo bez značky je ve stupních (s cisloJe 'minuty' v minutách).
 */
export function prectiUhel(vstup: string, cisloJe: 'stupne' | 'minuty' = 'stupne'): PrectenyUhel | null {
  const t = vstup
    .trim()
    .replace(/[´’′`‘]/g, "'")
    .replace(/[″“”"]|''/g, '"')
    .replace(/\s*(stupňů|stupně|stupeň|st\.?)(?=\s|$)/g, '°')
    .replace(/\s*(minut|minuty|minuta|min\.?)(?=\s|$)/g, "'")
    .replace(/\s+/g, ' ');
  if (!t) return null;
  // desetinné stupně
  let m = t.match(/^(\d+)[,.](\d+)\s*°?$/);
  if (m) {
    const s = (Number(m[1]) + Number(`0.${m[2]}`)) * STUPEN;
    return { s: Math.round(s * 1e6) / 1e6, zapis: 'desetinne', normovany: true, tex: `${m[1]}{,}${m[2]}^\\circ` };
  }
  // stupně, minuty a vteřiny se značkami
  m = t.match(/^(?:(\d+)\s*°)?\s*(?:(\d+)\s*')?\s*(?:(\d+)\s*")?$/);
  if (m && (m[1] || m[2] || m[3])) {
    const [d, mi, v] = [Number(m[1] ?? 0), Number(m[2] ?? 0), Number(m[3] ?? 0)];
    const zapis: ZapisUhlu = m[1] ? (m[2] || m[3] ? 'dmv' : 'stupne') : m[2] ? (m[3] ? 'dmv' : 'minuty') : 'vteriny';
    return { s: d * STUPEN + mi * MINUTA + v, zapis, normovany: mi < 60 && v < 60, tex: texDMV(d, mi, v, !!m[1]) };
  }
  // „37 25“: stupně a minuty bez značek
  m = t.match(/^(\d+) (\d{1,2})$/);
  if (m && cisloJe === 'stupne') {
    const [d, mi] = [Number(m[1]), Number(m[2])];
    return { s: d * STUPEN + mi * MINUTA, zapis: 'dmv', normovany: mi < 60, tex: texDMV(d, mi, 0, true) };
  }
  // samotné číslo
  m = t.match(/^(\d+)$/);
  if (m) {
    const n = Number(m[1]);
    return cisloJe === 'minuty' ? { s: n * MINUTA, zapis: 'minuty', normovany: true, tex: `${n}'` } : { s: n * STUPEN, zapis: 'stupne', normovany: true, tex: `${n}^\\circ` };
  }
  return null;
}

/** Úhel ze zadání (celý počet vteřin), jinak chyba. */
export function uhel(vstup: string): number {
  const p = prectiUhel(vstup);
  if (!p) throw new ChybaU(`Tomuhle zápisu úhlu nerozumím: „${vstup}“. Piš třeba 37° 25' nebo 37 25.`);
  if (!Number.isInteger(p.s)) throw new ChybaU(`Úhel ${vstup} nejde zapsat v celých vteřinách.`);
  return p.s;
}

/** Náhled zápisu v poli odpovědi. */
export function nahledUhlu(vstup: string, cisloJe: 'stupne' | 'minuty' = 'stupne'): string | null {
  return prectiUhel(vstup, cisloJe)?.tex ?? null;
}

// ---------------------------------------------------------------------------
// Kontrola odpovědi

/** V jakém tvaru má být odpověď: stupně a minuty (normované), jen minuty, nebo desetinné stupně. */
export type TvarUhlu = 'stupne' | 'minuty' | 'desetinne';

export interface RadaUhlu {
  /** chybná odpověď ve vteřinách */
  s: number;
  zprava: string;
}

const SPRAVNE: Hodnoceni = { stav: 'spravne', zprava: 'Správně!' };
const SPATNE = 'To není správně. Zkus to znovu, nebo si nech poradit.';

export function zkontrolujUhel(spravne: number, tvar: TvarUhlu, vstup: string, rady: RadaUhlu[] = [], zaokrouhleno?: { cele: number; krok: number }): Hodnoceni {
  const p = prectiUhel(vstup, tvar === 'minuty' ? 'minuty' : 'stupne');
  if (!p) {
    return {
      stav: 'neplatne',
      zprava: tvar === 'minuty' ? "Napiš počet minut, třeba 420 nebo 420'." : tvar === 'desetinne' ? 'Napiš desetinné číslo s čárkou, třeba 12,75.' : "Napiš úhel ve stupních a minutách, třeba 37° 25' nebo jen 37 25 (stupně, mezera, minuty).",
    };
  }
  if (Math.abs(p.s - spravne) > 1e-6) {
    const rada = rady.find((x) => Math.abs(x.s - p.s) < 1e-6);
    if (rada) return { stav: 'spatne', zprava: rada.zprava };
    if (zaokrouhleno) {
      const { cele, krok } = zaokrouhleno;
      const naco = krok === STUPEN ? 'na celé stupně' : krok === STUPEN / 10 ? 'na desetiny stupně' : 'na minuty';
      if (Math.abs(p.s % krok) > 1e-6 && Math.abs(p.s - cele) <= krok / 10) return { stav: 'zkratit', zprava: `Hodnota sedí, ale úhel ještě zaokrouhli ${naco}.` };
      if (Math.abs(p.s - spravne) <= krok * 1.0001) return { stav: 'spatne', zprava: `Jsi blízko, ale zaokrouhlení ${naco} nesedí. Zkontroluj první číslici, kterou vynecháváš.` };
    }
    return { stav: 'spatne', zprava: SPATNE };
  }
  if (tvar === 'minuty') {
    return p.zapis === 'minuty' ? SPRAVNE : { stav: 'zkratit', zprava: 'Hodnota sedí, ale napiš ji jen v minutách: 1° = 60′.' };
  }
  if (tvar === 'desetinne') {
    return p.zapis === 'desetinne' || p.zapis === 'stupne' ? SPRAVNE : { stav: 'zkratit', zprava: 'Hodnota sedí, ale napiš ji desetinným číslem ve stupních, třeba 12,75.' };
  }
  if (!p.normovany) return { stav: 'zkratit', zprava: 'Hodnota sedí, ale minut (vteřin) nesmí být 60 a víc. Převeď 60′ na 1°.' };
  if (p.zapis === 'desetinne' && spravne % STUPEN !== 0) return { stav: 'zkratit', zprava: 'Hodnota sedí, ale napiš ji ve stupních a minutách: 0,5° = 30′.' };
  if ((p.zapis === 'minuty' || p.zapis === 'vteriny') && spravne >= (p.zapis === 'minuty' ? STUPEN : MINUTA)) return { stav: 'zkratit', zprava: 'Hodnota sedí, ale napiš ji ve stupních a minutách: 60′ = 1°.' };
  return SPRAVNE;
}

// ---------------------------------------------------------------------------
// Postupy

export interface ReseniU extends ReseniZobrazeni {
  zadaniTex: string;
  /** výsledek ve vteřinách (u druhu úhlu velikost) */
  vysl: number;
}

/** Dva výpočty pod sebou (na telefonu by se vedle sebe nevešly). */
const pod = (casti: string[]) => {
  const c = casti.filter(Boolean);
  return c.length < 2 ? c[0] : `\\begin{gathered} ${c.join(' \\\\ ')} \\end{gathered}`;
};

/** Celočíselné dělení se zbytkem ve tvaru, který ověřovač umí: 130 : 60 = 2 (zb. 10). */
const zbytek = (a: number, b: number) => `${a} : ${b} = ${Math.floor(a / b)}\\ (\\text{zb. } ${a % b})`;

/** Převede nenormované stupně, minuty a vteřiny na normované; kroky popisují převod. */
function normujKroky(d: number, m: number, v: number): Krok[] {
  const kroky: Krok[] = [];
  if (v >= 60) {
    const q = Math.floor(v / 60);
    const puv = texDMV(d, m, v, true);
    kroky.push({ popis: v === 60 ? `Vteřin je přesně 60, to je jedna minuta ($1' = 60''$):` : `Vteřin je ${v}, to je víc než 60. Převeď je na minuty a vteřiny ($1' = 60''$):`, latex: pod([zbytek(v, 60), `${v}'' = ${texDMV(0, q, v % 60)}`]) });
    m += q;
    v %= 60;
    kroky.push({ popis: 'Přičti k minutám:', latex: `${puv} = ${texDMV(d, m, v, true)}` });
  }
  if (m >= 60) {
    const q = Math.floor(m / 60);
    kroky.push({
      popis: m === 60 ? `Minut je přesně 60, to je jeden stupeň ($1^\\circ = 60'$):` : `Minut je ${m}, to je víc než 60. Převeď je na stupně a minuty ($1^\\circ = 60'$):`,
      latex: m === 60 ? `60' = 1^\\circ` : m < 120 ? `${m}' = 60' + ${m - 60}' = ${texDMV(1, m - 60, 0, true)}` : pod([zbytek(m, 60), `${m}' = ${texDMV(q, m % 60, 0, true)}`]),
    });
    kroky.push({ popis: 'Přičti ke stupňům:', latex: `${texDMV(d, m, v, true)} = ${texDMV(d + q, m % 60, v, true)}` });
  }
  return kroky;
}

export type CilPrevodu = 'minuty' | 'stupne' | 'desetinne' | 'vteriny';

/** Převod úhlu: na minuty, na stupně a minuty (normovaný tvar), na desetinné stupně, na vteřiny. */
export function prevodPostup(x: string, na: CilPrevodu): ReseniU {
  const p = prectiUhel(x);
  if (!p) throw new ChybaU(`Tomuhle zápisu úhlu nerozumím: „${x}“.`);
  const s = Math.round(p.s);
  const kroky: Krok[] = [];
  const zadaniTex = p.tex;
  if (p.zapis === 'desetinne') {
    if (Math.abs(p.s - s) > 1e-6) throw new ChybaU('Tento úhel nejde zapsat v celých vteřinách. Zkus číslo s méně desetinnými místy.');
    if (na === 'desetinne') throw new ChybaU('Úhel už je zapsaný desetinným číslem.');
    const { d, m, v } = rozloz(s);
    const zl = texR(r(s - d * STUPEN, STUPEN));
    if (s % STUPEN) {
      kroky.push({ popis: `Celé stupně nech být: $${d}^\\circ$. Desetinnou část vynásob 60, protože $1^\\circ = 60'$:`, latex: `${zl}^\\circ = ${zl} \\cdot 60' = ${texR(r((s % STUPEN), MINUTA))}'` });
      if (v) {
        const zm = texR(r(v, MINUTA));
        kroky.push({ popis: 'Minuty nevyšly celé. Desetinnou část minut vynásob 60, protože $1\' = 60\'\'$:', latex: `${zm}' = ${zm} \\cdot 60'' = ${v}''` });
      }
    }
    const vysl = na === 'minuty' ? `${s / MINUTA}'` : na === 'vteriny' ? `${s}''` : texU(s);
    if (na === 'minuty') {
      if (s % MINUTA) throw new ChybaU('Úhel nevyjde v celých minutách. Převeď ho na vteřiny.');
      kroky.push({ popis: 'Převeď na minuty:', latex: `${p.tex} = ${d} \\cdot 60' ${m ? `+ ${m}'` : ''} = ${s / MINUTA}'` });
    }
    if (na === 'vteriny') kroky.push({ popis: 'Převeď na vteřiny ($1^\\circ = 3\\,600\'\'$):', latex: `${p.tex} = ${texDMV(d, m, v, true)} = ${d} \\cdot 3600'' + ${m} \\cdot 60'' + ${v}'' = ${s}''` });
    return { kroky, zadaniTex, zaverTex: `${p.tex} = ${vysl}`, vysl: s };
  }
  const { d, m, v } = rozloz(s);
  if (na === 'minuty') {
    if (s % MINUTA) throw new ChybaU('Úhel s vteřinami nevyjde v celých minutách. Převeď ho na vteřiny.');
    if (p.zapis === 'minuty' && p.normovany) throw new ChybaU('Úhel už je zapsaný v minutách.');
    const puvD = Math.floor(p.s / STUPEN);
    const puvM = (p.s - puvD * STUPEN) / MINUTA;
    kroky.push({
      popis: `Jeden stupeň má 60 minut. ${puvD === 1 ? 'Jeden stupeň je' : `${puvD} stupňů je`} $${puvD} \\cdot 60' = ${puvD * 60}'$${puvM ? `, k tomu přičti ${puvM}′` : ''}:`,
      latex: puvM ? `${p.tex} = ${puvD} \\cdot 60' + ${puvM}' = ${puvD * 60}' + ${puvM}' = ${s / MINUTA}'` : `${p.tex} = ${puvD} \\cdot 60' = ${s / MINUTA}'`,
    });
    return { kroky, zadaniTex, zaverTex: `${p.tex} = ${s / MINUTA}'`, vysl: s };
  }
  if (na === 'vteriny') {
    kroky.push({ popis: 'Jeden stupeň má $60 \\cdot 60 = 3\\,600$ vteřin, jedna minuta 60 vteřin:', latex: `${p.tex} = ${[d ? `${d} \\cdot 3600''` : '', m ? `${m} \\cdot 60''` : '', v ? `${v}''` : ''].filter(Boolean).join(' + ')} = ${s}''` });
    return { kroky, zadaniTex, zaverTex: `${p.tex} = ${s}''`, vysl: s };
  }
  if (na === 'desetinne') {
    if (v) throw new ChybaU('Převod na desetinné stupně umím jen u úhlu ve stupních a minutách.');
    if (!m) throw new ChybaU('Úhel nemá minuty, desetinné číslo nepotřebuje.');
    const des = desStupne(m * MINUTA);
    const zbyle = texR(r(m, 60));
    if (des) {
      kroky.push({ popis: `Minuty vyděl 60, protože $1' = \\frac{1}{60}$ stupně:`, latex: `${m}' = (${m} : 60)^\\circ = ${zbyle}^\\circ` });
      kroky.push({ popis: 'Přičti celé stupně:', latex: `${p.tex} = ${d}^\\circ + ${zbyle}^\\circ = ${desStupne(s)}^\\circ` });
      return { kroky, zadaniTex, zaverTex: `${p.tex} = ${desStupne(s)}^\\circ`, vysl: s };
    }
    // nekonečné desetinné číslo: zaokrouhlit na setiny
    const x2 = Math.round((s / STUPEN) * 100) / 100;
    const t2 = textR(r(Math.round(x2 * 100), 100)).replace(',', '{,}');
    kroky.push({ popis: `Minuty vyděl 60. Podíl nevyjde konečným desetinným číslem, proto zaokrouhli na setiny:`, latex: `${m}' = (${m} : 60)^\\circ \\doteq ${textR(r(Math.round((m / 60) * 100), 100)).replace(',', '{,}')}^\\circ` });
    return { kroky, zadaniTex, zaverTex: `${p.tex} \\doteq ${t2}^\\circ`, vysl: s };
  }
  // na stupně a minuty (normovaný tvar)
  if (p.normovany && p.zapis !== 'minuty' && p.zapis !== 'vteriny') throw new ChybaU('Úhel už je zapsaný ve stupních a minutách.');
  if (p.zapis === 'minuty' || p.zapis === 'vteriny') {
    if (p.zapis === 'vteriny') {
      const mm = Math.floor(s / MINUTA);
      kroky.push({ popis: 'Vyděl 60, protože $1\' = 60\'\'$. Podíl jsou minuty, zbytek vteřiny:', latex: pod([zbytek(s, 60), `${s}'' = ${texDMV(0, mm, s % 60)}`]) });
      if (mm >= 60) kroky.push({ popis: 'Minuty vyděl 60, protože $1^\\circ = 60\'$:', latex: pod([zbytek(mm, 60), `${texDMV(0, mm, s % 60)} = ${texU(s)}`]) });
    } else {
      const mm = s / MINUTA;
      kroky.push({ popis: 'Vyděl 60, protože $1^\\circ = 60\'$. Podíl jsou stupně, zbytek minuty:', latex: pod([zbytek(mm, 60), `${mm}' = ${texU(s)}`]) });
    }
    return { kroky, zadaniTex, zaverTex: `${p.tex} = ${texU(s)}`, vysl: s };
  }
  const puv = { d: Math.floor(p.s / STUPEN), m: 0, v: 0 };
  const mt = p.tex.match(/(\d+)'(?!')/);
  const vt = p.tex.match(/(\d+)''/);
  puv.m = mt ? Number(mt[1]) : 0;
  puv.v = vt ? Number(vt[1]) : 0;
  puv.d = (p.s - puv.m * MINUTA - puv.v) / STUPEN;
  kroky.push(...normujKroky(puv.d, puv.m, puv.v));
  return { kroky, zadaniTex, zaverTex: `${p.tex} = ${texU(s)}`, vysl: s };
}

export type OperaceU = '+' | '-' | '·' | ':';

/** Výpočet s úhly: součet, rozdíl, násobek a podíl přirozeným číslem. */
export function vypocetPostup(a: string, op: OperaceU, b: string): ReseniU {
  const A = uhel(a);
  const sV = (x: number) => x % MINUTA !== 0;
  if (op === '·' || op === ':') {
    const k = Number(b.trim());
    if (!Number.isInteger(k) || k < 1 || k > 1000) throw new ChybaU('Úhel násob nebo děl přirozeným číslem, třeba 3.');
    return op === '·' ? nasobPostup(A, k) : delPostup(A, k);
  }
  const B = uhel(b);
  const vt = sV(A) || sV(B);
  const za = rozloz(A);
  const zb = rozloz(B);
  const zadaniTex = `${texU(A)} ${op === '+' ? '+' : '-'} ${texU(B)}`;
  const kroky: Krok[] = [];
  const dvojice = (x: number, y: number, z: number, jedn: string) => `${x}${jedn} ${op === '+' ? '+' : '-'} ${y}${jedn} = ${z}${jedn}`;
  if (op === '+') {
    const d = za.d + zb.d;
    const m = za.m + zb.m;
    const v = za.v + zb.v;
    kroky.push({
      popis: `Sečti zvlášť stupně${vt ? ', minuty a vteřiny' : ' a zvlášť minuty'}:`,
      latex: pod([dvojice(za.d, zb.d, d, '^\\circ'), za.m || zb.m || !vt ? dvojice(za.m, zb.m, m, "'") : '', vt ? dvojice(za.v, zb.v, v, "''") : '']),
    });
    const norm = normujKroky(d, m, v);
    if (!norm.length) kroky.push({ popis: `Minut je méně než 60, nic převádět nemusíš.` });
    kroky.push(...norm);
    const vysl = A + B;
    return { kroky, zadaniTex, zaverTex: `${zadaniTex} = ${texU(vysl)}`, vysl };
  }
  if (B > A) throw new ChybaU('Od menšího úhlu větší úhel neodečteš.');
  let { d, m, v } = za;
  if (v < zb.v) {
    const zM = m;
    const zD = d;
    if (m === 0) {
      d -= 1;
      m += 60;
      kroky.push({ popis: 'Vteřin i minut je v menšenci málo. Půjč si nejdřív $1^\\circ = 60\'$:', latex: `${texDMV(zD, zM, v, true)} = ${texDMV(d, m, v, true)}` });
    }
    m -= 1;
    v += 60;
    kroky.push({ popis: `Vteřin je v menšenci méně ($${za.v}'' < ${zb.v}''$). Půjč si $1' = 60''$:`, latex: `${texDMV(d, m + 1, v - 60, true)} = ${texDMV(d, m, v, true)}` });
  }
  if (m < zb.m) {
    const puv = texDMV(d, m, v, true);
    d -= 1;
    m += 60;
    kroky.push({ popis: `Minut je v menšenci méně ($${m - 60}' < ${zb.m}'$). Půjč si $1^\\circ = 60'$:`, latex: `${puv} = ${texDMV(d, m, v, true)}` });
  }
  kroky.push({
    popis: `Odečti zvlášť stupně${vt ? ', minuty a vteřiny' : ' a zvlášť minuty'}:`,
    latex: pod([dvojice(d, zb.d, d - zb.d, '^\\circ'), m || zb.m || !vt ? dvojice(m, zb.m, m - zb.m, "'") : '', vt ? dvojice(v, zb.v, v - zb.v, "''") : '']),
  });
  const vysl = A - B;
  return { kroky, zadaniTex, zaverTex: `${zadaniTex} = ${texU(vysl)}`, vysl };
}

function nasobPostup(A: number, k: number): ReseniU {
  const { d, m, v } = rozloz(A);
  const zadaniTex = `${texU(A)} \\cdot ${k}`;
  const kroky: Krok[] = [];
  if (!m && !v) {
    kroky.push({ popis: 'Úhel má jen celé stupně. Vynásob je:', latex: `${d}^\\circ \\cdot ${k} = ${d * k}^\\circ` });
  } else {
    kroky.push({
      popis: `Vynásob zvlášť stupně${v ? ', minuty a vteřiny' : ' a zvlášť minuty'}:`,
      latex: pod([`${d}^\\circ \\cdot ${k} = ${d * k}^\\circ`, m || !v ? `${m}' \\cdot ${k} = ${m * k}'` : '', v ? `${v}'' \\cdot ${k} = ${v * k}''` : '']),
    });
    const norm = normujKroky(d * k, m * k, v * k);
    if (!norm.length) kroky.push({ popis: 'Minut je méně než 60, nic převádět nemusíš.' });
    kroky.push(...norm);
  }
  const vysl = A * k;
  return { kroky, zadaniTex, zaverTex: `${zadaniTex} = ${texU(vysl)}`, vysl };
}

function delPostup(A: number, k: number): ReseniU {
  const { d, m, v } = rozloz(A);
  const zadaniTex = `${texU(A)} : ${k}`;
  const kroky: Krok[] = [];
  const qd = Math.floor(d / k);
  const rd = d % k;
  kroky.push({ popis: 'Vyděl nejdřív stupně:', latex: rd ? zbytek(d, k) : `${d} : ${k} = ${qd}` });
  let vysl = qd * STUPEN;
  let presne = true;
  const mm = rd * 60 + m;
  if (rd || m) {
    if (rd) kroky.push({ popis: `Zbylé stupně převeď na minuty ($${rd}^\\circ = ${rd * 60}'$) a přičti ${m ? 'k minutám' : 'je'}:`, latex: m ? `${rd * 60}' + ${m}' = ${mm}'` : `${rd}^\\circ = ${mm}'` });
    const qm = Math.floor(mm / k);
    const rm = mm % k;
    kroky.push({ popis: 'Vyděl minuty:', latex: rm ? zbytek(mm, k) : `${mm} : ${k} = ${qm}` });
    vysl += qm * MINUTA;
    const vv = rm * 60 + v;
    if (rm || v) {
      if (rm) kroky.push({ popis: `Zbylé minuty převeď na vteřiny ($${rm}' = ${rm * 60}''$)${v ? ' a přičti k vteřinám' : ''}:`, latex: v ? `${rm * 60}'' + ${v}'' = ${vv}''` : `${rm}' = ${vv}''` });
      const qv = Math.floor(vv / k);
      kroky.push({ popis: vv % k ? 'Vyděl vteřiny. Podíl nevyjde celý, zaokrouhli ho na celé vteřiny:' : 'Vyděl vteřiny:', latex: vv % k ? `${vv} : ${k} \\doteq ${Math.round(vv / k)}` : `${vv} : ${k} = ${qv}` });
      if (vv % k) presne = false;
      vysl += Math.round(vv / k);
    }
  } else if (v) {
    kroky.push({ popis: 'Vyděl vteřiny:', latex: `${v} : ${k} = ${v / k}` });
    vysl += v / k;
  }
  return { kroky, zadaniTex, zaverTex: `${zadaniTex} ${presne ? '=' : '\\doteq'} ${texU(vysl)}`, vysl };
}

// ---------------------------------------------------------------------------
// Druhy úhlů

export type DruhUhlu = 'nulový' | 'ostrý' | 'pravý' | 'tupý' | 'přímý' | 'nekonvexní' | 'plný';
export const DRUHY: DruhUhlu[] = ['nulový', 'ostrý', 'pravý', 'tupý', 'přímý', 'nekonvexní', 'plný'];

export function druhUhlu(s: number): DruhUhlu {
  if (s < 0 || s > 360 * STUPEN) throw new ChybaU('Úhel měří od 0° do 360°.');
  if (s === 0) return 'nulový';
  if (s < 90 * STUPEN) return 'ostrý';
  if (s === 90 * STUPEN) return 'pravý';
  if (s < 180 * STUPEN) return 'tupý';
  if (s === 180 * STUPEN) return 'přímý';
  if (s < 360 * STUPEN) return 'nekonvexní';
  return 'plný';
}

/** Rozhodnutí o druhu úhlu porovnáním s 0°, 90°, 180° a 360°. */
export function druhPostup(x: string): ReseniU {
  const s = uhel(x);
  const D = druhUhlu(s);
  const t = texU(s);
  const vztah: Record<DruhUhlu, [string, string]> = {
    nulový: ['Úhel měří $0^\\circ$, ramena splývají:', `${t} = 0^\\circ`],
    ostrý: ['Úhel je větší než $0^\\circ$ a menší než pravý úhel $90^\\circ$:', `0^\\circ < ${t} < 90^\\circ`],
    pravý: ['Úhel měří přesně $90^\\circ$, to je polovina přímého úhlu:', `${t} = 90^\\circ`],
    tupý: ['Úhel je větší než pravý úhel $90^\\circ$ a menší než přímý úhel $180^\\circ$:', `90^\\circ < ${t} < 180^\\circ`],
    přímý: ['Úhel měří přesně $180^\\circ$, ramena jsou opačné polopřímky:', `${t} = 180^\\circ`],
    nekonvexní: ['Úhel je větší než přímý úhel $180^\\circ$ a menší než plný úhel $360^\\circ$:', `180^\\circ < ${t} < 360^\\circ`],
    plný: ['Úhel měří $360^\\circ$, to je celá otáčka:', `${t} = 360^\\circ`],
  };
  const kroky: Krok[] = [{ popis: vztah[D][0], latex: vztah[D][1] }];
  return { kroky, zadaniTex: t, zaverTex: `\\text{${D} úhel}`, vysl: s };
}

// ---------------------------------------------------------------------------
// Úhloměr

/** Čtení úhloměru: střed na vrchol, jedno rameno na nule; čte se na stupnici, která na tom rameni začíná nulou. */
export function uhlomerPostup(velikost: number, odLeva: boolean): ReseniU {
  if (!Number.isInteger(velikost) || velikost < 0 || velikost > 180) throw new ChybaU('Na úhloměru jsou úhly od 0° do 180°.');
  const kroky: Krok[] = [
    { popis: `Střed úhloměru leží ve vrcholu úhlu a jedno rameno vede k nule na ${odLeva ? 'levém' : 'pravém'} konci úhloměru.` },
    { popis: `Čti na stupnici, která začíná nulou na tomhle rameni. To je ${odLeva ? 'vnější' : 'vnitřní'} stupnice. Druhé rameno ji protíná u čísla ${velikost}.` },
    {
      popis:
        velikost === 90
          ? 'Kontrola: úhel je pravý, obě stupnice ukazují 90.'
          : `Kontrola: úhel je ${velikost < 90 ? 'ostrý, musí být menší' : 'tupý, musí být větší'} než $90^\\circ$. Číslo ${180 - velikost} na druhé stupnici proto být nemůže.`,
    },
  ];
  return { kroky, zadaniTex: `${velikost}^\\circ`, zaverTex: `\\alpha = ${velikost}^\\circ`, vysl: velikost * STUPEN };
}

// ---------------------------------------------------------------------------
// Dvojice úhlů

export type Vztah = 'vedlejsi' | 'vrcholovy' | 'souhlasny' | 'stridavy';
export const NAZEV_VZTAHU: Record<Vztah, [string, string]> = {
  vedlejsi: ['vedlejší', 'vedlejší úhly'],
  vrcholovy: ['vrcholový', 'vrcholové úhly'],
  souhlasny: ['souhlasný', 'souhlasné úhly'],
  stridavy: ['střídavý', 'střídavé úhly'],
};

/** Velikost úhlu ve vztahu k úhlu s: vedlejší doplňuje do 180°, ostatní jsou shodné. */
export const kVztahu = (s: number, v: Vztah) => (v === 'vedlejsi' ? 180 * STUPEN - s : s);

/** Krok, který z úhlu x (ve vteřinách) spočítá úhel ve vztahu v; jmena jsou názvy úhlů. */
function krokVztahu(x: number, v: Vztah, z: string, na: string): Krok {
  if (v === 'vedlejsi') {
    if (x >= 180 * STUPEN) throw new ChybaU('Vedlejší úhel má jen úhel menší než 180°.');
    const y = 180 * STUPEN - x;
    const pujcka = x % STUPEN ? ` = ${x % MINUTA ? texDMV(179, 59, 60, true) : texDMV(179, 60, 0, true)} - ${texU(x)}` : '';
    return { popis: `$${z}$ a $${na}$ jsou vedlejší úhly. Jejich součet je $180^\\circ$:`, latex: `${na} = 180^\\circ - ${texU(x)}${pujcka} = ${texU(y)}` };
  }
  const nazev = { vrcholovy: 'vrcholové', souhlasny: 'souhlasné', stridavy: 'střídavé' }[v];
  return { popis: `$${z}$ a $${na}$ jsou ${nazev} úhly. ${v === 'vrcholovy' ? 'Vrcholové' : nazev[0].toUpperCase() + nazev.slice(1)} úhly jsou shodné:`, latex: `${na} = ${z} = ${texU(x)}` };
}

/** Úhel ve vztahu k danému úhlu α (jedna dvojice). */
export function dvojicePostup(x: string, v: Vztah): ReseniU {
  const s = uhel(x);
  if (s <= 0 || s >= 180 * STUPEN) throw new ChybaU('Zadej úhel větší než 0° a menší než 180°.');
  const k = krokVztahu(s, v, '\\alpha', '\\beta');
  const vysl = kVztahu(s, v);
  const kroky: Krok[] = [k];
  if (v === 'souhlasny' || v === 'stridavy') kroky.unshift({ popis: 'Souhlasné a střídavé úhly jsou shodné, jen když příčka protíná dvě rovnoběžky.' });
  return { kroky, zadaniTex: `\\alpha = ${texU(s)}`, zaverTex: `\\beta = ${texU(vysl)}`, vysl };
}

/**
 * Úhly u dvou různoběžek: poloha 0 až 3 proti směru hodinových ručiček, 0 je vpravo nahoře mezi
 * pravou polopřímkou vodorovné přímky a šikmou přímkou (velikost φ), 1 vlevo nahoře (180° − φ),
 * 2 vlevo dole (φ), 3 vpravo dole (180° − φ).
 */
export type Poloha4 = 0 | 1 | 2 | 3;
/** Úhly u rovnoběžek s příčkou: 0–3 u horní přímky, 4–7 u dolní, stejné pořadí jako u různoběžek. */
export type Poloha8 = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export const RECKA = ['\\alpha', '\\beta', '\\gamma', '\\delta', '\\varepsilon', '\\varphi', '\\omega', '\\psi'];
export const RECKA_TEXT = ['α', 'β', 'γ', 'δ', 'ε', 'φ', 'ω', 'ψ'];

/** Vztah dvou úhlů na téže křižovatce (různé polohy 0–3). */
function vztah4(a: number, b: number): Vztah {
  return (a - b + 4) % 4 === 2 ? 'vrcholovy' : 'vedlejsi';
}

/** Vztah dvou úhlů u rovnoběžek, nebo null (pak se počítá přes mezikrok). */
export function vztah8(a: Poloha8, b: Poloha8): Vztah | null {
  if (a === b) return null;
  const [pa, pb] = [a % 4, b % 4];
  if ((a < 4) === (b < 4)) return vztah4(pa, pb);
  if (pa === pb) return 'souhlasny';
  if ((pa - pb + 4) % 4 === 2) return 'stridavy';
  return null;
}

/** Velikost úhlu v poloze, když φ je úhel v poloze 0 (ve vteřinách). */
export const velikostV = (phi: number, p: number) => (p % 2 === 0 ? phi : 180 * STUPEN - phi);

/** Úhly u dvou různoběžek: z úhlu v poloze dano spočítá úhel v poloze hledam. */
export function primkyPostup(x: string, dano: Poloha4, hledam: Poloha4, jmena?: [string, string]): ReseniU {
  const s = uhel(x);
  if (s <= 0 || s >= 180 * STUPEN) throw new ChybaU('Různoběžky svírají úhel větší než 0° a menší než 180°.');
  if (dano === hledam) throw new ChybaU('Vyber dva různé úhly.');
  const [z, na] = jmena ?? [RECKA[dano], RECKA[hledam]];
  const v = vztah4(dano, hledam);
  const kroky = [krokVztahu(s, v, z, na)];
  const vysl = kVztahu(s, v);
  return { kroky, zadaniTex: `${z} = ${texU(s)}`, zaverTex: `${na} = ${texU(vysl)}`, vysl };
}

/** Úhly u dvou rovnoběžek protnutých příčkou: z úhlu v poloze dano spočítá úhel v poloze hledam. */
export function rovnobezkyPostup(x: string, dano: Poloha8, hledam: Poloha8, jmena?: [string, string]): ReseniU {
  const s = uhel(x);
  if (s <= 0 || s >= 180 * STUPEN) throw new ChybaU('Příčka svírá s rovnoběžkami úhel větší než 0° a menší než 180°.');
  if (dano === hledam) throw new ChybaU('Vyber dva různé úhly.');
  const [z, na] = jmena ?? [RECKA[dano], RECKA[hledam]];
  const v = vztah8(dano, hledam);
  const kroky: Krok[] = [];
  let vysl: number;
  if (v) {
    kroky.push(krokVztahu(s, v, z, na));
    vysl = kVztahu(s, v);
  } else {
    // přes souhlasný úhel na druhé přímce, pak vedlejší
    const mezi = ((hledam < 4 ? 0 : 4) + (dano % 4)) as Poloha8;
    const zm = "\\omega'";
    kroky.push({ popis: `Úhly $${z}$ a $${na}$ netvoří žádnou pojmenovanou dvojici. Pomůže úhel $${zm}$ u ${hledam < 4 ? 'horní' : 'dolní'} přímky, který leží na stejném místě jako $${z}$.` });
    kroky.push(krokVztahu(s, 'souhlasny', z, zm));
    kroky.push(krokVztahu(s, vztah4(mezi % 4, hledam % 4), zm, na));
    vysl = kVztahu(s, vztah4(mezi % 4, hledam % 4));
  }
  return { kroky, zadaniTex: `${z} = ${texU(s)}`, zaverTex: `${na} = ${texU(vysl)}`, vysl };
}

// ---------------------------------------------------------------------------
// Hodinové ručičky

/** Čas „17.30“, „7:05“ → hodiny a minuty. */
export function prectiCas(cas: string): { h: number; m: number } {
  const m = cas.trim().match(/^(\d{1,2})[.:](\d{2})$/);
  if (!m) throw new ChybaU(`Čas piš jako 17.30 nebo 7:05, ne „${cas}“.`);
  const h = Number(m[1]);
  const mi = Number(m[2]);
  if (h > 24 || mi > 59 || (h === 24 && mi > 0)) throw new ChybaU('Takový čas neexistuje.');
  return { h, m: mi };
}

/** Úhel, který svírají hodinové ručičky (menší z obou, ve vteřinách). */
export function uhelRucicek(h: number, m: number): number {
  const hod = (h % 12) * 30 * STUPEN + m * 30 * MINUTA; // 0,5° = 30′ za minutu
  const min = m * 6 * STUPEN;
  const d = Math.abs(min - hod);
  return d > 180 * STUPEN ? 360 * STUPEN - d : d;
}

/** Tvar podstatného jména po čísle: 1 minutu, 2 minuty, 5 minut. */
const tvar = (n: number, a: string, b: string, c: string) => (n === 1 ? a : n >= 2 && n <= 4 ? b : c);

/** Ve stupních desetinným číslem do LaTeXu: 210{,}5. */
const dS = (s: number) => texR(r(s, STUPEN));

export function hodinyPostup(cas: string): ReseniU {
  const { h, m } = prectiCas(cas);
  const h12 = h % 12;
  const hod = h12 * 30 * STUPEN + m * 30 * MINUTA;
  const min = m * 6 * STUPEN;
  const kroky: Krok[] = [];
  kroky.push({ popis: 'Celý ciferník je $360^\\circ$ a je na něm 12 hodin a 60 minut. Za minutu se minutová ručička otočí o $360^\\circ : 60 = 6^\\circ$, hodinová za hodinu o $360^\\circ : 12 = 30^\\circ$.' });
  if (m) kroky.push({ popis: `Minutová ručička se za ${m} ${tvar(m, 'minutu', 'minuty', 'minut')} otočila od dvanáctky o:`, latex: `${m} \\cdot 6^\\circ = ${dS(min)}^\\circ` });
  else kroky.push({ popis: 'Je celá hodina. Minutová ručička ukazuje na dvanáctku, od dvanáctky se otočila o $0^\\circ$.' });
  if (m) {
    kroky.push({
      popis: `Hodinová ručička se ${h12 ? `za ${h12} ${tvar(h12, 'hodinu', 'hodiny', 'hodin')} otočila o $${h12} \\cdot 30^\\circ$ a za` : 'od dvanácté hodiny otáčí a za'} každou další minutu popojede o $30^\\circ : 60 = 0{,}5^\\circ$:`,
      latex: h12 ? `${h12} \\cdot 30^\\circ + ${m} \\cdot 0{,}5^\\circ = ${h12 * 30}^\\circ + ${dS(m * 30 * MINUTA)}^\\circ = ${dS(hod)}^\\circ` : `${m} \\cdot 0{,}5^\\circ = ${dS(hod)}^\\circ`,
    });
  } else {
    kroky.push({ popis: `Hodinová ručička stojí přesně na čísle ${h12 || 12}. Od dvanáctky se otočila o:`, latex: `${h12} \\cdot 30^\\circ = ${dS(hod)}^\\circ` });
  }
  const d = Math.abs(min - hod);
  kroky.push({ popis: 'Úhel mezi ručičkami je rozdíl obou otočení:', latex: `${dS(Math.max(min, hod))}^\\circ - ${dS(Math.min(min, hod))}^\\circ = ${dS(d)}^\\circ` });
  let vysl = d;
  if (d > 180 * STUPEN) {
    vysl = 360 * STUPEN - d;
    kroky.push({ popis: 'To je víc než $180^\\circ$. Ručičky svírají menší úhel, ten na druhé straně ciferníku:', latex: `360^\\circ - ${dS(d)}^\\circ = ${dS(vysl)}^\\circ` });
  }
  if (vysl % STUPEN) kroky.push({ popis: 'Desetinnou část převeď na minuty:', latex: `${dS(vysl)}^\\circ = ${texU(vysl)}` });
  return { kroky, zadaniTex: `\\text{${h}.${String(m).padStart(2, '0')}}`, zaverTex: `\\alpha = ${texU(vysl)}`, vysl };
}

// ---------------------------------------------------------------------------
// Obrázky (kreslí komponenta ObrazekUhel)

export type ObrazekU =
  /** jeden úhel s obloučkem; velikost ve stupních (může být desetinná), natoceni = směr prvního ramene */
  | { druh: 'uhel'; velikost: number; jmeno?: string; popisek?: string; body?: [string, string, string]; natoceni?: number }
  /** úhloměr se dvěma stupnicemi a úhlem, jehož jedno rameno leží na nule vpravo (nebo vlevo) */
  | { druh: 'uhlomer'; velikost: number; odLeva?: boolean }
  /** dvě různoběžky (vedlejsi: jen přímka a polopřímka); popisky čtyř úhlů v polohách 0–3 */
  | { druh: 'primky'; phi: number; popisky: (string | null)[]; zvyraznit?: number[]; vedlejsi?: boolean }
  /** dvě rovnoběžky p, q a příčka r; popisky osmi úhlů v polohách 0–7 */
  | { druh: 'rovnobezky'; phi: number; popisky: (string | null)[]; zvyraznit?: number[] }
  /** ciferník s ručičkami */
  | { druh: 'hodiny'; h: number; m: number; uhel?: boolean };

// ---------------------------------------------------------------------------
// Řešené příklady a kalkulačka

export type ZadaniU =
  | { typ: 'prevod'; x: string; na: CilPrevodu }
  | { typ: 'vypocet'; a: string; op: OperaceU; b: string }
  | { typ: 'druh'; x: string }
  | { typ: 'uhlomer'; velikost: number; odLeva?: boolean }
  | { typ: 'dvojice'; x: string; vztah: Vztah }
  | { typ: 'primky'; x: string; dano: Poloha4; hledam: Poloha4; vedlejsi?: boolean }
  | { typ: 'rovnobezky'; x: string; dano: Poloha8; hledam: Poloha8 }
  | { typ: 'hodiny'; cas: string };

const NA_TEXT: Record<CilPrevodu, string> = { minuty: ' na minuty', stupne: ' na stupně a minuty', desetinne: ' na desetinné stupně', vteriny: ' na vteřiny' };

/** Jen stupně ve stupních do obrázku (číslo). */
const st = (s: number) => s / STUPEN;

export function resU(z: ZadaniU): { r: ReseniU; titulek: string[]; obrazek?: ObrazekU } {
  switch (z.typ) {
    case 'prevod': {
      const res = prevodPostup(z.x, z.na);
      return { r: res, titulek: ['převeď ', res.zadaniTex, NA_TEXT[z.na]] };
    }
    case 'vypocet': {
      const res = vypocetPostup(z.a, z.op, z.b);
      return { r: res, titulek: ['', res.zadaniTex] };
    }
    case 'druh': {
      const res = druhPostup(z.x);
      const s = res.vysl;
      return { r: res, titulek: ['jaký je úhel ', `\\alpha = ${res.zadaniTex}`, '?'], obrazek: { druh: 'uhel', velikost: st(s), jmeno: 'α' } };
    }
    case 'uhlomer': {
      const res = uhlomerPostup(z.velikost, !!z.odLeva);
      return { r: res, titulek: ['jak velký úhel ukazuje úhloměr?'], obrazek: { druh: 'uhlomer', velikost: z.velikost, odLeva: z.odLeva } };
    }
    case 'dvojice': {
      const res = dvojicePostup(z.x, z.vztah);
      const s = uhel(z.x);
      const obrazek: ObrazekU =
        z.vztah === 'souhlasny' || z.vztah === 'stridavy'
          ? { druh: 'rovnobezky', phi: st(s), popisky: z.vztah === 'souhlasny' ? [`α = ${textU(s)}`, null, null, null, 'β = ?', null, null, null] : [null, null, `α = ${textU(s)}`, null, 'β = ?', null, null, null], zvyraznit: z.vztah === 'souhlasny' ? [0, 4] : [2, 4] }
          : z.vztah === 'vedlejsi'
            ? { druh: 'primky', phi: st(s), popisky: [`α = ${textU(s)}`, 'β = ?', null, null], zvyraznit: [0, 1], vedlejsi: true }
            : { druh: 'primky', phi: st(s), popisky: [`α = ${textU(s)}`, null, 'β = ?', null], zvyraznit: [0, 2] };
      return { r: res, titulek: [`${NAZEV_VZTAHU[z.vztah][0]} úhel k úhlu `, `\\alpha = ${texU(s)}`], obrazek };
    }
    case 'primky': {
      const s = uhel(z.x);
      const res = primkyPostup(z.x, z.dano, z.hledam);
      const pop: (string | null)[] = [null, null, null, null];
      pop[z.dano] = `${RECKA_TEXT[z.dano]} = ${textU(s)}`;
      pop[z.hledam] = `${RECKA_TEXT[z.hledam]} = ?`;
      const phi = z.dano % 2 === 0 ? st(s) : 180 - st(s);
      return { r: res, titulek: ['', `${RECKA[z.hledam]} = \\;?`], obrazek: { druh: 'primky', phi, popisky: pop, zvyraznit: [z.dano, z.hledam], vedlejsi: z.vedlejsi } };
    }
    case 'rovnobezky': {
      const s = uhel(z.x);
      const res = rovnobezkyPostup(z.x, z.dano, z.hledam, ['\\alpha', '\\beta']);
      const pop: (string | null)[] = Array(8).fill(null);
      pop[z.dano] = `α = ${textU(s)}`;
      pop[z.hledam] = 'β = ?';
      const phi = z.dano % 2 === 0 ? st(s) : 180 - st(s);
      return { r: res, titulek: ['', '\\beta = \\;?'], obrazek: { druh: 'rovnobezky', phi, popisky: pop, zvyraznit: [z.dano, z.hledam] } };
    }
    case 'hodiny': {
      const res = hodinyPostup(z.cas);
      const { h, m } = prectiCas(z.cas);
      return { r: res, titulek: [`úhel hodinových ručiček v ${h}.${String(m).padStart(2, '0')}`], obrazek: { druh: 'hodiny', h, m, uhel: true } };
    }
  }
}

export { $ };
