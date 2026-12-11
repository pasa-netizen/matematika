// Čas: převody jednotek, jízdní řády, časová pásma (téma 2.17).
// Převod mezi sousedními jednotkami času i přes víc „schodů“ (týden, den, hodina, minuta, sekunda;
// rok a měsíc), části hodiny (čtvrt, půl, desetina hodiny), složený údaj (2 h 35 min) na jednu
// jednotku a zpět dělením se zbytkem, desetinná hodina (2,4 h = 2 h 24 min), doba mezi dvěma časy
// „po skocích přes celou hodinu“ (i přes půlnoc), přičtení a odečtení doby k času, časová pásma
// (posun proti UTC), počet dní mezi dvěma daty a přestupný rok. Počítá se přesně (zlomky v BigInt).
//
// Ověřeno ze zdrojů, které se shodují:
//   - Vyhláška č. 264/2000 Sb. (příloha): minuta min = 60 s, hodina h = 60 min = 3 600 s, den d =
//     24 h = 86 400 s jsou jednotky používané spolu s jednotkami SI;
//   - Internetová jazyková příručka ÚJČ AV ČR, Časové údaje (prirucka.ujc.cas.cz/?id=820): „Při
//     zápisu času jako denní doby se hodiny a minuty podle PČP oddělují tečkou, za níž se nedělá
//     mezera.“, „Hodiny 0–9 se píšou jednomístně, minuty dvojmístně“ (7.30, 18.30, 23.25 h);
//     „ČSN 01 6910 umožňuje místo tečky používat jako oddělovač hodin a minut dvojtečku.“ (7:30);
//     „Slova hodina, minuta a sekunda se krátí mezinárodními značkami h, min, s“; totéž ÚJČ,
//     Otázky a odpovědi k ČSN 01 6910 (2014);
//   - přestupný rok: US Naval Observatory (aa.usno.navy.mil/faq/leap_years): „years evenly divisible
//     by 4 are leap years, with the exception of centurial years that are not evenly divisible by
//     400.“ (1700, 1800, 1900, 2100 nejsou, 1600, 2000, 2400 jsou přestupné); stejně finance.cz,
//     Bude letos přestupný rok?;
//   - časová pásma: Wikipedie (cs), Časové pásmo: „Základním časovým pásmem je pásmo, ve kterém
//     platí UTC“, „Ostatní časová pásma jsou popsána tím, o kolik hodin se v nich platný čas liší
//     od UTC.“, ideální pásma jsou „pruhy široké 15°“, některá pásma se liší „o půlhodiny, či dokonce
//     čtvrthodiny“, datová čára „prochází zhruba po 180. poledníku“; timeanddate.com: 1 hodina na
//     každých 15° zeměpisné délky; Wikipedie (cs), Středoevropský čas: „SEČ = UTC + 1 hod“;
//     Středoevropský letní čas: „SELČ = UTC + 2 hod.“, platí od 1:00 UTC poslední neděle v březnu
//     do 1:00 UTC poslední neděle v říjnu;
//   - posuny měst v tabulce MESTA jsou z databáze časových pásem IANA (testy je porovnávají
//     s Intl.DateTimeFormat pro 15. leden a 15. červenec), shodně s Wikipedií, List of UTC offsets;
//   - RVP ZV 2025, MAT-MAT-002-ZV9-006: „Řeší reálné problémy s časovými plány (např. rozvrhy,
//     jízdní řády, itineráře).“, „Převádí mezi sousedními jednotkami času“, „Řeší úlohy … které
//     zahrnují časová pásma.“, „… převody mezi roky, měsíci, týdny, dny, hodinami, částmi hodin,
//     minutami a sekundami.“

import type { Krok } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';
import { delR, kratR, minusR, plusR, porovnejR, prectiCislo, r, rovnaR, rozvoj, texR, textR, zalom, type R } from './mocniny-deseti.ts';

export class ChybaC extends Error {}

// ---------------------------------------------------------------------------
// Jednotky

export type IdC = 's' | 'min' | 'h' | 'den' | 'tyden' | 'mesic' | 'rok';
/** krátké jednotky se převádějí přes sekundy, kalendářní (rok, měsíc) přes měsíce */
export type Skupina = 'kratke' | 'kalendar';

export interface JednotkaC {
  id: IdC;
  /** kolik je to sekund (u kalendářních jednotek měsíců) */
  f: R;
  skupina: Skupina;
  /** značka (h, min, s); jinak se píše slovem */
  zn?: string;
  /** tvary slova: 1, 2–4, 5 a víc, desetinné číslo */
  tvary?: [string, string, string, string];
  /** „hodin“, „minut“: Kolik hodin …? */
  kolik: string;
  /** „na hodiny“ */
  na: string;
}

export const JEDNOTKY_C: JednotkaC[] = [
  { id: 'rok', f: r(12), skupina: 'kalendar', tvary: ['rok', 'roky', 'let', 'roku'], kolik: 'let', na: 'roky' },
  { id: 'mesic', f: r(1), skupina: 'kalendar', tvary: ['měsíc', 'měsíce', 'měsíců', 'měsíce'], kolik: 'měsíců', na: 'měsíce' },
  { id: 'tyden', f: r(604800), skupina: 'kratke', tvary: ['týden', 'týdny', 'týdnů', 'týdne'], kolik: 'týdnů', na: 'týdny' },
  { id: 'den', f: r(86400), skupina: 'kratke', tvary: ['den', 'dny', 'dní', 'dne'], kolik: 'dní', na: 'dny' },
  { id: 'h', f: r(3600), skupina: 'kratke', zn: 'h', kolik: 'hodin', na: 'hodiny' },
  { id: 'min', f: r(60), skupina: 'kratke', zn: 'min', kolik: 'minut', na: 'minuty' },
  { id: 's', f: r(1), skupina: 'kratke', zn: 's', kolik: 'sekund', na: 'sekundy' },
];

export const jednotkaC = (id: string): JednotkaC => {
  const j = JEDNOTKY_C.find((x) => x.id === id);
  if (!j) throw new ChybaC(`Jednotku „${id}“ neznám.`);
  return j;
};

/** Sousední převodní vztahy (větší → menší). */
const SCHODY_C: [IdC, IdC, number][] = [
  ['rok', 'mesic', 12],
  ['tyden', 'den', 7],
  ['den', 'h', 24],
  ['h', 'min', 60],
  ['min', 's', 60],
];

/** Řada jednotek od větší k menší po sousedních schodech, nebo null. */
export function schodyC(vetsi: JednotkaC, mensi: JednotkaC): JednotkaC[] | null {
  const rada = [vetsi];
  while (rada[rada.length - 1].id !== mensi.id) {
    const dalsi = SCHODY_C.find((s) => s[0] === rada[rada.length - 1].id);
    if (!dalsi) return null;
    rada.push(jednotkaC(dalsi[1]));
  }
  return rada;
}

