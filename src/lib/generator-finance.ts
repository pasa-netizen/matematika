// Generátor příkladů k tématu 2.48 (finanční matematika). Téma je rozšíření, RVP ZV 2025 k němu nemá
// vlastní očekávaný výsledek učení. Navazuje na procenta a na Standard finanční gramotnosti (MF ČR 2017).
//   Na začátku: pojmy, úrok za rok, daň z úroku, cena po roce inflace, směna podle jednoho kurzu,
//     nákup, nebo prodej;
//   Na cestě: úrok za měsíce a dny, počet dní, kolik dlužník vrátí, úroková sazba, přeplatek úvěru,
//     směna podle kurzovního lístku;
//   Splněno: jistina, doba, porovnání nabídek úvěru, složené úročení, vklad proti inflaci, víc let
//     inflace, směna s poplatkem a tam a zpět, tvrzení, slovní úlohy.
// Kurzy a sazby v úlohách jsou vymyšlené, ale velikostí odpovídají skutečným (viz LISTEK a INFLACE_CR).
// Čísla jsou vybraná tak, aby výsledky vycházely na celé koruny, nejvýš na haléře.

import {
  dnyPostup,
  dobaPostup,
  halere,
  inflacePostup,
  jistinaPostup,
  k,
  kupniSilaPostup,
  nabidkyPostup,
  sazbaPostup,
  slozenePostup,
  smenaPostup,
  splaceniPostup,
  tabulkaListku,
  tabulkaNabidek,
  tamAZpetPostup,
  textData,
  textDoby,
  textKc,
  texKc,
  urokPostup,
  uverCelkem,
  uverPostup,
  vkladInflacePostup,
  type Doba,
  type MenaListku,
  type Nabidka,
  type ReseniFin,
} from './finance.ts';
import { textP } from './procenta.ts';
import { volba, vyberTyp, zamichej } from './generator-shodnost.ts';
import { delR, kratR, minusR, plusR, porovnejR, r, rovnaR, rozvoj, strR, texR, textR, type R } from './mocniny-deseti.ts';
import type { DiagramZadani } from './grafy.ts';
import type { Odpoved, Priklad, RadaOdpovedi, ReseniZobrazeni, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;
type Gen = (rr: Rng, id: string, u: Uroven) => Priklad;
type Rady = [R, string][];

// ---------------------------------------------------------------------------
// Pomocné

/** desetinné číslo ze zápisu 2.5 */
const d = (x: number | string): R => {
  const [c, dd = ''] = String(x).split('.');
  return r(BigInt(c + dd), 10n ** BigInt(dd.length));
};
const STO = r(100);
const jeCele = (x: R) => x.j === 1n;
const setin = (x: R, p: R) => delR(kratR(x, p), STO);
const mesicu = (n: number): Doba => ({ x: r(n), j: 'mesic' });
const dni = (n: number): Doba => ({ x: r(n), j: 'den' });
const let_ = (n: number): Doba => ({ x: r(n), j: 'rok' });

/** Odpověď s jednotkou; rady jen k jiným kladným hodnotám, které jdou zapsat na haléře. */
function odp(res: ReseniFin, rady: Rady = []): Odpoved {
  const rd: RadaOdpovedi[] = [];
  for (const [x, zprava] of rady) {
    if (x.c <= 0n) continue;
    const h = strR(halere(x));
    if (rovnaR(halere(x), res.vysl) || rd.some((y) => y.hodnota === h)) continue;
    rd.push({ hodnota: h, zprava });
  }
  return {
    typ: 'velicina',
    hodnota: strR(res.vysl),
    jednotka: res.jednotka,
    tex: res.tex,
    rady: rd.length ? rd : undefined,
    zaokrouhleno: rovnaR(res.vysl, res.cele) ? undefined : { cele: Number(res.cele.c) / Number(res.cele.j), mist: 2 },
  };
}
const vlastni = (kroky: ReseniZobrazeni['kroky'], zaverTex: string): ReseniZobrazeni => ({ kroky, zadaniTex: '', zaverTex });

function uloha(id: string, u: Uroven, slovni: string, res: ReseniZobrazeni, odpoved: Odpoved, napoveda: string, v: { diagram?: DiagramZadani; uvaha?: string } = {}): Priklad {
  return { id, uroven: u, slovni, zadaniTex: res.zadaniTex, odpoved, reseni: [{ nadpis: v.uvaha, reseni: res }], jednotka: odpoved.typ === 'velicina' ? odpoved.jednotka : undefined, napoveda, diagram: v.diagram };
}

/** Měna: kód, 2. pád množného čísla, země (kam jedeš), kurz nákup od–do v desetinách, rozpětí, množství u kurzu, vhodné částky. */
interface Mena {
  kod: string;
  mn: string;
  kam: string;
  nakup: [number, number];
  rozpeti: [number, number];
  mnozstvi: number;
  castky: number[];
}
const MENY: Mena[] = [
  { kod: 'EUR', mn: 'eur', kam: 'do Itálie', nakup: [228, 242], rozpeti: [14, 30], mnozstvi: 1, castky: [50, 80, 120, 150, 200, 250, 300, 400] },
  { kod: 'USD', mn: 'dolarů', kam: 'do Spojených států', nakup: [211, 224], rozpeti: [14, 29], mnozstvi: 1, castky: [60, 100, 150, 200, 250, 300, 500] },
  { kod: 'GBP', mn: 'liber', kam: 'do Anglie', nakup: [272, 284], rozpeti: [16, 34], mnozstvi: 1, castky: [40, 60, 90, 100, 150, 200, 300] },
  { kod: 'CHF', mn: 'franků', kam: 'do Švýcarska', nakup: [246, 258], rozpeti: [16, 32], mnozstvi: 1, castky: [50, 70, 100, 150, 200] },
  { kod: 'PLN', mn: 'zlotých', kam: 'do Polska', nakup: [50, 53], rozpeti: [4, 9], mnozstvi: 1, castky: [100, 200, 250, 300, 400, 600] },
  { kod: 'HUF', mn: 'forintů', kam: 'do Maďarska', nakup: [58, 64], rozpeti: [6, 12], mnozstvi: 100, castky: [10000, 15000, 20000, 40000, 50000] },
  { kod: 'JPY', mn: 'jenů', kam: 'do Japonska', nakup: [131, 138], rozpeti: [10, 18], mnozstvi: 100, castky: [10000, 20000, 30000, 50000] },
];
/** Kurzy měny na desetihaléře (22,90 / 25,60). */
function kurzy(rr: Rng, m: Mena): MenaListku {
  const n = rr.cislo(...m.nakup);
  return { kod: m.kod, mnozstvi: m.mnozstvi, nakup: r(n, 10), prodej: r(n + rr.cislo(...m.rozpeti), 10) };
}
/** Několik různých měn, euro nebo vybraná měna je mezi nimi, v pořadí seznamu. */
function vyberMeny(rr: Rng, m: Mena, n: number): Mena[] {
  const dal = zamichej(rr, MENY.filter((x) => x !== m)).slice(0, n - 1);
  return MENY.filter((x) => x === m || dal.includes(x));
}

const NAP_ROK = 'Úrok za rok je p % z jistiny. Procenta zapiš desetinným číslem (3 % = 0,03) a vynásob jím jistinu.';
const NAP_CAST = 'Nejdřív spočítej úrok za celý rok. Pak vezmi jen část roku: měsíce děl dvanácti, dny děl 360.';
const NAP_SMER = 'Názvy „nákup“ a „prodej“ jsou z pohledu směnárny. Když si cizí měnu bereš ty, směnárna ji prodává.';

// ---------------------------------------------------------------------------
// Na začátku

/** Pojmy: otázka, správná odpověď, špatné odpovědi, vysvětlení. */
export const POJMY: [string, string, string[], string][] = [
  ['Tereza si uložila do banky 20 000 Kč. Za rok jí banka připsala 600 Kč navíc. Co je těch 600 Kč?', 'úrok', ['jistina', 'úroková sazba', 'inflace'], 'Úrok je částka v korunách, kterou zaplatí ten, kdo si peníze půjčil. Banka má půjčené peníze od Terezy, a tak platí úrok jí.'],
  ['Tereza si uložila do banky 20 000 Kč. Za rok jí banka připsala 600 Kč navíc. Co je těch 20 000 Kč?', 'jistina', ['úrok', 'úroková sazba', 'poplatek'], 'Jistina je původní vložená nebo půjčená částka, ze které se počítá úrok.'],
  ['Na letáku banky stojí: „Spořicí účet, 3 % ročně.“ Co jsou ta 3 %?', 'úroková sazba', ['úrok v korunách', 'jistina', 'míra inflace'], 'Úroková sazba říká, kolik procent z jistiny je úrok za jeden rok. Úrok v korunách z ní teprve spočítáš.'],
  ['Pan Malý si půjčil od banky 50 000 Kč. Jak se říká panu Malému?', 'dlužník', ['věřitel', 'plátce daně', 'ručitel'], 'Dlužník si peníze půjčil a musí je vrátit i s úrokem. Věřitel je ten, kdo mu je půjčil, tady banka.'],
  ['Pan Malý si půjčil od banky 50 000 Kč. Kdo je tady věřitel?', 'banka', ['pan Malý', 'oba dva', 'nikdo z nich'], 'Věřitel peníze půjčil a věří, že je dostane zpátky. Peníze půjčila banka.'],
  ['Uložíš si peníze na spořicí účet. Kdo je teď dlužník?', 'banka', ['ty', 'obchod', 'nikdo'], 'Vkladem peníze bance půjčuješ. Banka je ti dluží, a proto platí úrok ona tobě.'],
  ['Za nákup, který loni stál 1 000 Kč, letos zaplatíš 1 030 Kč. Ceny se zvýšily skoro u všeho. Jak se tomu říká?', 'inflace', ['úrok', 'jistina', 'sleva'], 'Inflace je všeobecný růst cen. Za stejné peníze pak koupíš méně než dřív.'],
  ['Ceny za rok vzrostly o 5 %. Doma v obálce máš pořád 1 000 Kč. Co se stalo s jejich kupní silou?', 'klesla', ['vzrostla', 'zůstala stejná', 'nedá se to říct'], 'Bankovek je stejně, ale za 1 000 Kč teď koupíš méně. Kupní síla peněz klesla.'],
  ['Který údaj u půjčky zahrnuje kromě úroku i poplatky?', 'RPSN', ['úroková sazba', 'jistina', 'míra inflace'], 'RPSN je roční procentní sazba nákladů. Počítá úrok i poplatky spojené s úvěrem, a proto se podle ní nabídky dobře porovnávají.'],
  ['Banka ti z úroku na spořicím účtu strhla 15 %. Co to bylo?', 'daň z úroku', ['poplatek za vedení účtu', 'inflace', 'úroková sazba'], 'Z úroku na účtu se platí daň 15 %. Banka ji strhne sama, tobě připíše čistý úrok.'],
  ['Půjčil/a sis 20 000 Kč a celkem vrátíš 23 000 Kč. Jak se říká těm 3 000 Kč navíc?', 'přeplatek', ['jistina', 'splátka', 'úroková sazba'], 'Přeplatek je to, co zaplatíš navíc proti půjčené částce: úrok i všechny poplatky.'],
];
const pojmy: Gen = (rr, id, u) => {
  const [text, spravne, spatne, proc] = rr.vyber(POJMY);
  const res = vlastni([{ popis: proc }], `\\text{${spravne}}`);
  return uloha(id, u, text, res, volba(zamichej(rr, [spravne, ...spatne]), spravne), 'Jistina a úrok jsou částky v korunách. Úroková sazba, RPSN a inflace jsou v procentech.');
};

const rok: Gen = (rr, id, u) => {
  for (;;) {
    const j = r(rr.vyber([2000, 3000, 5000, 8000, 10000, 12000, 15000, 20000, 25000, 30000, 40000, 50000, 80000, 100000]));
    const p = d(rr.vyber(['2', '3', '4', '5', '6', '7', '8', '9', '2.5', '3.5', '4.5', '11', '12']));
    const res = urokPostup({ j, p, doba: let_(1), uver: false });
    if (!jeCele(res.vysl)) continue;
    const typ = rr.cislo(0, 2);
    const uver = typ === 2;
    const res2 = uver ? urokPostup({ j, p, doba: let_(1), uver: true }) : res;
    const text = [
      `Na spořicí účet si uložíš ${textKc(j)}. Úroková sazba je ${textP(p)} ročně. Kolik korun je úrok za rok (před zdaněním)?`,
      `Babička má v bance vklad ${textKc(j)} s roční úrokovou sazbou ${textP(p)}. Jaký úrok jí banka za rok spočítá (před zdaněním)?`,
      `Pan Novák si půjčil ${textKc(j)} na jeden rok. Úroková sazba je ${textP(p)} ročně a všechno vrátí najednou. Kolik korun zaplatí na úroku?`,
    ][typ];
    return uloha(id, u, text, res2, odp(res2, [[kratR(j, p), 'Vynásobil/a jsi počtem procent, ale zapomněl/a jsi vydělit stem.'], [plusR(j, res.vysl), 'To je jistina i s úrokem. Otázka je jen na úrok.'], [delR(j, p), `Vydělil/a jsi počtem procent. ${textP(p)} je ${textR(p)} setin, a tak násob číslem ${textR(delR(p, STO))}.`]]), NAP_ROK);
  }
};

const dan: Gen = (rr, id, u) => {
  const h = r(rr.vyber([200, 300, 400, 500, 600, 800, 900, 1000, 1200, 1400, 1600, 1800, 2000, 2400, 3000, 5000]));
  const s = setin(h, r(15));
  const c = minusR(h, s);
  const res: ReseniZobrazeni = {
    zadaniTex: '',
    kroky: [
      k(`Daň je 15 % z úroku ${textKc(h)}:`, `${texR(h)} \\cdot 0{,}15 = ${texR(s)}`),
      k('Čistý úrok je to, co zbude:', `${texR(h)} - ${texR(s)} = ${texR(c)}`),
      k('Jinak: po dani 15 % zůstane 85 % úroku.', `${texR(h)} \\cdot 0{,}85 = ${texR(c)}`),
    ],
    zaverTex: `č = ${texKc(c)}`,
  };
  const o: Odpoved = { typ: 'velicina', hodnota: strR(c), jednotka: 'Kč', tex: texKc(c), rady: [{ hodnota: strR(s), zprava: 'To je daň. Otázka je na čistý úrok, který ti zůstane.' }, { hodnota: strR(plusR(h, s)), zprava: 'Daň se strhává, ne přidává. Čistý úrok musí být menší.' }].filter((x) => x.hodnota !== strR(c)) };
  return uloha(id, u, rr.vyber([`Úrok na spořicím účtu za rok je ${textKc(h)}. Banka z něj strhne daň 15 %. Kolik korun čistého úroku ti připíše?`, `Banka spočítala Davidovi úrok ${textKc(h)}. Z úroku se platí daň 15 %. Kolik korun Davidovi zůstane?`]), res, o, 'Daň je 15 % z úroku (ne z vkladu). Odečti ji, nebo rovnou spočítej 85 % úroku.');
};

const kurzJeden: Gen = (rr, id, u) => {
  const m = rr.vyber(MENY.filter((x) => x.mnozstvi === 1));
  const l = kurzy(rr, m);
  const kup = rr.dalsi() < 0.5;
  const c = r(rr.vyber(m.castky));
  const kurz = kup ? l.prodej : l.nakup;
  const res = smenaPostup({ smer: kup ? 'kupuji' : 'prodavam', castka: c, mena: m.kod, kurz });
  const text = kup ? `Jedeš ${m.kam} a chceš si koupit ${textR(c)} ${m.mn}. Směnárna je prodává po ${textKc(kurz)} za 1 ${m.kod}. Kolik korun zaplatíš?` : `Z dovolené ti zbylo ${textR(c)} ${m.mn}. Směnárna je vykupuje po ${textKc(kurz)} za 1 ${m.kod}. Kolik korun dostaneš?`;
  return uloha(id, u, text, res, odp(res, [[delR(c, kurz), 'Dělil/a jsi. Za každou jednotku cizí měny je několik korun, a tak násob.']]), `Za 1 ${m.kod} je ${textKc(kurz)}. Za ${textR(c)} ${m.kod} je to ${textR(c)}krát víc.`);
};

const inflaceRok: Gen = (rr, id, u) => {
  for (;;) {
    const [vec, cena] = rr.vyber<[string, number[]]>([
      ['Oběd v jídelně stojí', [50, 100, 150, 200]],
      ['Lístek do kina stojí', [200, 220, 250]],
      ['Týdenní nákup stojí', [1500, 2000, 2500, 3000]],
      ['Pobyt na horách stojí', [8000, 12000, 15000]],
      ['Boty stojí', [1200, 1600, 2000]],
      ['Jízdní kolo stojí', [9000, 12000, 14000]],
    ]);
    const c = r(rr.vyber(cena));
    const p = r(rr.vyber([2, 3, 4, 5, 6, 8, 10, 15]));
    const res = inflacePostup(c, [p]);
    if (!jeCele(res.vysl)) continue;
    return uloha(id, u, `${vec} ${textKc(c)}. Kolik korun bude stát za rok, když zdraží stejně, jako je inflace, tedy o ${textP(p)}?`, res, odp(res, [[setin(c, p), 'To je jen zdražení. Přičti ho k původní ceně.'], [plusR(c, p), `Přičetl/a jsi ${textR(p)} Kč, ale zdražení je ${textP(p)} z ceny.`], [minusR(c, setin(c, p)), 'Při inflaci ceny rostou, ne klesají.']]), 'Zdražení je procentová část z ceny. Přičti ho, nebo cenu vynásob číslem 1 + p/100 (při 3 % je to 1,03).');
  }
};

const nakupProdej: Gen = (rr, id, u) => {
  const m = rr.vyber(MENY);
  const l = kurzy(rr, m);
  const kup = rr.dalsi() < 0.5;
  const N = 'kurz „nákup“';
  const P = 'kurz „prodej“';
  const spravne = kup ? P : N;
  const text = kup ? `Jedeš ${m.kam} a měníš koruny za ${m.kod === 'EUR' ? 'eura' : m.kod === 'USD' ? 'dolary' : m.kod === 'GBP' ? 'libry' : m.kod === 'CHF' ? 'franky' : m.kod === 'PLN' ? 'zloté' : m.kod === 'HUF' ? 'forinty' : 'jeny'}. Který údaj z kurzovního lístku platí?` : `Po cestě ${m.kam} ti zbylo ${textR(r(m.castky[0]))} ${m.mn} a měníš je zpátky na koruny. Který údaj z kurzovního lístku platí?`;
  const res = vlastni(
    [
      { popis: 'Názvy sloupců jsou z pohledu směnárny, ne z tvého.' },
      { popis: kup ? 'Ty si cizí měnu odnášíš, směnárna ti ji tedy prodává. Platí „prodej“, vyšší z obou čísel.' : 'Ty cizí měnu odevzdáváš, směnárna ji od tebe nakupuje. Platí „nákup“, nižší z obou čísel.' },
    ],
    `\\text{${spravne}}`,
  );
  return uloha(id, u, text, res, volba([N, P, 'průměr obou kurzů'], spravne), NAP_SMER, { diagram: tabulkaListku([l]) });
};

// ---------------------------------------------------------------------------
// Na cestě

const JISTINY = [6000, 9000, 12000, 15000, 18000, 20000, 24000, 30000, 36000, 40000, 45000, 48000, 50000, 60000, 72000, 80000, 90000, 100000, 120000, 150000, 180000, 200000, 240000];
const SAZBY = ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '14', '15', '2.5', '3.5', '4.5', '6.5', '7.5'];

