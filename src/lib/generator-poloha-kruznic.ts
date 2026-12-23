// Generátor příkladů k tématu 2.35 (vzájemná poloha kružnice a přímky a dvou kružnic, tečna).
//   Na začátku: poloha přímky podle r a v, poloha na obrázku, počet společných bodů, názvy, vzdálenost
//     tečny od středu;
//   Na cestě: dvě kružnice podle středné, zadaný průměr místo poloměru, dotyk, úhel u tečny, tětiva
//     s celými čísly, zápis konstrukce tečen, rýsování s měřením, počet tečen;
//   Splněno: tětiva ve všech směrech i se zaokrouhlením, délka tečny, vhodná středná, úhel dvou tečen,
//     tvrzení, slovní úlohy.
// Polohy, délky i postupy bere generátor vždy z knihovny kruznice-poloha.ts.

import {
  BODU_P, delkaTecnyPostup, dotykPostup, obrazekKruznic, obrazekPrimky, obrazekTecen, polohaKruznic, polohaKruznicPostup, polohaPrimkyPostup, POLOHY_K, POLOHY_P, tecnaVBode, tecnyZBodu, tetivaPostup, textSpolecnych, uhlyTecnyPostup,
  type PolohaK, type PolohaP, type VysledekD,
} from './kruznice-poloha.ts';
import { naReseni, zapisText, type VysledekK } from './konstrukce.ts';
import { cm, ctyri, odpMereni, odpU, POZN_MERENI, priklad, pulky, slovniP, t, vlastni, volba, vyberTyp, type Gen, type Rng } from './generator-konstrukce.ts';
import { odpDelka } from './generator-mnoziny.ts';
import { rng } from './generator-zlomky.ts';
import { r, strR, texR } from './mocniny-deseti.ts';
import { STUPEN, texU } from './uhly.ts';
import type { Odpoved, Priklad, ReseniZobrazeni, Uroven } from './priklad.ts';

const tt = (x: number) => t(x).replace(',', '{,}');

/** Výsledek z knihovny: přesný, nebo zaokrouhlený na desetiny (pak se uzná i odchylka 0,1). */
function odpVysl(v: VysledekD, jednotka: string, rady: [number, string][] = []): { o: Odpoved; tex: string } {
  const x = Number(strR(v.hodnota));
  const z = odpDelka(x, jednotka, rady);
  if (!v.presne && z.o.typ === 'velicina') {
    z.o.tolerance = '0.1';
    z.o.rady = z.o.rady?.filter((q) => Math.abs(Number(q.hodnota) - x) > 0.15);
  }
  return z;
}

// ---------------------------------------------------------------------------
// Úroveň 1

/** Poloměr a vzdálenost přímky pro danou polohu. */
function rv(rr: Rng, p: PolohaP): [number, number] {
  const r0 = pulky(rr, 2, 9);
  if (p === 'tečna') return [r0, r0];
  const d = pulky(rr, 0.5, p === 'sečna' ? Math.max(0.5, r0 - 0.5) : 4);
  return [r0, p === 'sečna' ? r0 - d : r0 + d];
}
const PRAVIDLO_P = 'Porovnej vzdálenost přímky od středu s poloměrem. Co je větší?';

const poloha: Gen = (rr, id, u) => {
  const p = rr.vyber(POLOHY_P);
  const [r0, v] = rv(rr, p);
  const x = polohaPrimkyPostup(t(r0), t(v));
  return priklad(id, u, { ...x, dodatky: undefined, zaverTex: `\\text{${p}}` }, `Kružnice má poloměr $${cm(r0)}$. Přímka $p$ je od jejího středu vzdálená $${v ? cm(v) : '0\\ \\text{cm}'}$. Co je přímka $p$?`, volba(POLOHY_P, p), PRAVIDLO_P);
};

const VYSV_K: Record<string, string> = {
  'leží vně sebe': 'Kružnice nemají společný bod a leží vedle sebe.',
  'vnější dotyk': 'Kružnice leží vedle sebe a mají jediný společný bod.',
  'protínají se': 'Kružnice mají dva společné body.',
  'vnitřní dotyk': 'Menší kružnice leží uvnitř větší a mají jediný společný bod.',
  'jedna leží uvnitř druhé': 'Menší kružnice leží celá uvnitř větší a nemají společný bod.',
};

/** Poloměry a středná pro danou polohu dvou kružnic (r₁ > r₂). */
function trojiceK(rr: Rng, p: PolohaK): [number, number, number] {
  const r2 = rr.cislo(2, 5);
  const r1 = r2 + rr.cislo(2, 4);
  const [sou, roz] = [r1 + r2, r1 - r2];
  const s = p === 'leží vně sebe' ? sou + rr.cislo(1, 4) : p === 'vnější dotyk' ? sou : p === 'vnitřní dotyk' ? roz : p === 'protínají se' ? rr.cislo(roz + 1, sou - 1) : rr.cislo(1, roz - 1);
  return [r1, r2, s];
}

const obrazek: Gen = (rr, id, u) => {
  if (rr.dalsi() < 0.4) {
    const p = rr.vyber(POLOHY_P);
    const v = p === 'tečna' ? 3 : p === 'sečna' ? rr.vyber([0.8, 1.3, 1.8]) : rr.vyber([3.8, 4.4]);
    return priklad(id, u, vlastni([{ popis: `Přímka má s kružnicí ${textSpolecnych(BODU_P[p])}. Taková přímka je ${p}.` }], `\\text{${p}}`), 'Co je přímka $p$ na obrázku?', volba(POLOHY_P, p), 'Kolik společných bodů má přímka s kružnicí?', { obrazekKonstrukce: obrazekPrimky(3, v, { kolmice: false, polomer: false }) });
  }
  const p = rr.vyber(POLOHY_K);
  const [a, b, s] = trojiceK(rr, p);
  return priklad(id, u, vlastni([{ popis: VYSV_K[p] }], `\\text{${p}}`), 'Jakou vzájemnou polohu mají kružnice $k_1$ a $k_2$ na obrázku?', volba(POLOHY_K, p), 'Kolik mají společných bodů? Je menší kružnice uvnitř větší, nebo vedle ní?', { obrazekKonstrukce: obrazekKruznic(a, b, s, { stredna: false }) });
};