/** Jednotka ve správném tvaru za číslem: 1 den, 3 dny, 5 dní, 1,5 dne; 2 h. */
export function tvarJ(x: R, j: JednotkaC): string {
  if (j.zn) return j.zn;
  const t = j.tvary!;
  if (x.j !== 1n) return t[3];
  if (x.c === 1n) return t[0];
  if (x.c >= 2n && x.c <= 4n) return t[1];
  return t[2];
}

// ---------------------------------------------------------------------------
// Zápis

export interface UdajC {
  x: R;
  j: JednotkaC;
  /** zadané zlomkem (3/4 h): tak se i ukáže */
  zlomkem?: boolean;
}

const texCislo = (x: R, zlomkem?: boolean) => (zlomkem && x.j !== 1n ? `\\frac{${x.c}}{${x.j}}` : texR(x));
const textCislo = (x: R, zlomkem?: boolean) => (zlomkem && x.j !== 1n ? `${x.c}/${x.j}` : textR(x));

/** Údaj v LaTeXu: 2{,}5\ \text{h}, 3\ \text{dny}. */
export const texUC = (u: UdajC) => `${texCislo(u.x, u.zlomkem)}\\ \\text{${tvarJ(u.x, u.j)}}`;
/** Údaj do věty: 2,5 h, 3 dny. */
export const textUC = (u: UdajC) => `${textCislo(u.x, u.zlomkem)} ${tvarJ(u.x, u.j)}`;
/** Složený údaj: 2\ \text{h}\ 35\ \text{min}. */
export const texSlozeny = (c: UdajC[]) => c.map(texUC).join('\\ ');
export const textSlozeny = (c: UdajC[]) => c.map(textUC).join(' ');

/** Celé číslo base jednotek (s, měsíce, minuty …) rozdělené na dané jednotky od největší. */
export function rozdel(celkem: number, jednotky: JednotkaC[], zakladni: JednotkaC): UdajC[] {
  const out: UdajC[] = [];
  let zb = celkem;
  for (const j of jednotky) {
    const k = Number(delR(j.f, zakladni.f).c);
    const q = Math.floor(zb / k);
    zb -= q * k;
    out.push({ x: r(q), j });
  }
  const nenulove = out.filter((u) => u.x.c !== 0n);
  return nenulove.length ? nenulove : [out[out.length - 1]];
}

const H = jednotkaC('h');
const MIN = jednotkaC('min');

/** Doba v minutách jako h a min: 2\ \text{h}\ 35\ \text{min}, 40\ \text{min}. */
export const texDoba = (min: number) => texSlozeny(rozdel(min, [H, MIN], MIN));
export const textDoba = (min: number) => textSlozeny(rozdel(min, [H, MIN], MIN));

/** Hodiny a minuty i s nulou: 16\ \text{h}\ 85\ \text{min} (pro výpočet „na hodinách“). */
const texHM = (h: number, m: number) => (m === 0 ? `${texR(r(h))}\\ \\text{h}` : h === 0 ? `${m}\\ \\text{min}` : `${texR(r(h))}\\ \\text{h}\\ ${m}\\ \\text{min}`);

/** Denní doba (minuty od půlnoci, 0 … 1 440) do věty: 7.45, 18.05, 0.30. */
export function textCas(min: number): string {
  const m = ((min % 1440) + 1440) % 1440;
  const h = min === 1440 ? 24 : Math.floor(m / 60);
  return `${h}.${String(m % 60).padStart(2, '0')}`;
}
/** Denní doba v LaTeXu: \text{7.45}. */
export const texCas = (min: number) => `\\text{${textCas(min)}}`;

// ---------------------------------------------------------------------------
// Čtení vstupu

const NAZVY_C: [RegExp, IdC][] = [
  [/^(s|sec|sek|sekund[auy]?|sekundách|vteřin[auy]?)$/, 's'],
  [/^(min|minut[auy]?|minutách)$/, 'min'],
  [/^(h|hod|hodin[auy]?|hodinách)$/, 'h'],
  [/^(d|den|dny|dní|dni|dnů|dnu|dne|dnech)$/, 'den'],
  [/^(týd|tyd|týden|tyden|týdny|tydny|týdnů|tydnu|týdnu|týdne|tydne|týdnech)$/, 'tyden'],
  [/^(měs|mes|měsíc|mesic|měsíce|mesice|měsíců|mesicu|měsíci|měsících)$/, 'mesic'],
  [/^(r|rok|roky|let|roku|roků|letech)$/, 'rok'],
];

/** Jednotka času ze zápisu: „h“, „hod.“, „minut“, „dny“, „týdnů“ … */
export function prectiJednotkuC(vstup: string): JednotkaC | null {
  const s = vstup.trim().toLowerCase().replace(/\.$/, '').replace(/\\text\{\s*([^}]*?)\s*\}/g, '$1');
  for (const [re, id] of NAZVY_C) if (re.test(s)) return jednotkaC(id);
  return null;
}

/** Číslo: celé, desetinné (2,5), nebo zlomek (3/4). */
export function prectiCisloC(vstup: string): { x: R; zlomkem: boolean } | null {
  const s = vstup.trim();
  const z = s.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (z) return Number(z[2]) === 0 ? null : { x: r(BigInt(z[1]), BigInt(z[2])), zlomkem: true };
  const x = prectiCislo(s);
  return x ? { x, zlomkem: false } : null;
}

const CAST = /(\d[\d  ]*(?:[.,]\d+|\s*\/\s*\d+)?)\s*([a-zA-Záčďéěíňóřšťúůýž]+\.?)/g;

/** Údaj, nebo složený údaj: „2,5 h“, „3/4 h“, „2 h 35 min“, „1 den 6 h“. Jednotky od největší. */
export function prectiUdajeC(vstup: string): UdajC[] | null {
  const s = vstup.trim();
  if (!s) return null;
  const casti = [...s.matchAll(CAST)];
  if (!casti.length || casti.map((m) => m[0]).join('').replace(/\s+/g, '') !== s.replace(/\s+/g, '')) return null;
  const out: UdajC[] = [];
  for (const m of casti) {
    const c = prectiCisloC(m[1]);
    const j = prectiJednotkuC(m[2]);
    if (!c || !j) return null;
    out.push({ x: c.x, j, zlomkem: c.zlomkem });
  }
  for (let i = 1; i < out.length; i++) {
    if (out[i].j.skupina !== out[0].j.skupina || porovnejR(out[i].j.f, out[i - 1].j.f) >= 0) return null;
  }
  return out;
}

/** Denní doba: „7.45“, „7:45“, „07:45“, „7.45 h“; minuty od půlnoci, nebo null. */
export function prectiCas(vstup: string): number | null {
  const m = vstup.trim().match(/^(\d{1,2})\s*[.:]\s*(\d{2})(?:\s*(?:h|hod\.?|hodin))?$/);
  if (!m) return null;
  const h = Number(m[1]);
  const mm = Number(m[2]);
  if (h > 23 || mm > 59) return null;
  return h * 60 + mm;
}

