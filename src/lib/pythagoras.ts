// Pythagorova věta (téma 2.24): výpočet přepony a odvěsny, obrácená věta (je trojúhelník pravoúhlý?),
// obsahy čtverců nad stranami, délka úsečky ve čtvercové síti, úhlopříčka obdélníku a čtverce,
// výška rovnoramenného a rovnostranného trojúhelníku, úhlopříčka obrazovky v palcích.
// Všechno přesně (zlomky v BigInt); odmocnina, která nevyjde přesně, se zaokrouhlí přesně
// podle pravidla „pětka nahoru“ (celočíselná odmocnina, ne plovoucí čárka).
//
// Pojmy, znění vět a postupy ověřeny z více zdrojů, které se shodují:
//   - K. Bezrouková: výukové prezentace Pythagorova věta (příloha diplomové práce, Jihočeská
//     univerzita, 2022): „Přepona – nejdelší strana v pravoúhlém trojúhelníku, leží proti pravému
//     úhlu“, „Odvěsny – zbývající dvě strany, svírají pravý úhel“, „Obsah čtverce nad přeponou se
//     rovná součtu obsahů čtverců nad oběma odvěsnami.“, c² = a² + b²; přepona z odvěsen 6 a 8 cm
//     je 10 cm, z 12 a 5 cm 13 cm, ze 7 a 24 cm 25 cm, z 1,8 a 2,4 cm 3 cm; úhlopříčka obdélníku
//     5,2 × 7,8 cm: u² = 87,88, u ≐ 9,4 cm; odvěsna: a² = c² − b², z přepony 10 cm a odvěsny 6 cm
//     je 8 cm; výška rovnostranného trojúhelníku se stranou 5,2 dm: v² = 5,2² − 2,6² = 20,28,
//     v ≐ 4,5 dm („Počítáme s poloviční stranou“); padací most 3 m, výška 4 m: řetěz 5 m (+ 30 cm);
//     balón na laně 200 m nad místem 25 m od stanoviště; obrácená věta: „Jsou-li a, b, c délky stran
//     trojúhelníku a platí-li c² = a² + b², pak je trojúhelník pravoúhlý a c je délka jeho přepony.“
//     „Nejdelší strana v trojúhelníku je vždy přepona.“; 60, 11, 61 cm pravoúhlý, 60, 11, 65 cm ne,
//     5, 6, 7 cm ne (49 ≠ 61), 20, 21, 29 m ano, 84, 13, 85 mm ano, 6, 12, 13 cm ne (169 ≠ 180),
//     strany v různých jednotkách (60 cm, 110 mm, 6,1 dm) nejdřív převést na stejnou jednotku;
//   - M. Chodorová, J. Švrček: K základním větám o pravoúhlém trojúhelníku (Matematika – fyzika –
//     informatika 31, 2022): „Je-li ABC pravoúhlý trojúhelník s přeponou AB, pak pro délky jeho
//     odvěsen a, b a délku c přepony platí rovnost a² + b² = c².“, formulace z učebnice: „V každém
//     pravoúhlém trojúhelníku je druhá mocnina délky přepony rovna součtu druhých mocnin délek obou
//     odvěsen.“; věta 6 (obrácená k Pythagorově): „Jestliže pro délky a, b, c stran trojúhelníku ABC
//     platí a² + b² = c², pak je tento trojúhelník pravoúhlý s pravým úhlem při vrcholu C.“;
//   - Wikipedie: Pythagorova věta (cs) a Pythagorean theorem (en): c² = a² + b², obsah čtverce
//     nad přeponou je roven součtu obsahů čtverců nad odvěsnami; důkaz složením čtverce o straně
//     a + b ze čtyř trojúhelníků a čtverců (a² + b², nebo c²); obrácená věta (Eukleidés, Základy
//     I.48); náměstí 30 × 40 m má úhlopříčku 50 m; obecně c² = a² + b² − 2ab · cos γ (kosinová věta:
//     c² větší než a² + b² znamená tupý úhel proti c, menší ostrý);
//   - J. M. Nájares Romero, H. Kadlecová: Pythagorejské trojice a některé jejich vlastnosti
//     (Rozhledy matematicko-fyzikální 101, 2026) a J. Seibert: Netradiční pohled na pythagorejské
//     trojice čísel (Učitel matematiky 4, 1996): trojice přirozených čísel s a² + b² = c², např.
//     (3, 4, 5), (5, 12, 13), (8, 15, 17); každá určuje pravoúhlý trojúhelník; násobky (6, 8, 10)
//     jsou také trojice; seznam primitivních trojic do 50 (Wikipedie: Pythagorean triple):
//     (3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (20, 21, 29), (12, 35, 37), (9, 40, 41);
//   - S. Horák: Pythagorova věta (Brána k vědění, JČMF 1949) a B. Bastl, F. Ježek, M. Lávička:
//     Pythagorův odkaz v geometrickém modelování (Pokroky MFA 59, 2014): věta byla známa dávno před
//     Pythagorem (6.–5. stol. př. n. l.); vytyčování pravého úhlu lanem s 12 uzly (3 + 4 + 5) se
//     připisuje Egypťanům, anglická Wikipedie ale upozorňuje, že to přímo doložené není;
//     babylonská tabulka Plimpton 322 (asi 1800 př. n. l.) obsahuje pythagorejské trojice,
//     např. řádek 11: 45 a 75, tedy 15krát (3, 4, 5).
// Výsledky testy porovnávají s příklady ze zdrojů (pythagoras.test.ts).

