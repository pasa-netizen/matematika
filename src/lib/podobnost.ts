// Podobnost (téma 2.38): poměr podobnosti k, zápis podobnosti a odpovídající si prvky, věty uu,
// sus, sss a Ssu o podobnosti trojúhelníků, rozhodnutí „podobné podle věty …“ / „nejsou podobné“
// / „nelze rozhodnout“, dopočítání strany, úhlu a obvodu, obvod a obsah podobných útvarů (k, k²),
// podobné obdélníky, výška podle stínu a zrcadla, trojúhelník proťatý rovnoběžkou, obsah podle
// měřítka plánu. Délky a poměry jsou přesná racionální čísla (mocniny-deseti.ts), úhly celé
// vteřiny (uhly.ts); údaje trojúhelníku, dopočítání úhlů a sestrojení sdílí se shodností
// (shodnost.ts, téma 2.32).
//
// Pojmy, věty a vlastnosti ověřeny z více zdrojů, které se shodují:
//   - V. Moravcová, J. Hromadová: Základy planimetrie, MFF UK (karlin.mff.cuni.cz/~morava), kap. 2.2
//     a 10.1: sss „mají-li shodné poměry délek všech tří dvojic odpovídajících si stran“, sus „…
//     dvou dvojic stran a mají-li shodnou velikost vnitřního úhlu, který tyto strany svírají“, uu
//     „shodují-li se ve velikostech dvou vnitřních úhlů“, Ssu „… vnitřního úhlu proti delší z těchto
//     stran“; zápis △ABC ∼ △KLM: „|KL| = k · |AB|, |LM| = k · |BC| a |KM| = k · |AC|“, „záleží na
//     pořadí vrcholů“; k > 1 větší, 0 < k < 1 menší, k = 1 shodnost; „Podobnost zachovává velikosti
//     úhlů.“;
//   - matweb.cz, Podobnost trojúhelníků: „odpovídající úhly stejně velké a odpovídající strany ve
//     stejném poměru“; tyč 2 m se stínem 1,5 m a strom se stínem 12 m: strom měří 16 m; „obsah
//     naroste k²-krát“;
//   - Wikipedie (cs), Podobnost (geometrie): sss, sus, uu, Ssu; všechny kružnice, čtverce
//     a rovnostranné trojúhelníky jsou podobné; shodnost je podobnost s koeficientem 1; u mnohoúhelníků
//     úměrné strany nestačí, musí být shodné i úhly;
//   - Wikipedia (en), Similarity (geometry): AA, SSS, SAS; „The ratio between the areas of similar
//     figures is equal to the square of the ratio of corresponding lengths“;
//   - J. Zvolenský, Pracovný list Podobnosť trojuholníkov, 9. ročník (100 příkladů s výsledky):
//     k = a' : a, věty sss, sus, uu, stíny, mapy a modely (testy v podobnost.test.ts);
//   - L. Spíchal: Využití podobnosti trojúhelníků pro měření výšek, Učitel matematiky 26 (2018)
//     (dml.cz/dmlcz/148591): Thaletovo měření pyramidy, sluneční paprsky jsou rovnoběžné, „výška
//     tyče : délka stínu tyče = výška pyramidy : …“;
//   - RVP ZV 2025, MAT-MAT-003-ZV9-007 (Na cestě: „Rozpozná dvojice podobných dvojrozměrných
//     útvarů.“, Splněno: „Popíše a používá geometrická zobrazení … (… podobnost)“).

import type { Krok } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';
import { STUPEN, texU, textU } from './uhly.ts';
import { delR, kratR, minusR, plusR, porovnejR, r, rovnaR, rozvoj, texR, textR, type R } from './mocniny-deseti.ts';
import { odmocninaR } from './pythagoras.ts';
import {
  ChybaS,
  cz,
  delka,
  doplnUhly,
  jmS,
  kontrolaUdaju,
  nactiTroj,
  obrazekDvou,
  PERMUTACE,
  prectiVrcholySeznam,
  stranaMezi,
  texS,
  texTroj,
  texUdaje,
  texUh,
  textTroj,
  textUh,
  uhlyNum,
  vyres,
  zapisTroj,
  type NumT,
  type ObrazekS,
  type Troj,
  type Trojice,
  type UdajeZ,
} from './shodnost.ts';

export type VetaP = 'uu' | 'sus' | 'sss' | 'Ssu';
export const VETY_P: VetaP[] = ['uu', 'sus', 'sss', 'Ssu'];

/** Znění vět podle zdrojů. */
export const ZNENI_P: Record<VetaP, string> = {
  uu: 'Dva trojúhelníky, které se shodují ve dvou úhlech, jsou podobné.',
  sus: 'Dva trojúhelníky, které mají stejný poměr délek dvou dvojic odpovídajících si stran a shodují se v úhlu, který tyto strany svírají, jsou podobné.',
  sss: 'Dva trojúhelníky, které mají stejný poměr délek všech tří dvojic odpovídajících si stran, jsou podobné.',
  Ssu: 'Dva trojúhelníky, které mají stejný poměr délek dvou dvojic odpovídajících si stran a shodují se v úhlu proti delší z těchto stran, jsou podobné.',
};

export type VerdiktP = VetaP | 'nejsou podobné' | 'nelze rozhodnout';
export const MOZNOSTI_VERDIKTU_P: VerdiktP[] = ['uu', 'sus', 'sss', 'Ssu', 'nejsou podobné', 'nelze rozhodnout'];

export interface ReseniP extends ReseniZobrazeni {
  verdikt?: VerdiktP;
  /** u podobných: vrchol i prvního trojúhelníku odpovídá vrcholu p[i] druhého */
  p?: Trojice<number>;
  /** poměr podobnosti */
  k?: R;
  /** výsledná délka, obvod nebo obsah */
  hodnota?: R;
  /** výsledný úhel (vteřiny) */
  uhel?: number;
  /** odpověď ano/ne (obdélníky) */
  ano?: boolean;
  /** odpovídající si prvek */
  slovo?: string;
  /** tvary trojúhelníků pro obrázek */
  obrazy?: [NumT, NumT];
}

const num = (x: R) => Number(x.c) / Number(x.j);
const JEDNA = r(1);
const konecne = (x: R) => {
  const v = rozvoj(x);
  return !!v && v.des.length <= 4;
};

/** Číslo: konečné desetinné, jinak zlomek. */
export const texC = (x: R) => (konecne(x) ? texR(x) : `\\frac{${texR(r(x.c))}}{${texR(r(x.j))}}`);
/** Hodnota s jednotkou; nekonečný rozvoj jako zlomek a zaokrouhlení na setiny. */
const zaokr = (x: R) => r((x.c * 200n + x.j) / (2n * x.j), 100n);
const texD = (x: R, j: string) => {
  const u = j ? jednTex(j) : '';
  return konecne(x) ? `${texR(x)}${u}` : `${texC(x)}${u} \\doteq ${texR(zaokr(x))}${u}`;
};
/** cm² → \ \text{cm}^2 */
export const jednTex = (j: string) => (j.endsWith('²') ? `\\ \\text{${j.slice(0, -1)}}^2` : `\\ \\text{${j}}`);

/** Podíl dvou délek jako zlomek a jeho hodnota: \frac{9}{6} = 1{,}5. */
function texPodil(a: R, b: R): string {
  const f = `\\frac{${texR(a)}}{${texR(b)}}`;
  const v = texC(delR(a, b));
  return f === v ? f : `${f} = ${v}`;
}

const krat = (k: R) => (konecne(k) ? `$${texR(k)}$krát` : `$${texC(k)}$krát`);

/** Věta o velikosti obrazu podle k. */
export function vyznamK(k: R): string {
  const c = porovnejR(k, JEDNA);
  return c > 0 ? 'Poměr je větší než 1, jde o zvětšení.' : c < 0 ? 'Poměr je menší než 1, jde o zmenšení.' : 'Poměr je 1, útvary jsou shodné.';
}