/** Hodnota údajů v základní jednotce skupiny (s, nebo měsíce). */
export const hodnotaC = (c: UdajC[]): R => c.map((u) => kratR(u.x, u.j.f)).reduce(plusR, r(0));

// ---------------------------------------------------------------------------
// Převody

export interface ReseniC extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  /** výsledek převodu */
  vysl?: R;
  jednotka?: JednotkaC;
  /** výsledek rozkladu */
  rozklad?: UdajC[];
  /** výsledná doba v minutách / denní doba v minutách od půlnoci */
  minut?: number;
  /** o kolik dní se posunulo datum (+1 následující den, −1 předchozí) */
  den?: number;
}

/** Krok postupu; dlouhý řetěz rovností se zalomí, aby se vešel na telefon. */
const k = (popis: string, latex?: string): Krok => (latex ? { popis, latex: zalom(latex, 18) } : { popis });

const kolikMist = (x: R) => rozvoj(x)?.des.length ?? 99;

/** Převodní vztah 1 větší = k menší po schodech: 1 den = 24 h = 1 440 min. */
function vztah(vetsi: JednotkaC, mensi: JednotkaC): { kk: R; krok: Krok } {
  const rada = schodyC(vetsi, mensi);
  if (!rada) throw new ChybaC(`Mezi ${vetsi.kolik} a ${mensi.kolik} neznám převodní vztah.`);
  const kk = delR(vetsi.f, mensi.f);
  const clenove = rada.slice(1).map((j) => texUC({ x: delR(vetsi.f, j.f), j }));
  const latex = `1\\ \\text{${tvarJ(r(1), vetsi)}} = ${clenove.join(' = ')}`;
  let popis = rada.length === 2 ? 'Převodní vztah:' : `Převodní vztah zjistíš po schodech (${rada.map((j) => tvarJ(r(1), j)).join(' → ')}), čísla mezi schody se násobí:`;
  if (rada.length > 2) {
    const cisla = rada.slice(1).map((j, i) => Number(delR(rada[i].f, j.f).c));
    popis += ` $${cisla.join(' \\cdot ')} = ${texR(kk)}$.`;
  }
  return { kk, krok: k(popis, latex) };
}

/** Převod jednoho údaje na jinou jednotku stejné skupiny. */
function prevodJednoho(u: UdajC, na: JednotkaC): { v: R; kroky: Krok[] } {
  if (u.j.skupina !== na.skupina) throw new ChybaC(`Roky a měsíce nejde přesně převést na dny: měsíce mají různý počet dní. Převáděj roky na měsíce, nebo týdny, dny, hodiny, minuty a sekundy mezi sebou.`);
  if (u.j.id === na.id) return { v: u.x, kroky: [] };
  const dolu = porovnejR(u.j.f, na.f) > 0;
  const { kk, krok } = dolu ? vztah(u.j, na) : vztah(na, u.j);
  const v = dolu ? kratR(u.x, kk) : delR(u.x, kk);
  if (!dolu && kolikMist(v) > 3) {
    throw new ChybaC(`${textUC(u)} nevyjde v ${na.na === 'hodiny' ? 'hodinách' : na.kolik} jako krátké desetinné číslo. Zapiš údaj raději ve více jednotkách, třeba v hodinách a minutách.`);
  }
  const x = texCislo(u.x, u.zlomkem);
  if (dolu && rovnaR(u.x, r(1))) return { v, kroky: [krok] };
  const vypocet = dolu
    ? k(`Převádíš na menší jednotku, vyjde větší číslo: násob ${textR(kk)}.`, `${x} \\cdot ${texR(kk)} = ${texR(v)}`)
    : k(`Převádíš na větší jednotku, vyjde menší číslo: vyděl ${textR(kk)}.`, `${x} : ${texR(kk)} = ${texR(v)}`);
  return { v, kroky: [krok, vypocet] };
}

/** Převod údaje (i složeného, 2 h 35 min) na jednu jednotku. */
export function prevodPostupC(casti: UdajC[], na: JednotkaC): ReseniC {
  const zadaniTex = texSlozeny(casti);
  if (casti.length === 1) {
    const p = prevodJednoho(casti[0], na);
    const kroky = p.kroky.length ? p.kroky : [k('Jednotka je stejná, číslo se nemění.')];
    return { zadaniTex, kroky, zaverTex: `${zadaniTex} = ${texUC({ x: p.v, j: na })}`, vysl: p.v, jednotka: na };
  }
  const kroky: Krok[] = [k(`Každou část převeď na ${na.na} a pak je sečti.`)];
  const hod: R[] = [];
  for (const c of casti) {
    if (c.j.id === na.id) {
      hod.push(c.x);
      kroky.push(k(`${textUC(c)} už ${c.x.c === 1n && c.x.j === 1n ? 'je' : 'jsou'} v ${na.zn ?? na.kolik}.`));
      continue;
    }
    const p = prevodJednoho(c, na);
    hod.push(p.v);
    const kk = delR(c.j.f, na.f);
    const dolu = porovnejR(kk, r(1)) > 0;
    const vz = dolu ? `$1\\ \\text{${tvarJ(r(1), c.j)}} = ${texUC({ x: kk, j: na })}$, takže násob ${textR(kk)}:` : `$1\\ \\text{${tvarJ(r(1), na)}} = ${texUC({ x: delR(r(1), kk), j: c.j })}$, takže vyděl ${textR(delR(r(1), kk))}:`;
    kroky.push(k(vz, `${texUC(c)} = ${texUC({ x: p.v, j: na })}`));
  }
  const v = hod.reduce(plusR);
  kroky.push(k('Sečti:', `${hod.map((x) => texR(x)).join(' + ')} = ${texR(v)}`));
  return { zadaniTex, kroky, zaverTex: `${zadaniTex} = ${texUC({ x: v, j: na })}`, vysl: v, jednotka: na };
}

