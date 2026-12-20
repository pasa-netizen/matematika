// Generátor příkladů k tématu 2.44 (pravděpodobnost). Úrovně podle metodické podpory RVP ZV 2025
// u MAT-MAT-004-ZV9-013:
//   Na začátku: „Určí, zda výskyt určitého náhodného jevu je jistý, pravděpodobný nebo nemožný.“: jev jistý,
//     možný, nebo nemožný; k tomu nejjednodušší výpočty na kostce a kole štěstí (ilustrativní úloha RVP:
//     „Jaká je pravděpodobnost, že na hrací kostce padne 6?“) a slovo na stupnici;
//   Na cestě: „Porovná pravděpodobnost dvou nebo více náhodných jevů s použitím popisných slov.“,
//     „Vypočítá pravděpodobnost výskytu elementárního jevu, přičemž odpověď je vyjádřena zlomkem nebo
//     desetinným číslem, a zařadí získané hodnoty na stupnici od 0 (nemožné) do 1 (jisté).“: sáček,
//     losování, tombola, kartičky, porovnání dvou sáčků, opačný jev, relativní četnost, očekávaný počet;
//   Splněno: „Vypočítá pravděpodobnost jevů v konečném prostoru.“, „Používá širokou škálu zobrazení, jako
//     jsou stromové diagramy a kontingenční tabulky …“: dvě kostky (ilustrativní úlohy RVP: součet 7,
//     aspoň jedna šestka), mince, tahy s vracením a bez vracení, „aspoň jedna“, strom s desetinnými
//     čísly, kontingenční tabulka (i výběr jen z jednoho řádku nebo sloupce).
// Situace jsou smyšlené, výpočty dělá knihovna pravdepodobnost.ts.

import {
  dveKostkyPostup,
  dvoustupnovyPostup,
  kontingencniPostup,
  mincePostup,
  ocekavanyPostup,
  opacnyPostup,
  porovnaniPostup,
  q,
  relativniPostup,
  slovo,
  SLOVA,
  tahyPostup,
  textJevuDvou,
  textJevuTahu,
  zakladPostup,
  zDes,
  kulicek,
  pocetBarvy,
  tvarPoctu,
  type Barva,
  type JevDvou,
  type JevTahu,
  type KontDotaz,
  type KontTabulka,
  type ReseniP,
} from './pravdepodobnost.ts';
import type { DiagramZadani } from './grafy.ts';
import { zkrat, type Zlomek } from './zlomky.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';
import { odpCislo, priklad, zamichej, type Rng } from './generator-prumer.ts';
import { textD } from './desetinna.ts';

type Gen = (rr: Rng, id: string, u: Uroven) => Priklad;

/** Odpověď pravděpodobností; tex je poslední člen závěru postupu. */
export function odpPst(r: ReseniP & { p: Zlomek }): Odpoved {
  return { typ: 'pst', hodnota: zkrat(r.p), tex: r.zaverTex.split(' = ').at(-1)! };
}
const volba = (moznosti: string[], spravne: string): Odpoved => ({ typ: 'volba', moznosti, spravne: moznosti.indexOf(spravne) });

const NAPOVEDA_PST = 'Spočítej všechny možné výsledky a výsledky, při kterých jev nastane (příznivé). Pravděpodobnost je příznivé děleno všemi.';

// ---------------------------------------------------------------------------
// Kostka

interface JevKostky {
  text: string;
  plati: (x: number) => boolean;
}
function jevyKostky(rr: Rng): JevKostky[] {
  const k = rr.cislo(1, 6);
  const v = rr.cislo(1, 5);
  const m = rr.cislo(2, 6);
  return [
    { text: 'padne šestka', plati: (x) => x === 6 },
    { text: `padne číslo ${k}`, plati: (x) => x === k },
    { text: 'padne sudé číslo', plati: (x) => x % 2 === 0 },
    { text: 'padne liché číslo', plati: (x) => x % 2 === 1 },
    { text: `padne číslo větší než ${v}`, plati: (x) => x > v },
    { text: `padne číslo menší než ${m}`, plati: (x) => x < m },
    { text: 'padne číslo dělitelné třemi', plati: (x) => x % 3 === 0 },
    { text: 'padne prvočíslo', plati: (x) => [2, 3, 5].includes(x) },
    { text: 'nepadne šestka', plati: (x) => x !== 6 },
  ];
}
const KOSTKA = [1, 2, 3, 4, 5, 6];
function vycetCisel(c: number[]): string {
  if (!c.length) return 'žádné číslo';
  if (c.length === 1) return `číslo ${c[0]}`;
  return `čísla ${c.slice(0, -1).join(', ')} a ${c.at(-1)}`;
}

const BARVY: Barva[] = [
  { nazev: 'červená', mn: 'červených', pismeno: 'Č', pocet: 0 },
  { nazev: 'modrá', mn: 'modrých', pismeno: 'M', pocet: 0 },
  { nazev: 'zelená', mn: 'zelených', pismeno: 'Z', pocet: 0 },
  { nazev: 'žlutá', mn: 'žlutých', pismeno: 'Ž', pocet: 0 },
  { nazev: 'bílá', mn: 'bílých', pismeno: 'B', pocet: 0 },
];
const akuz = (b: Barva) => b.nazev.replace(/á$/, 'ou');