/** Jistina, sazba a doba, při které vyjde úrok na celé koruny. */
function zadaniU(rr: Rng, sazby = SAZBY, druh?: 'mesic' | 'den') {
  for (;;) {
    const j = r(rr.vyber(JISTINY));
    const p = d(rr.vyber(sazby));
    const jj = druh ?? (rr.dalsi() < 0.6 ? 'mesic' : 'den');
    const doba = jj === 'mesic' ? mesicu(rr.vyber([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 15, 18])) : dni(rr.vyber([20, 30, 40, 45, 50, 60, 72, 75, 80, 90, 100, 120, 135, 150, 160, 180, 200, 216, 240, 270, 300]));
    const res = urokPostup({ j, p, doba, uver: true });
    if (jeCele(res.vysl)) return { j, p, doba, urok: res.vysl, rocni: setin(j, p) };
  }
}
type ZU = ReturnType<typeof zadaniU>;
const radyU = (z: ZU): Rady => [
  [z.rocni, `To je úrok za celý rok. Doba je ale ${textDoby(z.doba)}.`],
  [kratR(z.rocni, z.doba.x), `Sazba je roční. ${z.doba.j === 'mesic' ? 'Počet měsíců vyděl dvanácti' : 'Počet dní vyděl číslem 360'}, ať dostaneš část roku.`],
  ...(z.doba.j === 'mesic' ? ([[delR(z.rocni, z.doba.x), 'Roční úrok jsi vydělil/a počtem měsíců. Vyděl ho dvanácti (úrok za měsíc) a pak vynásob počtem měsíců.']] as Rady) : ([[delR(kratR(z.rocni, z.doba.x), r(365)), 'Dělil/a jsi 365. Tady počítáme bankovní rok, který má 360 dní.']] as Rady)),
];

