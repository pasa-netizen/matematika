// Generátor příkladů k tématu 2.34 (množiny bodů dané vlastnosti, Thaletova kružnice). Úrovně
// odpovídají metodické podpoře RVP ZV 2025, MAT-MAT-003-ZV9-009 („Konstruuje množiny bodů daných
// vlastností“):
//   Na začátku: která množina má danou vlastnost (slovy i na obrázku), patří bod do množiny?, poloměr
//     Thaletovy kružnice;
//   Na cestě: zápis konstrukce pravoúhlého trojúhelníku, rýsování s měřením, úhly v Thaletově
//     kružnici, počet bodů se dvěma vlastnostmi, úlohy „kde všude může být“;
//   Splněno: až čtyři řešení, chyba v zápisu, úhly přes střed kružnice, tvrzení, reálný kontext.
// Počty řešení, zápisy a naměřené hodnoty bere generátor vždy z knihovny mnoziny-bodu.ts.

import { DRUHY_M, druhyUhel, obrazekUhlu, POPIS_M, sestrojMB, spolecne, textBodu, trojThalet, uhelZBodu, uhelZeStredu, type DruhM, type KonstrukceMB, type Podminka, type TrojThalet } from './mnoziny-bodu.ts';
import { naReseni, uhelStupne, vzdal, zapisText, type ObrazekKon, type VysledekK } from './konstrukce.ts';
import { cm, ctyri, odpMereni, odpU, POZN_MERENI, priklad, pulky, slovniP, t, vlastni, volba, vyberTyp, type Gen, type Rng } from './generator-konstrukce.ts';
import { rng } from './generator-zlomky.ts';
import { STUPEN, texU } from './uhly.ts';
import type { Krok } from './zlomky.ts';
import type { Odpoved, Priklad, RadaOdpovedi, Uroven } from './priklad.ts';

/** Přesná délka v dané jednotce (bez tolerance) s radami k typickým chybám. */
export function odpDelka(x: number, jednotka: string, rady: [number, string][] = []): { o: Odpoved; tex: string } {
  const s = (y: number) => String(Math.round(y * 1000) / 1000);
  const tex = `${s(x).replace('.', '{,}')}\\ \\text{${jednotka}}`;
  const rd: RadaOdpovedi[] = rady.filter(([y], i) => y > 0 && s(y) !== s(x) && rady.findIndex(([q]) => s(q) === s(y)) === i).map(([y, zprava]) => ({ hodnota: s(y), zprava }));
  return { o: { typ: 'velicina', hodnota: s(x), jednotka, tex, rady: rd.length ? rd : undefined }, tex };
}

const dan = (v: VysledekK) => v.zadaniTex.split(',\\ ').map((x) => `$${x}$`).join(', ');

// ---------------------------------------------------------------------------
// Úroveň 1

/** jiné znění téže vlastnosti: [druh, znění] */
const ZNENI_M: [DruhM, string][] = [
  ['kruznice', 'které mají od bodu $S$ vzdálenost $3\\ \\text{cm}$'],
  ['kruznice', 'které jsou stejně daleko od bodu $S$, vždy $5\\ \\text{cm}$'],
  ['osaUsecky', 'které mají stejnou vzdálenost od bodu $A$ jako od bodu $B$'],
  ['osaUsecky', 'které splňují $|XA| = |XB|$'],
  ['rovnobezky', 'které mají od přímky $p$ vzdálenost $2\\ \\text{cm}$'],
  ['rovnobezky', 'které jsou $4\\ \\text{cm}$ daleko od přímky $p$'],
  ['osaPasu', 'které mají stejnou vzdálenost od dvou rovnoběžek $p$ a $q$'],
  ['osyUhlu', 'které mají stejnou vzdálenost od dvou různoběžek $p$ a $q$'],
  ['thalet', 'ze kterých je úsečka $AB$ vidět pod pravým úhlem, tedy $|\\sphericalangle AXB| = 90^\\circ$'],
  ['thalet', 'které jsou vrcholy pravého úhlu pravoúhlých trojúhelníků s přeponou $AB$'],
];
const PROC_M: Record<DruhM, string> = {
  kruznice: 'Stálou vzdálenost od jednoho bodu mají všechny body kružnice. Ta se tak přímo definuje.',
  osaUsecky: 'Body stejně vzdálené od dvou bodů leží na ose úsečky, která je spojuje.',
  rovnobezky: 'Body s danou vzdáleností od přímky leží na dvou rovnoběžkách, po jedné na každé straně přímky.',
  osaPasu: 'Rovnoběžky ohraničují pás. Body uprostřed mezi nimi leží na třetí rovnoběžce, na ose pásu.',
  osyUhlu: 'Body stejně vzdálené od obou ramen úhlu leží na jeho ose. Různoběžky svírají dva různé úhly, osy jsou proto dvě a jsou na sebe kolmé.',
  thalet: 'Podle Thaletovy věty leží vrcholy pravých úhlů na kružnici s průměrem $AB$. Body $A$ a $B$ do množiny nepatří.',
};
const MNOZINY = DRUHY_M.map((d) => POPIS_M[d].mnozina);
const VLASTNOSTI = DRUHY_M.map((d) => POPIS_M[d].vlastnost);

const poznej: Gen = (rr, id, u) => {
  const [d, text] = rr.vyber(ZNENI_M);
  const s = POPIS_M[d].mnozina;
  return priklad(id, u, vlastni([{ popis: PROC_M[d] }], `\\text{${s}}`), `Co tvoří všechny body $X$ v rovině, ${text}?`, ctyri(rr, s, MNOZINY), 'Načrtni si několik bodů, které vlastnost mají. Jakou čáru dohromady vytvoří?');
};