function sacek(rr: Rng, k: number, lo: number, hi: number): Barva[] {
  return zamichej(rr, BARVY)
    .slice(0, k)
    .map((b) => ({ ...b, pocet: rr.cislo(lo, hi) }));
}
const obsahSacku = (b: Barva[]) => {
  const t = b.map((x) => pocetBarvy(x));
  return t.length === 1 ? t[0] : `${t.slice(0, -1).join(', ')} a ${t.at(-1)}`;
};
/** „V sáčku jsou 3 červené a 5 modrých kuliček.“ (sloveso podle prvního, podstatné jméno podle posledního počtu) */
const vSacku = (b: Barva[]) => `V sáčku ${tvarPoctu(b[0].pocet, ['je', 'jsou', 'je'])} ${obsahSacku(b)} ${tvarPoctu(b.at(-1)!.pocet, ['kulička', 'kuličky', 'kuliček'])}.`;

// ---------------------------------------------------------------------------
// Úroveň 1: Na začátku

const JEVY_JISTOTA: { veta: string; jev: string; m: number; n: number; vsechny: string; priznive: string }[] = [
  { veta: 'Hodíš hrací kostkou a padne číslo menší než 7.', jev: 'padne číslo menší než 7', m: 6, n: 6, vsechny: 'čísla 1 až 6', priznive: 'všech šest čísel' },
  { veta: 'Hodíš hrací kostkou a padne 0.', jev: 'padne 0', m: 0, n: 6, vsechny: 'čísla 1 až 6', priznive: '' },
  { veta: 'Hodíš hrací kostkou a padne číslo větší než 6.', jev: 'padne číslo větší než 6', m: 0, n: 6, vsechny: 'čísla 1 až 6', priznive: '' },
  { veta: 'Hodíš hrací kostkou a padne sudé číslo.', jev: 'padne sudé číslo', m: 3, n: 6, vsechny: 'čísla 1 až 6', priznive: 'čísla 2, 4 a 6' },
  { veta: 'Hodíš hrací kostkou a padne sudé nebo liché číslo.', jev: 'padne sudé nebo liché číslo', m: 6, n: 6, vsechny: 'čísla 1 až 6', priznive: 'všech šest čísel' },
  { veta: 'Hodíš hrací kostkou a padne pětka.', jev: 'padne pětka', m: 1, n: 6, vsechny: 'čísla 1 až 6', priznive: 'číslo 5' },
  { veta: 'Hodíš mincí a padne líc.', jev: 'padne líc', m: 1, n: 2, vsechny: 'líc a rub', priznive: 'líc' },
  { veta: 'Na kole štěstí jsou čísla 1 až 8 a šipka se zastaví na čísle 9.', jev: 'padne 9', m: 0, n: 8, vsechny: 'čísla 1 až 8', priznive: '' },
  { veta: 'Na kole štěstí jsou čísla 1 až 8 a šipka se zastaví na čísle menším než 10.', jev: 'padne číslo menší než 10', m: 8, n: 8, vsechny: 'čísla 1 až 8', priznive: 'všech osm čísel' },
];
const MOZNOSTI_JISTOTY = ['jistý', 'může, ale nemusí nastat', 'nemožný'];

const jev: Gen = (rr, id, u) => {
  // polovina úloh se sáčkem, kde je jedna barva někdy nulová, aby se střídaly všechny tři odpovědi
  if (rr.dalsi() < 0.4) {
    const c = rr.cislo(0, 6);
    const mo = c === 0 ? rr.cislo(2, 6) : rr.vyber([0, 0, rr.cislo(1, 6)]);
    const bc: Barva = { ...BARVY[0], pocet: c };
    const bm: Barva = { ...BARVY[1], pocet: mo };
    const ptamB = rr.dalsi() < 0.5 ? bc : bm;
    const n = c + mo;
    const m = ptamB.pocet;
    const r = zakladPostup({ m, n, jev: `vytáhneš ${akuz(ptamB)}`, vsechny: `${kulicek(n)} v sáčku`, priznive: pocetBarvy(ptamB), stupnice: true });
    const s = m === 0 ? 'nemožný' : m === n ? 'jistý' : 'může, ale nemusí nastat';
    r.zaverTex = `\\text{${s}}`;
    return priklad(id, u, `${vSacku([bc, bm].filter((x) => x.pocet))} Naslepo vytáhneš jednu kuličku. Jev „vytáhneš ${akuz(ptamB)}“ je:`, r, volba(MOZNOSTI_JISTOTY, s), 'Jistý jev nastane vždy, nemožný nikdy. Kdyby mohl nastat i nenastat, není ani jistý, ani nemožný.');
  }
  const j = rr.vyber(JEVY_JISTOTA);
  const r = zakladPostup({ m: j.m, n: j.n, jev: j.jev, vsechny: j.vsechny, priznive: j.priznive, stupnice: true });
  const s = j.m === 0 ? 'nemožný' : j.m === j.n ? 'jistý' : 'může, ale nemusí nastat';
  r.zaverTex = `\\text{${s}}`;
  return priklad(id, u, `${j.veta} Tento jev je:`, r, volba(MOZNOSTI_JISTOTY, s), 'Jistý jev nastane vždy, nemožný nikdy. Kdyby mohl nastat i nenastat, není ani jistý, ani nemožný.');
};