import type { Krok } from './zlomky.ts';
import { P10, delR, kratR, minusR, plusR, porovnejR, prectiCislo, r, texR, textR, zalom, type R } from './mocniny-deseti.ts';
import { jednotka, prectiUdaj, schody, type Jednotka } from './jednotky.ts';
import type { ReseniZobrazeni } from './priklad.ts';

export class ChybaP extends Error {}

const $ = (t: string) => `$${t}$`;

// ---------------------------------------------------------------------------
// Přesná odmocnina a její zaokrouhlení

/** Celá část druhé odmocniny nezáporného celého čísla. */
export function isqrt(n: bigint): bigint {
  if (n < 0n) throw new ChybaP('Odmocnina ze záporného čísla neexistuje.');
  if (n < 2n) return n;
  let x = 1n << BigInt(Math.ceil(n.toString(2).length / 2) + 1);
  for (;;) {
    const y = (x + n / x) >> 1n;
    if (y >= x) break;
    x = y;
  }
  while (x * x > n) x--;
  while ((x + 1n) * (x + 1n) <= n) x++;
  return x;
}

/** Přesná druhá odmocnina racionálního čísla, nebo null (když není racionální). */
export function odmocninaR(S: R): R | null {
  if (S.c < 0n) return null;
  const c = isqrt(S.c);
  const j = isqrt(S.j);
  return c * c === S.c && j * j === S.j ? r(c, j) : null;
}

/**
 * √S zaokrouhlená na d desetinných míst (pětka nahoru): N = ⌊√S · 10^d + 1/2⌋ = ⌊(⌊√X⌋ + 1) / 2⌋,
 * kde X = 4 · S · 10^(2d). Platí ⌊√x⌋ = ⌊√⌊x⌋⌋, takže stačí celočíselná odmocnina.
 */
export function zaokrouhlenaOdmocnina(S: R, d: number): R {
  const X = (4n * S.c * P10(2 * d)) / S.j;
  return r((isqrt(X) + 1n) / 2n, P10(d));
}

const ctv = (x: R) => kratR(x, x);

/** Dlouhé řetězy rovností zalomí, aby se vešly na telefon (nerovnosti nechá být). */
const zalomKroky = (kroky: Krok[]): Krok[] => kroky.map((k) => (k.latex && !/[<>]|\\neq/.test(k.latex) ? { ...k, latex: zalom(k.latex, 16) } : k));

// ---------------------------------------------------------------------------
// Zápis

export interface ReseniP extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  /** přesná délka, když odmocnina vyjde racionální, jinak null */
  presne: R | null;
  /** výsledek, jak ho žák napíše: přesný, nebo zaokrouhlený */
  vysl: R;
  /** jednotka výsledku (id z jednotky.ts), nebo null */
  jednotka: string | null;
  /** obrácená věta: je trojúhelník pravoúhlý? */
  pravouhly?: boolean;
}

/** Délka v LaTeXu, případně s jednotkou: 6\ \text{cm}. */
const texL = (x: R, j: Jednotka | null) => (j ? `${texR(x)}\\ ${j.tex}` : texR(x));
/** Délka do věty a do obrázku: „6 cm“, „2,5 m“. */
export const textL = (x: R, j: Jednotka | null) => (j ? `${textR(x)} ${j.text}` : textR(x));
/** Druhá mocnina čísla v LaTeXu: 6^2, 5{,}2^2. */
const mocT = (x: R) => `${texR(x)}^2`;
/** Druhá mocnina písmene nebo výrazu: c^2, \left(\frac{z}{2}\right)^2. */
const mocP = (p: string) => (p.length === 1 ? `${p}^2` : `\\left(${p}\\right)^2`);
const RADY = ['na celé číslo', 'na desetiny', 'na setiny', 'na tisíciny'];
export const naRad = (d: number) => RADY[d] ?? `na ${d} desetinná místa`;