const urokCast: Gen = (rr, id, u) => {
  const uver = rr.dalsi() < 0.5;
  const z = zadaniU(rr, uver ? ['6', '7', '8', '9', '10', '11', '12', '14', '15', '7.5', '6.5'] : ['2', '3', '4', '5', '6', '2.5', '3.5', '4.5']);
  const res = urokPostup({ ...z, uver });
  const text = uver ? `Podnikatelka si půjčila ${textKc(z.j)} na ${textDoby(z.doba)}. Roční úroková sazba je ${textP(z.p)}, všechno vrátí najednou. Kolik korun je úrok?` : `Na termínovaném vkladu máš ${textKc(z.j)} po dobu ${genitivDoby(z.doba)}. Roční úroková sazba je ${textP(z.p)}. Kolik korun je úrok (před zdaněním)?`;
  return uloha(id, u, text + (z.doba.j === 'den' ? ' Rok počítej jako 360 dní.' : ''), res, odp(res, [...radyU(z), [plusR(z.j, z.urok), 'To je jistina i s úrokem. Otázka je jen na úrok.']]), NAP_CAST);
};
/** „po dobu 6 měsíců“, „po dobu 30 dní“, „po dobu 2 let“ */
const genitivDoby = (x: Doba) => `${textR(x.x)}\u00a0${x.j === 'mesic' ? (x.x.c === 1n ? 'měsíce' : 'měsíců') : x.j === 'den' ? 'dní' : x.x.c === 1n ? 'roku' : 'let'}`;