const kostka: Gen = (rr, id, u) => {
  for (;;) {
    const j = rr.vyber(jevyKostky(rr));
    const c = KOSTKA.filter(j.plati);
    if (!c.length || c.length === 6) continue;
    const r = zakladPostup({ m: c.length, n: 6, jev: j.text, vsechny: 'čísla 1, 2, 3, 4, 5 a 6', priznive: vycetCisel(c) });
    return priklad(id, u, `Hodíš jednou hrací kostkou. Jaká je pravděpodobnost, že ${j.text}?`, r, odpPst(r), NAPOVEDA_PST);
  }
};

const BARVY_KOLA = ['modrá', 'červená', 'zelená', 'žlutá'];
/** Přídavné jméno u slova „pole“ podle počtu: 1 modré, 2 modrá, 5 modrých. */
const barvaPole = (x: string, n: number) => tvarPoctu(n, [x.replace(/á$/, 'é'), x, x.replace(/á$/, 'ých')]);
const kolo: Gen = (rr, id, u) => {
  const n = rr.vyber([4, 6, 8, 10, 12]);
  const k = rr.cislo(2, 3);
  const pocty = Array.from({ length: k }, () => 1);
  for (let i = k; i < n; i++) pocty[rr.cislo(0, k - 1)]++;
  const b = rr.cislo(0, k - 1);
  const barvy = BARVY_KOLA.slice(0, k);
  const popis = barvy.map((x, i) => `${pocty[i]} ${barvaPole(x, pocty[i])}`);
  const naPoli = `${barvy[b].replace(/á$/, 'ém')} poli`;
  const r = zakladPostup({ m: pocty[b], n, jev: `šipka se zastaví na ${naPoli}`, vsechny: `${n} stejně velkých polí`, priznive: `${pocty[b]} ${barvaPole(barvy[b], pocty[b])} ${tvarPoctu(pocty[b], ['pole', 'pole', 'polí'])}`, stupnice: true });
  return priklad(id, u, `Kolo štěstí má ${n} stejně velkých polí: ${popis.slice(0, -1).join(', ')} a ${popis.at(-1)}. Jaká je pravděpodobnost, že se šipka zastaví na ${naPoli}?`, r, odpPst(r), 'Všech výsledků je tolik, kolik je polí. Příznivá jsou pole dané barvy.');
};

const slovoG: Gen = (rr, id, u) => {
  const cil = rr.vyber(SLOVA);
  for (;;) {
    const n = rr.vyber([5, 6, 8, 10, 12, 20]);
    const m = cil === 'nemožný' ? 0 : cil === 'jistý' ? n : cil === 'půl na půl' ? n / 2 : cil === 'málo pravděpodobný' ? rr.cislo(1, Math.ceil(n / 2) - 1) : rr.cislo(Math.floor(n / 2) + 1, n - 1);
    if (!Number.isInteger(m)) continue;
    const vyhra = rr.dalsi() < 0.5;
    const veta = vyhra
      ? `Ve třídní tombole je ${n} losů a ${m === 0 ? 'žádný nevyhrává' : m === n ? 'všechny vyhrávají' : `${m} z nich ${tvarPoctu(m, ['vyhrává', 'vyhrávají', 'vyhrává'])}`}. Vytáhneš jeden los. Jev „vyhraješ“ je:`
      : `V krabici je ${n} kartiček a ${m === 0 ? 'žádná nemá' : m === n ? 'všechny mají' : `${m} z nich ${tvarPoctu(m, ['má', 'mají', 'má'])}`} hvězdičku. Vytáhneš jednu kartičku. Jev „kartička má hvězdičku“ je:`;
    const r = zakladPostup({ m, n, jev: vyhra ? 'vyhraješ' : 'kartička má hvězdičku', vsechny: vyhra ? `${n} losů` : `${n} kartiček`, priznive: vyhra ? `${m} výherních` : `${m} s hvězdičkou`, stupnice: true });
    const s = slovo(r.p);
    r.zaverTex = `\\text{${s}}`;
    return priklad(id, u, veta, r, volba([...SLOVA], s), 'Porovnej pravděpodobnost s polovinou: menší než polovina je málo pravděpodobný jev, větší je pravděpodobný. Nula je nemožný, jednička jistý jev.');
  }
};

// ---------------------------------------------------------------------------
// Úroveň 2: Na cestě