const kratTex = (k: R, x: R) => `${texC(k)} \\cdot ${texR(x)}`;
/** x : k; u zlomku se násobí převráceným číslem. */
const delTex = (x: R, k: R) => (konecne(k) ? `${texR(x)} : ${texR(k)}` : `${texR(x)} : ${texC(k)} = ${texR(x)} \\cdot \\frac{${k.j}}{${k.c}}`);

// ---------------------------------------------------------------------------
// Věty o podobnosti trojúhelníků

export interface Podobne {
  veta: VetaP;
  p: Trojice<number>;
  /** strany prvního trojúhelníku, u kterých se porovnává poměr */
  strany: number[];
  /** úhly prvního trojúhelníku, ve kterých se shodují */
  uhly: number[];
  k?: R;
}

/** Najde větu a přiřazení vrcholů, podle kterých jsou (doplněné) trojúhelníky podobné. */
export function najdiPodobnost(t1: Troj, t2: Troj): Podobne | null {
  const nalez: Podobne[] = [];
  for (const p of PERMUTACE) {
    const S = [0, 1, 2].filter((i) => t1.s[i] && t2.s[p[i]]);
    const pom = S.map((i) => delR(t2.s[p[i]]!, t1.s[i]!));
    if (pom.some((x) => !rovnaR(x, pom[0]))) continue;
    if ([0, 1, 2].some((i) => t1.u[i] !== null && t2.u[p[i]] !== null && t1.u[i] !== t2.u[p[i]])) continue;
    const U = [0, 1, 2].filter((i) => t1.u[i] !== null && t1.u[i] === t2.u[p[i]]);
    const k = pom[0];
    if (U.length >= 2) nalez.push({ veta: 'uu', p, strany: [], uhly: U, k });
    if (S.length === 3) nalez.push({ veta: 'sss', p, strany: [0, 1, 2], uhly: [], k });
    if (S.length === 2) {
      const mezi = 3 - S[0] - S[1];
      if (U.includes(mezi)) nalez.push({ veta: 'sus', p, strany: S, uhly: [mezi], k });
      else {
        const [i, j] = S;
        const c = porovnejR(t1.s[i]!, t1.s[j]!);
        const delsi = c > 0 ? i : c < 0 ? j : -1;
        if (delsi >= 0 && U.includes(delsi)) nalez.push({ veta: 'Ssu', p, strany: [delsi, delsi === i ? j : i], uhly: [delsi], k });
      }
    }
  }
  for (const v of VETY_P) {
    const x = nalez.find((n) => n.veta === v);
    if (x) return x;
  }
  return null;
}

/** Tvary, které údaje připouštějí (na velikosti nezáleží), nebo null, když je jich nekonečně mnoho. */
function tvary(t: Troj): NumT[] | null {
  const v = vyres(t);
  if (v.typ === 'jeden') return [v.t];
  if (v.typ === 'dva') return v.t;
  if (v.typ === 'neurceny' && v.uuu) return [uhlyNum(t, 5)];
  return null;
}

/** Jsou dva (numericky dané) trojúhelníky podobné? Porovná seřazené úhly. */
export function podobneNum(a: NumT, b: NumT): boolean {
  const x = [...a.u].sort((p, q) => p - q);
  const y = [...b.u].sort((p, q) => p - q);
  return x.every((v, i) => Math.abs(v - y[i]) <= 1e-7);
}

export const texZapisP = (a: Trojice<string>, b: string[]) => `${texTroj(a)} \\sim \\triangle ${b.join('')}`;

const serad = (t: Troj) => [0, 1, 2].filter((i) => t.s[i]).sort((a, b) => porovnejR(t.s[a]!, t.s[b]!));
const texPomerStran = (t1: Troj, i: number, t2: Troj, k: number) => `\\frac{${texS(t2, k)}}{${texS(t1, i)}} = ${texPodil(t2.s[k]!, t1.s[i]!)}`;
const radky = (x: string[]) => (x.length === 1 ? x[0] : `\\begin{array}{l} ${x.join(' \\\\[6pt] ')} \\end{array}`);

const PORADI_STRAN = ['nejkratší', 'prostřední', 'nejdelší'];

function krokSerad(t1: Troj, t2: Troj, j: string): Krok {
  const f = (t: Troj) => serad(t).map((i) => textR(t.s[i]!)).join('; ');
  return { popis: `Seřaď strany obou trojúhelníků podle velikosti: ${textTroj(t1.v)} má ${f(t1)} ${j}, ${textTroj(t2.v)} má ${f(t2)} ${j}. V podobných trojúhelnících odpovídá ${PORADI_STRAN[0]} strana ${PORADI_STRAN[0]}, ${PORADI_STRAN[1]} ${PORADI_STRAN[1]} a ${PORADI_STRAN[2]} ${PORADI_STRAN[2]}.` };
}

function postupPodobnosti(t1: Troj, t2: Troj, s: Podobne, j: string): Krok[] {
  const kroky: Krok[] = [];
  const T2 = textTroj(t2.v);
  const T1 = textTroj(t1.v);
  const uhelR = (i: number) => `${texUh(t1, i)} = ${texUh(t2, s.p[i])} = ${texU(t1.u[i]!)}`;
  if (s.veta === 'uu') {
    kroky.push({ popis: 'Najdi úhly, které jsou v obou trojúhelnících stejné. Stačí dva, třetí je pak stejný vždycky.', latex: radky(s.uhly.slice(0, 2).map(uhelR)) });
    kroky.push({ popis: 'Trojúhelníky se shodují ve dvou úhlech. Podle věty uu jsou podobné.' });
  } else {
    if (s.veta === 'sss') kroky.push(krokSerad(t1, t2, j));
    const st = s.veta === 'Ssu' ? s.strany : [...s.strany].sort((a, b) => porovnejR(t1.s[a]!, t1.s[b]!));
    kroky.push({ popis: `Vypočítej poměry odpovídajících si stran. Stranu trojúhelníku ${T2} vždy děl stranou trojúhelníku ${T1}:`, latex: radky(st.map((i) => texPomerStran(t1, i, t2, s.p[i]))) });
    if (s.veta === 'sss') kroky.push({ popis: 'Všechny tři poměry jsou stejné. Podle věty sss jsou trojúhelníky podobné.' });
    if (s.veta === 'sus') {
      const u = s.uhly[0];
      kroky.push({ popis: `Oba poměry jsou stejné. Porovnej úhel, který tyto strany svírají (u vrcholů $${t1.v[u]}$ a $${t2.v[s.p[u]]}$):`, latex: uhelR(u) });
      kroky.push({ popis: 'Stejný poměr dvou dvojic stran a stejný úhel mezi nimi: podle věty sus jsou trojúhelníky podobné.' });
    }
    if (s.veta === 'Ssu') {
      const [d, m] = s.strany;
      kroky.push({ popis: `Oba poměry jsou stejné. Stejný úhel leží proti straně $${jmS(t1, d)}$, a ta je delší než $${jmS(t1, m)}$: $${texR(t1.s[d]!)} > ${texR(t1.s[m]!)}$.`, latex: uhelR(d) });
      kroky.push({ popis: 'Stejný poměr dvou dvojic stran a stejný úhel proti delší z nich: podle věty Ssu jsou trojúhelníky podobné.' });
    }
  }
  const dvojice = [0, 1, 2].map((i) => `$${t1.v[i]} \\leftrightarrow ${t2.v[s.p[i]]}$`).join(', ');
  const proc = s.uhly.length ? 'Odpovídající vrcholy leží u stejných úhlů a na koncích odpovídajících si stran' : 'Odpovídající vrcholy najdeš podle stran: vrchol, kde se potkávají dvě strany, odpovídá vrcholu, kde se potkávají strany jim odpovídající';
  kroky.push({ popis: `${proc}: ${dvojice}. V zápisu podobnosti je piš ve stejném pořadí.` });
  if (s.k) {
    const i = [0, 1, 2].find((x) => t1.s[x] && t2.s[s.p[x]])!;
    if (s.veta === 'uu') kroky.push({ popis: 'Poměr podobnosti vypočítáš z odpovídajících si stran:', latex: `k = ${texPomerStran(t1, i, t2, s.p[i])}` });
    else kroky.push({ popis: `Poměr podobnosti je $k = ${texC(s.k)}$. ${vyznamK(s.k)}` });
  }
  return kroky;
}