/** Jen zadané prvky a hledaná množina, bez pomocných čar. */
function obrazekMnoziny(rr: Rng, d: DruhM): ObrazekKon {
  const z: KonstrukceMB = d === 'osyUhlu' ? { typ: 'mnozina', druh: d, uhel: String(rr.cislo(8, 22) * 5) } : { typ: 'mnozina', druh: d, delka: t(d === 'osaPasu' || d === 'rovnobezky' ? rr.cislo(2, 4) : rr.cislo(4, 7)) };
  const v = sestrojMB(z);
  const vse = v.kroky.flatMap((k) => k.prvky);
  const pr = [...v.kroky[0].prvky, ...vse.filter((p) => (p.t === 'primka' || p.t === 'kruznice') && p.mnozina), ...vse.filter((p) => p.t === 'bod' && p.prazdny)];
  return { kroky: [pr], popis: 'Zadané body nebo přímky tence, hledaná množina bodů silně.' };
}

const obrazek: Gen = (rr, id, u) => {
  const d = rr.vyber(DRUHY_M);
  const s = POPIS_M[d].vlastnost;
  return priklad(id, u, vlastni([{ popis: `Na obrázku je ${POPIS_M[d].mnozina}.` }, { popis: PROC_M[d] }], `\\text{${s}}`), 'Silně je vyznačená množina bodů. Jakou vlastnost mají všechny její body?', ctyri(rr, s, VLASTNOSTI), 'Zvol si na silné čáře dva body a porovnej jejich vzdálenosti od zadaných bodů nebo přímek.', { obrazekKonstrukce: obrazekMnoziny(rr, d) });
};

const patri: Gen = (rr, id, u) => {
  const ano = rr.dalsi() < 0.5;
  const a = pulky(rr, 3, 8);
  const b = ano ? a : a + rr.vyber([-1, -0.5, 0.5, 1]);
  const c = 2 * a;
  const M: [string, string, Krok[]][] = [
    ['osaUsecky', `Bod $X$ má od bodu $A$ vzdálenost $${cm(a)}$ a od bodu $B$ vzdálenost $${cm(b)}$. Leží na ose úsečky $AB$?`, [{ popis: 'Na ose úsečky leží jen body, které jsou od $A$ i $B$ stejně daleko. Porovnej vzdálenosti.', latex: `${cm(a)} ${ano ? '=' : '\\neq'} ${cm(b)}` }]],
    ['kruznice', `Bod $X$ má od bodu $S$ vzdálenost $${cm(b)}$. Leží na kružnici $k(S;\\ ${cm(a)})$?`, [{ popis: 'Všechny body kružnice mají od středu vzdálenost rovnou poloměru.', latex: `${cm(b)} ${ano ? '=' : '\\neq'} ${cm(a)}` }]],
    ['thalet', `Úsečka $AB$ je dlouhá $${cm(c)}$, bod $S$ je její střed a $|XS| = ${cm(b)}$. Bod $X$ neleží na přímce $AB$. Leží na Thaletově kružnici nad $AB$?`, [{ popis: 'Poloměr Thaletovy kružnice je polovina úsečky $AB$.', latex: `${t(c).replace(',', '{,}')} : 2 = ${t(a).replace(',', '{,}')}` }, { popis: 'Porovnej vzdálenost bodu $X$ od středu s poloměrem.', latex: `${cm(b)} ${ano ? '=' : '\\neq'} ${cm(a)}` }]],
    ['uhel', `Z bodu $X$ je úsečka $AB$ vidět pod úhlem $${ano ? 90 : rr.vyber([80, 85, 88, 92, 95, 100])}^\\circ$. Leží bod $X$ na Thaletově kružnici nad $AB$?`, [{ popis: `Na Thaletově kružnici leží právě ty body, ze kterých je úsečka vidět pod pravým úhlem. ${ano ? 'Tady je úhel $90^\\circ$, bod na ní leží.' : 'Tady úhel pravý není, bod na ní neleží.'}` }]],
  ];
  const [, text, kroky] = rr.vyber(M);
  return priklad(id, u, vlastni(kroky, ano ? '\\text{Ano}' : '\\text{Ne}'), text, { typ: 'anoNe', ano }, 'Jakou vlastnost musí mít každý bod té množiny? Ověř ji.');
};

const polomer: Gen = (rr, id, u) => {
  const r0 = pulky(rr, 2, 9);
  if (rr.dalsi() < 0.65) {
    const { o, tex } = odpDelka(r0, 'cm', [[2 * r0, 'To je celá úsečka, tedy průměr. Poloměr je polovina.'], [4 * r0, 'Poloměr je polovina úsečky, ne dvojnásobek.']]);
    return priklad(id, u, vlastni([{ popis: 'Úsečka $AB$ je průměr Thaletovy kružnice. Poloměr je polovina průměru.', latex: `${t(2 * r0)} : 2 = ${t(r0).replace(',', '{,}')}` }], `r = ${tex}`), `Rýsuješ Thaletovu kružnici nad úsečkou $AB$ dlouhou $${cm(2 * r0)}$. Jaký poloměr v centimetrech nastavíš na kružítku?`, o, 'Kde má Thaletova kružnice střed a kterými body prochází?');
  }
  const { o, tex } = odpDelka(2 * r0, 'cm', [[r0, 'To je poloměr. Přepona je průměr, tedy dva poloměry.'], [r0 / 2, 'Přepona je průměr kružnice, je delší než poloměr.']]);
  return priklad(id, u, vlastni([{ popis: 'Přepona je průměr Thaletovy kružnice, tedy dva poloměry.', latex: `2 \\cdot ${t(r0).replace(',', '{,}')} = ${t(2 * r0)}` }], `|AB| = ${tex}`), `Vrchol $C$ pravoúhlého trojúhelníku $ABC$ leží na Thaletově kružnici nad přeponou $AB$. Kružnice má poloměr $${cm(r0)}$. Kolik centimetrů měří přepona $AB$?`, o, 'Přepona prochází středem kružnice.');
};

