// Generátor příkladů k tématu 2.26 (jehlan, kužel, koule). Úrovně podle metodické podpory RVP:
//   Na začátku: „Rozpozná tělesa (hranol, válec, jehlan, kužel a kouli).“ (MAT-MAT-003-ZV9-007),
//     síť jehlanu a kužele (MAT-MAT-003-ZV9-008 Splněno „Určí síť běžného trojrozměrného tělesa
//     (tzn. hranolu, válce, kuželu či jehlanu).“), stěny a hrany jehlanu, plášť a povrch jehlanu,
//     když je stěnová výška daná, objem jehlanu s celými čísly;
//   Na cestě: „Řeší úlohy … které zahrnují výpočet povrchu běžného mnohostěnu (tzn. … pravidelného
//     čtyřbokého jehlanu …)“ (MAT-MAT-002-ZV9-005 Splněno) a použití Pythagorovy věty: stěnová
//     výška, povrch a objem jehlanu z hrany a výšky; rozšíření: objem a povrch kužele a koule;
//   Splněno: výpočty zpátky (výška z objemu, hrana z objemu, stěnová výška z povrchu, poloměr
//     koule z objemu nebo povrchu, výška a poloměr kužele z objemu), boční hrana, slovní úlohy
//     (střecha věže, stan, těžítko, hromada písku, kornout, míč, kopule, ocelová kulička,
//     dopravní kužel, trychtýř).
// Slovní úlohy vycházejí z materiálu 1. ZŠ Lovosice (střecha, stan, těžítko, hromada písku,
// kornout) a jsou počítané knihovnou jehlan-kuzel-koule.ts. Čísla jsou vybraná tak, aby
// stěnová výška a strana kužele vyšly většinou přesně (pythagorejské trojice); když nevyjdou,
// pokyn řekne, ať se mezivýsledky nezaokrouhlují. Typické chybné odpovědi (bez třetiny, výška
// místo stěnové výšky, průměr místo poloměru, jen plášť, jiné π, zaokrouhlený mezivýsledek)
// dostanou radu.

import type { Krok } from './zlomky.ts';
import { kratR, r, strR, texR, textR, type R } from './mocniny-deseti.ts';
import { jednotka, zaokrouhli } from './jednotky.ts';
import { naMist, type Pi } from './kruh.ts';
import {
  jehlanPostup,
  jehlanZpetPostup,
  koulePostup,
  kouleZpetPostup,
  kuzelPostup,
  kuzelZObjemuPostup,
  obrazekJehlanu,
  obrazekKuzele,
  objemJehlanuSpPostup,
  prectiJK,
  type CoJ,
  type CoKoule,
  type CoKuzel,
  type DanoJ,
  type ZnameKuzel,
} from './jehlan-kuzel-koule.ts';
import type { ObrazekT, ReseniT } from './telesa.ts';
import type { Odpoved, Priklad, RadaOdpovedi, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;
type Gen = (rr: Rng, id: string, u: Uroven) => Priklad;

// ---------------------------------------------------------------------------
// Pomocné funkce

/** Číslo n/10^d jako zápis do zadání: „2,5“. */
const zd = (n: number, d = 0) => textR(r(Math.round(n * 10 ** d), 10 ** d));
const bez = (s: string) => s.replace(/ /g, '');
const T = (j: string) => jednotka(j).tex;
const Jt = (j: string) => jednotka(j).text;
const JMENO_J: Record<string, string> = { l: 'litry', ml: 'mililitry', hl: 'hektolitry' };
const num = (x: R) => Number(x.c) / Number(x.j);
const cis = (s: string) => Number(bez(s).replace(',', '.'));
const D = (s: string, j?: string) => prectiJK(bez(s), j);
const rn = (x: number): R => r(Math.round(x * 10000), 10000);
const rovna = (a: R, b: R) => a.c === b.c && a.j === b.j;
const PI_C = (p: Pi) => (p === '22/7' ? 22 / 7 : p === 'kalkulacka' ? Math.PI : 3.14);

function pokynPi(p: Pi | null, zaokrouhlit: boolean, mist = 2, nezaokr = false): string {
  const pi = p === null ? '' : p === '22/7' ? 'Počítej s $\\pi \\doteq \\frac{22}{7}$.' : p === 'kalkulacka' ? 'Počítej s π z kalkulačky.' : 'Počítej s $\\pi \\doteq 3{,}14$.';
  const mez = nezaokr ? ' Mezivýsledky nezaokrouhluj.' : '';
  return `${pi}${zaokrouhlit ? `${pi ? ' ' : ''}Výsledek zaokrouhli ${naMist(mist)}.` : ''}${mez}`.trim();
}

/** Rady k typickým chybám: hodnoty v jednotce výsledku; hodnota stejná jako správná se vynechá. */
function rady(spravne: R, kandidati: [R | number | null | undefined, string, number?][]): RadaOdpovedi[] {
  const out: RadaOdpovedi[] = [];
  for (const [x0, zprava, tol = 0.0051] of kandidati) {
    if (x0 === null || x0 === undefined) continue;
    const x = typeof x0 === 'number' ? rn(x0) : x0;
    if (!Number.isFinite(num(x)) || num(x) <= 0) continue;
    if (Math.abs(num(x) - num(spravne)) <= tol * 2 + 1e-9) continue;
    if (out.some((o) => Math.abs(Number(o.hodnota) - num(x)) <= tol * 2)) continue;
    out.push({ hodnota: strR(zaokrouhli(x, 4)), zprava, tolerance: String(Math.max(0.0001, Math.round(tol * 10000) / 10000)) });
  }
  return out;
}

const RADA_PI = 'Skoro. Počítal/a jsi ale asi s jinou hodnotou π. V téhle úloze dosaď za π číslo ze zadání.';
const RADA_MEZI = 'Skoro. Zaokrouhlil/a jsi ale asi mezivýsledek (odmocninu). Nech si ho v kalkulačce nezaokrouhlený a zaokrouhli až výsledek.';

function radaPi(spravne: R, jine: R): [R, string, number] | null {
  const rozdil = Math.abs(num(spravne) - num(jine));
  if (rozdil < 0.004) return null;
  return [jine, RADA_PI, Math.min(0.051, rozdil / 2.5)];
}

function odpV(res: ReseniT, rd: RadaOdpovedi[] = []): Odpoved {
  const j = jednotka(res.jednotka!);
  return { typ: 'velicina', hodnota: strR(res.vysl), jednotka: j.id, tex: `${texR(res.vysl)}\\ ${j.tex}`, rady: rd.length ? rd : undefined };
}

function priklad(id: string, u: Uroven, res: ReseniT, pokyn: string, zobrazeniTex: string, napoveda: string, obrazek: ObrazekT | undefined, rd: RadaOdpovedi[] = []): Priklad {
  return { id, uroven: u, pokyn, zadaniTex: res.zadaniTex, zobrazeniTex, odpoved: odpV(res, rd), reseni: [{ reseni: res }], jednotka: jednotka(res.jednotka!).text, obrazekTeleso: obrazek, napoveda };
}

function slovniP(id: string, u: Uroven, text: string, casti: { nadpis?: string; reseni: ReseniT }[], napoveda: string, obrazek: ObrazekT | undefined, rd: RadaOdpovedi[] = [], odpoved?: { o: Odpoved; jednotka: string }): Priklad {
  const posl = casti[casti.length - 1].reseni;
  return {
    id,
    uroven: u,
    slovni: text,
    zadaniTex: posl.zadaniTex,
    odpoved: odpoved?.o ?? odpV(posl, rd),
    reseni: casti,
    jednotka: odpoved ? odpoved.jednotka : jednotka(posl.jednotka!).text,
    obrazekTeleso: obrazek,
    napoveda,
  };
}

function vyberTyp<T extends string>(rr: Rng, vahy: [T, number][], typ?: string): T {
  if (typ && vahy.some(([k]) => k === typ)) return typ as T;
  const t = rr.dalsi();
  let s = 0;
  for (const [k, v] of vahy) {
    s += v;
    if (t < s) return k;
  }
  return vahy[vahy.length - 1][0];
}

/** Vlastní závěr navazující na postup z knihovny. */
function vlastni(kroky: Krok[], zaverTex: string, vysl: R, j: string | null, zadaniTex = ''): ReseniT {
  return { kroky, zadaniTex, zaverTex, vysl, jednotka: j, priblizne: true };
}

/** Údaj do zobrazení: „a = 2{,}5\ \text{cm}“. */
const U = (jm: string, x: string, j: string) => `${jm} = ${x.replace(',', '{,}').replace(/ /g, '\\,')}\\ ${T(j)}`;
const OTAZKA: Record<string, string> = { V: 'V = \\;?', S: 'S = \\;?', Spl: 'S_{pl} = \\;?', Sp: 'S_p = \\;?', vs: 'v_s = \\;?', v: 'v = \\;?', h: 'h = \\;?', s: 's = \\;?', r: 'r = \\;?', d: 'd = \\;?', a: 'a = \\;?', Vpol: 'V = \\;?', Skop: 'S = \\;?', Spol: 'S = \\;?' };
const ZNAK: Record<DanoJ, string> = { v: 'v', vs: 'v_s', h: 'h' };

/** Bylo potřeba zaokrouhlit? (výsledek s přesností 12 míst se liší) */
const zaokrouhleno = (res: ReseniT, presne: ReseniT) => !rovna(res.vysl, presne.vysl);
/** Je v postupu odmocnina, která nevyšla přesně? */
const nepresnaOdmocnina = (res: ReseniT) => res.kroky.some((k) => /\\sqrt/.test(k.latex ?? '') && /\\doteq/.test(k.latex ?? ''));

/** Pythagorejské trojice (odvěsna, odvěsna, přepona). */
const TROJICE: [number, number, number][] = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [9, 12, 15],
  [8, 15, 17],
  [12, 16, 20],
  [7, 24, 25],
  [15, 20, 25],
  [10, 24, 26],
  [20, 21, 29],
];