const seznamUhlu = (x: NumT) => [...x.u].sort((a, b) => a - b).map((v) => `${cz(v, 1)}°`).join(', ');

export function rozhodniPostupP(z1: UdajeZ, z2: UdajeZ, j = 'cm'): ReseniP {
  const p1 = nactiTroj(z1);
  const p2 = nactiTroj(z2);
  if (p1.v.join('') === p2.v.join('')) throw new ChybaS('Pojmenuj trojúhelníky různě, třeba ABC a KLM.');
  const d1 = doplnUhly(p1);
  const d2 = doplnUhly(p2);
  const [t1, t2] = [d1.t, d2.t];
  for (const t of [t1, t2]) {
    const v = vyres(t);
    if (v.typ === 'zadny') throw new ChybaS(`Trojúhelník ${textTroj(t.v)} s takovými údaji neexistuje. ${v.proc}`);
    if (v.typ === 'jeden') kontrolaUdaju(t, v.t);
  }
  const zadaniTex = `${texTroj(p1.v)}:\\ ${texUdaje(p1, j)};\\quad ${texTroj(p2.v)}:\\ ${texUdaje(p2, j)}`;
  const kroky: Krok[] = [...d1.kroky, ...d2.kroky];
  if (kroky.length) kroky.unshift({ popis: 'Nejdřív dopočítej, co z údajů plyne:' });
  const [n1, n2] = [tvary(t1), tvary(t2)];
  const s = najdiPodobnost(t1, t2);
  if (s) {
    kroky.push(...postupPodobnosti(t1, t2, s, j));
    const obrazy: [NumT, NumT] | undefined = n1 && n2 ? [n1[0], n2[0]] : undefined;
    const zapis = texZapisP(t1.v, s.p.map((k) => t2.v[k]));
    return { kroky, zadaniTex, zaverTex: `\\text{${s.veta}: } ${zapis}${s.k ? `,\\ k = ${texC(s.k)}` : ''}`, verdikt: s.veta, p: s.p, k: s.k, obrazy };
  }
  const T1 = textTroj(t1.v);
  const T2 = textTroj(t2.v);
  const ne = (popis: string, latex?: string, konec?: string): ReseniP => {
    kroky.push({ popis, latex });
    if (konec) kroky.push({ popis: konec });
    return { kroky, zadaniTex, zaverTex: '\\text{nejsou podobné}', verdikt: 'nejsou podobné', obrazy: n1 && n2 ? [n1[0], n2[0]] : undefined };
  };
  const nelze = (popis: string, obrazy?: [NumT, NumT]): ReseniP => {
    kroky.push({ popis });
    return { kroky, zadaniTex, zaverTex: '\\text{nelze rozhodnout}', verdikt: 'nelze rozhodnout', obrazy };
  };
  const sort = (t: Troj) => ([...t.u] as number[]).sort((a, b) => a - b).map(textU).join(', ');
  if (t1.u.every((x) => x !== null) && t2.u.every((x) => x !== null))
    return ne(`Podobné trojúhelníky mají stejné všechny tři úhly. ${T1} má úhly ${sort(t1)}, ${T2} má úhly ${sort(t2)}. Liší se, proto trojúhelníky podobné nejsou.`);
  const [o1, o2] = [serad(t1), serad(t2)];
  if (o1.length === 3 && o2.length === 3) {
    kroky.push(krokSerad(t1, t2, j));
    return ne('Vypočítej poměry odpovídajících si stran:', radky(o1.map((i, x) => texPomerStran(t1, i, t2, o2[x]))), 'Poměry nejsou všechny stejné, proto trojúhelníky podobné nejsou.');
  }
  if (n1 && n2) {
    const shody = n1.flatMap((a) => n2.map((b) => podobneNum(a, b)));
    if (!shody.some(Boolean)) {
      const [m1, m2] = [t1, t2].map((t) => [0, 1, 2].find((i) => !t.s[i]));
      if (o1.length === 2 && o2.length === 2 && t1.u[m1!] !== null && t2.u[m2!] !== null) {
        // dvě strany a úhel mezi nimi v obou trojúhelnících
        const [a, b] = [t1.u[m1!]!, t2.u[m2!]!];
        const pom = o1.map((i, x) => delR(t2.s[o2[x]]!, t1.s[i]!));
        const tex = radky(o1.map((i, x) => texPomerStran(t1, i, t2, o2[x])));
        const jinde = (n: NumT, m: number, u: number) => n.u.some((x, i) => i !== m && Math.abs(x - u / STUPEN) < 1e-6);
        if (a === b && !jinde(n1[0], m1!, a) && !jinde(n2[0], m2!, a))
          return ne(`Obě dvojice stran svírají stejný úhel ${textU(a)}. Porovnej poměry stran, kratší s kratší a delší s delší:`, tex, 'Poměry jsou různé, proto trojúhelníky podobné nejsou.');
        if (a !== b && rovnaR(pom[0], pom[1]))
          return ne('Porovnej poměry stran, kratší s kratší a delší s delší:', tex, `Poměry jsou stejné, ale úhel mezi stranami ne: v ${T1} je ${textU(a)}, v ${T2} je ${textU(b)}. Trojúhelníky podobné nejsou.`);
      }
      return ne(`Podobné trojúhelníky mají stejné všechny úhly. Když trojúhelníky přesně sestrojíš a změříš, má ${T1} úhly přibližně ${n1.map(seznamUhlu).join(' nebo ')} a ${T2} přibližně ${n2.map(seznamUhlu).join(' nebo ')}. Liší se, proto trojúhelníky podobné nejsou.`);
    }
    const dva = n1.length === 2 ? t1 : n2.length === 2 ? t2 : null;
    if (dva) {
      const u = [0, 1, 2].find((i) => dva.u[i] !== null)!;
      const druha = [0, 1, 2].find((i) => i !== u && dva.s[i])!;
      const n = n1.length === 2 ? n1 : n2;
      return nelze(`Úhel $${texUh(dva, u)}$ leží proti straně $${jmS(dva, u)}$, a ta je kratší než strana $${jmS(dva, druha)}$: $${texR(dva.s[u]!)} < ${texR(dva.s[druha]!)}$. Věta Ssu potřebuje úhel proti delší straně. Z takových údajů jdou sestrojit dva trojúhelníky různého tvaru, takže podobnost nejde rozhodnout.`, [n[0], n[1]]);
    }
    return nelze('Každý trojúhelník je zadaný jinými údaji a věty o podobnosti přímo použít nejdou. (Když oba přesně sestrojíš, vyjdou podobné. Doplň údaje tak, aby si odpovídaly.)', [n1[0], n2[0]]);
  }
  // jeden má určený tvar a druhý má úhel nebo poměr stran, který v něm není
  for (const [a, na, b] of [[t1, n1, t2], [t2, n2, t1]] as [Troj, NumT[] | null, Troj][]) {
    if (!na) continue;
    const cizi = b.u.find((x) => x !== null && !na.some((n) => n.u.some((y) => Math.abs(y - x / STUPEN) < 1e-6)));
    if (cizi !== undefined && cizi !== null)
      return ne(`Podobné trojúhelníky mají stejné všechny úhly. ${textTroj(a.v)} má úhly ${a.u.every((x) => x !== null) ? sort(a) : `přibližně ${na.map(seznamUhlu).join(' nebo ')}`}, ale ${textTroj(b.v)} má úhel ${textU(cizi)}. Trojúhelníky podobné nejsou.`);
  }
  const jenUhel = [t1, t2].every((t) => t.u.filter((x) => x !== null).length === 1 && t.s.filter(Boolean).length <= 1);
  if (jenUhel) return nelze('Znáš jen jeden společný úhel. To nestačí: věta uu potřebuje dva stejné úhly.');
  return nelze('Údaje nestačí na žádnou z vět uu, sus, sss, Ssu. Podobnost z nich nejde rozhodnout.');
}