const POCTY = [0, 1, 2].map(textSpolecnych);

const spolecnych: Gen = (rr, id, u) => {
  const p = rr.vyber(POLOHY_P);
  const [r0, v] = rv(rr, p);
  const s = textSpolecnych(BODU_P[p]);
  if (rr.dalsi() < 0.65) {
    const x = polohaPrimkyPostup(t(r0), t(v));
    return priklad(id, u, { ...x, dodatky: undefined, zaverTex: `\\text{${s}}` }, `Kružnice $k$ má poloměr $${cm(r0)}$, přímka $p$ je od jejího středu $${v ? cm(v) : '0\\ \\text{cm}'}$ daleko. Kolik mají společných bodů?`, volba(POCTY, s), PRAVIDLO_P);
  }
  return priklad(id, u, vlastni([{ popis: `${p === 'sečna' ? 'Sečna kružnici protíná ve dvou bodech.' : p === 'tečna' ? 'Tečna se kružnice dotýká v jediném bodě.' : 'Vnější přímka kružnici mine.'}` }], `\\text{${s}}`), `Kolik společných bodů má s kružnicí její ${p}?`, volba(POCTY, s), 'Načrtni kružnici a přímku.');
};

const POJMY: [string, string][] = [
  ['přímce, která má s kružnicí dva společné body', 'sečna'],
  ['přímce, která má s kružnicí jediný společný bod', 'tečna'],
  ['přímce, která nemá s kružnicí žádný společný bod', 'vnější přímka'],
  ['úsečce, která spojuje dva různé body kružnice', 'tětiva'],
  ['úsečce, která spojuje středy dvou kružnic', 'středná'],
  ['nejdelší tětivě kružnice', 'průměr'],
  ['úsečce, která spojuje střed kružnice s bodem na kružnici', 'poloměr'],
  ['společnému bodu tečny a kružnice', 'bod dotyku'],
];
const pojmy: Gen = (rr, id, u) => {
  const [text, s] = rr.vyber(POJMY);
  // průměr je také tětiva: u obecné tětivy ho do nabídky nedávej
  const jine = POJMY.map((x) => x[1]).filter((x) => !(s === 'tětiva' && x === 'průměr') && !(s === 'průměr' && x === 'tětiva'));
  return priklad(id, u, vlastni([{ popis: `Podívej se na přehled názvů ve výkladu. ${s[0].toUpperCase()}${s.slice(1)} je přesně to, co popisuje zadání.` }], `\\text{${s}}`), `Jak se říká ${text}?`, ctyri(rr, s, jine), 'Je to přímka, úsečka, nebo bod? Kterých bodů se to týká?');
};

const vzdTecny: Gen = (rr, id, u) => {
  const r0 = pulky(rr, 2, 12);
  const k = rr.cislo(0, 2);
  if (k === 0) {
    const { o, tex } = odpDelka(r0, 'cm', [[2 * r0, 'To je průměr. Bod dotyku leží na kružnici, od středu je daleko jen poloměr.']]);
    return priklad(id, u, vlastni([{ popis: 'Tečna je od středu kružnice vzdálená přesně o poloměr.' }], `v = r = ${tex}`), `Přímka $t$ je tečnou kružnice s poloměrem $${cm(r0)}$. Kolik centimetrů je vzdálená od středu kružnice?`, o, 'Kde leží bod dotyku a jak daleko je od středu?');
  }
  if (k === 1) {
    const { o, tex } = odpDelka(r0, 'cm', [[2 * r0, 'To je průměr. Od středu k tečně je to jen poloměr.'], [4 * r0, 'Průměr nezdvojuj, poloměr je jeho polovina.']]);
    return priklad(id, u, vlastni([{ popis: 'Zadaný je průměr. Vypočítej poloměr.', latex: `r = ${tt(2 * r0)} : 2 = ${tt(r0)}` }, { popis: 'Tečna je od středu vzdálená přesně o poloměr.' }], `v = ${tex}`), `Kružnice má průměr $${cm(2 * r0)}$. Jak daleko od jejího středu leží každá její tečna? Odpověz v centimetrech.`, o, 'Pozor, zadaný je průměr.');
  }
  const { o, tex } = odpDelka(2 * r0, 'cm', [[r0, 'To je vzdálenost jedné tečny od středu. Mezi tečnami jsou poloměry dva.']]);
  return priklad(id, u, vlastni([{ popis: 'Každá tečna je od středu vzdálená o poloměr. Rovnoběžné tečny leží na opačných stranách středu.', latex: `2 \\cdot ${tt(r0)} = ${tt(2 * r0)}` }], `d = ${tex}`), `Kružnice má poloměr $${cm(r0)}$. Vedou k ní dvě různé rovnoběžné tečny. Jaká je mezi nimi vzdálenost v centimetrech?`, o, 'Kde leží střed kružnice vzhledem k oběma tečnám?');
};

// ---------------------------------------------------------------------------
// Úroveň 2

const NAP_K = 'Spočítej součet a rozdíl poloměrů a porovnej je se střednou.';

const kruznice2: Gen = (rr, id, u) => {
  const p = rr.vyber(POLOHY_K);
  let [a, b, s] = trojiceK(rr, p);
  if (rr.dalsi() < 0.4) [a, b] = [b, a];
  const x = polohaKruznicPostup(String(a), String(b), String(s));
  return priklad(id, u, { ...x, zaverTex: `\\text{${p}}` }, `Kružnice $k_1$ má poloměr $${cm(a)}$, kružnice $k_2$ má poloměr $${cm(b)}$. Jejich středy jsou od sebe $${cm(s)}$. Jakou mají vzájemnou polohu?`, volba(POLOHY_K, p), NAP_K);
};