const zaklad: Gen = (rr, id, u) => {
  const druh = rr.cislo(0, 3);
  if (druh === 0) {
    const b = sacek(rr, rr.cislo(2, 3), 1, 9);
    const N = b.reduce((s, x) => s + x.pocet, 0);
    const i = rr.cislo(0, b.length - 1);
    const i2 = (i + 1) % b.length;
    const dvojbarva = b.length === 3 && rr.dalsi() < 0.4;
    const m = dvojbarva ? b[i].pocet + b[i2].pocet : b[i].pocet;
    const jevT = dvojbarva ? `vytáhneš ${akuz(b[i])} nebo ${akuz(b[i2])}` : `vytáhneš ${akuz(b[i])}`;
    const r = zakladPostup({ m, n: N, jev: jevT, vsechny: `${b.map((x) => x.pocet).join(' + ')} = ${kulicek(N)}`, priznive: dvojbarva ? `${pocetBarvy(b[i])} a ${pocetBarvy(b[i2])}, celkem ${m}` : pocetBarvy(b[i]), des: true });
    return priklad(id, u, `${vSacku(b)} Naslepo vytáhneš jednu. Jaká je pravděpodobnost, že ${jevT}?`, r, odpPst(r), 'Všechny kuličky v sáčku jsou všechny možné výsledky. Příznivé jsou kuličky hledané barvy.');
  }
  if (druh === 1) {
    const d = rr.cislo(8, 17);
    const c = rr.cislo(8, 17);
    const ptam = rr.vyber(['dívka', 'chlapec']);
    const m = ptam === 'dívka' ? d : c;
    const r = zakladPostup({ m, n: d + c, jev: `vylosuje ${ptam === 'dívka' ? 'dívku' : 'chlapce'}`, vsechny: `${d} + ${c} = ${d + c} žáků`, priznive: `${m} ${ptam === 'dívka' ? tvarPoctu(m, ['dívka', 'dívky', 'dívek']) : tvarPoctu(m, ['chlapec', 'chlapci', 'chlapců'])}`, des: true });
    return priklad(id, u, `Ve třídě je ${d} dívek a ${c} chlapců. Učitelka losuje jednoho žáka, který bude mluvčím třídy. Jaká je pravděpodobnost, že to bude ${ptam}?`, r, odpPst(r), 'Každý žák má stejnou šanci. Všech výsledků je tolik, kolik je žáků ve třídě.');
  }
  if (druh === 2) {
    const N = rr.vyber([50, 80, 100, 120, 150, 200, 250]);
    const k = rr.cislo(3, Math.floor(N / 4));
    const r = zakladPostup({ m: k, n: N, jev: 'vyhraješ', vsechny: `${N} losů`, priznive: `${k} výherních losů`, des: true });
    return priklad(id, u, `V tombole je ${N} losů a ${k} z nich vyhrává. Koupíš si jeden los. Jaká je pravděpodobnost, že vyhraješ?`, r, odpPst(r), 'Všech výsledků je tolik, kolik je losů. Příznivé jsou výherní losy.');
  }
  for (;;) {
    const n = rr.vyber([10, 12, 15, 20, 24, 25, 30]);
    const t = rr.vyber([
      { text: 'číslo dělitelné třemi', p: (x: number) => x % 3 === 0 },
      { text: 'číslo dělitelné pěti', p: (x: number) => x % 5 === 0 },
      { text: 'dvojmístné číslo', p: (x: number) => x >= 10 },
      { text: 'sudé číslo', p: (x: number) => x % 2 === 0 },
      { text: 'číslo větší než 7', p: (x: number) => x > 7 },
      { text: 'prvočíslo', p: (x: number) => [2, 3, 5, 7, 11, 13, 17, 19, 23, 29].includes(x) },
    ]);
    const c = Array.from({ length: n }, (_, i) => i + 1).filter(t.p);
    if (c.length < 2 || c.length === n) continue;
    const r = zakladPostup({ m: c.length, n, jev: `vytáhneš ${t.text}`, vsechny: `kartičky 1 až ${n}, celkem ${n}`, priznive: vycetCisel(c), des: true });
    return priklad(id, u, `V krabici jsou kartičky s čísly 1 až ${n}, každé číslo jednou. Vytáhneš jednu kartičku. Jaká je pravděpodobnost, že na ní bude ${t.text}?`, r, odpPst(r), 'Vypiš čísla, která podmínku splňují, a spočítej je. Všech kartiček je tolik, kolik je čísel.');
  }
};

const porovnani: Gen = (rr, id, u) => {
  for (;;) {
    const a = { nazev: 'Sáček A', m: rr.cislo(1, 8), n: rr.cislo(4, 12) };
    const b = { nazev: 'Sáček B', m: rr.cislo(1, 8), n: rr.cislo(4, 12) };
    const stejne = rr.dalsi() < 0.2;
    if (stejne) {
      const k = rr.cislo(2, 3);
      b.m = a.m * k;
      b.n = a.n * k;
    }
    if (a.m >= a.n || b.m >= b.n || b.n > 24 || (a.m === b.m && a.n === b.n)) continue;
    // počet červených sám nesmí prozradit odpověď vždy
    const r = porovnaniPostup(a, b, 'vytáhneš červenou');
    const zaver = r.vetsi === 0 ? 'Stejná šance' : r.vetsi > 0 ? 'Sáček A' : 'Sáček B';
    return priklad(
      id,
      u,
      `V sáčku A ${tvarPoctu(a.m, ['je', 'jsou', 'je'])} ${a.m} ${tvarPoctu(a.m, ['červená', 'červené', 'červených'])} a ${a.n - a.m} ${tvarPoctu(a.n - a.m, ['modrá', 'modré', 'modrých'])}, v sáčku B ${b.m} ${tvarPoctu(b.m, ['červená', 'červené', 'červených'])} a ${b.n - b.m} ${tvarPoctu(b.n - b.m, ['modrá', 'modré', 'modrých'])}. Chceš vytáhnout červenou kuličku. Ze kterého sáčku je to pravděpodobnější?`,
      r,
      volba(['Sáček A', 'Sáček B', 'Stejná šance'], zaver),
      'Spočítej pravděpodobnost pro každý sáček zvlášť a zlomky porovnej. Nerozhoduje, kde je víc červených, ale jaká část kuliček je červená.',
    );
  }
};