// ---------------------------------------------------------------------------
// Zápis podobnosti, poměr podobnosti, dopočítání prvku

function krokZapis(a: Trojice<string>, b: Trojice<string>): Krok {
  return {
    popis: `Pořadí vrcholů v zápisu $${texZapisP(a, b)}$ říká, které vrcholy si odpovídají:`,
    latex: a.map((x, i) => `${x} \\leftrightarrow ${b[i]}`).join(',\\ \\ '),
  };
}

/** Která strana nebo vrchol druhého trojúhelníku odpovídá prvku prvního? */
export function odpovidajiciPostupP(zapis: [string, string], prvek: string): ReseniP {
  const [a, b] = zapisTroj(zapis);
  const jm = prectiVrcholySeznam(prvek);
  const idx = jm.map((x) => a.indexOf(x));
  if (!jm.length || jm.length > 2 || idx.some((i) => i < 0) || (jm.length === 2 && idx[0] === idx[1])) throw new ChybaS(`Prvek „${prvek}“: napiš stranu (třeba AB) nebo vrchol (třeba B) trojúhelníku ${a.join('')}.`);
  const kroky = [krokZapis(a, b)];
  const o = idx.map((i) => b[i]).join('');
  if (jm.length === 2) kroky.push({ popis: `Strana $${jm.join('')}$ spojuje vrcholy $${jm[0]}$ a $${jm[1]}$. Odpovídá jí strana, která spojuje vrcholy $${b[idx[0]]}$ a $${b[idx[1]]}$.` });
  else kroky.push({ popis: `Úhel $${texUh({ v: a }, idx[0])}$ leží u vrcholu $${jm[0]}$. Odpovídá mu úhel u vrcholu $${o}$ a je stejně velký.` });
  return { kroky, zadaniTex: texZapisP(a, b), zaverTex: jm.length === 2 ? `\\text{${o}}: |${o}| = k \\cdot |${jm.join('')}|` : `\\text{${o}}: ${texUh({ v: a }, idx[0])} = ${texUh({ v: b }, idx[0])}`, slovo: o };
}

/** Poměr podobnosti ze dvou odpovídajících si délek (vzor a, obraz b). */
export function pomerPostup(as: string, bs: string, j = 'cm', jmena: [string, string] = ['a', "a'"]): ReseniP {
  const a = delka(as, 'Délka ve vzoru');
  const b = delka(bs, 'Délka v obrazu');
  const k = delR(b, a);
  return {
    kroky: [
      { popis: 'Poměr podobnosti $k$ je délka v obrazu (druhém útvaru) dělená odpovídající délkou ve vzoru (prvním útvaru):', latex: `k = \\frac{${jmena[1]}}{${jmena[0]}} = ${texPodil(b, a)}` },
      { popis: vyznamK(k) },
    ],
    zadaniTex: `${jmena[0]} = ${texR(a)}${jednTex(j)},\\ ${jmena[1]} = ${texR(b)}${jednTex(j)}`,
    zaverTex: `k = ${texC(k)}`,
    k,
  };
}

/**
 * Dopočítání prvku ze zápisu podobnosti: strana („KL“), úhel („M“) nebo „obvod“ (druhého
 * trojúhelníku). Údaje obou trojúhelníků; poměr k se najde z dvojice známých odpovídajících stran,
 * nebo je zadaný.
 */
export function dopocitejPostupP(zapis: [string, string], z1: UdajeZ, z2: UdajeZ, hledam: string, j = 'cm', kz?: string): ReseniP & { t1: Troj; t2: Troj } {
  const [a, b] = zapisTroj(zapis);
  const t1 = nactiTroj({ ...z1, v: a.join('') });
  const t2 = nactiTroj({ ...z2, v: b.join('') });
  const dvojice = [0, 1, 2].filter((i) => t1.s[i] && t2.s[i]);
  let k: R | undefined = kz?.trim() ? delka(kz, 'Poměr k') : undefined;
  const pom = dvojice.map((i) => delR(t2.s[i]!, t1.s[i]!));
  if (pom.some((x) => !rovnaR(x, k ?? pom[0]))) throw new ChybaS('Odpovídající si strany nemají stejný poměr, trojúhelníky podle tohoto zápisu podobné nejsou.');
  const zadane = !!k;
  k ??= pom[0];
  const kroky: Krok[] = [krokZapis(a, b)];
  const udaje = [texUdaje(t1, j), texUdaje(t2, j)].filter(Boolean);
  const zadaniTex = [texZapisP(a, b), ...(zadane ? [`k = ${texC(k!)}`] : []), ...udaje].join(';\\ ');
  // společné údaje v měřítku prvního trojúhelníku: kontrola, že trojúhelník existuje
  const spolu: Troj = { v: t1.v, s: [...t1.s] as Troj['s'], u: [...t1.u] as Troj['u'] };
  for (let i = 0; i < 3; i++) {
    if (!spolu.s[i] && t2.s[i] && k) spolu.s[i] = delR(t2.s[i]!, k);
    if (t2.u[i] !== null) {
      if (spolu.u[i] !== null && spolu.u[i] !== t2.u[i]) throw new ChybaS(`Úhly ${textUh(t1, i)} a ${textUh(t2, i)} si podle zápisu odpovídají, musí být stejné.`);
      spolu.u[i] = t2.u[i];
    }
  }
  const dopl = doplnUhly(spolu);
  const v = vyres(dopl.t);
  if (v.typ === 'zadny') throw new ChybaS(`Trojúhelník s takovými údaji neexistuje. ${v.proc}`);
  if (v.typ === 'jeden') kontrolaUdaju(dopl.t, v.t);
  const obrazy: [NumT, NumT] | undefined = v.typ === 'jeden' ? [v.t, v.t] : v.typ === 'neurceny' && v.uuu ? [uhlyNum(dopl.t, 5), uhlyNum(dopl.t, 5)] : undefined;
  const spolecne = { zadaniTex, k, obrazy, t1, t2 };

  const jm = prectiVrcholySeznam(hledam);
  if (hledam !== 'obvod' && jm.length === 1) {
    const v2 = b.includes(jm[0]);
    const i = v2 ? b.indexOf(jm[0]) : a.indexOf(jm[0]);
    if (i < 0) throw new ChybaS(`Hledám „${hledam}“: napiš stranu (třeba KL), vrchol úhlu (třeba M) nebo slovo obvod.`);
    const [H, Z] = v2 ? [t2, t1] : [t1, t2];
    kroky.push({ popis: `Úhel $${texUh(H, i)}$ leží u vrcholu $${H.v[i]}$. Odpovídá mu úhel $${texUh(Z, i)}$ u vrcholu $${Z.v[i]}$. Podobné trojúhelníky mají odpovídající úhly stejné, poměrem se nenásobí.` });
    let u = Z.u[i];
    if (u === null) {
      const d = doplnUhly(Z);
      u = d.t.u[i] ?? null;
      if (u !== null) kroky.push(...d.kroky);
      else if (dopl.t.u[i] !== null) {
        u = dopl.t.u[i]!;
        kroky.push(...dopl.kroky);
      } else throw new ChybaS(`Úhel ${textUh(H, i)} ze zadání nejde určit. Zadej dva úhly.`);
    }
    return { ...spolecne, kroky, zaverTex: `${texUh(H, i)} = ${texUh(Z, i)} = ${texU(u)}`, uhel: u };
  }
  const krokK = () => {
    if (!k) throw new ChybaS('Poměr podobnosti nejde určit: potřebuješ znát délku jedné strany a strany, která jí odpovídá.');
    if (zadane) return;
    const i = dvojice[0];
    kroky.push({ popis: `Najdi dvojici odpovídajících si stran, u které znáš obě délky: $${jmS(t1, i)}$ a $${jmS(t2, i)}$. Z ní vypočítej poměr podobnosti:`, latex: `k = ${texPomerStran(t1, i, t2, i)}` });
  };
  if (hledam === 'obvod') {
    if (t1.s.some((x) => !x)) throw new ChybaS(`Na obvod potřebuješ znát všechny tři strany trojúhelníku ${a.join('')}.`);
    krokK();
    const [x, y, z] = [t1.s[2]!, t1.s[0]!, t1.s[1]!];
    const o = plusR(plusR(x, y), z);
    kroky.push({ popis: `Vypočítej obvod trojúhelníku ${a.join('')}:`, latex: `o = ${texR(x)} + ${texR(y)} + ${texR(z)} = ${texR(o)}${jednTex(j)}` });
    kroky.push({ popis: `Každá strana druhého trojúhelníku je ${krat(k!)} tak dlouhá, a proto je ${krat(k!)} tak dlouhý i celý obvod.` });
    const h = kratR(k!, o);
    return { ...spolecne, kroky, zaverTex: `o' = k \\cdot o = ${kratTex(k!, o)} = ${texD(h, j)}`, hodnota: h };
  }
  const v2 = jm.length === 2 && jm.every((x) => b.includes(x)) && !(jm.every((x) => a.includes(x)) && t1.s[stranaMezi(a.indexOf(jm[0]), a.indexOf(jm[1]))] === null);
  const V = v2 ? b : a;
  const idx = jm.map((x) => V.indexOf(x));
  if (jm.length !== 2 || idx.some((i) => i < 0) || idx[0] === idx[1]) throw new ChybaS(`Hledám „${hledam}“: napiš stranu (třeba KL), vrchol úhlu (třeba M) nebo slovo obvod.`);
  const i = stranaMezi(idx[0], idx[1]);
  const Z = v2 ? t1 : t2;
  if (!Z.s[i]) throw new ChybaS(`Straně ${hledam} odpovídá strana ${jmS(Z, i)}, a tu neznáš. Zadej ji.`);
  krokK();
  const x = Z.s[i]!;
  // hledaná strana se jmenuje tak, jak je v zadání (BC, i když zápis dává pořadí CB)
  const hl = jm.join('');
  const h = v2 ? kratR(k!, x) : delR(x, k!);
  kroky.push({
    popis: v2
      ? `Straně $${hl}$ odpovídá strana $${jmS(Z, i)}$. Od prvního trojúhelníku ke druhému se poměrem násobí:`
      : `Straně $${hl}$ odpovídá strana $${jmS(Z, i)}$. Od druhého trojúhelníku zpátky k prvnímu se poměrem dělí:`,
    latex: v2 ? `|${hl}| = k \\cdot ${texS(Z, i)}` : `|${hl}| = ${texS(Z, i)} : k`,
  });
  return { ...spolecne, kroky, zaverTex: `|${hl}| = ${v2 ? kratTex(k!, x) : delTex(x, k!)} = ${texD(h, j)}`, hodnota: h };
}

