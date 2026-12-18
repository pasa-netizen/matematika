// Generátor příkladů k tématu 2.23 (kruh a kružnice). Úrovně odpovídají metodické podpoře
// RVP ZV 2025:
//   Na začátku: „Využívá základní pojmy popisující vlastnosti kruhu a kružnice (poloměr, průměr,
//     střed).“ (MAT-MAT-003-ZV9-007): kruh × kružnice, poloměr, průměr, tětiva, převod poloměr ↔
//     průměr, odhad délky kružnice (něco přes trojnásobek průměru), délka kružnice z průměru;
//   Na cestě: „Vypočítá obvod a obsah kruhu.“ (MAT-MAT-002-ZV9-005): z poloměru i průměru,
//     desetinná čísla, π ≐ 3,14 i 22/7, převody jednotek, půlkruh a čtvrtkruh;
//   Splněno: „Řeší úlohy včetně úloh z reálného světa, které zahrnují výpočet obvodu kruhu (délku
//     kružnice) a obsah kruhu, je-li dán průměr či poloměr a naopak.“: poloměr a průměr z délky
//     kružnice nebo obsahu, mezikruží, kolo a otáčky, pastva na provaze, záhon, ubrus, bazén,
//     studna, ručička hodin, atletická dráha, odpad z plechu, pizza.
// Slovní úlohy vycházejí z přehledu G. Stejskalové pro 8. ročník (kolo a otáčky, kráva na
// provaze, obdélník bez půlkruhu) a z ilustrativní úlohy RVP (r = 7 cm, π ≐ 22/7).
// Správná odpověď je přesně ta, která vyjde s předepsaným π; typické chybné odpovědi (průměr
// místo poloměru, zapomenutá dvojka, obvod místo obsahu, π z kalkulačky) dostanou radu.

