// Lineární rovnice (téma 2.52): řešení rovnice s jednou neznámou ekvivalentními úpravami po krocích
// (odstranění zlomků a desetinných čísel, roznásobení závorek, sečtení podobných členů, převedení
// neznámých na jednu stranu a čísel na druhou, dělení koeficientem), rovnice bez řešení a s nekonečně
// mnoha řešeními, zkouška dosazením do levé a pravé strany (L = P), řešení úvahou a vyjádření neznámé
// ze vzorce obracením operací. Každá strana rovnice se počítá přesně jako mnohočlen (téma 2.50),
// zkouška přes knihovnu výrazů a pořadí operací (témata 2.49, 2.15), a tak se postup, kalkulačka
// i kontrola odpovědi nerozejdou.
//
// Pojmy, postupy a příklady ověřeny z více zdrojů, které se shodují:
//   - RVP ZV 2025, MAT-MAT-005-ZV9-018 „Řeší reálné problémy pomocí rovnic a nerovnic.“, Na začátku:
//     „Řeší lineární rovnici … pomocí modelů.“, Na cestě: „Řeší lineární rovnici … (úvahou,
//     experimentem, ekvivalentními úpravami).“, Splněno: „Řeší úlohy včetně úloh z reálného světa pomocí
//     lineárních rovnic …“, „Interpretuje rovnice a jejich řešení v rámci daného kontextu.“;
//   - A. Nováková, Kritická místa matematiky na základní škole – analýza didaktických praktik učitelů
//     (lineární rovnice), DP PedF UK 2013 (vedoucí N. Vondrová): „Pojem řešení rovnice se používá ve třech
//     významech: a) kořen rovnice, b) množina všech kořenů rovnice, c) postup hledání kořenů rovnice.“,
//     „Ekvivalentní úpravy jsou takové úpravy rovnice, při kterých nedochází ke změně počtu kořenů …“;
//     Kubát (2004, s. 52): „Řešíme-li rovnici pomocí důsledkových úprav, je třeba provést zkoušku
//     dosazením do původní rovnice.“; zkouška jako „pojistka správnosti řešení“ (Odvárko 1994);
//     model rovnoramenných vah (žák odebírá závaží z obou misek tak, „aby se neporušila rovnost“,
//     x + 1 = 2x … tři neznámá závaží), metoda pokus – omyl, „měnič“ (změň stranu, změň znaménko);
//     učitelé vedou žáky, „aby si každou stranu rovnice nejprve zjednodušili a až poté převáděli“;
//     chyby podle Halla (2002) na rovnici 5x − x + 2 = 3x + 12: nezměněné znaménko při převodu
//     (6x + 2 = 3x + 12 → 6x − 3x = 12 + 2), úprava jen některých členů (5 + x/2 = 2 → 5 + x = 4),
//     úprava jen jedné strany, číslo u neznámé bráno jako samostatný člen (4x + 1 = x + 1 → 4),
//     chyba v dělení (3x = 10 → x = 3,1), nedokončené osamostatnění neznámé; učitelé: žáci „násobí jednu
//     stranu a druhou ne“, zapomínají vynásobit více členů jedné strany, chyby ve zkoušce;
//   - M. Hejný, D. Jirotková a kol., Matematické úlohy pro druhý stupeň základního vzdělávání (ÚIV 2010,
//     kap. 2.4): 4 · (x + 1) = 3 · x + 7, „Ve všech úlohách je pak x = 3.“; 4 · x = x + 6 + 6, „Odtud
//     x = 4.“; myslím si číslo (přičtu 9, vynásobím třemi, odečtu 61, dostanu číslo) → 17; Jarda dal
//     o 18 gólů víc než David, celkem 86 → Jarda 52, David 34; kap. 2.1.4: 21 + 12x = 4(3x − 1) + 25,
//     správně „je jakékoli reálné číslo“ (dosazení x = −4 vede k chybnému závěru, že je to jediné
//     řešení); vzorec c = 4h + 20, cena 140 Kč → 30 g;
//   - FEL ČVUT, přípravný kurz Matematika, 1. Rovnice, nerovnice a soustavy: „Ekvivalentní úprava je
//     taková úprava, při které získáme rovnici se stejným oborem řešení.“, „K oběma stranám rovnice lze
//     přičíst tentýž výraz.“, „Obě strany rovnice lze násobit tímtéž nenulovým výrazem.“; ax + b = 0:
//     a ≠ 0 jedno řešení, a = 0, b = 0 všechna x, a = 0, b ≠ 0 „rovnice nemá řešení“;
//   - VŠCHT Praha, Připrav se – Matematika, Základní rovnice: ekvivalentní úpravy (vyjádření neznámé ze
//     vzorce): s = vt → v = s/t, t = s/v; ρ = m/V → V = m/ρ, m = ρ · V; o = 2πr → r = o/(2π); V = abc
//     → a = V/(bc); S = ½ef → e = 2S/f; S = (a + c)v/2 → v = 2S/(a + c), a = 2S/v − c;
//   - pracovní list Vyjádření neznámé ze vzorce (ZŠ): o = 4a, S = a · b, o = 2(a + b), o = 2πr, S = a · v.
// Výsledky testy porovnávají s příklady ze zdrojů (rovnice.test.ts).

import { nsd, nsn, zkrat, zl, type Hodnoceni, type Krok, type Zlomek } from './zlomky.ts';
import { precti } from './zlomky.ts';
import { ChybaV, hodnotaV, prectiVyraz, promenne, retezV, texV, type Hodnoty, type UzelV } from './vyrazy.ts';
import { ChybaP } from './poradi.ts';
import { qZHodnoty, type Q } from './racionalni.ts';
import { castClenu, ChybaM, jeHotovyClen, MAX_MOCNITEL, mnZUzlu, normuj, obsahujeSoucet, opacnyMn, rozloz, slozSoucet, soucetMn, texMn, type Cast, type ChybaOdpovedi, type Clen, type Mn } from './mnohocleny.ts';
import type { ReseniZobrazeni } from './priklad.ts';

const $ = (t: string) => `$${t}$`;
const SPATNE = 'To není správně. Zkus to znovu, nebo si nech poradit.';

// ---------------------------------------------------------------------------
// Pomocné funkce

export const qZ = (z: Zlomek, des = false): Q => (des ? qZHodnoty(z, 'des') : { h: zkrat(z), zapis: z.j === 1 ? 'cele' : 'zlomek' });
const cisloU = (z: Zlomek, des = false): UzelV => ({ t: 'c', q: qZ(z, des) });
/** Číslo v LaTeXu: −3, \frac{2}{3}, −\frac{1}{2}, 2{,}5. */
export const texCislo = (z: Zlomek, des = false) => texV(cisloU(z, des));
export const tM = (m: Mn) => (m.length ? texMn(m) : '0');
export const koef = (m: Mn, st: number, x: string): Zlomek => m.find((c) => (c.e[x] ?? 0) === st && Object.keys(c.e).length === (st ? 1 : 0))?.k ?? zl(0);
const zMinus = (a: Zlomek, b: Zlomek) => zkrat(zl(a.c * b.j - b.c * a.j, a.j * b.j));
export const zDel = (a: Zlomek, b: Zlomek) => zkrat(zl(a.c * b.j * Math.sign(b.c), a.j * Math.abs(b.c)));
const nula = (z: Zlomek) => z.c === 0;
export const clen = (k: Zlomek, x: string, st: 0 | 1 | 2): Clen => ({ k, e: st ? { [x]: st } : {} });
export const texClen = (k: Zlomek, x: string, st: 0 | 1 | 2) => tM(normuj([clen(k, x, st)]));