// ---------------------------------------------------------------------------
// Obvod a obsah podobných útvarů

export interface ZmenaZ {
  co: 'obvod' | 'obsah';
  k?: string;
  /** hodnota u prvního útvaru (vzoru) */
  x1?: string;
  /** hodnota u druhého útvaru (obrazu) */
  x2?: string;
  jednotka?: string;
}

const delkaS = (x: string, co: string) => delka(x.replace(/\s*(mm|cm|dm|m|km)²\s*$/, ''), co);

/** Dva ze tří údajů (k, hodnota ve vzoru, hodnota v obrazu) → třetí. Obvod se násobí k, obsah k². */
export function zmenaPostup(z: ZmenaZ): ReseniP {
  const obs = z.co === 'obsah';
  const j = z.jednotka ?? (obs ? 'cm²' : 'cm');
  const [k, x1, x2] = [z.k?.trim() ? delka(z.k, 'Poměr k') : null, z.x1?.trim() ? delkaS(z.x1, 'Hodnota prvního útvaru') : null, z.x2?.trim() ? delkaS(z.x2, 'Hodnota druhého útvaru') : null];
  if ([k, x1, x2].filter(Boolean).length !== 2) throw new ChybaS('Zadej právě dva ze tří údajů: poměr k, hodnotu u prvního útvaru, hodnotu u druhého útvaru.');
  const [p1, p2] = obs ? ['S', "S'"] : ['o', "o'"];
  const u = jednTex(j);
  const zad = [k ? `k = ${texC(k)}` : '', x1 ? `${p1} = ${texR(x1)}${u}` : '', x2 ? `${p2} = ${texR(x2)}${u}` : ''].filter(Boolean).join(',\\ ');
  const kroky: Krok[] = [
    obs
      ? { popis: 'Každá délka se násobí číslem $k$. Obsah je součin dvou délek, násobí se proto číslem $k$ dvakrát, tedy $k^2$:', latex: `${p2} = k^2 \\cdot ${p1}` }
      : { popis: 'Každá strana se násobí číslem $k$, a tak se číslem $k$ násobí i jejich součet, obvod:', latex: `${p2} = k \\cdot ${p1}` },
  ];
  if (k) {
    const m = obs ? kratR(k, k) : k;
    const kk = konecne(k) ? texR(k) : `\\left(${texC(k)}\\right)`;
    if (obs) kroky.push({ popis: 'Vypočítej $k^2$:', latex: `k^2 = ${kk}^2 = ${texC(m)}` });
    if (x1) {
      const h = kratR(m, x1);
      return { kroky, zadaniTex: zad, zaverTex: `${p2} = ${kratTex(m, x1)} = ${texD(h, j)}`, hodnota: h, k };
    }
    const h = delR(x2!, m);
    kroky.push({ popis: `Hledáš hodnotu u prvního útvaru, proto se číslem $${obs ? 'k^2' : 'k'}$ dělí.` });
    return { kroky, zadaniTex: zad, zaverTex: `${p1} = ${delTex(x2!, m)} = ${texD(h, j)}`, hodnota: h, k };
  }
  const m = delR(x2!, x1!);
  if (!obs) return { kroky: [...kroky, { popis: `Poměr je podíl obvodů. ${vyznamK(m)}`, latex: "k = \\frac{o'}{o}" }], zadaniTex: zad, zaverTex: `k = ${texPodil(x2!, x1!)}`, k: m };
  kroky.push({ popis: 'Podíl obsahů je $k^2$:', latex: `k^2 = \\frac{S'}{S} = ${texPodil(x2!, x1!)}` });
  const o = odmocninaR(m);
  kroky.push({ popis: 'Hledáš kladné číslo, které na druhou dá $k^2$. Je to druhá odmocnina.' });
  if (!o) return { kroky, zadaniTex: zad, zaverTex: `k = \\sqrt{${texC(m)}} \\doteq ${texR(zaokr(r(Math.round(Math.sqrt(num(m)) * 1e8), 1e8)))}` };
  return { kroky, zadaniTex: zad, zaverTex: `k = \\sqrt{${texC(m)}} = ${texC(o)}`, k: o };
}