/** Údaj rozložený na víc jednotek dělením se zbytkem: 155 min = 2 h 35 min, 2,4 h = 2 h 24 min. */
export function rozlozPostupC(casti: UdajC[], jednotky: JednotkaC[]): ReseniC {
  const js = [...jednotky].sort((a, b) => porovnejR(b.f, a.f));
  if (js.length < 2) throw new ChybaC('Vyber aspoň dvě jednotky, na které údaj rozložíš.');
  for (const j of js) if (j.skupina !== casti[0].j.skupina) throw new ChybaC('Roky a měsíce nejde rozložit na dny a hodiny: měsíce mají různý počet dní.');
  for (let i = 1; i < js.length; i++) if (!schodyC(js[i - 1], js[i])) throw new ChybaC('Neznám převodní vztah mezi vybranými jednotkami.');
  const nejmensi = js[js.length - 1];
  const zadaniTex = texSlozeny(casti);
  const celkem = delR(hodnotaC(casti), nejmensi.f);
  if (celkem.j !== 1n) throw new ChybaC(`Údaj nevyjde v celých ${nejmensi.kolik}. Přidej menší jednotku.`);
  if (celkem.c < 0n) throw new ChybaC('Rozložit jde jen kladný údaj.');
  const T = Number(celkem.c);
  const vysl = rozdel(T, js, nejmensi);
  const zaverTex = `${zadaniTex} = ${texSlozeny(vysl)}`;
  const kroky: Krok[] = [];

  // desetinná část největší jednotky: 2,4 h = 2 h + 0,4 h, 0,4 h = 0,4 · 60 min = 24 min
  const u = casti[0];
  if (casti.length === 1 && js.length === 2 && u.j.id === js[0].id && u.x.j !== 1n) {
    const cele = r(u.x.c / u.x.j);
    const zb = minusR(u.x, cele);
    const kk = delR(js[0].f, js[1].f);
    const m = kratR(zb, kk);
    if (m.j === 1n) {
      const tj = (x: R, j: JednotkaC) => texUC({ x, j });
      kroky.push(k(`Rozděl údaj na celé ${js[0].na} a zbytek:`, `${texUC(u)} = ${tj(cele, js[0])} + ${texCislo(zb, u.zlomkem)}\\ \\text{${tvarJ(zb, js[0])}}`));
      kroky.push(k(`Zbytek převeď na ${js[1].na}: $1\\ \\text{${tvarJ(r(1), js[0])}} = ${tj(kk, js[1])}$, násob ${textR(kk)}.`, `${texCislo(zb, u.zlomkem)} \\cdot ${texR(kk)} = ${texR(m)}`));
      return { zadaniTex, kroky, zaverTex, rozklad: vysl };
    }
  }

  if (!(casti.length === 1 && u.j.id === nejmensi.id)) {
    const p = prevodPostupC(casti, nejmensi);
    kroky.push(k(`Nejdřív převeď celý údaj na ${nejmensi.na}.`), ...p.kroky);
  }
  let zbyva = T;
  for (let i = js.length - 2; i >= 0; i--) {
    const vetsi = js[i];
    const mensi = js[i + 1];
    const kk = Number(delR(vetsi.f, mensi.f).c);
    const q = Math.floor(zbyva / kk);
    const z = zbyva % kk;
    const zk = (n: number) => texR(r(n));
    kroky.push(
      k(
        `$1\\ \\text{${tvarJ(r(1), vetsi)}} = ${zk(kk)}\\ \\text{${tvarJ(r(kk), mensi)}}$. Kolik celých ${vetsi.kolik} se vejde do ${textR(r(zbyva))} ${mensi.zn ?? mensi.tvary![zbyva === 1 ? 3 : 2]}? Vyděl se zbytkem: ${
          z === 0 ? 'zbytek je 0.' : `zbytek ${z} ${tvarJ(r(z), mensi)} zůstane.`
        }`,
        z === 0 ? `${zk(zbyva)} : ${zk(kk)} = ${zk(q)}` : `${zk(zbyva)} : ${zk(kk)} = ${zk(q)}\\ (\\text{zb.}\\ ${zk(z)})`,
      ),
    );
    zbyva = q;
  }
  return { zadaniTex, kroky, zaverTex, rozklad: vysl };
}

// ---------------------------------------------------------------------------
// Denní doba: doba mezi časy, posun času

/** Doba od jednoho času do druhého po skocích přes celou hodinu (i přes půlnoc). */
export function dobaPostup(od: number, do_: number): ReseniC {
  const pres = do_ <= od;
  const konec = pres ? do_ + 1440 : do_;
  const T = konec - od;
  const zadaniTex = `\\text{od ${textCas(od)} do ${textCas(do_)}}`;
  const kroky: Krok[] = [];
  const skoky: number[] = [];
  const celaPo = Math.ceil(od / 60) * 60;
  const celaPred = Math.floor(konec / 60) * 60;
  if (pres) kroky.push(k(`Druhý čas je menší než první, a tak mezi nimi je půlnoc. Půlnoc je ${textCas(1440)} jednoho dne a zároveň 0.00 dalšího dne.`));
  if (celaPo > celaPred) {
    // stejná hodina: jen minuty
    kroky.push(k('Oba časy jsou ve stejné hodině, odečti minuty:', `${konec % 60} - ${od % 60} = ${T}`));
    return { zadaniTex, kroky, zaverTex: `${texCas(konec)} - ${texCas(od)} = ${texDoba(T)}`, minut: T };
  }
  if (celaPo > od) {
    skoky.push(celaPo - od);
    kroky.push(k(`Od ${textCas(od)} do celé hodiny ${textCas(celaPo)} je ${textDoba(celaPo - od)}.`));
  }
  if (celaPred > celaPo) {
    const h = (celaPred - celaPo) / 60;
    skoky.push(celaPred - celaPo);
    const pulnoc = celaPo < 1440 && celaPred > 1440 ? ' (přes půlnoc)' : celaPred === 1440 ? ' (do půlnoci)' : '';
    kroky.push(k(`Od ${textCas(celaPo)} do ${textCas(celaPred)}${pulnoc} ${h === 1 ? 'je' : h <= 4 ? 'jsou' : 'je'} ${h} h.`));
  }
  if (konec > celaPred) {
    skoky.push(konec - celaPred);
    kroky.push(k(`Od ${celaPred === 1440 ? 'půlnoci (0.00)' : textCas(celaPred)} do ${textCas(konec)} je ${textDoba(konec - celaPred)}.`));
  }
  if (skoky.length > 1) {
    const soucet = skoky.map((m) => (m % 60 === 0 ? `${m / 60}\\ \\text{h}` : `${m}\\ \\text{min}`)).join(' + ');
    const minut = skoky.filter((m) => m % 60 !== 0).reduce((a, b) => a + b, 0);
    const hodin = skoky.filter((m) => m % 60 === 0).reduce((a, b) => a + b, 0) / 60;
    if (minut >= 60) kroky.push(k(`Sečti skoky. Minut je víc než 60, a tak z nich vznikne další hodina:`, `${soucet} = ${texHM(hodin, minut)} = ${texDoba(T)}`));
    else kroky.push(k('Sečti skoky:', `${soucet} = ${texDoba(T)}`));
  }
  const zaverTex = pres ? `(${texCas(1440)} - ${texCas(od)}) + ${texCas(do_)} = ${texDoba(T)}` : `${texCas(do_)} - ${texCas(od)} = ${texDoba(T)}`;
  if (!pres) kroky.push(k('Zkouška: k prvnímu času přičti výsledek.', `${texCas(od)} + ${texDoba(T)} = ${texCas(do_)}`));
  return { zadaniTex, kroky, zaverTex, minut: T };
}

const dneSlovy = (d: number) => (d === 1 ? 'následujícího dne' : d === -1 ? 'předchozího dne' : d > 1 ? `o ${d} dny později` : `o ${-d} dny dříve`);