/** Úprava zapsaná za svislou čarou: | −3x, | : 2, | · 6. */
export function znacka(t: string): string {
  return `\\quad \\big|\\; ${t}`;
}
/**
 * Dva řádky pod sebou: rovnice s úpravou a rovnice po ní (zarovnané podle rovnítka). U nerovnice
 * (téma 2.54) je vztah v obou řádcích dán zvlášť: rel = [vztah nahoře, vztah dole].
 */
export function dvaRadky(a: [string, string], b: [string, string], uprava = '', neplati = false, rel: [string, string] = ['=', '=']): string {
  return `\\begin{aligned} ${a[0]} &${rel[0]} ${a[1]}${uprava ? ` ${znacka(uprava)}` : ''} \\\\ ${b[0]} &${neplati ? '\\neq' : rel[1]} ${b[1]} \\end{aligned}`;
}
/** Zbyla nepravdivá rovnost čísel (neznámá se odečetla): píše se ≠. */
const neplatiMn = (L: Mn, P: Mn) => L.every((c) => !Object.keys(c.e).length) && P.every((c) => !Object.keys(c.e).length) && tM(L) !== tM(P);

/** Proměnné ve výrazu, i velká písmena a π (vzorce). */
const pocetVyskytu = (u: UzelV, n: string): number => {
  switch (u.t) {
    case 'c':
      return 0;
    case 'p':
      return u.jmeno === n ? 1 : 0;
    case 'z':
    case 'neg':
      return pocetVyskytu(u.v, n);
    case 'pow':
      return pocetVyskytu(u.a, n);
    case 'frac':
      return pocetVyskytu(u.c, n) + pocetVyskytu(u.j, n);
    case 'o':
      return pocetVyskytu(u.a, n) + pocetVyskytu(u.b, n);
  }
};

export function maUzel(u: UzelV, test: (x: UzelV) => boolean): boolean {
  if (test(u)) return true;
  switch (u.t) {
    case 'z':
    case 'neg':
      return maUzel(u.v, test);
    case 'pow':
      return maUzel(u.a, test);
    case 'frac':
      return maUzel(u.c, test) || maUzel(u.j, test);
    case 'o':
      return maUzel(u.a, test) || maUzel(u.b, test);
    default:
      return false;
  }
}

// ---------------------------------------------------------------------------
// Rovnoramenné váhy (model rovnice s kladnými čísly)

/** Na každé misce: x neznámých závaží (krabiček) a c závaží 1 kg. */
export interface Miska {
  x: number;
  c: number;
}
export interface VahyZadani {
  l: Miska;
  p: Miska;
  /** jméno neznámé (výchozí x) */
  x?: string;
}

const stranaMisky = (m: Miska, x: string) => [m.x ? (m.x === 1 ? x : `${m.x}${x}`) : '', m.c ? String(m.c) : ''].filter(Boolean).join(' + ') || '0';
/** Rovnice, kterou váhy zobrazují: 3x + 1 = x + 7. */
export const vahyZapis = (v: VahyZadani) => `${stranaMisky(v.l, v.x ?? 'x')} = ${stranaMisky(v.p, v.x ?? 'x')}`;

/**
 * Řešení na vahách: z obou misek odeber stejně neznámých závaží, pak stejně závaží 1 kg, nakonec
 * rozděl obě misky na tolik stejných dílů, kolik zbylo neznámých závaží (Nováková 2013: žák „odebírá
 * jednotlivá závaží tak, aby se neporušila rovnost“).
 */
export function vahyPostup(v: VahyZadani): ReseniRov {
  const x = v.x ?? 'x';
  const r = resRovnici(vahyZapis(v));
  const kroky: Krok[] = [{ popis: `Na levé misce ${popisMisky(v.l)}, na pravé ${popisMisky(v.p)}. Váhy jsou v rovnováze, a tak platí rovnice ${$(r.zadaniTex)}. Hmotnost neznámého závaží v kilogramech označíme ${$(x)}.` }];
  r.kroky.forEach((k, i) => kroky.push({ ...k, popis: naVahach(k, i, x) }));
  return { ...r, kroky };
}

const tvar = (n: number, t: [string, string, string]) => (n === 1 ? t[0] : n < 5 ? t[1] : t[2]);
const NEZ: [string, string, string] = ['neznámé závaží', 'neznámá závaží', 'neznámých závaží'];
const KG: [string, string, string] = ['závaží 1 kg', 'závaží po 1 kg', 'závaží po 1 kg'];
function popisMisky(m: Miska): string {
  const c: string[] = [];
  if (m.x) c.push(`${m.x} ${tvar(m.x, NEZ)}`);
  if (m.c) c.push(`${m.c} ${tvar(m.c, KG)}`);
  const prvni = m.x || m.c;
  return `${prvni > 1 && prvni < 5 ? 'jsou' : 'je'} ${c.join(' a ')}`;
}
/** Úprava rovnice popsaná jako práce se závažími (podle úpravy za svislou čarou). */
function naVahach(k: Krok, i: number, x: string): string {
  const t = k.latex ?? '';
  const ex = new RegExp(`\\\\big\\|\\\\; -(\\d*)${x}(?![a-z^])`);
  let m = t.match(ex);
  if (m) {
    const n = Number(m[1] || 1);
    return `Z obou misek odeber ${n} ${tvar(n, NEZ)}. Váhy zůstanou v rovnováze.${/Převeď ji doprava/.test(k.popis) ? ' Neznámá závaží zůstanou vpravo, kde jich bylo víc.' : ''}`;
  }
  m = t.match(/\\big\|\\; -(\d+) /);
  if (m) {
    const n = Number(m[1]);
    return `Z obou misek odeber ${n} ${tvar(n, KG)}. Váhy zůstanou v rovnováze.`;
  }
  m = t.match(/\\big\|\\; : (\d+) /);
  if (m) {
    const n = Number(m[1]);
    return `Na jedné misce ${n < 5 ? 'zůstala' : 'zůstalo'} ${n} ${tvar(n, NEZ)}. Rozděl obsah obou misek na ${n} ${n < 5 ? 'stejné díly' : 'stejných dílů'}: jeden díl vlevo váží stejně jako jeden díl vpravo.`;
  }
  if (i === 0 && /Vyměň strany rovnice/.test(k.popis)) return 'Neznámá závaží jsou jen vpravo. Představ si, že misky prohodíš: rovnováha se nezmění.';
  return k.popis;
}

// ---------------------------------------------------------------------------
// Rovnice

export interface Rovnice {
  l: UzelV;
  p: UzelV;
  /** neznámá */
  x: string;
}

const prectiStranu = (s: string) => prectiVyraz(s, { maxMocnitel: MAX_MOCNITEL, delitelJednoclen: true });

/** Přečte rovnici „4(x + 1) = 3x + 7“. Neznámá je jedno malé písmeno; po úpravě musí být rovnice lineární. */
export function prectiRovnici(s: string): Rovnice {
  const casti = s.replace(/[−–]/g, '-').split('=');
  if (casti.length < 2) throw new ChybaV('Rovnice musí mít rovnítko: levá strana = pravá strana, třeba 2x + 3 = 11.');
  if (casti.length > 2) throw new ChybaV('Rovnice má mít jen jedno rovnítko.');
  return prectiStrany(casti[0], casti[1], 'rovnice');
}

/**
 * Přečte levou a pravou stranu rovnice nebo nerovnice (téma 2.54). Neznámá je jedno malé písmeno;
 * po převedení všeho na jednu stranu musí zůstat nejvýš první mocnina neznámé.
 */