const opacny: Gen = (rr, id, u) => {
  const druh = rr.cislo(0, 2);
  if (druh === 0) {
    const p = rr.cislo(1, 9) / 10;
    const r = opacnyPostup(zDes(p), 'bude pršet', 'nebude pršet', { desetinne: true });
    return priklad(id, u, `Podle předpovědi je pravděpodobnost, že zítra bude pršet, ${textD({ n: Math.round(p * 10), d: 1 })}. Jaká je pravděpodobnost, že pršet nebude?`, r, odpPst(r), 'Prší, nebo neprší: jedno z toho nastane určitě. Obě pravděpodobnosti dají dohromady 1.');
  }
  if (druh === 1) {
    const j = rr.vyber([8, 10, 12, 15, 20, 25]);
    const c = rr.cislo(1, j - 1);
    const p = q(c, j);
    const r = opacnyPostup(p, 'vyhraješ', 'nevyhraješ');
    return priklad(id, u, `Pravděpodobnost, že v soutěži vyhraješ cenu, je $\\frac{${p.c}}{${p.j}}$. Jaká je pravděpodobnost, že nevyhraješ?`, r, odpPst(r), 'Vyhraješ, nebo nevyhraješ: obě pravděpodobnosti dají dohromady 1.');
  }
  const proc = rr.vyber([5, 8, 12, 15, 25, 35, 45, 60, 72, 85]);
  const p = q(proc, 100);
  const r = opacnyPostup(p, 'výrobek je vadný', 'výrobek je v pořádku', { desetinne: true });
  return priklad(id, u, `Pravděpodobnost, že náhodně vybraný výrobek je vadný, je ${proc} %, tedy ${textD({ n: proc, d: 2 }).replace(/0$/, '')}. Jaká je pravděpodobnost, že je v pořádku?`, r, odpPst(r), 'Výrobek je vadný, nebo v pořádku. Obě pravděpodobnosti dají dohromady 1 (100 %).');
};

const relativni: Gen = (rr, id, u) => {
  if (rr.dalsi() < 0.5) {
    const n = rr.vyber([20, 25, 40, 50, 60, 100]);
    const k = rr.cislo(Math.floor(n * 0.4), Math.floor(n * 0.85));
    const r = relativniPostup(k, n, { jev: 'výhra' });
    return priklad(id, u, `Fotbalový tým odehrál ${n} zápasů a ${k} z nich vyhrál. Jaká je relativní četnost výher? Můžeš ji napsat zlomkem, desetinným číslem i v procentech.`, r, odpPst(r), 'Relativní četnost je počet výher dělený počtem všech zápasů.');
  }
  const n = rr.vyber([30, 60, 120, 300, 600]);
  const k = Math.max(1, Math.round(n / 6) + rr.cislo(-Math.ceil(n / 30), Math.ceil(n / 30)));
  const r = relativniPostup(k, n, { jev: 'padne šestka', teorie: q(1, 6) });
  return priklad(id, u, `Ema hodila kostkou ${n}krát a šestka padla ${k}krát. Jaká je relativní četnost šestek?`, r, odpPst(r), 'Relativní četnost je počet šestek dělený počtem všech hodů.');
};

const ocekavany: Gen = (rr, id, u) => {
  const v = rr.cislo(0, 2);
  if (v === 0) {
    const N = rr.vyber([60, 120, 300, 600, 900]);
    const r = ocekavanyPostup(q(1, 6), N, 'padne šestka');
    return priklad(id, u, `Hodíš kostkou ${N}krát. Kolikrát přibližně padne šestka?`, r, odpCislo(r.pocet), 'Pravděpodobnost šestky je 1/6. Vynásob ji počtem hodů.', undefined, 'krát');
  }
  if (v === 1) {
    const N = rr.vyber([50, 100, 200, 500]);
    const r = ocekavanyPostup(q(1, 2), N, 'padne líc');
    return priklad(id, u, `Hodíš mincí ${N}krát. Kolikrát přibližně padne líc?`, r, odpCislo(r.pocet), 'Pravděpodobnost lícu je 1/2. Vynásob ji počtem hodů.', undefined, 'krát');
  }
  for (;;) {
    const n = rr.vyber([4, 5, 8, 10]);
    const m = rr.cislo(1, n - 1);
    const N = rr.vyber([40, 80, 100, 200]);
    if (((m * N) / n) % 1) continue;
    const r = ocekavanyPostup(q(m, n), N, 'šipka se zastaví na zeleném poli');
    return priklad(id, u, `Kolo štěstí má ${n} ${tvarPoctu(n, ['stejné pole', 'stejná pole', 'stejných polí'])} a ${m} z nich ${tvarPoctu(m, ['je zelené', 'jsou zelená', 'je zelených'])}. Kolo roztočíš ${N}krát. Kolikrát přibližně se šipka zastaví na zeleném poli?`, r, odpCislo(r.pocet), 'Spočítej pravděpodobnost zeleného pole a vynásob ji počtem pokusů.', undefined, 'krát');
  }
};