import type { Krok } from './zlomky.ts';
import { delR, kratR, minusR, plusR, r, rozvoj, strR, texR, textR, type R } from './mocniny-deseti.ts';
import { jednotka, zaokrouhli } from './jednotky.ts';
import { castKruhuPostup, koloPostup, kruhPostup, mezikruziPostup, naMist, piInfo, prectiK, zalomK, type ObrazekKruhu, type Pi, type Velicina, type VolbyK } from './kruh.ts';
import type { ReseniT } from './telesa.ts';
import type { Odpoved, Priklad, RadaOdpovedi, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;
type Gen = (rr: Rng, id: string, u: Uroven) => Priklad;

// ---------------------------------------------------------------------------
// Pomocné funkce

/** Číslo n/10^d jako zápis do zadání: „2,5“. */
const zd = (n: number, d = 0) => textR(r(n, 10 ** d));
const T = (j: string) => jednotka(j).tex;
const num = (x: R) => Number(x.c) / Number(x.j);
const D = (s: string, j?: string) => prectiK(s, j);
const Sx = (s: string, j?: string) => prectiK(s, j, 'obsah');

const rovna = (a: R, b: R) => a.c === b.c && a.j === b.j;
const maMist = (x: R, d: number) => {
  const v = rozvoj(x);
  return !!v && v.des.length <= d;
};

/** Pokyn k π a zaokrouhlení. */
function pokynPi(p: Pi, zaokrouhlit: boolean, mist = 2): string {
  const pi = p === '22/7' ? 'Počítej s $\\pi \\doteq \\frac{22}{7}$.' : p === 'kalkulacka' ? 'Počítej s π z kalkulačky.' : 'Počítej s $\\pi \\doteq 3{,}14$.';
  return zaokrouhlit ? `${pi} Výsledek zaokrouhli ${naMist(mist)}.` : pi;
}

/** Je potřeba zaokrouhlovat? (výsledek s předepsaným π nemá nejvýš mist desetinných míst) */
const zaokr = (k: R, p: Pi, mist = 2) => p === 'kalkulacka' || !maMist(kratR(k, piInfo(p).x), mist);

/**
 * Rady k typickým chybám: hodnoty v jednotce výsledku. Hodnota stejná jako správná se vynechá.
 * Tolerance pokryje zaokrouhlení chybného výsledku na setiny.
 */
function rady(spravne: R, kandidati: [R | null | undefined, string, number?][]): RadaOdpovedi[] {
  const out: RadaOdpovedi[] = [];
  for (const [x, zprava, tol = 0.0051] of kandidati) {
    if (!x) continue;
    if (Math.abs(num(x) - num(spravne)) <= tol * 2) continue;
    out.push({ hodnota: strR(zaokrouhli(x, 4)), zprava, tolerance: String(Math.max(0.0001, Math.round(tol * 10000) / 10000)) });
  }
  return out;
}

const RADA_PI = 'Skoro. Počítal/a jsi ale asi s jinou hodnotou π. V téhle úloze dosaď za π číslo ze zadání.';

/** Rada k π z kalkulačky (nebo jinému π): hodnota a tolerance podle rozdílu od správné odpovědi. */
function radaPi(spravne: R, jine: R): [R, string, number] | null {
  const rozdil = Math.abs(num(spravne) - num(jine));
  if (rozdil < 0.004) return null;
  return [jine, RADA_PI, Math.min(0.051, rozdil / 2.5)];
}

function odpV(res: ReseniT, rd: RadaOdpovedi[] = []): Odpoved {
  const j = jednotka(res.jednotka!);
  return { typ: 'velicina', hodnota: strR(res.vysl), jednotka: j.id, tex: `${texR(res.vysl)}\\ ${j.tex}`, rady: rd.length ? rd : undefined };
}

function priklad(id: string, u: Uroven, res: ReseniT, pokyn: string, zobrazeniTex: string, napoveda: string, obrazek: ObrazekKruhu | undefined, rd: RadaOdpovedi[] = []): Priklad {
  return { id, uroven: u, pokyn, zadaniTex: res.zadaniTex, zobrazeniTex, odpoved: odpV(res, rd), reseni: [{ reseni: res }], jednotka: jednotka(res.jednotka!).text, obrazekKruh: obrazek, napoveda };
}

function slovniP(id: string, u: Uroven, text: string, casti: { nadpis?: string; reseni: ReseniT }[], napoveda: string, obrazek?: ObrazekKruhu, rd: RadaOdpovedi[] = [], odpoved?: { o: Odpoved; jednotka?: string }): Priklad {
  const posl = casti[casti.length - 1].reseni;
  return {
    id,
    uroven: u,
    slovni: text,
    zadaniTex: posl.zadaniTex,
    odpoved: odpoved?.o ?? odpV(posl, rd),
    reseni: casti,
    jednotka: odpoved ? odpoved.jednotka : jednotka(posl.jednotka!).text,
    obrazekKruh: obrazek,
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

/** Vlastní řešení (bez knihovního postupu): kroky zalomené jako v knihovně. */
function vlastni(kroky: Krok[], zaverTex: string, vysl: R, j: string | null, zadaniTex = ''): ReseniT {
  return { kroky: kroky.map((k) => (k.latex ? { ...k, latex: zalomK(k.latex) } : k)), zadaniTex, zaverTex, vysl, jednotka: j, priblizne: true };
}

/** Údaj do zobrazení: „r = 2{,}5\ \text{cm}“. */
const U = (jm: string, x: string, j: string) => `${jm} = ${x.replace(',', '{,}')}\\ ${T(j)}`;
const OTAZKA: Record<Velicina, string> = { r: 'r = \\;?', d: 'd = \\;?', o: 'o = \\;?', S: 'S = \\;?' };

/** Kruh: výpočet s radami k typickým chybám. */
function kruhPriklad(id: string, u: Uroven, dano: Velicina, x: string, j: string, hledam: Velicina, p: Pi, vol: { na?: string; obr?: ObrazekKruhu; napoveda: string; pokynNavic?: string }): Priklad {
  const X = dano === 'S' ? Sx(x, j) : D(x, j);
  const volby: VolbyK = { pi: p, na: vol.na };
  const res = kruhPostup(dano, X, hledam, volby);
  const jine = kruhPostup(dano, X, hledam, { pi: 'kalkulacka', na: vol.na, mist: 4 }).vysl;
  const kandidati: [R | null | undefined, string, number?][] = [];
  const xx = X.x;
  const P = piInfo(p);
  const naJ = (y: R, druh: 'delka' | 'obsah') => {
    // hodnota v jednotce zadání → v jednotce výsledku
    if (!vol.na) return y;
    const z = jednotka(druh === 'obsah' ? `${j}2` : j);
    const c = jednotka(vol.na);
    return r(y.c * z.f.c * c.f.j, y.j * z.f.j * c.f.c);
  };
  if (hledam === 'S' && (dano === 'r' || dano === 'd')) {
    const rr = dano === 'r' ? xx : delR(xx, r(2));
    if (dano === 'd') kandidati.push([naJ(kratR(P.x, kratR(xx, xx)), 'obsah'), 'Do vzorce $S = \\pi \\cdot r^2$ patří poloměr, ne průměr. Poloměr je polovina průměru.']);
    kandidati.push([naJ(kratR(P.dva, rr), 'obsah'), 'To je délka kružnice $2 \\cdot \\pi \\cdot r$. Obsah kruhu je $\\pi \\cdot r^2$: poloměr krát poloměr, ne krát dvě.']);
    kandidati.push([naJ(kratR(kratR(P.x, rr), kratR(P.x, rr)), 'obsah'), 'Na druhou je jen poloměr, π ne: $S = \\pi \\cdot r \\cdot r$.']);
  }
  if (hledam === 'o' && (dano === 'r' || dano === 'd')) {
    const rr = dano === 'r' ? xx : delR(xx, r(2));
    if (dano === 'r') kandidati.push([naJ(kratR(P.x, rr), 'delka'), 'Délka kružnice je $2 \\cdot \\pi \\cdot r$ (nebo $\\pi \\cdot d$). Nezapomněl/a jsi na dvojku?']);
    else kandidati.push([naJ(kratR(P.dva, xx), 'delka'), 'Vzorec $2 \\cdot \\pi \\cdot r$ je s poloměrem. S průměrem je délka kružnice $o = \\pi \\cdot d$.']);
    kandidati.push([naJ(kratR(P.x, kratR(rr, rr)), 'delka'), 'To je obsah kruhu $\\pi \\cdot r^2$. Délka kružnice je $2 \\cdot \\pi \\cdot r$.']);
  }
  if (hledam === 'r' && dano === 'o') kandidati.push([delR(xx, P.x), 'To je průměr: $d = o : \\pi$. Poloměr je jeho polovina.']);
  if (hledam === 'r' && dano === 'S') kandidati.push([delR(xx, P.x), 'To je $r^2$, druhá mocnina poloměru. Poloměr je její druhá odmocnina.']);
  if (hledam === 'd' && dano === 'o') kandidati.push([delR(xx, P.dva), 'To je poloměr. Průměr je dvakrát delší: $d = o : \\pi$.']);
  if (hledam === 'r' && dano === 'd') kandidati.push([kratR(xx, r(2)), 'Poloměr je polovina průměru, ne dvojnásobek.']);
  if (hledam === 'd' && dano === 'r') kandidati.push([delR(xx, r(2)), 'Průměr je dvakrát delší než poloměr, ne poloviční.']);
  if (p !== 'kalkulacka' && (dano === 'o' || dano === 'S' || hledam === 'o' || hledam === 'S')) {
    const rp = radaPi(res.vysl, jine);
    if (rp) kandidati.push(rp);
  }
  const presne = kruhPostup(dano, X, hledam, { pi: p, na: vol.na, mist: 12 }).vysl;
  const zaokrouhlit = p === 'kalkulacka' || presne.c !== res.vysl.c || presne.j !== res.vysl.j;
  const pokyn = [vol.pokynNavic ?? '', dano === 'o' || dano === 'S' || hledam === 'o' || hledam === 'S' ? pokynPi(p, zaokrouhlit) : ''].filter(Boolean).join(' ');
  const zob = `${U(dano, x, dano === 'S' ? `${j}2` : j)},\\quad ${OTAZKA[hledam]}`;
  return priklad(id, u, res, pokyn, zob, vol.napoveda, vol.obr ?? obrazekPro(dano, x, j, hledam), rady(res.vysl, kandidati));
}

function obrazekPro(dano: Velicina, x: string, j: string, hledam: Velicina): ObrazekKruhu {
  const lab = (v: Velicina) => (v === dano ? `${v} = ${x} ${v === 'S' ? jednotka(`${j}2`).text : jednotka(j).text}` : v === hledam ? `${v} = ?` : undefined);
  const o: ObrazekKruhu = { druh: 'kruh', stred: true, r: lab('r'), d: lab('d'), o: lab('o'), S: lab('S') };
  if (!o.r && !o.d) o.r = 'r';
  return o;
}

const NAP_O = 'Délka kružnice je $o = 2 \\cdot \\pi \\cdot r = \\pi \\cdot d$.';
const NAP_S = 'Obsah kruhu je $S = \\pi \\cdot r^2$. Když znáš průměr, vyděl ho nejdřív dvěma.';


// ---------------------------------------------------------------------------
// Na začátku

const POJMY: { co: 'r' | 'd' | 'tetiva'; moznost: number; vysvetleni: string }[] = [
  { co: 'r', moznost: 0, vysvetleni: 'Úsečka vede ze středu na kružnici. Je to poloměr. Všechny poloměry jedné kružnice jsou stejně dlouhé.' },
  { co: 'd', moznost: 1, vysvetleni: 'Úsečka spojuje dva body kružnice a prochází středem. Je to průměr, nejdelší tětiva. Průměr je dvakrát delší než poloměr.' },
  { co: 'tetiva', moznost: 2, vysvetleni: 'Úsečka spojuje dva body kružnice, ale neprochází středem. Je to tětiva. Je kratší než průměr.' },
];
const MOZNOSTI_POJMY = ['poloměr', 'průměr', 'tětiva'];

const KRUH_KRUZNICE: { text: string; kruh: boolean; proc: string }[] = [
  { text: 'Krajka našitá po okraji kulatého ubrusu', kruh: false, proc: 'Krajka je jen čára po okraji, body ve stejné vzdálenosti od středu. To je kružnice.' },
  { text: 'Kulatý ubrus', kruh: true, proc: 'Ubrus je celá plocha i s vnitřkem. To je kruh.' },
  { text: 'Obruč na cvičení', kruh: false, proc: 'Obruč je jen okraj, uvnitř je prázdno. Má tvar kružnice.' },
  { text: 'Plocha, kterou spase koza uvázaná ke kolíku', kruh: true, proc: 'Koza se dostane do všech míst, která mají od kolíku vzdálenost nejvýš délku provazu. To je kruh.' },
  { text: 'Stopa, kterou nechá na papíře hrot kružítka', kruh: false, proc: 'Kružítko kreslí čáru, jejíž body mají od středu stejnou vzdálenost. To je kružnice.' },
  { text: 'Tác na pití', kruh: true, proc: 'Tác je plocha, na kterou se dá něco položit. Má tvar kruhu.' },
];

function pojmy(rr: Rng, id: string, u: Uroven): Priklad {
  if (rr.dalsi() < 0.4) {
    const q = rr.vyber(KRUH_KRUZNICE);
    const spravne = q.kruh ? 0 : 1;
    const moz = ['kruh', 'kružnice'];
    return {
      id,
      uroven: u,
      slovni: `${q.text}: má tvar kruhu, nebo kružnice?`,
      zadaniTex: '',
      odpoved: { typ: 'volba', moznosti: moz, spravne },
      reseni: [
        {
          reseni: {
            kroky: [{ popis: 'Kružnice je jen čára: všechny body, které mají od středu stejnou vzdálenost. Kruh je kružnice i se vším, co je uvnitř.' }, { popis: q.proc }],
            zadaniTex: '',
            zaverTex: `\\text{${moz[spravne]}}`,
          },
        },
      ],
      obrazekKruh: { druh: q.kruh ? 'kruh' : 'kruznice', stred: true },
      napoveda: 'Kružnice je čára (okraj), kruh je plocha i s okrajem.',
    };
  }
  const q = rr.vyber(POJMY);
  const obr: ObrazekKruhu = { druh: 'kruznice', stred: true };
  if (q.co === 'r') obr.r = 'x';
  else if (q.co === 'd') obr.d = 'x';
  else obr.tetiva = 'x';
  return {
    id,
    uroven: u,
    pokyn: 'Jak se jmenuje úsečka $x$? S je střed kružnice.',
    zadaniTex: '',
    zobrazeniTex: '',
    odpoved: { typ: 'volba', moznosti: MOZNOSTI_POJMY, spravne: q.moznost },
    reseni: [{ reseni: { kroky: [{ popis: q.vysvetleni }], zadaniTex: '', zaverTex: `\\text{${MOZNOSTI_POJMY[q.moznost]}}` } }],
    obrazekKruh: obr,
    napoveda: 'Poloměr vede ze středu na kružnici. Průměr prochází středem od kraje ke kraji. Tětiva spojuje dva body kružnice.',
  };
}

function prumer(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'mm', 'm', 'dm']);
  const zr = rr.dalsi() < 0.5;
  const n = rr.dalsi() < 0.6 ? rr.cislo(2, 40) : rr.cislo(11, 99);
  const x = zr ? zd(n, n > 40 ? 1 : 0) : zd(2 * n, n > 40 ? 1 : 0);
  return kruhPriklad(id, u, zr ? 'r' : 'd', x, j, zr ? 'd' : 'r', '3,14', {
    napoveda: 'Průměr je dvakrát delší než poloměr: $d = 2 \\cdot r$, $r = d : 2$.',
    pokynNavic: zr ? 'Poloměr kruhu znáš. Jaký je jeho průměr?' : 'Průměr kruhu znáš. Jaký je jeho poloměr?',
    obr: zr ? { druh: 'kruh', stred: true, r: `r = ${x} ${jednotka(j).text}`, d: 'd = ?' } : { druh: 'kruh', stred: true, d: `d = ${x} ${jednotka(j).text}`, r: 'r = ?' },
  });
}

const PREDMETY: [string, number, string][] = [
  ['Talíř má průměr', 24, 'cm'],
  ['Kolo dětského kola má průměr', 40, 'cm'],
  ['Hodiny na zdi mají průměr', 30, 'cm'],
  ['Kruhový bazén má průměr', 4, 'm'],
  ['Plechovka má průměr', 10, 'cm'],
  ['Obruč má průměr', 80, 'cm'],
  ['Kruhový záhon má průměr', 3, 'm'],
];

/** Odhad: délka kružnice je o něco víc než trojnásobek průměru. */
function odhad(rr: Rng, id: string, u: Uroven): Priklad {
  const [text, d, j] = rr.vyber(PREDMETY);
  const o = kratR(r(d), r(314, 100));
  const spravne = Math.round(num(o));
  const moz = [`asi ${2 * d} ${j}`, `asi ${spravne} ${j}`, `asi ${6 * d} ${j}`, `asi ${d * d} ${j}`];
  // pořadí možností podle čísla
  const serazene = moz.map((m, i) => [m, [2 * d, spravne, 6 * d, d * d][i]] as [string, number]).filter((x, i, a) => a.findIndex((y) => y[1] === x[1]) === i).sort((a, b) => a[1] - b[1]);
  const texty = serazene.map((x) => x[0]);
  return {
    id,
    uroven: u,
    slovni: `${text} ${d} ${j}. Jak dlouhý je asi jeho okraj (délka kružnice)? Vyber odhad bez počítání na kalkulačce.`,
    zadaniTex: '',
    odpoved: { typ: 'volba', moznosti: texty, spravne: texty.indexOf(`asi ${spravne} ${j}`) },
    reseni: [
      {
        reseni: {
          kroky: [
            { popis: 'Délka každé kružnice je π krát průměr. Číslo π je o něco víc než 3, takže okraj je o něco delší než trojnásobek průměru:', latex: `3 \\cdot ${d} = ${3 * d}` },
            { popis: `Přesněji s $\\pi \\doteq 3{,}14$:`, latex: `o \\doteq 3{,}14 \\cdot ${d} = ${texR(o)}` },
          ],
          zadaniTex: '',
          zaverTex: `\\text{asi ${spravne} ${j}}`,
        },
      },
    ],
    obrazekKruh: { druh: 'kruh', stred: true, d: `d = ${d} ${j}`, o: 'o = ?' },
    napoveda: 'Okraj kruhu je o něco delší než trojnásobek průměru (π je asi 3,14).',
  };
}

/** Délka kružnice z průměru, celá čísla. */
function obvodD(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'm', 'dm']);
  const d = rr.cislo(2, 30);
  return kruhPriklad(id, u, 'd', String(d), j, 'o', '3,14', { napoveda: 'Délka kružnice je π krát průměr: $o = \\pi \\cdot d \\doteq 3{,}14 \\cdot d$.' });
}