/** Výsledný čas v LaTeXu, se dnem, když se změnil: \text{2.15 následujícího dne}. */
export const texCasDen = (min: number, den: number) => (den ? `\\text{${textCas(min)} ${dneSlovy(den)}}` : texCas(min));
export const textCasDen = (min: number, den: number) => (den ? `${textCas(min)} ${dneSlovy(den)}` : textCas(min));

/** Kroky přičtení (odečtení) doby k času „na hodinách“: zvlášť hodiny, zvlášť minuty. */
function posunKroky(cas: number, op: '+' | '-', o: number): { kroky: Krok[]; vysl: number; den: number } {
  const kroky: Krok[] = [];
  let h = Math.floor(cas / 60);
  let m = cas % 60;
  const oh = Math.floor(o / 60);
  const om = o % 60;
  const zapis = `${texHM(h, m)}`;
  if (op === '+') {
    const h2 = h + oh;
    const m2 = m + om;
    kroky.push(k(`Zapiš čas ${textCas(cas)} jako ${h} h${m ? ` ${m} min` : ''}. Přičti zvlášť hodiny a zvlášť minuty:`, `${zapis} + ${texHM(oh, om)} = ${texHM(h2, m2)}`));
    h = h2;
    m = m2;
    if (m >= 60) {
      kroky.push(k(`${m} min je víc než hodina: ${m} min = 1 h ${m - 60} min.`, `${texHM(h, m)} = ${texHM(h + 1, m - 60)}`));
      h += 1;
      m -= 60;
    }
    let den = 0;
    while (h >= 24) {
      kroky.push(k(`Vyšlo ${h} h, to je přes půlnoc: celý den má 24 h. Odečti 24 h, čas je ${den === 0 ? 'následujícího dne' : 'o další den později'}.`, `${texHM(h, m)} - 24\\ \\text{h} = ${texHM(h - 24, m)}`));
      h -= 24;
      den++;
    }
    return { kroky, vysl: h * 60 + m, den };
  }
  let den = 0;
  if (h * 60 + m < o) {
    // před půlnocí: přičti 24 h (předchozí den)
    const n = Math.ceil((o - (h * 60 + m)) / 1440);
    kroky.push(k(`Odečítáš víc, než kolik uběhlo od půlnoci, výsledek bude ${n === 1 ? 'předchozí den' : 'o víc dní dříve'}. Přičti ${24 * n} h, ať je od čeho odečítat:`, `${texHM(h, m)} + ${24 * n}\\ \\text{h} = ${texHM(h + 24 * n, m)}`));
    h += 24 * n;
    den = -n;
  }
  if (m < om) {
    kroky.push(k(`${m} min je méně než ${om} min. Rozměň jednu hodinu na 60 min:`, `${texHM(h, m)} = ${h - 1}\\ \\text{h}\\ ${m + 60}\\ \\text{min}`));
    h -= 1;
    m += 60;
  }
  const h2 = h - oh;
  const m2 = m - om;
  kroky.push(k('Odečti zvlášť hodiny a zvlášť minuty:', `${texHM(h, m)} - ${texHM(oh, om)} = ${texHM(h2, m2)}`));
  return { kroky, vysl: h2 * 60 + m2, den };
}

/** Čas plus (minus) doba: v kolik přijede, v kolik musí vyjít. */
export function posunPostup(cas: number, op: '+' | '-', o: number): ReseniC {
  const zadaniTex = `${texCas(cas)} ${op} ${texDoba(o)}`;
  const p = posunKroky(cas, op, o);
  return { zadaniTex, kroky: p.kroky, zaverTex: `${zadaniTex} = ${texCasDen(p.vysl, p.den)}`, minut: p.vysl, den: p.den };
}

// ---------------------------------------------------------------------------
// Časová pásma

export interface Mesto {
  id: string;
  /** 1. pád */
  nazev: string;
  /** 6. pád s předložkou: v Tokiu */
  v: string;
  /** posun proti UTC v minutách v lednu (u nás zimní, standardní čas) */
  leden: number;
  /** posun proti UTC v minutách v červenci */
  cervenec: number;
  /** pásmo v databázi IANA (testy ho porovnávají s Intl) */
  tz: string;
}

/** Posuny ověřené testem proti databázi časových pásem IANA (Intl.DateTimeFormat). */
export const MESTA: Mesto[] = [
  { id: 'honolulu', nazev: 'Honolulu', v: 'v Honolulu', leden: -600, cervenec: -600, tz: 'Pacific/Honolulu' },
  { id: 'losangeles', nazev: 'Los Angeles', v: 'v Los Angeles', leden: -480, cervenec: -420, tz: 'America/Los_Angeles' },
  { id: 'mexiko', nazev: 'Mexiko (město)', v: 'v Mexiku', leden: -360, cervenec: -360, tz: 'America/Mexico_City' },
  { id: 'chicago', nazev: 'Chicago', v: 'v Chicagu', leden: -360, cervenec: -300, tz: 'America/Chicago' },
  { id: 'newyork', nazev: 'New York', v: 'v New Yorku', leden: -300, cervenec: -240, tz: 'America/New_York' },
  { id: 'rio', nazev: 'Rio de Janeiro', v: 'v Riu de Janeiro', leden: -180, cervenec: -180, tz: 'America/Sao_Paulo' },
  { id: 'reykjavik', nazev: 'Reykjavík', v: 'v Reykjavíku', leden: 0, cervenec: 0, tz: 'Atlantic/Reykjavik' },
  { id: 'londyn', nazev: 'Londýn', v: 'v Londýně', leden: 0, cervenec: 60, tz: 'Europe/London' },
  { id: 'lisabon', nazev: 'Lisabon', v: 'v Lisabonu', leden: 0, cervenec: 60, tz: 'Europe/Lisbon' },
  { id: 'praha', nazev: 'Praha', v: 'v Praze', leden: 60, cervenec: 120, tz: 'Europe/Prague' },
  { id: 'ateny', nazev: 'Atény', v: 'v Aténách', leden: 120, cervenec: 180, tz: 'Europe/Athens' },
  { id: 'kahira', nazev: 'Káhira', v: 'v Káhiře', leden: 120, cervenec: 180, tz: 'Africa/Cairo' },
  { id: 'kyjev', nazev: 'Kyjev', v: 'v Kyjevě', leden: 120, cervenec: 180, tz: 'Europe/Kyiv' },
  { id: 'moskva', nazev: 'Moskva', v: 'v Moskvě', leden: 180, cervenec: 180, tz: 'Europe/Moscow' },
  { id: 'istanbul', nazev: 'Istanbul', v: 'v Istanbulu', leden: 180, cervenec: 180, tz: 'Europe/Istanbul' },
  { id: 'dubaj', nazev: 'Dubaj', v: 'v Dubaji', leden: 240, cervenec: 240, tz: 'Asia/Dubai' },
  { id: 'dilli', nazev: 'Dillí', v: 'v Dillí', leden: 330, cervenec: 330, tz: 'Asia/Kolkata' },
  { id: 'bangkok', nazev: 'Bangkok', v: 'v Bangkoku', leden: 420, cervenec: 420, tz: 'Asia/Bangkok' },
  { id: 'peking', nazev: 'Peking', v: 'v Pekingu', leden: 480, cervenec: 480, tz: 'Asia/Shanghai' },
  { id: 'singapur', nazev: 'Singapur', v: 'v Singapuru', leden: 480, cervenec: 480, tz: 'Asia/Singapore' },
  { id: 'tokio', nazev: 'Tokio', v: 'v Tokiu', leden: 540, cervenec: 540, tz: 'Asia/Tokyo' },
  { id: 'sydney', nazev: 'Sydney', v: 'v Sydney', leden: 660, cervenec: 600, tz: 'Australia/Sydney' },
];