export function prectiStrany(lText: string, pText: string, co: 'rovnice' | 'nerovnice'): Rovnice {
  const Co = co === 'rovnice' ? 'Rovnice' : 'Nerovnice';
  const znak = co === 'rovnice' ? 'rovnítka' : 'znaku nerovnosti';
  const priklad = co === 'rovnice' ? '2x + 3 = 11' : '2x + 3 < 11';
  if (!lText.trim() || !pText.trim()) throw new ChybaV(`Na obou stranách ${znak} musí něco být, třeba ${priklad}.`);
  let l: UzelV;
  let p: UzelV;
  try {
    l = prectiStranu(lText);
  } catch (e) {
    if (e instanceof ChybaV) throw new ChybaV(`Levá strana: ${e.message}`);
    throw e;
  }
  try {
    p = prectiStranu(pText);
  } catch (e) {
    if (e instanceof ChybaV) throw new ChybaV(`Pravá strana: ${e.message}`);
    throw e;
  }
  const pr = [...new Set([...promenne(l), ...promenne(p)])].sort();
  if (!pr.length) throw new ChybaV(`V ${co === 'rovnice' ? 'rovnici' : 'nerovnici'} chybí neznámá. Napiš ji písmenem, třeba ${priklad}.`);
  if (pr.length > 1) throw new ChybaV(`${Co} má mít jednu neznámou, tady jsou ${pr.join(', ')}.${co === 'rovnice' ? ' Vzorec s více písmeny uprav v režimu Ze vzorce.' : ''}`);
  const x = pr[0];
  let d: Mn;
  try {
    d = soucetMn(mnZUzlu(l), opacnyMn(mnZUzlu(p)));
  } catch (e) {
    if (e instanceof ChybaM) throw new ChybaV(co === 'rovnice' ? `Neznámou se tu dělí. Rovnice s neznámou ve jmenovateli jsou v tématu 2.56.` : 'Neznámou se tu dělí. Takové nerovnice tady neřešíme: neznámá smí být jen v čitateli.');
    throw e;
  }
  if (d.some((c) => (c.e[x] ?? 0) > 1)) throw new ChybaV(`To není lineární ${co}: po úpravě v ní zůstane ${x}^2 nebo vyšší mocnina. Tady řešíme jen ${co === 'rovnice' ? 'rovnice' : 'nerovnice'}, kde je neznámá nejvýš v první mocnině.`);
  return { l, p, x };
}

export const texRovnice = (r: Rovnice) => `${texV(r.l)} = ${texV(r.p)}`;

export type DruhReseni = 'jedno' | 'zadne' | 'vse';

export interface ReseniRov extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  x: string;
  druh: DruhReseni;
  /** kořen, když má rovnice právě jedno řešení */
  koren?: Zlomek;
  /** kořen v LaTeXu (desetinné číslo, když byla v zadání desetinná čísla) */
  korenTex?: string;
  /** všechny rovnice postupu jako dvojice mnohočlenů (kontrola, že úpravy byly ekvivalentní) */
  retez: [Mn, Mn][];
  rovnice: Rovnice;
}

/** Koeficienty a jmenovatelé všech členů strany. */
export function jmenovatele(u: UzelV): number[] {
  return rozloz(u).flatMap((c) => mnZUzlu(c.u).map((k) => k.k.j));
}
export const maDesetinna = (u: UzelV) => maUzel(u, (x) => x.t === 'c' && x.q.zapis === 'desetinne');
export const maZlomky = (u: UzelV) => maUzel(u, (x) => x.t === 'frac' || (x.t === 'c' && x.q.zapis === 'zlomek'));
export const maDeleni = (u: UzelV) => maUzel(u, (x) => x.t === 'o' && x.op === ':');

/** Strana rovnice vynásobená číslem N: každý člen zvlášť, zlomek s dvojčlenem v čitateli jako závorka. */
export function nasobStranu(u: UzelV, N: number): UzelV {
  const nove: Cast[] = [];
  for (const c of rozloz(u)) {
    const v = c.u;
    if (v.t === 'frac' && v.j.t === 'c' && obsahujeSoucet(v.c)) {
      const d = v.j.q.h;
      const k = zkrat(zl(N * d.j, d.c));
      if (k.j === 1 && k.c > 0) {
        const vnitrek: UzelV = { t: 'z', druh: '(', v: v.c.t === 'z' ? v.c.v : v.c };
        if (k.c === 1 && c.zn > 0 && !nove.length) nove.push(...rozloz(vnitrek.v));
        else nove.push({ zn: c.zn, u: k.c === 1 ? vnitrek : { t: 'o', op: '·', a: cisloU(k), b: vnitrek, impl: true } });
        continue;
      }
    }
    for (const cl of mnZUzlu(v)) {
      const k = zkrat(zl(cl.k.c * N * c.zn, cl.k.j));
      nove.push(castClenu({ k, e: cl.e }));
    }
    if (!mnZUzlu(v).length && !nove.length) nove.push({ zn: 1, u: cisloU(zl(0)) });
  }
  return slozSoucet(nove);
}

/** Strana s roznásobenými závorkami: členy se ještě nesčítají. */
export function roznasobStranu(u: UzelV): UzelV {
  const nove: Cast[] = [];
  for (const c of rozloz(u)) {
    if (jeHotovyClen(c.u)) {
      nove.push(c);
      continue;
    }
    for (const cl of mnZUzlu(c.u)) nove.push(castClenu({ k: zl(cl.k.c * c.zn, cl.k.j), e: cl.e }));
  }
  return slozSoucet(nove);
}

const mnStrany = (u: UzelV) => mnZUzlu(u);

/** Čísla pro zkoušku dosazením: zápis strany se dosazeným číslem a výsledkem. */
export function stranaPoDosazeni(u: UzelV, h: Hodnoty): { tex: string; hodnota: Zlomek } {
  const r = retezV(u, h);
  const zac = `${texV(u)} = `;
  const tex = r.tex.startsWith(zac) ? r.tex.slice(zac.length) : r.tex;
  return { tex, hodnota: r.vysl };
}

/** Zkouška: dosazení čísla do levé a pravé strany původní rovnice. */
export function zkouskaKrok(r: Rovnice, cislo: Zlomek, des = false, popis?: string): Krok & { plati: boolean } {
  const h: Hodnoty = { [r.x]: qZ(cislo, des) };
  const L = stranaPoDosazeni(r.l, h);
  const P = stranaPoDosazeni(r.p, h);
  const plati = L.hodnota.c * P.hodnota.j === P.hodnota.c * L.hodnota.j;
  return {
    popis: popis ?? `Zkouška: dosaď ${$(`${r.x} = ${texCislo(cislo, des)}`)} zvlášť do levé strany (L) a zvlášť do pravé strany (P) původní rovnice. Obě strany musí vyjít stejně.`,
    latex: `\\begin{gathered} L = ${L.tex} \\\\ P = ${P.tex} \\\\ ${plati ? 'L = P' : 'L \\neq P'} \\end{gathered}`,
    plati,
  };
}

/**
 * Společné první kroky rovnice i nerovnice (téma 2.54): odstranění zlomků a desetinných čísel (násobí
 * se kladným číslem), roznásobení závorek a sečtení podobných členů na každé straně zvlášť.
 * vz.rel je vztah v LaTeXu (u rovnice =), vz.rel2 vztah po sečtení, když zbudou jen čísla.
 */