// ---------------------------------------------------------------------------
// Na cestě

/** Poloměr nebo průměr: celé číslo, nebo s jedním desetinným místem; u 22/7 násobek 7. */
function rozmer(rr: Rng, p: Pi): string {
  if (p === '22/7') return String(7 * rr.cislo(1, 6));
  return rr.dalsi() < 0.6 ? String(rr.cislo(2, 25)) : zd(rr.cislo(11, 99), 1);
}

function obvod(rr: Rng, id: string, u: Uroven): Priklad {
  const p: Pi = rr.dalsi() < 0.2 ? '22/7' : '3,14';
  const dano = rr.dalsi() < 0.55 ? 'r' : 'd';
  return kruhPriklad(id, u, dano, rozmer(rr, p), rr.vyber(['cm', 'm', 'mm', 'dm']), 'o', p, { napoveda: NAP_O });
}

function obsah(rr: Rng, id: string, u: Uroven): Priklad {
  const p: Pi = rr.dalsi() < 0.2 ? '22/7' : '3,14';
  const dano = rr.dalsi() < 0.55 ? 'r' : 'd';
  let x = rozmer(rr, p);
  if (dano === 'd' && p === '22/7') x = String(14 * rr.cislo(1, 4));
  return kruhPriklad(id, u, dano, x, rr.vyber(['cm', 'm', 'dm']), 'S', p, { napoveda: NAP_S });
}