export const mesto = (id: string): Mesto => {
  const m = MESTA.find((x) => x.id === id);
  if (!m) throw new ChybaC(`Město „${id}“ v tabulce není.`);
  return m;
};

/** Posun v textu: UTC+1, UTC−5, UTC+5:30, UTC. */
export function textUTC(posun: number): string {
  if (posun === 0) return 'UTC';
  const a = Math.abs(posun);
  return `UTC${posun < 0 ? '−' : '+'}${Math.floor(a / 60)}${a % 60 ? `:${String(a % 60).padStart(2, '0')}` : ''}`;
}

/** Posun ze zápisu „UTC+1“, „+5:30“, „-5“, „UTC−3“, „UTC“; v minutách, nebo null. */
export function prectiUTC(vstup: string): number | null {
  const s = vstup.trim().replace(/[−–]/g, '-');
  if (/^(UTC|GMT)$/i.test(s)) return 0;
  const m = s.match(/^(?:UTC|GMT)?\s*([+-])\s*(\d{1,2})(?::(\d{2}))?$/i);
  if (!m) return null;
  const h = Number(m[2]);
  const mm = m[3] ? Number(m[3]) : 0;
  if (h > 14 || mm > 59) return null;
  return (m[1] === '-' ? -1 : 1) * (h * 60 + mm);
}

export interface Misto {
  nazev: string;
  v: string;
  posun: number;
}

const hodinR = (min: number) => r(min, 60);
const texPosunH = (min: number) => (min < 0 ? `(${texR(hodinR(min))})` : texR(hodinR(min)));

/** Čas v jednom místě převedený na čas v jiném časovém pásmu. */
export function pasmoPostup(cas: number, a: Misto, b: Misto): ReseniC {
  const rozdil = b.posun - a.posun;
  const zadaniTex = `${texCas(cas)}\\ \\text{${a.v}}`;
  const kroky: Krok[] = [
    k(
      `${a.v[0].toUpperCase()}${a.v.slice(1)} platí čas ${textUTC(a.posun)}, ${b.v} ${textUTC(b.posun)}. Od posunu cíle odečti posun výchozího místa, tím zjistíš rozdíl v hodinách:`,
      `${texR(hodinR(b.posun))} - ${texPosunH(a.posun)} = ${texR(hodinR(rozdil))}`,
    ),
  ];
  if (rozdil === 0) {
    kroky.push(k(`Rozdíl je 0, obě místa mají stejný čas.`));
    return { zadaniTex, kroky, zaverTex: `${texCas(cas)}\\ \\text{${a.v}} = ${texCas(cas)}\\ \\text{${b.v}}`, minut: cas, den: 0 };
  }
  const o = Math.abs(rozdil);
  if (o % 60) kroky.push(k(`Rozdíl ${textR(hodinR(o))} h je ${textDoba(o)}.`, `${texR(hodinR(o))}\\ \\text{h} = ${texDoba(o)}`));
  kroky.push(
    k(
      rozdil > 0
        ? `Kladný rozdíl: ${b.v} je o ${textDoba(o)} víc (je to dál na východ). K času přičti ${textDoba(o)}.`
        : `Záporný rozdíl: ${b.v} je o ${textDoba(o)} méně (je to dál na západ). Od času odečti ${textDoba(o)}.`,
    ),
  );
  const p = posunKroky(cas, rozdil > 0 ? '+' : '-', o);
  kroky.push(...p.kroky);
  return { zadaniTex, kroky, zaverTex: `${texCas(cas)} ${rozdil > 0 ? '+' : '-'} ${texDoba(o)} = ${texCasDen(p.vysl, p.den)}`, minut: p.vysl, den: p.den };
}

// ---------------------------------------------------------------------------
// Kalendář

export const MESICE = ['leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec'];
/** 2. pád: do konce ledna */
export const MESICE_2 = ['ledna', 'února', 'března', 'dubna', 'května', 'června', 'července', 'srpna', 'září', 'října', 'listopadu', 'prosince'];

export const jePrestupny = (rok: number) => (rok % 4 === 0 && rok % 100 !== 0) || rok % 400 === 0;
export const dniVMesici = (m: number, rok: number) => [31, jePrestupny(rok) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];

/** Je rok přestupný? Postup podle pravidla gregoriánského kalendáře. */
export function prestupnyPostup(rok: number): ReseniC {
  const zadaniTex = `\\text{rok ${rok}}`;
  const kroky: Krok[] = [k('Přestupný je rok dělitelný 4. Výjimka: rok dělitelný 100 přestupný není, ledaže je dělitelný i 400.')];
  const del = (d: number) => (rok % d === 0 ? `${rok} : ${d} = ${rok / d}` : `${rok} : ${d} = ${Math.floor(rok / d)}\\ (\\text{zb.}\\ ${rok % d})`);
  const ano = jePrestupny(rok);
  kroky.push(k(rok % 4 === 0 ? `Je rok ${rok} dělitelný 4? Ano:` : `Je rok ${rok} dělitelný 4? Ne, zbytek není 0:`, del(4)));
  if (rok % 4 === 0) {
    kroky.push(k(rok % 100 === 0 ? 'Rok je dělitelný i 100, je to výjimka. Rozhodne dělitelnost 400:' : 'Dělitelný 100 není, výjimka se ho netýká:', del(100)));
    if (rok % 100 === 0) kroky.push(k(rok % 400 === 0 ? 'Dělitelný 400 je, takže přestupný je.' : 'Dělitelný 400 není, takže přestupný není.', del(400)));
  }
  kroky.push(k(ano ? `Únor má v roce ${rok} 29 dní a celý rok 366 dní.` : `Únor má v roce ${rok} 28 dní a celý rok 365 dní.`));
  return { zadaniTex, kroky, zaverTex: ano ? `\\text{Ano, je přestupný.}` : `\\text{Ne, není přestupný.}` };
}

export interface Datum {
  d: number;
  m: number;
}
export const textDatum = (x: Datum) => `${x.d}. ${x.m}.`;
export const textDatumSlovy = (x: Datum) => `${x.d}. ${MESICE_2[x.m - 1]}`;

