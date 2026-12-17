// Obvody a obsahy rovinných útvarů (témata 2.18, 2.19 a 2.20): čtverec, obdélník, mnohoúhelník,
// útvary ve čtvercové síti (počítání čtverečků a půlek, doplnění na obdélník), trojúhelník,
// rovnoběžník, kosočtverec, lichoběžník, složené útvary (rozklad a doplnění) a výpočet neznámé
// strany nebo výšky z obsahu či obvodu. Všechno přesně (zlomky v BigInt), jednotky převádí.
//
// Pojmy, vzorce a postupy ověřeny z více zdrojů, které se shodují:
//   - materiál autora webu „Obsahy mnohoúhelníků“ (prezentace pro 7. ročník): obvod je délka
//     hranice, obsah velikost plochy uvnitř, měříme ho počtem jednotkových čtverečků; obdélníky
//     6 × 2 a 4 × 4 mají oba obvod 16 cm, ale obsah 12 cm² a 16 cm²; ve čtvercové síti „2 půlky =
//     1 celý čtvereček“, útvar lze doplnit na obdélník a přebývající část odečíst (8 · 2 = 16,
//     bez 8 půlek = 4 cm² zbude 12 cm²); S = a · b (řady × čtverečky v řadě), S = a · a = a²,
//     dvojnásobná strana čtverce = čtyřnásobný obsah; stůl 3 dm × 25 cm: nejdřív stejné jednotky,
//     30 · 25 = 750 cm² = 7,5 dm²; rovnoběžník: odstřihnout trojúhelník podél výšky a přesunout,
//     vznikne obdélník, S = a · va = b · vb, chyba „S = a · b“; trojúhelník: dva shodné
//     trojúhelníky (druhý otočený o 180°) tvoří rovnoběžník, S = c · vc : 2, stejná strana
//     a výška = stejný obsah, u tupoúhlého pata výšky mimo trojúhelník; kosočtverec S = a · va
//     i S = u1 · u2 : 2 (polovina obdélníku u1 × u2); lichoběžník: dva shodné lichoběžníky tvoří
//     rovnoběžník se stranou a + c, S = (a + c) · v : 2, střední příčka s = (a + c) : 2, S = s · v;
//     složený útvar rozkladem i doplněním (pětiúhelník 7 × 5 bez trojúhelníku 3 × 2: 21 + 8 + 3 =
//     35 − 3 = 32 cm²); pravidelný šestiúhelník 6 · (3 · 2,6 : 2) = 23,4 cm²; dlažba 2,4 × 1,8 m
//     dlaždicemi 30 cm: 48 dlaždic, 5 balení po 10; štít chaty 8 × 3 m + trojúhelník 8 m, výška
//     2,5 m, bez dvou oken 1,2 × 1 m: 31,6 m², dva nátěry, 7,9 l, 4 plechovky po 2,5 l; zahrada
//     lichoběžník 24 m, 16 m, výška 15 m: 300 m² = 3 a, 7,5 kg semene, 4 balení po 2 kg;
//   - J. Hromadová, Z. Halas, V. Moravcová, J. Robová: Variace na téma lichoběžník a jeho obsah
//     (Matematika – fyzika – informatika 26, 2017, s. 336–345): střecha tvaru lichoběžníku se
//     základnami 10 m a 4,8 m a výškou 4,5 m, rozklad na dva trojúhelníky 10 · 4,5 : 2 +
//     4,8 · 4,5 : 2 = 33,3 m², stejně rovnoběžník + trojúhelník i doplnění na obdélník 10 · 4,5 −
//     5,2 · 4,5 : 2; spotřeba 1/4 l na 1 m² → 8,325 l → 9 litrových balení po 63 Kč = 567 Kč;
//     S = (a · v + c · v) : 2 = (a + c) · v : 2; střední příčka (a + c) : 2, S = s · v; „Lichoběžník
//     je čtyřúhelník, který má jen jednu dvojici rovnoběžných protilehlých stran.“; výška je
//     vzdálenost přímek, na nichž leží základny; přesunutím trojúhelníku se rovnoběžník změní
//     na obdélník o stejném obsahu;
//   - Wikipedie (cs): Obsah (S, jednotky 1 ha = 10 000 m², 1 a = 100 m², 1 km² = 1 000 000 m²,
//     tabulka S = a², S = a · b, S = ½ · a · va, S = ½ (a + c) v), Obvod („součet délek všech jeho
//     stran“, o = 4a, o = 2(a + b)), Obdélník (O = 2(a + b), S = ab), Čtverec (O = 4a, S = a²),
//     Rovnoběžník (S = a · ha = b · hb, úhlopříčka ho dělí na dva shodné trojúhelníky),
//     Kosočtverec (S = u1 · u2 / 2 = a · v), Lichoběžník (základny, ramena, výška = vzdálenost
//     základen, střední příčka = průměr základen, S = (a + c) · v / 2), Trojúhelník (o = a + b + c,
//     „polovina součinu libovolné strany a k ní příslušné výšky“), Hektar (čtverec 100 m × 100 m,
//     hřiště 105 × 68 m asi dvě třetiny hektaru);
//   - RVP ZV 2025, MAT-MAT-002-ZV9-005: Na začátku „Určí obsah a obvod mřížového útvaru ve
//     čtvercové síti.“, Na cestě „Vypočítá obvod mnohoúhelníku.“, „Vypočítá obsah čtverce,
//     obdélníku a trojúhelníku.“, Splněno „Řeší úlohy … které zahrnují výpočet obsahu útvarů
//     složených z obdélníků a trojúhelníků.“;
//   - Pickova věta (Wikipedie en: Pick's theorem; Pokroky MFA 61, 2016): S = V + H/2 − 1 pro
//     mnohoúhelník s vrcholy v mřížových bodech, příklad V = 7, H = 8 → S = 10.
// Výsledky testy porovnávají s příklady ze zdrojů (obsahy.test.ts).

import type { Krok } from './zlomky.ts';
import { delR, kratR, minusR, plusR, porovnejR, prectiCislo, r, rozvoj, texR, textR, zalom, type R } from './mocniny-deseti.ts';
import { jednotka, prectiUdaj, zaokrouhli, type Druh, type Jednotka } from './jednotky.ts';
import { odmocninaR, zaokrouhlenaOdmocnina } from './pythagoras.ts';
import type { ReseniZobrazeni } from './priklad.ts';

export class ChybaO extends Error {}

const $ = (t: string) => `$${t}$`;
const DVA = r(2);

// ---------------------------------------------------------------------------
// Délky a jednotky

export interface Delka {
  x: R;
  j: Jednotka | null;
}

const DELKOVE = ['km', 'm', 'dm', 'cm', 'mm'];

/** Jednotka obsahu ke stejnojmenné jednotce délky: cm → cm². */
export function jObsahu(j: Jednotka): Jednotka {
  if (!DELKOVE.includes(j.id)) throw new ChybaO(`K jednotce ${j.text} neznám jednotku obsahu.`);
  return jednotka(`${j.id}2`);
}
/** Jednotka délky ke jednotce obsahu: cm² → cm (ar a hektar k metru). */
function jDelky(j: Jednotka): Jednotka {
  if (j.id === 'a' || j.id === 'ha') return jednotka('m');
  return jednotka(j.id.replace('2', ''));
}

/** Údaj v LaTeXu: 6\ \text{cm}. */
export const texL = (x: R, j: Jednotka | null) => (j ? `${texR(x)}\\ ${j.tex}` : texR(x));
/** Údaj do věty a do obrázku: „6 cm“. */
export const textL = (x: R, j: Jednotka | null) => (j ? `${textR(x)} ${j.text}` : textR(x));

/** Převod údaje x z jednotky z na jednotku na (stejného druhu). */
export const prevedR = (x: R, z: Jednotka, na: Jednotka) => r(x.c * z.f.c * na.f.j, x.j * z.f.j * na.f.c);

/** Délka (nebo obsah) ze zápisu: „12“, „2,5“, „3 dm“; číslo bez jednotky dostane jednotku jid. */
export function prectiDelku(vstup: string, jid?: string, druh: Druh = 'delka'): Delka {
  const s = vstup.trim();
  if (!s) throw new ChybaO('Vyplň všechny údaje.');
  const x = prectiCislo(s);
  let d: Delka;
  if (x) {
    let j = jid ? jednotka(jid) : null;
    if (j && druh === 'obsah' && j.druh === 'delka') j = jObsahu(j);
    d = { x, j };
  } else {
    const u = prectiUdaj(s);
    if (!u) throw new ChybaO(`Údaji „${s}“ nerozumím. Piš třeba 12, 2,5 nebo 3 dm.`);
    if (u.j.anglicka) throw new ChybaO('Použij metrické jednotky: mm, cm, dm, m, km.');
    if (u.j.druh !== druh) throw new ChybaO(druh === 'delka' ? `Tady patří délka (mm, cm, dm, m, km), ne ${u.j.text}.` : `Tady patří obsah (mm², cm², dm², m², a, ha, km²), ne ${u.j.text}.`);
    d = { x: u.x, j: u.j };
  }
  if (d.x.c <= 0n) throw new ChybaO('Délky i obsahy musí být kladná čísla.');
  if (d.x.j > 10000n || d.x.c / d.x.j > 10000000n) throw new ChybaO('Zkus čísla s nejvýš čtyřmi desetinnými místy a menší než deset milionů.');
  return d;
}

/** Délky převede na stejnou (nejmenší použitou) jednotku; kroky převodu, když jsou potřeba. */
export function sjednot(delky: Delka[]): { x: R[]; j: Jednotka | null; kroky: Krok[] } {
  const s = delky.filter((d) => d.j);
  if (!s.length) return { x: delky.map((d) => d.x), j: null, kroky: [] };
  if (s.length !== delky.length) throw new ChybaO('Napiš jednotku u všech délek, nebo u žádné.');
  const cil = s.reduce((m, d) => (porovnejR(d.j!.f, m.f) < 0 ? d.j! : m), s[0].j!);
  const prevody: string[] = [];
  const x = delky.map((d) => {
    if (d.j!.id === cil.id) return d.x;
    const y = prevedR(d.x, d.j!, cil);
    const t = `${texL(d.x, d.j)} = ${texL(y, cil)}`;
    if (!prevody.includes(t)) prevody.push(t);
    return y;
  });
  const kroky: Krok[] = prevody.length
    ? [{ popis: `Délky jsou v různých jednotkách. Než začneš počítat, převeď je na stejnou jednotku, třeba na ${cil.text}:`, latex: prevody.join(' \\qquad ') }]
    : [];
  return { x, j: cil, kroky };
}