// ---------------------------------------------------------------------------
// Úroveň 3: Splněno

const dveKostky: Gen = (rr, id, u) => {
  for (;;) {
    const jevy: JevDvou[] = [
      { typ: 'soucet', k: rr.cislo(2, 12) },
      { typ: 'soucet', k: 7 },
      { typ: 'soucetAspon', k: rr.cislo(8, 11) },
      { typ: 'soucetNejvys', k: rr.cislo(3, 6) },
      { typ: 'aspon', k: 6 },
      { typ: 'aspon', k: rr.cislo(1, 6) },
      { typ: 'stejna' },
      { typ: 'ruzna' },
      { typ: 'obeSuda' },
      { typ: 'rozdil', k: rr.cislo(1, 3) },
    ];
    const j = rr.vyber(jevy);
    const r = dveKostkyPostup(j);
    if (r.m === 0) continue;
    return priklad(id, u, `Hodíš současně dvěma hracími kostkami. Jaká je pravděpodobnost, že ${textJevuDvou(j)}?`, r, odpPst(r), 'Nakresli tabulku 6 × 6: řádek je první kostka, sloupec druhá. Všech výsledků je 36. Spočítej políčka, kde jev nastane.');
  }
};

const mince: Gen = (rr, id, u) => {
  const n = rr.vyber([2, 3]);
  const typ = rr.vyber(['presne', 'aspon'] as const);
  const k = typ === 'presne' ? rr.cislo(0, n) : rr.cislo(1, n);
  const r = mincePostup(n, { typ, k });
  const kolik = (x: number) => (x === 0 ? 'ani jednou' : x === 1 ? 'jednou' : x === 2 ? 'dvakrát' : 'třikrát');
  const t = typ === 'presne' ? (k === 0 ? 'nepadne ani jeden líc' : `padne líc přesně ${kolik(k)}`) : `padne líc aspoň ${kolik(k)}`;
  return priklad(id, u, `Hodíš ${n === 2 ? 'dvakrát' : 'třikrát'} mincí. Jaká je pravděpodobnost, že ${t}?`, r, odpPst(r), 'Nakresli stromový diagram: z každého hodu vedou dvě větve, líc a rub, obě s pravděpodobností 1/2. Pravděpodobnosti na cestě násob, cesty sečti.');
};

function jevTahu(rr: Rng, b: Barva[]): JevTahu {
  const i = rr.cislo(0, b.length - 1);
  const k = (i + 1 + rr.cislo(0, b.length - 2)) % b.length;
  return rr.vyber<JevTahu>([{ typ: 'obe', b: i }, { typ: 'stejne' }, { typ: 'ruzne' }, { typ: 'poradi', b1: i, b2: k }, { typ: 'obe', b: k }]);
}
const textTahu = (j: JevTahu, b: Barva[]) => (j.typ === 'poradi' ? `první vytažená kulička bude ${b[j.b1].nazev} a druhá ${b[j.b2].nazev}` : textJevuTahu(j, b).replace('obě kuličky jsou', 'obě kuličky budou').replace('má jinou', 'bude mít jinou').replace('mají stejnou', 'budou mít stejnou'));

const tahy = (vraceni: boolean, aspon = false): Gen => (rr, id, u) => {
  for (;;) {
    const b = sacek(rr, rr.cislo(2, 3), 1, 6);
    if (b.reduce((s, x) => s + x.pocet, 0) < 4) continue;
    const j: JevTahu = aspon ? { typ: 'aspon', b: rr.cislo(0, b.length - 1) } : jevTahu(rr, b);
    const r = tahyPostup(b, vraceni, j);
    if (r.p.c === 0 || r.p.c === r.p.j) continue;
    const jak = vraceni ? 'Vytáhneš jednu kuličku, podíváš se na ni, vrátíš ji zpátky a zamícháš. Pak vytáhneš druhou.' : 'Vytáhneš jednu kuličku a nevrátíš ji. Pak vytáhneš druhou.';
    const otazka = aspon ? `aspoň jedna z vytažených kuliček bude ${b[(j as { b: number }).b].nazev}` : textTahu(j, b);
    return priklad(id, u, `${vSacku(b)} ${jak} Jaká je pravděpodobnost, že ${otazka}?`, r, odpPst(r), vraceni ? 'S vracením je při druhém tahu v sáčku stejně kuliček jako při prvním. Nakresli strom, pravděpodobnosti na cestě násob, cesty sečti.' : 'Bez vracení je při druhém tahu v sáčku o kuličku méně, a té barvy, která už je venku, taky o jednu méně. Nakresli strom, na cestě násob, cesty sečti.');
  }
};