/** Obsah podle měřítka plánu 1 : n: skutečný obsah v m² z obsahu na plánu v cm² (nebo naopak). */
export function planObsahPostup(ns: string, S: string, smer: 'skutecnost' | 'plan' = 'skutecnost'): ReseniP {
  const n = delka(ns.replace(/^\s*1\s*:\s*/, '').replace(/\s+/g, ''), 'Měřítko');
  const x = delkaS(S, 'Obsah');
  const n2 = kratR(n, n);
  const CM = r(10000);
  const uvod: Krok = { popis: `V měřítku $1 : ${texR(n)}$ jsou všechny délky ve skutečnosti $${texR(n)}$krát delší než na plánu. Obsah je součin dvou délek, a tak se číslem $${texR(n)}$ násobí dvakrát:`, latex: `${texR(n)}^2 = ${texR(n2)}` };
  if (smer === 'skutecnost') {
    const cm = kratR(x, n2);
    const h = delR(cm, CM);
    return {
      kroky: [uvod, { popis: 'Vynásob obsah na plánu:', latex: `${texR(x)}${jednTex('cm²')} \\cdot ${texR(n2)} = ${texR(cm)}${jednTex('cm²')}` }, { popis: `Převeď na metry čtvereční: $1${jednTex('m²')} = 10\\,000${jednTex('cm²')}$.` }],
      zadaniTex: `1 : ${texR(n)},\\ S_{\\text{plán}} = ${texR(x)}${jednTex('cm²')}`,
      zaverTex: `S = ${texR(cm)}${jednTex('cm²')} = ${texD(h, 'm²')}`,
      hodnota: h,
    };
  }
  const cm = kratR(x, CM);
  const h = delR(cm, n2);
  return {
    kroky: [uvod, { popis: 'Skutečný obsah převeď na centimetry čtvereční:', latex: `${texR(x)}${jednTex('m²')} = ${texR(cm)}${jednTex('cm²')}` }, { popis: 'Na plánu je obsah menší, proto se dělí.' }],
    zadaniTex: `1 : ${texR(n)},\\ S = ${texR(x)}${jednTex('m²')}`,
    zaverTex: `S_{\\text{plán}} = ${texR(cm)} : ${texR(n2)} = ${texD(h, 'cm²')}`,
    hodnota: h,
  };
}

// ---------------------------------------------------------------------------
// Podobné obdélníky

/** Jsou obdélníky a × b a c × d podobné? Porovná poměr delších a poměr kratších stran. */
export function obdelnikyPostup(o1: [string, string], o2: [string, string], j = 'cm'): ReseniP {
  const S = (o: [string, string]) => o.map((x) => delka(x, 'Strana obdélníku')).sort(porovnejR) as [R, R];
  const [a, b] = [S(o1), S(o2)];
  const k1 = delR(b[0], a[0]);
  const k2 = delR(b[1], a[1]);
  const ano = rovnaR(k1, k2);
  const stejnyRozdil = rovnaR(minusR(b[0], a[0]), minusR(b[1], a[1])) && !rovnaR(b[0], a[0]);
  const kroky: Krok[] = [
    { popis: 'Všechny úhly obdélníku jsou pravé, úhly se tedy shodují vždy. Zbývá porovnat strany: kratší s kratší a delší s delší.', latex: radky([`\\text{kratší: } ${texPodil(b[0], a[0])}`, `\\text{delší: } ${texPodil(b[1], a[1])}`]) },
  ];
  if (ano) kroky.push({ popis: `Oba poměry jsou stejné, obdélníky jsou podobné. Poměr podobnosti je $k = ${texC(k1)}$.` });
  else {
    kroky.push({ popis: 'Poměry se liší, obdélníky podobné nejsou.' });
    if (stejnyRozdil) kroky.push({ popis: 'Obě strany se sice liší o stejnou délku, ale u podobnosti rozhoduje, kolikrát jsou delší, ne o kolik.' });
  }
  const t = (o: R[]) => `${texR(o[0])} \\times ${texR(o[1])}`;
  return { kroky, zadaniTex: `${t(a)}\\ \\text{a}\\ ${t(b)}${jednTex(j)}`, zaverTex: ano ? `\\text{Ano, jsou podobné: } k = ${texC(k1)}` : '\\text{Ne, nejsou podobné.}', ano, k: ano ? k1 : undefined };
}

// ---------------------------------------------------------------------------
// Měření výšek: stín a zrcadlo

export interface VyskaZ {
  druh: 'stin' | 'zrcadlo';
  /** známý předmět: výška a stín (u zrcadla výška očí a vzdálenost od zrcadla) */
  vA: string;
  sA: string;
  /** měřený předmět: jeden údaj chybí */
  vB?: string;
  sB?: string;
  jednotka?: string;
  /** názvy předmětů v 1. a 2. pádě: [['tyč', 'tyče'], ['strom', 'stromu']] */
  jmena?: [[string, string], [string, string]];
}

export function vyskaPostup(z: VyskaZ): ReseniP {
  const j = z.jednotka ?? 'm';
  const [A, B] = z.jmena ?? (z.druh === 'stin' ? [['tyč', 'tyče'], ['strom', 'stromu']] : [['oči', 'očí'], ['strom', 'stromu']]);
  const vA = delka(z.vA, z.druh === 'stin' ? 'Výška známého předmětu' : 'Výška očí');
  const sA = delka(z.sA, z.druh === 'stin' ? 'Stín známého předmětu' : 'Vzdálenost od zrcadla');
  const vB = z.vB?.trim() ? delka(z.vB, 'Výška') : null;
  const sB = z.sB?.trim() ? delka(z.sB, z.druh === 'stin' ? 'Stín' : 'Vzdálenost od zrcadla') : null;
  if (!!vB === !!sB) throw new ChybaS('U měřeného předmětu zadej právě jeden údaj: výšku, nebo délku stínu (vzdálenost od zrcadla).');
  const kroky: Krok[] = [
    {
      popis:
        z.druh === 'stin'
          ? `Oba předměty stojí kolmo k zemi, v obou trojúhelnících je tedy pravý úhel. Sluneční paprsky jsou rovnoběžné a se zemí svírají stejný úhel. Trojúhelníky se shodují ve dvou úhlech, podle věty uu jsou podobné.`
          : `Ty i ${B[0]} stojíte kolmo k zemi, v obou trojúhelnících je tedy pravý úhel. Světlo se od zrcadla odráží pod stejným úhlem, pod jakým na něj dopadá. Trojúhelníky se shodují ve dvou úhlech, podle věty uu jsou podobné.`,
    },
  ];
  if (sB) {
    const k = delR(sB, sA);
    const h = kratR(k, vA);
    kroky.push({ popis: z.druh === 'stin' ? `Poměr podobnosti vypočítej z vodorovných stran (stín ${B[1]} a ${A[1]}):` : `Poměr podobnosti vypočítej z vodorovných stran (jak daleko od zrcadla je ${B[0]} a jak daleko ty):`, latex: `k = ${texPodil(sB, sA)}` });
    kroky.push({ popis: `Stejným číslem vynásob známou výšku.` });
    return { kroky, zadaniTex: `${texR(vA)} : ${texR(sA)} = x : ${texR(sB)}`, zaverTex: `x = ${kratTex(k, vA)} = ${texD(h, j)}`, hodnota: h, k };
  }
  const k = delR(vB!, vA);
  const h = kratR(k, sA);
  kroky.push({ popis: 'Poměr podobnosti vypočítej z výšek:', latex: `k = ${texPodil(vB!, vA)}` });
  kroky.push({ popis: `Stejným číslem vynásob známou délku na zemi.` });
  return { kroky, zadaniTex: `${texR(vA)} : ${texR(sA)} = ${texR(vB!)} : x`, zaverTex: `x = ${kratTex(k, sA)} = ${texD(h, j)}`, hodnota: h, k };
}

// ---------------------------------------------------------------------------
// Trojúhelník proťatý rovnoběžkou, dva trojúhelníky se společným vrcholem

export interface RovnobezkaZ {
  /** v: C leží na SA, D na SB, CD ∥ AB; x: přímky AC a BD se protínají v S mezi rovnoběžkami */
  tvar: 'v' | 'x';
  sa?: string;
  /** u tvaru v místo |SA| jen |CA| */
  ca?: string;
  sc: string;
  /** právě jedna z délek AB, CD chybí */
  ab?: string;
  cd?: string;
  jednotka?: string;
}