/** Trojice v náhodném pořadí odvěsen, případně desetkrát menší (desetinná čísla). */
function trojice(rr: Rng, desetiny = 0.25): { p: number; q: number; c: number; d: number } {
  let [p, q, c] = rr.vyber(TROJICE);
  if (rr.dalsi() < 0.5) [p, q] = [q, p];
  const d = rr.dalsi() < desetiny && p >= 5 && q >= 5 ? 1 : 0;
  return d ? { p: p / 10, q: q / 10, c: c / 10, d } : { p, q, c, d };
}

// ---------------------------------------------------------------------------
// Jehlan

const NAP_SJ = 'Povrch jehlanu je podstava a plášť: $S = a^2 + 4 \\cdot \\frac{a \\cdot v_s}{2}$. Stěnová výška je výška boční stěny.';
const NAP_VJ = 'Objem jehlanu je třetina objemu hranolu: $V = \\frac{1}{3} \\cdot a^2 \\cdot v$.';
const NAP_VS = 'Stěnová výška je přepona pravoúhlého trojúhelníku s odvěsnami $v$ a $\\frac{a}{2}$: $v_s = \\sqrt{v^2 + \\left(\\frac{a}{2}\\right)^2}$.';

/** Pravidelný čtyřboký jehlan: rady spočítané z čísel v zadání (stejná jednotka). */
function jehlanPriklad(id: string, u: Uroven, a: string, dano: DanoJ, x: string, j: string, co: CoJ, vol: { napoveda: string; pokynNavic?: string; mist?: number; na?: string; obr?: ObrazekT }): Priklad {
  const mist = vol.mist ?? 2;
  const res = jehlanPostup(D(a, j), dano, D(x, j), co, { mist, na: vol.na });
  const presne = jehlanPostup(D(a, j), dano, D(x, j), co, { mist: 12, na: vol.na });
  const A = cis(a);
  const X = cis(x);
  const pul = A / 2;
  const vs = dano === 'vs' ? X : dano === 'v' ? Math.hypot(X, pul) : Math.sqrt(X * X - pul * pul);
  const v = dano === 'v' ? X : Math.sqrt(vs * vs - pul * pul);
  const f = vol.na ? num(jednotka(`${j}${co === 'V' ? 3 : 2}`).f) / num(jednotka(vol.na).f) : 1;
  const k: [number | R | null, string, number?][] = [];
  if (co === 'S' || co === 'Spl') {
    const Sp = A * A;
    const Spl = 2 * A * vs;
    if (co === 'S') {
      k.push([Spl * f, 'To je jen plášť. K povrchu patří i čtvercová podstava $a^2$.']);
      k.push([(Sp + 4 * A * vs) * f, 'Boční stěna je trojúhelník, jeho obsah je $\\frac{a \\cdot v_s}{2}$. Nezapomněl/a jsi dělit dvěma?']);
      k.push([(Sp + A * vs) * f, 'Boční stěny jsou čtyři. Plášť je $4 \\cdot \\frac{a \\cdot v_s}{2} = 2 \\cdot a \\cdot v_s$.']);
      if (dano === 'v') k.push([(Sp + 2 * A * v) * f, 'Do obsahu boční stěny patří stěnová výška $v_s$, ne výška jehlanu $v$. Stěnovou výšku spočítej Pythagorovou větou.']);
      if (dano === 'h') k.push([(Sp + 2 * A * X) * f, 'Boční hrana $h$ není výška boční stěny. Stěnovou výšku spočítej Pythagorovou větou.']);
    } else {
      k.push([(Sp + Spl) * f, 'To je celý povrch. Plášť jsou jen čtyři boční stěny, bez podstavy.']);
      k.push([4 * A * vs * f, 'Boční stěna je trojúhelník, jeho obsah je $\\frac{a \\cdot v_s}{2}$. Nezapomněl/a jsi dělit dvěma?']);
      if (dano === 'v') k.push([2 * A * v * f, 'Do obsahu boční stěny patří stěnová výška $v_s$, ne výška jehlanu $v$.']);
    }
  }
  if (co === 'V') {
    k.push([A * A * v * f, 'Objem jehlanu je jen třetina objemu hranolu. Nezapomněl/a jsi dělit třemi?']);
    if (dano !== 'v') k.push([(A * A * vs * f) / 3, 'Do objemu patří výška jehlanu $v$, ne stěnová výška. Výšku spočítej Pythagorovou větou.']);
  }
  if (co === 'vs' && dano === 'v') {
    k.push([Math.hypot(X, A), 'Druhá odvěsna je polovina podstavné hrany, $\\frac{a}{2}$, ne celá hrana.']);
    k.push([X + pul, 'Délky se nesčítají. Použij Pythagorovu větu: $v_s^2 = v^2 + \\left(\\frac{a}{2}\\right)^2$.']);
  }
  if (co === 'v') k.push([Math.sqrt(Math.max(vs * vs - A * A, 0)) || null, 'Druhá odvěsna je polovina podstavné hrany, ne celá hrana.']);
  if (vol.na && vol.na !== j) k.push([num(presne.vysl) / f, `Výsledek převeď na ${JMENO_J[vol.na] ?? Jt(vol.na)}.`]);
  const nez = nepresnaOdmocnina(res);
  if (nez) {
    const vs2 = Math.round(vs * 100) / 100;
    const v2 = Math.round(v * 100) / 100;
    const zaokr = co === 'S' ? (A * A + 2 * A * vs2) * f : co === 'Spl' ? 2 * A * vs2 * f : co === 'V' ? (A * A * v2 * f) / 3 : null;
    if (zaokr !== null) k.push([zaokr, RADA_MEZI, 0.0051]);
  }
  const pokyn = [vol.pokynNavic ?? '', pokynPi(null, zaokrouhleno(res, presne), mist, nez && co !== 'vs' && co !== 'v' && co !== 'h')].filter(Boolean).join(' ');
  const zob = `${U('a', a, j)},\\quad ${U(ZNAK[dano], x, j)},\\quad ${OTAZKA[co]}`;
  const obr = vol.obr ?? { jehlan: obrazekJehlanu(A, dano, X, { a: `a = ${a} ${Jt(j)}`, x: `${ZNAK[dano]} = ${x} ${Jt(j)}` }, co).jehlan };
  return priklad(id, u, res, pokyn, zob, vol.napoveda, obr, rady(res.vysl, k));
}

const VYPOCITEJ_J: Partial<Record<CoJ, string>> = { V: 'Vypočítej objem pravidelného čtyřbokého jehlanu.', S: 'Vypočítej povrch pravidelného čtyřbokého jehlanu.', Spl: 'Vypočítej obsah pláště pravidelného čtyřbokého jehlanu.', vs: 'Vypočítej stěnovou výšku pravidelného čtyřbokého jehlanu.', v: 'Vypočítej výšku pravidelného čtyřbokého jehlanu.' };

// ---------------------------------------------------------------------------
// Kužel a koule

const NAP_VK = 'Objem kužele je třetina objemu válce: $V = \\frac{1}{3} \\cdot \\pi \\cdot r^2 \\cdot v$.';
const NAP_SK = 'Povrch kužele je podstava a plášť: $S = \\pi \\cdot r^2 + \\pi \\cdot r \\cdot s$. Strana $s$ je přepona trojúhelníku s odvěsnami $r$ a $v$.';
const NAP_VKO = 'Objem koule je $V = \\frac{4}{3} \\cdot \\pi \\cdot r^3$.';
const NAP_SKO = 'Povrch koule je $S = 4 \\cdot \\pi \\cdot r^2$, čtyři obsahy kruhu se stejným poloměrem.';