/** Výsledek v jiné jednotce: délka kružnice v metrech, obsah v dm² nebo m². */
function jednotkyP(rr: Rng, id: string, u: Uroven): Priklad {
  const typ = rr.vyber(['o-m', 'S-dm2', 'S-m2', 'o-cm'] as const);
  if (typ === 'o-m') {
    const rr2 = rr.cislo(10, 90);
    return kruhPriklad(id, u, 'r', String(rr2), 'cm', 'o', '3,14', { na: 'm', napoveda: `${NAP_O} Výsledek převeď na metry: $1\\ \\text{m} = 100\\ \\text{cm}$.`, pokynNavic: 'Výsledek napiš v metrech.' });
  }
  if (typ === 'o-cm') {
    const d = zd(rr.cislo(2, 15), 1);
    return kruhPriklad(id, u, 'd', d, 'dm', 'o', '3,14', { na: 'cm', napoveda: `${NAP_O} Výsledek převeď na centimetry: $1\\ \\text{dm} = 10\\ \\text{cm}$.`, pokynNavic: 'Výsledek napiš v centimetrech.' });
  }
  if (typ === 'S-dm2') {
    const rx = rr.cislo(2, 20) * 5;
    return kruhPriklad(id, u, 'r', String(rx), 'cm', 'S', '3,14', { na: 'dm2', napoveda: `${NAP_S} Výsledek převeď na dm²: $1\\ \\text{dm}^2 = 100\\ \\text{cm}^2$.`, pokynNavic: 'Výsledek napiš v dm².' });
  }
  const d = rr.cislo(4, 30) * 10;
  return kruhPriklad(id, u, 'd', String(d), 'cm', 'S', '3,14', { na: 'm2', napoveda: `${NAP_S} Výsledek převeď na m²: $1\\ \\text{m}^2 = 10\\,000\\ \\text{cm}^2$.`, pokynNavic: 'Výsledek napiš v m².' });
}

/** Půlkruh nebo čtvrtkruh: obsah nebo obvod. */
function cast(rr: Rng, id: string, u: Uroven): Priklad {
  const dil = rr.dalsi() < 0.6 ? 2 : 4;
  const hledam = rr.dalsi() < 0.55 ? 'S' : 'o';
  const dano = dil === 2 && rr.dalsi() < 0.4 ? 'd' : 'r';
  const j = rr.vyber(['cm', 'm', 'dm']);
  const n = dano === 'd' ? 2 * rr.cislo(2, 15) : rr.cislo(2, 20);
  const X = D(String(n), j);
  const res = castKruhuPostup(dil, dano, X, hledam);
  const jine = castKruhuPostup(dil, dano, X, hledam, { pi: 'kalkulacka', mist: 4 }).vysl;
  const rx = dano === 'd' ? r(n, 2) : r(n);
  const P = piInfo('3,14');
  const kand: [R | null | undefined, string, number?][] = [];
  if (hledam === 'S') {
    kand.push([kratR(P.x, kratR(rx, rx)), `To je obsah celého kruhu. ${dil === 2 ? 'Půlkruh je jeho polovina' : 'Čtvrtkruh je jeho čtvrtina'}.`]);
    if (dano === 'd') kand.push([delR(kratR(P.x, r(n * n)), r(dil)), 'Do vzorce patří poloměr, ne průměr. Poloměr je polovina průměru.']);
  } else {
    kand.push([delR(kratR(P.dva, rx), r(dil)), `To je jen oblouk. K obvodu patří i ${dil === 2 ? 'průměr' : 'dva poloměry'}, rovná část hranice.`]);
    kand.push([kratR(P.dva, rx), 'To je délka celé kružnice. Spočítej jen oblouk a přičti rovnou část hranice.']);
  }
  const rp = radaPi(res.vysl, jine);
  if (rp) kand.push(rp);
  const nazev = dil === 2 ? 'půlkruhu' : 'čtvrtkruhu';
  const lab = `${dano} = ${n} ${jednotka(j).text}`;
  return priklad(
    id,
    u,
    res,
    `Vypočítej ${hledam === 'S' ? 'obsah' : 'obvod'} ${nazev}. ${pokynPi('3,14', !rovna(castKruhuPostup(dil, dano, X, hledam, { mist: 12 }).vysl, res.vysl))}`,
    `${U(dano, String(n), j)},\\quad ${hledam === 'S' ? 'S' : 'o'} = \\;?`,
    hledam === 'S' ? `Obsah ${nazev} je ${dil === 2 ? 'polovina' : 'čtvrtina'} obsahu kruhu: $\\pi \\cdot r^2 : ${dil}$.` : `Obvod ${nazev} je oblouk (${dil === 2 ? 'polovina' : 'čtvrtina'} kružnice) a ${dil === 2 ? 'průměr' : 'dva poloměry'}.`,
    { druh: dil === 2 ? 'pulkruh' : 'ctvrtkruh', r: dano === 'r' ? lab : undefined, d: dano === 'd' ? lab : undefined, S: hledam === 'S' ? 'S = ?' : undefined, o: hledam === 'o' ? 'o = ?' : undefined },
    rady(res.vysl, kand),
  );
}