export function rovnobezkaPostup(z: RovnobezkaZ): ReseniP {
  const j = z.jednotka ?? 'cm';
  const sc = delka(z.sc, '|SC|');
  const ca = z.ca?.trim() ? delka(z.ca, '|CA|') : null;
  if (ca && z.tvar === 'x') throw new ChybaS('U protínajících se přímek zadej |SA| a |SC|.');
  if (!ca && !z.sa?.trim()) throw new ChybaS('Zadej délku |SA|.');
  const sa = ca ? plusR(sc, ca) : delka(z.sa!, '|SA|');
  if (z.tvar === 'v' && porovnejR(sa, sc) <= 0) throw new ChybaS('Bod C leží mezi S a A, takže |SA| musí být větší než |SC|.');
  const ab = z.ab?.trim() ? delka(z.ab, '|AB|') : null;
  const cd = z.cd?.trim() ? delka(z.cd, '|CD|') : null;
  if (!!ab === !!cd) throw new ChybaS('Zadej právě jednu z délek |AB|, |CD|. Druhou vypočítáme.');
  const u = jednTex(j);
  const zadaniTex = [ca ? `|SC| = ${texR(sc)}${u},\\ |CA| = ${texR(ca)}${u}` : `|SA| = ${texR(sa)}${u},\\ |SC| = ${texR(sc)}${u}`, ab ? `|AB| = ${texR(ab)}${u}` : `|CD| = ${texR(cd!)}${u}`].join(',\\ ');
  const kroky: Krok[] = [
    {
      popis:
        z.tvar === 'v'
          ? 'Trojúhelníky $SCD$ a $SAB$ mají společný úhel u vrcholu $S$. Přímky $CD$ a $AB$ jsou rovnoběžné, a tak jsou úhly u $C$ a u $A$ souhlasné, tedy stejné. Podle věty uu:'
          : 'Úhly u vrcholu $S$ jsou vrcholové, tedy stejné. Přímky $CD$ a $AB$ jsou rovnoběžné, a tak jsou úhly u $C$ a u $A$ střídavé, také stejné. Podle věty uu:',
      latex: '\\triangle SCD \\sim \\triangle SAB',
    },
  ];
  if (ca) kroky.push({ popis: 'Straně $SC$ odpovídá celá strana $SA$, ne jen úsek $CA$. Vypočítej ji, $|SA| = |SC| + |CA|$:', latex: `|SA| = ${texR(sc)} + ${texR(ca)} = ${texR(sa)}${u}` });
  const k = delR(sa, sc);
  kroky.push({ popis: 'Poměr podobnosti z odpovídajících si stran $SA$ a $SC$:', latex: `k = \\frac{|SA|}{|SC|} = ${texPodil(sa, sc)}` });
  if (cd) {
    const h = kratR(k, cd);
    kroky.push({ popis: 'Straně $CD$ odpovídá strana $AB$, vynásob ji poměrem:', latex: '|AB| = k \\cdot |CD|' });
    return { kroky, zadaniTex, zaverTex: `|AB| = ${kratTex(k, cd)} = ${texD(h, j)}`, hodnota: h, k };
  }
  const h = delR(ab!, k);
  kroky.push({ popis: 'Straně $AB$ odpovídá strana $CD$. Jdeš zpátky k prvnímu trojúhelníku, proto děl:', latex: '|CD| = |AB| : k' });
  return { kroky, zadaniTex, zaverTex: `|CD| = ${delTex(ab!, k)} = ${texD(h, j)}`, hodnota: h, k };
}

// ---------------------------------------------------------------------------
// Obrázky

export type Bod = [number, number];

export type ObrazekPd =
  /** dva trojúhelníky vedle sebe ve stejném měřítku, nebo jeden společný obrázek */
  | { druh: 'troj'; o: ObrazekS }
  /** dva obdélníky ve stejném měřítku; popisky [vodorovná, svislá strana] */
  | { druh: 'obdelniky'; a: Bod; b: Bod; popisky: [[string, string], [string, string]]; titulky?: [string, string]; poznamka?: string }
  /** stín nebo zrcadlo: výšky a vodorovné délky v poměru, popisky [výška, délka] */
  | { druh: 'vyska'; jak: 'stin' | 'zrcadlo'; v: Bod; s: Bod; popisky: [[string, string], [string, string]]; poznamka?: string }
  /** útvary ve čtvercové síti (mřížové body), první je vzor */
  | { druh: 'sit'; sirka: number; vyska: number; utvary: { body: Bod[]; jmeno: string; vzor?: boolean }[] };

/** Nejmenší a největší poměr velikostí, ve kterém se dva útvary kreslí, aby byl i menší čitelný. */
const [KMIN, KMAX] = [0.45, 2.2];
const NACRTEK = 'Náčrtek: ve skutečnosti se velikosti liší víc.';
const orez = (k: number) => Math.min(KMAX, Math.max(KMIN, k));

const zvetsi = (n: NumT, k: number): NumT => ({ u: n.u, s: n.s.map((x) => x * k) as Trojice<number> });

/** Obrázek dvou trojúhelníků: tvary z řešení, velikosti v poměru k (oříznutém, aby byl menší čitelný). */
export function obrazekPodobnych(t1: Troj, t2: Troj, obrazy: [NumT, NumT], k: number | undefined, j: string, poloha: { otoceni?: number; zrcadlo?: boolean } = {}): ObrazekPd {
  const [a, b] = obrazy;
  const m = (n: NumT) => Math.max(...n.s);
  const chci = k ?? 1.4;
  const kk = orez(chci);
  const o = obrazekDvou(t1, a, t2, zvetsi(b, (kk * m(a)) / m(b)), j, { otoceni: poloha.otoceni ?? 0, zrcadlo: poloha.zrcadlo ?? false });
  o.stejneMeritko = true;
  if (kk !== chci) o.poznamka = NACRTEK;
  return { druh: 'troj', o };
}

/** Poměr velikostí dvou trojúhelníků ze zadaných stran (pro obrázek), když je velikost známá. */
function pomerVelikosti(t1: Troj, t2: Troj, n: [NumT, NumT]): number | undefined {
  const merit = (t: Troj, x: NumT) => {
    const i = t.s.findIndex(Boolean);
    return i < 0 ? null : num(t.s[i]!) / x.s[i];
  };
  const [a, b] = [merit(t1, n[0]), merit(t2, n[1])];
  return a === null || b === null ? undefined : (b * Math.max(...n[1].s)) / (a * Math.max(...n[0].s));
}

export function obrazekVysky(z: VyskaZ, res: ReseniP): ObrazekPd {
  const j = z.jednotka ?? 'm';
  const [vA, sA] = [num(delka(z.vA, 'v')), num(delka(z.sA, 's'))];
  const k = num(res.k!);
  const kk = orez(k);
  const t = (x?: string) => (x?.trim() ? `${textR(delka(x, 'x'))} ${j}` : '?');
  return { druh: 'vyska', jak: z.druh, v: [vA, vA * kk], s: [sA, sA * kk], popisky: [[t(z.vA), t(z.sA)], [t(z.vB), t(z.sB)]], poznamka: kk !== k ? NACRTEK : undefined };
}

export function obrazekRovnobezky(z: RovnobezkaZ, res: ReseniP): ObrazekPd {
  const j = z.jednotka ?? 'cm';
  const k = num(res.k!);
  const kk = z.tvar === 'v' ? Math.min(2.6, Math.max(1.35, k)) : orez(k);
  const t = (x: string) => `${textR(delka(x, 'x'))} ${j}`;
  const S: Bod = [0, 0];
  const C: Bod = z.tvar === 'v' ? [-1.1, -2] : [1.4, 1.6];
  const D: Bod = z.tvar === 'v' ? [1.5, -2] : [-1.1, 1.6];
  const m = z.tvar === 'v' ? kk : -kk;
  const A: Bod = [C[0] * m, C[1] * m];
  const B: Bod = [D[0] * m, D[1] * m];
  // strana proti vrcholu: v trojúhelníku S, A, B je strana 0 = AB, 1 = SB, 2 = SA
  const velky = { body: [S, A, B] as Trojice<Bod>, v: ['S', 'A', 'B'] as Trojice<string>, barva: 'a' as const, strany: [z.ab ? t(z.ab) : '?', null, z.tvar === 'x' ? t(z.sa!) : null] as Trojice<string | null>, oblouky: [z.tvar === 'x' ? 2 : 0, 1, 0] as Trojice<number>, uhly: [z.tvar === 'x' ? '' : null, '', null] as Trojice<string | null> };
  const maly = { body: [S, C, D] as Trojice<Bod>, v: ['S', 'C', 'D'] as Trojice<string>, barva: 'b' as const, strany: [z.cd ? t(z.cd) : '?', null, t(z.sc)] as Trojice<string | null>, oblouky: [z.tvar === 'x' ? 2 : 0, 1, 0] as Trojice<number>, uhly: [z.tvar === 'x' ? '' : null, '', null] as Trojice<string | null> };
  const popisek = z.tvar === 'v' ? (z.ca ? `|CA| = ${t(z.ca)}` : `|SA| = ${t(z.sa!)}`) : undefined;
  return { druh: 'troj', o: { troj: [velky, maly], spolecne: true, poznamka: [popisek, kk !== k ? NACRTEK : ''].filter(Boolean).join('. ') || undefined } };
}