const prumer: Gen = (rr, id, u) => {
  const p = rr.vyber(POLOHY_P);
  for (;;) {
    const [r0, v] = rv(rr, p);
    if (v < 1) continue;
    const d = 2 * r0;
    const x = polohaPrimkyPostup(t(r0), t(v));
    return priklad(id, u, { ...x, dodatky: undefined, kroky: [{ popis: 'Zadaný je průměr. Vypočítej poloměr.', latex: `r = ${tt(d)} : 2 = ${tt(r0)}` }, ...x.kroky], zaverTex: `\\text{${p}}` }, `Kružnice má průměr $${cm(d)}$. Přímka $q$ má od jejího středu vzdálenost $${cm(v)}$. Co je přímka $q$?`, volba(POLOHY_P, p), 'Pozor, zadaný je průměr. Vzdálenost porovnávej s poloměrem.');
  }
};

const dotyk: Gen = (rr, id, u) => {
  const b = pulky(rr, 1.5, 6);
  const a = b + pulky(rr, 1, 5);
  const [vn, k] = [rr.dalsi() < 0.5, rr.dalsi() < 0.55];
  const SOUC = 'Při vnějším dotyku leží kružnice vedle sebe, středná je součet poloměrů.';
  const ROZD = 'Při vnitřním dotyku leží menší kružnice ve větší, středná je rozdíl poloměrů.';
  if (k) {
    const x = dotykPostup({ r1: t(a), r2: t(b) });
    const [h, jine] = vn ? [a + b, a - b] : [a - b, a + b];
    const { o, tex } = odpDelka(h, 'cm', [[jine, vn ? 'Tohle je rozdíl, ten patří k vnitřnímu dotyku.' : 'Tohle je součet, ten patří k vnějšímu dotyku.']]);
    return priklad(id, u, { ...x, kroky: [x.kroky[vn ? 0 : 1]], konstrukce: obrazekKruznic(a, b, h), zaverTex: `s = ${tex}` }, `Kružnice s poloměry $${cm(a)}$ a $${cm(b)}$ mají ${vn ? 'vnější' : 'vnitřní'} dotyk. Kolik centimetrů měří středná?`, o, 'Načrtni si oba středy a bod dotyku. Leží menší kružnice vedle větší, nebo uvnitř?');
  }
  if (vn) {
    const x = dotykPostup({ r1: t(a), s: t(a + b), dotyk: 'vnější' });
    const { o, tex } = odpDelka(b, 'cm', [[2 * a + b, 'Středná se skládá z obou poloměrů. Druhý poloměr je kratší než středná.']]);
    return priklad(id, u, { ...x, zaverTex: `r_2 = ${tex}` }, `Dvě kružnice mají vnější dotyk. Středná měří $${cm(a + b)}$ a poloměr první kružnice $${cm(a)}$. Kolik centimetrů má poloměr druhé kružnice?`, o, SOUC);
  }
  const { o, tex } = odpDelka(b, 'cm', [[2 * a - b, 'Tak by byla druhá kružnice větší. Hledáš menší kružnici uvnitř.']]);
  return priklad(id, u, { ...vlastni([{ popis: ROZD }, { popis: 'Menší poloměr dostaneš, když od většího odečteš střednou.', latex: `r_2 = ${tt(a)} - ${tt(a - b)} = ${tt(b)}` }], `r_2 = ${tex}`), konstrukce: obrazekKruznic(a, b, a - b) }, `V kružnici s poloměrem $${cm(a)}$ leží menší kružnice, která se jí zevnitř dotýká. Středy jsou od sebe $${cm(a - b)}$. Kolik centimetrů má poloměr menší kružnice?`, o, ROZD);
};

const uhelTecna: Gen = (rr, id, u) => {
  for (;;) {
    const al = rr.cislo(20, 65);
    if (al === 45) continue;
    const NAP = 'Jaký úhel svírá tečna s poloměrem vedeným do bodu dotyku?';
    const UV = 'Přímka $MT$ je tečna kružnice se středem $S$, bod $T$ je bod dotyku.';
    const naM = rr.dalsi() < 0.5;
    const [dany, hl] = naM ? [al, 90 - al] : [90 - al, al];
    const rn = Math.sin((al * Math.PI) / 180);
    const jm = naM ? ['SMT', 'MST'] : ['MST', 'SMT'];
    const kroky = naM ? uhlyTecnyPostup({ smt: String(al) }).kroky : [{ popis: 'Tečna je kolmá k poloměru vedenému do bodu dotyku.', latex: '|\\sphericalangle STM| = 90^\\circ' }, { popis: 'Dopočítej třetí úhel trojúhelníku $STM$.', latex: `180^\\circ - 90^\\circ - ${dany}^\\circ = ${hl}^\\circ` }];
    return priklad(id, u, vlastni(kroky, `|\\sphericalangle ${jm[1]}| = ${texU(hl * STUPEN)}`), `${UV} Úhel $${jm[0]}$ měří $${dany}^\\circ$. Jak velký je úhel $${jm[1]}$?`, odpU(hl * STUPEN, [{ s: (180 - dany) * STUPEN, zprava: 'Nezapomeň odečíst i pravý úhel u bodu dotyku T.' }, { s: dany * STUPEN, zprava: 'Tyhle dva úhly stejné nejsou, dohromady mají 90°.' }]), NAP, { obrazekKonstrukce: obrazekTecen(rn, 1, naM ? { uhelM: `${dany}°`, uhelS: '?' } : { uhelS: `${dany}°`, uhelM: '?' }) });
  }
};

/** pythagorejské trojice [odvěsna, odvěsna, přepona], přepona nejvýš 41 */
const TROJKY: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25], [10, 24, 26], [20, 21, 29], [18, 24, 30], [16, 30, 34], [9, 40, 41]];
const trojka = (rr: Rng): [number, number, number] => {
  const [a, b, c] = rr.vyber(TROJKY);
  return rr.dalsi() < 0.5 ? [a, b, c] : [b, a, c];
};
const NAP_T = 'Spoj střed kružnice s krajním bodem tětivy a veď ze středu na tětivu kolmici. Vznikne pravoúhlý trojúhelník.';

