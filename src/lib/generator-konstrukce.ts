// Generátor příkladů k tématu 2.33 (konstrukce). Úrovně odpovídají metodické podpoře RVP ZV 2025,
// MAT-MAT-003-ZV9-009 („Navrhne a zapíše postup konstrukce, diskutuje podmínky řešení a realizuje
// rýsováním. Provádí základní konstrukce …“):
//   Na začátku: základní konstrukce (co je na obrázku, vhodný poloměr, půlení úhlů) a čtení značek;
//   Na cestě: zápis konstrukce trojúhelníku (chybějící krok), množiny bodů, věta, sestrojitelnost,
//     dopočítání třetího úhlu, rýsování s měřením;
//   Splněno: počet řešení, hledání chyby v zápisu, zápis konstrukce čtyřúhelníku, tvrzení,
//     rýsování čtyřúhelníků, slovní úlohy s plánkem v měřítku.
// Postupy, počty řešení a naměřené hodnoty bere generátor vždy z knihovny konstrukce.ts. Chybné
// možnosti vznikají záměnou středu, poloměru, ramene nebo velikosti v opravdovém kroku.

import type { Krok } from './zlomky.ts';
import {
  ctyruhelnik,
  jeZakladni,
  naReseni,
  obrazekKonstrukce,
  sestroj,
  uhelStupne,
  vzdal,
  zapisText,
  type Bod,
  type KrokK,
  type ObrazekKon,
  type VysledekK,
  type ZadaniKon,
} from './konstrukce.ts';
import { STUPEN, texU, type RadaUhlu } from './uhly.ts';
import { r, strR, texR } from './mocniny-deseti.ts';
import type { Odpoved, Priklad, RadaOdpovedi, ReseniZobrazeni, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

export type Rng = ReturnType<typeof rng>;
export type Gen = (rr: Rng, id: string, u: Uroven) => Priklad;

// ---------------------------------------------------------------------------
// Pomocné

export function vyberTyp<T extends string>(rr: Rng, vahy: [T, number][]): T {
  const t = rr.dalsi();
  let s = 0;
  for (const [k, v] of vahy) {
    s += v;
    if (t < s) return k;
  }
  return vahy[vahy.length - 1][0];
}

export function zamichej<T>(rr: Rng, x: readonly T[]): T[] {
  const a = [...x];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rr.dalsi() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function volba(moznosti: readonly string[], spravne: string): Odpoved {
  const i = moznosti.indexOf(spravne);
  if (i < 0) throw new Error(`volba: ${spravne} není mezi ${moznosti.join(', ')}`);
  return { typ: 'volba', moznosti: [...moznosti], spravne: i };
}

/** Správná možnost a tři různé chybné, zamíchané. */
export function ctyri(rr: Rng, spravne: string, spatne: string[]): Odpoved {
  const s = [...new Set(spatne)].filter((x) => x !== spravne);
  return volba(zamichej(rr, [spravne, ...zamichej(rr, s).slice(0, 3)]), spravne);
}

/** Délka s krokem 0,5: text pro zadání do knihovny („4,5“). */
export const pulky = (rr: Rng, od: number, doo: number) => rr.cislo(od * 2, doo * 2) / 2;
export const t = (x: number) => String(x).replace('.', ',');
export const cm = (x: number) => `${t(x).replace(',', '{,}')}\\ \\text{cm}`;

const TROJICE = ['ABC', 'ABC', 'KLM'];

/** Naměřená délka: zaokrouhlená na milimetry, uzná se odchylka 2 mm. */
export function odpMereni(x: number, jednotka: string, rady: [number, string][] = [], nasobek = 1): { o: Odpoved; tex: string } {
  const na = (y: number) => (nasobek === 1 ? r(Math.round(y * 10), 10) : r(Math.round(y * nasobek)));
  const h = na(x);
  const tol = 0.2 * nasobek;
  const rd: RadaOdpovedi[] = rady.filter(([y]) => Math.abs(y - x) * nasobek > tol * 1.6).map(([y, zprava]) => ({ hodnota: strR(na(y)), zprava }));
  const tex = `${texR(h)}\\ \\text{${jednotka}}`;
  return { o: { typ: 'velicina', hodnota: strR(h), jednotka, tex, tolerance: strR(nasobek === 1 ? r(2, 10) : r(Math.round(tol))), rady: rd.length ? rd : undefined }, tex };
}

export function odpU(s: number, rady: RadaUhlu[] = []): Odpoved {
  const ok = rady.filter((x) => x.s !== s && x.s > 0);
  const unik = ok.filter((x, i) => ok.findIndex((y) => y.s === x.s) === i);
  return { typ: 'uhel', s, tvar: 'stupne', tex: texU(s), rady: unik.length ? unik : undefined };
}

export const vlastni = (kroky: Krok[], zaverTex: string): ReseniZobrazeni => ({ kroky, zadaniTex: '', zaverTex });
/** Postup z knihovny s vlastním závěrem. */
const zKnihovny = (z: ZadaniKon, zaverTex: string, v = sestroj(z)): ReseniZobrazeni => naReseni(v, jeZakladni(z), zaverTex);

export function priklad(id: string, u: Uroven, res: ReseniZobrazeni, pokyn: string, odpoved: Odpoved, napoveda: string, dalsi: Partial<Priklad> = {}): Priklad {
  return { id, uroven: u, pokyn, zadaniTex: '', zobrazeniTex: '', odpoved, reseni: [{ reseni: res }], napoveda, ...dalsi };
}

export function slovniP(id: string, u: Uroven, text: string, res: ReseniZobrazeni, odpoved: Odpoved, napoveda: string, dalsi: Partial<Priklad> = {}): Priklad {
  return { id, uroven: u, slovni: text, zadaniTex: '', odpoved, reseni: [{ reseni: res }], napoveda, ...dalsi };
}

/** Zadání trojúhelníku ve větě: „$|AB| = 6\ cm$, $\alpha = 40°$“ */
const zadaniVeta = (v: VysledekK) => v.zadaniTex.split(',\\ ').map((x) => `$${x}$`).join(', ');

// ---------------------------------------------------------------------------
// Úroveň 1: základní konstrukce

const NAZVY_ZAKL = ['osa úsečky', 'osa úhlu', 'úhel 60°', 'kolmice z bodu k přímce', 'rovnoběžka v dané vzdálenosti'];

/** Hotová konstrukce bez popisků velikosti úhlu (ty by prozradily odpověď). */
function bezPopisku(o: ObrazekKon): ObrazekKon {
  return { popis: 'Hotová konstrukce se všemi pomocnými čarami.', kroky: o.kroky.map((k) => k.map((p) => (p.t === 'uhel' ? { ...p, popis: undefined } : p))) };
}

const poznej: Gen = (rr, id, u) => {
  const i = rr.cislo(0, 4);
  const z: ZadaniKon = [
    { typ: 'osaUsecky', delka: t(rr.cislo(5, 8)) },
    { typ: 'osaUhlu', uhel: String(rr.cislo(8, 24) * 5) },
    { typ: 'uhel', uhel: 60 },
    { typ: 'kolmice' },
    { typ: 'rovnobezka', vzdalenost: t(rr.cislo(3, 5)) },
  ][i] as ZadaniKon;
  const v = sestroj(z);
  const s = NAZVY_ZAKL[i];
  const PROC = [
    'Z obou krajních bodů $A$ a $B$ vedou oblouky se stejným poloměrem. Přímka jejich průsečíků je osa úsečky.',
    'Oblouk z vrcholu $V$ protne obě ramena v bodech $M$ a $N$. Z nich vedou dva oblouky se stejným poloměrem a jejich průsečík leží na ose úhlu.',
    'Oblouky z bodů $V$ a $X$ mají stejný poloměr, trojúhelník $VXY$ je proto rovnostranný. Jeho úhly měří $60^\\circ$.',
    'Oblouk z bodu $A$ protne přímku $p$ v bodech $X$ a $Y$. Přímka vedená z $A$ na druhou stranu je k $p$ kolmá.',
    'Na kolmici k přímce $p$ je nanesená vzdálenost $|MN|$ a bodem $N$ vede rovnoběžka.',
  ];
  return priklad(
    id,
    u,
    vlastni([{ popis: 'Najdi, odkud vedou oblouky a co vzniklo spojením průsečíků.' }, { popis: PROC[i] }], `\\text{${s}}`),
    'Co je na obrázku sestrojené?',
    ctyri(rr, s, NAZVY_ZAKL),
    'Podívej se, kde bylo zabodnuté kružítko: v krajních bodech úsečky, ve vrcholu úhlu, nebo v bodě mimo přímku?',
    { obrazekKonstrukce: bezPopisku(obrazekKonstrukce(v)) },
  );
};

interface Symbol {
  /** zápis v LaTeXu */
  z: string;
  /** význam a tři chybné výklady */
  v: string;
  x: string[];
  /** chybné zápisy (LaTeX) pro obrácenou otázku */
  o: string[];
}

function symboly(rr: Rng): Symbol[] {
  const [A, B, C] = rr.vyber(['ABC', 'KLM', 'EFG', 'PRS']).split('');
  const d = cm(pulky(rr, 2, 9));
  const dt = zapisText(d);
  const f = rr.cislo(4, 16) * 5;
  const strana = `${A}${B}`;
  return [
    { z: `k(${A};\\ ${d})`, v: `kružnice k se středem ${A} a poloměrem ${dt}`, x: [`kružnice k se středem ${A} a průměrem ${dt}`, `kružnice ${A} se středem k a poloměrem ${dt}`, `bod ${A} vzdálený ${dt} od přímky k`], o: [`${A}(k;\\ ${d})`, `|k${A}| = ${d}`, `k \\in ${A},\\ ${d}`] },
    { z: `{\\mapsto}${strana}`, v: `polopřímka s počátkem ${A} jdoucí bodem ${B}`, x: [`polopřímka s počátkem ${B} jdoucí bodem ${A}`, `úsečka s krajními body ${A} a ${B}`, `přímka určená body ${A} a ${B}`], o: [`{\\mapsto}${B}${A}`, `{\\leftrightarrow}${strana}`, `|${strana}|`] },
    { z: `{\\leftrightarrow}${strana}`, v: `přímka určená body ${A} a ${B}`, x: [`úsečka s krajními body ${A} a ${B}`, `polopřímka s počátkem ${A} jdoucí bodem ${B}`, `délka úsečky ${strana}`], o: [`{\\mapsto}${strana}`, `|${strana}|`, `\\triangle ${strana}`] },
    { z: `|\\sphericalangle ${B}${A}X| = ${f}^\\circ`, v: `úhel s vrcholem ${A} měří ${f}°`, x: [`úhel s vrcholem ${B} měří ${f}°`, `úhel s vrcholem X měří ${f}°`, `trojúhelník ${B}${A}X má součet úhlů ${f}°`], o: [`|\\sphericalangle ${A}${B}X| = ${f}^\\circ`, `|\\sphericalangle ${A}X${B}| = ${f}^\\circ`, `\\triangle ${B}${A}X = ${f}^\\circ`] },
    { z: `${C} \\in k \\cap l`, v: `bod ${C} leží na k i na l, je to jejich průsečík`, x: [`bod ${C} je střed kružnic k a l`, `bod ${C} leží na k, ale ne na l`, `kružnice k a l nemají společný bod ${C}`], o: [`${C} = k \\parallel l`, `${C} \\in k \\perp l`, `k \\in ${C} \\cap l`] },
    { z: `p \\parallel ${strana}`, v: `přímka p je rovnoběžná s přímkou ${strana}`, x: [`přímka p je kolmá k přímce ${strana}`, `přímka p protíná úsečku ${strana}`, `přímka p prochází body ${A} a ${B}`], o: [`p \\perp ${strana}`, `p \\cap ${strana}`, `p \\in ${strana}`] },
    { z: `p \\perp ${strana}`, v: `přímka p je kolmá k přímce ${strana}`, x: [`přímka p je rovnoběžná s přímkou ${strana}`, `přímka p prochází body ${A} a ${B}`, `přímka p je osa úsečky ${strana}`], o: [`p \\parallel ${strana}`, `p \\cap ${strana}`, `p \\in ${strana}`] },
    { z: `|${strana}| = ${d}`, v: `úsečka ${strana} je dlouhá ${dt}`, x: [`kružnice se středem ${A} má poloměr ${dt}`, `úhel ${strana} měří ${dt}`, `bod ${A} leží ${dt} od přímky ${B}`], o: [`${strana}(${d})`, `{\\mapsto}${strana} = ${d}`, `${A}(${B};\\ ${d})`] },
    { z: `|p,\\ ${strana}| = ${d}`, v: `přímka p má od přímky ${strana} vzdálenost ${dt}`, x: [`přímka p je dlouhá ${dt}`, `úsečka ${strana} je dlouhá ${dt}`, `přímka p protíná ${strana} ve vzdálenosti ${dt}`], o: [`p(${strana};\\ ${d})`, `|p${strana}| \\in ${d}`, `p \\cap ${strana} = ${d}`] },
  ];
}

const symbol: Gen = (rr, id, u) => {
  const s = rr.vyber(symboly(rr));
  const zpet = rr.dalsi() < 0.45;
  const nap = 'Vzpomeň si na značky: k(S; r) je kružnice, ↦ polopřímka, ↔ přímka, ∢ úhel (vrchol je prostřední písmeno), ∈ „leží na“, ∩ průnik (společné body), ∥ rovnoběžná, ⊥ kolmá, svislé čáry | | jsou velikost.';
  const kroky: Krok[] = [{ popis: `Zápis $${s.z}$ čti: ${s.v}.` }];
  if (zpet) return priklad(id, u, vlastni(kroky, `\\text{${zapisText(s.z)}}`), `Kterým zápisem vyjádříš větu „${s.v}“?`, ctyri(rr, zapisText(s.z), s.o.map(zapisText)), nap);
  return priklad(id, u, vlastni(kroky, `\\text{${s.v}}`), `Co znamená zápis $${s.z}$?`, ctyri(rr, s.v, s.x), nap);
};

const polomer: Gen = (rr, id, u) => {
  const d = pulky(rr, 5, 12);
  const pul = d / 2;
  const hodi = rr.dalsi() < 0.5;
  const nad = [0.5, 1, 1.5, 2].map((k) => Math.floor(pul * 2) / 2 + k);
  const pod = [0, 0.5, 1, 1.5].map((k) => Math.ceil(pul * 2) / 2 - k - (Number.isInteger(pul * 2) ? 0 : 0.5)).filter((x) => x > 0 && x <= pul);
  const s = rr.vyber(hodi ? nad.slice(0, 3) : pod.slice(0, 2));
  const w = zamichej(rr, hodi ? pod : nad).slice(0, 3);
  const text = (x: number) => `${t(x)} cm`;
  const kroky: Krok[] = [
    { popis: 'Aby se oblouky z bodů $A$ a $B$ protnuly ve dvou bodech, musí být poloměr větší než polovina úsečky.' },
    { popis: 'Vypočítej polovinu úsečky.', latex: `${t(d).replace(',', '{,}')} : 2 = ${t(pul).replace(',', '{,}')}` },
    { popis: hodi ? `Větší než ${text(pul)} je z nabídky jen ${text(s)}.` : `Všechny ostatní poloměry jsou větší než ${text(pul)}. ${s === pul ? `Při poloměru ${text(s)} se kružnice jen dotknou v jednom bodě.` : `Při poloměru ${text(s)} se kružnice neprotnou.`}` },
  ];
  return priklad(
    id,
    u,
    vlastni(kroky, `\\text{${text(s)}}`),
    `Sestrojuješ osu úsečky $AB$ dlouhé $${cm(d)}$. ${hodi ? 'Který poloměr si můžeš nastavit na kružítku?' : 'Který poloměr na kružítku nastavit nesmíš?'}`,
    volba(zamichej(rr, [s, ...w]).map(text), text(s)),
    'Kružnice z bodů A a B mají stejný poloměr. Kdy na sebe dosáhnou?',
  );
};

const puleni: Gen = (rr, id, u) => {
  const druh = vyberTyp(rr, [['osa', 0.35], ['zpet', 0.2], ['kruzitko', 0.45]]);
  if (druh === 'osa') {
    const a = rr.cislo(15, 85) * 2 + (rr.dalsi() < 0.35 ? 1 : 0);
    const s = (a * STUPEN) / 2;
    const kroky: Krok[] = [{ popis: 'Osa úhlu dělí úhel na dva shodné úhly. Velikost tedy vyděl dvěma.', latex: `${a}^\\circ : 2 = ${texU(s)}` }];
    if (a % 2) kroky.push({ popis: `Z lichého počtu stupňů zbude $1^\\circ$, to je $60'$. Polovina je $30'$.` });
    return priklad(id, u, vlastni(kroky, `|\\sphericalangle AVO| = ${texU(s)}`), `Polopřímka $VO$ je osa úhlu $AVB$ a $|\\sphericalangle AVB| = ${a}^\\circ$. Jak velký je úhel $AVO$?`, odpU(s, [{ s: a * STUPEN * 2, zprava: 'Osa úhel půlí, ne zdvojnásobuje. Vyděl velikost dvěma.' }, { s: a * STUPEN, zprava: 'To je celý úhel AVB. Osa ho rozdělí na dvě shodné části.' }]), 'Co udělá osa s úhlem?');
  }
  if (druh === 'zpet') {
    const a = rr.cislo(12, 84);
    return priklad(id, u, vlastni([{ popis: 'Osa rozdělí úhel na dva shodné úhly. Celý úhel je dvakrát větší.', latex: `2 \\cdot ${a}^\\circ = ${2 * a}^\\circ` }], `|\\sphericalangle AVB| = ${texU(2 * a * STUPEN)}`), `Polopřímka $VO$ je osa úhlu $AVB$ a $|\\sphericalangle AVO| = ${a}^\\circ$. Jak velký je úhel $AVB$?`, odpU(2 * a * STUPEN, [{ s: (a * STUPEN) / 2, zprava: 'Úhel AVO už je polovina. Celý úhel AVB je dvakrát větší.' }]), 'Úhel AVO je jen polovina úhlu AVB.');
  }
  const U: [string, number, string, string][] = [
    ['Kružítkem sestrojíš úhel $60^\\circ$ a pak jeho osu. Jak velké úhly vzniknou?', 30, 'Osa úhel půlí.', '60^\\circ : 2'],
    ['Kružítkem sestrojíš pravý úhel a pak jeho osu. Jak velké úhly vzniknou?', 45, 'Pravý úhel má $90^\\circ$ a osa ho půlí.', '90^\\circ : 2'],
    ['Sestrojíš úhel $60^\\circ$, rozpůlíš ho a jednu z polovin ještě jednou rozpůlíš. Jak velký je nejmenší úhel?', 15, 'Půlíš dvakrát, tedy dělíš čtyřmi.', '60^\\circ : 4'],
    ['K úhlu $60^\\circ$ přidáš těsně vedle další úhel $60^\\circ$ se stejným vrcholem. Jak velký úhel dohromady vznikne?', 120, 'Úhly vedle sebe se sčítají.', '60^\\circ + 60^\\circ'],
    ['K úhlu $90^\\circ$ přidáš těsně vedle úhel $60^\\circ$ se stejným vrcholem. Jak velký úhel dohromady vznikne?', 150, 'Úhly vedle sebe se sčítají.', '90^\\circ + 60^\\circ'],
    ['K úhlu $60^\\circ$ přidáš těsně vedle úhel $45^\\circ$ se stejným vrcholem. Jak velký úhel dohromady vznikne?', 105, 'Úhly vedle sebe se sčítají.', '60^\\circ + 45^\\circ'],
    ['K úhlu $30^\\circ$ přidáš těsně vedle úhel $45^\\circ$ se stejným vrcholem. Jak velký úhel dohromady vznikne?', 75, 'Úhly vedle sebe se sčítají.', '30^\\circ + 45^\\circ'],
    ['Na přímce sestrojíš úhel $45^\\circ$. Jak velký je úhel, který k němu zbývá do přímého úhlu?', 135, 'Přímý úhel má $180^\\circ$, vedlejší úhel je zbytek.', '180^\\circ - 45^\\circ'],
    ['Na přímce sestrojíš úhel $30^\\circ$. Jak velký je úhel, který k němu zbývá do přímého úhlu?', 150, 'Přímý úhel má $180^\\circ$, vedlejší úhel je zbytek.', '180^\\circ - 30^\\circ'],
  ];
  const [text, a, proc, v] = rr.vyber(U);
  return priklad(id, u, vlastni([{ popis: proc, latex: `${v} = ${a}^\\circ` }], `\\text{velikost úhlu} = ${texU(a * STUPEN)}`), text, odpU(a * STUPEN), 'Osa úhel půlí, úhly vedle sebe se sčítají, přímý úhel má 180°.');
};

// ---------------------------------------------------------------------------
// Náhodná zadání trojúhelníků

type DruhT = 'sss' | 'sus' | 'usu' | 'usu3' | 'Ssu' | 'ssu';
interface ZT {
  z: ZadaniKon & { typ: 'trojuhelnik' };
  v: VysledekK;
}

const ruzna = (x: number[], o = 1) => x.every((a, i) => x.every((b, j) => i === j || Math.abs(a - b) >= o));

/** Zadání se zvoleným určením; strany se liší aspoň o 1 cm, úhly aspoň o 10° a nejsou pravé. */
function nahodnyT(rr: Rng, druh: DruhT, celkem = 300, V = rr.vyber(TROJICE)): ZT {
  for (let k = 0; k < celkem; k++) {
    const [A, B, C] = V;
    const [a, b, c] = [pulky(rr, 3, 8), pulky(rr, 3, 8), pulky(rr, 4, 9)];
    const [al, be, ga] = [rr.cislo(6, 22) * 5, rr.cislo(6, 22) * 5, rr.cislo(6, 22) * 5];
    if (!ruzna([a, b, c]) || !ruzna([al, be, 90], 10) || ga === 90 || !ruzna([al, 180 - al], 10) || !ruzna([be, 180 - be], 10)) continue;
    const s: Record<string, string> = { [A + B]: t(c) };
    const uh: Record<string, string> = {};
    if (druh === 'sss') Object.assign(s, { [B + C]: t(a), [A + C]: t(b) });
    else if (druh === 'sus') {
      s[A + C] = t(b);
      uh[A] = String(al);
    } else if (druh === 'usu') {
      if (al + be > 140) continue;
      Object.assign(uh, { [A]: String(al), [B]: String(be) });
    } else if (druh === 'usu3') {
      if (al + ga > 150 || Math.abs(180 - al - ga - al) < 10 || 180 - al - ga === ga) continue;
      Object.assign(uh, { [A]: String(al), [C]: String(ga) });
    } else {
      if (druh === 'Ssu' ? a < c + 1 : a > c - 1 || al > 60) continue;
      s[B + C] = t(a);
      uh[A] = String(al);
    }
    const z = { typ: 'trojuhelnik', v: V, s, u: uh } as ZT['z'];
    const v = sestroj(z);
    if (druh === 'ssu') return { z, v };
    // rozumně velký a ne moc plochý trojúhelník
    if (v.pocet !== 1) continue;
    const [P, Q, R] = v.utvary[0];
    const str = [vzdal(P, Q), vzdal(Q, R), vzdal(P, R)];
    if (Math.max(...str) > 11 || Math.min(...str) < 2 || Math.min(uhelStupne(Q, P, R), uhelStupne(P, Q, R), uhelStupne(P, R, Q)) < 22) continue;
    return { z, v };
  }
  throw new Error(`nahodnyT: ${druh}`);
}

// ---------------------------------------------------------------------------
// Chybné varianty kroku

const RE_KRUZ = /^(\w);\\ (\w)\((\w);\\ (.+)\)$/;
const RE_UHEL = /^\\sphericalangle (\w)(\w)(\w);\\ \|\\sphericalangle \w{3}\| = (\d+)\^\\circ$/;
const RE_BOD = /^(\w);\\ \w \\in (.+) \\cap (.+)$/;
const RE_ROVN = /^(\w);\\ \w \\parallel (\w\w),\\ (\w) \\in \w$/;

interface Zmeny {
  /** možné středy (vrcholy) a délky ze zadání v LaTeXu */
  stredy: string[];
  delky: string[];
  uhly: number[];
}

/** Zápisy (LaTeX), které vypadají podobně, ale vedou k něčemu jinému. */
function chybne(k: KrokK, m: Zmeny): string[] {
  let x = RE_KRUZ.exec(k.zapis);
  if (x) {
    const [, j, , s, d] = x;
    const out: string[] = [];
    for (const s2 of m.stredy) for (const d2 of m.delky) if (s2 !== s || d2 !== d) out.push(`${j};\\ ${j}(${s2};\\ ${d2})`);
    return out;
  }
  x = RE_UHEL.exec(k.zapis);
  if (x) {
    const [, P, V, X, f] = x;
    const mk = (p: string, v: string, u: number) => `\\sphericalangle ${p}${v}${X};\\ |\\sphericalangle ${p}${v}${X}| = ${u}^\\circ`;
    const out: string[] = [];
    for (const u of new Set([Number(f), ...m.uhly, 180 - Number(f)])) {
      if (u !== Number(f)) out.push(mk(P, V, u));
      out.push(mk(V, P, u));
    }
    return out;
  }
  x = RE_ROVN.exec(k.zapis);
  if (x) {
    const [, p, s, b] = x;
    const mk = (zn: string, u: string, c: string) => `${p};\\ ${p} \\${zn} ${u},\\ ${c} \\in ${p}`;
    const jina = s === 'AB' ? (b === 'C' ? 'BC' : 'AD') : 'AB';
    return [mk('perp', s, b), mk('parallel', jina, b), mk('parallel', s, s[0]), mk('perp', jina, b)];
  }
  x = RE_BOD.exec(k.zapis);
  if (x) {
    const [, b, p, q] = x;
    const mk = (a: string, c: string) => `${b};\\ ${b} \\in ${a} \\cap ${c}`;
    return [mk(p, 'AB'), mk('AB', q), `${b};\\ ${b} \\in AB`, `A;\\ A \\in ${p} \\cap ${q}`];
  }
  return [];
}

/** Základna AB v chybných zápisech bodu přejmenovaná podle trojúhelníku. */
const prejmenuj = (x: string, V: string) => (V === 'ABC' ? x : x.replace(/^A;\\ A /, `${V[0]};\\ ${V[0]} `).replace(/(?<=\\cap |\\in )AB(?!\w)/g, V.slice(0, 2)));

function zmenyT({ z, v }: ZT): Zmeny {
  const s = Object.values(z.s ?? {}).map((x) => `${x!.replace(',', '{,}')}\\ \\text{cm}`);
  return { stredy: v.vrcholy.slice(0, 2), delky: s, uhly: Object.values(z.u ?? {}).map(Number) };
}

// ---------------------------------------------------------------------------
// Úroveň 2

const DRUHY_ZAPISU: [DruhT, number][] = [['sss', 0.3], ['sus', 0.3], ['usu', 0.25], ['Ssu', 0.15]];

const chybiKrok: Gen = (rr, id, u) => {
  const x = nahodnyT(rr, vyberTyp(rr, DRUHY_ZAPISU));
  const { v, z } = x;
  const i = rr.cislo(1, v.kroky.length - 2);
  const s = zapisText(v.kroky[i].zapis);
  const spatne = chybne(v.kroky[i], zmenyT(x)).map((k) => zapisText(prejmenuj(k, z.v)));
  return priklad(
    id,
    u,
    zKnihovny(z, `\\text{${s}}`, v),
    `Sestroj trojúhelník $${z.v}$: ${zadaniVeta(v)}. Který krok v zápisu chybí?`,
    ctyri(rr, s, spatne),
    'Udělej si náčrtek a vyznač v něm zadané údaje. U každé kružnice zkontroluj, od kterého bodu tu vzdálenost znáš.',
    { zapisKonstrukce: v.kroky.map((k, n) => (n === i ? null : k.zapis)) },
  );
};

const veta: Gen = (rr, id, u) => {
  const x = nahodnyT(rr, vyberTyp<DruhT>(rr, [['sss', 0.2], ['sus', 0.25], ['usu', 0.15], ['usu3', 0.15], ['Ssu', 0.25]]));
  const s = x.v.veta!;
  return priklad(id, u, vlastni([{ popis: `${x.v.rozbor[0]}${s === 'Ssu' ? ' Úhel leží proti větší z obou stran, je to věta Ssu.' : ''}` }], `\\text{${s}}`), `V trojúhelníku $${x.z.v}$ je ${zadaniVeta(x.v)}. Podle které věty ho sestrojíš?`, volba(['sss', 'sus', 'usu', 'Ssu'], s), 'Spočítej zadané strany a úhly. U dvou stran a úhlu si v náčrtku ověř, jestli úhel leží mezi nimi, nebo proti jedné z nich.');
};

const lze: Gen = (rr, id, u) => {
  const ano = rr.dalsi() < 0.5;
  const V = rr.vyber(TROJICE);
  const [A, B, C] = V;
  for (;;) {
    let z: ZadaniKon;
    if (rr.dalsi() < 0.65) {
      const [a, b] = [pulky(rr, 2, 7), pulky(rr, 2, 7)];
      const c = a + b + rr.vyber(ano ? [-1, -1.5, -2, -0.5] : [0, 0.5, 1, 1.5]);
      if (c <= Math.max(a, b) || c > 12 || a === b) continue;
      const s = zamichej(rr, [a, b, c]).map(t);
      z = { typ: 'trojuhelnik', v: V, s: { [A + B]: s[0], [B + C]: s[1], [A + C]: s[2] } };
    } else {
      const [al, be] = [rr.cislo(7, 26) * 5, rr.cislo(7, 26) * 5];
      const so = al + be;
      if (ano ? so < 130 || so > 170 : so < 180 || so > 210) continue;
      z = { typ: 'trojuhelnik', v: V, s: { [A + B]: t(pulky(rr, 4, 8)) }, u: { [A]: String(al), [B]: String(be) } };
    }
    const v = sestroj(z);
    const jde = v.pocet > 0;
    if (jde !== ano) continue;
    return priklad(
      id,
      u,
      { ...vlastni([{ popis: v.rozbor[0] }, { popis: v.diskuse.replace(/ Úloha .*/, '') }], jde ? '\\text{Ano}' : '\\text{Ne}'), konstrukce: obrazekKonstrukce(v) },
      `Jde sestrojit trojúhelník $${V}$, ve kterém je ${zadaniVeta(v)}?`,
      { typ: 'anoNe', ano: jde },
      'U tří stran ověř trojúhelníkovou nerovnost (dvě kratší dohromady musí být delší než třetí). U dvou úhlů ověř, že mají dohromady méně než 180°.',
    );
  }
};

const kdeLezi: Gen = (rr, id, u) => {
  const d = pulky(rr, 2.5, 7);
  const dt = `${t(d)} cm`;
  const f = rr.cislo(5, 16) * 5;
  const M: [string, string, string][] = [
    [`Bod $C$ má od bodu $A$ vzdálenost $${cm(d)}$.`, `na kružnici k(A; ${dt})`, 'Všechny body se stejnou vzdáleností od daného bodu tvoří kružnici.'],
    [`Výška z vrcholu $C$ na stranu $AB$ měří $${cm(d)}$.`, `na rovnoběžce s AB ve vzdálenosti ${dt}`, 'Výška je vzdálenost bodu $C$ od přímky $AB$. Body se stejnou vzdáleností od přímky leží na rovnoběžce.'],
    [`Těžnice z vrcholu $C$ na stranu $AB$ měří $${cm(d)}$.`, `na kružnici k(S; ${dt}), S je střed AB`, 'Těžnice spojuje vrchol se středem $S$ protější strany. Bod $C$ má od $S$ stálou vzdálenost, leží na kružnici se středem $S$.'],
    ['Bod $C$ je od bodů $A$ a $B$ stejně daleko.', 'na ose úsečky AB', 'Body stejně vzdálené od dvou bodů leží na ose úsečky, která je spojuje.'],
    [`Úhel $BAC$ měří $${f}^\\circ$.`, `na polopřímce AX, kde |∢BAX| = ${f}°`, 'Bod $C$ leží na druhém rameni úhlu s vrcholem $A$.'],
    ['Bod $C$ leží uvnitř úhlu $BAD$ a má od obou jeho ramen stejnou vzdálenost.', 'na ose úhlu BAD', 'Body úhlu, které jsou stejně daleko od obou ramen, leží na ose úhlu.'],
  ];
  const i = rr.cislo(0, M.length - 1);
  const [text, s, proc] = M[i];
  return priklad(id, u, vlastni([{ popis: proc }], `\\text{${s}}`), `${text} Kde všude může bod $C$ ležet? (Stačí jedna polorovina.)`, ctyri(rr, s, M.map((m) => m[1])), 'Představ si několik bodů, které podmínku splňují. Jaký útvar dohromady vytvoří?');
};

const tretiUhel: Gen = (rr, id, u) => {
  const { v, z } = nahodnyT(rr, 'usu3');
  const [A, B, C] = z.v;
  const [al, ga] = [Number(z.u![A]), Number(z.u![C])];
  const be = 180 - al - ga;
  return priklad(
    id,
    u,
    vlastni(
      [
        { popis: `Strana $${A}${B}$ má u sebe úhly u vrcholů $${A}$ a $${B}$. Úhel u $${C}$ leží proti ní, přímo ho použít nejde.` },
        { popis: 'Součet vnitřních úhlů trojúhelníku je $180^\\circ$.', latex: `180^\\circ - ${al}^\\circ - ${ga}^\\circ = ${be}^\\circ` },
        { popis: `Teď znáš stranu a oba přilehlé úhly a trojúhelník sestrojíš podle věty usu.` },
      ],
      `|\\sphericalangle ${A}${B}${C}| = ${texU(be * STUPEN)}`,
    ),
    `Máš sestrojit trojúhelník $${z.v}$: ${zadaniVeta(v)}. Začneš stranou $${A}${B}$. Jak velký úhel narýsuješ u vrcholu $${B}$?`,
    odpU(be * STUPEN, [
      { s: ga * STUPEN, zprava: `To je úhel u vrcholu ${C}. Ten leží proti straně ${A}${B}, ne u vrcholu ${B}.` },
      { s: (al + ga) * STUPEN, zprava: 'To je součet zadaných úhlů. Odečti ho ještě od 180°.' },
    ]),
    'Kolik stupňů mají dohromady vnitřní úhly trojúhelníku?',
  );
};

export const POZN_MERENI = 'Výsledek zapiš na jedno desetinné místo, odchylka do 2 mm nevadí.';

const zmerT: Gen = (rr, id, u) => {
  const { v, z } = nahodnyT(rr, vyberTyp<DruhT>(rr, [['sus', 0.5], ['usu', 0.3], ['Ssu', 0.2]]));
  const [A, B, C] = z.v;
  const st = [B + C, A + C].filter((x) => !z.s![x]);
  const jm = rr.vyber(st);
  const T = v.utvary[0];
  const P = (x: string) => T[z.v.indexOf(x)];
  const { o, tex } = odpMereni(vzdal(P(jm[0]), P(jm[1])), 'cm');
  return priklad(id, u, zKnihovny(z, `|${jm}| \\doteq ${tex}`, v), `Narýsuj trojúhelník $${z.v}$: ${zadaniVeta(v)}. Změř stranu $${jm}$ v centimetrech. ${POZN_MERENI}`, o, 'Začni náčrtkem. Rýsuj ostrou tužkou a pomocné čáry tence, pak změř stranu od středu bodu ke středu bodu.');
};

// ---------------------------------------------------------------------------
// Úroveň 3

const MOZNOSTI_POCET = ['žádné řešení', '1 řešení', '2 řešení'];

const pocet: Gen = (rr, id, u) => {
  const chci = rr.cislo(0, 2);
  for (;;) {
    const druh = rr.vyber(['ssu', 'ssu', 'vt', 'vs', 'rov']);
    const c = pulky(rr, 4, 8);
    let z: ZadaniKon;
    if (druh === 'ssu') z = { typ: 'trojuhelnik', v: 'ABC', s: { AB: t(c), BC: t(pulky(rr, 2, 8)) }, u: { A: String(rr.cislo(6, 14) * 5) } };
    else if (druh === 'vt') z = { typ: 'trojuhelnik', v: 'ABC', s: { AB: t(c) }, vyska: { C: t(pulky(rr, 2, 6)) }, teznice: { C: t(pulky(rr, 2, 6)) } };
    else if (druh === 'vs') z = { typ: 'trojuhelnik', v: 'ABC', s: { AB: t(c), AC: t(pulky(rr, 3, 7)) }, vyska: { C: t(pulky(rr, 2, 6)) } };
    else z = { typ: 'ctyruhelnik', druh: 'rovnobeznik', a: t(c), b: t(pulky(rr, 3, 7)), v: t(pulky(rr, 2, 6)) };
    const v = sestroj(z);
    if (v.pocet !== chci) continue;
    if (druh === 'ssu') {
      // hraniční případ (skoro dotyk) by se rýsováním nerozhodl
      const zt = z as ZT['z'];
      const h = Number(zt.s!.AB!.replace(',', '.')) * Math.sin((Number(zt.u!.A) * Math.PI) / 180);
      const a = Number(zt.s!.BC!.replace(',', '.'));
      if (Math.abs(a - h) < 0.3 || a === c || Number(zt.u!.A) === 90) continue;
    }
    if (v.utvary.some((T) => Math.max(...T.flatMap((p) => p.map(Math.abs))) > 14)) continue;
    const s = MOZNOSTI_POCET[chci];
    return priklad(id, u, zKnihovny(z, `\\text{${s}}`, v), `Kolik řešení má v jedné polorovině určené přímkou $AB$ konstrukce: ${v.nazev.replace(/ (ABCD?)$/, ' $$$1$$')}, ${zadaniVeta(v)}?${druh === 'vt' ? ' ($v_c$ je výška a $t_c$ těžnice z vrcholu $C$.)' : druh === 'vs' ? ' ($v_c$ je výška z vrcholu $C$.)' : druh === 'rov' ? ' ($v$ je výška ke straně $AB$, $a = |AB|$, $b = |BC|$.)' : ''}`, volba(MOZNOSTI_POCET, s), 'Narýsuj stranu AB a obě čáry, na kterých hledaný bod leží. Kolikrát se protnou?');
  }
};

const najdiChybu: Gen = (rr, id, u) => {
  for (;;) {
    const x = nahodnyT(rr, vyberTyp(rr, DRUHY_ZAPISU));
    const { v, z } = x;
    const i = rr.cislo(1, v.kroky.length - 2);
    if (RE_BOD.test(v.kroky[i].zapis) && rr.dalsi() < 0.6) continue;
    const m = zmenyT(x);
    // zaměnit jen jednu věc: střed, poloměr, vrchol úhlu nebo velikost
    const jedna = chybne(v.kroky[i], m).map((k) => prejmenuj(k, z.v)).filter((k) => rozdilu(k, v.kroky[i].zapis) === 1);
    if (!jedna.length) continue;
    const spatny = rr.vyber(jedna);
    const zapis = v.kroky.map((k, n) => (n === i ? spatny : k.zapis));
    const moznosti = v.kroky.slice(1, -1).map((_k, n) => `krok ${n + 2}`);
    const s = `krok ${i + 1}`;
    const res = zKnihovny(z, `\\text{${s}}`, v);
    res.uvod = [{ nadpis: 'Chyba', text: `Krok ${i + 1} neodpovídá zadání. Místo $${spatny}$ má být $${v.kroky[i].zapis}$. ${v.kroky[i].popis} Celý správný postup:` }];
    return priklad(id, u, res, `Trojúhelník $${z.v}$ má mít ${zadaniVeta(v)}. V jednom kroku zápisu je chyba. Ve kterém?`, volba(moznosti, s), 'Porovnej každý krok se zadáním: sedí střed a poloměr kružnice? Je úhel u správného vrcholu (prostřední písmeno) a má správnou velikost?', { zapisKonstrukce: zapis });
  }
};

/** Kolik údajů se v zápisu kroku liší (střed, poloměr, rameno, velikost). */
function rozdilu(a: string, b: string): number {
  const cast = (x: string): string[] => {
    const k = RE_KRUZ.exec(x);
    if (k) return [k[3], k[4]];
    const h = RE_UHEL.exec(x);
    if (h) return [h[2], h[4]];
    const p = RE_BOD.exec(x);
    return p ? [p[2], p[3]] : [];
  };
  const [p, q] = [cast(a), cast(b)];
  return p.length !== q.length ? 9 : p.filter((x, i) => x !== q[i]).length;
}

type ZC = ZadaniKon & { typ: 'ctyruhelnik' };

/** Náhodný čtyřúhelník s jedním řešením; všechny zadané délky se liší aspoň o 1 cm. */
function nahodnyC(rr: Rng): { z: ZC; v: VysledekK } {
  for (;;) {
    const [a, b, c, e] = [pulky(rr, 5, 8), pulky(rr, 3, 6), pulky(rr, 2, 5), pulky(rr, 4, 9)];
    const f = rr.cislo(10, 24) * 5;
    if (!ruzna([a, b, c, e]) || f === 90) continue;
    const z = rr.vyber<ZC>([
      { typ: 'ctyruhelnik', druh: 'rovnobeznik', a: t(a), b: t(b), beta: String(f) },
      { typ: 'ctyruhelnik', druh: 'rovnobeznik', a: t(a), b: t(b), e: t(e) },
      { typ: 'ctyruhelnik', druh: 'rovnobeznik', a: t(a), b: t(b), f: t(e) },
      { typ: 'ctyruhelnik', druh: 'lichobeznik', a: t(a), b: t(b), c: t(c), beta: String(Math.min(f, 80)) },
      { typ: 'ctyruhelnik', druh: 'lichobeznik', a: t(a), b: t(b), c: t(c), e: t(e) },
      { typ: 'ctyruhelnik', druh: 'lichobeznik', a: t(a), c: t(c), d: t(b), f: t(e) },
    ]);
    const v = ctyruhelnik(z);
    if (v.pocet !== 1) continue;
    const T = v.utvary[0];
    if (T.some((_p, i) => uhelStupne(T[(i + 3) % 4], T[i], T[(i + 1) % 4]) < 35)) continue;
    if (vzdal(T[0], T[2]) > 12 || vzdal(T[1], T[3]) > 12) continue;
    return { z, v };
  }
}

const zadaniC = (z: ZC, v: VysledekK) => `${v.nazev.replace(' ABCD', ' $ABCD$')}${z.druh === 'lichobeznik' ? ' ($AB \\parallel CD$)' : ''}: ${zadaniVeta(v)}`;
const NAP_C = 'Začni náčrtkem. Nejdřív sestroj trojúhelník ze tří vrcholů, čtvrtý vrchol najdeš pomocí rovnoběžnosti stran.';

const zapisC: Gen = (rr, id, u) => {
  for (;;) {
    const { z, v } = nahodnyC(rr);
    const i = rr.cislo(2, v.kroky.length - 2);
    const s = zapisText(v.kroky[i].zapis);
    const delky = [z.a, z.b, z.c, z.d, z.e, z.f].filter(Boolean).map((x) => `${x!.replace(',', '{,}')}\\ \\text{cm}`);
    const spatne = [...new Set(chybne(v.kroky[i], { stredy: ['A', 'B'], delky, uhly: [] }).map(zapisText))].filter((x) => x !== s);
    if (spatne.length < 3) continue;
    // značení stran v zadání: a = |AB|, b = |BC|, c = |CD|, d = |DA|
    return priklad(id, u, zKnihovny(z, `\\text{${s}}`, v), `Sestroj ${zadaniC(z, v)}. (Značení: $a = |AB|$, $b = |BC|$, $c = |CD|$, $d = |DA|$.) Který krok v zápisu chybí?`, ctyri(rr, s, spatne), NAP_C, { zapisKonstrukce: v.kroky.map((k, n) => (n === i ? null : k.zapis)) });
  }
};

const zmerC: Gen = (rr, id, u) => {
  if (rr.dalsi() < 0.35) {
    // trojúhelník se stranou a těžnicí nebo s výškou a úhlem
    for (;;) {
      const [c, b, x] = [pulky(rr, 5, 8), pulky(rr, 4, 7), pulky(rr, 3, 6)];
      const z: ZadaniKon = rr.dalsi() < 0.5 ? { typ: 'trojuhelnik', v: 'ABC', s: { AB: t(c), AC: t(b) }, teznice: { C: t(x) } } : { typ: 'trojuhelnik', v: 'ABC', s: { AB: t(c) }, u: { A: String(rr.cislo(8, 15) * 5) }, vyska: { C: t(x) } };
      const v = sestroj(z);
      if (v.pocet !== 1) continue;
      const [A, B, C] = v.utvary[0];
      const a = vzdal(B, C);
      if (a < 3 || a > 10 || Math.min(uhelStupne(B, A, C), uhelStupne(A, B, C), uhelStupne(A, C, B)) < 25) continue;
      const { o, tex } = odpMereni(a, 'cm');
      return priklad(id, u, zKnihovny(z, `|BC| \\doteq ${tex}`, v), `Narýsuj trojúhelník $ABC$: ${zadaniVeta(v)}${z.teznice ? ' ($t_c$ je těžnice z vrcholu $C$)' : ' ($v_c$ je výška z vrcholu $C$)'}. Změř stranu $BC$ v centimetrech. ${POZN_MERENI}`, o, z.teznice ? 'Těžnice vede z vrcholu C do středu strany AB. Najdi nejdřív střed S.' : 'Výška je vzdálenost bodu C od přímky AB. Bod C leží na rovnoběžce s AB.');
    }
  }
  const { z, v } = nahodnyC(rr);
  const T = v.utvary[0];
  const kand: [string, Bod, Bod][] = [];
  if (!z.e) kand.push(['AC', T[0], T[2]]);
  if (!z.f) kand.push(['BD', T[1], T[3]]);
  if (z.druh === 'lichobeznik') kand.push(z.b ? ['AD', T[0], T[3]] : ['BC', T[1], T[2]]);
  const [jm, P, Q] = rr.vyber(kand);
  const { o, tex } = odpMereni(vzdal(P, Q), 'cm', jm === 'AC' ? [[vzdal(T[1], T[3]), 'To je délka úhlopříčky BD. Ptáme se na úhlopříčku AC.']] : jm === 'BD' ? [[vzdal(T[0], T[2]), 'To je délka úhlopříčky AC. Ptáme se na úhlopříčku BD.']] : []);
  return priklad(id, u, zKnihovny(z, `|${jm}| \\doteq ${tex}`, v), `Narýsuj ${zadaniC(z, v)}. (Značení: $a = |AB|$, $b = |BC|$, $c = |CD|$, $d = |DA|$.) Změř ${jm === 'AC' || jm === 'BD' ? 'úhlopříčku' : 'stranu'} $${jm}$ v centimetrech. ${POZN_MERENI}`, o, NAP_C);
};

/** [tvrzení, platí, zdůvodnění] */
export const TVRZENI: [string, boolean, string][] = [
  ['Každý bod osy úsečky $AB$ je stejně daleko od bodu $A$ jako od bodu $B$.', true, 'To je základní vlastnost osy úsečky. Proto se na ní protnou kružnice se stejným poloměrem.'],
  ['Osa úsečky je k úsečce kolmá a prochází jejím středem.', true, 'Kolmost i průchod středem platí zároveň, obojí je v definici osy úsečky.'],
  ['Osu úsečky dlouhé 8 cm sestrojíš i s kružítkem nastaveným na 4 cm.', false, 'Polovina úsečky jsou právě 4 cm. Kružnice se jen dotknou v jednom bodě a jedním bodem přímka určená není. Poloměr musí být větší než 4 cm.'],
  ['Úhel 60° jde sestrojit bez úhloměru.', true, 'Sestrojíš rovnostranný trojúhelník, všechny jeho úhly měří 60°.'],
  ['Úhel 45° sestrojíš tak, že rozpůlíš úhel 60°.', false, 'Polovina ze 60° je 30°. Úhel 45° je polovina pravého úhlu.'],
  ['Každý bod osy úhlu je stejně daleko od obou ramen úhlu.', true, 'Díky tomu má třeba kružnice vepsaná trojúhelníku střed v průsečíku os úhlů.'],
  ['Trojúhelník se stranami 4 cm, 5 cm a 9 cm jde sestrojit.', false, 'Platí 4 + 5 = 9, součet dvou kratších stran není větší než třetí strana. Kružnice se jen dotknou na úsečce.'],
  ['Když znáš dvě strany a úhel, který svírají, má konstrukce v polorovině vždy jedno řešení.', true, 'Je to věta sus. Kružnice protne rameno úhlu právě jednou.'],
  ['Když znáš dvě strany a úhel proti jedné z nich, má konstrukce v polorovině vždy jedno řešení.', false, 'Jedno řešení je jisté, jen když úhel leží proti větší straně (Ssu). Proti menší straně může být řešení žádné, jedno nebo dvě.'],
  ['Tři úhly určí trojúhelník jednoznačně.', false, 'Se stejnými úhly existuje nekonečně mnoho různě velkých trojúhelníků. Potřebuješ aspoň jednu stranu.'],
  ['K sestrojení rovnoběžníku stačí znát délky dvou sousedních stran.', false, 'Rovnoběžník se stejnými stranami se může různě naklánět. Potřebuješ ještě třeba úhel, úhlopříčku nebo výšku.'],
  ['K sestrojení čtverce stačí znát délku jeho úhlopříčky.', true, 'Úhlopříčky čtverce jsou stejně dlouhé, kolmé a půlí se. Vrcholy najdeš na ose úhlopříčky.'],
  ['K sestrojení kosočtverce stačí znát délku jeho strany.', false, 'Kosočtverců se stejnou stranou je nekonečně mnoho, liší se úhlem. Potřebuješ ještě jeden údaj.'],
  ['Všechny body, které mají od přímky $p$ vzdálenost 3 cm, leží na jedné přímce.', false, 'Leží na dvou rovnoběžkách, jedna je na každé straně přímky p.'],
  ['V zápisu ∢BAX je vrcholem úhlu bod A.', true, 'Vrchol je vždy prostřední písmeno.'],
];

const tvrzeni: Gen = (rr, id, u) => {
  const [text, ano, proc] = rr.vyber(TVRZENI);
  return priklad(id, u, vlastni([{ popis: proc }], ano ? '\\text{Ano}' : '\\text{Ne}'), `Platí toto tvrzení? ${text}`, { typ: 'anoNe', ano }, 'Zkus si načrtnout obrázek a najít příklad, kdy tvrzení neplatí.');
};

// ---------------------------------------------------------------------------
// Slovní úlohy

const planek = (kroky: Krok[], res: ReseniZobrazeni): ReseniZobrazeni => ({ ...res, uvod: [...kroky.map((k) => ({ nadpis: 'Plánek', text: k.popis })), ...(res.uvod ?? [])] });
const MERITKO = 'V plánku odpovídá 1 cm skutečným 10 m, délky v metrech tedy vyděl deseti.';

const SLOVNI: Gen[] = [
  // řeka: strana a dva úhly
  (rr, id, u) => {
    for (;;) {
      const [c, al, be] = [rr.cislo(5, 9), rr.cislo(9, 16) * 5, rr.cislo(9, 16) * 5];
      const z: ZadaniKon = { typ: 'trojuhelnik', v: 'ABC', s: { AB: t(c) }, u: { A: String(al), B: String(be) } };
      const v = sestroj(z);
      if (v.pocet !== 1) continue;
      const [A, , C] = v.utvary[0];
      const x = vzdal(A, C);
      if (x > 10 || al === be) continue;
      const { o, tex } = odpMereni(x, 'm', [], 10);
      return slovniP(id, u, `Geodeti stojí na jednom břehu řeky v bodech A a B, které jsou od sebe ${10 * c} m. Na druhém břehu vidí strom C. Změřili úhly $|\\sphericalangle BAC| = ${al}^\\circ$ a $|\\sphericalangle ABC| = ${be}^\\circ$. Narýsuj plánek, kde 1 cm znamená 10 m. Kolik metrů je z bodu A ke stromu? (Odchylka do 2 m nevadí.)`, planek([{ popis: `${MERITKO} $|AB| = ${10 * c}\\ \\text{m}$ narýsuješ jako $${cm(c)}$. Úhly se v plánku nemění. Naměřené centimetry pak vynásob deseti.` }], zKnihovny(z, `|AC| \\doteq ${tex}`, v)), o, 'V plánku narýsuj trojúhelník podle věty usu, změř stranu AC a převeď ji zpátky na metry.', { jednotka: 'm' });
    }
  },
  // hráz a rybník: sus
  (rr, id, u) => {
    for (;;) {
      const [b, a, f] = [pulky(rr, 4, 8), pulky(rr, 4, 8), rr.cislo(10, 22) * 5];
      if (a === b || f === 90) continue;
      const z: ZadaniKon = { typ: 'trojuhelnik', v: 'ABC', s: { AC: t(b), BC: t(a) }, u: { C: String(f) } };
      const v = sestroj(z);
      const [A, B] = v.utvary[0];
      const { o, tex } = odpMereni(vzdal(A, B), 'm', [], 10);
      return slovniP(id, u, `Mezi stromy A a B je rybník. Z místa C, odkud jsou vidět oba, je to ke stromu A ${10 * b} m a ke stromu B ${10 * a} m. Úhel $ACB$ měří $${f}^\\circ$. Narýsuj plánek, kde 1 cm znamená 10 m. Jak daleko od sebe jsou stromy? (Odchylka do 2 m nevadí.)`, planek([{ popis: `${MERITKO} Vzdálenosti budou $|AC| = ${cm(b)}$ a $|BC| = ${cm(a)}$. Naměřené centimetry pak vynásob deseti.` }], zKnihovny(z, `|AB| \\doteq ${tex}`, v)), o, 'Znáš dvě strany a úhel mezi nimi. Narýsuj plánek podle věty sus.', { jednotka: 'm' });
    }
  },
  // poklad: průsečíky dvou kružnic v celé rovině
  (rr, id, u) => {
    for (;;) {
      const [c, b, a] = [rr.cislo(6, 10), rr.cislo(3, 7), rr.cislo(3, 7)];
      if (Math.abs(a - b) >= c) continue;
      const n = a + b > c ? 2 : a + b === c ? 1 : 0;
      const M = ['na žádném', 'na jednom', 'na dvou'];
      const s = M[n];
      const v = sestroj({ typ: 'trojuhelnik', v: 'DSP', s: { DS: t(c), SP: t(a), DP: t(b) } });
      const kroky: Krok[] = [
        { popis: `Poklad leží na kružnici se středem v dubu $D$ a poloměrem $${10 * b}\\ \\text{m}$ a také na kružnici se středem ve studni $S$ a poloměrem $${10 * a}\\ \\text{m}$.` },
        { popis: 'Porovnej součet poloměrů se vzdáleností středů.', latex: `${10 * b} + ${10 * a} ${n === 2 ? '>' : n ? '=' : '<'} ${10 * c}` },
        { popis: n === 2 ? 'Kružnice se protnou ve dvou bodech, jeden je na každé straně spojnice dubu a studny. V terénu hledáš v celé rovině, ne jen v jedné polorovině, proto počítáš obě místa.' : n ? 'Kružnice se jen dotknou. Poklad leží přímo na spojnici dubu a studny.' : 'Kružnice se neprotnou. Mapa je špatně, takové místo neexistuje.' },
      ];
      return slovniP(id, u, `Na mapě stojí: „Poklad je ${10 * b} m od dubu a ${10 * a} m od studny.“ Dub a studna jsou od sebe ${10 * c} m. Na kolika místech může poklad ležet?`, { ...vlastni(kroky, `\\text{${s}}`), konstrukce: n ? undefined : obrazekKonstrukce(v) }, volba(M, s), 'Narýsuj plánek (1 cm jako 10 m). Místa vzdálená od dubu stejně daleko tvoří kružnici, od studny také.');
    }
  },
  // zastávka: osa úsečky
  (rr, id, u) => {
    const [x, y, co] = rr.vyber([
      ['vesnice Lhota', 'vesnice Hůrka', 'autobusovou zastávku u rovné silnice'],
      ['škola', 'sídliště', 'hřiště u rovné cyklostezky'],
      ['tábor modrých', 'tábor červených', 'stožár s vlajkou na rovné lesní cestě'],
    ]);
    const s = 'na průsečíku cesty a osy úsečky AB';
    return slovniP(id, u, `Na plánku je bod A (${x}) a bod B (${y}). Je potřeba postavit ${co} tak, aby to z obou míst bylo vzdušnou čarou stejně daleko. Kde to správné místo na plánku najdeš?`, vlastni([{ popis: 'Všechna místa stejně vzdálená od $A$ i $B$ leží na ose úsečky $AB$.' }, { popis: 'Místo má ležet také na cestě. Hledáš tedy společný bod cesty a osy.' }], `\\text{${s}}`), ctyri(rr, s, ['ve středu úsečky AB, i když na cestě neleží', 'na průsečíku cesty a úsečky AB', 'na průsečíku cesty a kolmice vedené bodem A']), 'Kde leží všechny body, které jsou stejně daleko od A i od B?');
  },
  // vodojem: osa úhlu
  (rr, id, u) => {
    const [co, kde] = rr.vyber([
      ['Lampa má v parku stát stejně daleko od dvou rovných chodníků, které vycházejí z jednoho místa', 'chodníky'],
      ['Vysílač má stát stejně daleko od dvou rovných silnic, které vycházejí z jedné křižovatky', 'silnice'],
      ['Fontána má být stejně daleko od dvou rovných plotů, které se potkávají v rohu zahrady', 'ploty'],
    ]);
    const s = 'na ose úhlu, který svírají';
    return slovniP(id, u, `${co}. Kde všude mezi nimi může být?`, vlastni([{ popis: `Na plánku ${kde} tvoří ramena úhlu.` }, { popis: 'Body uvnitř úhlu, které jsou stejně daleko od obou ramen, leží na ose úhlu.' }], `\\text{${s}}`), ctyri(rr, s, ['na ose úsečky, která spojuje jejich konce', 'na kružnici se středem v místě, kde se potkají', 'na rovnoběžce s jedním z nich']), 'Nakresli si úhel a několik bodů, které mají od obou ramen stejnou vzdálenost.');
  },
  // štít střechy: rovnoramenný trojúhelník ze základny a výšky
  (rr, id, u) => {
    for (;;) {
      const [c, h] = [rr.cislo(6, 10), pulky(rr, 3, 5)];
      const v = sestroj({ typ: 'trojuhelnik', v: 'ABC', s: { AB: t(c) }, vyska: { C: t(h) }, teznice: { C: t(h) } });
      const [A, , C] = v.utvary[0];
      const { o, tex } = odpMereni(vzdal(A, C), 'm');
      const res = zKnihovny({ typ: 'trojuhelnik', v: 'ABC' }, `|AC| \\doteq ${tex}`, v);
      return slovniP(id, u, `Štít domu má tvar rovnoramenného trojúhelníku se základnou ${c} m a výškou ${t(h)} m. Narýsuj ho v měřítku, kde 1 cm znamená 1 m, a změř, jak dlouhá je krokev (rameno štítu). Napiš délku v metrech na jedno desetinné místo. (Odchylka do 0,2 m nevadí.)`, planek([{ popis: `1 cm znamená 1 m, základnu narýsuješ jako $${cm(c)}$ a výšku jako $${cm(h)}$. V rovnoramenném trojúhelníku vede výška na základnu jejím středem, je to zároveň těžnice.` }], res), o, 'V rovnoramenném trojúhelníku leží vrchol na ose základny. Nanes na ni výšku.', { jednotka: 'm' });
    }
  },
  // pozemek ve tvaru rovnoběžníku
  (rr, id, u) => {
    for (;;) {
      const [a, b, f] = [pulky(rr, 5, 8), pulky(rr, 3, 6), rr.cislo(10, 16) * 5];
      if (a - b < 1) continue;
      const z: ZC = { typ: 'ctyruhelnik', druh: 'rovnobeznik', a: t(a), b: t(b), alfa: String(f) };
      const v = sestroj(z);
      const [A, B, C, D] = v.utvary[0];
      if (vzdal(A, C) > 13) continue;
      const { o, tex } = odpMereni(vzdal(A, C), 'm', [[vzdal(B, D), 'To je druhá, kratší úhlopříčka BD. Pěšina vede z rohu A do rohu C.']], 10);
      return slovniP(id, u, `Park má tvar rovnoběžníku ABCD se stranami $|AB| = ${10 * a}\\ \\text{m}$ a $|BC| = ${10 * b}\\ \\text{m}$, úhel u vrcholu A měří $${f}^\\circ$. Narýsuj plánek, kde 1 cm znamená 10 m. Jak dlouhá je rovná pěšina z rohu A do rohu C? (Odchylka do 2 m nevadí.)`, planek([{ popis: `${MERITKO} V plánku je $|AB| = ${cm(a)}$ a $|BC| = |AD| = ${cm(b)}$. Naměřené centimetry pak vynásob deseti.` }], zKnihovny(z, `|AC| \\doteq ${tex}`, v)), o, 'Narýsuj stranu AB, úhel u A a nanes délku strany AD. Čtvrtý vrchol najdeš pomocí rovnoběžek.', { jednotka: 'm' });
    }
  },
];
export const POCET_SLOVNICH = SLOVNI.length;

export function slovniUloha(i: number, seed: number): Priklad {
  return SLOVNI[i](rng(seed), `3-slovni-${seed}-${i}`, 3);
}

// ---------------------------------------------------------------------------

const TAB: Record<Uroven, [string, number, Gen][]> = {
  1: [
    ['poznej', 0.22, poznej],
    ['symbol', 0.33, symbol],
    ['polomer', 0.17, polomer],
    ['puleni', 0.28, puleni],
  ],
  2: [
    ['zapis', 0.27, chybiKrok],
    ['veta', 0.13, veta],
    ['lze', 0.15, lze],
    ['kdeLezi', 0.15, kdeLezi],
    ['tretiUhel', 0.1, tretiUhel],
    ['zmer', 0.2, zmerT],
  ],
  3: [
    ['pocet', 0.2, pocet],
    ['chyba', 0.17, najdiChybu],
    ['zapisC', 0.18, zapisC],
    ['zmerC', 0.15, zmerC],
    ['tvrzeni', 0.12, tvrzeni],
    ['slovni', 0.18, (rr, id, u) => rr.vyber(SLOVNI)(rr, id, u)],
  ],
};

export const TYPY: Record<Uroven, string[]> = { 1: TAB[1].map((x) => x[0]), 2: TAB[2].map((x) => x[0]), 3: TAB[3].map((x) => x[0]) };

export function generuj(uroven: Uroven, seed: number, moznosti: { typ?: string } = {}): Priklad {
  const rr = rng(seed * 7919 + uroven * 104729);
  const tab = TAB[uroven];
  const typ = moznosti.typ && tab.some(([k]) => k === moznosti.typ) ? moznosti.typ : vyberTyp(rr, tab.map(([k, w]) => [k, w] as [string, number]));
  const gen = tab.find(([k]) => k === typ)![2];
  return gen(rr, `${uroven}-${typ}-${seed}`, uroven);
}