export function obrazekObdelniku(o1: [string, string], o2: [string, string], j = 'cm', titulky?: [string, string]): ObrazekPd {
  const N = (o: [string, string]) => o.map((x) => (x.trim() === '?' ? null : delka(x, 'x')));
  const [a, b] = [N(o1), N(o2)];
  const t = (x: R | null) => (x ? `${textR(x)} ${j}` : '?');
  // chybějící strana druhého obdélníku se dokreslí podle podobnosti
  const an = a.map((x) => num(x!)) as Bod;
  const i = b.findIndex(Boolean);
  const kZ = num(b[i]!) / an[i];
  const bn = b.map((x, q) => (x ? num(x) : an[q] * kZ)) as Bod;
  const k = Math.max(...bn) / Math.max(...an);
  const kk = Math.min(3, Math.max(1 / 3, k));
  return { druh: 'obdelniky', a: an, b: bn.map((x) => (x * kk) / k) as Bod, popisky: [[t(a[0]), t(a[1])], [t(b[0]), t(b[1])]], titulky, poznamka: kk !== k ? NACRTEK : undefined };
}

// ---------------------------------------------------------------------------
// Zadání pro řešené příklady a kalkulačku

export type ZadaniP =
  | { typ: 'rozhodni'; t1: UdajeZ; t2: UdajeZ; jednotka?: string; otoceni?: number; zrcadlo?: boolean }
  | { typ: 'odpovidajici'; zapis: [string, string]; prvek: string }
  | { typ: 'pomer'; a: string; b: string; jednotka?: string }
  | { typ: 'dopocitej'; zapis: [string, string]; t1: UdajeZ; t2: UdajeZ; k?: string; hledam: string; jednotka?: string; otoceni?: number; zrcadlo?: boolean }
  | ({ typ: 'zmena' } & ZmenaZ)
  | { typ: 'planObsah'; meritko: string; S: string; smer?: 'skutecnost' | 'plan' }
  | { typ: 'obdelniky'; o1: [string, string]; o2: [string, string]; jednotka?: string }
  | ({ typ: 'vyska' } & VyskaZ)
  | ({ typ: 'rovnobezka' } & RovnobezkaZ);

export function resP(z: ZadaniP): { r: ReseniP; titulek: string[]; obrazek?: ObrazekPd } {
  const j = 'jednotka' in z && z.jednotka ? z.jednotka : 'cm';
  switch (z.typ) {
    case 'rozhodni': {
      const res = rozhodniPostupP(z.t1, z.t2, j);
      const [t1, t2] = [nactiTroj(z.t1), nactiTroj(z.t2)];
      const obrazek = res.obrazy && obrazekPodobnych(t1, t2, res.obrazy, pomerVelikosti(t1, t2, res.obrazy), j, z);
      return { r: res, titulek: [`jsou trojúhelníky ${textTroj(t1.v)} a ${textTroj(t2.v)} podobné? `, res.zadaniTex], obrazek };
    }
    case 'odpovidajici': {
      const res = odpovidajiciPostupP(z.zapis, z.prvek);
      return { r: res, titulek: [`co odpovídá ${prectiVrcholySeznam(z.prvek).length === 2 ? 'straně' : 'vrcholu'} `, z.prvek, ', když ', res.zadaniTex] };
    }
    case 'pomer': {
      const res = pomerPostup(z.a, z.b, j);
      return { r: res, titulek: ['vypočítej poměr podobnosti, když ', res.zadaniTex] };
    }
    case 'dopocitej': {
      const res = dopocitejPostupP(z.zapis, z.t1, z.t2, z.hledam, j, z.k);
      const { t1, t2 } = res;
      let obrazek: ObrazekPd | undefined;
      const hl = z.hledam === 'obvod' ? [] : prectiVrcholySeznam(z.hledam);
      if (res.obrazy) {
        obrazek = obrazekPodobnych(t1, t2, res.obrazy, res.k ? num(res.k) : undefined, j, z);
        if (obrazek.druh === 'troj' && hl.length) {
          const kde = hl.every((x) => t2.v.includes(x)) ? 1 : 0;
          const T = [t1, t2][kde];
          const ix = hl.map((x) => T.v.indexOf(x));
          const o = obrazek.o.troj[kde];
          if (ix.length === 2) o.strany![stranaMezi(ix[0], ix[1])] = '?';
          else o.uhly![ix[0]] = `${textUh(T, ix[0])} = ?`;
        }
      }
      const T = hl.length === 1 ? [t1, t2].find((t) => t.v.includes(hl[0]))! : t2;
      return {
        r: res,
        titulek: z.hledam === 'obvod' ? [`vypočítej obvod trojúhelníku ${textTroj(t2.v)}, když `, res.zadaniTex] : ['vypočítej ', hl.length === 2 ? `|${hl.join('')}|` : texUh(T, T.v.indexOf(hl[0])), ', když ', res.zadaniTex],
        obrazek,
      };
    }
    case 'zmena': {
      const res = zmenaPostup(z);
      const co = z.k ? (z.co === 'obsah' ? 'obsah' : 'obvod') : 'poměr podobnosti';
      return { r: res, titulek: [`vypočítej ${co}, když `, res.zadaniTex] };
    }
    case 'planObsah': {
      const res = planObsahPostup(z.meritko, z.S, z.smer);
      return { r: res, titulek: [z.smer === 'plan' ? 'vypočítej obsah na plánu, když ' : 'vypočítej skutečný obsah, když ', res.zadaniTex] };
    }
    case 'obdelniky': {
      const res = obdelnikyPostup(z.o1, z.o2, j);
      return { r: res, titulek: ['jsou podobné obdélníky ', res.zadaniTex, '?'], obrazek: obrazekObdelniku(z.o1, z.o2, j) };
    }
    case 'vyska': {
      const res = vyskaPostup(z);
      return { r: res, titulek: [z.vB ? 'vypočítej délku na zemi: ' : 'vypočítej výšku: ', res.zadaniTex], obrazek: obrazekVysky(z, res) };
    }
    case 'rovnobezka': {
      const res = rovnobezkaPostup(z);
      return { r: res, titulek: [`vypočítej ${z.cd ? '|AB|' : '|CD|'}, když je `, 'AB \\parallel CD', ' a ', res.zadaniTex], obrazek: obrazekRovnobezky(z, res) };
    }
  }
}

/** Jsou dva mnohoúhelníky (body v pořadí) podobné? Porovná délky stran a úhlopříček ob jeden vrchol. */
export function podobneMnohouhelniky(P: Bod[], Q: Bod[]): boolean {
  const n = P.length;
  if (Q.length !== n) return false;
  const d2 = (T: Bod[], i: number, k: number) => (T[i % n][0] - T[k % n][0]) ** 2 + (T[i % n][1] - T[k % n][1]) ** 2;
  // čtverce všech vzdáleností jsou celé: porovnání poměrů bez zaokrouhlení
  for (const smer of [1, -1])
    for (let posun = 0; posun < n; posun++) {
      const q = (i: number) => (((posun + smer * i) % n) + n) % n;
      const a0 = d2(P, 0, 1);
      const b0 = d2(Q, q(0), q(1));
      let ok = true;
      for (let i = 0; i < n && ok; i++) for (let k = i + 1; k < n && ok; k++) ok = d2(P, i, k) * b0 === d2(Q, q(i), q(k)) * a0;
      if (ok) return true;
    }
  return false;
}