// ---------------------------------------------------------------------------
// Splněno

/** Poloměr nebo průměr z délky kružnice nebo obsahu (vyjde přesně s π ≐ 3,14). */
function zpet(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'm', 'dm']);
  const zObsahu = rr.dalsi() < 0.45;
  const hledam: Velicina = rr.dalsi() < 0.5 ? 'r' : 'd';
  const rx = rr.dalsi() < 0.7 ? r(rr.cislo(2, 20)) : r(rr.cislo(5, 45), 10);
  const P = piInfo('3,14');
  const x = zObsahu ? kratR(P.x, kratR(rx, rx)) : kratR(P.dva, rx);
  return kruhPriklad(id, u, zObsahu ? 'S' : 'o', textR(x).replace(/ /g, ''), j, hledam, '3,14', {
    napoveda: zObsahu ? 'Obsah vyděl číslem π, dostaneš $r^2$. Poloměr je druhá odmocnina.' : 'Délka kružnice je $o = 2 \\cdot \\pi \\cdot r$. Poloměr: $r = o : (2\\pi)$, průměr: $d = o : \\pi$.',
    pokynNavic: zObsahu ? `Kruh má obsah ${textR(x)} ${jednotka(`${j}2`).text}. Jaký má ${hledam === 'r' ? 'poloměr' : 'průměr'}?` : `Kružnice je dlouhá ${textR(x)} ${jednotka(j).text}. Jaký má ${hledam === 'r' ? 'poloměr' : 'průměr'}?`,
  });
}

function mezikruzi(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'm', 'mm']);
  const rv = rr.cislo(2, 12);
  const Rv = rv + rr.cislo(1, 8);
  const prumery = rr.dalsi() < 0.35;
  const [a, b] = prumery ? [2 * Rv, 2 * rv] : [Rv, rv];
  const res = mezikruziPostup(D(String(a), j), D(String(b), j), prumery);
  const jine = mezikruziPostup(D(String(a), j), D(String(b), j), prumery, { pi: 'kalkulacka', mist: 4 }).vysl;
  const P = piInfo('3,14');
  const kand: [R | null | undefined, string, number?][] = [
    [kratR(P.x, r((Rv - rv) * (Rv - rv))), 'Pozor: $(R - r)^2$ není $R^2 - r^2$. Spočítej obsah velkého kruhu a odečti obsah malého.'],
    [kratR(P.x, r(Rv * Rv)), 'To je obsah celého velkého kruhu. Odečti od něj obsah malého kruhu.'],
  ];
  if (prumery) kand.push([kratR(P.x, r(a * a - b * b)), 'Do vzorce patří poloměry, ne průměry. Oba průměry vyděl dvěma.']);
  const rp = radaPi(res.vysl, jine);
  if (rp) kand.push(rp);
  const ctx = rr.vyber([
    `Podložka má tvar mezikruží s ${prumery ? 'vnějším průměrem' : 'vnějším poloměrem'} ${a} ${jednotka(j).text} a ${prumery ? 'vnitřním průměrem' : 'vnitřním poloměrem'} ${b} ${jednotka(j).text}. Jaký má obsah?`,
    `Vypočítej obsah mezikruží: ${prumery ? 'vnější průměr' : 'vnější poloměr'} je ${a} ${jednotka(j).text}, ${prumery ? 'vnitřní průměr' : 'vnitřní poloměr'} ${b} ${jednotka(j).text}.`,
  ]);
  return priklad(
    id,
    u,
    res,
    `${ctx} ${pokynPi('3,14', zaokr(r(Rv * Rv - rv * rv), '3,14'))}`,
    `${U(prumery ? 'D' : 'R', String(a), j)},\\quad ${U(prumery ? 'd' : 'r', String(b), j)},\\quad S = \\;?`,
    'Mezikruží je velký kruh bez malého: $S = \\pi \\cdot R^2 - \\pi \\cdot r^2 = \\pi \\cdot (R^2 - r^2)$.',
    { druh: 'mezikruzi', R: `${prumery ? 'D' : 'R'} = ${a} ${jednotka(j).text}`, r: `${prumery ? 'd' : 'r'} = ${b} ${jednotka(j).text}`, pomer: Math.min(0.8, Math.max(0.25, rv / Rv)), S: 'S = ?' },
    rady(res.vysl, kand),
  );
}