const celkem: Gen = (rr, id, u) => {
  const z = zadaniU(rr, ['6', '7', '8', '9', '10', '11', '12', '14', '15', '7.5', '6.5']);
  const res = urokPostup({ ...z, ptam: 'celkem', uver: true });
  const kdo = rr.vyber(['Pan Dvořák', 'Truhlář Karel', 'Majitel kavárny', 'Pan Svoboda']);
  return uloha(id, u, `${kdo} si půjčil ${textKc(z.j)} na ${textDoby(z.doba)} s roční úrokovou sazbou ${textP(z.p)}. Kolik korun nakonec vrátí, když splatí dluh i s úrokem najednou?${z.doba.j === 'den' ? ' Rok počítej jako 360 dní.' : ''}`, res, odp(res, [[z.urok, 'To je jen úrok. Vrátit se musí i půjčená částka.'], ...radyU(z).map(([x, t]) => [plusR(z.j, x), t] as [R, string])]), `${NAP_CAST} Nakonec úrok přičti k jistině.`);
};

const dny: Gen = (rr, id, u) => {
  for (;;) {
    const od = { d: rr.cislo(1, 28), m: rr.cislo(1, 10) };
    const doo = { d: rr.cislo(1, 28), m: rr.cislo(od.m + 1, 12) };
    if (od.d === doo.d) continue;
    const res = dnyPostup(od, doo);
    const [n, dm] = [res.vysl, doo.m - od.m];
    const text = rr.vyber([`Peníze ležely na účtu od ${textData(od)} do ${textData(doo)} téhož roku.`, `Paní Horáková si půjčila peníze ${textData(od)} a vrátila je ${textData(doo)} téhož roku.`]);
    return uloha(id, u, `${text} Za kolik dní se počítá úrok? Každý měsíc ber jako 30 dní.`, res, odp(res, [[plusR(n, r(1)), 'O den víc. První den se počítá, poslední už ne, a tak nic nepřičítej.'], [r(30 * dm), 'Spočítal/a jsi celé měsíce, ale zapomněl/a jsi na rozdíl dnů v měsíci.'], [r(30 * dm - (doo.d - od.d)), 'Rozdíl dnů máš s opačným znaménkem. Zkontroluj, které datum v měsíci je pozdější.'], [r(30 * (dm + 1) + doo.d - od.d), 'Máš o měsíc víc. Stačí odečíst čísla měsíců a nic nepřidávat.']]), 'Spočítej 30 · (rozdíl měsíců) a přičti rozdíl dnů. Když druhý den v měsíci vyjde dřív než první, rozdíl odečti.');
  }
};

const sazba: Gen = (rr, id, u) => {
  const celyRok = rr.dalsi() < 0.4;
  for (;;) {
    const z = zadaniU(rr);
    const doba = celyRok ? let_(1) : z.doba;
    const ur = celyRok ? z.rocni : z.urok;
    if (!jeCele(ur) || rozvoj(delR(kratR(ur, STO), z.j)) === null) continue;
    const res = sazbaPostup(z.j, ur, doba);
    return uloha(id, u, `Z vkladu ${textKc(z.j)} je úrok za ${textDoby(doba)} ${textKc(ur)} (před zdaněním). Jaká je roční úroková sazba?${doba.j === 'den' ? ' Rok počítej jako 360 dní.' : ''}`, res, odp(res, celyRok ? [] : [[delR(kratR(ur, STO), z.j), `To je sazba za ${textDoby(doba)}. Nejdřív přepočítej úrok na celý rok.`]]), celyRok ? 'Kolik procent z jistiny je úrok? Vyděl úrok jistinou a převeď na setiny.' : 'Nejdřív zjisti úrok za celý rok, pak ho vyděl jistinou a převeď na procenta.');
  }
};

const VECI: [string, number[]][] = [
  ['notebook', [18000, 20000, 24000]],
  ['ledničku', [12000, 15000, 18000]],
  ['skútr', [30000, 36000, 40000]],
  ['novou kuchyň', [60000, 80000, 90000]],
  ['televizi', [15000, 16000, 20000]],
];
const uver: Gen = (rr, id, u) => {
  for (;;) {
    const [vec, ceny] = rr.vyber(VECI);
    const P = r(rr.vyber(ceny));
    const n = rr.vyber([10, 12, 18, 24, 36]);
    const zaklad = Number(P.c) / n;
    const s = r(Math.ceil((zaklad * (1 + rr.cislo(8, 24) / 100)) / 10) * 10);
    const popl = rr.dalsi() < 0.6 ? r(rr.vyber([200, 300, 500, 800])) : undefined;
    const z = { pujceno: P, splatka: s, pocet: n, poplatek: popl };
    const procenta = rr.dalsi() < 0.3;
    const res = uverPostup(z, procenta ? 'procenta' : 'preplatek');
    if (procenta && !rovnaR(res.vysl, res.cele)) continue;
    const c = uverCelkem(z);
    const bez = minusR(minusR(c, P), popl ?? r(0));
    const rady: Rady = procenta
      ? [[delR(kratR(minusR(c, P), STO), c), 'Dělil/a jsi celkovou částkou. Základ je půjčená částka.'], [minusR(c, P), 'To je přeplatek v korunách. Vyjádři ho v procentech půjčené částky.'], [delR(kratR(c, STO), P), 'Tolik procent půjčené částky zaplatíš celkem. Přeplatek je jen to, co je nad 100 %.']]
      : [[c, 'Tolik zaplatíš celkem. Přeplatek dostaneš, když odečteš půjčenou částku.'], [bez, 'Zapomněl/a jsi na poplatek. I ten zaplatíš navíc.']];
    return uloha(id, u, `Rodina si půjčila ${textKc(P)} na ${vec}. Splácí ${n} měsíců po ${textKc(s)}${popl ? ` a na začátku zaplatila poplatek ${textKc(popl)}` : ''}. ${procenta ? 'Kolik procent půjčené částky přeplatí?' : 'O kolik korun přeplatí?'}`, res, odp(res, rady), `Spočítej, kolik zaplatí celkem (splátka krát počet splátek${popl ? ' a poplatek' : ''}), a odečti půjčenou částku.${procenta ? ' Přeplatek pak vyděl půjčenou částkou.' : ''}`);
  }
};

const listek: Gen = (rr, id, u) => {
  const m = rr.vyber(MENY);
  const meny = vyberMeny(rr, m, 3).map((x) => kurzy(rr, x));
  const l = meny.find((x) => x.kod === m.kod)!;
  const kup = rr.dalsi() < 0.5;
  const c = r(rr.vyber(m.castky));
  const [kurz, jiny] = kup ? [l.prodej, l.nakup] : [l.nakup, l.prodej];
  const res = smenaPostup({ smer: kup ? 'kupuji' : 'prodavam', castka: c, mena: m.kod, kurz, mnozstvi: m.mnozstvi });
  const text = kup ? `Jedeš ${m.kam} a potřebuješ ${textR(c)} ${m.mn}. Kolik korun za ně zaplatíš podle kurzovního lístku?` : `Po cestě ${m.kam} ti zbylo ${textR(c)} ${m.mn}. Kolik korun za ně dostaneš podle kurzovního lístku?`;
  const v = (x: R) => delR(kratR(c, x), r(m.mnozstvi));
  return uloha(id, u, text, res, odp(res, [[v(jiny), `Vzal/a jsi druhý sloupec. ${kup ? 'Ty měnu kupuješ, směnárna ji tedy prodává' : 'Ty měnu prodáváš, směnárna ji tedy nakupuje'}.`], ...(m.mnozstvi > 1 ? ([[kratR(c, kurz), `Kurz je za ${m.mnozstvi} ${m.kod}, ne za 1.`]] as Rady) : [])]), `${NAP_SMER}${m.mnozstvi > 1 ? ` Pozor na sloupec Množství: kurz je za ${m.mnozstvi} ${m.kod}.` : ''}`, { diagram: tabulkaListku(meny) });
};