export function upravStrany(R: Rovnice, vz: { slovo: 'rovnice' | 'nerovnice'; rel?: string; rel2?: (L: Mn, P: Mn) => string }) {
  const rel = vz.rel ?? '=';
  const vRov = vz.slovo === 'rovnice' ? 'rovnici' : 'nerovnici';
  const kladne = vz.slovo === 'nerovnice' ? ' Násobíš kladným číslem, a tak znak nerovnosti zůstane stejný.' : '';
  const kroky: Krok[] = [];
  const retez: [Mn, Mn][] = [];
  let l = R.l;
  let p = R.p;
  retez.push([mnStrany(l), mnStrany(p)]);
  const des = (maDesetinna(l) || maDesetinna(p)) && !maZlomky(l) && !maZlomky(p);

  // 1. zlomky a desetinná čísla
  const jm = [...new Set([...jmenovatele(l), ...jmenovatele(p)])].filter((d) => d > 1).sort((a, b) => a - b);
  if (jm.length) {
    let N = jm.reduce((a, b) => nsn(a, b), 1);
    let popis: string;
    if (des) {
      let d = 1;
      while (d % N) d *= 10;
      N = d;
      popis = `V ${vRov} jsou desetinná čísla. Vynásob obě strany číslem ${N}, pak budou všechna čísla celá. Násob každý člen na obou stranách.${kladne}`;
    } else if (!maZlomky(l) && !maZlomky(p) && (maDeleni(l) || maDeleni(p))) {
      popis = `V ${vRov} se dělí. Vynásob obě strany číslem ${N}, dělení se tím zruší. Násob každý člen na obou stranách.${kladne}`;
    } else {
      popis = `V ${vRov} jsou zlomky. Vynásob obě strany číslem ${N}${jm.length > 1 ? `, nejmenším společným násobkem jmenovatelů ${jm.join(', ')}` : ', jmenovatelem'}. Násob každý člen na obou stranách, i ten bez zlomku.${kladne}`;
      const sDvojclenem = [...rozloz(l), ...rozloz(p)].some((c) => c.u.t === 'frac' && obsahujeSoucet(c.u.c));
      if (sDvojclenem) popis += ' Čitatel, ve kterém je víc členů, dej do závorky: zlomková čára ho drží pohromadě.';
    }
    const l2 = nasobStranu(l, N);
    const p2 = nasobStranu(p, N);
    kroky.push({ popis, latex: dvaRadky([texV(l), texV(p)], [texV(l2), texV(p2)], `\\cdot ${N}`, false, [rel, rel]) });
    l = l2;
    p = p2;
    retez.push([mnStrany(l), mnStrany(p)]);
  }

  // 2. závorky
  const nehotove = (u: UzelV) => rozloz(u).some((c) => !jeHotovyClen(c.u));
  if (nehotove(l) || nehotove(p)) {
    const l2 = nehotove(l) ? roznasobStranu(l) : l;
    const p2 = nehotove(p) ? roznasobStranu(p) : p;
    const casti = [...rozloz(l), ...rozloz(p)].filter((c) => !jeHotovyClen(c.u));
    const vety: string[] = [];
    const sZavorkou = casti.filter((c) => obsahujeSoucet(c.u));
    const mocnina = (c: Cast) => maUzel(c.u, (u) => u.t === 'pow' && obsahujeSoucet(u.a));
    const holaZ = sZavorkou.filter((c) => c.u.t === 'z');
    const soucin = sZavorkou.filter((c) => c.u.t !== 'z' && !mocnina(c));
    if (soucin.length) vety.push(soucin.length > 1 ? 'Roznásob závorky: tím, co je před závorkou, vynásob každý člen v závorce.' : 'Roznásob závorku: tím, co je před závorkou, vynásob každý člen v závorce.');
    if (holaZ.some((c) => c.zn > 0)) vety.push('Když je před závorkou jen +, závorku vynech a členy opiš.');
    if (sZavorkou.some((c) => c.zn < 0)) vety.push(holaZ.some((c) => c.zn < 0) && !soucin.length ? 'Před závorkou je minus: odečítáš celou závorku, a tak změň znaménko u každého členu v závorce.' : 'Před závorkou je minus: změň znaménko u každého členu v závorce.');
    if (sZavorkou.some(mocnina)) vety.push('Druhou mocninu dvojčlenu umocni podle vzorce, nebo ji roznásob jako součin dvou závorek.');
    if (!sZavorkou.length) vety.push('Vynásob čísla v členech.');
    kroky.push({ popis: vety.join(' '), latex: dvaRadky([texV(l), texV(p)], [texV(l2), texV(p2)], '', false, [rel, rel]) });
    l = l2;
    p = p2;
    retez.push([mnStrany(l), mnStrany(p)]);
  }

  // 3. podobné členy na každé straně
  const L = mnStrany(l);
  const P = mnStrany(p);
  if (tM(L) !== texV(l) || tM(P) !== texV(p)) {
    kroky.push({ popis: 'Na každé straně zvlášť sečti podobné členy: členy s neznámou dohromady a čísla dohromady. Strany zatím nemíchej.', latex: dvaRadky([texV(l), texV(p)], [tM(L), tM(P)], '', false, [rel, vz.rel2 ? vz.rel2(L, P) : neplatiMn(L, P) ? '\\neq' : '=']) });
  }
  retez.push([L, P]);

  return { kroky, retez, L, P, des };
}

/**
 * Řešení lineární rovnice ekvivalentními úpravami. Postup: odstraň zlomky (desetinná čísla), roznásob
 * závorky, sečti podobné členy na každé straně, převeď neznámé na stranu, kde jich je víc, a čísla na
 * druhou stranu, vyděl koeficientem. Každá úprava je jeden krok: rovnice s úpravou za svislou čarou
 * a pod ní rovnice po úpravě.
 */