/** Názvy stran ve vzorci: přepona, hledaná nebo známá odvěsna. */
export interface Pismena {
  c: string;
  a: string;
  b: string;
}
const PISMENA: Pismena = { c: 'c', a: 'a', b: 'b' };

export interface VolbyP {
  jednotka?: Jednotka | null;
  /** na kolik desetinných míst zaokrouhlit, když odmocnina nevyjde přesně (výchozí 1) */
  zaokrouhlit?: number;
  pismena?: Partial<Pismena>;
  /** popis prvního kroku: co je v úloze přepona a co odvěsny */
  uvod?: string;
  /** kroky před Pythagorovou větou (např. polovina základny) */
  predtim?: Krok[];
}

/** Odmocnina z druhé mocniny hledané strany: přesně, nebo zaokrouhleně s kontrolou odhadem. */
function odmocniKroky(S: R, x: string, kroky: Krok[], d: number): { vysl: R; presne: R | null; rovno: string } {
  const ST = texR(S);
  const presne = odmocninaR(S);
  if (presne) {
    kroky.push({ popis: `Délka $${x}$ je druhá odmocnina z čísla ${$(ST)}:`, latex: `${x} = \\sqrt{${ST}} = ${texR(presne)}` });
    return { vysl: presne, presne, rovno: '=' };
  }
  const vysl = zaokrouhlenaOdmocnina(S, d);
  kroky.push({
    popis: `Délka $${x}$ je druhá odmocnina z čísla ${$(ST)}. Ta nevyjde přesně, proto ji spočítej na kalkulačce a zaokrouhli ${naRad(d)}:`,
    latex: `${x} = \\sqrt{${ST}} \\doteq ${texR(vysl)}`,
  });
  const n = isqrt(S.c / S.j);
  if (n >= 1n && n < 1000n) {
    const N = Number(n);
    kroky.push({
      popis: `Kontrola odhadem: ${$(`${N}^2 = ${texR(r(N * N))}`)} a ${$(`${N + 1}^2 = ${texR(r((N + 1) * (N + 1)))}`)}. Číslo ${$(ST)} leží mezi nimi, a proto $${x}$ leží mezi ${N} a ${N + 1}:`,
      latex: `${N}^2 < ${ST} < ${N + 1}^2`,
    });
  }
  return { vysl, presne: null, rovno: '\\doteq' };
}

/** Přepona z odvěsen a, b. */
export function preponaPostup(a: R, b: R, v: VolbyP = {}): ReseniP {
  if (a.c <= 0n || b.c <= 0n) throw new ChybaP('Délky stran musí být kladná čísla.');
  const j = v.jednotka ?? null;
  const P = { ...PISMENA, ...v.pismena };
  const d = v.zaokrouhlit ?? 1;
  const kroky: Krok[] = [...(v.predtim ?? [])];
  kroky.push({
    popis: v.uvod ?? `Přepona $${P.c}$ leží proti pravému úhlu, odvěsny $${P.a}$ a $${P.b}$ ho svírají. Podle Pythagorovy věty platí:`,
    latex: `${mocP(P.c)} = ${mocP(P.a)} + ${mocP(P.b)}`,
  });
  const S = plusR(ctv(a), ctv(b));
  kroky.push({
    popis: `Dosaď délky odvěsen ${$(`${P.a} = ${texL(a, j)}`)} a ${$(`${P.b} = ${texL(b, j)}`)} a umocni:`,
    latex: `${mocP(P.c)} = ${mocT(a)} + ${mocT(b)} = ${texR(ctv(a))} + ${texR(ctv(b))} = ${texR(S)}`,
  });
  const o = odmocniKroky(S, P.c, kroky, d);
  const delsi = porovnejR(a, b) >= 0 ? a : b;
  kroky.push({
    popis: 'Přepona je nejdelší strana pravoúhlého trojúhelníku. Výsledek je delší než obě odvěsny, to sedí:',
    latex: porovnejR(o.vysl, delsi) > 0 ? `${texR(o.vysl)} > ${texR(delsi)}` : `\\sqrt{${texR(S)}} > ${texR(delsi)}`,
  });
  return {
    kroky: zalomKroky(kroky),
    zadaniTex: `${P.a} = ${texL(a, j)},\\ ${P.b} = ${texL(b, j)}`,
    zaverTex: `${P.c} ${o.rovno} ${texL(o.vysl, j)}`,
    presne: o.presne,
    vysl: o.vysl,
    jednotka: j?.id ?? null,
  };
}