// ---------------------------------------------------------------------------
// Úroveň 2

const uhel2: Gen = (rr, id, u) => {
  for (;;) {
    const al = rr.cislo(18, 72);
    if (al === 45) continue;
    const uA = rr.dalsi() < 0.6;
    const res = druhyUhel(String(al));
    if (uA) return priklad(id, u, { ...res, zaverTex: res.zaverTex! }, `$AB$ je průměr kružnice $k$, bod $C$ leží na ní a $|\\sphericalangle CAB| = ${al}^\\circ$. Jak velký je úhel $ABC$?`, odpU((90 - al) * STUPEN, [{ s: (180 - al) * STUPEN, zprava: 'Nezapomeň odečíst i pravý úhel u vrcholu C.' }, { s: al * STUPEN, zprava: 'Úhly u A a u B by byly stejné, jen kdyby byl trojúhelník rovnoramenný.' }]), 'Jak velký je podle Thaletovy věty úhel u vrcholu C?', { obrazekKonstrukce: obrazekUhlu(al, { A: `${al}°`, B: '?' }) });
    const be = 90 - al;
    return priklad(id, u, vlastni([{ popis: 'Bod $C$ leží na kružnici s průměrem $AB$, úhel $ACB$ je podle Thaletovy věty pravý.' }, { popis: 'Dopočítej třetí úhel trojúhelníku.', latex: `180^\\circ - 90^\\circ - ${be}^\\circ = ${al}^\\circ` }], `|\\sphericalangle CAB| = ${texU(al * STUPEN)}`), `$AB$ je průměr kružnice $k$, bod $C$ leží na ní a $|\\sphericalangle ABC| = ${be}^\\circ$. Jak velký je úhel $CAB$?`, odpU(al * STUPEN, [{ s: (180 - be) * STUPEN, zprava: 'Nezapomeň odečíst i pravý úhel u vrcholu C.' }]), 'Jak velký je podle Thaletovy věty úhel u vrcholu C?', { obrazekKonstrukce: obrazekUhlu(al, { B: `${be}°`, A: '?' }) });
  }
};

const uhelBodu: Gen = (rr, id, u) => {
  const c = rr.cislo(6, 14);
  const d = c / 2 + rr.vyber([-1.5, -1, -0.5, 0, 0, 0.5, 1, 1.5]);
  const x = uhelZBodu(t(c), t(d));
  return priklad(id, u, { ...x, zaverTex: `\\text{${x.druh}}` }, `Úsečka $AB$ je dlouhá $${cm(c)}$, $S$ je její střed. Bod $X$ neleží na přímce $AB$ a $|XS| = ${cm(d)}$. Jaký je úhel $AXB$?`, volba(['ostrý', 'pravý', 'tupý'], x.druh), 'Narýsuj si Thaletovu kružnici. Leží bod X uvnitř, na ní, nebo vně? Čím blíž k úsečce, tím větší úhel.');
};

/** Pravoúhlý trojúhelník s jedním řešením a rozumnými rozměry. */
function nahodnyThalet(rr: Rng): { z: TrojThalet & { v: string }; v: VysledekK } {
  for (;;) {
    const v = rr.vyber(['ABC', 'ABC', 'KLM', 'EFG']);
    const c = pulky(rr, 6, 10);
    const x = pulky(rr, 3, 8);
    const al = rr.cislo(5, 13) * 5;
    if (x > c - 1.5 || x === c / 2 || al === 45) continue;
    const z: TrojThalet & { v: string } = { v, c: t(c), ...rr.vyber<Partial<TrojThalet>>([{ a: t(x) }, { b: t(x) }, { alfa: String(al) }, { beta: String(al) }]) };
    const w = trojThalet(z);
    const [A, B, C] = w.utvary[0];
    if (Math.min(vzdal(A, C), vzdal(B, C)) < 2) continue;
    return { z, v: w };
  }
}