const SLOVNI: Gen[] = [
  // kolo: počet otáček na trase (Stejskalová)
  (rr, id, u) => {
    const d = rr.vyber([50, 56, 60, 65, 70, 40]);
    const s = rr.vyber([1, 2, 3, 5, 10, 12]);
    const res = koloPostup('d', D(String(d), 'cm'), { draha: D(String(s), 'km') });
    const n = res.vysl;
    const posl = { ...res, zaverTex: `n \\doteq ${texR(n)}\\ \\text{otáček}` };
    const o = kratR(r(d), r(314, 100));
    const nPi = Math.round((s * 100000) / (d * Math.PI));
    return slovniP(
      id,
      u,
      `Kolo jízdního kola má průměr ${d} cm. Kolikrát se otočí na trase dlouhé ${s} km? Počítej s $\\pi \\doteq 3{,}14$ a výsledek zaokrouhli na celé otáčky.`,
      [{ nadpis: 'Při každé otáčce kolo ujede délku svého obvodu. Trasu a obvod musíš mít ve stejných jednotkách.', reseni: posl }],
      'Obvod kola je $\\pi \\cdot d$. Trasu převeď na centimetry a vyděl obvodem.',
      { druh: 'kolo', d: `d = ${d} cm` },
      rady(n, [
        [delR(r(s * 100000), kratR(r(d, 2), r(314, 100))), 'Obvod kola je $\\pi \\cdot d$, ne $\\pi \\cdot r$. Průměr znáš, rovnou ho vynásob číslem π.', 1],
        [delR(r(s * 1000), o), 'Trasa je v kilometrech a obvod v centimetrech. Převeď trasu na centimetry: $1\\ \\text{km} = 100\\,000\\ \\text{cm}$.', 1],
        Math.abs(nPi - num(n)) >= 2 ? [r(nPi), RADA_PI, 0.5] : [null, ''],
      ]),
      { o: { typ: 'velicina', hodnota: strR(n), jednotka: 'otáček', tex: `${texR(n)}\\ \\text{otáček}` }, jednotka: 'otáček' },
    );
  },
  // koloběžka: ujetá dráha
  (rr, id, u) => {
    const rx = rr.vyber([5, 6, 8, 10, 12, 15]);
    const n = rr.vyber([100, 200, 250, 500, 1000]);
    const res = koloPostup('r', D(String(rx), 'cm'), { otacky: r(n) }, { na: 'm' });
    return slovniP(
      id,
      u,
      `Kolo koloběžky má poloměr ${rx} cm. Kolik metrů koloběžka ujede, když se kolo otočí ${n}krát? Počítej s $\\pi \\doteq 3{,}14$.`,
      [{ nadpis: 'Při jedné otáčce kolo ujede délku svého obvodu.', reseni: res }],
      'Obvod kola je $2 \\cdot \\pi \\cdot r$. Vynásob ho počtem otáček a převeď na metry.',
      { druh: 'kolo', r: `r = ${rx} cm` },
      rady(res.vysl, [
        [r(Math.round(314 * rx * n) , 10000), 'Obvod kola je $2 \\cdot \\pi \\cdot r$. Nezapomněl/a jsi na dvojku?'],
        [r(628 * rx * n, 100), 'Výsledek máš v centimetrech. Převeď ho na metry: $1\\ \\text{m} = 100\\ \\text{cm}$.'],
      ]),
    );
  },
  // koza na provaze (Stejskalová: kráva na provaze 3,5 m)
  (rr, id, u) => {
    const zvire = rr.vyber(['Koza', 'Kráva', 'Ovce']);
    const L = rr.vyber(['2', '3', '4', '5', '6', '2,5', '3,5', '4,5']);
    const res = kruhPostup('r', D(L, 'm'), 'S');
    const P = piInfo('3,14');
    const Lx = D(L, 'm').x;
    return slovniP(
      id,
      u,
      `${zvire} je uvázaná na provaze dlouhém ${L} m ke kolíku uprostřed louky. Jak velkou plochu může spást? Počítej s $\\pi \\doteq 3{,}14$.${maMist(kratR(P.x, kratR(Lx, Lx)), 2) ? '' : ' Výsledek zaokrouhli na setiny.'}`,
      [{ nadpis: 'Zvíře dosáhne do všech míst, která jsou od kolíku nejvýš tak daleko, jak je dlouhý provaz. Je to kruh, poloměr je délka provazu.', reseni: res }],
      'Plocha je kruh s poloměrem rovným délce provazu: $S = \\pi \\cdot r^2$.',
      { druh: 'kruh', stred: true, r: `r = ${L} m`, S: 'S = ?' },
      rady(res.vysl, [
        [kratR(P.dva, Lx), 'To je délka kružnice, okraj pastvy. Plocha je obsah kruhu $\\pi \\cdot r^2$.'],
        [kratR(P.x, kratR(kratR(Lx, r(2)), kratR(Lx, r(2)))), 'Provaz je poloměr, ne průměr. Dosaď ho rovnou: $S = \\pi \\cdot r^2$.'],
      ]),
    );
  },
  // kruhový záhon: obrubník
  (rr, id, u) => {
    const d = rr.vyber(['2', '3', '4', '5', '1,5', '2,5', '6']);
    const res = kruhPostup('d', D(d, 'm'), 'o');
    const dx = D(d, 'm').x;
    return slovniP(
      id,
      u,
      `Kruhový záhon má průměr ${d} m. Kolik metrů obrubníku je potřeba kolem celého záhonu? Počítej s $\\pi \\doteq 3{,}14$.`,
      [{ nadpis: 'Obrubník vede po okraji záhonu. Jeho délka je délka kružnice.', reseni: res }],
      'Délka kružnice z průměru: $o = \\pi \\cdot d$.',
      { druh: 'kruh', stred: true, d: `d = ${d} m`, o: 'o = ?' },
      rady(res.vysl, [
        [kratR(r(628, 100), dx), 'Vzorec $2 \\cdot \\pi \\cdot r$ je s poloměrem. Z průměru je délka kružnice $\\pi \\cdot d$.'],
        [kratR(r(314, 100), kratR(delR(dx, r(2)), delR(dx, r(2)))), 'To je obsah záhonu. Obrubník je délka okraje, $o = \\pi \\cdot d$.'],
      ]),
    );
  },
  // ubrus přes stůl
  (rr, id, u) => {
    const d = rr.vyber([80, 90, 100, 110, 120]);
    const p = rr.vyber([10, 15, 20, 25]);
    const D2 = d + 2 * p;
    const R2 = D2 / 2;
    const Rm = textR(r(R2, 100));
    const res = kruhPostup('r', D(Rm, 'm'), 'S', {
      predtim: [
        { popis: `Ubrus přesahuje na obě strany, jeho průměr je o dvakrát ${p} cm větší než průměr stolu:`, latex: `${d} + 2 \\cdot ${p} = ${D2}` },
        { popis: 'Poloměr ubrusu je polovina průměru. Převeď ho rovnou na metry:', latex: `${D2} : 2 = ${R2}\\ \\text{cm} = ${texR(r(R2, 100))}\\ \\text{m}` },
      ],
    });
    const P = piInfo('3,14');
    const zaok = !maMist(kratR(P.x, r(R2 * R2, 10000)), 2);
    return slovniP(
      id,
      u,
      `Kulatý stůl má průměr ${d} cm. Ubrus přesahuje přes okraj stolu všude o ${p} cm. Kolik m² látky má ubrus? Počítej s $\\pi \\doteq 3{,}14$.${zaok ? ' Výsledek zaokrouhli na setiny.' : ''}`,
      [{ reseni: res }],
      'Průměr ubrusu je průměr stolu a dvakrát přesah. Pak obsah kruhu $\\pi \\cdot r^2$ v m².',
      { druh: 'kruh', stred: true, d: `d = ${D2} cm`, S: 'S = ?' },
      rady(res.vysl, [
        [kratR(P.x, r(d * d, 40000)), 'To je obsah stolu. Ubrus je větší: přičti přesah na obou stranách.', 0.0051],
        [kratR(P.x, r((d + p) * (d + p), 40000)), 'Ubrus přesahuje na obě strany. Průměr se zvětší o dvakrát přesah, poloměr o jeden přesah.', 0.0051],
        [kratR(P.x, r(D2 * D2, 10000)), 'Do vzorce patří poloměr, ne průměr.', 0.0051],
      ]),
    );
  },
  // bazén nebo studna: průměr z obvodu
  (rr, id, u) => {
    const bazen = rr.dalsi() < 0.5;
    if (bazen) {
      const d = rr.vyber(['3', '3,6', '4', '4,5', '5', '6', '2,4']);
      const dx = D(d, 'm').x;
      const o = kratR(dx, r(314, 100));
      const res = kruhPostup('o', D(textR(o).replace(/ /g, ''), 'm'), 'd');
      return slovniP(
        id,
        u,
        `Kolem kruhového bazénu je napnutý provaz dlouhý ${textR(o)} m. Jaký průměr má bazén? Počítej s $\\pi \\doteq 3{,}14$.`,
        [{ nadpis: 'Provaz vede po okraji bazénu, jeho délka je délka kružnice.', reseni: res }],
        'Délka kružnice je $o = \\pi \\cdot d$. Průměr: $d = o : \\pi$.',
        { druh: 'kruh', stred: true, o: `o = ${textR(o)} m`, d: 'd = ?' },
        rady(res.vysl, [[delR(o, r(628, 100)), 'To je poloměr. Průměr je dvakrát větší: $d = o : \\pi$.']]),
      );
    }
    const rx = rr.vyber(['0,5', '0,6', '0,75', '0,8', '1', '0,7']);
    const o = kratR(D(rx, 'm').x, r(628, 100));
    const res = kruhPostup('o', D(textR(o).replace(/ /g, ''), 'm'), 'r');
    return slovniP(
      id,
      u,
      `Roubení studny má po obvodu délku ${textR(o)} m. Jaký je poloměr studny? Počítej s $\\pi \\doteq 3{,}14$.`,
      [{ nadpis: 'Obvod studny je délka kružnice.', reseni: res }],
      'Délka kružnice je $o = 2 \\cdot \\pi \\cdot r$. Poloměr: $r = o : (2\\pi)$.',
      { druh: 'kruh', stred: true, o: `o = ${textR(o)} m`, r: 'r = ?' },
      rady(res.vysl, [[delR(o, r(314, 100)), 'To je průměr. Poloměr je jeho polovina: $r = o : (2\\pi)$.']]),
    );
  },
  // ručička hodin
  (rr, id, u) => {
    const rx = rr.vyber([10, 12, 15, 20, 25, 50]);
    const [cast, kolikrat, text] = rr.vyber([
      [1, 1, 'za hodinu'],
      [1, 2, 'za půl hodiny'],
      [1, 4, 'za čtvrt hodiny'],
      [3, 1, 'za 3 hodiny'],
    ] as [number, number, string][]);
    const o = kratR(r(628, 100), r(rx));
    const s = delR(kratR(o, r(cast)), r(kolikrat));
    const kroky: Krok[] = [
      { popis: 'Špička ručičky opisuje kružnici. Její poloměr je délka ručičky. Za hodinu oběhne minutová ručička celou kružnici jednou:', latex: `o = 2 \\cdot \\pi \\cdot r \\doteq 2 \\cdot 3{,}14 \\cdot ${rx} = ${texR(o)}` },
    ];
    if (cast !== 1 || kolikrat !== 1) kroky.push({ popis: cast > 1 ? `Za ${cast} hodiny oběhne ${cast}krát:` : `${text[0].toUpperCase()}${text.slice(1)} oběhne ${kolikrat === 2 ? 'polovinu' : 'čtvrtinu'} kružnice:`, latex: cast > 1 ? `${cast} \\cdot ${texR(o)} = ${texR(s)}` : `${texR(o)} : ${kolikrat} = ${texR(s)}` });
    const res = vlastni(kroky, `s \\doteq ${texR(s)}\\ \\text{cm}`, s, 'cm');
    return slovniP(
      id,
      u,
      `Minutová ručička nástěnných hodin je dlouhá ${rx} cm. Jakou dráhu urazí její špička ${text}? Počítej s $\\pi \\doteq 3{,}14$.`,
      [{ reseni: res }],
      'Za hodinu oběhne špička celou kružnici s poloměrem rovným délce ručičky: $o = 2 \\cdot \\pi \\cdot r$.',
      { druh: 'kruznice', stred: true, r: `r = ${rx} cm` },
      rady(s, [
        [delR(kratR(kratR(r(314, 100), r(rx)), r(cast)), r(kolikrat)), 'Ručička je poloměr. Délka kružnice je $2 \\cdot \\pi \\cdot r$, nezapomeň na dvojku.'],
        cast !== 1 || kolikrat !== 1 ? [o, `To je dráha za celou hodinu. ${text[0].toUpperCase()}${text.slice(1)} je to jinak.`] : [null, ''],
      ]),
    );
  },
  // atletická dráha
  (rr, id, u) => {
    const a = rr.vyber([80, 85, 90, 100]);
    const d = rr.vyber([50, 60, 64, 70]);
    const o = kratR(r(314, 100), r(d));
    const s = plusR(r(2 * a), o);
    const kroky: Krok[] = [
      { popis: 'Obě zatáčky jsou půlkruhy se stejným průměrem. Dohromady dají celou kružnici:', latex: `o = \\pi \\cdot d \\doteq 3{,}14 \\cdot ${d} = ${texR(o)}` },
      { popis: 'K zatáčkám přičti obě rovinky:', latex: `${texR(o)} + 2 \\cdot ${a} = ${texR(o)} + ${2 * a} = ${texR(s)}` },
    ];
    return slovniP(
      id,
      u,
      `Hřiště má tvar obdélníku s půlkruhy na obou koncích. Běžecká dráha kolem něj má dvě rovinky po ${a} m a dvě půlkruhové zatáčky s průměrem ${d} m. Jak dlouhé je jedno kolo? Počítej s $\\pi \\doteq 3{,}14$.`,
      [{ reseni: vlastni(kroky, `s \\doteq ${texR(s)}\\ \\text{m}`, s, 'm') }],
      'Dva půlkruhy dají celou kružnici: $\\pi \\cdot d$. Přičti dvě rovinky.',
      { druh: 'draha', d: `d = ${d} m`, a: `${a} m`, delka: a / d },
      rady(s, [
        [plusR(r(a), o), 'Rovinky jsou dvě. Přičti obě.'],
        [plusR(r(2 * a), kratR(r(2), o)), 'Dva půlkruhy dají dohromady jen jednu celou kružnici.'],
        [o, 'To jsou jen zatáčky. Přičti obě rovinky.'],
      ]),
    );
  },
  // odpad z plechu (Stejskalová: obdélník bez půlkruhu)
  (rr, id, u) => {
    const a = rr.vyber([10, 20, 30, 40, 50, 60]);
    const Sc = r(a * a);
    const rx = a / 2;
    const Sk = kratR(r(314, 100), r(rx * rx));
    const z = minusR(Sc, Sk);
    const kroky: Krok[] = [
      { popis: 'Obsah čtverce:', latex: `S_1 = a \\cdot a = ${a} \\cdot ${a} = ${a * a}` },
      { popis: 'Největší kruh má průměr jako strana čtverce. Poloměr je polovina:', latex: `r = ${a} : 2 = ${rx}` },
      { popis: 'Obsah kruhu:', latex: `S_2 = \\pi \\cdot r^2 \\doteq 3{,}14 \\cdot ${rx}^2 = 3{,}14 \\cdot ${rx * rx} = ${texR(Sk)}` },
      { popis: 'Odpad je to, co zbude ze čtverce:', latex: `S = S_1 - S_2 \\doteq ${a * a} - ${texR(Sk)} = ${texR(z)}` },
    ];
    return slovniP(
      id,
      u,
      `Ze čtvercového plechu se stranou ${a} cm vystřihli co největší kruh. Kolik cm² plechu zbylo jako odpad? Počítej s $\\pi \\doteq 3{,}14$.`,
      [{ reseni: vlastni(kroky, `S \\doteq ${texR(z)}\\ \\text{cm}^2`, z, 'cm2') }],
      'Od obsahu čtverce odečti obsah kruhu. Průměr kruhu je strana čtverce.',
      { druh: 'ctverec', a: `a = ${a} cm` },
      rady(z, [
        [Sk, 'To je obsah kruhu. Odpad je čtverec bez kruhu.'],
        [minusR(Sc, kratR(r(314, 100), r(a * a))), 'Poloměr kruhu je polovina strany čtverce, ne celá strana.'],
      ]),
    );
  },
  // pizza: dvakrát větší průměr = čtyřikrát větší obsah
  (rr, id, u) => {
    const d = rr.vyber([12, 14, 15, 16, 18, 20]);
    const k = rr.vyber([2, 2, 3]);
    const D2 = d * k;
    const S1 = kratR(r(314, 100), r((d * d) / 4 * 100, 100));
    const S2 = kratR(r(314, 100), r((D2 * D2) / 4 * 100, 100));
    const pomer = k * k;
    const kroky: Krok[] = [
      { popis: 'Obsah malé pizzy (poloměr je polovina průměru):', latex: `S_m \\doteq 3{,}14 \\cdot ${texR(r(d, 2))}^2 = ${texR(S1)}` },
      { popis: 'Obsah velké pizzy:', latex: `S_v \\doteq 3{,}14 \\cdot ${texR(r(D2, 2))}^2 = ${texR(S2)}` },
      { popis: 'Kolikrát je velká pizza větší:', latex: `${texR(S2)} : ${texR(S1)} = ${pomer}` },
      { popis: `Bez počítání: průměr je ${k}krát větší, poloměr taky. Obsah roste s druhou mocninou poloměru, je proto $${k}^2 = ${pomer}$krát větší.` },
    ];
    const res = vlastni(kroky, `S_v : S_m = ${pomer}\\ \\text{krát}`, r(pomer), null);
    return slovniP(
      id,
      u,
      `Malá pizza má průměr ${d} cm, velká ${D2} cm. Obě jsou stejně tlusté. Kolikrát víc pizzy je ve velké než v malé?`,
      [{ reseni: res }],
      'Spočítej obsah obou pizz a vyděl je. Nebo si všimni: když se poloměr zvětší k-krát, obsah se zvětší k²-krát.',
      { druh: 'kruh', stred: true, d: `d = ${D2} cm` },
      [],
      {
        o: {
          typ: 'velicina',
          hodnota: String(pomer),
          jednotka: 'krát',
          tex: `${pomer}\\ \\text{krát}`,
          rady: [{ hodnota: String(k), zprava: `Průměr je ${k}krát větší, ale obsah roste rychleji: zvětší se poloměr i v délce, i v šířce. Spočítej obsah obou pizz.` }],
        },
        jednotka: 'krát',
      },
    );
  },
];
const slovni: Gen = (rr, id, u) => rr.vyber(SLOVNI)(rr, id, u);