/** Odvěsna z přepony c a druhé odvěsny b. */
export function odvesnaPostup(c: R, b: R, v: VolbyP = {}): ReseniP {
  if (c.c <= 0n || b.c <= 0n) throw new ChybaP('Délky stran musí být kladná čísla.');
  if (porovnejR(c, b) <= 0) throw new ChybaP('Přepona je nejdelší strana pravoúhlého trojúhelníku. Musí být delší než odvěsna.');
  const j = v.jednotka ?? null;
  const P = { ...PISMENA, ...v.pismena };
  const d = v.zaokrouhlit ?? 1;
  const kroky: Krok[] = [...(v.predtim ?? [])];
  kroky.push({
    popis:
      v.uvod ??
      `Hledáš odvěsnu $${P.a}$. Podle Pythagorovy věty je ${$(`${mocP(P.c)} = ${mocP(P.a)} + ${mocP(P.b)}`)}. Druhou mocninu odvěsny dostaneš, když od druhé mocniny přepony odečteš druhou mocninu známé odvěsny:`,
    latex: `${mocP(P.a)} = ${mocP(P.c)} - ${mocP(P.b)}`,
  });
  const S = minusR(ctv(c), ctv(b));
  kroky.push({
    popis: `Dosaď ${$(`${P.c} = ${texL(c, j)}`)} a ${$(`${P.b.length === 1 ? P.b : P.b.replace(/\\[dt]?frac\{(.+?)\}\{(.+?)\}/, '$1 : $2')} = ${texL(b, j)}`)} a vypočítej:`,
    latex: `${mocP(P.a)} = ${mocT(c)} - ${mocT(b)} = ${texR(ctv(c))} - ${texR(ctv(b))} = ${texR(S)}`,
  });
  const o = odmocniKroky(S, P.a, kroky, d);
  kroky.push({ popis: 'Odvěsna musí být kratší než přepona. To sedí:', latex: porovnejR(o.vysl, c) < 0 ? `${texR(o.vysl)} < ${texR(c)}` : `\\sqrt{${texR(S)}} < ${texR(c)}` });
  return {
    kroky: zalomKroky(kroky),
    zadaniTex: `${P.c} = ${texL(c, j)},\\ ${P.b} = ${texL(b, j)}`,
    zaverTex: `${P.a} ${o.rovno} ${texL(o.vysl, j)}`,
    presne: o.presne,
    vysl: o.vysl,
    jednotka: j?.id ?? null,
  };
}

/** Obrácená věta: je trojúhelník se stranami x, y, z pravoúhlý? */
export function pravouhlyPostup(strany: [R, R, R], j: Jednotka | null = null, predtim: Krok[] = []): ReseniP {
  if (strany.some((s) => s.c <= 0n)) throw new ChybaP('Délky stran musí být kladná čísla.');
  const serazene = [...strany].sort((x, y) => porovnejR(x, y));
  const [a, b, c] = serazene;
  if (porovnejR(plusR(a, b), c) <= 0) {
    throw new ChybaP('Z takových délek trojúhelník nesestrojíš: součet dvou kratších stran musí být větší než nejdelší strana (trojúhelníková nerovnost).');
  }
  const kroky: Krok[] = [...predtim];
  const C2 = ctv(c);
  const S = plusR(ctv(a), ctv(b));
  kroky.push({
    popis: `Nejdelší strana je ${$(texL(c, j))}. Kdyby byl trojúhelník pravoúhlý, musela by to být přepona. Spočítej druhou mocninu nejdelší strany:`,
    latex: `${mocT(c)} = ${texR(C2)}`,
  });
  kroky.push({ popis: 'Spočítej součet druhých mocnin dvou kratších stran:', latex: `${mocT(a)} + ${mocT(b)} = ${texR(ctv(a))} + ${texR(ctv(b))} = ${texR(S)}` });
  const p = porovnejR(C2, S);
  if (p === 0) {
    kroky.push({
      popis: 'Obě čísla se rovnají. Podle obrácené Pythagorovy věty je trojúhelník pravoúhlý. Pravý úhel leží proti nejdelší straně.',
      latex: `${mocT(c)} = ${mocT(a)} + ${mocT(b)}`,
    });
  } else {
    kroky.push({
      popis: `Čísla se nerovnají, a proto trojúhelník pravoúhlý není. (Druhá mocnina nejdelší strany je ${p > 0 ? 'větší' : 'menší'}, úhel proti nejdelší straně je proto ${p > 0 ? 'tupý' : 'ostrý'}.)`,
      latex: `${mocT(c)} \\neq ${mocT(a)} + ${mocT(b)}`,
    });
  }
  return {
    kroky: zalomKroky(kroky),
    zadaniTex: strany.map((s) => texL(s, j)).join(',\\ '),
    zaverTex: p === 0 ? '\\text{Ano, je pravoúhlý.}' : '\\text{Ne, není pravoúhlý.}',
    presne: null,
    vysl: c,
    jednotka: j?.id ?? null,
    pravouhly: p === 0,
  };
}