function kuzelPriklad(id: string, u: Uroven, z: Partial<Record<'r' | 'd' | 'v' | 's', string>>, j: string, co: CoKuzel, p: Pi, vol: { napoveda: string; pokynNavic?: string; mist?: number; na?: string; obr?: ObrazekT }): Priklad {
  const mist = vol.mist ?? 2;
  const zn: ZnameKuzel = {};
  for (const kk of ['r', 'd', 'v', 's'] as const) if (z[kk]) zn[kk] = D(z[kk]!, j);
  const res = kuzelPostup(zn, co, { pi: p, mist, na: vol.na });
  const presne = kuzelPostup(zn, co, { pi: p, mist: 12, na: vol.na });
  const P = PI_C(p);
  const R0 = z.r ? cis(z.r) : z.d ? cis(z.d) / 2 : Math.sqrt(cis(z.s!) ** 2 - cis(z.v!) ** 2);
  const v = z.v ? cis(z.v) : Math.sqrt(cis(z.s!) ** 2 - R0 * R0);
  const s = z.s ? cis(z.s) : Math.hypot(R0, v);
  const f = vol.na ? num(jednotka(`${j}${co === 'V' ? 3 : 2}`).f) / num(jednotka(vol.na).f) : 1;
  const k: [number | R | null, string, number?][] = [];
  if (co === 'V') {
    k.push([P * R0 * R0 * v * f, 'Objem kužele je jen třetina objemu válce. Nezapomněl/a jsi dělit třemi?']);
    if (z.d) k.push([(P * 4 * R0 * R0 * v * f) / 3, 'Do vzorce patří poloměr, ne průměr. Poloměr je polovina průměru.']);
    if (z.s) k.push([(P * R0 * R0 * s * f) / 3, 'Do objemu patří výška kužele, ne strana. Výšku spočítej Pythagorovou větou.']);
  }
  if (co === 'S') {
    k.push([P * R0 * s * f, 'To je jen plášť. K povrchu patří i kruhová podstava $\\pi \\cdot r^2$.']);
    if (z.v) k.push([P * R0 * (R0 + v) * f, 'Do pláště patří strana kužele $s$, ne výška. Stranu spočítej Pythagorovou větou.']);
    if (z.d) k.push([P * 2 * R0 * (2 * R0 + s) * f, 'Do vzorce patří poloměr, ne průměr.']);
  }
  if (co === 'Spl') {
    k.push([P * R0 * (R0 + s) * f, 'To je celý povrch. Plášť je bez podstavy: $\\pi \\cdot r \\cdot s$.']);
    if (z.v) k.push([P * R0 * v * f, 'Do pláště patří strana kužele $s$, ne výška.']);
    if (z.d) k.push([P * 2 * R0 * s * f, 'Do vzorce patří poloměr, ne průměr.']);
  }
  if (vol.na && vol.na !== j) k.push([num(presne.vysl) / f, `Výsledek převeď na ${JMENO_J[vol.na] ?? Jt(vol.na)}.`]);
  if (p !== 'kalkulacka' && co !== 's' && co !== 'v' && co !== 'r') {
    const rp = radaPi(res.vysl, kuzelPostup(zn, co, { pi: 'kalkulacka', mist: 4, na: vol.na }).vysl);
    if (rp) k.push(rp);
  }
  const nez = nepresnaOdmocnina(res);
  if (nez && (co === 'S' || co === 'Spl' || co === 'V')) {
    const s2 = Math.round(s * 100) / 100;
    const v2 = Math.round(v * 100) / 100;
    k.push([co === 'S' ? P * R0 * (R0 + s2) * f : co === 'Spl' ? P * R0 * s2 * f : (P * R0 * R0 * v2 * f) / 3, RADA_MEZI]);
  }
  const zPi = co === 's' || co === 'v' || co === 'r' ? null : p;
  const pokyn = [vol.pokynNavic ?? '', pokynPi(zPi, zaokrouhleno(res, presne), mist, nez && zPi !== null)].filter(Boolean).join(' ');
  const zob = `${(['r', 'd', 'v', 's'] as const)
    .filter((kk) => z[kk])
    .map((kk) => U(kk, z[kk]!, j))
    .join(',\\quad ')},\\quad ${OTAZKA[co]}`;
  const ob = obrazekKuzele({ r: R0, v: z.v ? v : undefined, s: z.s ? s : undefined }, { r: z.r ? `r = ${z.r} ${Jt(j)}` : undefined, d: z.d ? `d = ${z.d} ${Jt(j)}` : undefined, v: z.v ? `v = ${z.v} ${Jt(j)}` : undefined, s: z.s ? `s = ${z.s} ${Jt(j)}` : undefined }, co);
  return priklad(id, u, res, pokyn, zob, vol.napoveda, vol.obr ?? { kuzel: ob.kuzel }, rady(res.vysl, k));
}

function koulePriklad(id: string, u: Uroven, dano: 'r' | 'd', x: string, j: string, co: CoKoule, p: Pi, vol: { napoveda: string; pokynNavic?: string; mist?: number; na?: string }): Priklad {
  const mist = vol.mist ?? 2;
  const X = D(x, j);
  const res = koulePostup(dano, X, co, { pi: p, mist, na: vol.na });
  const presne = koulePostup(dano, X, co, { pi: p, mist: 12, na: vol.na });
  const P = PI_C(p);
  const R0 = dano === 'r' ? cis(x) : cis(x) / 2;
  const f = vol.na ? num(jednotka(`${j}${co.startsWith('V') ? 3 : 2}`).f) / num(jednotka(vol.na).f) : 1;
  const k: [number | R | null, string, number?][] = [];
  const pul = co === 'Vpol' ? 0.5 : 1;
  if (co === 'V' || co === 'Vpol') {
    k.push([P * R0 ** 3 * f * pul, 'Objem koule je $\\frac{4}{3} \\cdot \\pi \\cdot r^3$. Nezapomněl/a jsi na čtyři třetiny?']);
    k.push([((4 * P * R0 ** 2) / 3) * f * pul, 'Poloměr patří do objemu na třetí, ne na druhou.']);
    k.push([4 * P * R0 ** 2 * f * pul, 'To je povrch koule. Objem je $\\frac{4}{3} \\cdot \\pi \\cdot r^3$.']);
    if (dano === 'd') k.push([((4 * P * (2 * R0) ** 3) / 3) * f * pul, 'Do vzorce patří poloměr, ne průměr. Poloměr je polovina průměru.']);
    if (co === 'Vpol') k.push([((4 * P * R0 ** 3) / 3) * f, 'To je objem celé koule. Polokoule je její polovina.']);
  }
  if (co === 'S') {
    k.push([P * R0 * R0 * f, 'To je obsah jednoho kruhu. Povrch koule jsou čtyři takové kruhy: $4 \\cdot \\pi \\cdot r^2$.']);
    k.push([((4 * P * R0 ** 3) / 3) * f, 'To je objem koule. Povrch je $4 \\cdot \\pi \\cdot r^2$.']);
    if (dano === 'd') k.push([4 * P * (2 * R0) ** 2 * f, 'Do vzorce patří poloměr, ne průměr.']);
  }
  if (co === 'Skop') {
    k.push([4 * P * R0 * R0 * f, 'To je povrch celé koule. Kopule je jeho polovina: $2 \\cdot \\pi \\cdot r^2$.']);
    k.push([3 * P * R0 * R0 * f, 'Kopule nemá dno. Počítej jen zakřivenou část $2 \\cdot \\pi \\cdot r^2$.']);
    if (dano === 'd') k.push([2 * P * (2 * R0) ** 2 * f, 'Do vzorce patří poloměr, ne průměr.']);
  }
  if (vol.na && vol.na !== j) k.push([num(presne.vysl) / f, `Výsledek převeď na ${JMENO_J[vol.na] ?? Jt(vol.na)}.`]);
  if (p !== 'kalkulacka') {
    const rp = radaPi(res.vysl, koulePostup(dano, X, co, { pi: 'kalkulacka', mist: 4, na: vol.na }).vysl);
    if (rp) k.push(rp);
  }
  const pokyn = [vol.pokynNavic ?? '', pokynPi(p, zaokrouhleno(res, presne), mist)].filter(Boolean).join(' ');
  const zob = `${U(dano, x, j)},\\quad ${OTAZKA[co]}`;
  return priklad(id, u, res, pokyn, zob, vol.napoveda, { koule: { r: 1, popisR: dano === 'r' ? `r = ${x} ${Jt(j)}` : undefined, popisD: dano === 'd' ? `d = ${x} ${Jt(j)}` : undefined, obsah: co.startsWith('V') ? 'V = ?' : 'S = ?', polokoule: co !== 'V' && co !== 'S' } }, rady(res.vysl, k));
}

// ---------------------------------------------------------------------------
// Na začátku

const PREDMETY: { text: string; teleso: number }[] = [
  { text: 'Střecha kostelní věže se čtvercovým půdorysem', teleso: 0 },
  { text: 'Egyptská pyramida', teleso: 0 },
  { text: 'Kornout na zmrzlinu', teleso: 1 },
  { text: 'Dopravní kužel bez podstavce', teleso: 1 },
  { text: 'Tenisový míček', teleso: 2 },
  { text: 'Glóbus', teleso: 2 },
  { text: 'Plechovka od fazolí', teleso: 3 },
  { text: 'Krabice od bot', teleso: 4 },
];
const TELESA = ['jehlan', 'kužel', 'koule', 'válec', 'hranol'];
const PROC = [
  'Má jednu podstavu, mnohoúhelník, a boční stěny jsou trojúhelníky, které se sbíhají do jednoho vrcholu. To je jehlan.',
  'Má jednu kruhovou podstavu a zakřivený plášť, který se zužuje do špičky. To je kužel.',
  'Nemá žádnou rovnou plochu. Všechny body povrchu jsou stejně daleko od středu. To je koule.',
  'Má dvě shodné kruhové podstavy proti sobě a mezi nimi zakřivený plášť. To je válec.',
  'Má dvě shodné podstavy (mnohoúhelníky) a boční stěny jsou obdélníky. To je hranol.',
];

type Obr = 'jehlan' | 'kuzel' | 'sitJ' | 'sitK' | 'koule';
const OBR: Record<Obr, ObrazekT> = {
  jehlan: { jehlan: { a: 4, v: 4, popisA: 'a', popisV: 'v', popisVs: 'v_s', trojuhelnik: 'vs' } },
  kuzel: { kuzel: { r: 2, v: 4, popisR: 'r', popisV: 'v', popisS: 's', trojuhelnik: true } },
  sitJ: { sitJehlanu: { a: 4, vs: 4.5, popisA: 'a', popisVs: 'v_s' } },
  sitK: { sitKuzele: { r: 2, s: 5, popisR: 'r', popisS: 's' } },
  koule: { koule: { r: 1, popisR: 'r' } },
};