export function resRovnici(zapis: string | Rovnice, volby: { zkouska?: boolean } = {}): ReseniRov {
  const R = typeof zapis === 'string' ? prectiRovnici(zapis) : zapis;
  const x = R.x;
  const kroky: Krok[] = [];
  const zadaniTex = texRovnice(R);
  const u = upravStrany(R, { slovo: 'rovnice' });
  kroky.push(...u.kroky);
  const retez: [Mn, Mn][] = u.retez;
  const des = u.des;
  let L = u.L;
  let P = u.P;

  // 4. druhé mocniny, které se odečtou
  const a2 = koef(L, 2, x);
  if (!nula(a2)) {
    const t = texClen(a2, x, 2);
    const L2 = normuj([...L, clen(zl(-a2.c, a2.j), x, 2)]);
    const P2 = normuj([...P, clen(zl(-a2.c, a2.j), x, 2)]);
    kroky.push({
      popis: `Na obou stranách je stejný člen ${$(t)}. Odečti ho od obou stran: rovnice zůstane v rovnováze a bude lineární.`,
      latex: dvaRadky([tM(L), tM(P)], [tM(L2), tM(P2)], a2.c > 0 ? `-${t}` : `+${texClen(zl(-a2.c, a2.j), x, 2)}`, neplatiMn(L2, P2)),
    });
    L = L2;
    P = P2;
    retez.push([L, P]);
  }

  let a = koef(L, 1, x);
  let b = koef(L, 0, x);
  let c = koef(P, 1, x);
  let d = koef(P, 0, x);

  // neznámá jen vpravo: výměna stran
  if (nula(a) && !nula(c)) {
    kroky.push({
      popis: 'Neznámá je jen na pravé straně. Vyměň strany rovnice: když se pravá strana rovná levé, rovná se i levá pravé.',
      latex: dvaRadky([tM(L), tM(P)], [tM(P), tM(L)]),
    });
    [L, P] = [P, L];
    [a, b, c, d] = [c, d, a, b];
    retez.push([L, P]);
  }

  const konec = (druh: DruhReseni, zaverTex: string, extra: Partial<ReseniRov> = {}): ReseniRov => ({
    kroky,
    zadaniTex,
    zaverTex,
    x,
    druh,
    retez,
    rovnice: R,
    ...extra,
  });

  // stejné koeficienty: neznámá zmizí
  if (a.c * c.j === c.c * a.j) {
    if (!nula(a)) {
      const ct = texClen(c, x, 1);
      kroky.push({
        popis: c.c > 0 ? `Odečti ${$(ct)} od obou stran.` : `Přičti ${$(texClen(zl(-c.c, c.j), x, 1))} k oběma stranám.`,
        latex: `\\begin{aligned} ${tM(L)} &= ${tM(P)} ${znacka(c.c > 0 ? `-${ct}` : `+${texClen(zl(-c.c, c.j), x, 1)}`)} \\\\ ${texCislo(b)} &${b.c * d.j === d.c * b.j ? '=' : '\\neq'} ${texCislo(d)} \\end{aligned}`,
      });
      retez.push([normuj([clen(b, x, 0)]), normuj([clen(d, x, 0)])]);
    }
    if (b.c * d.j === d.c * b.j) {
      kroky.push({
        popis: `Neznámá z rovnice zmizela a zbyla rovnost ${$(`${texCislo(b)} = ${texCislo(d)}`)}, která platí vždycky. Rovnici proto splní každé číslo, které za ${$(x)} dosadíš: rovnice má nekonečně mnoho řešení.`,
      });
      if (volby.zkouska) {
        for (const t of [zl(0), zl(5)]) kroky.push(zkouskaKrok(R, t, des, `Ověř to dosazením, třeba ${$(`${x} = ${texCislo(t)}`)}:`));
      }
      return konec('vse', '\\text{Řešením je každé číslo.}');
    }
    kroky.push({
      popis: `Neznámá z rovnice zmizela a zbyla rovnost, která neplatí: ${$(`${texCislo(b)} \\neq ${texCislo(d)}`)}. Ať za ${$(x)} dosadíš jakékoli číslo, strany se nikdy nerovnají: rovnice nemá řešení.`,
    });
    return konec('zadne', '\\text{Rovnice nemá řešení.}');
  }

  // převod: neznámé na stranu, kde jich je víc (když jsou na obou stranách), čísla na druhou
  const vpravo = !nula(c) && c.c * a.j > a.c * c.j;
  if (vpravo) {
    // odečti ax, pak d
    const at = texClen(a, x, 1);
    const L2 = normuj([...L, clen(zl(-a.c, a.j), x, 1)]);
    const P2 = normuj([...P, clen(zl(-a.c, a.j), x, 1)]);
    kroky.push({
      popis: `Neznámá je na obou stranách, vpravo je jí víc. Převeď ji doprava: ${a.c > 0 ? `odečti ${$(at)} od obou stran` : `přičti ${$(texClen(zl(-a.c, a.j), x, 1))} k oběma stranám`}. Koeficient u neznámé tak zůstane kladný.`,
      latex: dvaRadky([tM(L), tM(P)], [tM(L2), tM(P2)], a.c > 0 ? `-${at}` : `+${texClen(zl(-a.c, a.j), x, 1)}`),
    });
    L = L2;
    P = P2;
    retez.push([L, P]);
    if (!nula(d)) {
      const dt = texCislo(d);
      const L3 = normuj([...L, clen(zl(-d.c, d.j), x, 0)]);
      const P3 = normuj([...P, clen(zl(-d.c, d.j), x, 0)]);
      kroky.push({
        popis: `Čísla převeď na levou stranu: ${d.c > 0 ? `odečti ${$(dt)} od obou stran` : `přičti ${$(texCislo(zl(-d.c, d.j)))} k oběma stranám`}.`,
        latex: dvaRadky([tM(L), tM(P)], [tM(L3), tM(P3)], d.c > 0 ? `-${dt}` : `+${texCislo(zl(-d.c, d.j))}`),
      });
      L = L3;
      P = P3;
      retez.push([L, P]);
    }
    [L, P] = [P, L];
  } else {
    if (!nula(c)) {
      const ct = texClen(c, x, 1);
      const L2 = normuj([...L, clen(zl(-c.c, c.j), x, 1)]);
      const P2 = normuj([...P, clen(zl(-c.c, c.j), x, 1)]);
      kroky.push({
        popis: `Neznámá je na obou stranách. Převeď ji doleva: ${c.c > 0 ? `odečti ${$(ct)} od obou stran` : `přičti ${$(texClen(zl(-c.c, c.j), x, 1))} k oběma stranám`}. Vpravo se člen s neznámou odečte.`,
        latex: dvaRadky([tM(L), tM(P)], [tM(L2), tM(P2)], c.c > 0 ? `-${ct}` : `+${texClen(zl(-c.c, c.j), x, 1)}`),
      });
      L = L2;
      P = P2;
      retez.push([L, P]);
    }
    const b2 = koef(L, 0, x);
    if (!nula(b2)) {
      const bt = texCislo(b2);
      const L3 = normuj([...L, clen(zl(-b2.c, b2.j), x, 0)]);
      const P3 = normuj([...P, clen(zl(-b2.c, b2.j), x, 0)]);
      kroky.push({
        popis: `Čísla převeď na pravou stranu: ${b2.c > 0 ? `odečti ${$(bt)} od obou stran` : `přičti ${$(texCislo(zl(-b2.c, b2.j)))} k oběma stranám`}.`,
        latex: dvaRadky([tM(L), tM(P)], [tM(L3), tM(P3)], b2.c > 0 ? `-${bt}` : `+${texCislo(zl(-b2.c, b2.j))}`),
      });
      L = L3;
      P = P3;
      retez.push([L, P]);
    }
  }

  // teď je L = kx (u výměny stran je L ve skutečnosti pravá strana)
  const k = koef(L, 1, x);
  const pravaH = koef(P, 0, x);
  const v = zDel(pravaH, k);
  const vt = texCislo(v, des);
  const radek = (lev: string, prav: string): [string, string] => (vpravo ? [prav, lev] : [lev, prav]);
  if (!(k.c === 1 && k.j === 1)) {
    const kt = texCislo(k);
    const kteZav = k.c < 0 ? `(${kt})` : kt;
    const popis =
      k.c === -1 && k.j === 1
        ? `Vynásob obě strany číslem ${$('-1')}: změní se znaménka na obou stranách.`
        : `Vyděl obě strany číslem ${$(kt)}, které je u neznámé.${v.j !== 1 && !des ? ' Výsledek nech jako zlomek v základním tvaru.' : ''}${k.c < 0 ? ' Dělíš záporným číslem, a tak se změní znaménko.' : ''}`;
    kroky.push({
      popis,
      latex: dvaRadky(radek(tM(L), tM(P)), radek(x, vt), k.c === -1 && k.j === 1 ? '\\cdot (-1)' : `: ${kteZav}`),
    });
    retez.push(vpravo ? [normuj([clen(v, x, 0)]), [{ k: zl(1), e: { [x]: 1 } }]] : [[{ k: zl(1), e: { [x]: 1 } }], normuj([clen(v, x, 0)])]);
  }
  if (vpravo) {
    kroky.push({ popis: 'Vyměň strany, ať je neznámá vlevo:', latex: dvaRadky([vt, x], [x, vt]) });
  }
  if (!kroky.length) kroky.push({ popis: 'Neznámá už je sama na levé straně: rovnice je vyřešená.' });
  if (volby.zkouska) kroky.push(zkouskaKrok(R, v, des));
  return konec('jedno', `${x} = ${vt}`, { koren: v, korenTex: vt });
}

/** Je dané číslo řešením rovnice? Rozhodne zkouška dosazením. */
export function jeKorenPostup(zapis: string, cislo: string): ReseniZobrazeni & { zadaniTex: string; zaverTex: string; plati: boolean; x: string; cisloTex: string } {
  const R = prectiRovnici(zapis);
  const p = precti(cislo);
  if (!p) throw new ChybaV(`Číslu „${cislo}“ nerozumím.`);
  const des = p.zapis === 'desetinne';
  const z = zkouskaKrok(R, p.hodnota, des, `Dosaď ${$(`${R.x} = ${texCislo(p.hodnota, des)}`)} zvlášť do levé strany (L) a zvlášť do pravé strany (P) rovnice a porovnej:`);
  const ct = texCislo(p.hodnota, des);
  return {
    kroky: [
      z,
      {
        popis: z.plati
          ? `Obě strany vyšly stejně, a tak je číslo ${$(ct)} řešením (kořenem) rovnice.`
          : `Strany vyšly různě, a tak číslo ${$(ct)} řešením rovnice není.`,
      },
    ],
    zadaniTex: texRovnice(R),
    zaverTex: z.plati ? `\\text{Ano, je to řešení: } L = P` : `\\text{Ne, není to řešení: } L \\neq P`,
    plati: z.plati,
    x: R.x,
    cisloTex: ct,
  };
}