const tetiva: Gen = (rr, id, u) => {
  const [v, p, r0] = trojka(rr);
  const x = tetivaPostup({ r: String(r0), v: String(v) });
  const { o, tex } = odpDelka(2 * p, 'cm', [[p, 'To je jen polovina tětivy. Vynásob ji dvěma.'], [r0 - v, 'Délky nemůžeš jen odečíst. Použij Pythagorovu větu.'], [2 * (r0 - v), 'Délky nemůžeš jen odečíst. Použij Pythagorovu větu.']]);
  return priklad(id, u, { ...x, zaverTex: `|AB| = ${tex}` }, `Kružnice má poloměr $${cm(r0)}$. Přímka vzdálená od středu $${cm(v)}$ ji protíná v bodech $A$ a $B$. Kolik centimetrů měří tětiva $AB$?`, o, NAP_T);
};

const NAP_KON = 'Tečna je kolmá k poloměru vedenému do bodu dotyku. Když znáš bod M vně kružnice, najdeš bod dotyku pomocí Thaletovy kružnice nad SM.';

const zapis: Gen = (rr, id, u) => {
  const r0 = pulky(rr, 2, 4);
  let v: VysledekK;
  let i: number;
  let spatne: string[];
  let text: string;
  if (rr.dalsi() < 0.25) {
    v = tecnaVBode(t(r0));
    i = 3;
    spatne = ['t;\\ t \\parallel ST,\\ T \\in t', 't;\\ t \\perp ST,\\ S \\in t', 't;\\ t = {\\leftrightarrow}ST', 't;\\ t \\parallel ST,\\ S \\in t'];
    text = `Sestroj tečnu kružnice $k(S;\\ ${cm(r0)})$ v jejím bodě $T$.`;
  } else {
    const d = r0 + pulky(rr, 2, 5);
    v = tecnyZBodu(t(r0), t(d));
    i = rr.cislo(2, 5);
    spatne = {
      2: ['O;\\ O \\in k \\cap SM', `O;\\ |MO| = ${cm(r0)}`, 'O;\\ O \\text{ je střed } MT_1'],
      3: ['l;\\ l(M;\\ |MS|)', 'l;\\ l(S;\\ |SM|)', 'l;\\ l(M;\\ |MO|)', `l;\\ l(M;\\ ${cm(r0)})`],
      4: ['T_1, T_2;\\ T_1, T_2 \\in k \\cap SM', 'T_1, T_2;\\ T_1, T_2 \\in l \\cap SM', 'T_1, T_2;\\ T_1, T_2 \\in k \\cap MO'],
      5: ['t_1, t_2;\\ t_1 = {\\leftrightarrow}ST_1,\\ t_2 = {\\leftrightarrow}ST_2', 't_1, t_2;\\ t_1 = {\\leftrightarrow}OT_1,\\ t_2 = {\\leftrightarrow}OT_2', 't_1, t_2;\\ t_1 \\perp MT_1,\\ t_2 \\perp MT_2'],
    }[i]!;
    text = `Sestroj tečny z bodu $M$ ke kružnici $k(S;\\ ${cm(r0)})$, když $|SM| = ${cm(d)}$.`;
  }
  const s = zapisText(v.kroky[i].zapis);
  return priklad(id, u, naReseni(v, false, `\\text{${s}}`), `${text} Který krok v zápisu chybí?`, ctyri(rr, s, spatne.map(zapisText)), NAP_KON, { zapisKonstrukce: v.kroky.map((k, n) => (n === i ? null : k.zapis)) });
};

const zmer: Gen = (rr, id, u) => {
  const r0 = pulky(rr, 2, 4);
  const d = r0 + pulky(rr, 2, 5);
  const v = tecnyZBodu(t(r0), t(d));
  const { o, tex } = odpMereni(Math.sqrt(d * d - r0 * r0), 'cm', [[d - r0, 'To je vzdálenost bodu M od kružnice po přímce SM. Změř úsečku od M k bodu dotyku.'], [d, 'To je vzdálenost |SM|. Změř úsečku od M k bodu dotyku.']]);
  return priklad(id, u, naReseni(v, false, `|MT_1| \\doteq ${tex}`), `Narýsuj kružnici $k(S;\\ ${cm(r0)})$ a bod $M$, pro který $|SM| = ${cm(d)}$. Sestroj tečnu z bodu $M$ a změř úsečku $MT_1$ od $M$ k bodu dotyku. Odpověz v centimetrech. ${POZN_MERENI}`, o, NAP_KON);
};

const M_TECEN = ['žádná', 'jedna', 'dvě'];
const pocetTecen: Gen = (rr, id, u) => {
  const c = rr.cislo(0, 2);
  const r0 = pulky(rr, 2, 6);
  const d = c === 1 ? r0 : c === 2 ? r0 + pulky(rr, 0.5, 4) : r0 - pulky(rr, 0.5, r0 - 1);
  const popis = ['Bod $M$ leží uvnitř kružnice. Každá přímka, která jím prochází, je sečna.', 'Bod $M$ leží přímo na kružnici. Prochází jím jediná tečna, kolmá k $SM$.', 'Bod $M$ leží vně kružnice. Vedou z něj dvě tečny.'][c];
  return priklad(id, u, vlastni([{ popis: 'Porovnej vzdálenost bodu od středu s poloměrem.', latex: `${tt(d)} ${['<', '=', '>'][c]} ${tt(r0)}` }, { popis }], `\\text{${M_TECEN[c]}}`), `Bod $M$ má od středu kružnice vzdálenost $${cm(d)}$, poloměr je $${cm(r0)}$. Kolik tečen kružnice bodem $M$ prochází?`, volba(M_TECEN, M_TECEN[c]), 'Leží bod M uvnitř kružnice, na ní, nebo vně?');
};