const POJMY: { otazka: string; moznosti: string[]; spravne: number; proc: string; obr: Obr }[] = [
  { otazka: 'Co je stěnová výška jehlanu?', moznosti: ['výška boční stěny (trojúhelníku)', 'vzdálenost vrcholu od podstavy', 'boční hrana', 'úhlopříčka podstavy'], spravne: 0, proc: 'Stěnová výška $v_s$ je výška boční stěny, tedy trojúhelníku. Vede z vrcholu jehlanu kolmo na podstavnou hranu. Vzdálenost vrcholu od podstavy je výška jehlanu $v$.', obr: 'jehlan' },
  { otazka: 'Ve kterém trojúhelníku je stěnová výška přeponou?', moznosti: ['v pravoúhlém trojúhelníku s výškou jehlanu a polovinou podstavné hrany', 'v boční stěně', 'v podstavě', 've trojúhelníku s boční hranou a úhlopříčkou'], spravne: 0, proc: 'Výška jehlanu $v$ je kolmá k podstavě. Spolu s úsečkou od středu podstavy ke středu hrany (je dlouhá $\\frac{a}{2}$) a stěnovou výškou tvoří pravoúhlý trojúhelník. Stěnová výška je v něm přepona.', obr: 'jehlan' },
  { otazka: 'Jaký tvar má rozvinutý plášť kužele?', moznosti: ['kruhová výseč', 'obdélník', 'trojúhelník', 'kruh'], spravne: 0, proc: 'Rozvinutý plášť kužele je kruhová výseč. Její poloměr je strana kužele $s$ a oblouk je dlouhý jako obvod podstavy $2 \\cdot \\pi \\cdot r$.', obr: 'sitK' },
  { otazka: 'Z čeho se skládá síť pravidelného čtyřbokého jehlanu?', moznosti: ['ze čtverce a čtyř shodných trojúhelníků', 'ze dvou čtverců a čtyř obdélníků', 'z kruhu a kruhové výseče', 'ze čtyř čtverců a jednoho trojúhelníku'], spravne: 0, proc: 'Podstava je čtverec a na každé jeho hraně je jedna boční stěna, rovnoramenný trojúhelník. Všechny čtyři jsou shodné.', obr: 'sitJ' },
  { otazka: 'Jaký je objem jehlanu ve srovnání s hranolem, který má stejnou podstavu a výšku?', moznosti: ['třetinový', 'poloviční', 'stejný', 'trojnásobný'], spravne: 0, proc: 'Objem jehlanu je třetina objemu hranolu se stejnou podstavou a výškou: $V = \\frac{1}{3} \\cdot S_p \\cdot v$. Stejně kužel a válec.', obr: 'jehlan' },
  { otazka: 'Jaký je objem kužele ve srovnání s válcem, který má stejnou podstavu a výšku?', moznosti: ['třetinový', 'poloviční', 'dvoutřetinový', 'stejný'], spravne: 0, proc: 'Kužel se vejde do válce třikrát: $V = \\frac{1}{3} \\cdot \\pi \\cdot r^2 \\cdot v$.', obr: 'kuzel' },
  { otazka: 'Co je strana kužele?', moznosti: ['vzdálenost vrcholu od okraje podstavy (po plášti)', 'vzdálenost vrcholu od středu podstavy', 'průměr podstavy', 'obvod podstavy'], spravne: 0, proc: 'Strana kužele $s$ spojuje vrchol s okrajem podstavy. Je přeponou pravoúhlého trojúhelníku s odvěsnami $r$ a $v$. Vzdálenost vrcholu od středu podstavy je výška.', obr: 'kuzel' },
  { otazka: 'Má koule síť (dá se rozvinout do roviny)?', moznosti: ['ne, koule síť nemá', 'ano, je to kruh', 'ano, jsou to dva kruhy', 'ano, je to kruhová výseč'], spravne: 0, proc: 'Kulovou plochu nejde rozvinout do roviny bez natržení nebo pomačkání, proto koule síť nemá. Její povrch se počítá vzorcem $S = 4 \\cdot \\pi \\cdot r^2$.', obr: 'koule' },
];

const PRVKY: { co: string; f: (n: number) => number; proc: (n: number) => string }[] = [
  { co: 'stěn (i s podstavou)', f: (n) => n + 1, proc: (n) => `Jehlan má jednu podstavu a nad každou její stranou jednu boční stěnu: $1 + ${n} = ${n + 1}$.` },
  { co: 'hran', f: (n) => 2 * n, proc: (n) => `Podstava má ${n} hran a z každého jejího vrcholu vede jedna boční hrana do vrcholu jehlanu: $${n} + ${n} = ${2 * n}$.` },
  { co: 'vrcholů', f: (n) => n + 1, proc: (n) => `Podstava má ${n} vrcholů a k nim přibude hlavní vrchol jehlanu: $${n} + 1 = ${n + 1}$.` },
];
const JMENO_N: Record<number, string> = { 3: 'trojboký', 4: 'čtyřboký', 5: 'pětiboký', 6: 'šestiboký' };

function pojmy(rr: Rng, id: string, u: Uroven): Priklad {
  const t = rr.dalsi();
  if (t < 0.35) {
    const q = rr.vyber(PREDMETY);
    return {
      id,
      uroven: u,
      slovni: `${q.text}: jaký tvar tělesa má?`,
      zadaniTex: '',
      odpoved: { typ: 'volba', moznosti: TELESA, spravne: q.teleso },
      reseni: [{ reseni: { kroky: [{ popis: PROC[q.teleso] }], zadaniTex: '', zaverTex: `\\text{${TELESA[q.teleso]}}` } }],
      napoveda: 'Jehlan má podstavu mnohoúhelník a boční stěny trojúhelníky. Kužel má kruhovou podstavu a špičku. Koule nemá žádnou rovnou plochu.',
    };
  }
  if (t < 0.55) {
    const n = rr.vyber([3, 4, 5, 6]);
    const pr = rr.vyber(PRVKY);
    const sp = pr.f(n);
    const moz = [...new Set([sp, sp + 1, sp - 1, sp + 2, 2 * n + 2, n])].filter((x) => x > 0).slice(0, 4);
    const sorted = [...moz].sort((x, y) => x - y);
    return {
      id,
      uroven: u,
      slovni: `Kolik ${pr.co} má ${JMENO_N[n]} jehlan?`,
      zadaniTex: '',
      odpoved: { typ: 'volba', moznosti: sorted.map(String), spravne: sorted.indexOf(sp) },
      reseni: [{ reseni: { kroky: [{ popis: pr.proc(n) }], zadaniTex: '', zaverTex: `\\text{${sp}}` } }],
      obrazekTeleso: n === 4 ? OBR.jehlan : undefined,
      napoveda: `${JMENO_N[n][0].toUpperCase()}${JMENO_N[n].slice(1)} jehlan má podstavu s ${n} vrcholy. Přidej boční stěny (hrany) a hlavní vrchol.`,
    };
  }
  const q = rr.vyber(POJMY);
  return {
    id,
    uroven: u,
    slovni: q.otazka,
    zadaniTex: '',
    odpoved: { typ: 'volba', moznosti: q.moznosti, spravne: q.spravne },
    reseni: [{ reseni: { kroky: [{ popis: q.proc }], zadaniTex: '', zaverTex: `\\text{${q.moznosti[q.spravne]}}` } }],
    obrazekTeleso: OBR[q.obr],
    napoveda: 'Podívej se na obrázek. Jehlan: podstava, boční stěny, výška $v$ a stěnová výška $v_s$. Kužel: poloměr $r$, výška $v$ a strana $s$.',
  };
}

/** Plášť nebo povrch jehlanu, když je stěnová výška daná. */
function plastJehlanu(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'dm', 'm']);
  const a = rr.cislo(2, 12);
  const vs = rr.cislo(Math.floor(a / 2) + 2, 20);
  const co: CoJ = rr.dalsi() < 0.5 ? 'Spl' : 'S';
  return jehlanPriklad(id, u, String(a), 'vs', String(vs), j, co, {
    napoveda: co === 'Spl' ? 'Plášť jsou čtyři shodné trojúhelníky se základnou $a$ a výškou $v_s$: $S_{pl} = 4 \\cdot \\frac{a \\cdot v_s}{2}$.' : NAP_SJ,
    pokynNavic: VYPOCITEJ_J[co],
    obr: { jehlan: obrazekJehlanu(a, 'vs', vs, { a: `a = ${a} ${Jt(j)}`, x: `v_s = ${vs} ${Jt(j)}` }, co).jehlan, sitJehlanu: { a, vs, popisA: 'a', popisVs: 'v_s' } },
  });
}