// ---------------------------------------------------------------------------
// Splněno

const jistina: Gen = (rr, id, u) => {
  const z = zadaniU(rr);
  if (rr.dalsi() < 0.5) {
    const res = jistinaPostup({ p: z.p, doba: z.doba, urok: z.urok });
    return uloha(id, u, `Banka spočítala z vkladu za ${textDoby(z.doba)} úrok ${textKc(z.urok)} (před zdaněním). Roční úroková sazba je ${textP(z.p)}. Jaký byl vklad?${z.doba.j === 'den' ? ' Rok počítej jako 360 dní.' : ''}`, res, odp(res, [[delR(kratR(z.urok, STO), z.p), `Úrok je jen za ${textDoby(z.doba)}. Nejdřív ho přepočítej na celý rok.`]]), 'Nejdřív zjisti úrok za celý rok. Ten je p % jistiny: vyděl ho počtem procent a vynásob stem.');
  }
  const c = plusR(z.j, z.urok);
  const res = jistinaPostup({ p: z.p, doba: z.doba, celkem: c });
  const P = delR(kratR(z.p, z.doba.x), r(z.doba.j === 'mesic' ? 12 : 360));
  return uloha(id, u, `Firma vrátila po ${textR(z.doba.x)} ${z.doba.j === 'mesic' ? 'měsících' : 'dnech'} půjčku i s úrokem, celkem ${textKc(c)}. Roční úroková sazba byla ${textP(z.p)}. Kolik korun si firma půjčila?${z.doba.j === 'den' ? ' Rok počítej jako 360 dní.' : ''}`, res, odp(res, [[minusR(c, setin(c, P)), 'Procenta jsi počítal/a z celkové částky. Úrok se ale počítá z jistiny, která je 100 %.'], [minusR(c, setin(c, z.p)), 'Odečetl/a jsi roční procenta z celkové částky. Přepočítej sazbu na danou dobu a jistinu ber jako 100 %.'], [delR(kratR(c, STO), plusR(STO, z.p)), `Sazba ${textP(z.p)} je za rok. Kolik procent je to za ${textDoby(z.doba)}?`], [z.urok, 'To je úrok. Otázka je na půjčenou částku.']]), 'Zjisti, kolik procent jistiny je úrok za danou dobu. Celková částka je pak 100 % a k tomu tahle procenta.');
};

const doba: Gen = (rr, id, u) => {
  for (;;) {
    const z = zadaniU(rr);
    const v = z.doba.j;
    const res = dobaPostup(z.j, z.p, z.urok, v);
    const roky = delR(z.urok, z.rocni);
    return uloha(id, u, `Půjčka ${textKc(z.j)} má roční úrokovou sazbu ${textP(z.p)}. Dlužník ji vrátil najednou a na úroku zaplatil ${textKc(z.urok)}. Na jak dlouho si peníze půjčil? Odpověz v${v === 'mesic' ? ' měsících' : 'e dnech, rok má 360 dní'}.`, res, odp(res, [[roky, `To je doba v rocích. Převeď ji na ${v === 'mesic' ? 'měsíce' : 'dny'}.`]]), `Spočítej úrok za rok a pak za ${v === 'mesic' ? 'měsíc' : 'den'}. Kolikrát se vejde do zaplaceného úroku?`);
  }
};

const nabidky: Gen = (rr, id, u) => {
  for (;;) {
    const [vec, ceny] = rr.vyber(VECI);
    const P = r(rr.vyber(ceny));
    const doby = zamichej(rr, [10, 12, 18, 24, 30, 36]).slice(0, 3);
    const n: Nabidka[] = doby.map((pocet, i) => ({
      nazev: `Banka ${'ABC'[i]}`,
      splatka: r(Math.ceil(((Number(P.c) / pocet) * (1 + rr.cislo(5, 9) / 100 + pocet * 0.005)) / 10) * 10),
      pocet,
      poplatek: r(rr.vyber([0, 0, 300, 500, 900, 1500])),
    }));
    const c = n.map((x) => uverCelkem({ ...x, pujceno: P }));
    const s = [...c].sort(porovnejR);
    if (porovnejR(minusR(s[1], s[0]), r(100)) < 0) continue;
    const res = nabidkyPostup(n, P);
    const minSpl = n.reduce((a, x, i) => (porovnejR(x.splatka, n[a].splatka) < 0 ? i : a), 0);
    if (minSpl === res.nejlepsi) continue;
    return uloha(id, u, `Tři banky nabízejí půjčku ${textKc(P)} na ${vec}. U které zaplatíš celkem nejméně?`, res, volba(n.map((x) => x.nazev), n[res.nejlepsi].nazev), 'U každé banky spočítej splátka · počet splátek a přičti poplatek. Nízká splátka sama nic neznamená.', { diagram: tabulkaNabidek(n) });
  }
};

const slozene: Gen = (rr, id, u) => {
  for (;;) {
    const j = r(rr.vyber([2000, 5000, 8000, 10000, 20000, 40000, 50000, 100000]));
    const p = r(rr.vyber([2, 3, 4, 5, 10]));
    const n = rr.vyber([2, 2, 3]);
    const ptam = rr.vyber<'celkem' | 'rozdil'>(['celkem', 'celkem', 'rozdil']);
    const res = slozenePostup(j, p, n, { ptam });
    if (!rovnaR(res.vysl, res.cele) || (n === 3 && !jeCele(res.vysl))) continue;
    const jedn = kratR(setin(j, p), r(n));
    const uvod = `Na vklad ${textKc(j)} připisuje banka vždy na konci roku ${textP(p)} a další rok úročí i připsaný úrok. Daň zanedbej.`;
    if (ptam === 'celkem') return uloha(id, u, `${uvod} Kolik korun bude na účtu za ${textDoby(let_(n))}?`, res, odp(res, [[plusR(j, jedn), 'Takhle vyjde jednoduché úročení. Tady se další rok úročí i připsaný úrok.'], [minusR(res.vysl, j), 'To je jen úrok. Otázka je na celou částku na účtu.']]), `Počítej rok po roce: první rok ${textP(p)} z vkladu, druhý rok ${textP(p)} z nové částky.`);
    return uloha(id, u, `${uvod} O kolik korun bude úrok za ${textDoby(let_(n))} větší než při jednoduchém úročení?`, res, odp(res, [[plusR(res.vysl, jedn), 'To je celý úrok při složeném úročení. Odečti od něj úrok při jednoduchém úročení.']]), 'Spočítej úrok oběma způsoby. Při jednoduchém úročení je každý rok stejný, při složeném se počítá z částky i s dřívějším úrokem.');
  }
};