/** Kolik dní uplyne od jednoho data do druhého ve stejném roce (první den se nepočítá). */
export function dnyPostup(od: Datum, do_: Datum, rok: number): ReseniC {
  for (const x of [od, do_]) if (x.m < 1 || x.m > 12 || x.d < 1 || x.d > dniVMesici(x.m, rok)) throw new ChybaC(`Datum ${textDatum(x)} ${rok} neexistuje.`);
  if (do_.m < od.m || (do_.m === od.m && do_.d <= od.d)) throw new ChybaC('Druhé datum musí být později než první (ve stejném roce).');
  const zadaniTex = `\\text{od ${textDatumSlovy(od)} do ${textDatumSlovy(do_)} ${rok}}`;
  const kroky: Krok[] = [];
  const unor = od.m <= 2 && do_.m >= 2;
  if (unor) kroky.push(k(`Počítáš i s únorem. Rok ${rok} ${jePrestupny(rok) ? 'je přestupný, únor má 29 dní' : 'není přestupný, únor má 28 dní'}.`));
  if (od.m === do_.m) {
    const n = do_.d - od.d;
    kroky.push(k('Obě data jsou ve stejném měsíci, odečti dny:', `${do_.d} - ${od.d} = ${n}`));
    return { zadaniTex, kroky, zaverTex: `${do_.d} - ${od.d} = ${n}\\ \\text{${tvarJ(r(n), jednotkaC('den'))}}`, minut: n };
  }
  const casti: number[] = [];
  const prvni = dniVMesici(od.m, rok) - od.d;
  casti.push(prvni);
  kroky.push(k(`Do konce ${MESICE_2[od.m - 1]} (má ${dniVMesici(od.m, rok)} dní) uplyne:`, `${dniVMesici(od.m, rok)} - ${od.d} = ${prvni}`));
  for (let m = od.m + 1; m < do_.m; m++) {
    casti.push(dniVMesici(m, rok));
    kroky.push(k(`Celý ${MESICE[m - 1]}: ${dniVMesici(m, rok)} dní.`));
  }
  casti.push(do_.d);
  kroky.push(k(`Od začátku ${MESICE_2[do_.m - 1]} do ${textDatumSlovy(do_)}: ${do_.d} ${tvarJ(r(do_.d), jednotkaC('den'))}.`));
  const n = casti.reduce((a, b) => a + b, 0);
  kroky.push(k('Sečti:', `${casti.join(' + ')} = ${n}`));
  return { zadaniTex, kroky, zaverTex: `${casti.join(' + ')} = ${n}\\ \\text{${tvarJ(r(n), jednotkaC('den'))}}`, minut: n };
}

// ---------------------------------------------------------------------------
// Jízdní řád

/** Jízdní řád: stanice v řádcích, spoje ve sloupcích, časy v minutách od půlnoci (null = nestaví). */
export interface JizdniRadZadani {
  nadpis: string;
  stanice: string[];
  spoje: { nazev: string; casy: (number | null)[] }[];
}

// ---------------------------------------------------------------------------
// Zadání pro texty a kalkulačku

export type ZadaniC =
  /** převod, i složeného údaje, např. {{ typ: 'prevod', x: '2 h 15 min', na: 'min' }} */
  | { typ: 'prevod'; x: string; na: string }
  /** rozklad na víc jednotek, např. {{ typ: 'rozloz', x: '135 min', na: ['h', 'min'] }} */
  | { typ: 'rozloz'; x: string; na: string[] }
  /** doba mezi časy, např. {{ typ: 'doba', od: '7.45', do: '10.20' }} */
  | { typ: 'doba'; od: string; do: string }
  /** čas plus nebo minus doba, např. {{ typ: 'posun', cas: '14.35', op: '+', o: '2 h 50 min' }} */
  | { typ: 'posun'; cas: string; op: '+' | '-'; o: string }
  /** časová pásma, města z tabulky MESTA nebo posuny, např. {{ typ: 'pasmo', cas: '10.00', z: 'praha', na: 'tokio' }} */
  | { typ: 'pasmo'; cas: string; z: string; na: string; mesic?: 'leden' | 'cervenec' }
  /** počet dní mezi daty, např. {{ typ: 'dny', od: '15. 3.', do: '2. 4.', rok: 2027 }} */
  | { typ: 'dny'; od: string; do: string; rok: number }
  /** přestupný rok */
  | { typ: 'prestupny'; rok: number };

export function udajeZVstupu(s: string): UdajC[] {
  const u = prectiUdajeC(s);
  if (!u) throw new ChybaC(`Údaji „${s}“ nerozumím. Piš číslo a jednotku, třeba 2,5 h, 3/4 h, 90 min nebo 2 h 35 min.`);
  return u;
}

export function casZVstupu(s: string): number {
  const c = prectiCas(s);
  if (c === null) throw new ChybaC(`Času „${s}“ nerozumím. Piš hodiny a minuty s tečkou nebo dvojtečkou, třeba 7.45 nebo 7:45.`);
  return c;
}

/** Doba v minutách ze zápisu „2 h 35 min“, „90 min“, „1,5 h“. */
export function dobaZVstupu(s: string): number {
  const u = udajeZVstupu(s);
  const m = delR(hodnotaC(u), r(60));
  if (u[0].j.skupina !== 'kratke' || m.j !== 1n || m.c < 0n) throw new ChybaC(`Dobu „${s}“ potřebuju v celých minutách, třeba 2 h 35 min.`);
  return Number(m.c);
}

function datumZVstupu(s: string): Datum {
  const m = s.trim().match(/^(\d{1,2})\s*\.\s*(\d{1,2})\s*\.?$/);
  if (!m) throw new ChybaC(`Datu „${s}“ nerozumím. Piš den a měsíc, třeba 15. 3.`);
  return { d: Number(m[1]), m: Number(m[2]) };
}

/** Místo z tabulky měst, nebo zadaný posun (UTC+3). */
export function mistoZVstupu(s: string, mesic: 'leden' | 'cervenec' = 'leden'): Misto {
  const m = MESTA.find((x) => x.id === s || x.nazev.toLowerCase() === s.trim().toLowerCase());
  if (m) return { nazev: m.nazev, v: m.v, posun: m[mesic] };
  const p = prectiUTC(s);
  if (p === null) throw new ChybaC(`Místo „${s}“ neznám. Vyber město, nebo napiš posun, třeba UTC+3.`);
  return { nazev: textUTC(p), v: `v pásmu ${textUTC(p)}`, posun: p };
}