/** Zápisy, které vypadají podobně, ale vedou k něčemu jinému; i = index kroku. */
function chybne(z: TrojThalet & { v: string }, i: number): string[] {
  const [a, b, c] = z.v;
  const C = cm(Number(z.c.replace(',', '.')));
  const pul = cm(Number(z.c.replace(',', '.')) / 2);
  if (i === 1) return [`S;\\ S \\text{ je střed } ${b}${c}`, `S;\\ S \\text{ je střed } ${a}${c}`, `S;\\ |${a}S| = ${C}`];
  if (i === 2) return [`k;\\ k(S;\\ ${C})`, `k;\\ k(${a};\\ ${pul})`, `k;\\ k(${b};\\ ${pul})`, `k;\\ k(${a};\\ ${C})`];
  if (i === 3) {
    const d = z.a ?? z.b;
    if (d) {
      const [spr, jin] = z.a ? [b, a] : [a, b];
      const D = cm(Number(d.replace(',', '.')));
      return [`l;\\ l(${jin};\\ ${D})`, `l;\\ l(S;\\ ${D})`, `l;\\ l(${spr};\\ ${pul})`, `l;\\ l(${jin};\\ ${pul})`];
    }
    const [spr, jin, f] = z.alfa ? [a, b, Number(z.alfa)] : [b, a, Number(z.beta)];
    const mk = (P: string, V: string, g: number) => `\\sphericalangle ${P}${V}X;\\ |\\sphericalangle ${P}${V}X| = ${g}^\\circ`;
    return [mk(spr, jin, f), mk(jin, spr, 90 - f), mk(jin, spr, 90), mk(spr, jin, 90 - f)];
  }
  return [`${c};\\ ${c} \\in k \\cap ${a}${b}`, `${c};\\ ${c} \\in ${z.a || z.b ? 'l' : z.alfa ? `{\\mapsto}${a}X` : `{\\mapsto}${b}X`} \\cap ${a}${b}`, `S;\\ S \\in k \\cap ${z.a || z.b ? 'l' : z.alfa ? `{\\mapsto}${a}X` : `{\\mapsto}${b}X`}`];
}

const NAP_ZAPIS = 'Vrchol pravého úhlu leží na Thaletově kružnici nad přeponou. Její střed je ve středu přepony a poloměr je polovina přepony.';

const zapis: Gen = (rr, id, u) => {
  const { z, v } = nahodnyThalet(rr);
  const i = rr.cislo(1, 4);
  const s = zapisText(v.kroky[i].zapis);
  return priklad(id, u, naReseni(v, false, `\\text{${s}}`), `Sestroj pravoúhlý trojúhelník $${z.v}$: ${dan(v)}. Který krok v zápisu chybí?`, ctyri(rr, s, chybne(z, i).map(zapisText)), NAP_ZAPIS, { zapisKonstrukce: v.kroky.map((k, n) => (n === i ? null : k.zapis)) });
};

const zmer: Gen = (rr, id, u) => {
  const { z, v } = nahodnyThalet(rr);
  const [a, b, c] = z.v;
  const [A, B, C] = v.utvary[0];
  const jm = z.a ? a + c : z.b ? b + c : rr.vyber([a + c, b + c]);
  const { o, tex } = odpMereni(vzdal(jm[0] === a ? A : B, C), 'cm');
  return priklad(id, u, naReseni(v, false, `|${jm}| \\doteq ${tex}`), `Narýsuj pravoúhlý trojúhelník $${z.v}$: ${dan(v)}. Změř odvěsnu $${jm}$ v centimetrech. ${POZN_MERENI}`, o, NAP_ZAPIS);
};

const MOZNOSTI_BODU = [0, 1, 2, 4].map(textBodu);

function popisPodm(p: Podminka): string {
  if ('od' in p) return `má od bodu $${p.od}$ vzdálenost $${cm(Number(p.d.replace(',', '.')))}$`;
  if ('stejne' in p) return 'je od bodů $A$ a $B$ stejně daleko';
  if ('primka' in p) return `má od přímky $AB$ vzdálenost $${cm(Number(p.primka.replace(',', '.')))}$`;
  return 'splňuje $|\\sphericalangle AXB| = 90^\\circ$';
}

function pocetZ(chci: number, tvor: (rr: Rng, c: number) => [Podminka, Podminka]): Gen {
  return (rr, id, u) => {
    for (;;) {
      const c = rr.cislo(4, 9);
      const p = tvor(rr, c);
      const v = spolecne(t(c), p);
      if (v.pocet !== chci) continue;
      const s = textBodu(chci);
      return priklad(id, u, naReseni(v, false, `\\text{${s}}`), `Úsečka $AB$ je dlouhá $${cm(c)}$. Kolik bodů $X$ v rovině ${popisPodm(p[0])} a zároveň ${popisPodm(p[1])}?`, volba(MOZNOSTI_BODU, s), 'Každá vlastnost určuje jednu množinu bodů. Narýsuj obě a spočítej jejich společné body. Nezapomeň na celou rovinu, i pod úsečkou.');
    }
  };
}

const kk = (rr: Rng): [Podminka, Podminka] => [{ od: 'A', d: t(rr.cislo(1, 8)) }, { od: 'B', d: t(rr.cislo(1, 8)) }];
const ko = (rr: Rng, c: number): [Podminka, Podminka] => [{ od: rr.vyber(['A', 'B'] as const), d: t(rr.dalsi() < 0.3 ? c / 2 : pulky(rr, 2, 6)) }, { stejne: true }];
const pocet2: Gen = (rr, id, u) => pocetZ(rr.cislo(0, 2), rr.dalsi() < 0.55 ? kk : ko)(rr, id, u);