/** Obsah převede na jednotku obsahu odpovídající délkové jednotce j. */
function obsahNa(S: Delka, j: Jednotka | null, kroky: Krok[]): R {
  if (!S.j || !j) {
    if (S.j || j) throw new ChybaO('Napiš jednotku u obsahu i u délky, nebo u žádné.');
    return S.x;
  }
  const cil = jObsahu(j);
  if (S.j.id === cil.id) return S.x;
  const y = prevedR(S.x, S.j, cil);
  kroky.push({ popis: `Obsah převeď na ${cil.text}, aby se jednotky hodily k délce v ${j.text}:`, latex: `${texL(S.x, S.j)} = ${texL(y, cil)}` });
  return y;
}

// ---------------------------------------------------------------------------
// Řešení

export interface ReseniO extends ReseniZobrazeni {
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
const hezke = (x: R) => {
  const v = rozvoj(x);
  return !!v && v.des.length <= 3;
};

/** Konec výpočtu: „= 12“, nebo „= \frac{20}{3} \doteq 6{,}67“, když nevyjde hezky. */
function konec(x: R): { tex: string; vysl: R; priblizne: boolean } {
  if (hezke(x)) return { tex: `= ${texR(x)}`, vysl: x, priblizne: false };
  const z = zaokrouhli(x, 2);
  return { tex: `\\doteq ${texR(z)}`, vysl: z, priblizne: true };
}

/** Dlouhé řetězy rovností zalomí, aby se vešly na telefon. */
const zalomKroky = (kroky: Krok[]): Krok[] => kroky.map((k) => (k.latex && !k.latex.includes('\\qquad') ? { ...k, latex: zalom(k.latex, 18) } : k));

/** Hotové řešení: případný převod výsledku na jinou jednotku a závěr. */
function hotovo(kroky: Krok[], vel: string, x: R, j: Jednotka | null, zadaniTex: string, priblizne: boolean, na?: string): ReseniO {
  let vysl = x;
  let jj = j;
  if (na && j && na !== j.id) {
    const cil = jednotka(na);
    if (cil.druh !== j.druh) throw new ChybaO(`Výsledek je ${j.druh === 'obsah' ? 'obsah' : 'délka'}, na ${cil.text} ho převést nejde.`);
    vysl = prevedR(x, j, cil);
    kroky.push({ popis: `Výsledek převeď na ${cil.id === 'a' ? 'ary' : cil.id === 'ha' ? 'hektary' : cil.text}:`, latex: `${texL(x, j)} ${priblizne ? '\\doteq' : '='} ${texL(vysl, cil)}` });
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

const dosad = (pary: [string, R, Jednotka | null][]) => {
  const t = pary.map(([p, x, j]) => $(`${p} = ${texL(x, j)}`));
  return t.length === 1 ? t[0] : `${t.slice(0, -1).join(', ')} a ${t[t.length - 1]}`;
};

export interface VolbyO {
  /** převést výsledek na tuto jednotku (id) */
  na?: string;
  /** jiný úvodní popis vzorce */
  uvod?: string;
  /** kroky před výpočtem (např. odečtení délek ze sítě) */
  predtim?: Krok[];
  /** písmeno strany (trojúhelník: a, b, c; rovnoběžník: a, b) */
  pismeno?: string;
}

// ---------------------------------------------------------------------------
// Čtverec a obdélník

export function obsahObdelnikuPostup(a: Delka, b: Delka, v: VolbyO = {}): ReseniO {
  const s = sjednot([a, b]);
  const [A, B] = s.x;
  const S = kratR(A, B);
  const kroky: Krok[] = [...(v.predtim ?? []), ...s.kroky];
  kroky.push({ popis: v.uvod ?? 'Obsah obdélníku je součin délek dvou sousedních stran. Do jedné řady se vejde $a$ čtverečků a řad je $b$:', latex: 'S = a \\cdot b' });
  kroky.push({ popis: `Dosaď ${dosad([['a', A, s.j], ['b', B, s.j]])} a vynásob:`, latex: `S = ${texR(A)} \\cdot ${texR(B)} = ${texR(S)}` });
  return hotovo(kroky, 'S', S, s.j && jObsahu(s.j), `a = ${texL(a.x, a.j)},\\ b = ${texL(b.x, b.j)}`, false, v.na);
}

export function obsahCtvercePostup(a: Delka, v: VolbyO = {}): ReseniO {
  const s = sjednot([a]);
  const [A] = s.x;
  const S = kratR(A, A);
  const kroky: Krok[] = [...(v.predtim ?? [])];
  kroky.push({ popis: v.uvod ?? 'Čtverec je obdélník, který má obě sousední strany stejně dlouhé. Proto:', latex: 'S = a \\cdot a = a^2' });
  kroky.push({ popis: `Dosaď ${dosad([['a', A, s.j]])}:`, latex: `S = ${texR(A)} \\cdot ${texR(A)} = ${texR(S)}` });
  return hotovo(kroky, 'S', S, s.j && jObsahu(s.j), `a = ${texL(a.x, a.j)}`, false, v.na);
}

export function obvodObdelnikuPostup(a: Delka, b: Delka, v: VolbyO = {}): ReseniO {
  const s = sjednot([a, b]);
  const [A, B] = s.x;
  const sum = plusR(A, B);
  const o = kratR(DVA, sum);
  const kroky: Krok[] = [...(v.predtim ?? []), ...s.kroky];
  kroky.push({ popis: v.uvod ?? 'Obvod je délka hranice útvaru, tedy součet délek všech stran. Obdélník má dvě strany délky $a$ a dvě délky $b$:', latex: 'o = 2 \\cdot (a + b)' });
  kroky.push({ popis: `Dosaď ${dosad([['a', A, s.j], ['b', B, s.j]])}. Nejdřív sečti, co je v závorce:`, latex: `o = 2 \\cdot (${texR(A)} + ${texR(B)}) = 2 \\cdot ${texR(sum)} = ${texR(o)}` });
  return hotovo(kroky, 'o', o, s.j, `a = ${texL(a.x, a.j)},\\ b = ${texL(b.x, b.j)}`, false, v.na);
}

export function obvodCtvercePostup(a: Delka, v: VolbyO = {}): ReseniO {
  const s = sjednot([a]);
  const [A] = s.x;
  const o = kratR(r(4), A);
  const kroky: Krok[] = [...(v.predtim ?? [])];
  kroky.push({ popis: v.uvod ?? 'Čtverec má čtyři stejně dlouhé strany, obvod je proto čtyřnásobek strany:', latex: 'o = 4 \\cdot a' });
  kroky.push({ popis: `Dosaď ${dosad([['a', A, s.j]])}:`, latex: `o = 4 \\cdot ${texR(A)} = ${texR(o)}` });
  return hotovo(kroky, 'o', o, s.j, `a = ${texL(a.x, a.j)}`, false, v.na);
}

/** Obvod mnohoúhelníku (i trojúhelníku): součet délek všech stran. */
export function obvodMnohouhelnikuPostup(strany: Delka[], v: VolbyO = {}): ReseniO {
  if (strany.length < 3) throw new ChybaO('Mnohoúhelník má aspoň tři strany.');
  if (strany.length > 12) throw new ChybaO('Zadej nejvýš 12 stran.');
  const s = sjednot(strany);
  const o = s.x.reduce(plusR, r(0));
  const kroky: Krok[] = [...(v.predtim ?? []), ...s.kroky];
  kroky.push({ popis: v.uvod ?? `Obvod mnohoúhelníku je součet délek všech jeho stran. ${strany.length === 3 ? 'Trojúhelník má tři strany' : `Tenhle má ${strany.length} stran`}, sečti je:`, latex: `o = ${s.x.map(texR).join(' + ')} = ${texR(o)}` });
  return hotovo(kroky, 'o', o, s.j, strany.map((d) => texL(d.x, d.j)).join(',\\ '), false, v.na);
}

// ---------------------------------------------------------------------------
// Trojúhelník, rovnoběžník, kosočtverec, lichoběžník

/** Obsah trojúhelníku ze strany a výšky k ní: S = s · vₛ : 2. */
export function obsahTrojuhelnikuPostup(strana: Delka, vyska: Delka, v: VolbyO = {}): ReseniO {
  const p = v.pismeno ?? 'c';
  const s = sjednot([strana, vyska]);
  const [A, V] = s.x;
  const soucin = kratR(A, V);
  const S = delR(soucin, DVA);
  const kroky: Krok[] = [...(v.predtim ?? []), ...s.kroky];
  kroky.push({
    popis: v.uvod ?? `Trojúhelník má poloviční obsah než obdélník (rovnoběžník) se stejnou stranou a stejnou výškou. Obsah je proto polovina součinu strany $${p}$ a výšky $v_${p}$, která k ní patří:`,
    latex: `S = \\frac{${p} \\cdot v_${p}}{2}`,
  });
  kroky.push({ popis: `Dosaď ${dosad([[p, A, s.j], [`v_${p}`, V, s.j]])}. Nejdřív vynásob, pak vyděl dvěma:`, latex: `S = \\frac{${texR(A)} \\cdot ${texR(V)}}{2} = \\frac{${texR(soucin)}}{2} = ${texR(S)}` });
  return hotovo(kroky, 'S', S, s.j && jObsahu(s.j), `${p} = ${texL(strana.x, strana.j)},\\ v_${p} = ${texL(vyska.x, vyska.j)}`, false, v.na);
}

/** Obsah pravoúhlého trojúhelníku z odvěsen: polovina obdélníku a × b. */
export function obsahPravouhlehoPostup(a: Delka, b: Delka, v: VolbyO = {}): ReseniO {
  const s = sjednot([a, b]);
  const [A, B] = s.x;
  const soucin = kratR(A, B);
  const S = delR(soucin, DVA);
  const kroky: Krok[] = [...(v.predtim ?? []), ...s.kroky];
  kroky.push({
    popis: v.uvod ?? 'Pravoúhlý trojúhelník je polovina obdélníku, jehož strany jsou odvěsny $a$ a $b$ (obdélník rozdělí úhlopříčka). Výškou k jedné odvěsně je druhá odvěsna:',
    latex: 'S = \\frac{a \\cdot b}{2}',
  });
  kroky.push({ popis: `Dosaď odvěsny ${dosad([['a', A, s.j], ['b', B, s.j]])}:`, latex: `S = \\frac{${texR(A)} \\cdot ${texR(B)}}{2} = \\frac{${texR(soucin)}}{2} = ${texR(S)}` });
  return hotovo(kroky, 'S', S, s.j && jObsahu(s.j), `a = ${texL(a.x, a.j)},\\ b = ${texL(b.x, b.j)}`, false, v.na);
}

/** Obsah rovnoběžníku: strana krát výška k ní. */
export function obsahRovnobeznikuPostup(a: Delka, va: Delka, v: VolbyO = {}): ReseniO {
  const p = v.pismeno ?? 'a';
  const s = sjednot([a, va]);
  const [A, V] = s.x;
  const S = kratR(A, V);
  const kroky: Krok[] = [...(v.predtim ?? []), ...s.kroky];
  kroky.push({
    popis:
      v.uvod ??
      `Rovnoběžník přestřihni podél výšky a odstřižený trojúhelník přesuň na druhou stranu. Vznikne obdélník se stranami $${p}$ a $v_${p}$ a obsah se nezmění. Obsah je proto součin strany a výšky, která k ní patří:`,
    latex: `S = ${p} \\cdot v_${p}`,
  });
  kroky.push({ popis: `Dosaď ${dosad([[p, A, s.j], [`v_${p}`, V, s.j]])}:`, latex: `S = ${texR(A)} \\cdot ${texR(V)} = ${texR(S)}` });
  return hotovo(kroky, 'S', S, s.j && jObsahu(s.j), `${p} = ${texL(a.x, a.j)},\\ v_${p} = ${texL(va.x, va.j)}`, false, v.na);
}

/** Obsah kosočtverce z úhlopříček: polovina obdélníku u₁ × u₂. */
export function obsahKosoctvercePostup(u1: Delka, u2: Delka, v: VolbyO = {}): ReseniO {
  const s = sjednot([u1, u2]);
  const [A, B] = s.x;
  const soucin = kratR(A, B);
  const S = delR(soucin, DVA);
  const kroky: Krok[] = [...(v.predtim ?? []), ...s.kroky];
  kroky.push({
    popis:
      v.uvod ??
      'Úhlopříčky kosočtverce jsou na sebe kolmé a navzájem se půlí. Když kosočtverec doplníš na obdélník se stranami $u_1$ a $u_2$, vidíš čtyři trojúhelníky uvnitř a čtyři stejné venku. Kosočtverec je tedy polovina obdélníku:',
    latex: 'S = \\frac{u_1 \\cdot u_2}{2}',
  });
  kroky.push({ popis: `Dosaď ${dosad([['u_1', A, s.j], ['u_2', B, s.j]])}:`, latex: `S = \\frac{${texR(A)} \\cdot ${texR(B)}}{2} = \\frac{${texR(soucin)}}{2} = ${texR(S)}` });
  return hotovo(kroky, 'S', S, s.j && jObsahu(s.j), `u_1 = ${texL(u1.x, u1.j)},\\ u_2 = ${texL(u2.x, u2.j)}`, false, v.na);
}

/** Obsah lichoběžníku: S = (a + c) · v : 2. */
export function obsahLichobeznikuPostup(a: Delka, c: Delka, vv: Delka, v: VolbyO = {}): ReseniO {
  const s = sjednot([a, c, vv]);
  const [A, C, V] = s.x;
  const sum = plusR(A, C);
  const soucin = kratR(sum, V);
  const S = delR(soucin, DVA);
  const kroky: Krok[] = [...(v.predtim ?? []), ...s.kroky];
  kroky.push({
    popis:
      v.uvod ??
      'Dva shodné lichoběžníky (druhý otočený o $180^\\circ$) složí rovnoběžník se stranou $a + c$ a výškou $v$. Lichoběžník je jeho polovina:',
    latex: 'S = \\frac{(a + c) \\cdot v}{2}',
  });
  kroky.push({
    popis: `Dosaď základny ${dosad([['a', A, s.j], ['c', C, s.j]])} a výšku ${$(`v = ${texL(V, s.j)}`)}. Nejdřív sečti základny, pak násob výškou a nakonec vyděl dvěma:`,
    latex: `S = \\frac{(${texR(A)} + ${texR(C)}) \\cdot ${texR(V)}}{2} = \\frac{${texR(sum)} \\cdot ${texR(V)}}{2} = \\frac{${texR(soucin)}}{2} = ${texR(S)}`,
  });
  return hotovo(kroky, 'S', S, s.j && jObsahu(s.j), `a = ${texL(a.x, a.j)},\\ c = ${texL(c.x, c.j)},\\ v = ${texL(vv.x, vv.j)}`, false, v.na);
}

// ---------------------------------------------------------------------------
// Neznámá strana nebo výška

export type Hledana =
  /** druhá strana obdélníku z obsahu a jedné strany */
  | 'stranaObdelniku'
  /** strana čtverce z obsahu */
  | 'stranaCtverce'
  /** strana čtverce z obvodu */
  | 'stranaCtverceObvod'
  /** druhá strana obdélníku z obvodu a jedné strany */
  | 'stranaObdelnikuObvod'
  /** výška trojúhelníku z obsahu a strany */
  | 'vyskaTrojuhelniku'
  /** strana trojúhelníku z obsahu a výšky k ní */
  | 'stranaTrojuhelniku'
  /** výška rovnoběžníku z obsahu a strany */
  | 'vyskaRovnobezniku'
  /** výška lichoběžníku z obsahu a základen */
  | 'vyskaLichobezniku'
  /** druhá základna lichoběžníku z obsahu, základny a výšky */
  | 'zakladnaLichobezniku';

/** Neznámá délka: hodnota je kladné číslo? */
function kladna(x: R, co: string) {
  if (x.c <= 0n) throw new ChybaO(`${co} by vyšla ${x.c === 0n ? 'nulová' : 'záporná'}. Takový útvar neexistuje, zkontroluj zadání.`);
}

/** b = S : a (obdélník), v_a = S : a (rovnoběžník). */
export function delenimPostup(S: Delka, a: Delka, druh: 'obdelnik' | 'rovnobeznik', v: VolbyO = {}): ReseniO {
  const kroky: Krok[] = [...(v.predtim ?? [])];
  const A = a.x;
  const SS = obsahNa(S, a.j, kroky);
  const k = konec(delR(SS, A));
  const obd = druh === 'obdelnik';
  const p = v.pismeno ?? 'a';
  const [hl, zn] = obd ? ['b', 'a'] : [`v_${p}`, p];
  kroky.push({
    popis: obd
      ? 'Obsah obdélníku je $S = a \\cdot b$. Neznámou stranu dostaneš, když obsah vydělíš známou stranou:'
      : `Obsah rovnoběžníku je $S = ${p} \\cdot v_${p}$. Výšku dostaneš, když obsah vydělíš stranou:`,
    latex: `${hl} = S : ${zn}`,
  });
  kroky.push({ popis: `Dosaď ${dosad([['S', SS, a.j && jObsahu(a.j)], [zn, A, a.j]])}:`, latex: `${hl} = ${texR(SS)} : ${texR(A)} ${k.tex}` });
  kroky.push({
    popis: `Zkouška: ${obd ? 'strana krát strana' : 'strana krát výška'} musí dát obsah${k.priblizne ? ' (přibližně)' : ''}:`,
    latex: `${texR(A)} \\cdot ${texR(k.vysl)} ${k.priblizne ? '\\doteq' : '='} ${texR(kratR(A, k.vysl))}`,
  });
  return hotovo(kroky, hl, k.vysl, a.j, `S = ${texL(S.x, S.j)},\\ ${zn} = ${texL(a.x, a.j)}`, k.priblizne, v.na);
}

/** Strana čtverce z obsahu: číslo, které vynásobené samo sebou dá obsah. */
export function stranaCtvercePostup(S: Delka, v: VolbyO = {}): ReseniO {
  const kroky: Krok[] = [...(v.predtim ?? [])];
  const j = S.j ? jDelky(S.j) : null;
  const SS = j ? obsahNa(S, j, kroky) : S.x;
  const a = odmocninaR(SS);
  if (a) {
    kroky.push({ popis: 'Obsah čtverce je $S = a \\cdot a$. Hledáš tedy číslo, které vynásobené samo sebou dá obsah:', latex: `a \\cdot a = ${texR(SS)}` });
    kroky.push({ popis: 'Zkoušej, nebo použij druhou odmocninu. Vyjde:', latex: `${texR(a)} \\cdot ${texR(a)} = ${texR(SS)}` });
    return hotovo(kroky, 'a', a, j, `S = ${texL(S.x, S.j)}`, false, v.na);
  }
  const z = zaokrouhlenaOdmocnina(SS, 2);
  kroky.push({ popis: 'Obsah čtverce je $S = a \\cdot a = a^2$. Strana je druhá odmocnina z obsahu. Ta nevyjde přesně, spočítej ji na kalkulačce a zaokrouhli na setiny:', latex: `a = \\sqrt{${texR(SS)}} \\doteq ${texR(z)}` });
  return hotovo(kroky, 'a', z, j, `S = ${texL(S.x, S.j)}`, true, v.na);
}

/** Strana čtverce z obvodu. */
export function stranaCtverceObvodPostup(o: Delka, v: VolbyO = {}): ReseniO {
  const k = konec(delR(o.x, r(4)));
  const kroky: Krok[] = [...(v.predtim ?? [])];
  kroky.push({ popis: 'Obvod čtverce je $o = 4 \\cdot a$. Stranu dostaneš, když obvod vydělíš čtyřmi:', latex: 'a = o : 4' });
  kroky.push({ popis: `Dosaď ${dosad([['o', o.x, o.j]])}:`, latex: `a = ${texR(o.x)} : 4 ${k.tex}` });
  return hotovo(kroky, 'a', k.vysl, o.j, `o = ${texL(o.x, o.j)}`, k.priblizne, v.na);
}

/** Druhá strana obdélníku z obvodu a jedné strany. */
export function stranaObdelnikuObvodPostup(o: Delka, a: Delka, v: VolbyO = {}): ReseniO {
  const s = sjednot([o, a]);
  const [O, A] = s.x;
  const pul = delR(O, DVA);
  const b = minusR(pul, A);
  kladna(b, 'Druhá strana');
  const kroky: Krok[] = [...(v.predtim ?? []), ...s.kroky];
  kroky.push({ popis: 'Obvod obdélníku je $o = 2 \\cdot (a + b)$. Polovina obvodu je proto součet dvou sousedních stran:', latex: `a + b = o : 2 = ${texR(O)} : 2 = ${texR(pul)}` });
  kroky.push({ popis: `Od poloviny obvodu odečti známou stranu ${$(`a = ${texL(A, s.j)}`)}:`, latex: `b = ${texR(pul)} - ${texR(A)} = ${texR(b)}` });
  kroky.push({ popis: 'Zkouška:', latex: `2 \\cdot (${texR(A)} + ${texR(b)}) = ${texR(O)}` });
  return hotovo(kroky, 'b', b, s.j, `o = ${texL(o.x, o.j)},\\ a = ${texL(a.x, a.j)}`, false, v.na);
}

/** Výška trojúhelníku z obsahu a strany, nebo strana z obsahu a výšky: dvojnásobek obsahu děleno. */
export function trojuhelnikZObsahuPostup(S: Delka, zname: Delka, hledam: 'vyska' | 'strana', v: VolbyO = {}): ReseniO {
  const p = v.pismeno ?? 'c';
  const kroky: Krok[] = [...(v.predtim ?? [])];
  const SS = obsahNa(S, zname.j, kroky);
  const dvoj = kratR(DVA, SS);
  const k = konec(delR(dvoj, zname.x));
  const [hl, zn] = hledam === 'vyska' ? [`v_${p}`, p] : [p, `v_${p}`];
  kroky.push({
    popis: `Obsah trojúhelníku je $S = \\frac{${p} \\cdot v_${p}}{2}$. Součin strany a výšky je tedy dvojnásobek obsahu. ${hledam === 'vyska' ? 'Výšku' : 'Stranu'} dostaneš, když dvojnásobek obsahu vydělíš ${hledam === 'vyska' ? 'stranou' : 'výškou'}:`,
    latex: `${hl} = \\frac{2 \\cdot S}{${zn}}`,
  });
  kroky.push({ popis: `Dosaď ${dosad([['S', SS, zname.j && jObsahu(zname.j)], [zn, zname.x, zname.j]])}:`, latex: `${hl} = \\frac{2 \\cdot ${texR(SS)}}{${texR(zname.x)}} = \\frac{${texR(dvoj)}}{${texR(zname.x)}} ${k.tex}` });
  if (!k.priblizne) kroky.push({ popis: 'Zkouška:', latex: `\\frac{${texR(zname.x)} \\cdot ${texR(k.vysl)}}{2} = ${texR(SS)}` });
  return hotovo(kroky, hl, k.vysl, zname.j, `S = ${texL(S.x, S.j)},\\ ${zn} = ${texL(zname.x, zname.j)}`, k.priblizne, v.na);
}

/** Výška lichoběžníku z obsahu a základen. */
export function vyskaLichobeznikuPostup(S: Delka, a: Delka, c: Delka, v: VolbyO = {}): ReseniO {
  const s = sjednot([a, c]);
  const [A, C] = s.x;
  const kroky: Krok[] = [...(v.predtim ?? []), ...s.kroky];
  const SS = obsahNa(S, s.j, kroky);
  const dvoj = kratR(DVA, SS);
  const sum = plusR(A, C);
  const k = konec(delR(dvoj, sum));
  kroky.push({
    popis: 'Obsah lichoběžníku je $S = \\frac{(a + c) \\cdot v}{2}$. Dvojnásobek obsahu je tedy součin součtu základen a výšky. Výšku dostaneš, když dvojnásobek obsahu vydělíš součtem základen:',
    latex: 'v = \\frac{2 \\cdot S}{a + c}',
  });
  kroky.push({ popis: `Dosaď ${dosad([['S', SS, s.j && jObsahu(s.j)], ['a', A, s.j], ['c', C, s.j]])}:`, latex: `v = \\frac{2 \\cdot ${texR(SS)}}{${texR(A)} + ${texR(C)}} = \\frac{${texR(dvoj)}}{${texR(sum)}} ${k.tex}` });
  return hotovo(kroky, 'v', k.vysl, s.j, `S = ${texL(S.x, S.j)},\\ a = ${texL(a.x, a.j)},\\ c = ${texL(c.x, c.j)}`, k.priblizne, v.na);
}

/** Druhá základna lichoběžníku z obsahu, jedné základny a výšky. */
export function zakladnaLichobeznikuPostup(S: Delka, a: Delka, vv: Delka, v: VolbyO = {}): ReseniO {
  const s = sjednot([a, vv]);
  const [A, V] = s.x;
  const kroky: Krok[] = [...(v.predtim ?? []), ...s.kroky];
  const SS = obsahNa(S, s.j, kroky);
  const dvoj = kratR(DVA, SS);
  const sum = delR(dvoj, V);
  const c = minusR(sum, A);
  kladna(c, 'Druhá základna');
  if (!hezke(c)) throw new ChybaO('Druhá základna nevyjde jako desetinné číslo. Zkontroluj zadání.');
  kroky.push({
    popis: 'Z obsahu $S = \\frac{(a + c) \\cdot v}{2}$ nejdřív zjisti součet základen: dvojnásobek obsahu vyděl výškou.',
    latex: `a + c = \\frac{2 \\cdot S}{v} = \\frac{2 \\cdot ${texR(SS)}}{${texR(V)}} = \\frac{${texR(dvoj)}}{${texR(V)}} = ${texR(sum)}`,
  });
  kroky.push({ popis: `Od součtu základen odečti známou základnu ${$(`a = ${texL(A, s.j)}`)}:`, latex: `c = ${texR(sum)} - ${texR(A)} = ${texR(c)}` });
  return hotovo(kroky, 'c', c, s.j, `S = ${texL(S.x, S.j)},\\ a = ${texL(a.x, a.j)},\\ v = ${texL(vv.x, vv.j)}`, false, v.na);
}

// ---------------------------------------------------------------------------
// Čtvercová síť

export type Bod = [number, number];

/** Obsah mnohoúhelníku s vrcholy body (vzorec pro souřadnice, „tkaničkový“). */
export function obsahBodu(body: Bod[]): number {
  let s = 0;
  for (let i = 0; i < body.length; i++) {
    const [x1, y1] = body[i];
    const [x2, y2] = body[(i + 1) % body.length];
    s += x1 * y2 - x2 * y1;
  }
  return Math.abs(s) / 2;
}

/** Část mnohoúhelníku uvnitř čtverečku [x, x+1] × [y, y+1] (ořezání po stranách čtverečku). */
function vCtverecku(P: Bod[], x0: number, y0: number): Bod[] {
  const hrany: [(p: Bod) => number, number][] = [
    [(p) => p[0] - x0, 0],
    [(p) => x0 + 1 - p[0], 0],
    [(p) => p[1] - y0, 0],
    [(p) => y0 + 1 - p[1], 0],
  ];
  let out = P;
  for (const [f] of hrany) {
    const vstup = out;
    out = [];
    for (let i = 0; i < vstup.length; i++) {
      const a = vstup[i];
      const b = vstup[(i + 1) % vstup.length];
      const fa = f(a);
      const fb = f(b);
      if (fa >= 0) out.push(a);
      if ((fa >= 0) !== (fb >= 0)) {
        const t = fa / (fa - fb);
        out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
      }
    }
    if (!out.length) break;
  }
  return out;
}

export interface Bunky {
  /** levé dolní rohy celých čtverečků */
  cele: Bod[];
  /** půlky: levý dolní roh čtverečku a těžiště půlky (pro popisek) */
  pulky: { b: Bod; t: Bod }[];
  /** čtverečky pokryté jinak než celé nebo napůl */
  jine: Bod[];
}

/** Které čtverečky sítě útvar pokrývá celé a které napůl. */
export function bunky(body: Bod[]): Bunky {
  const xs = body.map((b) => b[0]);
  const ys = body.map((b) => b[1]);
  const out: Bunky = { cele: [], pulky: [], jine: [] };
  for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
    for (let x = Math.min(...xs); x < Math.max(...xs); x++) {
      const c = vCtverecku(body, x, y);
      const s = c.length > 2 ? obsahBodu(c) : 0;
      if (s > 1 - 1e-9) out.cele.push([x, y]);
      else if (Math.abs(s - 0.5) < 1e-9) {
        const t: Bod = [c.reduce((m, p) => m + p[0], 0) / c.length, c.reduce((m, p) => m + p[1], 0) / c.length];
        out.pulky.push({ b: [x, y], t });
      } else if (s > 1e-9) out.jine.push([x, y]);
    }
  }
  return out;
}

const tvar = (n: number, t: [string, string, string]) => (n === 1 ? t[0] : n >= 2 && n <= 4 ? t[1] : t[2]);
const ctverecku = (n: number) => `${n} ${tvar(n, ['čtvereček', 'čtverečky', 'čtverečků'])}`;
const CM = jednotka('cm');
const CM2 = jednotka('cm2');

/** Obsah útvaru ve čtvercové síti počítáním celých čtverečků a půlek (čtvereček má 1 cm²). */
export function sitObsahPostup(body: Bod[], v: VolbyO = {}): ReseniO {
  const b = bunky(body);
  if (b.jine.length) throw new ChybaO('Útvar pokrývá některé čtverečky jinak než celé nebo napůl. Jeho obsah zjisti doplněním na obdélník.');
  const N = b.cele.length;
  const H = b.pulky.length;
  const S = r(2 * N + H, 2);
  const kroky: Krok[] = [];
  kroky.push({ popis: `Jeden čtvereček sítě má obsah $1\\ \\text{cm}^2$. Spočítej celé čtverečky uvnitř útvaru: je jich ${N}.${H ? ` Pak spočítej půlky čtverečků: je jich ${H}.` : ''}` });
  if (H) {
    const P = r(H, 2);
    kroky.push({
      popis: H % 2 ? `Dvě půlky dají jeden celý čtvereček, proto počet půlek vyděl dvěma. Jedna půlka zbude, to je $0{,}5\\ \\text{cm}^2$:` : `Dvě půlky dají jeden celý čtvereček. Z ${H} půlek je proto ${ctverecku(H / 2)}:`,
      latex: `${H} : 2 = ${texR(P)}`,
    });
    kroky.push({ popis: 'Sečti celé čtverečky a čtverečky složené z půlek:', latex: `S = ${N} + ${texR(P)} = ${texR(S)}` });
  } else {
    kroky.push({ popis: `Útvar pokrývá ${ctverecku(N)} po $1\\ \\text{cm}^2$:`, latex: `S = ${N} \\cdot 1\\ \\text{cm}^2 = ${N}\\ \\text{cm}^2` });
  }
  return hotovo(kroky, 'S', S, CM2, 'S = \\;?', false, v.na);
}

/** Délky stran mnohoúhelníku, jehož strany vedou po čarách sítě (nebo null). */
export function stranySite(body: Bod[]): number[] | null {
  const d: number[] = [];
  for (let i = 0; i < body.length; i++) {
    const [x1, y1] = body[i];
    const [x2, y2] = body[(i + 1) % body.length];
    if (x1 !== x2 && y1 !== y2) return null;
    d.push(Math.abs(x2 - x1) + Math.abs(y2 - y1));
  }
  return d;
}

/** Obvod útvaru, jehož strany vedou po čarách sítě: součet délek stran (strana čtverečku 1 cm). */
export function sitObvodPostup(body: Bod[], v: VolbyO = {}): ReseniO {
  const d = stranySite(body);
  if (!d) throw new ChybaO('Obvod spočítáš počítáním jen tehdy, když strany vedou po čarách sítě.');
  const o = d.reduce((s, x) => s + x, 0);
  const kroky: Krok[] = [
    { popis: `Strana čtverečku měří 1 cm. Obejdi útvar po hranici a u každé strany spočítej, kolik stran čtverečků měří. Útvar má ${d.length} stran:` },
    { popis: 'Obvod je součet délek všech stran:', latex: `o = ${d.join(' + ')} = ${o}` },
  ];
  return hotovo(kroky, 'o', r(o), CM, 'o = \\;?', false, v.na);
}

/** Vrcholy seřazené proti směru hodinových ručiček. */
function protiSmeru(body: Bod[]): Bod[] {
  let s = 0;
  for (let i = 0; i < body.length; i++) {
    const [x1, y1] = body[i];
    const [x2, y2] = body[(i + 1) % body.length];
    s += x1 * y2 - x2 * y1;
  }
  return s >= 0 ? body : [...body].reverse();
}

export interface Doplneni {
  /** obdélník, na který se útvar doplní: levý dolní roh, šířka, výška */
  x0: number;
  y0: number;
  w: number;
  h: number;
  /** odečítané pravoúhlé trojúhelníky: vrcholy a odvěsny */
  rohy: { body: Bod[]; p: number; q: number }[];
}

/**
 * Doplnění útvaru na obdélník: všechny vrcholy leží na hranici obdélníku kolem útvaru,
 * zbytek obdélníku tvoří pravoúhlé trojúhelníky v rozích (jinak null).
 */
export function doplneni(body: Bod[]): Doplneni | null {
  const xs = body.map((b) => b[0]);
  const ys = body.map((b) => b[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const W = x1 - x0;
  const H = y1 - y0;
  // poloha na hranici obdélníku proti směru hodinových ručiček od levého dolního rohu
  const t = ([x, y]: Bod): number | null => {
    if (y === y0) return x - x0;
    if (x === x1) return W + (y - y0);
    if (y === y1) return W + H + (x1 - x);
    if (x === x0) return 2 * W + H + (y1 - y);
    return null;
  };
  const P = protiSmeru(body);
  const ts = P.map(t);
  if (ts.some((x) => x === null)) return null;
  const rohyObd: [Bod, number][] = [
    [[x0, y0], 0],
    [[x1, y0], W],
    [[x1, y1], W + H],
    [[x0, y1], 2 * W + H],
  ];
  const obvod = 2 * (W + H);
  const rohy: Doplneni['rohy'] = [];
  for (let i = 0; i < P.length; i++) {
    const a = ts[i]!;
    let b = ts[(i + 1) % P.length]!;
    if (b <= a) b += obvod;
    const mezi = rohyObd.flatMap(([R, tr]) => [tr, tr + obvod].filter((u) => u > a && u < b).map(() => R));
    if (!mezi.length) continue;
    if (mezi.length > 1) return null;
    const [A, B, R] = [P[i], P[(i + 1) % P.length], mezi[0]];
    const p = Math.abs(A[0] - R[0]) + Math.abs(A[1] - R[1]);
    const q = Math.abs(B[0] - R[0]) + Math.abs(B[1] - R[1]);
    rohy.push({ body: [A, R, B], p, q });
  }
  return { x0, y0, w: W, h: H, rohy };
}

/** Obsah útvaru v síti doplněním na obdélník a odečtením pravoúhlých trojúhelníků v rozích. */
export function sitDoplnenimPostup(body: Bod[], v: VolbyO = {}): ReseniO {
  const d = doplneni(body);
  if (!d) throw new ChybaO('Útvar nejde doplnit na obdélník jen pomocí trojúhelníků v rozích.');
  const Sobd = d.w * d.h;
  const kroky: Krok[] = [{ popis: `Doplň útvar na obdélník, jehož strany vedou po čarách sítě. Má rozměry ${d.w} cm a ${d.h} cm:`, latex: `${d.w} \\cdot ${d.h} = ${Sobd}` }];
  const t = d.rohy.map((x) => ({ ...x, S: (x.p * x.q) / 2 }));
  kroky.push({
    popis: `K útvaru nepatří ${t.length === 1 ? 'jeden pravoúhlý trojúhelník' : `${t.length} pravoúhlé trojúhelníky`} v rozích obdélníku. ${t.length === 1 ? 'Jeho odvěsny' : 'Jejich odvěsny'} vedou po čarách sítě, ${t.length === 1 ? 'je to' : 'každý je'} polovina obdélníku:`,
    latex: t.map((x) => `\\frac{${x.p} \\cdot ${x.q}}{2} = ${texR(r(x.p * x.q, 2))}`).join(' \\qquad '),
  });
  const S = r(2 * Sobd - t.reduce((s, x) => s + x.p * x.q, 0), 2);
  kroky.push({ popis: 'Od obsahu obdélníku odečti obsahy trojúhelníků:', latex: `S = ${Sobd}${t.map((x) => ` - ${texR(r(x.p * x.q, 2))}`).join('')} = ${texR(S)}` });
  return hotovo(kroky, 'S', S, CM2, 'S = \\;?', false, v.na);
}

/** Vodorovná nebo svislá strana a výška k ní pro útvar v síti (trojúhelník, rovnoběžník, lichoběžník). */
export function sitVzorecPostup(body: Bod[], druh: 'trojuhelnik' | 'rovnobeznik' | 'lichobeznik', v: VolbyO = {}): ReseniO {
  const cm = (n: number): Delka => ({ x: r(n), j: CM });
  if (druh === 'trojuhelnik') {
    for (let i = 0; i < 3; i++) {
      const A = body[i];
      const B = body[(i + 1) % 3];
      const C = body[(i + 2) % 3];
      const vodorovna = A[1] === B[1];
      if (!vodorovna && A[0] !== B[0]) continue;
      const c = Math.abs(vodorovna ? B[0] - A[0] : B[1] - A[1]);
      const vv = Math.abs(vodorovna ? C[1] - A[1] : C[0] - A[0]);
      const pata = vodorovna ? C[0] : C[1];
      const [m, M] = vodorovna ? [Math.min(A[0], B[0]), Math.max(A[0], B[0])] : [Math.min(A[1], B[1]), Math.max(A[1], B[1])];
      const venku = pata < m || pata > M;
      return obsahTrojuhelnikuPostup(cm(c), cm(vv), {
        ...v,
        predtim: [
          {
            popis: `Jedna strana trojúhelníku vede po čáře sítě a měří ${ctverecku(c)}, tedy ${c} cm. Výška k ní je kolmá vzdálenost protějšího vrcholu od této strany: ${ctverecku(vv)}, tedy ${vv} cm.${venku ? ' Pata výšky leží mimo trojúhelník, na prodloužení strany. Trojúhelník je tupoúhlý.' : ''}`,
          },
        ],
      });
    }
    throw new ChybaO('Žádná strana trojúhelníku nevede po čáře sítě. Obsah zjisti doplněním na obdélník.');
  }
  // čtyřúhelník s vodorovnými základnami AB (dole) a CD (nahoře)
  const [A, B, C, D] = body;
  if (A[1] !== B[1] || C[1] !== D[1]) throw new ChybaO('Základny mají vést vodorovně po čarách sítě.');
  const a = Math.abs(B[0] - A[0]);
  const c = Math.abs(C[0] - D[0]);
  const vv = Math.abs(D[1] - A[1]);
  if (druh === 'rovnobeznik') {
    return obsahRovnobeznikuPostup(cm(a), cm(vv), {
      ...v,
      predtim: [{ popis: `Strana $a$ vede po čáře sítě a měří ${ctverecku(a)}, tedy ${a} cm. Výška $v_a$ je vzdálenost protější strany od strany $a$: ${ctverecku(vv)}, tedy ${vv} cm.` }],
    });
  }
  return obsahLichobeznikuPostup(cm(a), cm(c), cm(vv), {
    ...v,
    predtim: [{ popis: `Základny vedou po čarách sítě. Dolní základna $a$ měří ${ctverecku(a)}, horní $c$ ${ctverecku(c)}. Výška $v$ je vzdálenost základen: ${ctverecku(vv)}. Čtvereček má stranu 1 cm.` }],
  });
}

// ---------------------------------------------------------------------------
// Složené útvary

export type DruhSlozeneho =
  /** obdélník a × b bez obdélníku c × d v pravém horním rohu (tvar L) */
  | 'L'
  /** obdélník a × b a nad ním trojúhelník se základnou a a výškou v (domek) */
  | 'domek'
  /** obdélník a × b bez pravoúhlého trojúhelníku s odvěsnami c (vodorovně) a d (svisle) v pravém horním rohu */
  | 'seriznuty'
  /** obdélník a × b s obdélníkovým otvorem c × d uprostřed */
  | 'otvor'
  /** lichoběžník se základnami a (dole) a c (nahoře) a výškou v postavený na obdélníku a × b */
  | 'lichObd';

export interface ZadaniSlozeny {
  druh: DruhSlozeneho;
  a: string;
  b: string;
  c?: string;
  d?: string;
  v?: string;
  jednotka?: string;
  metoda?: 'rozklad' | 'doplneni';
  na?: string;
}

/** Obsah složeného útvaru rozkladem na části, nebo doplněním a odečtením. */
export function slozenyPostup(z: ZadaniSlozeny): ReseniO {
  const d = (s: string | undefined, co: string) => {
    if (s === undefined) throw new ChybaO(`Chybí rozměr ${co}.`);
    return prectiDelku(s, z.jednotka);
  };
  const vstup = [d(z.a, 'a'), d(z.b, 'b')];
  if (z.druh === 'L' || z.druh === 'seriznuty' || z.druh === 'otvor') vstup.push(d(z.c, 'c'), d(z.d, 'd'));
  if (z.druh === 'domek') vstup.push(d(z.v, 'v'));
  if (z.druh === 'lichObd') vstup.push(d(z.c, 'c'), d(z.v, 'v'));
  const s = sjednot(vstup);
  const j = s.j;
  const [A, B, C, D] = s.x;
  const kroky: Krok[] = [...s.kroky];
  const metoda = z.metoda ?? (z.druh === 'domek' || z.druh === 'lichObd' ? 'rozklad' : z.druh === 'otvor' ? 'doplneni' : 'rozklad');
  const t = texR;
  let S: R;
  const vetsi = (x: R, y: R, co: string) => {
    if (porovnejR(x, y) <= 0) throw new ChybaO(co);
  };
  switch (z.druh) {
    case 'L': {
      vetsi(A, C, 'Vyříznutý roh musí být užší než celý obdélník.');
      vetsi(B, D, 'Vyříznutý roh musí být nižší než celý obdélník.');
      if (metoda === 'rozklad') {
        const h1 = minusR(B, D);
        const w2 = minusR(A, C);
        const S1 = kratR(A, h1);
        const S2 = kratR(w2, D);
        S = plusR(S1, S2);
        kroky.push({ popis: 'Rozděl útvar vodorovnou čarou na dva obdélníky. Dolní má rozměry $a$ a $b - d$:', latex: `${t(A)} \\cdot (${t(B)} - ${t(D)}) = ${t(A)} \\cdot ${t(h1)} = ${t(S1)}` });
        kroky.push({ popis: 'Horní obdélník má rozměry $a - c$ a $d$:', latex: `(${t(A)} - ${t(C)}) \\cdot ${t(D)} = ${t(w2)} \\cdot ${t(D)} = ${t(S2)}` });
        kroky.push({ popis: 'Obsah útvaru je součet obsahů obou částí:', latex: `S = ${t(S1)} + ${t(S2)} = ${t(S)}` });
      } else {
        const So = kratR(A, B);
        const Sr = kratR(C, D);
        S = minusR(So, Sr);
        kroky.push({ popis: 'Doplň útvar na celý obdélník $a \\times b$:', latex: `${t(A)} \\cdot ${t(B)} = ${t(So)}` });
        kroky.push({ popis: 'Chybějící roh je obdélník $c \\times d$:', latex: `${t(C)} \\cdot ${t(D)} = ${t(Sr)}` });
        kroky.push({ popis: 'Od obsahu velkého obdélníku odečti chybějící roh:', latex: `S = ${t(So)} - ${t(Sr)} = ${t(S)}` });
      }
      break;
    }
    case 'seriznuty': {
      vetsi(A, C, 'Odříznutý trojúhelník musí být užší než obdélník.');
      if (porovnejR(D, B) > 0) throw new ChybaO('Odříznutý trojúhelník nesmí být vyšší než obdélník.');
      const St = delR(kratR(C, D), DVA);
      if (metoda === 'rozklad') {
        const h1 = minusR(B, D);
        const w2 = minusR(A, C);
        const S1 = kratR(A, h1);
        const S2 = kratR(w2, D);
        S = plusR(plusR(S1, S2), St);
        if (h1.c > 0n) kroky.push({ popis: 'Rozděl útvar na tři části. Dolní obdélník má rozměry $a$ a $b - d$:', latex: `${t(A)} \\cdot (${t(B)} - ${t(D)}) = ${t(A)} \\cdot ${t(h1)} = ${t(S1)}` });
        kroky.push({ popis: `${h1.c > 0n ? 'Horní' : 'Levý'} obdélník má rozměry $a - c$ a $d$:`, latex: `(${t(A)} - ${t(C)}) \\cdot ${t(D)} = ${t(w2)} \\cdot ${t(D)} = ${t(S2)}` });
        kroky.push({ popis: 'Zbývá pravoúhlý trojúhelník s odvěsnami $c$ a $d$, polovina obdélníku:', latex: `\\frac{${t(C)} \\cdot ${t(D)}}{2} = ${t(St)}` });
        kroky.push({ popis: 'Obsah útvaru je součet obsahů všech částí:', latex: h1.c > 0n ? `S = ${t(S1)} + ${t(S2)} + ${t(St)} = ${t(S)}` : `S = ${t(S2)} + ${t(St)} = ${t(S)}` });
      } else {
        const So = kratR(A, B);
        S = minusR(So, St);
        kroky.push({ popis: 'Doplň útvar na celý obdélník $a \\times b$:', latex: `${t(A)} \\cdot ${t(B)} = ${t(So)}` });
        kroky.push({ popis: 'Chybí pravoúhlý trojúhelník s odvěsnami $c$ a $d$:', latex: `\\frac{${t(C)} \\cdot ${t(D)}}{2} = ${t(St)}` });
        kroky.push({ popis: 'Od obsahu obdélníku odečti trojúhelník:', latex: `S = ${t(So)} - ${t(St)} = ${t(S)}` });
      }
      break;
    }
    case 'otvor': {
      vetsi(A, C, 'Otvor musí být užší než obdélník.');
      vetsi(B, D, 'Otvor musí být nižší než obdélník.');
      const So = kratR(A, B);
      const Sr = kratR(C, D);
      S = minusR(So, Sr);
      kroky.push({ popis: 'Obsah celého obdélníku i s otvorem:', latex: `${t(A)} \\cdot ${t(B)} = ${t(So)}` });
      kroky.push({ popis: 'Obsah otvoru:', latex: `${t(C)} \\cdot ${t(D)} = ${t(Sr)}` });
      kroky.push({ popis: 'Otvor k útvaru nepatří, odečti ho:', latex: `S = ${t(So)} - ${t(Sr)} = ${t(S)}` });
      break;
    }
    case 'domek': {
      const S1 = kratR(A, B);
      const St = delR(kratR(A, C), DVA);
      S = plusR(S1, St);
      kroky.push({ popis: 'Útvar se skládá z obdélníku a trojúhelníku. Obdélník má rozměry $a$ a $b$:', latex: `${t(A)} \\cdot ${t(B)} = ${t(S1)}` });
      kroky.push({ popis: 'Trojúhelník má základnu $a$ a výšku $v$:', latex: `\\frac{${t(A)} \\cdot ${t(C)}}{2} = ${t(St)}` });
      kroky.push({ popis: 'Sečti obsahy obou částí:', latex: `S = ${t(S1)} + ${t(St)} = ${t(S)}` });
      break;
    }
    case 'lichObd': {
      const S1 = kratR(A, B);
      const Sl = delR(kratR(plusR(A, C), D), DVA);
      S = plusR(S1, Sl);
      kroky.push({ popis: 'Útvar se skládá z obdélníku a lichoběžníku. Obdélník má rozměry $a$ a $b$:', latex: `${t(A)} \\cdot ${t(B)} = ${t(S1)}` });
      kroky.push({ popis: 'Lichoběžník má základny $a$ a $c$ a výšku $v$:', latex: `\\frac{(${t(A)} + ${t(C)}) \\cdot ${t(D)}}{2} = ${t(Sl)}` });
      kroky.push({ popis: 'Sečti obsahy obou částí:', latex: `S = ${t(S1)} + ${t(Sl)} = ${t(S)}` });
      break;
    }
  }
  return hotovo(kroky, 'S', S!, j && jObsahu(j), 'S = \\;?', false, z.na);
}

// ---------------------------------------------------------------------------
// Obrázky

export interface ObrazekO {
  /** obrys útvaru (y nahoru) */
  body: Bod[];
  /** popisky stran: strana i vede od body[i] k body[i+1] */
  strany?: { i: number; t: string }[];
  /** výšky: z vrcholu k patě; zakladna = prodloužení strany čárkovaně, když pata leží mimo */
  vysky?: { z: Bod; pata: Bod; t: string; prodlouzeni?: Bod }[];
  /** dělicí čáry rozkladu (čárkovaně) */
  deleni?: [Bod, Bod][];
  /** úhlopříčky (plnou čarou) s popisky */
  uhlopricky?: { p: Bod; q: Bod; t?: string }[];
  /** otvory (nepatří k útvaru) */
  otvory?: Bod[][];
  /** obdélník, na který se útvar doplní (čárkovaně) */
  doplneni?: Bod[];
  /** odečítané části (šrafovaně) */
  odecist?: Bod[][];
  /** vrcholy s pravým úhlem (indexy do body) */
  pravyUhel?: number[];
  /** jména vrcholů */
  vrcholy?: string[];
  /** čtvercová síť (body jsou mřížové body) */
  sit?: boolean;
  /** vyznačit celé čtverečky a půlky (počítání) */
  bunky?: boolean;
  /** volné popisky (třeba obsahy částí) */
  texty?: { p: Bod; t: string }[];
  /** písmena útvarů v síti */
  jmeno?: { p: Bod; t: string };
}

const fmt = (x: R, j: Jednotka | null) => textL(x, j);

/** Obrázek obdélníku, trojúhelníku … k zadání: rozměry v číslech a popisky. */
export function obrazekUtvaru(
  druh: 'obdelnik' | 'ctverec' | 'trojuhelnik' | 'pravouhly' | 'rovnobeznik' | 'kosoctverec' | 'lichobeznik',
  n: number[],
  popisky: string[],
  posun?: number,
): ObrazekO {
  switch (druh) {
    case 'obdelnik':
    case 'ctverec': {
      const [a, b = a] = n;
      return { body: [[0, 0], [a, 0], [a, b], [0, b]], strany: [{ i: 0, t: popisky[0] }, ...(popisky[1] ? [{ i: 1, t: popisky[1] }] : [])], pravyUhel: [0, 1, 2, 3] };
    }
    case 'pravouhly': {
      const [a, b] = n;
      return { body: [[0, 0], [a, 0], [0, b]], strany: [{ i: 0, t: popisky[0] }, { i: 2, t: popisky[1] }], pravyUhel: [0] };
    }
    case 'trojuhelnik': {
      const [c, v] = n;
      const p = posun ?? c * 0.35;
      const C: Bod = [p, v];
      const ob: ObrazekO = {
        body: [[0, 0], [c, 0], C],
        strany: [{ i: 0, t: popisky[0] }],
        vysky: [{ z: C, pata: [p, 0], t: popisky[1], ...(p < 0 ? { prodlouzeni: [0, 0] as Bod } : p > c ? { prodlouzeni: [c, 0] as Bod } : {}) }],
        vrcholy: ['A', 'B', 'C'],
      };
      return ob;
    }
    case 'rovnobeznik': {
      const [a, v] = n;
      const s = posun ?? Math.min(a * 0.35, v * 0.8);
      return { body: [[0, 0], [a, 0], [a + s, v], [s, v]], strany: [{ i: 0, t: popisky[0] }, ...(popisky[2] ? [{ i: 1, t: popisky[2] }] : [])], vysky: [{ z: [s, v], pata: [s, 0], t: popisky[1] }], vrcholy: ['A', 'B', 'C', 'D'] };
    }
    case 'kosoctverec': {
      const [u1, u2] = n;
      return {
        body: [[0, u2 / 2], [u1 / 2, 0], [u1, u2 / 2], [u1 / 2, u2]],
        uhlopricky: [
          { p: [0, u2 / 2], q: [u1, u2 / 2], t: popisky[0] },
          { p: [u1 / 2, 0], q: [u1 / 2, u2], t: popisky[1] },
        ],
      };
    }
    case 'lichobeznik': {
      const [a, c, v] = n;
      const q = posun ?? (a - c) / 2 - (a - c) * 0.15;
      const xh = Math.max(0, q) + (Math.min(a, q + c) - Math.max(0, q)) * 0.55;
      return {
        body: [[0, 0], [a, 0], [q + c, v], [q, v]],
        strany: [{ i: 0, t: popisky[0] }, { i: 2, t: popisky[1] }],
        vysky: [{ z: [xh, v], pata: [xh, 0], t: popisky[2] }],
        vrcholy: ['A', 'B', 'C', 'D'],
      };
    }
  }
}

/** Obrázek složeného útvaru: obrys, popisky rozměrů a podle metody dělicí čáry nebo doplnění. */
export function obrazekSlozeneho(druh: DruhSlozeneho, n: number[], popisky: string[], metoda?: 'rozklad' | 'doplneni'): ObrazekO {
  const [a, b, c, d] = n;
  switch (druh) {
    case 'L':
      return {
        body: [[0, 0], [a, 0], [a, b - d], [a - c, b - d], [a - c, b], [0, b]],
        strany: [{ i: 0, t: popisky[0] }, { i: 5, t: popisky[1] }],
        texty: [
          { p: [a - c / 2, b], t: popisky[2] },
          { p: [a, b - d / 2], t: popisky[3] },
        ],
        doplneni: [[0, 0], [a, 0], [a, b], [0, b]],
        ...(metoda === 'doplneni' ? { odecist: [[[a - c, b - d], [a, b - d], [a, b], [a - c, b]]] as Bod[][] } : metoda === 'rozklad' ? { deleni: [[[0, b - d], [a - c, b - d]]] as [Bod, Bod][] } : {}),
      };
    case 'seriznuty':
      return {
        body: [[0, 0], [a, 0], [a, b - d], [a - c, b], [0, b]],
        strany: [{ i: 0, t: popisky[0] }, { i: 4, t: popisky[1] }],
        texty: [
          { p: [a - c / 2, b], t: popisky[2] },
          { p: [a, b - d / 2], t: popisky[3] },
        ],
        doplneni: [[0, 0], [a, 0], [a, b], [0, b]],
        ...(metoda === 'doplneni' ? { odecist: [[[a - c, b], [a, b - d], [a, b]]] as Bod[][] } : {}),
        ...(metoda === 'rozklad' ? { deleni: (b - d > 0 ? [[[0, b - d], [a, b - d]], [[a - c, b - d], [a - c, b]]] : [[[a - c, 0], [a - c, b]]]) as [Bod, Bod][] } : {}),
      };
    case 'otvor': {
      const x = (a - c) / 2;
      const y = (b - d) / 2;
      return {
        body: [[0, 0], [a, 0], [a, b], [0, b]],
        strany: [{ i: 0, t: popisky[0] }, { i: 3, t: popisky[1] }],
        otvory: [[[x, y], [x + c, y], [x + c, y + d], [x, y + d]]],
        texty: [
          { p: [x + c / 2, y - 0.08 * b], t: popisky[2] },
          { p: [x + c + 0.06 * a, y + d / 2], t: popisky[3] },
        ],
      };
    }
    case 'domek':
      return {
        body: [[0, 0], [a, 0], [a, b], [a / 2, b + c], [0, b]],
        strany: [{ i: 0, t: popisky[0] }, { i: 4, t: popisky[1] }],
        deleni: [[[0, b], [a, b]]],
        vysky: [{ z: [a / 2, b + c], pata: [a / 2, b], t: popisky[2] }],
      };
    case 'lichObd': {
      const q = (a - c) / 2;
      return {
        body: [[0, 0], [a, 0], [a, b], [q + c, b + d], [q, b + d], [0, b]],
        strany: [{ i: 0, t: popisky[0] }, { i: 5, t: popisky[1] }, { i: 3, t: popisky[2] }],
        deleni: [[[0, b], [a, b]]],
        vysky: [{ z: [q + c * 0.6, b + d], pata: [q + c * 0.6, b], t: popisky[3] }],
      };
    }
  }
}

// ---------------------------------------------------------------------------
// Zadání pro texty a kalkulačku

export type ZadaniO =
  | { typ: 'obdelnik'; a: string; b: string; co?: 'obsah' | 'obvod'; jednotka?: string; na?: string }
  | { typ: 'ctverec'; a: string; co?: 'obsah' | 'obvod'; jednotka?: string; na?: string }
  | { typ: 'mnohouhelnik'; strany: string[]; jednotka?: string; na?: string }
  | { typ: 'trojuhelnik'; strana: string; vyska: string; pismeno?: string; posun?: number; jednotka?: string; na?: string }
  | { typ: 'pravouhly'; a: string; b: string; jednotka?: string; na?: string }
  | { typ: 'rovnobeznik'; a: string; v: string; pismeno?: string; b?: string; jednotka?: string; na?: string }
  | { typ: 'kosoctverec'; u1: string; u2: string; jednotka?: string; na?: string }
  | { typ: 'lichobeznik'; a: string; c: string; v: string; jednotka?: string; na?: string }
  | { typ: 'hledej'; hledam: Hledana; S?: string; o?: string; a?: string; c?: string; v?: string; pismeno?: string; jednotka?: string; na?: string }
  | { typ: 'sit'; body: Bod[]; co?: 'obsah' | 'obvod' | 'doplneni' | 'vzorec'; utvar?: 'trojuhelnik' | 'rovnobeznik' | 'lichobeznik' }
  | ({ typ: 'slozeny' } & ZadaniSlozeny);

const num = (d: Delka) => Number(d.x.c) / Number(d.x.j);

/** Řešení zadání s titulkem a obrázkem (pro řešené příklady a kalkulačku). */
export function resO(z: ZadaniO): { r: ReseniO; titulek: string[]; obrazek?: ObrazekO } {
  const D = (s: string | undefined, co: string) => {
    if (s === undefined || !s.trim()) throw new ChybaO(`Vyplň ${co}.`);
    return prectiDelku(s, z.typ === 'sit' ? undefined : z.jednotka);
  };
  const SD = (s: string | undefined) => {
    if (s === undefined || !s.trim()) throw new ChybaO('Vyplň obsah S.');
    return prectiDelku(s, z.typ === 'sit' ? undefined : z.jednotka, 'obsah');
  };
  switch (z.typ) {
    case 'obdelnik': {
      const a = D(z.a, 'stranu a');
      const b = D(z.b, 'stranu b');
      const obvod = z.co === 'obvod';
      const res = obvod ? obvodObdelnikuPostup(a, b, { na: z.na }) : obsahObdelnikuPostup(a, b, { na: z.na });
      return { r: res, titulek: [`${obvod ? 'obvod' : 'obsah'} obdélníku, když `, res.zadaniTex], obrazek: obrazekUtvaru('obdelnik', [num(a), num(b)], [`a = ${fmt(a.x, a.j)}`, `b = ${fmt(b.x, b.j)}`]) };
    }
    case 'ctverec': {
      const a = D(z.a, 'stranu a');
      const obvod = z.co === 'obvod';
      const res = obvod ? obvodCtvercePostup(a, { na: z.na }) : obsahCtvercePostup(a, { na: z.na });
      return { r: res, titulek: [`${obvod ? 'obvod' : 'obsah'} čtverce, když `, res.zadaniTex], obrazek: obrazekUtvaru('ctverec', [num(a)], [`a = ${fmt(a.x, a.j)}`]) };
    }
    case 'mnohouhelnik': {
      const s = z.strany.filter((x) => x.trim()).map((x, i) => D(x, `${i + 1}. stranu`));
      const res = obvodMnohouhelnikuPostup(s, { na: z.na });
      return { r: res, titulek: ['obvod mnohoúhelníku se stranami ', res.zadaniTex] };
    }
    case 'trojuhelnik': {
      const p = z.pismeno ?? 'c';
      const a = D(z.strana, 'stranu');
      const v = D(z.vyska, 'výšku');
      const res = obsahTrojuhelnikuPostup(a, v, { pismeno: p, na: z.na });
      return { r: res, titulek: ['obsah trojúhelníku, když ', res.zadaniTex], obrazek: obrazekUtvaru('trojuhelnik', [num(a) * kOdJ(a, v), num(v) * kOdJ(v, a)], [`${p} = ${fmt(a.x, a.j)}`, `v${SUB[p] ?? p} = ${fmt(v.x, v.j)}`], z.posun) };
    }
    case 'pravouhly': {
      const a = D(z.a, 'odvěsnu a');
      const b = D(z.b, 'odvěsnu b');
      const res = obsahPravouhlehoPostup(a, b, { na: z.na });
      return { r: res, titulek: ['obsah pravoúhlého trojúhelníku s odvěsnami ', res.zadaniTex], obrazek: obrazekUtvaru('pravouhly', [num(a) * kOdJ(a, b), num(b) * kOdJ(b, a)], [`a = ${fmt(a.x, a.j)}`, `b = ${fmt(b.x, b.j)}`]) };
    }
    case 'rovnobeznik': {
      const p = z.pismeno ?? 'a';
      const a = D(z.a, 'stranu');
      const v = D(z.v, 'výšku');
      const res = obsahRovnobeznikuPostup(a, v, { pismeno: p, na: z.na });
      const b = z.b ? D(z.b, 'stranu b') : null;
      return {
        r: res,
        titulek: ['obsah rovnoběžníku, když ', res.zadaniTex],
        obrazek: obrazekUtvaru('rovnobeznik', [num(a) * kOdJ(a, v), num(v) * kOdJ(v, a)], [`${p} = ${fmt(a.x, a.j)}`, `v${SUB[p] ?? p} = ${fmt(v.x, v.j)}`, ...(b ? [`${p === 'a' ? 'b' : 'a'} = ${fmt(b.x, b.j)}`] : [])]),
      };
    }
    case 'kosoctverec': {
      const u1 = D(z.u1, 'úhlopříčku u₁');
      const u2 = D(z.u2, 'úhlopříčku u₂');
      const res = obsahKosoctvercePostup(u1, u2, { na: z.na });
      return { r: res, titulek: ['obsah kosočtverce s úhlopříčkami ', res.zadaniTex], obrazek: obrazekUtvaru('kosoctverec', [num(u1) * kOdJ(u1, u2), num(u2) * kOdJ(u2, u1)], [`u₁ = ${fmt(u1.x, u1.j)}`, `u₂ = ${fmt(u2.x, u2.j)}`]) };
    }
    case 'lichobeznik': {
      const a = D(z.a, 'základnu a');
      const c = D(z.c, 'základnu c');
      const v = D(z.v, 'výšku v');
      const res = obsahLichobeznikuPostup(a, c, v, { na: z.na });
      return {
        r: res,
        titulek: ['obsah lichoběžníku, když ', res.zadaniTex],
        obrazek: obrazekUtvaru('lichobeznik', [num(a) * kOdJ(a, v), num(c) * kOdJ(c, v), num(v) * kOdJ(v, a)], [`a = ${fmt(a.x, a.j)}`, `c = ${fmt(c.x, c.j)}`, `v = ${fmt(v.x, v.j)}`]),
      };
    }
    case 'hledej':
      return resHledej(z, D, SD);
    case 'sit': {
      const co = z.co ?? 'obsah';
      const res =
        co === 'obvod' ? sitObvodPostup(z.body) : co === 'doplneni' ? sitDoplnenimPostup(z.body) : co === 'vzorec' ? sitVzorecPostup(z.body, z.utvar ?? 'trojuhelnik') : sitObsahPostup(z.body);
      const dp = co === 'doplneni' ? doplneni(z.body) : null;
      return {
        r: res,
        titulek: [co === 'obvod' ? 'obvod útvaru ve čtvercové síti' : 'obsah útvaru ve čtvercové síti'],
        obrazek: {
          body: z.body,
          sit: true,
          bunky: co === 'obsah',
          ...(dp ? { doplneni: [[dp.x0, dp.y0], [dp.x0 + dp.w, dp.y0], [dp.x0 + dp.w, dp.y0 + dp.h], [dp.x0, dp.y0 + dp.h]] as Bod[], odecist: dp.rohy.map((x) => x.body) } : {}),
        },
      };
    }
    case 'slozeny': {
      const res = slozenyPostup(z);
      const vals = [z.a, z.b, z.c, z.d ?? z.v].filter((x): x is string => x !== undefined).map((x) => prectiDelku(x, z.jednotka));
      const s = sjednot(vals);
      const ns = s.x.map((x) => Number(x.c) / Number(x.j));
      const pop = vals.map((d) => fmt(d.x, d.j));
      const metoda = z.metoda ?? (z.druh === 'otvor' ? 'doplneni' : 'rozklad');
      const popisky = z.druh === 'domek' ? [pop[0], pop[1], `v = ${pop[2]}`] : z.druh === 'lichObd' ? [pop[0], pop[1], pop[2], `v = ${pop[3]}`] : pop;
      return {
        r: res,
        titulek: [`obsah složeného útvaru ${metoda === 'rozklad' ? 'rozkladem' : 'doplněním'}`],
        obrazek: obrazekSlozeneho(z.druh, z.druh === 'domek' ? [ns[0], ns[1], ns[2]] : ns, popisky, metoda),
      };
    }
  }
}

/** Dolní indexy do popisků obrázku: vₐ, v_b … (v obrázku se kreslí jako index). */
const SUB: Record<string, string> = { a: '_a', b: '_b', c: '_c', z: '_z' };

/** Délky v různých jednotkách do obrázku ve stejném měřítku: koeficient převodu první na druhou. */
function kOdJ(d: Delka, druha: Delka): number {
  if (!d.j || !druha.j) return 1;
  const cil = porovnejR(d.j.f, druha.j.f) < 0 ? d.j : druha.j;
  const f = prevedR(r(1), d.j, cil);
  return Number(f.c) / Number(f.j);
}

function resHledej(
  z: Extract<ZadaniO, { typ: 'hledej' }>,
  D: (s: string | undefined, co: string) => Delka,
  SD: (s: string | undefined) => Delka,
): { r: ReseniO; titulek: string[]; obrazek?: ObrazekO } {
  const p = z.pismeno;
  const sub = (x: string) => (x.length === 1 ? `v${SUB[x] ?? x}` : x);
  const pop = (d: Delka) => fmt(d.x, d.j);
  const n = (d: R) => Number(d.c) / Number(d.j);
  switch (z.hledam) {
    case 'stranaObdelniku': {
      const S = SD(z.S);
      const a = D(z.a, 'stranu a');
      const res = delenimPostup(S, a, 'obdelnik', { na: z.na });
      return { r: res, titulek: ['druhá strana obdélníku, když ', res.zadaniTex], obrazek: obrazekUtvaru('obdelnik', [n(a.x), n(res.vysl)], [`a = ${pop(a)}`, 'b = ?']) };
    }
    case 'vyskaRovnobezniku': {
      const S = SD(z.S);
      const a = D(z.a, 'stranu a');
      const res = delenimPostup(S, a, 'rovnobeznik', { na: z.na, pismeno: p ?? 'a' });
      return { r: res, titulek: ['výška rovnoběžníku, když ', res.zadaniTex], obrazek: obrazekUtvaru('rovnobeznik', [n(a.x), n(res.vysl)], [`${p ?? 'a'} = ${pop(a)}`, `${sub(p ?? 'a')} = ?`]) };
    }
    case 'stranaCtverce': {
      const S = SD(z.S);
      const res = stranaCtvercePostup(S, { na: z.na });
      return { r: res, titulek: ['strana čtverce s obsahem ', texL(S.x, S.j)], obrazek: obrazekUtvaru('ctverec', [n(res.vysl)], ['a = ?']) };
    }
    case 'stranaCtverceObvod': {
      const o = D(z.o, 'obvod o');
      const res = stranaCtverceObvodPostup(o, { na: z.na });
      return { r: res, titulek: ['strana čtverce s obvodem ', texL(o.x, o.j)], obrazek: obrazekUtvaru('ctverec', [n(res.vysl)], ['a = ?']) };
    }
    case 'stranaObdelnikuObvod': {
      const o = D(z.o, 'obvod o');
      const a = D(z.a, 'stranu a');
      const res = stranaObdelnikuObvodPostup(o, a, { na: z.na });
      return { r: res, titulek: ['druhá strana obdélníku, když ', res.zadaniTex], obrazek: obrazekUtvaru('obdelnik', [n(a.x) * kOdJ(a, o), n(res.vysl)], [`a = ${pop(a)}`, 'b = ?']) };
    }
    case 'vyskaTrojuhelniku':
    case 'stranaTrojuhelniku': {
      const S = SD(z.S);
      const vyska = z.hledam === 'vyskaTrojuhelniku';
      const zn = vyska ? D(z.a, 'stranu') : D(z.v, 'výšku');
      const pp = p ?? 'c';
      const res = trojuhelnikZObsahuPostup(S, zn, vyska ? 'vyska' : 'strana', { na: z.na, pismeno: pp });
      const [c, v] = vyska ? [n(zn.x), n(res.vysl)] : [n(res.vysl), n(zn.x)];
      return {
        r: res,
        titulek: [vyska ? 'výška trojúhelníku, když ' : 'strana trojúhelníku, když ', res.zadaniTex],
        obrazek: obrazekUtvaru('trojuhelnik', [c, v], vyska ? [`${pp} = ${pop(zn)}`, `${sub(pp)} = ?`] : [`${pp} = ?`, `${sub(pp)} = ${pop(zn)}`]),
      };
    }
    case 'vyskaLichobezniku': {
      const S = SD(z.S);
      const a = D(z.a, 'základnu a');
      const c = D(z.c, 'základnu c');
      const res = vyskaLichobeznikuPostup(S, a, c, { na: z.na });
      return { r: res, titulek: ['výška lichoběžníku, když ', res.zadaniTex], obrazek: obrazekUtvaru('lichobeznik', [n(a.x) * kOdJ(a, c), n(c.x) * kOdJ(c, a), n(res.vysl)], [`a = ${pop(a)}`, `c = ${pop(c)}`, 'v = ?']) };
    }
    case 'zakladnaLichobezniku': {
      const S = SD(z.S);
      const a = D(z.a, 'základnu a');
      const v = D(z.v, 'výšku v');
      const res = zakladnaLichobeznikuPostup(S, a, v, { na: z.na });
      return { r: res, titulek: ['základna lichoběžníku, když ', res.zadaniTex], obrazek: obrazekUtvaru('lichobeznik', [n(a.x) * kOdJ(a, v), n(res.vysl), n(v.x) * kOdJ(v, a)], [`a = ${pop(a)}`, 'c = ?', `v = ${pop(v)}`]) };
    }
  }
}