const desetinna = (rr: Rng, lo: number, hi: number) => rr.cislo(lo, hi) / 10;
const stromDes: Gen = (rr, id, u) => {
  const v = rr.cislo(0, 2);
  if (v === 0) {
    const a = desetinna(rr, 1, 6);
    const b = desetinna(rr, 3, 8);
    const c = desetinna(rr, 1, 2);
    const pozde = rr.dalsi() < 0.6;
    const r = dvoustupnovyPostup(
      ['počasí', 'autobus'],
      [
        { nazev: 'prší', p: a },
        { nazev: 'neprší', p: Math.round((1 - a) * 10) / 10 },
      ],
      [
        [
          { nazev: 'zpoždění', p: b },
          { nazev: 'včas', p: Math.round((1 - b) * 10) / 10 },
        ],
        [
          { nazev: 'zpoždění', p: c },
          { nazev: 'včas', p: Math.round((1 - c) * 10) / 10 },
        ],
      ],
      pozde ? [[0, 0], [1, 0]] : [[0, 1], [1, 1]],
      pozde ? 'autobus přijede se zpožděním' : 'autobus přijede včas',
    );
    const f = (x: number) => textD({ n: Math.round(x * 10), d: 1 });
    return priklad(id, u, `Pravděpodobnost, že ráno prší, je ${f(a)}. Když prší, přijede autobus se zpožděním s pravděpodobností ${f(b)}. Když neprší, jen s pravděpodobností ${f(c)}. Jaká je pravděpodobnost, že autobus přijede ${pozde ? 'se zpožděním' : 'včas'}?`, r, odpPst(r), 'Nakresli strom: první větve prší a neprší, z každé pak zpoždění a včas. Na cestě násob, cesty, které vedou k hledanému výsledku, sečti.');
  }
  const a = desetinna(rr, 4, 9);
  // napodruhé je unavený/á: buď stejně dobrý/á (nezávislé pokusy), nebo horší
  const b = rr.dalsi() < 0.5 ? a : desetinna(rr, 2, Math.round(a * 10) - 1);
  const jev = rr.vyber(['obe', 'zadna', 'prave', 'aspon'] as const);
  const jm = rr.vyber([
    { kdo: 'Jana', co: 'trefí koš', ne: 'netrefí koš', t: 'hod' },
    { kdo: 'Petr', co: 'trefí branku', ne: 'netrefí branku', t: 'střela' },
  ]);
  const jevText = { obe: `${jm.co} v obou pokusech`, zadna: `ani jednou ${jm.ne}`, prave: `${jm.co} právě jednou`, aspon: `${jm.co} aspoň jednou` }[jev];
  const cesty: Record<typeof jev, [number, number][]> = { obe: [[0, 0]], zadna: [[1, 1]], prave: [[0, 1], [1, 0]], aspon: [[0, 0], [0, 1], [1, 0]] };
  const r = dvoustupnovyPostup(
    [`1. ${jm.t}`, `2. ${jm.t}`],
    [
      { nazev: 'ano', p: a },
      { nazev: 'ne', p: Math.round((1 - a) * 10) / 10 },
    ],
    [0, 1].map(() => [
      { nazev: 'ano', p: b },
      { nazev: 'ne', p: Math.round((1 - b) * 10) / 10 },
    ]),
    cesty[jev],
    `${jm.kdo} ${jevText}`,
  );
  const f = (x: number) => textD({ n: Math.round(x * 10), d: 1 });
  const veta = a === b ? `${jm.kdo} ${jm.co} s pravděpodobností ${f(a)}. Zkusí to dvakrát, pokusy na sobě nezávisí.` : `${jm.kdo} ${jm.co} napoprvé s pravděpodobností ${f(a)}, napodruhé (už unaven${jm.kdo === 'Jana' ? 'á' : 'ý'}) s pravděpodobností ${f(b)}.`;
  return priklad(id, u, `${veta} Jaká je pravděpodobnost, že ${jm.kdo === 'Jana' ? 'Jana' : 'Petr'} ${jevText}?`, r, odpPst(r), 'Nakresli strom se dvěma pokusy: trefa (ano), nebo ne. Pravděpodobnosti na cestě násob, cesty k hledanému jevu sečti.');
};

interface KontKontext {
  uvod: string;
  /** 4. pád: „jednoho žáka“ */
  kdo: string;
  /** 1. pád: „vybraný žák“ */
  vybrany: string;
  radky: string[];
  sloupce: string[];
  /** přísudek k řádku: „je chlapec“ */
  rJe: string[];
  /** přísudek ke sloupci: „jezdí na kole“ */
  sJe: string[];
  /** výběr z řádku: „jednoho chlapce“ */
  rJeden: string[];
  /** výběr ze sloupce: „z těch, kdo jezdí na kole“ */
  sZTech: string[];
}
const KONT: KontKontext[] = [
  {
    uvod: 'Ve škole se zeptali žáků 9. ročníku, jestli jezdí do školy na kole.',
    kdo: 'jednoho žáka',
    vybrany: 'vybraný žák',
    radky: ['chlapci', 'dívky'],
    sloupce: ['jezdí na kole', 'nejezdí'],
    rJe: ['je chlapec', 'je dívka'],
    sJe: ['jezdí na kole', 'nejezdí na kole'],
    rJeden: ['jednoho chlapce', 'jednu dívku'],
    sZTech: ['z těch, kdo jezdí na kole', 'z těch, kdo na kole nejezdí'],
  },
  {
    uvod: 'Bazén zjišťoval u svých návštěvníků, kdo má permanentku.',
    kdo: 'jednoho návštěvníka',
    vybrany: 'vybraný návštěvník',
    radky: ['dospělí', 'děti'],
    sloupce: ['má permanentku', 'nemá'],
    rJe: ['je dospělý', 'je dítě'],
    sJe: ['má permanentku', 'nemá permanentku'],
    rJeden: ['jednoho dospělého', 'jedno dítě'],
    sZTech: ['z těch, kdo mají permanentku', 'z těch, kdo permanentku nemají'],
  },
  {
    uvod: 'Ve dvou devátých třídách se ptali, kdo chodí na obědy do školní jídelny.',
    kdo: 'jednoho žáka',
    vybrany: 'vybraný žák',
    radky: ['9. A', '9. B'],
    sloupce: ['chodí na obědy', 'nechodí'],
    rJe: ['je z 9. A', 'je z 9. B'],
    sJe: ['chodí na obědy', 'nechodí na obědy'],
    rJeden: ['jednoho žáka z 9. A', 'jednoho žáka z 9. B'],
    sZTech: ['z těch, kdo chodí na obědy', 'z těch, kdo na obědy nechodí'],
  },
];