const KDE: [string, string, string][] = [
  ['Pes je uvázaný ke kůlu na napnutém vodítku dlouhém 5 m a běhá dokola. Jaká čára popisuje jeho dráhu?', 'kružnice', 'Napnuté vodítko drží psa stále 5 m od kůlu. Body se stálou vzdáleností od bodu tvoří kružnici.'],
  ['Studna má být stejně daleko od domu A i od domu B. Která množina bodů popisuje všechna možná místa?', 'osa úsečky', 'Body stejně vzdálené od dvou bodů leží na ose úsečky.'],
  ['Pěšina má vést parkem mezi dvěma rovnoběžnými ulicemi tak, aby byla pořád stejně daleko od obou. Která množina bodů popisuje její trasu?', 'osa pásu', 'Body stejně vzdálené od dvou rovnoběžek leží na ose pásu.'],
  ['Plot má stát přesně 10 m od rovné trati, může být na kterékoli její straně. Která množina bodů popisuje všechna možná místa?', 'dvě rovnoběžky', 'Body se stálou vzdáleností od přímky leží na dvou rovnoběžkách.'],
  ['Hledáš místa, ze kterých je pódium s konci A a B vidět přesně pod pravým úhlem. Která množina bodů je popisuje?', 'Thaletova kružnice', 'Úsečka je vidět pod pravým úhlem z bodů Thaletovy kružnice.'],
  ['Lampa má stát mezi dvěma chodníky, které vycházejí z jednoho rohu, a být od obou stejně daleko. Která množina bodů popisuje všechna možná místa?', 'osa úhlu', 'Body uvnitř úhlu stejně vzdálené od obou ramen leží na ose úhlu.'],
];

const kdeLezi: Gen = (rr, id, u) => {
  const [text, s, proc] = rr.vyber(KDE);
  return priklad(id, u, vlastni([{ popis: proc }], `\\text{${s}}`), text, ctyri(rr, s, KDE.map((x) => x[1])), 'Přelož si větu do geometrie: od čeho se měří vzdálenost? Od bodu, od dvou bodů, od přímky?');
};

// ---------------------------------------------------------------------------
// Úroveň 3

const pocet3: Gen = (rr, id, u) => {
  const chci = rr.vyber([0, 2, 2, 4, 4]);
  const druh = rr.vyber(['kr', 'Tr', 'kT'] as const);
  const tvor = (q: Rng, c: number): [Podminka, Podminka] =>
    druh === 'kr' ? [{ od: 'A', d: t(q.cislo(2, 7)) }, { primka: t(q.cislo(1, 6)) }] : druh === 'Tr' || chci === 4 ? [{ pravy: true }, { primka: t(q.dalsi() < 0.3 ? c / 2 : pulky(q, 1, 5)) }] : [{ pravy: true }, { od: q.vyber(['A', 'B'] as const), d: t(q.dalsi() < 0.25 ? c : q.cislo(2, 10)) }];
  return pocetZ(chci, tvor)(rr, id, u);
};

const chyba: Gen = (rr, id, u) => {
  const { z, v } = nahodnyThalet(rr);
  const i = rr.cislo(1, 3);
  const spatny = rr.vyber(chybne(z, i));
  const s = `krok ${i + 1}`;
  const res = naReseni(v, false, `\\text{${s}}`);
  res.uvod = [{ nadpis: 'Chyba', text: `Krok ${i + 1} neodpovídá zadání. Místo $${spatny}$ má být $${v.kroky[i].zapis}$. ${v.kroky[i].popis} Celý správný postup:` }];
  return priklad(id, u, res, `Pravoúhlý trojúhelník $${z.v}$ má mít ${dan(v)}. V jednom kroku zápisu je chyba. Ve kterém?`, volba([2, 3, 4, 5].map((k) => `krok ${k}`), s), NAP_ZAPIS, { zapisKonstrukce: v.kroky.map((k, n) => (n === i ? spatny : k.zapis)) });
};

const uhelStred: Gen = (rr, id, u) => {
  for (;;) {
    const al = rr.cislo(18, 72);
    if (al === 45 || al === 60 || al === 30) continue;
    const asc = 180 - 2 * al;
    const typ = rr.cislo(0, 2);
    const o = (popisky: Parameters<typeof obrazekUhlu>[1]) => ({ obrazekKonstrukce: obrazekUhlu(al, popisky, true) });
    const UV = '$AB$ je průměr kružnice se středem $S$, bod $C$ leží na kružnici.';
    const NAP = 'Úsečky SA, SB a SC jsou poloměry. Hledej rovnoramenné trojúhelníky.';
    if (typ === 0) {
      const res = uhelZeStredu(String(asc));
      return priklad(id, u, { ...res, kroky: res.kroky.slice(0, 1), zaverTex: `|\\sphericalangle CAB| = ${texU(al * STUPEN)}` }, `${UV} Úhel $ASC$ měří $${asc}^\\circ$. Jak velký je úhel $CAB$?`, odpU(al * STUPEN, [{ s: (180 - asc) * STUPEN, zprava: 'To jsou oba úhly u základny dohromady. Ještě vyděl dvěma.' }, { s: (90 - al) * STUPEN, zprava: 'To je úhel u vrcholu B. Ptáme se na úhel u A.' }]), NAP, o({ S: `${asc}°`, A: '?' }));
    }
    if (typ === 1) {
      const res = uhelZeStredu(String(asc));
      return priklad(id, u, { ...res, zaverTex: `|\\sphericalangle ABC| = ${texU((90 - al) * STUPEN)}` }, `${UV} Úhel $ASC$ měří $${asc}^\\circ$. Jak velký je úhel $ABC$?`, odpU((90 - al) * STUPEN, [{ s: al * STUPEN, zprava: 'To je úhel u vrcholu A. Ptáme se na úhel u B.' }]), NAP, o({ S: `${asc}°`, B: '?' }));
    }
    return priklad(
      id,
      u,
      vlastni([{ popis: 'Trojúhelník $ASC$ je rovnoramenný, úhly u základny $AC$ jsou shodné. Dopočítej úhel $ASC$.', latex: `180^\\circ - 2 \\cdot ${al}^\\circ = ${asc}^\\circ` }, { popis: 'Úhel $BSC$ je k němu vedlejší.', latex: `180^\\circ - ${asc}^\\circ = ${2 * al}^\\circ` }], `|\\sphericalangle BSC| = ${texU(2 * al * STUPEN)}`),
      `${UV} Úhel $CAB$ měří $${al}^\\circ$. Jak velký je úhel $BSC$?`,
      odpU(2 * al * STUPEN, [{ s: asc * STUPEN, zprava: 'To je úhel ASC. Úhel BSC je k němu vedlejší.' }, { s: al * STUPEN, zprava: 'Úhel u středu je větší než úhel u vrcholu A. Najdi rovnoramenný trojúhelník ASC.' }]),
      NAP,
      o({ A: `${al}°`, S2: '?' }),
    );
  }
};