/** Objem jehlanu s celými čísly (podstavná hrana a výška, nebo obsah podstavy a výška). */
function objemJehlanu(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'dm', 'm']);
  if (rr.dalsi() < 0.4) {
    const Sp = 3 * rr.cislo(2, 30);
    const v = rr.cislo(2, 20);
    const res = objemJehlanuSpPostup(prectiJK(String(Sp), j, 'obsah'), D(String(v), j));
    return priklad(
      id,
      u,
      res,
      `Jehlan má obsah podstavy ${Sp} ${Jt(`${j}2`)} a výšku ${v} ${Jt(j)}. Vypočítej jeho objem.`,
      `${U('S_p', String(Sp), `${j}2`)},\\quad ${U('v', String(v), j)},\\quad V = \\;?`,
      'Objem jehlanu je třetina součinu obsahu podstavy a výšky: $V = \\frac{1}{3} \\cdot S_p \\cdot v$.',
      { jehlan: { a: 3, v: 3, popisV: `v = ${v} ${Jt(j)}`, obsah: `Sₚ = ${Sp} ${Jt(`${j}2`)}` } },
      rady(res.vysl, [
        [Sp * v, 'Objem jehlanu je jen třetina objemu hranolu. Vyděl třemi.'],
        [(Sp * v) / 2, 'Objem jehlanu je třetina, ne polovina součinu $S_p \\cdot v$.'],
      ]),
    );
  }
  let a = rr.cislo(2, 12);
  let v = rr.cislo(2, 15);
  if ((a * a * v) % 3 !== 0) v = 3 * rr.cislo(1, 6);
  if ((a * a * v) % 3 !== 0) a = 3 * rr.cislo(1, 4);
  return jehlanPriklad(id, u, String(a), 'v', String(v), j, 'V', { napoveda: NAP_VJ, pokynNavic: VYPOCITEJ_J.V });
}

// ---------------------------------------------------------------------------
// Na cestě

/** Stěnová výška z hrany a výšky (Pythagorova věta). */
function stenova(rr: Rng, id: string, u: Uroven): Priklad {
  const t = trojice(rr);
  const j = rr.vyber(['cm', 'dm', 'm']);
  return jehlanPriklad(id, u, zd(2 * t.p, t.d), 'v', zd(t.q, t.d), j, 'vs', { napoveda: NAP_VS, pokynNavic: VYPOCITEJ_J.vs });
}

/** Povrch (nebo plášť) jehlanu z hrany a výšky; někdy čísla, se kterými stěnová výška nevyjde přesně. */
function povrchJehlanu(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'dm', 'm']);
  const co: CoJ = rr.dalsi() < 0.75 ? 'S' : 'Spl';
  if (rr.dalsi() < 0.25) {
    const a = rr.cislo(4, 16);
    const v = rr.cislo(3, 15);
    return jehlanPriklad(id, u, String(a), 'v', String(v), j, co, { napoveda: `${NAP_SJ} ${NAP_VS}`, pokynNavic: VYPOCITEJ_J[co] });
  }
  const t = trojice(rr);
  return jehlanPriklad(id, u, zd(2 * t.p, t.d), 'v', zd(t.q, t.d), j, co, { napoveda: `${NAP_SJ} ${NAP_VS}`, pokynNavic: VYPOCITEJ_J[co] });
}

/** Objem jehlanu z hrany a stěnové výšky (výška z Pythagorovy věty). */
function objemZeStenove(rr: Rng, id: string, u: Uroven): Priklad {
  const t = trojice(rr);
  const j = rr.vyber(['cm', 'dm', 'm']);
  return jehlanPriklad(id, u, zd(2 * t.p, t.d), 'vs', zd(t.c, t.d), j, 'V', { napoveda: `${NAP_VJ} Výšku spočítej Pythagorovou větou: $v = \\sqrt{v_s^2 - \\left(\\frac{a}{2}\\right)^2}$.`, pokynNavic: VYPOCITEJ_J.V });
}

/** Objem kužele z poloměru nebo průměru a výšky. */
function objemKuzele(rr: Rng, id: string, u: Uroven): Priklad {
  const p: Pi = rr.dalsi() < 0.2 ? '22/7' : '3,14';
  const j = rr.vyber(['cm', 'dm', 'm']);
  const prumer = rr.dalsi() < 0.4;
  const rx = p === '22/7' ? 7 * rr.cislo(1, 2) : rr.dalsi() < 0.75 ? rr.cislo(2, 12) : rr.cislo(11, 60) / 10;
  const v = p === '22/7' ? 3 * rr.cislo(1, 5) : rr.cislo(2, 20);
  const z = prumer ? { d: zd(2 * rx, 1) } : { r: zd(rx, 1) };
  return kuzelPriklad(id, u, { ...z, v: String(v) }, j, 'V', p, { napoveda: NAP_VK, pokynNavic: 'Vypočítej objem rotačního kužele.' });
}

/** Povrch nebo plášť kužele z poloměru a výšky (strana z Pythagorovy věty), nebo z poloměru a strany. */
function povrchKuzele(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'dm', 'm']);
  const co: CoKuzel = rr.dalsi() < 0.7 ? 'S' : 'Spl';
  const t = trojice(rr, 0.15);
  const z = rr.dalsi() < 0.5 ? { r: zd(t.p, t.d), v: zd(t.q, t.d) } : rr.dalsi() < 0.5 ? { r: zd(t.p, t.d), s: zd(t.c, t.d) } : { d: zd(2 * t.p, t.d), v: zd(t.q, t.d) };
  return kuzelPriklad(id, u, z, j, co, '3,14', { napoveda: co === 'S' ? NAP_SK : 'Plášť kužele je $S_{pl} = \\pi \\cdot r \\cdot s$. Strana $s$ je přepona trojúhelníku s odvěsnami $r$ a $v$.', pokynNavic: co === 'S' ? 'Vypočítej povrch rotačního kužele.' : 'Vypočítej obsah pláště rotačního kužele.' });
}

/** Objem nebo povrch koule. */
function koule(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'dm', 'm', 'mm']);
  const co: CoKoule = rr.dalsi() < 0.5 ? 'V' : 'S';
  const dano: 'r' | 'd' = rr.dalsi() < 0.6 ? 'r' : 'd';
  const rx = rr.dalsi() < 0.75 ? rr.cislo(1, 15) : rr.cislo(11, 45) / 10;
  return koulePriklad(id, u, dano, dano === 'r' ? zd(rx, 1) : zd(2 * rx, 1), j, co, '3,14', { napoveda: co === 'V' ? NAP_VKO : NAP_SKO, pokynNavic: co === 'V' ? 'Vypočítej objem koule.' : 'Vypočítej povrch koule.' });
}

/** Objem v litrech nebo mililitrech: jehlan, kužel, koule. */
function litry(rr: Rng, id: string, u: Uroven): Priklad {
  const t = rr.vyber(['jehlan', 'kuzel', 'koule'] as const);
  const ml = rr.dalsi() < 0.4;
  const na = ml ? 'ml' : 'l';
  const pok = `Výsledek napiš v ${ml ? 'mililitrech' : 'litrech'}.`;
  const nap = ml ? ' Mililitr je krychlový centimetr: $1\\ \\text{ml} = 1\\ \\text{cm}^3$.' : ' Litr je krychlový decimetr: $1\\ \\text{l} = 1\\ \\text{dm}^3 = 1000\\ \\text{cm}^3$.';
  const mist = ml ? 0 : 2;
  if (t === 'jehlan') {
    const a = rr.cislo(5, 30);
    const v = rr.cislo(6, 30);
    return jehlanPriklad(id, u, String(a), 'v', String(v), 'cm', 'V', { napoveda: `${NAP_VJ}${nap}`, pokynNavic: `Kolik se vejde do nádoby tvaru pravidelného čtyřbokého jehlanu (špičkou dolů)? ${pok}`, na, mist });
  }
  if (t === 'kuzel') {
    const rx = rr.cislo(3, 15);
    const v = rr.cislo(5, 30);
    return kuzelPriklad(id, u, { r: String(rx), v: String(v) }, 'cm', 'V', '3,14', { napoveda: `${NAP_VK}${nap}`, pokynNavic: `Kolik se vejde do nádoby tvaru kužele? ${pok}`, na, mist });
  }
  const d = 2 * rr.cislo(3, 15);
  return koulePriklad(id, u, 'd', String(d), 'cm', 'V', '3,14', { napoveda: `${NAP_VKO}${nap}`, pokynNavic: `Kolik vzduchu je v míči tvaru koule? ${pok}`, na, mist });
}

// ---------------------------------------------------------------------------
// Splněno