const vkladInflace: Gen = (rr, id, u) => {
  for (;;) {
    const c = r(rr.vyber([10000, 20000, 40000, 50000, 80000, 100000, 200000]));
    const [a, b] = [rr.vyber(['2', '3', '4', '5', '1.5', '2.5', '3.5']), rr.vyber(['2', '3', '4', '5', '2.5', '3.5', '6', '8', '10'])].map(d);
    const dn = rr.dalsi() < 0.4;
    if (rovnaR(a, b)) continue;
    const ucet = plusR(c, kratR(setin(c, a), dn ? r(85, 100) : r(1)));
    if (rovnaR(ucet, plusR(c, setin(c, b)))) continue;
    const anoNe = rr.dalsi() < 0.5;
    const res = vkladInflacePostup(c, a, b, { dan: dn, ptam: anoNe ? 'anoNe' : 'rozdil' });
    if (!jeCele(res.vysl)) continue;
    const uvod = `Uložíš ${textKc(c)} na rok s úrokovou sazbou ${textP(a)}.${dn ? ' Z úroku se strhne daň 15 %.' : ' Daň zanedbej.'} Všechny ceny za ten rok vzrostou o ${textP(b)}.`;
    if (anoNe) return uloha(id, u, `${uvod} Budou ti peníze na účtu za rok stačit na stejný nákup, který dnes stojí ${textKc(c)}?`, res, { typ: 'anoNe', ano: res.staci }, 'Spočítej, kolik bude na účtu, a kolik bude stejný nákup stát po zdražení. Pak čísla porovnej.');
    return uloha(id, u, `${uvod} Porovnej je s nákupem, který dnes stojí také ${textKc(c)}. O kolik korun se bude lišit částka na účtu od nové ceny nákupu?`, res, odp(res, [[setin(c, a), 'To je jen úrok. Porovnej částku na účtu s novou cenou.'], [setin(c, b), 'To je jen zdražení. Porovnej částku na účtu s novou cenou.'], ...(dn ? ([[r(absB(minusR(setin(c, a), setin(c, b)).c), minusR(setin(c, a), setin(c, b)).j), 'Zapomněl/a jsi na daň 15 % z úroku.']] as Rady) : [])]), 'Zvlášť spočítej částku na účtu (vklad + úrok) a zvlášť novou cenu nákupu. Pak je odečti.');
  }
};
const absB = (x: bigint) => (x < 0n ? -x : x);

const inflaceLet: Gen = (rr, id, u) => {
  for (;;) {
    const c = r(rr.vyber([1000, 2000, 4000, 5000, 10000, 20000, 50000]));
    const p = [rr.vyber([2, 3, 4, 5, 8, 10, 12, 15]), rr.vyber([2, 3, 4, 5, 8, 10])].map((x) => r(x));
    const proc = rr.dalsi() < 0.4;
    const res = inflacePostup(c, p, { ptam: proc ? 'procenta' : 'cena' });
    if (!rovnaR(res.vysl, res.cele) || (!proc && !jeCele(res.vysl))) continue;
    const soucet = plusR(p[0], p[1]);
    if (proc) return uloha(id, u, `Jeden rok byla inflace ${textP(p[0])}, další rok ${textP(p[1])}. O kolik procent vzrostly ceny za oba roky dohromady?`, inflacePostup(STO, p, { ptam: 'procenta' }), odp(res, [[soucet, 'Procenta nejde sečíst. Druhý rok se zdražuje už zdražená cena.']]), 'Zvol si cenu 100 Kč a spočítej ji po prvním a po druhém roce.', { uvaha: 'Zvol si cenu, se kterou se dobře počítá, třeba 100 Kč.' });
    return uloha(id, u, `Nákup stál ${textKc(c)}. První rok zdražil o ${textP(p[0])}, druhý rok o ${textP(p[1])}. Kolik korun stojí teď?`, res, odp(res, [[plusR(c, setin(c, soucet)), 'Procenta jsi sečetl/a. Druhý rok se ale zdražuje už zdražená cena.'], [minusR(res.vysl, c), 'To je jen zdražení. Otázka je na novou cenu.']]), 'Počítej rok po roce. Druhé zdražení se počítá z ceny po prvním roce.');
  }
};

const smenaPopl: Gen = (rr, id, u) => {
  for (;;) {
    const m = rr.vyber(MENY.filter((x) => x.mnozstvi === 1));
    const l = kurzy(rr, m);
    const c = r(rr.vyber(m.castky));
    const p = r(rr.vyber([1, 2, 3, 5]));
    const kup = rr.dalsi() < 0.5;
    const kurz = kup ? l.prodej : l.nakup;
    const res = smenaPostup({ smer: kup ? 'kupuji' : 'prodavam', castka: c, mena: m.kod, kurz, poplatek: p });
    if (!rovnaR(res.vysl, res.cele) || (rozvoj(res.vysl)?.des.length ?? 9) > 1) continue;
    const bez = kratR(c, kurz);
    const f = setin(bez, p);
    return uloha(id, u, kup ? `Směnárna prodává ${m.kod} za ${textKc(kurz)} a k tomu účtuje poplatek ${textP(p)} z vyměněné částky. Kolik korun celkem zaplatíš za ${textR(c)} ${m.kod}?` : `Směnárna nakupuje ${m.kod} za ${textKc(kurz)} a strhne si poplatek ${textP(p)} z vyměněné částky. Kolik korun dostaneš za ${textR(c)} ${m.kod}?`, res, odp(res, [[bez, 'Zapomněl/a jsi na poplatek.'], [kup ? minusR(bez, f) : plusR(bez, f), kup ? 'Když kupuješ, poplatek zaplatíš navíc.' : 'Když prodáváš, poplatek ti směnárna strhne.'], [f, 'To je jen poplatek.']]), 'Nejdřív vynásob částku kurzem. Poplatek je p % z téhle částky v korunách.');
  }
};

const tamZpet: Gen = (rr, id, u) => {
  const m = rr.vyber(MENY);
  const l = kurzy(rr, m);
  const c = r(rr.vyber(m.castky));
  const res = tamAZpetPostup({ castka: c, mena: m.kod, prodej: l.prodej, nakup: l.nakup, mnozstvi: m.mnozstvi });
  return uloha(id, u, `Koupil/a sis ${textR(c)} ${m.mn}, ale cesta ${m.kam} se zrušila. Ve stejné směnárně je hned prodáváš zpátky. O kolik korun přijdeš?`, res, odp(res, m.mnozstvi > 1 ? [[kratR(res.vysl, r(m.mnozstvi)), `Kurz je za ${m.mnozstvi} ${m.kod}, ne za 1.`]] : [[minusR(l.prodej, l.nakup), 'To je ztráta na jedné jednotce. Kolik jich měníš?']]), 'Kupuješ za „prodej“ a prodáváš za „nákup“. Spočítej obě částky a odečti je.', { diagram: tabulkaListku([l]) });
};

const naCizi: Gen = (rr, id, u) => {
  const m = rr.vyber(MENY);
  const l = kurzy(rr, m);
  const c = r(rr.vyber(m.castky));
  const kc = delR(kratR(c, l.prodej), r(m.mnozstvi));
  const res = smenaPostup({ smer: 'zaKc', castka: kc, mena: m.kod, kurz: l.prodej, mnozstvi: m.mnozstvi });
  return uloha(id, u, `Na cestu ${m.kam} máš ${textKc(kc)}. Kolik ${m.mn} za ně ve směnárně koupíš?`, res, odp(res, [[delR(kratR(kc, r(m.mnozstvi)), l.nakup), 'Vzal/a jsi kurz „nákup“. Směnárna ti ale cizí měnu prodává.'], ...(m.mnozstvi > 1 ? ([[delR(kc, l.prodej), `Kurz je za ${m.mnozstvi} ${m.kod}. Tohle je počet stovek.`]] as Rady) : [])]), 'Směnárna ti cizí měnu prodává. Koruny vyděl kurzem „prodej“.', { diagram: tabulkaListku([l]) });
};