// ---------------------------------------------------------------------------
// Typy a úrovně

type Tabulka = Record<Uroven, [string, number, Gen][]>;

const TAB: Tabulka = {
  1: [
    ['pojmy', 0.3, pojmy],
    ['prumer', 0.25, prumer],
    ['odhad', 0.2, odhad],
    ['obvodD', 0.25, obvodD],
  ],
  2: [
    ['obvod', 0.3, obvod],
    ['obsah', 0.3, obsah],
    ['jednotky', 0.2, jednotkyP],
    ['cast', 0.2, cast],
  ],
  3: [
    ['zpet', 0.25, zpet],
    ['mezikruzi', 0.15, mezikruzi],
    ['slovni', 0.6, slovni],
  ],
};

export function generuj(uroven: Uroven, seed: number, volby: { typ?: string } = {}): Priklad {
  const rr = rng(seed);
  rr.dalsi();
  const typ = vyberTyp(rr, TAB[uroven].map(([k, v]) => [k, v] as [string, number]), volby.typ);
  const g = TAB[uroven].find(([k]) => k === typ)![2];
  return g(rr, `kr${uroven}-${typ}-${seed}`, uroven);
}

/** Pro testy: typy podle úrovní. */
export const TYPY = Object.fromEntries(Object.entries(TAB).map(([u, t]) => [u, t.map(([k]) => k)]));
export const POCET_SLOVNICH = SLOVNI.length;
/** Pro testy: konkrétní slovní úloha. */
export const slovniUloha = (i: number, seed: number) => SLOVNI[i](rng(seed), `kr3-slovni${i}-${seed}`, 3);