/** Jehlan zpátky: výška z objemu, hrana z objemu, stěnová výška nebo výška z povrchu. */
function zpetJehlan(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'dm', 'm']);
  const typ = rr.vyber(['vZV', 'aZV', 'zS'] as const);
  if (typ === 'zS') {
    const t = trojice(rr, 0);
    const a = 2 * t.p;
    const vs = t.c;
    const S = a * a + 2 * a * vs;
    const hledam = rr.dalsi() < 0.5 ? 'vs' : 'v';
    const res = jehlanZpetPostup('S', prectiJK(String(S), j, 'obsah'), 'a', D(String(a), j), hledam);
    return priklad(
      id,
      u,
      res,
      `Pravidelný čtyřboký jehlan má povrch ${textR(r(S))} ${Jt(`${j}2`)} a podstavnou hranu ${a} ${Jt(j)}. Vypočítej jeho ${hledam === 'vs' ? 'stěnovou výšku' : 'výšku'}.`,
      `${U('S', textR(r(S)), `${j}2`)},\\quad ${U('a', String(a), j)},\\quad ${OTAZKA[hledam]}`,
      hledam === 'vs' ? 'Od povrchu odečti podstavu $a^2$, zbude plášť $2 \\cdot a \\cdot v_s$. Ten vyděl $2 \\cdot a$.' : 'Nejdřív spočítej stěnovou výšku (od povrchu odečti podstavu a vyděl $2 \\cdot a$), pak výšku Pythagorovou větou.',
      { jehlan: { a, v: t.q, popisA: `a = ${a} ${Jt(j)}`, popisVs: hledam === 'vs' ? 'v_s = ?' : undefined, popisV: hledam === 'v' ? 'v = ?' : undefined, trojuhelnik: hledam === 'v' ? 'vs' : undefined } },
      rady(res.vysl, hledam === 'vs' ? [[(S - a * a) / a, 'Plášť jsou čtyři trojúhelníky, $S_{pl} = 4 \\cdot \\frac{a \\cdot v_s}{2} = 2 \\cdot a \\cdot v_s$. Vyděl plášť $2 \\cdot a$.'], [S / (2 * a), 'Nejdřív od povrchu odečti podstavu $a^2$.']] : [[vs, 'To je stěnová výška. Výšku jehlanu dostaneš Pythagorovou větou.']]),
    );
  }
  let a = rr.cislo(2, 12);
  let v = rr.cislo(2, 20);
  if ((a * a * v) % 3 !== 0) v = 3 * rr.cislo(1, 6);
  if ((a * a * v) % 3 !== 0) a = 3 * rr.cislo(1, 4);
  const Vx = (a * a * v) / 3;
  if (typ === 'vZV') {
    const res = jehlanZpetPostup('V', prectiJK(String(Vx), j, 'objem'), 'a', D(String(a), j), 'v');
    return priklad(
      id,
      u,
      res,
      `Pravidelný čtyřboký jehlan má objem ${textR(r(Vx))} ${Jt(`${j}3`)} a podstavnou hranu ${a} ${Jt(j)}. Jak je vysoký?`,
      `${U('V', textR(r(Vx)), `${j}3`)},\\quad ${U('a', String(a), j)},\\quad v = \\;?`,
      'Z $V = \\frac{1}{3} \\cdot a^2 \\cdot v$ plyne $v = \\frac{3 \\cdot V}{a^2}$.',
      { jehlan: { a, v, popisA: `a = ${a} ${Jt(j)}`, popisV: 'v = ?' } },
      rady(res.vysl, [
        [Vx / (a * a), 'Objem je třetina součinu $a^2 \\cdot v$. Výška je $\\frac{3 \\cdot V}{a^2}$, nezapomeň na trojku.'],
        [(3 * Vx) / a, 'Obsah podstavy je $a^2$, ne $a$.'],
      ]),
    );
  }
  const res = jehlanZpetPostup('V', prectiJK(String(Vx), j, 'objem'), 'v', D(String(v), j), 'a');
  return priklad(
    id,
    u,
    res,
    `Pravidelný čtyřboký jehlan má objem ${textR(r(Vx))} ${Jt(`${j}3`)} a výšku ${v} ${Jt(j)}. Jak dlouhá je jeho podstavná hrana?`,
    `${U('V', textR(r(Vx)), `${j}3`)},\\quad ${U('v', String(v), j)},\\quad a = \\;?`,
    'Obsah podstavy je $S_p = \\frac{3 \\cdot V}{v}$. Podstava je čtverec, hrana je druhá odmocnina z obsahu.',
    { jehlan: { a, v, popisA: 'a = ?', popisV: `v = ${v} ${Jt(j)}` } },
    rady(res.vysl, [
      [a * a, 'To je obsah podstavy $a^2$. Hrana je jeho druhá odmocnina.'],
      [Math.sqrt(Vx / v), 'Objem jehlanu je třetina $S_p \\cdot v$. Obsah podstavy je $\\frac{3 \\cdot V}{v}$.'],
    ]),
  );
}

/** Jehlan daný hranou a boční hranou: stěnová výška, povrch nebo výška. */
function bocniHrana(rr: Rng, id: string, u: Uroven): Priklad {
  const t0 = trojice(rr, 0);
  // polovina hrany p musí být kratší než stěnová výška q, jinak by boční hrana nesahala nad podstavu
  const t = { ...t0, p: Math.min(t0.p, t0.q), q: Math.max(t0.p, t0.q) };
  const j = rr.vyber(['cm', 'dm', 'm']);
  // polovina hrany p, stěnová výška q, boční hrana c
  const co: CoJ = rr.vyber(['vs', 'S', 'S', 'Spl'] as const);
  return jehlanPriklad(id, u, String(2 * t.p), 'h', String(t.c), j, co, {
    napoveda: 'Boční stěna je rovnoramenný trojúhelník s rameny $h$. Stěnová výška je odvěsna: $v_s = \\sqrt{h^2 - \\left(\\frac{a}{2}\\right)^2}$.',
    pokynNavic: `Pravidelný čtyřboký jehlan má podstavnou hranu ${2 * t.p} ${Jt(j)} a boční hranu ${t.c} ${Jt(j)}. ${co === 'vs' ? 'Vypočítej jeho stěnovou výšku.' : co === 'S' ? 'Vypočítej jeho povrch.' : 'Vypočítej obsah jeho pláště.'}`,
  });
}

/** Kužel zpátky: výška z objemu a poloměru, poloměr nebo průměr z objemu a výšky. */
function zpetKuzel(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'dm', 'm']);
  let rx = rr.cislo(2, 12);
  let v = rr.cislo(2, 20);
  if ((rx * rx * v) % 3 !== 0) v = 3 * rr.cislo(1, 6);
  if ((rx * rx * v) % 3 !== 0) rx = 3 * rr.cislo(1, 4);
  const Vx = kratR(r(314, 100), r((rx * rx * v) / 3));
  const Vt = textR(Vx);
  const U1 = prectiJK(bez(Vt), j, 'objem');
  if (rr.dalsi() < 0.5) {
    const res = kuzelZObjemuPostup(U1, 'r', D(String(rx), j), 'v');
    return priklad(
      id,
      u,
      res,
      `Kužel má objem ${Vt} ${Jt(`${j}3`)} a poloměr podstavy ${rx} ${Jt(j)}. Jak je vysoký? ${pokynPi('3,14', false)}`,
      `${U('V', Vt, `${j}3`)},\\quad ${U('r', String(rx), j)},\\quad v = \\;?`,
      'Z $V = \\frac{1}{3} \\cdot \\pi \\cdot r^2 \\cdot v$ plyne $v = \\frac{3 \\cdot V}{\\pi \\cdot r^2}$.',
      { kuzel: { r: rx, v, popisR: `r = ${rx} ${Jt(j)}`, popisV: 'v = ?' } },
      rady(res.vysl, [
        [v / 3, 'Objem kužele je třetina objemu válce. Výška je $\\frac{3 \\cdot V}{\\pi \\cdot r^2}$, nezapomeň vynásobit třemi.'],
        [(3 * num(Vx)) / (3.14 * 2 * rx), 'Obsah podstavy je $\\pi \\cdot r^2$: poloměr krát poloměr, ne krát dvě.'],
      ]),
    );
  }
  const hledam: 'r' | 'd' = rr.dalsi() < 0.6 ? 'r' : 'd';
  const res = kuzelZObjemuPostup(U1, 'v', D(String(v), j), hledam);
  return priklad(
    id,
    u,
    res,
    `Kužel má objem ${Vt} ${Jt(`${j}3`)} a výšku ${v} ${Jt(j)}. Jaký ${hledam === 'r' ? 'poloměr' : 'průměr'} má podstava? ${pokynPi('3,14', false)}`,
    `${U('V', Vt, `${j}3`)},\\quad ${U('v', String(v), j)},\\quad ${hledam} = \\;?`,
    'Obsah podstavy je $S_p = \\frac{3 \\cdot V}{v}$. Vyděl ho číslem π a odmocni, dostaneš poloměr.',
    { kuzel: { r: rx, v, popisR: hledam === 'r' ? 'r = ?' : undefined, popisD: hledam === 'd' ? 'd = ?' : undefined, popisV: `v = ${v} ${Jt(j)}` } },
    rady(res.vysl, [
      [rx * rx, 'To je $r^2$. Poloměr je jeho druhá odmocnina.'],
      hledam === 'd' ? [rx, 'To je poloměr. Průměr je dvakrát větší.'] : [2 * rx, 'To je průměr. Poloměr je jeho polovina.'],
      [Math.sqrt((rx * rx) / 3), 'Obsah podstavy je trojnásobek objemu vydělený výškou: $S_p = \\frac{3 \\cdot V}{v}$.'],
    ]),
  );
}