// ---------------------------------------------------------------------------
// Vyjádření neznámé ze vzorce: obracení operací

export interface Vzorec {
  l: UzelV;
  p: UzelV;
}

/** Přečte vzorec „S = a * b“, „o = 2πr“ (velká písmena a π jsou proměnné). */
export function prectiVzorec(s: string): Vzorec {
  const casti = s.replace(/[−–]/g, '-').split('=');
  if (casti.length !== 2 || !casti[0].trim() || !casti[1].trim()) throw new ChybaV('Vzorec má mít jedno rovnítko a něco na obou stranách, třeba S = a * b.');
  const cti = (t: string) => prectiVyraz(t, { velka: true, maxMocnitel: 6, delitelJednoclen: true });
  return { l: cti(casti[0]), p: cti(casti[1]) };
}

export const texVz = (u: UzelV) => texV(u).replace(/π(?=[A-Za-z\\])/g, 'π\\,');
const promenneVz = (u: UzelV) => promenne(u);

const jeCislo = (u: UzelV): u is { t: 'c'; q: Q } => u.t === 'c';
const jeSoucet = (u: UzelV) => (u.t === 'o' && (u.op === '+' || u.op === '-')) || u.t === 'neg';
const bezZav = (u: UzelV): UzelV => (u.t === 'z' ? bezZav(u.v) : u);
const zavorkuj = (u: UzelV): UzelV => (jeSoucet(u) ? { t: 'z', druh: '(', v: bezZav(u) } : u);

/** Součin s číslem vpředu: 2S, 2(o − a), ρV. */
function krat(A: UzelV, B: UzelV): UzelV {
  A = bezZav(A);
  B = bezZav(B);
  if (jeCislo(A) && jeCislo(B)) return cisloU(zkrat(zl(A.q.h.c * B.q.h.c, A.q.h.j * B.q.h.j)));
  if (jeCislo(A) && A.q.h.c === 1 && A.q.h.j === 1) return B;
  if (jeCislo(B) && B.q.h.c === 1 && B.q.h.j === 1) return A;
  if (A.t === 'frac') {
    // zlomek krát číslo: zkrátit jmenovatel
    if (jeCislo(B) && jeCislo(A.j)) {
      const g = nsd(B.q.h.c, A.j.q.h.c);
      const k = B.q.h.c / g;
      const d = A.j.q.h.c / g;
      const cit = krat(cisloU(zl(k)), A.c);
      return d === 1 ? cit : { t: 'frac', c: cit, j: cisloU(zl(d)) };
    }
    return { t: 'frac', c: krat(B, A.c), j: A.j };
  }
  if (B.t === 'frac') return krat(B, A);
  if (jeCislo(B) && !jeCislo(A)) return krat(B, A);
  // proměnné podle abecedy: bc, ne cb
  if (A.t === 'p' && B.t === 'p' && /^[a-z]$/.test(A.jmeno + B.jmeno.slice(1)) && /^[a-z]$/.test(B.jmeno) && B.jmeno < A.jmeno) [A, B] = [B, A];
  return { t: 'o', op: '·', a: zavorkuj(A), b: zavorkuj(B), impl: true };
}

/** Podíl jako zlomek: o/(2π), (c − 20)/4. */
function deleno(A: UzelV, B: UzelV): UzelV {
  A = bezZav(A);
  B = bezZav(B);
  if (jeCislo(B) && B.q.h.c === 1 && B.q.h.j === 1) return A;
  if (B.t === 'frac') return deleno(krat(A, B.j), B.c);
  if (A.t === 'frac') return { t: 'frac', c: A.c, j: krat(A.j, B) };
  return { t: 'frac', c: A, j: B };
}

function minus(A: UzelV, B: UzelV): UzelV {
  B = bezZav(B);
  if (jeCislo(B) && B.q.h.c < 0) return { t: 'o', op: '+', a: A, b: cisloU(zl(-B.q.h.c, B.q.h.j)) };
  if (B.t === 'neg') return { t: 'o', op: '+', a: A, b: zavorkuj(B.v) };
  return { t: 'o', op: '-', a: A, b: zavorkuj(B) };
}
function plus(A: UzelV, B: UzelV): UzelV {
  B = bezZav(B);
  if (jeCislo(B) && B.q.h.c < 0) return { t: 'o', op: '-', a: A, b: cisloU(zl(-B.q.h.c, B.q.h.j)) };
  if (B.t === 'neg') return { t: 'o', op: '-', a: A, b: zavorkuj(B.v) };
  return { t: 'o', op: '+', a: A, b: zavorkuj(B) };
}
function opacne(A: UzelV): UzelV {
  A = bezZav(A);
  if (jeCislo(A)) return cisloU(zl(-A.q.h.c, A.q.h.j));
  if (A.t === 'neg') return A.v;
  return { t: 'neg', v: zavorkuj(A) };
}

export interface ReseniVz extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  /** vyjádřená neznámá: výraz z ostatních veličin */
  vyraz: UzelV;
  vyrazTex: string;
  /** text výrazu, který jde znovu přečíst (prectiVyraz s velkými písmeny) */
  vyrazText: string;
  nezname: string;
  /** všechny vzorce postupu (kontrola) */
  retez: [UzelV, UzelV][];
  /** hodnota po dosazení */
  hodnota?: Zlomek;
  hodnotaTex?: string;
}

/** Text výrazu, který jde znovu přečíst: \frac{a}{b} → (a)/(b), \cdot → *. */
export function textVyrazu(u: UzelV): string {
  switch (u.t) {
    case 'c':
      return u.q.h.j === 1 ? String(u.q.h.c) : `(${u.q.h.c}/${u.q.h.j})`;
    case 'p':
      return u.jmeno;
    case 'z':
      return `(${textVyrazu(u.v)})`;
    case 'neg':
      return `-${textVyrazu(u.v)}`;
    case 'pow':
      return `${textVyrazu(u.a)}^${u.n}`;
    case 'frac':
      return `(${textVyrazu(u.c)})/(${textVyrazu(u.j)})`;
    case 'o':
      return `${textVyrazu(u.a)} ${u.op === '·' ? '*' : u.op} ${u.b.t === 'neg' ? `(${textVyrazu(u.b)})` : textVyrazu(u.b)}`;
  }
}

/**
 * Vyjádření neznámé ze vzorce: neznámá je ve vzorci jen jednou, operace kolem ní se obracejí od vnější
 * po vnitřní (co se přičítá, odečti; čím se násobí, tím vyděl; čím se dělí, tím vynásob).
 * hodnoty: po vyjádření dosaď čísla a vypočítej neznámou.
 */