/** Obsahy čtverců nad stranami: známé dva obsahy, třetí dopočítat (sa, sb nad odvěsnami, sc nad přeponou). */
export function ctvercePostup(z: { sa?: R; sb?: R; sc?: R }, j: Jednotka | null = null): ReseniP {
  const zname = [z.sa, z.sb, z.sc].filter((x) => x !== undefined).length;
  if (zname !== 2) throw new ChybaP('Zadej právě dva obsahy.');
  const kroky: Krok[] = [
    {
      popis: 'Podle Pythagorovy věty je obsah čtverce nad přeponou roven součtu obsahů čtverců nad oběma odvěsnami:',
      latex: 'S_c = S_a + S_b',
    },
  ];
  const t = (x: R) => (j ? `${texR(x)}\\ ${j.tex}` : texR(x));
  let vysl: R;
  let zaverTex: string;
  if (z.sc === undefined) {
    vysl = plusR(z.sa!, z.sb!);
    kroky.push({ popis: 'Sečti obsahy čtverců nad odvěsnami:', latex: `S_c = ${texR(z.sa!)} + ${texR(z.sb!)} = ${texR(vysl)}` });
    zaverTex = `S_c = ${t(vysl)}`;
  } else {
    const znamy = z.sa ?? z.sb!;
    const P = z.sa === undefined ? 'S_a' : 'S_b';
    const Q = z.sa === undefined ? 'S_b' : 'S_a';
    if (porovnejR(z.sc, znamy) <= 0) throw new ChybaP('Čtverec nad přeponou je největší. Jeho obsah musí být větší než obsah čtverce nad odvěsnou.');
    vysl = minusR(z.sc, znamy);
    kroky.push({ popis: `Obsah čtverce nad druhou odvěsnou dostaneš, když od obsahu čtverce nad přeponou odečteš obsah čtverce nad známou odvěsnou:`, latex: `${P} = S_c - ${Q} = ${texR(z.sc)} - ${texR(znamy)} = ${texR(vysl)}` });
    zaverTex = `${P} = ${t(vysl)}`;
  }
  return { kroky, zadaniTex: 'S_c = S_a + S_b', zaverTex, presne: vysl, vysl, jednotka: j?.id ?? null };
}

/** Úhlopříčka obrazovky v palcích ze šířky a výšky v centimetrech (1 palec = 2,54 cm). */
export function televizePostup(sirka: R, vyska: R): ReseniP {
  const zaklad = preponaPostup(sirka, vyska, {
    jednotka: jednotka('cm'),
    pismena: { c: 'u', a: 'a', b: 'b' },
    uvod: 'Úhlopříčka $u$ rozdělí obdélníkovou obrazovku na dva pravoúhlé trojúhelníky. Šířka $a$ a výška $b$ jsou odvěsny, úhlopříčka je přepona:',
  });
  const S = plusR(ctv(sirka), ctv(vyska));
  const palce = zaokrouhlenaOdmocnina(delR(S, ctv(r(254, 100))), 0);
  const kroky = zaklad.kroky.slice(0, -1);
  kroky.push({
    popis: 'Úhlopříčku převeď na palce: jeden palec je $2{,}54$ cm, proto dělíš číslem $2{,}54$. Aby se chyby ze zaokrouhlení nesčítaly, děl přesnou hodnotu a zaokrouhli až na konci, na celé palce:',
    latex: `\\sqrt{${texR(S)}} : 2{,}54 \\doteq ${texR(palce)}`,
  });
  return { ...zaklad, kroky, zaverTex: `u \\doteq ${texR(palce)}\\ \\text{in}`, presne: null, vysl: palce, jednotka: 'in' };
}