const zmerPrunik: Gen = (rr, id, u) => {
  for (;;) {
    const c = rr.cislo(5, 9);
    const p: [Podminka, Podminka] = rr.vyber<[Podminka, Podminka]>([[{ stejne: true }, { primka: t(pulky(rr, 2, 5)) }], [{ stejne: true }, { pravy: true }], [{ pravy: true }, { od: 'A', d: t(pulky(rr, 3, 7)) }], [{ od: 'A', d: t(pulky(rr, 3, 7)) }, { od: 'B', d: t(pulky(rr, 3, 7)) }]]);
    const v = spolecne(t(c), p);
    if (v.pocet !== 2) continue;
    const [X1, X2] = v.X;
    const kk2 = 'od' in p[0];
    const jm = kk2 ? 'X_1X_2' : 'pravy' in p[0] ? 'X_1B' : 'X_1A';
    const x = kk2 ? vzdal(X1, X2) : vzdal(X1, jm === 'X_1B' ? [c, 0] : [0, 0]);
    if (x < 1.5 || uhelStupne([0, 0], X1, [c, 0]) > 150) continue;
    const { o, tex } = odpMereni(x, 'cm');
    return priklad(id, u, naReseni(v, false, `|${jm}| \\doteq ${tex}`), `Narýsuj úsečku $AB$ dlouhou $${cm(c)}$ a najdi oba body $X_1$, $X_2$, z nichž každý ${popisPodm(p[0])} a zároveň ${popisPodm(p[1])}. Změř vzdálenost $|${jm}|$ v centimetrech. ${POZN_MERENI}`, o, 'Každá vlastnost určuje jednu množinu bodů. Hledané body jsou jejich průsečíky.');
  }
};

/** [tvrzení, platí, zdůvodnění] */
export const TVRZENI: [string, boolean, string][] = [
  ['Každý bod osy úsečky $AB$ má stejnou vzdálenost od $A$ i od $B$.', true, 'To je přesně vlastnost, podle které je osa úsečky množinou bodů.'],
  ['Body, které mají od přímky $p$ vzdálenost 2 cm, tvoří jednu přímku.', false, 'Tvoří dvě rovnoběžky, jedna je na každé straně přímky.'],
  ['Thaletova kružnice nad úsečkou $AB$ má poloměr $|AB|$.', false, 'Úsečka $AB$ je průměr, poloměr je její polovina.'],
  ['Krajní body $A$ a $B$ patří do množiny bodů, ze kterých je úsečka $AB$ vidět pod pravým úhlem.', false, 'V bodech $A$ a $B$ úhel $AXB$ vůbec nevznikne. Proto se z Thaletovy kružnice vynechávají.'],
  ['Když bod $X$ leží uvnitř Thaletovy kružnice nad $AB$ (a ne na úsečce $AB$), je úhel $AXB$ tupý.', true, 'Z bodů uvnitř je úsečka vidět pod větším úhlem než $90^\\circ$.'],
  ['Když bod $X$ leží vně Thaletovy kružnice nad $AB$ (a ne na přímce $AB$), je úhel $AXB$ tupý.', false, 'Vně kružnice je úhel menší než $90^\\circ$, tedy ostrý.'],
  ['Těžnice z vrcholu pravého úhlu měří polovinu přepony.', true, 'Spojuje vrchol $C$ na Thaletově kružnici s jejím středem $S$. Je to poloměr, tedy polovina přepony.'],
  ['Střed kružnice opsané pravoúhlému trojúhelníku je ve středu přepony.', true, 'Kružnice opsaná je Thaletova kružnice nad přeponou.'],
  ['Body stejně vzdálené od dvou různoběžek tvoří jednu přímku.', false, 'Tvoří dvě navzájem kolmé osy úhlů.'],
  ['Body stejně vzdálené od dvou rovnoběžek tvoří jednu přímku.', true, 'Je to osa pásu, který rovnoběžky ohraničují.'],
  ['Dvě kružnice můžou mít tři společné body.', false, 'Dvě různé kružnice mají nejvýš dva společné body.'],
  ['Kruh je množina bodů, které mají od středu vzdálenost nejvýš $r$.', true, 'Kružnice je jen okraj ($|XS| = r$), kruh i vnitřek ($|XS| \\leq r$).'],
  ['V kružnici s průměrem $AB$ a bodem $C$ na ní je pravý úhel u vrcholu $A$.', false, 'Pravý úhel je u vrcholu $C$, proti průměru. Průměr je přepona.'],
];

const tvrzeni: Gen = (rr, id, u) => {
  const [text, ano, proc] = rr.vyber(TVRZENI);
  return priklad(id, u, vlastni([{ popis: proc }], ano ? '\\text{Ano}' : '\\text{Ne}'), `Platí toto tvrzení? ${text}`, { typ: 'anoNe', ano }, 'Načrtni si obrázek a zkus najít příklad, kdy tvrzení neplatí.');
};