// ---------------------------------------------------------------------------
// Úroveň 3

const ZAOK = 'Zaokrouhli na desetiny.';

const tetiva3: Gen = (rr, id, u) => {
  if (rr.dalsi() < 0.6) {
    const [v, p, r0] = trojka(rr);
    if (rr.dalsi() < 0.5) {
      const x = tetivaPostup({ r: String(r0), t: String(2 * p) });
      const { o, tex } = odpVysl(x.vysl, 'cm', [[r0 - p, 'Délky nemůžeš jen odečíst. Použij Pythagorovu větu.']]);
      return priklad(id, u, { ...x, zaverTex: `v = ${tex}` }, `V kružnici s poloměrem $${cm(r0)}$ je tětiva dlouhá $${cm(2 * p)}$. Kolik centimetrů je vzdálená od středu?`, o, `${NAP_T} Odvěsna je jen polovina tětivy.`);
    }
    const x = tetivaPostup({ v: String(v), t: String(2 * p) });
    const { o, tex } = odpVysl(x.vysl, 'cm', [[2 * r0, 'To je průměr, ptáme se na poloměr.'], [v + p, 'Délky nemůžeš jen sečíst. Použij Pythagorovu větu.']]);
    return priklad(id, u, { ...x, zaverTex: `r = ${tex}` }, `Tětiva dlouhá $${cm(2 * p)}$ je od středu kružnice vzdálená $${cm(v)}$. Jaký poloměr v centimetrech má kružnice?`, o, `${NAP_T} Poloměr je přepona.`);
  }
  for (;;) {
    const r0 = rr.cislo(4, 12);
    const v = rr.cislo(1, r0 - 1);
    const x = tetivaPostup({ r: String(r0), v: String(v) });
    if (x.vysl.presne) continue;
    const { o, tex } = odpVysl(x.vysl, 'cm', [[Math.round(Math.sqrt(r0 * r0 - v * v) * 10) / 10, 'To je jen polovina tětivy. Vynásob ji dvěma.']]);
    return priklad(id, u, { ...x, zaverTex: `|AB| \\doteq ${tex}` }, `Kružnice má poloměr $${cm(r0)}$, sečna je od středu vzdálená $${cm(v)}$. Kolik centimetrů měří tětiva, kterou na ní kružnice vytne? ${ZAOK}`, o, NAP_T);
  }
};

const delkaT: Gen = (rr, id, u) => {
  const NAP = 'Poloměr do bodu dotyku je kolmý k tečně. Která strana trojúhelníku STM je přepona?';
  const [r0, m, d] = trojka(rr);
  const k = rr.cislo(0, 3);
  if (k === 0) {
    const x = delkaTecnyPostup({ d: String(d), t: String(m) });
    const { o, tex } = odpVysl(x.vysl, 'cm', [[d - m, 'Délky nemůžeš jen odečíst. Použij Pythagorovu větu.']]);
    return priklad(id, u, { ...x, zaverTex: `r = ${tex}` }, `Bod $M$ je od středu kružnice vzdálený $${cm(d)}$. Úsečka $MT$ od něj k bodu dotyku tečny měří $${cm(m)}$. Jaký poloměr v centimetrech má kružnice?`, o, NAP);
  }
  if (k === 1) {
    const x = delkaTecnyPostup({ r: String(r0), t: String(m) });
    const { o, tex } = odpVysl(x.vysl, 'cm', [[r0 + m, 'Délky nemůžeš jen sečíst. Použij Pythagorovu větu.']]);
    return priklad(id, u, { ...x, zaverTex: `|SM| = ${tex}` }, `Kružnice má poloměr $${cm(r0)}$. Z bodu $M$ k ní vede tečna, úsečka $MT$ od bodu $M$ k bodu dotyku měří $${cm(m)}$. Kolik centimetrů je bod $M$ vzdálený od středu?`, o, NAP);
  }
  const [a, dd] = k === 2 ? [r0, d] : [rr.cislo(3, 8), 0];
  const D = dd || a + rr.cislo(2, 7);
  const x = delkaTecnyPostup({ r: String(a), d: String(D) });
  const { o, tex } = odpVysl(x.vysl, 'cm', [[D - a, 'Délky nemůžeš jen odečíst. Použij Pythagorovu větu.'], [Math.round(Math.hypot(a, D) * 10) / 10, 'Vzdálenost |SM| je přepona. Druhé mocniny odečti, nesčítej.']]);
  return priklad(id, u, { ...x, zaverTex: `|MT| ${x.vysl.presne ? '=' : '\\doteq'} ${tex}` }, `Kružnice má poloměr $${cm(a)}$ a bod $M$ je od jejího středu vzdálený $${cm(D)}$. Kolik centimetrů měří úsečka $MT$ od bodu $M$ k bodu dotyku tečny?${x.vysl.presne ? '' : ` ${ZAOK}`}`, o, NAP);
};

const KDY: Record<string, string> = { 'leží vně sebe': 'ležely vně sebe', 'vnější dotyk': 'měly vnější dotyk', 'protínají se': 'se protínaly', 'vnitřní dotyk': 'měly vnitřní dotyk', 'jedna leží uvnitř druhé': 'ležely jedna uvnitř druhé bez dotyku' };