export function vzorecPostup(zapis: string, nezname: string, hodnoty?: Record<string, string>): ReseniVz {
  const V = prectiVzorec(zapis);
  const n = nezname;
  const pocet = pocetVyskytu(V.l, n) + pocetVyskytu(V.p, n);
  if (!pocet) throw new ChybaV(`Ve vzorci není veličina ${n}.`);
  if (pocet > 1) throw new ChybaV(`Veličina ${n} je ve vzorci víckrát. Tady umím vyjádřit jen veličinu, která je ve vzorci jednou.`);
  const zadaniTex = `${texVz(V.l)} = ${texVz(V.p)}`;
  const kroky: Krok[] = [];
  const retez: [UzelV, UzelV][] = [];
  let L = bezZav(V.l);
  let P = bezZav(V.p);
  retez.push([L, P]);
  const krok = (popis: string, L2: UzelV, P2: UzelV, uprava = '') => {
    L2 = bezZav(L2);
    P2 = bezZav(P2);
    kroky.push({ popis, latex: dvaRadky([texVz(L), texVz(P)], [texVz(L2), texVz(P2)], uprava) });
    L = L2;
    P = P2;
    retez.push([L, P]);
  };
  if (!pocetVyskytu(L, n)) {
    krok(`Veličina ${$(n)} je na pravé straně. Vyměň strany vzorce, ať je vlevo.`, P, L);
  }
  const cim = (u: UzelV) => (jeCislo(bezZav(u)) ? `číslem ${$(texVz(bezZav(u)))}` : `výrazem ${$(texVz(bezZav(u)))}`);
  const zav = (u: UzelV) => (jeSoucet(u) || u.t === 'o' ? `(${texVz(u)})` : texVz(u));
  for (let i = 0; i < 30; i++) {
    L = bezZav(L);
    if (L.t === 'p' && L.jmeno === n) break;
    const v = L;
    if (v.t === 'o' && (v.op === '+' || v.op === '-')) {
      const vA = pocetVyskytu(v.a, n) > 0;
      if (v.op === '+') {
        const jiny = vA ? v.b : v.a;
        krok(`Ke členu s ${$(n)} se přičítá ${$(texVz(jiny))}. Odečti ${$(texVz(jiny))} od obou stran.`, vA ? v.a : v.b, minus(P, jiny), `-${zav(jiny)}`);
      } else if (vA) {
        krok(`Od členu s ${$(n)} se odečítá ${$(texVz(v.b))}. Přičti ${$(texVz(v.b))} k oběma stranám.`, v.a, plus(P, v.b), `+${zav(v.b)}`);
      } else {
        krok(
          `Člen s ${$(n)} se odečítá. Přičti ho k oběma stranám a od obou stran odečti ${$(texVz(P))}. Neznámá pak bude sama na jedné straně, strany jen vyměň.`,
          v.b,
          minus(v.a, P),
        );
      }
      continue;
    }
    if (v.t === 'neg') {
      krok('Před výrazem s neznámou je minus. Vynásob obě strany číslem $-1$.', v.v, opacne(P), '\\cdot (-1)');
      continue;
    }
    if (v.t === 'o' && v.op === '·') {
      const vA = pocetVyskytu(v.a, n) > 0;
      const jiny = vA ? v.b : v.a;
      const pr = promenneVz(jiny).filter((p) => p !== 'π');
      const pozn = pr.length ? ` Dělit lze jen nenulovým číslem, a tak musí být ${$(`${texVz(bezZav(jiny))} \\neq 0`)}.` : '';
      krok(`Výraz s ${$(n)} se násobí ${cim(jiny)}. Vyděl obě strany ${cim(jiny)}.${pozn}`, vA ? v.a : v.b, deleno(P, jiny), `: ${zav(jiny)}`);
      continue;
    }
    if (v.t === 'frac' || (v.t === 'o' && v.op === ':')) {
      const c = v.t === 'frac' ? v.c : v.a;
      const j = v.t === 'frac' ? v.j : v.b;
      if (pocetVyskytu(c, n) > 0) {
        krok(`Výraz s ${$(n)} se dělí ${cim(j)}. Vynásob obě strany ${cim(j)}.`, c, krat(P, j), `\\cdot ${zav(j)}`);
      } else {
        krok(
          `Veličina ${$(n)} je ve jmenovateli. Vynásob obě strany výrazem ${$(texVz(j))} a pak je vyděl ${$(texVz(P))}. Nakonec vyměň strany.`,
          j,
          deleno(c, P),
        );
      }
      continue;
    }
    throw new ChybaV(`Veličinu ${n} tady neumím vyjádřit: je v mocnině nebo v jiné operaci, kterou neumím obrátit.`);
  }
  const vyraz = P;
  const vyrazTex = texVz(vyraz);
  let zaverTex = `${n} = ${vyrazTex}`;
  let hodnota: Zlomek | undefined;
  let hodnotaTex: string | undefined;
  if (hodnoty) {
    const h: Hodnoty = {};
    for (const [k, s] of Object.entries(hodnoty)) {
      const p = precti(s);
      if (!p) throw new ChybaV(`Číslu „${s}“ nerozumím.`);
      h[k] = qZ(p.hodnota, p.zapis === 'desetinne');
    }
    const des = Object.values(hodnoty).some((s) => /[,.]/.test(s));
    const r = retezV(vyraz, h);
    hodnota = r.vysl;
    hodnotaTex = des ? texCislo(r.vysl, true) : r.vysTex;
    const chain = r.tex.replace(/^.*? = /, '');
    kroky.push({ popis: `Do vyjádřeného vzorce dosaď ${Object.entries(hodnoty).map(([k, s]) => $(`${k} = ${texCislo(precti(s)!.hodnota, /[,.]/.test(s))}`)).join(', ')} a vypočítej:`, latex: `${n} = ${chain}` });
    zaverTex = `${n} = ${vyrazTex} = ${hodnotaTex}`;
  }
  if (!kroky.length) kroky.push({ popis: `Veličina ${$(n)} je už sama na levé straně.` });
  return { kroky, zadaniTex, zaverTex, vyraz, vyrazTex, vyrazText: textVyrazu(vyraz), nezname: n, retez, hodnota, hodnotaTex };
}

// ---------------------------------------------------------------------------
// Kontrola odpovědi

/** Kořen rovnice: „3“, „x = 3“, „-2/3“, „2,5“. Když nesedí, zkouška ukáže, že L ≠ P. */
export function zkontrolujKoren(rovnice: string, spravne: Zlomek, vstup: string): Hodnoceni {
  const R = prectiRovnici(rovnice);
  let s = vstup.trim().replace(/[−–]/g, '-');
  const m = s.match(/^([a-zA-Z])\s*=\s*(.*)$/);
  if (m) {
    if (m[1] !== R.x) return { stav: 'neplatne', zprava: `Neznámá v rovnici je ${R.x}. Napiš třeba ${R.x} = 3, nebo jen číslo.` };
    s = m[2];
  }
  if (/^[a-z]$/i.test(s) || /^\d.*=\s*[a-z]$/i.test(vstup.trim())) return { stav: 'neplatne', zprava: `Napiš číslo, které vyšlo, třeba ${R.x} = 3.` };
  const p = precti(s);
  if (!p) return { stav: 'neplatne', zprava: `Napiš jedno číslo, třeba ${R.x} = 3, ${R.x} = -2, ${R.x} = 2,5 nebo ${R.x} = 2/3.` };
  if (p.hodnota.c * spravne.j !== spravne.c * p.hodnota.j) {
    try {
      const z = zkouskaKrok(R, p.hodnota, p.zapis === 'desetinne');
      const h: Hodnoty = { [R.x]: qZ(p.hodnota) };
      const Lh = hodnotaV(R.l, h);
      const Ph = hodnotaV(R.p, h);
      if (!z.plati) {
        return {
          stav: 'spatne',
          zprava: `To není správně. Zkouška to prozradí: pro ${$(`${R.x} = ${texCislo(p.hodnota, p.zapis === 'desetinne')}`)} vyjde levá strana ${$(texCislo(Lh))} a pravá ${$(texCislo(Ph))}, to se nerovná. Zkus to znovu, nebo si nech poradit.`,
        };
      }
    } catch (e) {
      if (!(e instanceof ChybaV || e instanceof ChybaP)) throw e;
    }
    return { stav: 'spatne', zprava: SPATNE };
  }
  if (p.zapis === 'zlomek' && zkrat(p.hodnota).j !== p.hodnota.j) {
    return { stav: 'zkratit', zprava: p.hodnota.c % p.hodnota.j === 0 ? 'Hodnota sedí, ale vyjde celé číslo. Napiš ho bez zlomku.' : 'Hodnota sedí, ale zlomek ještě zkrať na základní tvar.' };
  }
  return { stav: 'spravne', zprava: 'Správně!' };
}