/** Koule zpátky: poloměr nebo průměr z povrchu nebo z objemu (čísla s π ≐ 3,14 vyjdou přesně). */
function zpetKoule(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'dm', 'm']);
  const z: 'V' | 'S' = rr.dalsi() < 0.5 ? 'V' : 'S';
  const hledam: 'r' | 'd' = rr.dalsi() < 0.6 ? 'r' : 'd';
  const rx = z === 'V' ? rr.vyber([3, 6, 9, 12, 1.5, 4.5]) : rr.cislo(1, 15);
  const k = z === 'V' ? r(Math.round(4 * rx ** 3 * 1000), 3000) : r(4 * rx * rx);
  const Ux = kratR(r(314, 100), k);
  const Ut = textR(Ux);
  const ju = z === 'V' ? `${j}3` : `${j}2`;
  const res = kouleZpetPostup(z, prectiJK(bez(Ut), j, z === 'V' ? 'objem' : 'obsah'), hledam, j);
  const kand: [number | R | null, string, number?][] = [[hledam === 'd' ? rx : 2 * rx, hledam === 'd' ? 'To je poloměr. Průměr je dvakrát větší.' : 'To je průměr. Poloměr je jeho polovina.']];
  if (z === 'S') kand.push([rx * rx * (hledam === 'd' ? 4 : 1), 'To je druhá mocnina. Ještě odmocni.']);
  else kand.push([rx ** 3 * (hledam === 'd' ? 8 : 1), 'To je třetí mocnina poloměru. Ještě spočítej třetí odmocninu.']);
  return priklad(
    id,
    u,
    res,
    `Koule má ${z === 'V' ? 'objem' : 'povrch'} ${Ut} ${Jt(ju)}. Jaký má ${hledam === 'r' ? 'poloměr' : 'průměr'}? ${pokynPi('3,14', false)}`,
    `${U(z, Ut, ju)},\\quad ${hledam} = \\;?`,
    z === 'V' ? 'Z $V = \\frac{4}{3} \\cdot \\pi \\cdot r^3$ plyne $r^3 = \\frac{3 \\cdot V}{4 \\cdot \\pi}$. Pak třetí odmocnina.' : 'Z $S = 4 \\cdot \\pi \\cdot r^2$ plyne $r^2 = \\frac{S}{4 \\cdot \\pi}$. Pak odmocnina.',
    { koule: { r: 1, popisR: hledam === 'r' ? 'r = ?' : undefined, popisD: hledam === 'd' ? 'd = ?' : undefined, obsah: `${z} = ${Ut} ${Jt(ju)}` } },
    rady(res.vysl, kand),
  );
}

// ---------------------------------------------------------------------------
// Slovní úlohy

const SLOVNI: Gen[] = [
  // střecha věže: plášť jehlanu bez podstavy + procenta na spoje (Lovosice: střecha, lepenka +10 %)
  (rr, id, u) => {
    const t = rr.vyber(TROJICE.slice(0, 6));
    const a = 2 * t[0];
    const v = t[1];
    const am = zd(a, 1);
    const vm = zd(v, 1);
    const proc = rr.vyber([5, 8, 10]);
    const pl = jehlanPostup(D(am, 'm'), 'v', D(vm, 'm'), 'Spl', { mist: 6 });
    const x = kratR(pl.vysl, r(100 + proc, 100));
    const z = zaokrouhli(x, 2);
    const kroky: Krok[] = [...pl.kroky, { popis: `Na spoje a odpad přidej ${proc} %: plášť vynásob číslem ${textR(r(100 + proc, 100))} a zaokrouhli na setiny:`, latex: `${texR(pl.vysl)} \\cdot ${texR(r(100 + proc, 100))} ${rovna(x, z) ? '=' : '\\doteq'} ${texR(z)}` }];
    const res = vlastni(kroky, `S \\doteq ${texR(z)}\\ \\text{m}^2`, z, 'm2', pl.zadaniTex);
    return slovniP(
      id,
      u,
      `Střecha věže má tvar pravidelného čtyřbokého jehlanu s podstavnou hranou ${am} m a výškou ${vm} m. Kolik m² plechu je potřeba na její pokrytí, když na spoje a odpad přidáme ${proc} %? Výsledek zaokrouhli na setiny.`,
      [{ nadpis: 'Střecha je plášť jehlanu, podstava (strop) se nepokrývá. Stěnovou výšku spočítáme Pythagorovou větou.', reseni: res }],
      `Plášť je $2 \\cdot a \\cdot v_s$, kde $v_s = \\sqrt{v^2 + \\left(\\frac{a}{2}\\right)^2}$. Pak přidej ${proc} %.`,
      { jehlan: obrazekJehlanu(a, 'v', v, { a: `a = ${am} m`, x: `v = ${vm} m` }, 'Spl').jehlan },
      rady(z, [
        [pl.vysl, `Nezapomeň přidat ${proc} % na spoje a odpad.`],
        [kratR(plusA(pl.vysl, cis(am) ** 2), r(100 + proc, 100)), 'Střecha nemá podlahu. Pokrývá se jen plášť, bez podstavy.'],
        [(2 * cis(am) * cis(vm) * (100 + proc)) / 100, 'Do obsahu boční stěny patří stěnová výška, ne výška jehlanu. Spočítej ji Pythagorovou větou.'],
      ]),
    );
  },
  // stan tvaru jehlanu i s podlahou (Lovosice: stan a = 2 m, v = 1,54 m)
  (rr, id, u) => {
    const [a, v] = rr.vyber([
      ['2', '1,5'],
      ['2,4', '1,6'],
      ['3', '2'],
      ['1,6', '1,5'],
      ['2', '1,54'],
    ]);
    const res = jehlanPostup(D(a, 'm'), 'v', D(v, 'm'), 'S');
    const A = cis(a);
    const vs = Math.hypot(cis(v), A / 2);
    return slovniP(
      id,
      u,
      `Stan má tvar pravidelného čtyřbokého jehlanu s podstavnou hranou ${a} m a výškou ${v} m. Kolik m² látky je potřeba na stěny i podlahu? Výsledek zaokrouhli na setiny. Mezivýsledky nezaokrouhluj.`,
      [{ nadpis: 'Látka na stěny i podlahu je celý povrch jehlanu.', reseni: res }],
      `${NAP_SJ} ${NAP_VS}`,
      { jehlan: obrazekJehlanu(A, 'v', cis(v), { a: `a = ${a} m`, x: `v = ${v} m` }, 'S').jehlan },
      rady(res.vysl, [
        [2 * A * vs, 'To jsou jen stěny. Přičti podlahu $a^2$.'],
        [A * A + 2 * A * cis(v), 'Do obsahu stěny patří stěnová výška, ne výška stanu.'],
        [A * A + 2 * A * (Math.round(vs * 100) / 100), RADA_MEZI],
      ]),
    );
  },
  // těžítko: hmotnost (Lovosice: a = 4 cm, v = 6 cm, 8 g/cm³ → 256 g)
  (rr, id, u) => {
    const a = rr.vyber([3, 4, 5, 6]);
    const v = rr.vyber([3, 6, 9]);
    const ro = rr.vyber(['8', '2,5', '7,8', '11,3']);
    const res = jehlanPostup(D(String(a), 'cm'), 'v', D(String(v), 'cm'), 'V');
    const m = kratR(res.vysl, D(ro).x);
    const z = zaokrouhli(m, 1);
    const kroky: Krok[] = [...res.kroky, { popis: `Jeden cm³ materiálu má hmotnost ${ro} g. Objem vynásob hmotností jednoho cm³:`, latex: `m = ${texR(res.vysl)} \\cdot ${texR(D(ro).x)} ${rovna(m, z) ? '=' : '\\doteq'} ${texR(z)}` }];
    const posl = vlastni(kroky, `m ${rovna(m, z) ? '=' : '\\doteq'} ${texR(z)}\\ \\text{g}`, z, 'g', res.zadaniTex);
    return slovniP(
      id,
      u,
      `Těžítko má tvar pravidelného čtyřbokého jehlanu s podstavnou hranou ${a} cm a výškou ${v} cm. Jakou má hmotnost, když 1 cm³ materiálu váží ${ro} g? Hmotnost zaokrouhli na desetiny gramu.`,
      [{ nadpis: 'Nejdřív spočítáme objem těžítka, pak hmotnost.', reseni: posl }],
      `${NAP_VJ} Objem vynásob hmotností 1 cm³.`,
      { jehlan: { a, v, popisA: `a = ${a} cm`, popisV: `v = ${v} cm` } },
      [],
      {
        o: { typ: 'velicina', hodnota: strR(z), jednotka: 'g', tex: `${texR(z)}\\ \\text{g}`, rady: rady(z, [[a * a * v * cis(ro), 'Objem jehlanu je třetina $a^2 \\cdot v$. Vyděl třemi.', 0.051]]) },
        jednotka: 'g',
      },
    );
  },
  // hromada písku tvaru kužele (Lovosice: d = 4 m, v = 1 m, asi 4,2 m³)
  (rr, id, u) => {
    const d = rr.vyber(['4', '3', '5', '3,6']);
    const v = rr.vyber(['1', '1,2', '1,5', '0,8']);
    return kuzelPriklad(id, u, { d, v }, 'm', 'V', '3,14', {
      napoveda: `${NAP_VK} Poloměr je polovina průměru.`,
      pokynNavic: `Písek je nasypaný do hromady tvaru kužele s průměrem podstavy ${d} m a výškou ${v} m. Kolik m³ písku v hromadě je?`,
      obr: { kuzel: { r: cis(d) / 2, v: cis(v), popisD: `d = ${d} m`, popisV: `v = ${v} m`, obsah: 'V = ?' } },
    });
  },
  // kornout: mililitry
  (rr, id, u) => {
    const d = rr.vyber([4, 5, 6]);
    const v = rr.vyber([9, 10, 12]);
    const res = kuzelPostup({ d: D(String(d), 'cm'), v: D(String(v), 'cm') }, 'V', { na: 'ml', mist: 0 });
    const presne = kuzelPostup({ d: D(String(d), 'cm'), v: D(String(v), 'cm') }, 'V', { na: 'ml', mist: 12 });
    return slovniP(
      id,
      u,
      `Kornout na zmrzlinu má tvar kužele s vnitřním průměrem ${d} cm a hloubkou ${v} cm. Kolik mililitrů zmrzliny se do něj vejde (bez kopečku nahoře)? ${pokynPi('3,14', zaokrouhleno(res, presne), 0)}`,
      [{ nadpis: 'Zmrzlina vyplní kužel. Mililitr je krychlový centimetr.', reseni: res }],
      `${NAP_VK} $1\\ \\text{ml} = 1\\ \\text{cm}^3$.`,
      { kuzel: { r: d / 2, v, popisD: `d = ${d} cm`, popisV: `v = ${v} cm`, dolu: true } },
      rady(res.vysl, [
        [(3.14 * d * d * v) / 4, 'Objem kužele je jen třetina objemu válce.', 0.51],
        [(3.14 * d * d * v) / 3, 'Do vzorce patří poloměr, ne průměr.', 0.51],
      ]),
    );
  },
  // míč: litry vzduchu
  (rr, id, u) => {
    const d = rr.vyber([20, 22, 24, 30]);
    return koulePriklad(id, u, 'd', String(d), 'cm', 'V', '3,14', {
      napoveda: `${NAP_VKO} Litr je krychlový decimetr.`,
      pokynNavic: `Míč má průměr ${d} cm. Kolik litrů vzduchu je v něm? Tloušťku stěny zanedbej. Výsledek napiš v litrech.`,
      na: 'l',
    });
  },
  // kopule: natření polokoule
  (rr, id, u) => {
    const rx = rr.vyber(['3', '4', '5', '2,5']);
    const cena = rr.vyber([120, 150, 200]);
    const res = koulePostup('r', D(rx, 'm'), 'Skop', { mist: 6 });
    const c = kratR(res.vysl, r(cena));
    const z = zaokrouhli(c, 0);
    const kroky: Krok[] = [...res.kroky, { popis: `Natření 1 m² stojí ${cena} Kč. Plochu vynásob cenou a zaokrouhli na celé koruny:`, latex: `${texR(res.vysl)} \\cdot ${cena} ${rovna(c, z) ? '=' : '\\doteq'} ${texR(z)}` }];
    const posl = vlastni(kroky, `\\text{cena} \\doteq ${texR(z)}\\ \\text{Kč}`, z, null, res.zadaniTex);
    return slovniP(
      id,
      u,
      `Kopule hvězdárny má tvar polokoule s poloměrem ${rx} m. Kolik zaplatíme za natření kopule zvenku, když natření 1 m² stojí ${cena} Kč? ${pokynPi('3,14', false)} Cenu zaokrouhli na celé koruny.`,
      [{ nadpis: 'Kopule je polovina kulové plochy, bez dna.', reseni: posl }],
      'Plocha kopule je polovina povrchu koule: $2 \\cdot \\pi \\cdot r^2$. Vynásob ji cenou za 1 m².',
      { koule: { r: 1, popisR: `r = ${rx} m`, polokoule: true } },
      [],
      {
        o: {
          typ: 'velicina',
          hodnota: strR(z),
          jednotka: 'Kč',
          tex: `${texR(z)}\\ \\text{Kč}`,
          rady: rady(z, [
            [4 * 3.14 * cis(rx) ** 2 * cena, 'To je celá koule. Kopule je polovina: $2 \\cdot \\pi \\cdot r^2$.', 0.51],
            [3 * 3.14 * cis(rx) ** 2 * cena, 'Kopule nemá dno. Natírá se jen zakřivená část.', 0.51],
          ]),
        },
        jednotka: 'Kč',
      },
    );
  },
  // ocelová kulička: hmotnost
  (rr, id, u) => {
    const d = rr.vyber([1, 2, 3, 4]);
    const res = koulePostup('d', D(String(d), 'cm'), 'V', { mist: 6 });
    const m = kratR(res.vysl, r(78, 10));
    const z = zaokrouhli(m, 1);
    const kroky: Krok[] = [...res.kroky, { popis: 'Jeden cm³ oceli váží 7,8 g. Objem vynásob a zaokrouhli na desetiny gramu:', latex: `m = ${texR(res.vysl)} \\cdot 7{,}8 ${rovna(m, z) ? '=' : '\\doteq'} ${texR(z)}` }];
    const posl = vlastni(kroky, `m \\doteq ${texR(z)}\\ \\text{g}`, z, 'g', res.zadaniTex);
    return slovniP(
      id,
      u,
      `Ocelová kulička do ložiska má průměr ${d} cm. Jakou má hmotnost, když 1 cm³ oceli váží 7,8 g? ${pokynPi('3,14', false)} Hmotnost zaokrouhli na desetiny gramu.`,
      [{ nadpis: 'Spočítáme objem koule a vynásobíme hmotností 1 cm³.', reseni: posl }],
      `${NAP_VKO} Poloměr je polovina průměru.`,
      { koule: { r: 1, popisD: `d = ${d} cm` } },
      [],
      {
        o: {
          typ: 'velicina',
          hodnota: strR(z),
          jednotka: 'g',
          tex: `${texR(z)}\\ \\text{g}`,
          rady: rady(z, [
            [((4 * 3.14 * d ** 3) / 3) * 7.8, 'Do vzorce patří poloměr, ne průměr.', 0.051],
            [3.14 * (d / 2) ** 3 * 7.8, 'Objem koule je $\\frac{4}{3} \\cdot \\pi \\cdot r^3$. Nezapomněl/a jsi na čtyři třetiny?', 0.051],
          ]),
        },
        jednotka: 'g',
      },
    );
  },
  // dopravní kužel: plášť (strana z Pythagorovy věty)
  (rr, id, u) => {
    const [rx, v] = rr.vyber([
      [12, 35],
      [10, 24],
      [9, 40],
      [15, 36],
    ]);
    return kuzelPriklad(id, u, { r: String(rx), v: String(v) }, 'cm', 'Spl', '3,14', {
      napoveda: 'Natírá se plášť $\\pi \\cdot r \\cdot s$. Strana $s$ je přepona trojúhelníku s odvěsnami $r$ a $v$.',
      pokynNavic: `Dopravní kužel má tvar rotačního kužele s poloměrem podstavy ${rx} cm a výškou ${v} cm. Kolik cm² má jeho plášť, který se natírá reflexní barvou?`,
    });
  },
  // trychtýř: litry
  (rr, id, u) => {
    const [rx, v] = rr.vyber([
      [6, 10],
      [9, 12],
      [8, 15],
      [10, 18],
    ]);
    return kuzelPriklad(id, u, { r: String(rx), v: String(v) }, 'cm', 'V', '3,14', {
      napoveda: `${NAP_VK} Litr je $1\\,000\\ \\text{cm}^3$.`,
      pokynNavic: `Trychtýř má tvar kužele s poloměrem ${rx} cm a hloubkou ${v} cm. Kolik litrů vody se do něj vejde, když dole ucpeme otvor? Výsledek napiš v litrech.`,
      na: 'l',
      obr: { kuzel: { r: rx, v, popisR: `r = ${rx} cm`, popisV: `v = ${v} cm`, dolu: true } },
    });
  },
];