const stredna: Gen = (rr, id, u) => {
  const p = rr.vyber(POLOHY_K);
  const b = rr.cislo(2, 5);
  const a = b + rr.cislo(2, 4);
  const [sou, roz] = [a + b, a - b];
  const hod: [PolohaK, number][] = [['leží vně sebe', sou + rr.cislo(1, 3)], ['vnější dotyk', sou], ['protínají se', rr.cislo(roz + 1, sou - 1)], ['vnitřní dotyk', roz], ['jedna leží uvnitř druhé', rr.cislo(1, roz - 1)]];
  const s = hod.find(([k]) => k === p)![1];
  const txt = (x: number) => `${x} cm`;
  const PROC: Record<string, string> = { 'leží vně sebe': `Středná musí být delší než součet, tedy víc než ${sou} cm.`, 'vnější dotyk': 'Středná se musí rovnat součtu poloměrů.', 'protínají se': `Středná musí být mezi rozdílem a součtem, tedy delší než ${roz} cm a kratší než ${sou} cm.`, 'vnitřní dotyk': 'Středná se musí rovnat rozdílu poloměrů.', 'jedna leží uvnitř druhé': `Středná musí být kratší než rozdíl, tedy méně než ${roz} cm.` };
  return priklad(id, u, { ...vlastni([{ popis: 'Sečti a odečti poloměry.', latex: `${a} + ${b} = ${sou},\\quad ${a} - ${b} = ${roz}` }, { popis: PROC[p] }], `\\text{${txt(s)}}`), konstrukce: obrazekKruznic(a, b, s) }, `Kružnice mají poloměry $${cm(a)}$ a $${cm(b)}$. Která délka středné zajistí, aby ${KDY[p]}?`, ctyri(rr, txt(s), hod.map(([, x]) => txt(x))), NAP_K);
};

const uhelTecen: Gen = (rr, id, u) => {
  for (;;) {
    const w = rr.cislo(15, 50) * 2;
    if (w === 60 || w === 90) continue;
    const NAP = 'V čtyřúhelníku S, T₁, M, T₂ znáš dva pravé úhly u bodů dotyku.';
    const UV = 'Z bodu $M$ vedou ke kružnici se středem $S$ dvě tečny s body dotyku $T_1$ a $T_2$.';
    const rn = Math.sin((w / 2) * (Math.PI / 180));
    const k = rr.cislo(0, 2);
    if (k === 0) {
      const x = uhlyTecnyPostup({ tecny: String(w) });
      return priklad(id, u, { ...x, konstrukce: undefined, zaverTex: x.zaverTex }, `${UV} Tečny svírají úhel $T_1MT_2$ velký $${w}^\\circ$. Jak velký je úhel $T_1ST_2$?`, odpU((180 - w) * STUPEN, [{ s: (90 - w) * STUPEN, zprava: 'V čtyřúhelníku je součet úhlů 360° a dva z nich jsou pravé.' }, { s: (360 - w) * STUPEN, zprava: 'Odečti ještě oba pravé úhly u bodů dotyku.' }]), NAP, { obrazekKonstrukce: obrazekTecen(rn, 1, { obe: true, uhelM: `${w}°`, uhelS: '?' }) });
    }
    if (k === 1) {
      const z = 180 - w;
      return priklad(id, u, vlastni([{ popis: 'Tečny jsou kolmé k poloměrům, úhly u bodů $T_1$ a $T_2$ jsou pravé.' }, { popis: 'Součet úhlů čtyřúhelníku $ST_1MT_2$ je $360^\\circ$.', latex: `360^\\circ - 90^\\circ - 90^\\circ - ${z}^\\circ = ${w}^\\circ` }], `|\\sphericalangle T_1MT_2| = ${texU(w * STUPEN)}`), `${UV} Úhel $T_1ST_2$ měří $${z}^\\circ$. Jaký úhel $T_1MT_2$ svírají tečny?`, odpU(w * STUPEN), NAP, { obrazekKonstrukce: obrazekTecen(rn, 1, { obe: true, uhelS: `${z}°`, uhelM: '?' }) });
    }
    return priklad(id, u, vlastni([{ popis: 'Obrázek je souměrný podle přímky $SM$. Přímka $SM$ úhel tečen půlí.', latex: `${w}^\\circ : 2 = ${w / 2}^\\circ` }, { popis: 'V trojúhelníku $ST_1M$ je u bodu $T_1$ pravý úhel. Dopočítej třetí úhel.', latex: `180^\\circ - 90^\\circ - ${w / 2}^\\circ = ${90 - w / 2}^\\circ` }], `|\\sphericalangle MST_1| = ${texU((90 - w / 2) * STUPEN)}`), `${UV} Tečny svírají úhel $T_1MT_2$ velký $${w}^\\circ$. Jak velký je úhel $MST_1$?`, odpU((90 - w / 2) * STUPEN, [{ s: (180 - w) * STUPEN, zprava: 'To je celý úhel T₁ST₂. Přímka SM ho půlí.' }, { s: (90 - w) * STUPEN, zprava: 'Úhel tečen musíš nejdřív rozpůlit.' }]), 'Přímka SM je osou souměrnosti obrázku.', { obrazekKonstrukce: obrazekTecen(rn, 1, { obe: true, uhelM: `${w}°` }) });
  }
};