// ---------------------------------------------------------------------------
// Slovní úlohy

const SLOVNI: Gen[] = [
  // dvě kozy
  (rr, id, u) => {
    for (;;) {
      const [a, b, c] = [rr.cislo(3, 9), rr.cislo(3, 9), rr.cislo(8, 16)];
      if (a + b === c || Math.abs(a - b) >= c) continue;
      const ano = a + b > c;
      const v = spolecne(String(c), [{ od: 'A', d: String(a) }, { od: 'B', d: String(b) }], 'm');
      return slovniP(id, u, `Na louce jsou dva kolíky, ${c} m od sebe. Koza Líza je uvázaná k prvnímu na provazu dlouhém ${a} m, koza Róza ke druhému na provazu dlouhém ${b} m. Můžou se kozy setkat na jednom místě?`, { ...vlastni([{ popis: 'Každá koza dosáhne nejdál na kružnici, jejíž poloměr je délka provazu.' }, { popis: 'Porovnej součet délek provazů se vzdáleností kolíků.', latex: `${a} + ${b} = ${a + b}` }, { popis: ano ? 'Dohromady dosáhnou dál, než je vzdálenost kolíků. Jejich kruhy se překrývají.' : 'Dohromady nedosáhnou. Mezi kruhy zůstane mezera.', latex: `${a + b} ${ano ? '>' : '<'} ${c}` }], ano ? '\\text{Ano}' : '\\text{Ne}'), konstrukce: { kroky: v.kroky.map((k) => k.prvky), popis: 'Dva kolíky a dosah obou koz.' } }, { typ: 'anoNe', ano }, 'Nakresli kolíky a kolem každého kružnici s poloměrem provazu.');
    }
  },
  // fotografka: osa a Thaletova kružnice
  (rr, id, u) => {
    const c = 2 * rr.cislo(6, 20);
    const [co, ceho] = rr.vyber([['fasádu zámku', 'fasády'], ['historickou loď', 'lodi'], ['nástěnnou malbu', 'malby'], ['řadu domů', 'řady']]);
    const { o, tex } = odpDelka(c / 2, 'm', [[c, 'Tak daleko by byl úhel menší než pravý. Použij Thaletovu kružnici: poloměr je polovina.']]);
    return slovniP(id, u, `Fotografka chce mít na snímku celou ${co} dlouhou ${c} m. Objektiv má zorný úhel přesně $90^\\circ$. Postaví se stejně daleko od obou konců. Jak daleko od středu ${ceho} musí stát?`, vlastni([{ popis: `Konce označ $A$ a $B$. Místa, ze kterých je $AB$ vidět pod pravým úhlem, leží na Thaletově kružnici nad průměrem $AB$.` }, { popis: 'Fotografka stojí na kružnici, od středu $S$ je tedy daleko právě poloměr.', latex: `${c} : 2 = ${c / 2}` }], `|XS| = ${tex}`), o, 'Odkud je úsečka vidět pod pravým úhlem? Jaký poloměr ta kružnice má?', { jednotka: 'm' });
  },
  // truhlář: roh úhelníku na okraji desky
  (rr, id, u) => {
    const d = 10 * rr.cislo(6, 15);
    const { o, tex } = odpDelka(d / 2, 'cm', [[d, 'To je průměr desky. Poloměr je polovina.']]);
    return slovniP(id, u, `Truhlář potřebuje najít poloměr kulaté desky. Roh pravoúhlého úhelníku přiloží přesně na její okraj. Ramena úhelníku protnou okraj v bodech $A$ a $B$, které jsou od sebe ${d} cm. Jaký poloměr má deska?`, vlastni([{ popis: 'Vrchol pravého úhlu leží na okraji. Podle Thaletovy věty je úsečka $AB$ průměr desky.' }, { popis: 'Poloměr je polovina průměru.', latex: `${d} : 2 = ${d / 2}` }], `r = ${tex}`), o, 'Pravý úhel s vrcholem na kružnici. Co je potom úsečka AB?', { jednotka: 'cm' });
  },
  // lavička: osa pásu a kružnice
  (rr, id, u) => {
    for (;;) {
      const w = 2 * rr.cislo(4, 10);
      const d = rr.vyber([w / 2, w / 2 - rr.cislo(1, 3), w / 2 + rr.cislo(1, 6), w / 2 + rr.cislo(1, 6)]);
      if (d < 2) continue;
      const n = d > w / 2 ? 2 : d === w / 2 ? 1 : 0;
      const M = ['na žádném', 'na jednom', 'na dvou'];
      return slovniP(id, u, `Parkem vedou dvě rovnoběžné cesty, ${w} m od sebe. Přímo u kraje jedné z nich roste dub. Lavička má stát stejně daleko od obou cest a přesně ${d} m od dubu. Na kolika místech může být?`, { ...vlastni([{ popis: `Místa stejně vzdálená od obou cest leží na ose pásu. Ta je od každé cesty, a tedy i od dubu, vzdálená polovinu šířky.`, latex: `${w} : 2 = ${w / 2}` }, { popis: `Místa ${d} m od dubu leží na kružnici se středem v dubu. Porovnej její poloměr se vzdáleností osy.`, latex: `${d} ${n === 2 ? '>' : n ? '=' : '<'} ${w / 2}` }, { popis: n === 2 ? 'Kružnice protne osu ve dvou bodech.' : n ? 'Kružnice se osy jen dotkne.' : 'Kružnice na osu nedosáhne.' }], `\\text{${M[n]}}`), konstrukce: { kroky: [[{ t: 'primka', a: [-1.2 * w, 0], b: [1.2 * w, 0], jm: 'p' }, { t: 'primka', a: [-1.2 * w, w], b: [1.2 * w, w], jm: 'q' }, { t: 'primka', a: [-1.2 * w, w / 2], b: [1.2 * w, w / 2], jm: 'o', osa: true }, { t: 'kruznice', s: [0, 0], r: d, jm: 'k' }, { t: 'bod', p: [0, 0], jm: 'D', smer: [0.6, -1] }]], popis: 'Dvě rovnoběžné cesty p a q, osa pásu o a kružnice se středem v dubu D.' } }, volba(M, M[n]), 'Obě podmínky přelož na množiny bodů: stejně daleko od dvou rovnoběžek a daná vzdálenost od bodu.');
    }
  },
  // studna: osa a rovnoběžky, počet míst v celé rovině
  (rr, id, u) => {
    const [c, d] = [2 * rr.cislo(3, 8), rr.cislo(2, 6)];
    const { o, tex } = odpMereni(Math.hypot(c / 2, d), 'm', [], 10);
    const v = spolecne(String(c), [{ stejne: true }, { primka: String(d) }]);
    return slovniP(id, u, `Domy A a B stojí u rovné silnice, ${10 * c} m od sebe. Studna má být od obou domů stejně daleko a od silnice ${10 * d} m. Narýsuj plánek, kde 1 cm znamená 10 m, a zjisti, kolik metrů to bude od domu A ke studni. (Odchylka do 2 m nevadí.)`, { ...naReseni(v, false, `|XA| \\doteq ${tex}`), uvod: [{ nadpis: 'Plánek', text: `1 cm znamená 10 m. V plánku je $|AB| = ${cm(c)}$ a studna $X$ má od přímky $AB$ vzdálenost $${cm(d)}$. Naměřené centimetry vynásob deseti.` }] }, o, 'Stejně daleko od A i B: osa úsečky. Daná vzdálenost od silnice: rovnoběžka.', { jednotka: 'm' });
  },
  // trojúhelníkový pozemek
  (rr, id, u) => {
    for (;;) {
      const [c, a] = [rr.cislo(6, 10), rr.cislo(3, 8)];
      if (a > c - 1) continue;
      const b = Math.sqrt(c * c - a * a);
      if (b < 2.5) continue;
      const v = trojThalet({ c: String(c), a: String(a) });
      const { o, tex } = odpMereni(b, 'm', [[c - a, 'Strany trojúhelníku nemůžeš jen odečíst. Narýsuj plánek, nebo použij Pythagorovu větu.']], 10);
      return slovniP(id, u, `Pozemek má tvar trojúhelníku $ABC$ s pravým úhlem u vrcholu $C$. Nejdelší strana $AB$ měří ${10 * c} m a strana $BC$ měří ${10 * a} m. Narýsuj plánek, kde 1 cm znamená 10 m, a zjisti délku strany $AC$ v metrech. (Odchylka do 2 m nevadí.)`, { ...naReseni(v, false, `|AC| \\doteq ${tex}`), uvod: [{ nadpis: 'Plánek', text: `V plánku je přepona $|AB| = ${cm(c)}$ a odvěsna $|BC| = ${cm(a)}$. Vrchol $C$ leží na Thaletově kružnici. Naměřené centimetry vynásob deseti.` }] }, o, 'Začni přeponou a Thaletovou kružnicí nad ní.', { jednotka: 'm' });
    }
  },
];
export const POCET_SLOVNICH = SLOVNI.length;
export const slovniUloha = (i: number, seed: number): Priklad => SLOVNI[i](rng(seed), `3-slovni-${seed}-${i}`, 3);