// ---------------------------------------------------------------------------
// Obrázek k zadání

export type ObrazekP =
  /** pravoúhlý trojúhelník: a vodorovná odvěsna, b svislá; popisky stran a, b, c */
  | { typ: 'trojuhelnik'; a: number; b: number; popisky: [string, string, string]; vrcholy?: boolean }
  /** obdélník a × b s úhlopříčkou; popisky šířky, výšky a úhlopříčky */
  | { typ: 'obdelnik'; a: number; b: number; popisky: [string, string, string] }
  /** rovnoramenný trojúhelník se základnou z a výškou v; popisky základny, ramene a výšky */
  | { typ: 'rovnoramenny'; z: number; v: number; popisky: [string, string, string] }
  /** úsečka ve čtvercové síti, dx čtverečků vodorovně a dy svisle */
  | { typ: 'mrizka'; dx: number; dy: number }
  /** čtverce nad stranami pravoúhlého trojúhelníku; popisky obsahů nad a, b, c */
  | { typ: 'ctverce'; a: number; b: number; popisky: [string, string, string] }
  /** trojúhelník se třemi stranami (obrácená věta); popisky stran */
  | { typ: 'strany'; s: [number, number, number]; popisky: [string, string, string] };

// ---------------------------------------------------------------------------
// Zadání pro texty a kalkulačku

export type ZadaniPy =
  /** přepona z odvěsen, např. {{ typ: 'prepona', a: '6', b: '8', jednotka: 'cm' }} */
  | { typ: 'prepona'; a: string; b: string; jednotka?: string; zaokrouhlit?: number }
  /** odvěsna z přepony c a odvěsny b */
  | { typ: 'odvesna'; c: string; b: string; jednotka?: string; zaokrouhlit?: number }
  /** je trojúhelník pravoúhlý? strany mohou mít každá svou jednotku: ['60 cm', '110 mm', '6,1 dm'] */
  | { typ: 'pravouhly'; strany: [string, string, string]; jednotka?: string }
  /** úhlopříčka obdélníku a × b, bez b čtverce */
  | { typ: 'uhlopricka'; a: string; b?: string; jednotka?: string; zaokrouhlit?: number }
  /** výška rovnoramenného trojúhelníku na základnu */
  | { typ: 'vyska'; zaklad: string; rameno: string; jednotka?: string; zaokrouhlit?: number }
  /** výška rovnostranného trojúhelníku */
  | { typ: 'vyskaRovnostranny'; a: string; jednotka?: string; zaokrouhlit?: number }
  /** délka úsečky ve čtvercové síti (čtvereček 1 cm) */
  | { typ: 'mrizka'; dx: number; dy: number; zaokrouhlit?: number }
  /** obsahy čtverců nad stranami: zadej dva */
  | { typ: 'ctverce'; sa?: string; sb?: string; sc?: string; jednotka?: string }
  /** úhlopříčka obrazovky v palcích ze šířky a výšky v cm */
  | { typ: 'televize'; sirka: string; vyska: string };

/** Kladné číslo ze zápisu; při chybě vysvětlení. */
export function cisloP(vstup: string): R {
  const x = prectiCislo(vstup);
  if (!x) throw new ChybaP(`Číslu „${vstup}“ nerozumím. Piš třeba 12 nebo 2,5.`);
  if (x.c <= 0n) throw new ChybaP('Délka musí být kladné číslo.');
  if (x.j > 10000n || x.c / x.j > 1000000n) throw new ChybaP('Zkus délku s nejvýš čtyřmi desetinnými místy a menší než milion.');
  return x;
}

const jednotkaP = (id?: string) => (id ? jednotka(id) : null);
const n = (x: R) => Number(x.c) / Number(x.j);
const pop = (x: R, j: Jednotka | null) => textL(x, j);