/** [tvrzení, platí, zdůvodnění] */
export const TVRZENI: [string, boolean, string][] = [
  ['Tečna je kolmá k poloměru vedenému do bodu dotyku.', true, 'Bod dotyku je nejbližší bod přímky ke středu a nejkratší vzdálenost se měří po kolmici.'],
  ['Každá přímka, která prochází středem kružnice, je sečna.', true, 'Její vzdálenost od středu je 0, a to je méně než poloměr.'],
  ['Průměr je nejdelší tětiva kružnice.', true, 'Čím blíž je tětiva středu, tím je delší. Nejdelší prochází středem.'],
  ['Přímka může mít s kružnicí tři společné body.', false, 'Přímka má s kružnicí nejvýš dva společné body.'],
  ['Když je středná rovna součtu poloměrů, mají kružnice vnější dotyk.', true, 'Oba poloměry na sebe přesně navazují v bodě dotyku.'],
  ['Když dvě kružnice nemají společný bod, leží vždycky vedle sebe.', false, 'Jedna může ležet uvnitř druhé, třeba soustředné kružnice.'],
  ['Z bodu vně kružnice k ní vedou vždy dvě tečny.', true, 'Thaletova kružnice nad $SM$ protne kružnici ve dvou bodech dotyku.'],
  ['Bodem uvnitř kružnice prochází jedna tečna.', false, 'Bodem uvnitř neprochází žádná tečna, všechny přímky jím vedené jsou sečny.'],
  ['Dvě kružnice se stejným poloměrem můžou mít vnitřní dotyk.', false, 'Středná by musela být $r - r = 0$ a kružnice by splynuly.'],
  ['Tětiva a sečna je totéž.', false, 'Sečna je přímka, tětiva je jen úsečka mezi jejími průsečíky s kružnicí.'],
  ['Osa tětivy prochází středem kružnice.', true, 'Střed je od obou konců tětivy stejně daleko, leží proto na její ose.'],
  ['Čím dál je tětiva od středu, tím je delší.', false, 'Je to naopak, čím dál od středu, tím je tětiva kratší.'],
  ['Kružnice s poloměry 5 cm a 3 cm a střednou 1 cm nemají společný bod.', true, 'Rozdíl poloměrů je 2 cm a středná je kratší. Menší kružnice leží uvnitř větší.'],
  ['Přímka vzdálená 6 cm od středu kružnice s průměrem 10 cm je sečna.', false, 'Poloměr je 5 cm a $6 > 5$, je to vnější přímka.'],
];
const tvrzeni: Gen = (rr, id, u) => {
  const [text, ano, proc] = rr.vyber(TVRZENI);
  return priklad(id, u, vlastni([{ popis: proc }], ano ? '\\text{Ano}' : '\\text{Ne}'), `Platí toto tvrzení? ${text}`, { typ: 'anoNe', ano }, 'Načrtni si obrázek a zkus najít příklad, kdy tvrzení neplatí.');
};

// ---------------------------------------------------------------------------
// Slovní úlohy

const uvodem = (x: ReseniZobrazeni, text: string): ReseniZobrazeni => ({ ...x, uvod: [{ nadpis: 'Převod do geometrie', text }, ...(x.uvod ?? [])] });

const SLOVNI: Gen[] = [
  // zavlažovače
  (rr, id, u) => {
    for (;;) {
      const [a, b] = [rr.cislo(4, 9), rr.cislo(4, 9)];
      const s = a + b + rr.cislo(-3, 3);
      if (s === a + b) continue;
      const ano = s < a + b;
      if (polohaKruznic(r(a), r(b), r(s)).poloha !== (ano ? 'protínají se' : 'leží vně sebe')) continue;
      const x = polohaKruznicPostup(String(a), String(b), String(s), 'm');
      return slovniP(id, u, `Na trávníku stojí dva zavlažovače, ${s} m od sebe. První dostříkne do vzdálenosti ${a} m, druhý do ${b} m. Zalévá se některé místo z obou zavlažovačů?`, { ...uvodem(x, 'Dosah zavlažovače je kruh. Zjisti vzájemnou polohu obou kružnic.'), zaverTex: ano ? '\\text{Ano}' : '\\text{Ne}' }, { typ: 'anoNe', ano }, 'Dosah každého zavlažovače je kruh. Protínají se jejich kružnice?');
    }
  },
  // ozubená kola a kulatá krabice
  (rr, id, u) => {
    if (rr.dalsi() < 0.5) {
      const [a, b] = [rr.cislo(12, 40), rr.cislo(5, 11)];
      const { o, tex } = odpDelka(a + b, 'mm', [[2 * (a + b), 'Tolik je součet průměrů. Od osy k bodu dotyku je jen poloměr.']]);
      return slovniP(id, u, `Dvě kola v převodovce se dotýkají zvenku. Jejich průměry jsou ${2 * a} mm a ${2 * b} mm. Jak daleko od sebe musí být jejich osy?`, { ...vlastni([{ popis: 'Zadané jsou průměry. Vypočítej poloměry.', latex: `${2 * a} : 2 = ${a},\\quad ${2 * b} : 2 = ${b}` }, { popis: 'Kola mají vnější dotyk, středná je součet poloměrů.', latex: `s = ${a} + ${b} = ${a + b}` }], `s = ${tex}`), konstrukce: obrazekKruznic(a, b, a + b) }, o, 'Osy kol jsou středy kružnic. Pozor, zadané jsou průměry.', { jednotka: 'mm' });
    }
    const b = rr.cislo(4, 9);
    const a = b + rr.cislo(2, 6);
    const { o, tex } = odpDelka(a - b, 'cm', [[a + b, 'To by platilo, kdyby miska ležela vedle tácu. Leží ale na něm.'], [2 * (a - b), 'Od průměrů přejdi k poloměrům.']]);
    return slovniP(id, u, `Na kulatém tácu s průměrem ${2 * a} cm leží kulatá miska s průměrem ${2 * b} cm. Miska se zevnitř dotýká okraje tácu. Jak daleko je střed misky od středu tácu?`, { ...vlastni([{ popis: 'Zadané jsou průměry. Vypočítej poloměry.', latex: `${2 * a} : 2 = ${a},\\quad ${2 * b} : 2 = ${b}` }, { popis: 'Je to vnitřní dotyk, středná je rozdíl poloměrů.', latex: `s = ${a} - ${b} = ${a - b}` }], `s = ${tex}`), konstrukce: obrazekKruznic(a, b, a - b) }, o, 'Leží menší kružnice vedle větší, nebo uvnitř?', { jednotka: 'cm' });
  },
  // maják a loď
  (rr, id, u) => {
    const [v, p, r0] = trojka(rr);
    const x = tetivaPostup({ r: String(r0), v: String(v) }, 'km');
    const { o, tex } = odpDelka(2 * p, 'km', [[p, 'To je jen polovina trasy. Od nejbližšího místa pluje loď ve světle ještě jednou tak daleko.']]);
    return slovniP(id, u, `Maják je vidět do vzdálenosti ${r0} km. Loď pluje po přímce, která je v nejbližším místě od majáku vzdálená ${v} km. Kolik kilometrů pluje loď v dohledu majáku?`, { ...uvodem(x, 'Místa, odkud je maják ještě vidět, ohraničuje kružnice. Trasa lodi je sečna, hledaný úsek je tětiva.'), zaverTex: `|AB| = ${tex}` }, o, 'Trasa lodi je sečna kružnice. Hledáš délku tětivy.', { jednotka: 'km' });
  },
  // voda v potrubí
  (rr, id, u) => {
    const [v, p, r0] = trojka(rr);
    const h = r0 - v;
    const x = tetivaPostup({ r: String(r0), t: String(2 * p) }, 'cm');
    const { o, tex } = odpDelka(h, 'cm', [[v, 'To je vzdálenost hladiny od středu. Hloubka je zbytek poloměru.'], [r0 + v, 'To by platilo, kdyby bylo potrubí zaplněné víc než z poloviny.']]);
    return slovniP(id, u, `Vodorovné potrubí má kruhový průřez s poloměrem ${r0} cm a je zaplněné méně než z poloviny. Hladina vody je v průřezu široká ${2 * p} cm. Jaká je největší hloubka vody?`, { ...uvodem(x, 'Hladina je v průřezu tětiva $AB$. Nejdřív najdi její vzdálenost od středu $S$.'), kroky: [...x.kroky, { popis: 'Hladina leží pod středem. Hloubka je zbytek poloměru pod hladinou.', latex: `${r0} - ${v} = ${h}` }], zaverTex: `h = ${tex}` }, o, 'Hladina je tětiva. Najdi její vzdálenost od středu a odečti ji od poloměru.', { jednotka: 'cm' });
  },
  // obzor z letadla
  (rr, id, u) => {
    const h = rr.cislo(4, 12);
    const Z = 6371;
    const S = (Z + h) ** 2 - Z ** 2;
    const km = Math.round(Math.sqrt(S));
    const f = (n: number) => texR(r(n));
    const o: Odpoved = { typ: 'velicina', hodnota: String(km), jednotka: 'km', tex: `${km}\\ \\text{km}`, tolerance: '1' };
    return slovniP(id, u, `Letadlo letí ve výšce ${h} km. Jak daleko je z něj obzor? Počítej s koulí o poloměru 6 371 km a zaokrouhli na celé kilometry. (Odchylka 1 km nevadí.)`, vlastni([{ popis: 'Pohled k obzoru je tečna k povrchu Země. V bodě dotyku $T$ svírá s poloměrem pravý úhel.' }, { popis: 'Vzdálenost letadla $M$ od středu Země $S$ je přepona.', latex: `|SM| = ${f(Z)} + ${h} = ${f(Z + h)}` }, { popis: 'Délka tečny je odvěsna.', latex: `|MT|^2 = ${f(Z + h)}^2 - ${f(Z)}^2 = ${f(S)}` }, { popis: 'Odmocni a zaokrouhli.', latex: `|MT| = \\sqrt{${f(S)}} \\doteq ${km}` }], `|MT| \\doteq ${km}\\ \\text{km}`), o, 'Pohled k obzoru je tečna. K poloměru Země přičti výšku letadla.', { jednotka: 'km' });
  },
  // pěšina po tečně k rybníku
  (rr, id, u) => {
    const [r0, m, d] = trojka(rr);
    const x = delkaTecnyPostup({ r: String(r0), d: String(d) }, 'm');
    const { o, tex } = odpDelka(m, 'm', [[d - r0, 'To je nejkratší cesta k rybníku směrem ke středu. Pěšina ale vede po tečně.']]);
    return slovniP(id, u, `Kruhový rybník má poloměr ${r0} m. Strom stojí ${d} m od jeho středu. Od stromu vede rovná pěšina, která se břehu právě dotýká. Jak dlouhá je od stromu k místu dotyku?`, { ...uvodem(x, 'Strom je bod $M$, střed rybníka je bod $S$. Pěšina leží na tečně a dotýká se břehu v bodě $T$.'), zaverTex: `|MT| = ${tex}` }, o, 'Pěšina leží na tečně. Jaký úhel svírá s poloměrem v místě dotyku?', { jednotka: 'm' });
  },
];
export const POCET_SLOVNICH = SLOVNI.length;
export const slovniUloha = (i: number, seed: number): Priklad => SLOVNI[i](rng(seed), `3-slovni-${seed}-${i}`, 3);