export const TVRZENI_F: [string, boolean, string][] = [
  ['Při jednoduchém úročení je úrok za každý rok stejný.', true, 'Úrok se počítá pořád jen z původní jistiny, a ta se nemění.'],
  ['Při složeném úročení je úrok za druhý rok větší než za první.', true, 'Druhý rok se úročí i úrok připsaný na konci prvního roku.'],
  ['Úrok za 6 měsíců při sazbě 4 % ročně jsou 4 % z jistiny.', false, 'Sazba 4 % je za celý rok. Za 6 měsíců je to polovina, tedy 2 % z jistiny.'],
  ['Když se sazba sníží ze 4 % na 3 %, klesla o 1 procentní bod.', true, 'Rozdíl dvou údajů v procentech se vyjadřuje v procentních bodech: $4 - 3 = 1$.'],
  ['Když je inflace jeden rok 10 % a další rok také 10 %, ceny vzrostly celkem o 20 %.', false, 'Druhý rok se zdražuje už zdražená cena: $1{,}1 \\cdot 1{,}1 = 1{,}21$. Ceny vzrostly o 21 %.'],
  ['Když inflace klesne z 10 % na 3 %, ceny klesají.', false, 'Ceny dál rostou, jen pomaleji: o 3 % za rok. Klesaly by, kdyby byla inflace záporná.'],
  ['Úvěr s nižší měsíční splátkou je vždy levnější.', false, 'Nižší splátku můžeš platit déle. Rozhoduje, kolik zaplatíš celkem i s poplatky.'],
  ['Když inflace za rok je větší než úroková sazba na účtu, koupíš za rok za své úspory méně než dnes.', true, 'Ceny narostly víc než peníze na účtu, a tak kupní síla úspor klesla.'],
  ['Ve směnárně je kurz „prodej“ vyšší než kurz „nákup“.', true, 'Směnárna cizí měnu levněji nakoupí a dráž prodá. Z rozdílu žije.'],
  ['Když jdeš do směnárny pro eura, platí pro tebe kurz „nákup“, protože eura kupuješ.', false, 'Názvy jsou z pohledu směnárny. Eura ti prodává, a tak platí „prodej“.'],
  ['Daň z úroku na účtu se počítá z celé částky na účtu.', false, 'Daň 15 % se počítá jen z úroku. Z vložených peněz se neplatí.'],
  ['Půjčka s úrokem 0 % může být dražší, než kolik sis půjčil/a.', true, 'Můžou k ní patřit poplatky. Proto se dívej na RPSN a na celkovou zaplacenou částku.'],
  ['Když splácíš půjčku po měsících, úrok se počítá z dluhu, který ještě zbývá.', true, 'Dluh se každou splátkou zmenší, a proto je i úrok každý měsíc menší.'],
];
const tvrzeni: Gen = (rr, id, u) => {
  const [t, plati, proc] = rr.vyber(TVRZENI_F);
  return uloha(id, u, `Platí to? ${t}`, vlastni([{ popis: proc }], plati ? '\\text{Ano, platí to.}' : '\\text{Ne, neplatí to.}'), { typ: 'anoNe', ano: plati }, 'Zkus si to na jednoduchých číslech, třeba na 100 Kč nebo 1 000 Kč.');
};