/** Strany v různých jednotkách převede na jednu (první uvedenou délkovou jednotku). */
function stranySJednotkami(s: [string, string, string], jid?: string): { strany: [R, R, R]; j: Jednotka | null; predtim: Krok[] } {
  const udaje = s.map((t) => prectiUdaj(t.trim()));
  if (udaje.every((u) => !u)) return { strany: s.map(cisloP) as [R, R, R], j: jednotkaP(jid), predtim: [] };
  if (udaje.some((u) => !u)) throw new ChybaP('Napiš jednotku u všech tří stran, nebo u žádné.');
  const uu = udaje as { x: R; j: Jednotka }[];
  if (uu.some((u) => u.j.druh !== 'delka')) throw new ChybaP('Strany trojúhelníku jsou délky: použij km, m, dm, cm nebo mm.');
  const cil = jid ? jednotka(jid) : uu[0].j;
  const predtim: Krok[] = [];
  const strany = uu.map((u) => {
    if (u.j.id === cil.id) return u.x;
    if (!schody(u.j, cil) && !schody(cil, u.j)) throw new ChybaP(`Jednotky ${u.j.text} a ${cil.text} neumím převést.`);
    const y = r(u.x.c * u.j.f.c * cil.f.j, u.x.j * u.j.f.j * cil.f.c);
    predtim.push({ popis: `Převeď ${$(texL(u.x, u.j))} na ${cil.text}:`, latex: `${texL(u.x, u.j)} = ${texL(y, cil)}` });
    return y;
  }) as [R, R, R];
  if (predtim.length) predtim.unshift({ popis: `Strany jsou v různých jednotkách. Než začneš počítat, převeď je na stejnou jednotku, třeba na ${cil.text}.` });
  return { strany, j: cil, predtim };
}