// ---------------------------------------------------------------------------

const TAB: Record<Uroven, [string, number, Gen][]> = {
  1: [
    ['poloha', 0.24, poloha],
    ['obrazek', 0.24, obrazek],
    ['spolecnych', 0.17, spolecnych],
    ['pojmy', 0.17, pojmy],
    ['vzdTecny', 0.18, vzdTecny],
  ],
  2: [
    ['kruznice', 0.2, kruznice2],
    ['prumer', 0.1, prumer],
    ['dotyk', 0.16, dotyk],
    ['uhel', 0.14, uhelTecna],
    ['tetiva', 0.12, tetiva],
    ['zapis', 0.11, zapis],
    ['zmer', 0.08, zmer],
    ['pocetTecen', 0.09, pocetTecen],
  ],
  3: [
    ['tetiva', 0.18, tetiva3],
    ['delkaTecny', 0.18, delkaT],
    ['stredna', 0.15, stredna],
    ['uhelTecen', 0.14, uhelTecen],
    ['tvrzeni', 0.13, tvrzeni],
    ['slovni', 0.22, (rr, id, u) => rr.vyber(SLOVNI)(rr, id, u)],
  ],
};

export const TYPY: Record<Uroven, string[]> = { 1: TAB[1].map((x) => x[0]), 2: TAB[2].map((x) => x[0]), 3: TAB[3].map((x) => x[0]) };

export function generuj(uroven: Uroven, seed: number, moznosti: { typ?: string } = {}): Priklad {
  const rr = rng(seed * 7919 + uroven * 104729);
  const tab = TAB[uroven];
  const typ = moznosti.typ && tab.some(([k]) => k === moznosti.typ) ? moznosti.typ : vyberTyp(rr, tab.map(([k, w]) => [k, w] as [string, number]));
  return tab.find(([k]) => k === typ)![2](rr, `${uroven}-${typ}-${seed}`, uroven);
}