function plusA(x: R, n: number): R {
  return r(Math.round((num(x) + n) * 1e6), 1e6);
}

const slovni: Gen = (rr, id, u) => rr.vyber(SLOVNI)(rr, id, u);

// ---------------------------------------------------------------------------
// Typy a úrovně

type Tabulka = Record<Uroven, [string, number, Gen][]>;

const TAB: Tabulka = {
  1: [
    ['pojmy', 0.4, pojmy],
    ['plastJehlanu', 0.3, plastJehlanu],
    ['objemJehlanu', 0.3, objemJehlanu],
  ],
  2: [
    ['stenova', 0.15, stenova],
    ['povrchJehlanu', 0.25, povrchJehlanu],
    ['objemZeStenove', 0.1, objemZeStenove],
    ['objemKuzele', 0.15, objemKuzele],
    ['povrchKuzele', 0.12, povrchKuzele],
    ['koule', 0.15, koule],
    ['litry', 0.08, litry],
  ],
  3: [
    ['zpetJehlan', 0.13, zpetJehlan],
    ['bocniHrana', 0.1, bocniHrana],
    ['zpetKuzel', 0.1, zpetKuzel],
    ['zpetKoule', 0.12, zpetKoule],
    ['slovni', 0.55, slovni],
  ],
};

export function generuj(uroven: Uroven, seed: number, volby: { typ?: string } = {}): Priklad {
  const rr = rng(seed);
  rr.dalsi();
  const typ = vyberTyp(rr, TAB[uroven].map(([k, v]) => [k, v] as [string, number]), volby.typ);
  const g = TAB[uroven].find(([k]) => k === typ)![2];
  return g(rr, `jk${uroven}-${typ}-${seed}`, uroven);
}

/** Pro testy: typy podle úrovní. */
export const TYPY = Object.fromEntries(Object.entries(TAB).map(([u, t]) => [u, t.map(([k]) => k)]));
export const POCET_SLOVNICH = SLOVNI.length;
/** Pro testy: konkrétní slovní úloha. */
export const slovniUloha = (i: number, seed: number) => SLOVNI[i](rng(seed), `jk3-slovni${i}-${seed}`, 3);