export function resPy(z: ZadaniPy): { r: ReseniP; titulek: string[]; obrazek: ObrazekP } {
  switch (z.typ) {
    case 'prepona': {
      const j = jednotkaP(z.jednotka);
      const a = cisloP(z.a);
      const b = cisloP(z.b);
      const res = preponaPostup(a, b, { jednotka: j, zaokrouhlit: z.zaokrouhlit });
      return { r: res, titulek: ['přepona, když ', res.zadaniTex], obrazek: { typ: 'trojuhelnik', a: n(a), b: n(b), popisky: [pop(a, j), pop(b, j), 'c = ?'] } };
    }
    case 'odvesna': {
      const j = jednotkaP(z.jednotka);
      const c = cisloP(z.c);
      const b = cisloP(z.b);
      const res = odvesnaPostup(c, b, { jednotka: j, zaokrouhlit: z.zaokrouhlit });
      const a = n(res.vysl);
      return { r: res, titulek: ['odvěsna, když ', res.zadaniTex], obrazek: { typ: 'trojuhelnik', a, b: n(b), popisky: ['a = ?', pop(b, j), pop(c, j)] } };
    }
    case 'pravouhly': {
      const { strany, j, predtim } = stranySJednotkami(z.strany, z.jednotka);
      const res = pravouhlyPostup(strany, j, predtim);
      return {
        r: res,
        titulek: ['je trojúhelník se stranami ', predtim.length ? z.strany.map((s) => s.trim().replace(/,/g, '{,}').replace(/ ([a-z]+)$/, '\\ \\text{$1}')).join(',\\ ') : res.zadaniTex, ' pravoúhlý?'],
        obrazek: { typ: 'strany', s: strany.map(n) as [number, number, number], popisky: z.strany.map((s, i) => (prectiUdaj(s) ? s : pop(strany[i], j))) as [string, string, string] },
      };
    }
    case 'uhlopricka': {
      const j = jednotkaP(z.jednotka);
      const a = cisloP(z.a);
      const b = z.b ? cisloP(z.b) : a;
      const ctverec = !z.b;
      const res = preponaPostup(a, b, {
        jednotka: j,
        zaokrouhlit: z.zaokrouhlit,
        pismena: { c: 'u', a: 'a', b: ctverec ? 'a' : 'b' },
        uvod: ctverec
          ? 'Úhlopříčka $u$ rozdělí čtverec na dva pravoúhlé trojúhelníky. Obě odvěsny jsou strany čtverce $a$, úhlopříčka je přepona:'
          : 'Úhlopříčka $u$ rozdělí obdélník na dva pravoúhlé trojúhelníky. Strany obdélníku $a$ a $b$ jsou odvěsny, úhlopříčka je přepona:',
      });
      if (ctverec) res.kroky[1].popis = `Dosaď ${$(`a = ${texL(a, j)}`)} a umocni:`;
      return {
        r: res,
        titulek: [ctverec ? 'úhlopříčka čtverce se stranou ' : 'úhlopříčka obdélníku ', ctverec ? texL(a, j) : `${texR(a)} \\times ${texL(b, j)}`],
        obrazek: { typ: 'obdelnik', a: n(a), b: n(b), popisky: [pop(a, j), pop(b, j), 'u = ?'] },
      };
    }
    case 'vyska':
    case 'vyskaRovnostranny': {
      const j = jednotkaP(z.jednotka);
      const rovnostranny = z.typ === 'vyskaRovnostranny';
      const zk = cisloP(rovnostranny ? z.a : z.zaklad);
      const ra = rovnostranny ? zk : cisloP(z.rameno);
      const pul = delR(zk, r(2));
      if (porovnejR(ra, pul) <= 0) throw new ChybaP('Rameno musí být delší než polovina základny, jinak trojúhelník nevznikne.');
      const P = rovnostranny ? { c: 'a', a: 'v', b: '\\frac{a}{2}' } : { c: 'r', a: 'v', b: '\\frac{z}{2}' };
      const res = odvesnaPostup(ra, pul, {
        jednotka: j,
        zaokrouhlit: z.zaokrouhlit,
        pismena: P,
        predtim: [
          {
            popis: rovnostranny
              ? 'Výška $v$ rozdělí rovnostranný trojúhelník na dva shodné pravoúhlé trojúhelníky. Přeponou je strana $a$, odvěsnami výška $v$ a polovina strany. Polovina strany:'
              : 'Výška $v$ na základnu rozdělí rovnoramenný trojúhelník na dva shodné pravoúhlé trojúhelníky. Přeponou je rameno $r$, odvěsnami výška $v$ a polovina základny $z$. Polovina základny:',
            latex: `${rovnostranny ? 'a' : 'z'} : 2 = ${texR(zk)} : 2 = ${texR(pul)}`,
          },
        ],
        uvod: `Podle Pythagorovy věty je ${$(`${mocP(P.c)} = v^2 + ${mocP(P.b)}`)}. Druhou mocninu výšky dostaneš odečtením:`,
      });
      return {
        r: res,
        titulek: rovnostranny ? ['výška rovnostranného trojúhelníku se stranou ', texL(zk, j)] : ['výška rovnoramenného trojúhelníku, když ', `z = ${texL(zk, j)},\\ r = ${texL(ra, j)}`],
        obrazek: { typ: 'rovnoramenny', z: n(zk), v: n(res.vysl), popisky: [pop(zk, j), pop(ra, j), 'v = ?'] },
      };
    }
    case 'mrizka': {
      if (!Number.isInteger(z.dx) || !Number.isInteger(z.dy) || z.dx < 1 || z.dy < 1 || z.dx > 20 || z.dy > 20) throw new ChybaP('Počet čtverečků musí být celé číslo od 1 do 20.');
      const j = jednotka('cm');
      const res = preponaPostup(r(z.dx), r(z.dy), {
        jednotka: j,
        zaokrouhlit: z.zaokrouhlit,
        uvod: `Úsečka je přepona pravoúhlého trojúhelníku, jehož odvěsny vedou po čarách sítě. Odpočítej čtverečky: vodorovná odvěsna má ${z.dx} ${z.dx === 1 ? 'čtvereček' : z.dx <= 4 ? 'čtverečky' : 'čtverečků'}, svislá ${z.dy}. Podle Pythagorovy věty:`,
      });
      return { r: res, titulek: ['délka úsečky ve čtvercové síti'], obrazek: { typ: 'mrizka', dx: z.dx, dy: z.dy } };
    }
    case 'ctverce': {
      const j = z.jednotka ? jednotka(z.jednotka) : null;
      const zz = { sa: z.sa ? cisloP(z.sa) : undefined, sb: z.sb ? cisloP(z.sb) : undefined, sc: z.sc ? cisloP(z.sc) : undefined };
      const res = ctvercePostup(zz, j);
      const sa = zz.sa ?? (zz.sb && zz.sc ? res.vysl : undefined)!;
      const sb = zz.sb ?? (zz.sa && zz.sc ? res.vysl : undefined)!;
      const p = (x: R | undefined, zn: boolean) => (zn && x ? textL(x, j) : '?');
      return {
        r: res,
        titulek: ['obsahy čtverců nad stranami'],
        obrazek: { typ: 'ctverce', a: Math.sqrt(n(sa)), b: Math.sqrt(n(sb)), popisky: [p(zz.sa, !!zz.sa), p(zz.sb, !!zz.sb), p(zz.sc, !!zz.sc)] },
      };
    }
    case 'televize': {
      const a = cisloP(z.sirka);
      const b = cisloP(z.vyska);
      const res = televizePostup(a, b);
      const j = jednotka('cm');
      return { r: res, titulek: ['úhlopříčka obrazovky v palcích'], obrazek: { typ: 'obdelnik', a: n(a), b: n(b), popisky: [pop(a, j), pop(b, j), 'u = ?'] } };
    }
  }
}