function kontTabulka(rr: Rng): { k: KontKontext; t: KontTabulka; zadani: DiagramZadani } {
  const k = rr.vyber(KONT);
  const h = [
    [rr.cislo(3, 16), rr.cislo(3, 16)],
    [rr.cislo(3, 16), rr.cislo(3, 16)],
  ];
  const t: KontTabulka = { radky: k.radky, sloupce: k.sloupce, h };
  return { k, t, zadani: { druh: 'tabulka', hlavicka: ['', ...k.sloupce], radky: k.radky.map((r, i) => [r, ...h[i].map(String)]) } };
}

const kontingencni: Gen = (rr, id, u) => {
  const { k, t, zadani } = kontTabulka(rr);
  const r0 = rr.cislo(0, 1);
  const s0 = rr.cislo(0, 1);
  const d: KontDotaz = rr.vyber<KontDotaz>([{ typ: 'bunka', r: r0, s: s0 }, { typ: 'bunka', r: r0, s: s0 }, { typ: 'radek', r: r0 }, { typ: 'sloupec', s: s0 }, { typ: 'nebo', r: r0, s: s0 }]);
  const otazka =
    d.typ === 'bunka' ? `${k.rJe[d.r]} a zároveň ${k.sJe[d.s]}` : d.typ === 'radek' ? k.rJe[d.r] : d.typ === 'sloupec' ? k.sJe[d.s] : `${k.rJe[r0]} nebo ${k.sJe[s0]} (může platit i obojí)`;
  const r = kontingencniPostup(t, d);
  return priklad(id, u, `${k.uvod} Výsledky jsou v tabulce. Náhodně vybereme ${k.kdo}. Jaká je pravděpodobnost, že ${k.vybrany} ${otazka}?`, r, odpPst(r), 'Doplň součty řádků a sloupců. Vybíráš ze všech, takže dole bude celkový počet. Nahoře je počet těch, kdo splňují podmínku.', zadani);
};

const kontPodminka: Gen = (rr, id, u) => {
  const { k, t, zadani } = kontTabulka(rr);
  const r0 = rr.cislo(0, 1);
  const s0 = rr.cislo(0, 1);
  const zRadku = rr.dalsi() < 0.5;
  const d: KontDotaz = zRadku ? { typ: 'zRadku', r: r0, s: s0 } : { typ: 'zeSloupce', r: r0, s: s0 };
  const otazka = zRadku ? `Náhodně vybereme ${k.rJeden[r0]}. Jaká je pravděpodobnost, že ${k.sJe[s0]}?` : `Náhodně vybereme ${k.kdo} ${k.sZTech[s0]}. Jaká je pravděpodobnost, že ${k.rJe[r0]}?`;
  const r = kontingencniPostup(t, d);
  return priklad(id, u, `${k.uvod} Výsledky jsou v tabulce. ${otazka}`, r, odpPst(r), 'Pozor, nevybíráš ze všech. Vybíráš jen z jednoho řádku (nebo sloupce): dole bude jeho součet.', zadani);
};

// ---------------------------------------------------------------------------

export const TYPY: Record<Uroven, [string, Gen][]> = {
  1: [
    ['jev', jev],
    ['kostka', kostka],
    ['kolo', kolo],
    ['slovo', slovoG],
  ],
  2: [
    ['zaklad', zaklad],
    ['porovnani', porovnani],
    ['opacny', opacny],
    ['relativni', relativni],
    ['ocekavany', ocekavany],
  ],
  3: [
    ['dveKostky', dveKostky],
    ['mince', mince],
    ['sVracenim', tahy(true)],
    ['bezVraceni', tahy(false)],
    ['aspon', tahy(false, true)],
    ['stromDes', stromDes],
    ['kontingencni', kontingencni],
    ['kontPodminka', kontPodminka],
  ],
};

/** Příklad dané úrovně podle semínka; typ vynutí druh příkladu (kontrolní test). */
export function generuj(uroven: Uroven, seed: number, volby: { typ?: string } = {}): Priklad {
  const rr = rng(seed * 7919 + uroven * 104729 + 44);
  const typy = TYPY[uroven];
  const t = volby.typ ? typy.find(([n]) => n === volby.typ) : typy[Math.floor(rr.dalsi() * typy.length)];
  if (!t) throw new Error(`generator-pravdepodobnost: neznámý typ ${volby.typ} na úrovni ${uroven}`);
  return t[1](rr, `pst-${uroven}-${t[0]}-${seed}`, uroven);
}