// ---------------------------------------------------------------------------

const TAB: Record<Uroven, [string, number, Gen][]> = {
  1: [
    ['poznej', 0.3, poznej],
    ['obrazek', 0.25, obrazek],
    ['patri', 0.22, patri],
    ['polomer', 0.23, polomer],
  ],
  2: [
    ['uhel', 0.2, uhel2],
    ['uhelBodu', 0.13, uhelBodu],
    ['zapis', 0.2, zapis],
    ['zmer', 0.15, zmer],
    ['pocet', 0.2, pocet2],
    ['kdeLezi', 0.12, kdeLezi],
  ],
  3: [
    ['pocet', 0.2, pocet3],
    ['chyba', 0.15, chyba],
    ['uhelStred', 0.17, uhelStred],
    ['zmer', 0.13, zmerPrunik],
    ['tvrzeni', 0.15, tvrzeni],
    ['slovni', 0.2, (rr, id, u) => rr.vyber(SLOVNI)(rr, id, u)],
  ],
};

export const TYPY: Record<Uroven, string[]> = { 1: TAB[1].map((x) => x[0]), 2: TAB[2].map((x) => x[0]), 3: TAB[3].map((x) => x[0]) };

export function generuj(uroven: Uroven, seed: number, moznosti: { typ?: string } = {}): Priklad {
  const rr = rng(seed * 7919 + uroven * 104729);
  const tab = TAB[uroven];
  const typ = moznosti.typ && tab.some(([k]) => k === moznosti.typ) ? moznosti.typ : vyberTyp(rr, tab.map(([k, w]) => [k, w] as [string, number]));
  return tab.find(([k]) => k === typ)![2](rr, `${uroven}-${typ}-${seed}`, uroven);
}