/** Body pro porovnání výrazů: různá kladná čísla, aby se nedělilo nulou. */
const BODY_VZ: Zlomek[][] = [
  [zl(2), zl(3), zl(5), zl(7), zl(11), zl(13), zl(17), zl(19)],
  [zl(3, 2), zl(7, 3), zl(4), zl(9, 5), zl(6), zl(5, 7), zl(8), zl(10)],
  [zl(12), zl(1, 3), zl(9), zl(2, 5), zl(14), zl(15), zl(3, 4), zl(21)],
];

function rovnajiSeVyrazy(a: UzelV, b: UzelV, pr: string[]): boolean | null {
  let porovnano = 0;
  for (const body of BODY_VZ) {
    const h: Hodnoty = {};
    pr.forEach((p, i) => (h[p] = qZ(body[i % body.length])));
    try {
      const x = hodnotaV(a, h);
      const y = hodnotaV(b, h);
      if (x.c * y.j !== y.c * x.j) return false;
      porovnano++;
    } catch (e) {
      if (!(e instanceof ChybaP || e instanceof ChybaV)) throw e;
    }
  }
  return porovnano >= 2 ? true : null;
}

/** Vyjádřená veličina: „s/t“, „v = s/t“, „2S/(a + c)“. Musí se rovnat správnému výrazu pro všechna čísla. */
export function zkontrolujVzorec(nezname: string, spravne: string, vstup: string, chyby: ChybaOdpovedi[] = []): Hodnoceni {
  let s = vstup.trim().replace(/[−–]/g, '-');
  const m = s.match(/^([a-zA-Zα-ω])\s*=\s*(.*)$/);
  if (m) {
    if (m[1] !== nezname) return { stav: 'neplatne', zprava: `Vyjadřuješ veličinu ${nezname}. Napiš ${nezname} = … nebo jen výraz.` };
    s = m[2];
  }
  if (!s) return { stav: 'neplatne', zprava: `Za rovnítko napiš výraz, třeba ${nezname} = s/t.` };
  let u: UzelV;
  try {
    u = prectiVyraz(s, { velka: true, maxMocnitel: 6, delitelJednoclen: true });
  } catch (e) {
    if (e instanceof ChybaV) return { stav: 'neplatne', zprava: e.message };
    throw e;
  }
  const S = prectiVyraz(spravne, { velka: true, maxMocnitel: 6, delitelJednoclen: true });
  const pu = promenneVz(u);
  if (pu.includes(nezname)) return { stav: 'spatne', zprava: `Ve výsledku nesmí být ${nezname}: veličinu ${nezname} vyjadřuješ pomocí ostatních.` };
  const ps = promenneVz(S);
  const cizi = pu.filter((p) => !ps.includes(p));
  if (cizi.length) return { stav: 'spatne', zprava: `${SPATNE} Ve výsledku nemá být ${cizi.join(' ani ')}.` };
  const pr = [...new Set([...ps, ...pu])].sort();
  const ok = rovnajiSeVyrazy(u, S, pr);
  if (ok) return { stav: 'spravne', zprava: 'Správně!' };
  for (const ch of chyby) {
    const c = prectiVyraz(ch.vyraz, { velka: true, maxMocnitel: 6, delitelJednoclen: true });
    if (rovnajiSeVyrazy(u, c, pr)) return { stav: 'spatne', zprava: ch.zprava };
  }
  return { stav: 'spatne', zprava: `${SPATNE} Zkouška ti poradí: zvol čísla pro ostatní veličiny, vypočítej podle svého výsledku ${nezname} a dosaď všechno do původního vzorce. Musí platit.` };
}

/** Náhled zápisu kořene pro pole odpovědi. */
export function nahledKoren(s: string, x = 'x'): string | null {
  let t = s.trim().replace(/[−–]/g, '-');
  const m = t.match(/^([a-zA-Z])\s*=\s*(.*)$/);
  if (m) {
    x = m[1];
    t = m[2];
  }
  const p = precti(t);
  if (!p) return null;
  return `${x} = ${p.zapis === 'desetinne' ? texCislo(p.hodnota, true) : p.zapis === 'smisene' ? t.replace(/\s+/, '\\,') : texCislo(p.hodnota)}`;
}

/** Náhled vyjádřené veličiny. */
export function nahledVzorec(s: string, n?: string): string | null {
  let t = s.trim();
  const m = t.match(/^([a-zA-Zα-ω])\s*=\s*(.*)$/);
  if (m) {
    n = m[1];
    t = m[2];
  }
  try {
    const u = prectiVyraz(t, { velka: true, maxMocnitel: 6, delitelJednoclen: true });
    return n ? `${n} = ${texVz(u)}` : texVz(u);
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Zadání pro řešený příklad ve výkladu

export type ZadaniRov =
  /** řešení rovnice, např. {{ typ: 'rovnice', zapis: '4(x + 1) = 3x + 7', zkouska: true }} */
  | { typ: 'rovnice'; zapis: string; zkouska?: boolean }
  /** je číslo řešením? např. {{ typ: 'jeKoren', zapis: '2x + 1 = 7', cislo: '3' }} */
  | { typ: 'jeKoren'; zapis: string; cislo: string }
  /** vyjádření neznámé ze vzorce, např. {{ typ: 'vzorec', zapis: 'o = 2(a + b)', nezname: 'b', hodnoty: { o: '30', a: '6' } }} */
  | { typ: 'vzorec'; zapis: string; nezname: string; hodnoty?: Record<string, string> }
  /** rovnice z vah, např. {{ typ: 'vahy', v: { l: { x: 3, c: 1 }, p: { x: 1, c: 7 } } }} */
  | { typ: 'vahy'; v: VahyZadani; zkouska?: boolean };

export function resRov(z: ZadaniRov): { r: ReseniZobrazeni & { zadaniTex: string }; titulek: string[] } {
  switch (z.typ) {
    case 'rovnice': {
      const r = resRovnici(z.zapis, { zkouska: z.zkouska });
      return { r, titulek: ['', r.zadaniTex] };
    }
    case 'jeKoren': {
      const r = jeKorenPostup(z.zapis, z.cislo);
      return { r, titulek: ['je ', `${r.x} = ${r.cisloTex}`, ' řešením rovnice ', r.zadaniTex, '?'] };
    }
    case 'vahy': {
      const r = vahyPostup(z.v);
      if (z.zkouska) r.kroky.push(zkouskaKrok(r.rovnice, r.koren!));
      return { r, titulek: ['rovnice z vah'] };
    }
    case 'vzorec': {
      const r = vzorecPostup(z.zapis, z.nezname, z.hodnoty);
      if (z.hodnoty) {
        const pro = Object.entries(z.hodnoty)
          .map(([k, v]) => `${k} = ${texCislo(precti(v)!.hodnota, /[,.]/.test(v))}`)
          .join(',\\ ');
        return { r, titulek: ['vyjádři ', z.nezname, ' ze vzorce ', r.zadaniTex, ' a vypočítej pro ', pro] };
      }
      return { r, titulek: ['vyjádři ', z.nezname, ' ze vzorce ', r.zadaniTex] };
    }
  }
}