export function resC(z: ZadaniC): { r: ReseniC; titulek: string[] } {
  switch (z.typ) {
    case 'prevod': {
      const na = jednotkaC(z.na);
      const res = prevodPostupC(udajeZVstupu(z.x), na);
      return { r: res, titulek: ['převeď ', res.zadaniTex, ` na ${na.na}`] };
    }
    case 'rozloz': {
      const js = z.na.map(jednotkaC);
      const res = rozlozPostupC(udajeZVstupu(z.x), js);
      return { r: res, titulek: ['zapiš ', res.zadaniTex, ` v ${js.map((j) => j.zn ?? j.kolik).join(' a ')}`] };
    }
    case 'doba': {
      const res = dobaPostup(casZVstupu(z.od), casZVstupu(z.do));
      return { r: res, titulek: [`kolik času uplyne od ${textCas(casZVstupu(z.od))} do ${textCas(casZVstupu(z.do))}?`] };
    }
    case 'posun': {
      const res = posunPostup(casZVstupu(z.cas), z.op, dobaZVstupu(z.o));
      return { r: res, titulek: ['', res.zadaniTex] };
    }
    case 'pasmo': {
      const a = mistoZVstupu(z.z, z.mesic);
      const b = mistoZVstupu(z.na, z.mesic);
      const res = pasmoPostup(casZVstupu(z.cas), a, b);
      return { r: res, titulek: [`${a.v} je ${textCas(casZVstupu(z.cas))}, kolik je ${b.v}?`] };
    }
    case 'dny': {
      const od = datumZVstupu(z.od);
      const d = datumZVstupu(z.do);
      const res = dnyPostup(od, d, z.rok);
      return { r: res, titulek: [`kolik dní uplyne od ${textDatumSlovy(od)} do ${textDatumSlovy(d)} ${z.rok}?`] };
    }
    case 'prestupny': {
      const res = prestupnyPostup(z.rok);
      return { r: res, titulek: [`je rok ${z.rok} přestupný?`] };
    }
  }
}

/** Náhled vstupu žáka v LaTeXu: denní doba (rezim „cas“), nebo číslo či údaj s jednotkami. */
export function nahledC(s: string, rezim: 'cas' | 'doba' = 'doba'): string | null {
  if (rezim === 'cas') {
    const c = prectiCas(s);
    return c === null ? null : texCas(c);
  }
  const x = prectiCisloC(s);
  if (x) return texCislo(x.x, x.zlomkem);
  const u = prectiUdajeC(s);
  if (u) return texSlozeny(u);
  const d = s.trim().match(/^(\d+):(\d{2})$/);
  if (d && Number(d[2]) < 60) return `${d[1]}\\ \\text{h}\\ ${Number(d[2])}\\ \\text{min}`;
  return null;
}

// ---------------------------------------------------------------------------
// Kontrola odpovědí

type Hodnoceni = { stav: 'spravne' | 'spatne' | 'neplatne' | 'zkratit'; zprava: string };
const SPRAVNE: Hodnoceni = { stav: 'spravne', zprava: 'Správně!' };
const SPATNE = 'To není správně. Zkus to znovu, nebo si nech poradit.';

/** Denní doba: „17.25“ i „17:25“; dopolední čas místo odpoledního dostane upozornění. */
export function zkontrolujCas(spravne: number, vstup: string): Hodnoceni {
  const c = prectiCas(vstup);
  if (c === null) {
    const u = prectiUdajeC(vstup);
    if (u && u.every((x) => x.j.id === 'h' || x.j.id === 'min')) {
      const m = delR(hodnotaC(u), r(60));
      if (m.j === 1n && Number(m.c) === spravne) return { stav: 'zkratit', zprava: `Hodnota sedí, ale denní dobu zapiš jako ${textCas(spravne)}.` };
    }
    return { stav: 'neplatne', zprava: 'Napiš čas jako hodiny a minuty s tečkou nebo dvojtečkou, minuty vždy dvojmístně: 17.25, 17:25 nebo 7.05.' };
  }
  if (c === spravne) return SPRAVNE;
  if ((c + 720) % 1440 === spravne) return { stav: 'spatne', zprava: 'Skoro: liší se to přesně o 12 hodin. Čas piš od 0.00 do 23.59, odpoledne je třeba 17.25, ne 5.25.' };
  return { stav: 'spatne', zprava: SPATNE };
}

/** Doba v daných jednotkách: „2 h 35 min“, „2:35“, u jedné jednotky stačí číslo. */
export function zkontrolujDobu(hodnota: string, jednotky: string[], vstup: string): Hodnoceni {
  const h = prectiCislo(hodnota)!;
  const js = jednotky.map(jednotkaC);
  const nazvy = js.map((j) => j.zn ?? j.kolik).join(' a ');
  const s = vstup.trim();
  let u: UdajC[] | null = null;
  const c = prectiCisloC(s);
  if (c) {
    if (js.length > 1) return { stav: 'neplatne', zprava: `Napiš výsledek s jednotkami, třeba ${js.map((j, i) => `${[2, 35, 10][i]} ${tvarJ(r([2, 35, 10][i]), j)}`).join(' ')}.` };
    u = [{ x: c.x, j: js[0] }];
  } else {
    const d = s.match(/^(\d+)\s*:\s*(\d{2})$/);
    if (d && js.length === 2) u = [{ x: r(Number(d[1])), j: js[0] }, { x: r(Number(d[2])), j: js[1] }];
    else u = prectiUdajeC(s);
  }
  if (!u) return { stav: 'neplatne', zprava: `Tomuhle zápisu nerozumím. Napiš číslo a jednotku, třeba ${js.length > 1 ? '2 h 35 min' : `150 ${js[0].zn ?? js[0].tvary![2]}`}.` };
  if (u[0].j.skupina !== js[0].skupina) return { stav: 'spatne', zprava: `${SPATNE} Výsledek má být v ${nazvy}.` };
  if (porovnejR(hodnotaC(u), h) !== 0) return { stav: 'spatne', zprava: SPATNE };
  const vJednotkach = u.every((x) => js.some((j) => j.id === x.j.id));
  if (!vJednotkach) return { stav: 'zkratit', zprava: `Hodnota sedí, ale výsledek napiš v ${nazvy}.` };
  for (const x of u) {
    const i = js.findIndex((j) => j.id === x.j.id);
    if (i > 0 && porovnejR(x.x, delR(js[i - 1].f, js[i].f)) >= 0) {
      return { stav: 'zkratit', zprava: `Hodnota sedí, ale ${x.j.kolik} musí být méně než ${textR(delR(js[i - 1].f, js[i].f))}. Převeď je na ${js[i - 1].na}.` };
    }
    if (js.length > 1 && x.x.j !== 1n) return { stav: 'zkratit', zprava: `Hodnota sedí, ale piš celá čísla, třeba 2 h 24 min místo 2,4 h.` };
  }
  return SPRAVNE;
}

/** Ukázka zápisu doby v daných jednotkách pro políčko: „2 h 35 min“, „3 týdny 4 dny“. */
export function ukazkaDoby(jednotky: string[]): string {
  const cisla = jednotky.length === 3 ? [1, 6, 40] : jednotky[0] === 'h' ? [2, 35] : [3, 4];
  return jednotky.map((id, i) => `${cisla[i]} ${tvarJ(r(cisla[i]), jednotkaC(id))}`).join(' ');
}