const SLOVNI: Gen[] = [
  // od data do data a úrok
  (rr, id, u) => {
    for (;;) {
      const od = { d: rr.cislo(1, 28), m: rr.cislo(1, 9) };
      const doo = { d: rr.cislo(1, 28), m: rr.cislo(od.m + 1, 12) };
      const t = dnyPostup(od, doo);
      const j = r(rr.vyber([20000, 36000, 40000, 60000, 72000, 90000, 120000, 180000]));
      const p = r(rr.vyber([4, 5, 6, 8, 9, 10, 12]));
      const res = urokPostup({ j, p, doba: { x: t.vysl, j: 'den' }, uver: true });
      if (od.d === doo.d || !jeCele(res.vysl)) continue;
      return uloha(id, u, `Paní Králová si půjčila ${textKc(j)} dne ${textData(od)} a vrátila je ${textData(doo)} téhož roku. Roční úroková sazba byla ${textP(p)}. Jaký úrok zaplatila? Měsíc má 30 dní, rok 360 dní.`, { ...res, kroky: [k(`Nejdřív počet dní: rozdíl měsíců krát 30 a k tomu rozdíl dnů:`, `30 \\cdot (${doo.m} - ${od.m}) + (${doo.d} - ${od.d}) = ${texR(t.vysl)}`), ...res.kroky] }, odp(res, [[setin(j, p), 'To je úrok za celý rok. Spočítej, kolik dní půjčka trvala.'], [delR(kratR(setin(j, p), plusR(t.vysl, r(1))), r(360)), 'Počítal/a jsi o den víc. První den se počítá, poslední už ne.']]), 'Spočítej počet dní (30 · rozdíl měsíců + rozdíl dnů). Pak roční úrok vynásob zlomkem dny/360.');
    }
  },
  // čistý úrok za část roku
  (rr, id, u) => {
    for (;;) {
      const z = zadaniU(rr, ['2', '3', '4', '5', '2.5', '3.5'], 'mesic');
      const res = urokPostup({ ...z, dan: true });
      if (!rovnaR(res.vysl, setin(z.urok, r(85)))) continue;
      return uloha(id, u, `Na spořicí účet uložíš ${textKc(z.j)} na ${textDoby(z.doba)}. Roční úroková sazba je ${textP(z.p)} a z úroku se platí daň 15 %. Kolik korun čistého úroku dostaneš?`, res, odp(res, [[z.urok, 'To je úrok před zdaněním. Ještě odečti daň 15 %.'], [setin(z.rocni, r(85)), `Spočítal/a jsi čistý úrok za celý rok. Doba je ale ${textDoby(z.doba)}.`], [setin(z.urok, r(15)), 'To je daň. Otázka je na to, co ti zůstane.']]), 'Tři kroky: úrok za rok, úrok za danou část roku a nakonec 85 % z něj.');
    }
  },
  // klesající dluh: kolik zbývá po druhé splátce
  (rr, id, u) => {
    for (;;) {
      const D = r(rr.vyber([20000, 24000, 30000, 36000, 40000, 50000, 60000]));
      const p = r(rr.vyber([6, 12, 18, 24]));
      const s = r((Number(D.c) / 1000) * rr.vyber([100, 110, 90, 60]));
      const res = splaceniPostup(D, p, s, 2);
      const u1 = delR(setin(D, p), r(12));
      if (!rovnaR(res.vysl, res.cele) || (rozvoj(res.vysl)?.des.length ?? 9) > 1) continue;
      return uloha(id, u, `Dluh je ${textKc(D)}, roční úroková sazba ${textP(p)}. Splátka je ${textKc(s)} měsíčně a jde z ní nejdřív úrok za ten měsíc, zbytek snižuje dluh. Kolik korun dluhu zbývá po dvou splátkách?`, res, odp(res, [[minusR(D, kratR(s, r(2))), 'Celá splátka dluh nesnižuje. Část z ní je úrok.'], [minusR(D, kratR(minusR(s, u1), r(2))), 'Druhý měsíc se úrok počítá už z menšího dluhu, a tak je menší.'], [minusR(D, minusR(s, u1)), 'To je dluh po první splátce. Spočítej ještě druhou.']]), 'Úrok za měsíc je dvanáctina ročního úroku z dluhu, který zrovna zbývá. Odečti ho od splátky, zbytek sniž z dluhu.');
    }
  },
  // kupní síla
  (rr, id, u) => {
    const [c, p] = rr.vyber<[number, number]>([[10500, 5], [20600, 3], [10200, 2], [11000, 10], [22000, 10], [5200, 4], [54000, 8], [33600, 12], [25000, 25], [42000, 5], [31200, 4]]);
    const res = kupniSilaPostup(r(c), r(p));
    return uloha(id, u, `V obálce doma máš ${textKc(r(c))}. Za rok ceny vzrostly o ${textP(r(p))}. Jaké částce před rokem odpovídá to, co si za ně teď koupíš?`, res, odp(res, [[minusR(r(c), setin(r(c), r(p))), 'Procenta jsi odečetl/a od dnešní částky. Zdražení se ale počítá z původních cen, a tak děl.'], [plusR(r(c), setin(r(c), r(p))), 'Tolik dnes stojí nákup, který dřív stál tolik, kolik máš. Otázka je obráceně.']]), `Zboží, které dřív stálo x, teď stojí x · ${textR(delR(plusR(STO, r(p)), STO))}. Za jaké x to vyjde na tvoji částku?`);
  },
  // nákup v zahraničí, nebo doma
  (rr, id, u) => {
    for (;;) {
      const kurz = r(rr.cislo(244, 262), 10);
      const c = r(rr.vyber([60, 80, 90, 120, 150]));
      const post = r(rr.vyber([5, 8, 10]));
      const cizi = kratR(plusR(c, post), kurz);
      const doma = r(Math.round((Number(cizi.c) / Number(cizi.j) + rr.vyber([-1, 1]) * rr.cislo(6, 35) * 10) / 10) * 10);
      if (!jeCele(cizi) || rovnaR(cizi, doma) || doma.c <= 0n) continue;
      const roz = minusR(doma, cizi);
      const vz = roz.c > 0n;
      const a = vz ? roz : minusR(cizi, doma);
      const res = { kroky: [k('V eurech zaplatíš za boty i poštovné:', `${texR(c)} + ${texR(post)} = ${texR(plusR(c, post))}`), k(`Banka ti eura prodá po ${textKc(kurz)}. V korunách to je:`, `${texR(plusR(c, post))} \\cdot ${texR(kurz)} = ${texR(cizi)}`), k(`Porovnej s cenou doma. ${vz ? 'Levnější je zahraniční' : 'Levnější je český'} obchod, a to o:`, vz ? `${texR(doma)} - ${texR(cizi)} = ${texR(a)}` : `${texR(cizi)} - ${texR(doma)} = ${texR(a)}`)], zadaniTex: '', zaverTex: `r = ${texKc(a)}` };
      const bez = minusR(doma, kratR(c, kurz));
      const o = odp({ ...res, vysl: a, cele: a, tex: texKc(a), jednotka: 'Kč' }, [[bez.c < 0n ? r(-bez.c, bez.j) : bez, 'Zapomněl/a jsi na poštovné.'], [cizi, 'To je cena v zahraničním obchodě v korunách. Porovnej ji s cenou doma.']]);
      return uloha(id, u, `Boty stojí v českém obchodě ${textKc(doma)}. V zahraničním e-shopu stojí ${textR(c)} EUR a poštovné je ${textR(post)} EUR. Banka přepočítá platbu kurzem ${textKc(kurz)} za 1 EUR. O kolik korun se nákup v obou obchodech liší?`, res, o, 'Nejdřív sečti eura (boty i poštovné) a převeď je na koruny. Pak ceny odečti.');
    }
  },
  // spořit, nebo na splátky
  (rr, id, u) => {
    const n = rr.vyber([10, 12]);
    const spl = rr.vyber([1150, 1250, 1350, 1700, 2100]);
    const cena = Math.floor((spl * n) / rr.vyber([1.12, 1.15, 1.2]) / 500) * 500;
    const popl = rr.vyber([290, 390, 490]);
    const res = uverPostup({ pujceno: r(cena), splatka: r(spl), pocet: n, poplatek: r(popl) });
    const c = r(spl * n + popl);
    return uloha(id, u, `Telefon stojí ${textKc(r(cena))}. Obchod ho nabízí na ${n} měsíčních splátek po ${textKc(r(spl))}, na začátku se platí poplatek ${textKc(r(popl))}. Kolik korun ušetříš, když si na telefon našetříš a koupíš ho najednou?`, res, odp(res, [[c, 'Tolik zaplatíš na splátky celkem. O kolik je to víc než cena telefonu?'], [r(spl * n - cena), 'Zapomněl/a jsi na poplatek.']]), 'Ušetříš přeplatek: spočítej, kolik zaplatíš na splátky celkem, a odečti cenu telefonu.');
  },
  // zbytek dovolené zpátky na koruny
  (rr, id, u) => {
    const m = rr.vyber(MENY.filter((x) => x.mnozstvi === 1 && x.kod !== 'PLN'));
    const l = kurzy(rr, m);
    const c = rr.vyber([200, 300, 400]);
    const zb = rr.vyber([20, 30, 50, 60]);
    const a = kratR(r(c), l.prodej);
    const b = kratR(r(zb), l.nakup);
    const x = minusR(a, b);
    const res = { zadaniTex: '', kroky: [k(`Před cestou cizí měnu kupuješ, platí „prodej“ ${textKc(l.prodej)}:`, `${c} \\cdot ${texR(l.prodej)} = ${texR(a)}`), k(`Po cestě zbytek prodáváš, platí „nákup“ ${textKc(l.nakup)}:`, `${zb} \\cdot ${texR(l.nakup)} = ${texR(b)}`), k('Dovolená tě stála rozdíl:', `${texR(a)} - ${texR(b)} = ${texR(x)}`)], zaverTex: `x = ${texKc(x)}` };
    return uloha(id, u, `Před cestou ${m.kam} sis koupil/a ${c} ${m.mn}. Zbylo ti ${zb} ${m.mn}, které jsi po návratu vyměnil/a zpátky na koruny. Kolik korun tě utracené peníze doopravdy stály?`, res, odp({ ...res, vysl: x, cele: x, tex: texKc(x), jednotka: 'Kč' }, [[kratR(r(c - zb), l.prodej), 'Zbytek jsi neprodal/a za „prodej“. Směnárna ho od tebe koupila za „nákup“.'], [kratR(r(c - zb), l.nakup), 'Cizí měnu jsi kupoval/a za „prodej“, jen zbytek jsi prodal/a za „nákup“.'], [a, 'Tolik jsi zaplatil/a před cestou. Za zbytek jsi ale koruny dostal/a zpátky.']]), 'Spočítej, kolik jsi zaplatil/a před cestou (kurz „prodej“) a kolik dostal/a zpátky za zbytek (kurz „nákup“).', { diagram: tabulkaListku([l]) });
  },
];
const slovni: Gen = (rr, id, u) => rr.vyber(SLOVNI)(rr, id, u);

// ---------------------------------------------------------------------------
// Typy a úrovně

const TAB: Record<Uroven, [string, number, Gen][]> = {
  1: [
    ['pojmy', 0.2, pojmy],
    ['rok', 0.24, rok],
    ['dan', 0.12, dan],
    ['kurz', 0.18, kurzJeden],
    ['inflace', 0.16, inflaceRok],
    ['smer', 0.1, nakupProdej],
  ],
  2: [
    ['urok', 0.25, urokCast],
    ['celkem', 0.15, celkem],
    ['dny', 0.13, dny],
    ['sazba', 0.13, sazba],
    ['uver', 0.16, uver],
    ['listek', 0.18, listek],
  ],
  3: [
    ['jistina', 0.1, jistina],
    ['doba', 0.07, doba],
    ['nabidky', 0.09, nabidky],
    ['slozene', 0.1, slozene],
    ['vkladInflace', 0.09, vkladInflace],
    ['inflaceLet', 0.08, inflaceLet],
    ['poplatek', 0.07, smenaPopl],
    ['tamZpet', 0.05, tamZpet],
    ['naCizi', 0.07, naCizi],
    ['tvrzeni', 0.08, tvrzeni],
    ['slovni', 0.2, slovni],
  ],
};

export function generuj(uroven: Uroven, seed: number, volby: { typ?: string } = {}): Priklad {
  const rr = rng(seed);
  rr.dalsi();
  const typ = vyberTyp(rr, TAB[uroven].map(([a, v]) => [a, v] as [string, number]), volby.typ);
  const g = TAB[uroven].find(([a]) => a === typ)![2];
  return g(rr, `fi${uroven}-${typ}-${seed}`, uroven);
}

/** Pro testy. */
export const TYPY = Object.fromEntries(Object.entries(TAB).map(([u, t]) => [u, t.map(([a]) => a)]));
export const POCET_SLOVNICH = SLOVNI.length;
export const slovniUloha = (i: number, seed: number) => SLOVNI[i](rng(seed), `fi3-slovni${i}-${seed}`, 3);
