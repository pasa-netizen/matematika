// Tělesa: sítě, nárys, půdorys a bokorys, volné rovnoběžné promítání a řezy (téma 2.36).
// Postupy pro výklad, kalkulačku a generátor. Geometrii počítá mnohosten.ts, stavby pohledy.ts.
//
// Pojmy a pravidla ověřeny z více zdrojů:
//   - Pohledy: V. Chytrý, J. Prchalová, Geometrie s didaktikou II (UJEP): nárys = pohled zepředu,
//     půdorys = pohled shora, bokorys = pohled z boku; „kótování“ krychlových těles čísly v půdorysu;
//     umimematiku.cz, Nárys, půdorys, bokorys (stejné definice, plán stavby); Wikipedie (cs),
//     Mongeovo promítání (půdorys shora, nárys zepředu).
//   - Ze které strany je bokorys: diplomová práce Znázorňování a zobrazování těles na 2. st. ZŠ (ZČU)
//     podle učebnice Kadleček, Gergelitsová: Základy rýsování pro ZŠ (Prometheus): „bokorys je pohled
//     na těleso zprava“ a kreslí se vlevo od nárysu; pohledy „shora, zepředu a zprava“ mají i učebnice
//     pro 6. ročník Prometheus (Odvárko, Kadleček) a Fraus (Binterová, Fuchs, Tlustý). Evropské
//     uspořádání (promítání v 1. kvadrantu, Wikipedia en, Multiview orthographic projection) kreslí
//     pohled zprava vlevo a pohled zleva vpravo. V technickém kreslení se volí spíš pohled zleva.
//   - Volné rovnoběžné promítání: UJEP („průčelnou stěnu zobrazíme jako první“, hloubka 45° a poloviční
//     velikost, zachovává rovnoběžnost a dělicí poměr), Atlas geometrie (Academia; „svírají … obvykle
//     úhel 45°“, zkrácení „např. na polovinu“, nadhled zprava), ZŠ Pošepného, Kvádr („Úhel 45°,
//     poloviční velikost, co nevidím, je čárkované“; kvádr 8, 6 a 5 cm: hloubka 3 cm), práce ZČU
//     (krychle 4 cm: hloubka 2 cm; jehlan a = 4 cm, v = 3,5 cm; trojboký hranol a = 4 cm, v = 6 cm).
//   - Řezy: umimematiku.cz, Řezy těles (jehlan vrcholem trojúhelník, kužel vrcholem trojúhelník, jinak
//     kuželosečka, válec rovnoběžně s osou obdélník, jinak kružnice nebo elipsa, koule vždy kružnice);
//     Wikipedia (en), Cross section, Conic section; maths.cz, Stereometrie (počet stran řezu = počet
//     proťatých stěn, krychle tedy trojúhelník až šestiúhelník, strana šestiúhelníku a√2/2).
//   - Sítě: ČŠI, Matematické úlohy pro druhý stupeň, 3.1.7 Sítě hranolů, jehlanů („Síť pravidelného
//     čtyřbokého hranolu je možné sestavit ze dvou shodných čtverců a čtyř shodných obdélníků“).
//   - RVP ZV 2025, MAT-MAT-003-ZV9-008 a metodická podpora („Načrtni tvary, jaké může mít řez válcem.“).
// Výsledky ověřují testy (promitani.test.ts, mnohosten.test.ts, pohledy.test.ts).

import type { Krok } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';
import { delR, kratR, minusR, plusR, porovnejR, prectiCislo, r, texR, textR, type R } from './mocniny-deseti.ts';
import { zaokrouhli } from './jednotky.ts';
import { odmocninaR } from './pythagoras.ts';
import { ChybaT, slozSit, type ObrazekT, type Stena } from './telesa.ts';
import type { Bod } from './obsahy.ts';
import { neviditelnych, polomerOpsane, rovinaBodem, rovinaTri, stredTelesa, type Rovina, type TelesoZ, type V3 } from './mnohosten.ts';
import { nejmensi, nejvetsi, pocetKrychli, pohledStavby, popisPohledu, prectiPlan, sloupce, type Mriz, type Plan, type Smer } from './pohledy.ts';

export { ChybaT };

// ---------------------------------------------------------------------------
// Obrázky (kreslí ObrazekPromitani.tsx)

export interface ObrazekStavby {
  plan: Plan;
  /** popisky „zepředu“ a „zprava“ */
  sipky?: boolean;
}
export interface ObrazekPohledu {
  narys?: Mriz;
  pudorys?: Mriz;
  bokorys?: Mriz;
  bokorysZleva?: Mriz;
  /** bez popisků (v nabídce možností) */
  bezPopisku?: boolean;
}
export interface ObrazekPohleduTelesa {
  teleso: TelesoZ;
  smery: Smer[];
  bezPopisku?: boolean;
}
export interface ObrazekRezu {
  teleso: TelesoZ;
  rovina?: Rovina;
  /** vedle nakreslit řez ve skutečné velikosti */
  tvar?: boolean;
}
export type VadaVrp = 'zadna' | 'delka' | 'uhel' | 'skryte';
export interface ObrazekVrp {
  teleso: TelesoZ;
  /** kolik kroků konstrukce je hotových (bez udání hotový obrázek) */
  krok?: number;
  /** popisky šířky, hloubky a výšky tak, jak se rýsují */
  popisky?: [string, string, string];
  vada?: VadaVrp;
}
export type VadaSite = 'podstavy' | 'chybi' | 'navic';
export interface ObrazekSite3 {
  teleso: TelesoZ;
  vada?: VadaSite;
}

// ---------------------------------------------------------------------------
// Pomocné

const cisloZ = (s: string | undefined, co: string): R => {
  if (!s?.trim()) throw new ChybaT(`Vyplň ${co}.`);
  const x = prectiCislo(s.trim().replace(/\s*cm$/, ''));
  if (!x) throw new ChybaT(`Údaji „${s}“ nerozumím. Piš třeba 6 nebo 4,5.`);
  if (x.c <= 0n) throw new ChybaT('Rozměry musí být kladná čísla.');
  if (porovnejR(x, r(1000)) > 0 || x.j > 1000n) throw new ChybaT('Zkus čísla do 1 000 s nejvýš třemi desetinnými místy.');
  return x;
};
const num = (x: R) => Number(x.c) / Number(x.j);
const CM = '\\ \\text{cm}';
const cm = (x: R) => `${texR(x)}${CM}`;
const pul = (x: R) => delR(x, r(2));
const DVA = r(2);
const zaver = (t: string) => `\\text{${t}}`;

/** Odmocnina jako „= 5“ nebo „\doteq 5{,}66“. */
function odm(x: R): { tex: string; rel: string; v: R } {
  const p = odmocninaR(x);
  if (p) return { tex: texR(p), rel: '=', v: p };
  const v = zaokrouhli(r(BigInt(Math.round(Math.sqrt(num(x)) * 1e6)), 1000000n), 1);
  return { tex: texR(v), rel: '\\doteq', v };
}

export interface VysledekPT {
  r: ReseniZobrazeni & { zadaniTex: string };
  titulek: string[];
  obrazek?: ObrazekT;
}
const vysl = (kroky: Krok[], zaverTex: string, titulek: string[], obrazek?: ObrazekT): VysledekPT => ({ r: { kroky, zadaniTex: '', zaverTex }, titulek, obrazek });

// ---------------------------------------------------------------------------
// Stavby z krychlí

/** Výpis v textu (ne v jednom vzorci), aby se na telefonu zalomil. */
const vypisMax = (v: number[][]) => v.map((x) => `$${x.join(',\\ ')} \\to ${Math.max(...x)}$`).join('; ');

/** Krok, který z plánu určí jeden pohled. */
export function krokPohledu(p: Plan, s: Smer): Krok {
  const o: ObrazekT = { pohledy: { [s]: pohledStavby(p, s) } };
  if (s === 'pudorys') return { popis: 'Půdorys (shora): vybarvi každé políčko, na kterém stojí aspoň jedna krychle. Na výšce nezáleží.', teleso: o };
  if (s === 'narys') return { popis: `Nárys (zepředu): v každém sloupci plánu najdi nejvyšší číslo. Tak vysoký sloupec uvidíš, nižší se za ním nebo před ním ztratí. Sloupce zleva doprava: ${vypisMax(p[0].map((_, j) => p.map((x) => x[j])))}.`, teleso: o };
  const rady = s === 'bokorys' ? [...p].reverse() : p;
  return {
    popis: `${s === 'bokorys' ? 'Bokorys (zprava): hledej nejvyšší číslo v každé řadě. Když stojíš vpravo, máš přední řadu po levé ruce, začni proto dolní řadou plánu:' : 'Bokorys zleva: hledej nejvyšší číslo v každé řadě. Když stojíš vlevo, máš po levé ruce zadní řadu, začni proto horní řadou plánu:'} ${vypisMax(rady)}.`,
    teleso: o,
  };
}

export function pohledyPostup(p: Plan, smery: Smer[] = ['narys', 'pudorys', 'bokorys']): VysledekPT {
  const kroky = smery.map((s) => krokPohledu(p, s));
  if (smery.length === 1) return vysl(kroky, zaver(popisPohledu(p, smery[0])), ['pohled na stavbu podle plánu'], { plan: p });
  kroky.push({ popis: 'Pohledy nakresli vedle sebe: půdorys pod nárys, bokorys vlevo od nárysu. Zkontroluj, že nárys a bokorys jsou stejně vysoké a nárys a půdorys stejně široké.', teleso: { pohledy: Object.fromEntries(smery.map((s) => [s, pohledStavby(p, s)])) } });
  return vysl(kroky, zaver('nárys, půdorys a bokorys jsou na posledním obrázku'), ['nárys, půdorys a bokorys stavby podle plánu'], { stavba: { plan: p, sipky: true }, plan: p });
}

export function pocetPostup(p: Plan): VysledekPT {
  const n = pocetKrychli(p);
  const rady = p.map((x) => x.reduce((a, b) => a + b, 0));
  return vysl(
    [
      { popis: `Čísla v plánu říkají, kolik krychlí stojí na políčku. Sečti je po řadách odzadu dopředu: ${p.map((x, i) => `$${x.join(' + ')} = ${rady[i]}$`).join('; ')}.` },
      ...(p.length > 1 ? [{ popis: 'Sečti řady:', latex: `${rady.join(' + ')} = ${n}` }] : []),
    ],
    `${rady.length > 1 ? rady.join(' + ') : p[0].join(' + ')} = ${n}`,
    ['počet krychlí podle plánu stavby'],
    { plan: p },
  );
}

/** Nejvíc a nejméně krychlí ve stavbě se zadanými pohledy. */
export function minmaxPostup(narys: number[], bokorys: number[], pudorys?: Mriz, co: 'max' | 'min' | 'oboje' = 'oboje'): VysledekPT {
  const [M, m] = [nejvetsi(narys, bokorys, pudorys), nejmensi(narys, bokorys, pudorys)];
  if (!M || !m) throw new ChybaT('Tyhle pohledy k sobě nepatří, taková stavba neexistuje. Nejvyšší sloupec musí být v nárysu i v bokorysu stejně vysoký.');
  const soucet = (p: Plan) => p.map((x) => x.reduce((a, b) => a + b, 0));
  const kroky: Krok[] = [
    { popis: 'Nakresli prázdný plán. Nad sloupce si napiš výšky z nárysu, k řadám výšky z bokorysu (vlevo v bokorysu je přední řada, tedy dolní řádek plánu).' + (pudorys ? ' Políčka, která nejsou v půdorysu, zůstanou prázdná.' : '') },
  ];
  if (co !== 'min') kroky.push({ popis: `Největší stavba: na každé políčko dej tolik krychlí, kolik dovolí oba pohledy, tedy menší z obou čísel.`, latex: `${soucet(M).join(' + ')} = ${pocetKrychli(M)}`, teleso: { plan: M } });
  if (co !== 'max')
    kroky.push({
      popis: `Nejmenší stavba: ${pudorys ? 'na každém políčku půdorysu nech jen jednu krychli' : 'políčka nech prázdná'} a přidej jen to, co pohledy vyžadují. Jeden vysoký sloupec často stačí pro nárys i bokorys zároveň. Třeba takhle:`,
      latex: `${soucet(m).join(' + ')} = ${pocetKrychli(m)}`,
      teleso: { plan: m },
    });
  const [a, b] = [pocetKrychli(M), pocetKrychli(m)];
  const zav = co === 'max' ? `\\text{nejvíc} = ${a}` : co === 'min' ? `\\text{nejméně} = ${b}` : `\\text{nejméně} = ${b},\\quad \\text{nejvíc} = ${a}`;
  return vysl(kroky, zav, ['kolik krychlí může mít stavba s těmito pohledy'], { pohledy: { narys: sloupce(narys), bokorys: sloupce(bokorys), pudorys } });
}

// ---------------------------------------------------------------------------
// Pohledy na základní tělesa

export type JmenoTelesa = 'krychle' | 'kvadr' | 'hranol3' | 'hranol6' | 'jehlan' | 'valec' | 'kuzel' | 'koule';
export const NAZEV_TELESA: Record<JmenoTelesa, string> = { krychle: 'krychle', kvadr: 'kvádr', hranol3: 'trojboký hranol', hranol6: 'šestiboký hranol', jehlan: 'čtyřboký jehlan', valec: 'válec', kuzel: 'kužel', koule: 'koule' };
/** 2. pád: „síť válce“ */
export const TELESA_2: Record<JmenoTelesa, string> = { krychle: 'krychle', kvadr: 'kvádru', hranol3: 'trojbokého hranolu', hranol6: 'šestibokého hranolu', jehlan: 'čtyřbokého jehlanu', valec: 'válce', kuzel: 'kužele', koule: 'koule' };
export const UKAZKY: Record<JmenoTelesa, TelesoZ> = {
  krychle: { druh: 'kvadr', a: 3, b: 3, c: 3 },
  kvadr: { druh: 'kvadr', a: 4, b: 2.4, c: 1.8 },
  hranol3: { druh: 'hranol', n: 3, a: 3, v: 4 },
  hranol6: { druh: 'hranol', n: 6, a: 1.6, v: 3 },
  jehlan: { druh: 'jehlan', n: 4, a: 3, v: 3.4 },
  valec: { druh: 'valec', r: 1.5, v: 3.6 },
  kuzel: { druh: 'kuzel', r: 1.6, v: 3.4 },
  koule: { druh: 'koule', r: 1.7 },
};
/** Obrys v nárysu, půdorysu a bokorysu, když těleso stojí na podstavě a hranatá tělesa mají jednu stěnu vpředu. */
export const TVARY: Record<JmenoTelesa, [string, string, string]> = {
  krychle: ['čtverec', 'čtverec', 'čtverec'],
  kvadr: ['obdélník', 'obdélník', 'obdélník'],
  hranol3: ['obdélník', 'trojúhelník', 'obdélník'],
  hranol6: ['obdélník', 'šestiúhelník', 'obdélník'],
  jehlan: ['trojúhelník', 'čtverec', 'trojúhelník'],
  valec: ['obdélník', 'kruh', 'obdélník'],
  kuzel: ['trojúhelník', 'kruh', 'trojúhelník'],
  koule: ['kruh', 'kruh', 'kruh'],
};
const DODATEK: Partial<Record<JmenoTelesa, string>> = {
  hranol6: 'V nárysu uvnitř obdélníku přibudou dvě svislé boční hrany.',
  jehlan: 'V půdorysu jsou vidět i boční hrany. Sbíhají se uprostřed ve vrcholu, a proto vypadají jako úhlopříčky čtverce.',
  kuzel: 'Vrchol kužele se v půdorysu zobrazí jako bod uprostřed kruhu.',
  hranol3: 'V bokorysu je obdélník užší než v nárysu, jeho šířka je výška trojúhelníkové podstavy.',
};
export function pohledyTelesaPostup(t: JmenoTelesa): VysledekPT {
  const [n, p, b] = TVARY[t];
  return vysl(
    [
      { popis: `Nárys: podívej se přesně zepředu. ${t === 'koule' ? 'Obrys koule je kruh.' : `Uvidíš jen ${n}, hloubka se ztratí.`}` },
      { popis: `Půdorys: podívej se přesně shora. ${t === 'koule' ? 'Je to zase kruh.' : ['jehlan', 'kuzel'].includes(t) ? `Obrys je podstava, tedy ${p}.` : `Uvidíš podstavu, tedy ${p}.`}` },
      { popis: `Bokorys: podívej se přesně zprava. ${t === 'koule' ? 'Koule vypadá ze všech stran stejně.' : `Obrys je ${b}.`}${DODATEK[t] ? ` ${DODATEK[t]}` : ''}`, teleso: { pohledyTelesa: { teleso: UKAZKY[t], smery: ['narys', 'pudorys', 'bokorys'] } } },
    ],
    zaver(`nárys: ${n}, půdorys: ${p}, bokorys: ${b}`),
    [`pohledy na ${{ krychle: 'krychli', koule: 'kouli' }[t as string] ?? NAZEV_TELESA[t]}`],
    { rez: { teleso: UKAZKY[t] } },
  );
}

// ---------------------------------------------------------------------------
// Volné rovnoběžné promítání

export type ZadaniVrp =
  | { teleso: 'krychle'; a: string }
  | { teleso: 'kvadr'; a: string; b: string; c: string }
  | { teleso: 'jehlan'; a: string; v: string }
  | { teleso: 'hranol3'; a: string; v: string }
  | { teleso: 'valec'; r: string; v: string }
  | { teleso: 'kuzel'; r: string; v: string };

const VID = 'Vytáhni viditelné hrany plnou čarou. Hrany, které neprůhledné těleso zakrývá, vyznač čárkovaně.';

/** Kroky rýsování: každý má číslo obrázku (kolik kroků je hotových). */
export function vrpPostup(z: ZadaniVrp): VysledekPT {
  if (z.teleso === 'krychle' || z.teleso === 'kvadr') {
    const a = cisloZ(z.a, z.teleso === 'krychle' ? 'hranu a' : 'šířku a');
    const b = z.teleso === 'krychle' ? a : cisloZ(z.b, 'hloubku b');
    const c = z.teleso === 'krychle' ? a : cisloZ(z.c, 'výšku c');
    const T: TelesoZ = { druh: 'kvadr', a: num(a), b: num(b), c: num(c) };
    const h = pul(b);
    const pop: [string, string, string] = [`${textR(a)} cm`, `${textR(h)} cm`, `${textR(c)} cm`];
    const O = (krok: number): ObrazekT => ({ vrp: { teleso: T, krok, popisky: pop } });
    const kr = z.teleso === 'krychle';
    return vysl(
      [
        { popis: `Narýsuj přední stěnu ve skutečné velikosti: ${kr ? 'čtverec se stranou' : 'obdélník se stranami'} $${cm(a)}$${kr ? '' : ` a $${cm(c)}$`}.`, teleso: O(1) },
        { popis: 'Z vrcholů přední stěny veď doprava nahoru tenké čáry pod úhlem $45^\\circ$ k vodorovným hranám. Nanes na ně polovinu skutečné hloubky:', latex: `${texR(b)} : 2 = ${texR(h)}`, teleso: O(2) },
        { popis: 'Spoj konce šikmých hran. Vznikne zadní stěna, která je shodná s přední.', teleso: O(3) },
        { popis: `${VID} Čárkované jsou tři: všechny vycházejí z levého dolního zadního vrcholu.`, teleso: O(4) },
      ],
      `\\text{hrany dozadu: } ${cm(h)}`,
      [kr ? 'krychle s hranou ' : 'kvádr ', kr ? cm(a) : `${texR(a)}${CM} \\times ${texR(b)}${CM} \\times ${texR(c)}${CM}`, ' ve volném rovnoběžném promítání'],
    );
  }
  if (z.teleso === 'jehlan') {
    const [a, v] = [cisloZ(z.a, 'podstavnou hranu a'), cisloZ(z.v, 'výšku v')];
    const h = pul(a);
    const T: TelesoZ = { druh: 'jehlan', n: 4, a: num(a), v: num(v) };
    const O = (krok: number): ObrazekT => ({ vrp: { teleso: T, krok, popisky: [`${textR(a)} cm`, `${textR(h)} cm`, `v = ${textR(v)} cm`] } });
    return vysl(
      [
        { popis: `Podstava leží vodorovně. Přední hranu narýsuj ve skutečné délce $${cm(a)}$, hrany do hloubky pod úhlem $45^\\circ$ v poloviční délce. Čtverec se zobrazí jako rovnoběžník.`, latex: `${texR(a)} : 2 = ${texR(h)}`, teleso: O(1) },
        { popis: 'Narýsuj úhlopříčky podstavy. Protínají se ve středu, tam je pata výšky.', teleso: O(2) },
        { popis: `Ze středu veď svisle nahoru výšku ve skutečné délce $${cm(v)}$. Její konec je vrchol jehlanu.`, teleso: O(3) },
        { popis: `Spoj vrchol se všemi vrcholy podstavy. ${VID} Zadní levý vrchol podstavy není vidět, vycházejí z něj tři čárkované hrany.`, teleso: O(4) },
      ],
      `\\text{hrany dozadu: } ${cm(h)}`,
      ['pravidelný čtyřboký jehlan ', `a = ${cm(a)},\\ v = ${cm(v)}`, ' ve volném rovnoběžném promítání'],
    );
  }
  if (z.teleso === 'hranol3') {
    const [a, v] = [cisloZ(z.a, 'podstavnou hranu a'), cisloZ(z.v, 'výšku v')];
    const va = zaokrouhli(r(BigInt(Math.round((num(a) * Math.sqrt(3) * 1e6) / 2)), 1000000n), 1);
    const h = pul(va);
    const T: TelesoZ = { druh: 'hranol', n: 3, a: num(a), v: num(v) };
    const O = (krok: number): ObrazekT => ({ vrp: { teleso: T, krok, popisky: [`${textR(a)} cm`, `${textR(h)} cm`, `${textR(v)} cm`] } });
    return vysl(
      [
        { popis: `Bokem si narýsuj podstavu ve skutečné velikosti, rovnostranný trojúhelník se stranou $${cm(a)}$. Změř jeho výšku, je asi $${cm(va)}$.` },
        { popis: `Přední hranu podstavy narýsuj ve skutečné délce. Z jejího středu veď pod úhlem $45^\\circ$ výšku trojúhelníku v poloviční délce, najdeš zadní vrchol.`, latex: `${texR(va)} : 2 = ${texR(h)}`, teleso: O(1) },
        { popis: `Ze všech tří vrcholů veď svisle nahoru boční hrany ve skutečné délce $${cm(v)}$.`, teleso: O(2) },
        { popis: 'Spoj horní konce. Horní podstava je shodná s dolní.', teleso: O(3) },
        { popis: VID, teleso: O(4) },
      ],
      `\\text{výška podstavy na obrázku: } ${cm(h)}`,
      ['pravidelný trojboký hranol ', `a = ${cm(a)},\\ v = ${cm(v)}`, ' ve volném rovnoběžném promítání'],
    );
  }
  const [rr, v] = [cisloZ(z.r, 'poloměr r'), cisloZ(z.v, 'výšku v')];
  const d = kratR(rr, DVA);
  const val = z.teleso === 'valec';
  const T: TelesoZ = { druh: z.teleso, r: num(rr), v: num(v) };
  const O = (krok: number): ObrazekT => ({ vrp: { teleso: T, krok, popisky: [`${textR(d)} cm`, '', `${textR(v)} cm`] } });
  return vysl(
    [
      { popis: `Vodorovný kruh vypadá šikmo shora jako elipsa. Narýsuj její vodorovný průměr, má skutečnou délku průměru podstavy.`, latex: `2 \\cdot ${texR(rr)} = ${texR(d)}`, teleso: O(1) },
      { popis: `Ze středu podstavy veď svisle nahoru výšku ve skutečné délce $${cm(v)}$.`, teleso: O(2) },
      { popis: val ? 'Kolem horního konce výšky načrtni druhou, stejně velkou elipsu.' : 'Horní konec výšky je vrchol kužele. Veď z něj dvě úsečky, které se elipsy právě dotýkají.', teleso: O(3) },
      { popis: `${val ? 'Krajní body elips spoj svislými úsečkami. ' : ''}Zadní oblouk dolní podstavy není vidět, vyznač ho čárkovaně. Výška je uvnitř tělesa, proto je také čárkovaná.`, teleso: O(4) },
    ],
    `\\text{šířka elipsy: } ${cm(d)}`,
    [`náčrt ${val ? 'válce' : 'kužele'} `, `r = ${cm(rr)},\\ v = ${cm(v)}`],
  );
}

/** Délka hloubkové hrany na obrázku ze skutečné délky, nebo naopak. */
export function hloubkaPostup(x: string, naopak = false): VysledekPT {
  const a = cisloZ(x, 'délku hrany');
  const h = naopak ? kratR(a, DVA) : pul(a);
  return vysl(
    [
      { popis: 'Hrana, která jde kolmo dozadu, se rýsuje pod úhlem $45^\\circ$ v poloviční délce.' },
      naopak ? { popis: 'Na obrázku je polovina, skutečná délka je dvojnásobek:', latex: `2 \\cdot ${texR(a)} = ${texR(h)}` } : { popis: 'Skutečnou délku vyděl dvěma:', latex: `${texR(a)} : 2 = ${texR(h)}` },
    ],
    naopak ? `2 \\cdot ${texR(a)} = ${cm(h)}` : `${texR(a)} : 2 = ${cm(h)}`,
    naopak ? ['hloubka tělesa, když je hrana na obrázku dlouhá ', cm(a)] : ['délka na obrázku pro hloubku ', cm(a)],
  );
}

// ---------------------------------------------------------------------------
// Počet stěn, hran a vrcholů

const BOKY: Record<number, string> = { 3: 'troj', 4: 'čtyř', 5: 'pěti', 6: 'šesti', 7: 'sedmi', 8: 'osmi', 9: 'devíti', 10: 'deseti', 12: 'dvanácti' };
const UHELNIK: Record<number, string> = { 3: 'trojúhelník', 4: 'čtyřúhelník', 5: 'pětiúhelník', 6: 'šestiúhelník', 7: 'sedmiúhelník', 8: 'osmiúhelník', 9: 'devítiúhelník', 10: 'desetiúhelník', 12: 'dvanáctiúhelník' };
export const boky = (n: number) => `${BOKY[n]}boký`;
export const pocty = (druh: 'hranol' | 'jehlan', n: number) => (druh === 'hranol' ? { sten: n + 2, hran: 3 * n, vrcholu: 2 * n } : { sten: n + 1, hran: 2 * n, vrcholu: n + 1 });
export function poctyPostup(druh: 'hranol' | 'jehlan', n: number): VysledekPT {
  if (!BOKY[n]) throw new ChybaT('Zadej počet stran podstavy 3 až 10, nebo 12.');
  const p = pocty(druh, n);
  const H = druh === 'hranol';
  const u = UHELNIK[n];
  return vysl(
    [
      { popis: `Podstava je ${u}. ${H ? `Hranol má dvě podstavy a u každé jejich strany jednu boční stěnu.` : 'Jehlan má jednu podstavu a u každé její strany jednu boční stěnu.'} Stěn je`, latex: H ? `2 + ${n} = ${p.sten}` : `1 + ${n} = ${p.sten}` },
      { popis: H ? 'Hrany: v dolní podstavě, v horní podstavě a boční.' : 'Hrany: v podstavě a boční, které vedou k vrcholu jehlanu.', latex: H ? `${n} + ${n} + ${n} = ${p.hran}` : `${n} + ${n} = ${p.hran}` },
      { popis: H ? 'Vrcholy: v dolní a v horní podstavě.' : 'Vrcholy: v podstavě a jeden nahoře.', latex: H ? `${n} + ${n} = ${p.vrcholu}` : `${n} + 1 = ${p.vrcholu}` },
      { popis: 'Zkouška: vrcholy a stěny dohromady mají být o dvě víc než hrany.', latex: `${p.vrcholu} + ${p.sten} = ${p.hran} + 2` },
    ],
    zaver(`${p.sten} stěn, ${p.hran} hran, ${p.vrcholu} vrcholů`),
    [`stěny, hrany a vrcholy: ${boky(n)} ${druh}`],
  );
}

// ---------------------------------------------------------------------------
// Sítě

export type ZadaniSite =
  | { teleso: 'krychle'; a: string }
  | { teleso: 'kvadr'; a: string; b: string; c: string }
  | { teleso: 'hranol'; n: number; a: string; v: string }
  | { teleso: 'jehlan'; a: string; vs: string }
  | { teleso: 'valec'; r: string; v: string }
  | { teleso: 'kuzel'; r: string; s: string };

const obd = (a: R, b: R) => (porovnejR(a, b) === 0 ? `čtverce se stranou $${cm(a)}$` : `obdélníky $${texR(a)}${CM} \\times ${texR(b)}${CM}$`);
/** Délka kružnice s π ≐ 3,14 na desetiny. */
export const obvodKruhu = (rr: R) => zaokrouhli(kratR(kratR(DVA, r(314, 100)), rr), 1);

export function sitPostup(z: ZadaniSite): VysledekPT {
  switch (z.teleso) {
    case 'krychle': {
      const a = cisloZ(z.a, 'hranu a');
      return vysl([{ popis: `Krychle má šest shodných stěn, čtverce se stranou $${cm(a)}$.` }, { popis: 'Narýsuj pás čtyř čtverců za sebou (plášť). K jednomu z nich přidej na jednu stranu dolní a na druhou horní podstavu.', teleso: { sit3: { teleso: { druh: 'kvadr', a: 1, b: 1, c: 1 } } } }], `6 \\times \\text{čtverec se stranou } ${cm(a)}`, ['síť krychle s hranou ', cm(a)]);
    }
    case 'kvadr': {
      const [a, b, c] = [cisloZ(z.a, 'šířku a'), cisloZ(z.b, 'hloubku b'), cisloZ(z.c, 'výšku c')];
      const T: TelesoZ = { druh: 'kvadr', a: num(a), b: num(b), c: num(c) };
      const d = kratR(DVA, plusR(a, b));
      return vysl(
        [
          { popis: `Kvádr má tři dvojice shodných stěn: přední a zadní jsou ${obd(a, c)}, levá a pravá ${obd(b, c)}, dolní a horní podstava ${obd(a, b)}.` },
          { popis: 'Boční stěny narýsuj za sebou do pásu (plášť). Pás je vysoký jako kvádr a dlouhý jako obvod podstavy:', latex: `2 \\cdot (${texR(a)} + ${texR(b)}) = ${texR(d)}` },
          { popis: 'K jednomu obdélníku pásu přidej nahoru a dolů podstavy. Kde se strany při skládání setkají, musí být stejně dlouhé.', teleso: { sit3: { teleso: T } } },
        ],
        `\\text{pás stěn } ${cm(d)} \\times ${cm(c)}`,
        ['síť kvádru ', `${texR(a)}${CM} \\times ${texR(b)}${CM} \\times ${texR(c)}${CM}`],
      );
    }
    case 'hranol': {
      const [a, v] = [cisloZ(z.a, 'podstavnou hranu a'), cisloZ(z.v, 'výšku v')];
      if (!BOKY[z.n]) throw new ChybaT('Zadej počet stran podstavy 3 až 10, nebo 12.');
      const d = kratR(r(z.n), a);
      return vysl(
        [
          { popis: `Podstava je pravidelný ${UHELNIK[z.n]}, v síti jsou dvě podstavy. Boční stěny jsou ${z.n <= 4 ? '' : 'všechny '}shodné: $${z.n}$krát ${porovnejR(a, v) === 0 ? 'čtverec' : 'obdélník'} $${texR(a)}${CM} \\times ${texR(v)}${CM}$.` },
          { popis: 'Boční stěny narýsuj za sebou. Vznikne jeden dlouhý obdélník, jeho délka je obvod podstavy:', latex: `${z.n} \\cdot ${texR(a)} = ${texR(d)}` },
          { popis: 'K jedné boční stěně přidej nahoru a dolů podstavu.', teleso: { sit3: { teleso: { druh: 'hranol', n: z.n, a: num(a), v: num(v) } } } },
        ],
        `\\text{pás stěn } ${cm(d)} \\times ${cm(v)}`,
        [`síť pravidelného ${BOKY[z.n]}bokého hranolu, `, `a = ${cm(a)},\\ v = ${cm(v)}`],
      );
    }
    case 'jehlan': {
      const [a, vs] = [cisloZ(z.a, 'podstavnou hranu a'), cisloZ(z.vs, 'stěnovou výšku')];
      if (porovnejR(kratR(DVA, vs), a) <= 0) throw new ChybaT('Stěnová výška musí být delší než polovina podstavné hrany, jinak se trojúhelníky nahoře nesejdou.');
      const v = Math.sqrt(num(vs) ** 2 - (num(a) / 2) ** 2);
      return vysl(
        [
          { popis: `Narýsuj podstavu, čtverec se stranou $${cm(a)}$.` },
          { popis: `Ke každé straně čtverce přidej shodný rovnoramenný trojúhelník: základna $${cm(a)}$, výška $${cm(vs)}$. Tahle výška se jmenuje stěnová a je delší než výška jehlanu.`, teleso: { sit3: { teleso: { druh: 'jehlan', n: 4, a: num(a), v } } } },
        ],
        `\\text{čtverec a } 4 \\times \\text{trojúhelník}`,
        ['síť pravidelného čtyřbokého jehlanu, ', `a = ${cm(a)},\\ v_a = ${cm(vs)}`],
      );
    }
    case 'valec': {
      const [rr, v] = [cisloZ(z.r, 'poloměr r'), cisloZ(z.v, 'výšku v')];
      const o = obvodKruhu(rr);
      const pr = kratR(kratR(DVA, r(314, 100)), rr);
      return vysl(
        [
          { popis: `Podstavy jsou dva shodné kruhy s poloměrem $${cm(rr)}$.` },
          { popis: 'Plášť rozstřihni svisle a narovnej. Vznikne obdélník. Jedna jeho strana je výška válce, druhá se namotá dokola kolem podstavy, je tedy dlouhá jako kružnice:', latex: `2 \\pi r \\doteq 2 \\cdot 3{,}14 \\cdot ${texR(rr)} ${porovnejR(pr, o) === 0 ? '=' : '\\doteq'} ${texR(o)}` },
          { popis: `Podstavy přidej ke stranám dlouhým $${cm(o)}$, každou k jedné. Právě tyhle strany se kolem nich namotají.`, teleso: { sit3: { teleso: { druh: 'valec', r: num(rr), v: num(v) } } } },
        ],
        `\\text{obdélník } ${cm(o)} \\times ${cm(v)}`,
        ['síť válce ', `r = ${cm(rr)},\\ v = ${cm(v)}`],
      );
    }
    case 'kuzel': {
      const [rr, s] = [cisloZ(z.r, 'poloměr r'), cisloZ(z.s, 'stranu s')];
      if (porovnejR(s, rr) <= 0) throw new ChybaT('Strana kužele s musí být delší než poloměr podstavy.');
      const u = delR(kratR(r(360), rr), s);
      const uz = zaokrouhli(u, 0);
      return vysl(
        [
          { popis: `Podstava je kruh s poloměrem $${cm(rr)}$.` },
          { popis: `Plášť je kruhová výseč. Její poloměr je strana kužele $s = ${texR(s)}${CM}$, protože každý bod okraje podstavy je od vrcholu stejně daleko.` },
          { popis: 'Oblouk výseče je dlouhý jako kružnice podstavy. Z celého kruhu s poloměrem $s$ je to tolikátá část, kolikátou částí $s$ je $r$. Úhel výseče:', latex: `360^\\circ \\cdot \\frac{${texR(rr)}}{${texR(s)}} ${porovnejR(u, uz) === 0 ? '=' : '\\doteq'} ${texR(uz)}^\\circ`, teleso: { sit3: { teleso: { druh: 'kuzel', r: num(rr), v: Math.sqrt(num(s) ** 2 - num(rr) ** 2) } } } },
        ],
        `\\text{výseč s úhlem } ${texR(uz)}^\\circ \\text{ a kruh}`,
        ['síť kužele ', `r = ${cm(rr)},\\ s = ${cm(s)}`],
      );
    }
  }
}

/** Která stěna krychle je v síti proti čtverci i (index), nebo -1. */
export function protejsi(bunky: Bod[], i: number): number {
  const s = slozSit(bunky);
  const P: Record<Stena, Stena> = { dno: 'víko', víko: 'dno', přední: 'zadní', zadní: 'přední', levá: 'pravá', pravá: 'levá' };
  return s.jeSit ? s.steny.indexOf(P[s.steny[i]]) : -1;
}

// ---------------------------------------------------------------------------
// Řezy

export type DruhRezu = 'podstava' | 'osa' | 'uhlopricka' | 'sikma' | 'roh' | 'sest' | 'vedle';
export type ZadaniRezu =
  | { teleso: 'krychle'; a: string; rez: 'podstava' | 'uhlopricka' | 'roh' | 'sest' }
  | { teleso: 'kvadr'; a: string; b: string; c: string; rez: 'podstava' | 'uhlopricka' }
  | { teleso: 'jehlan'; a: string; v: string; rez: 'podstava' | 'osa' | 'uhlopricka' | 'vedle' }
  | { teleso: 'valec'; r: string; v: string; rez: 'podstava' | 'osa' | 'sikma' }
  | { teleso: 'kuzel'; r: string; v: string; rez: 'podstava' | 'osa' | 'sikma' }
  | { teleso: 'koule'; r: string; x: string; rez: 'vedle' };

/** Rovina typického řezu daného tělesa. */
export function rovinaRezu(z: TelesoZ, d: DruhRezu, posun = 0): Rovina {
  const S = stredTelesa(z);
  if (z.druh === 'koule') return rovinaBodem([0, 0, 1], [0, 0, S[2] + posun]);
  if (d === 'podstava') return rovinaBodem([0, 0, 1], S);
  if (z.druh === 'kvadr') {
    const [a, b, c] = [z.a / 2, z.b / 2, z.c];
    if (d === 'uhlopricka') return rovinaTri([-a, -b, 0], [a, b, 0], [a, b, c]);
    if (d === 'roh') return rovinaTri([-a, -b, 0], [a, b, 0], [a, -b, c]);
    if (d === 'sest') return rovinaTri([0, -b, 0], [a, 0, 0], [a, b, c / 2]);
    if (d === 'sikma') return rovinaBodem([-0.5, 0, 1], S);
    return rovinaBodem([0, 1, 0], S);
  }
  if (d === 'uhlopricka' && z.druh === 'jehlan') {
    const a = z.a / 2;
    return rovinaTri([-a, -a, 0], [a, a, 0], [0, 0, z.v]);
  }
  if (d === 'vedle') return rovinaBodem([0, 1, 0], [0, -(('r' in z ? z.r : polomerOpsane(z.n, z.a)) * 0.35), 0]);
  // stejný sklon a poloha jako u kužele v polovině výšky, aby řez neprošel podstavou
  if (d === 'sikma') {
    const rr = 'r' in z ? z.r : z.a / 2;
    return rovinaBodem([(-0.45 * z.v) / rr / (z.druh === 'kuzel' ? 1.6 : 2), 0, 1], [0, 0, z.v / 2]);
  }
  return rovinaBodem([0, 1, 0], [0, 0, 0]);
}

export function rezPostup(z: ZadaniRezu): VysledekPT {
  const O = (t: TelesoZ, d: DruhRezu, posun = 0): ObrazekT => ({ rez: { teleso: t, rovina: rovinaRezu(t, d, posun), tvar: true } });
  switch (z.teleso) {
    case 'krychle': {
      const a = cisloZ(z.a, 'hranu a');
      const T: TelesoZ = { druh: 'kvadr', a: num(a), b: num(a), c: num(a) };
      const u = odm(kratR(DVA, kratR(a, a)));
      const uLat = `\\sqrt{${texR(a)}^2 + ${texR(a)}^2} = \\sqrt{${texR(kratR(DVA, kratR(a, a)))}} ${u.rel} ${u.tex}`;
      if (z.rez === 'podstava') return vysl([{ popis: 'Rovina je rovnoběžná s podstavou a protne čtyři boční stěny. Řez je shodný s podstavou.' }], `\\text{čtverec se stranou } ${cm(a)}`, ['řez krychle rovnoběžný s podstavou, ', `a = ${cm(a)}`], O(T, 'podstava'));
      if (z.rez === 'uhlopricka')
        return vysl(
          [{ popis: 'Rovina vede úhlopříčkou dolní podstavy a svisle nahoru. Řez má čtyři pravé úhly.' }, { popis: 'Dvě strany jsou svislé hrany krychle, druhé dvě jsou úhlopříčky stěn. Vypočítej je Pythagorovou větou:', latex: uLat }],
          `\\text{obdélník } ${cm(u.v)} \\times ${cm(a)}`,
          ['řez krychle úhlopříčkou podstavy, ', `a = ${cm(a)}`],
          O(T, 'uhlopricka'),
        );
      if (z.rez === 'roh')
        return vysl(
          [{ popis: 'Rovina prochází třemi vrcholy, které sousedí s jedním společným vrcholem. Protne tři stěny, řez je tedy trojúhelník.' }, { popis: 'Každá jeho strana je úhlopříčka stěny krychle. Všechny jsou stejně dlouhé:', latex: uLat }],
          `\\text{rovnostranný trojúhelník se stranou } ${cm(u.v)}`,
          ['řez krychle třemi vrcholy, ', `a = ${cm(a)}`],
          O(T, 'roh'),
        );
      const s = odm(kratR(DVA, kratR(pul(a), pul(a))));
      return vysl(
        [{ popis: 'Rovina prochází středy šesti hran a protne všech šest stěn. Řez má proto šest stran.' }, { popis: 'Každá strana odřízne ze stěny pravoúhlý trojúhelník s odvěsnami dlouhými polovinu hrany:', latex: `\\sqrt{${texR(pul(a))}^2 + ${texR(pul(a))}^2} = \\sqrt{${texR(kratR(DVA, kratR(pul(a), pul(a))))}} ${s.rel} ${s.tex}` }],
        `\\text{pravidelný šestiúhelník se stranou } ${cm(s.v)}`,
        ['řez krychle středy šesti hran, ', `a = ${cm(a)}`],
        O(T, 'sest'),
      );
    }
    case 'kvadr': {
      const [a, b, c] = [cisloZ(z.a, 'šířku a'), cisloZ(z.b, 'hloubku b'), cisloZ(z.c, 'výšku c')];
      const T: TelesoZ = { druh: 'kvadr', a: num(a), b: num(b), c: num(c) };
      const tit = `${texR(a)}${CM} \\times ${texR(b)}${CM} \\times ${texR(c)}${CM}`;
      if (z.rez === 'podstava') return vysl([{ popis: 'Rovina je rovnoběžná s podstavou. Řez je shodný s podstavou.' }], `\\text{obdélník } ${cm(a)} \\times ${cm(b)}`, ['řez kvádru rovnoběžný s podstavou, ', tit], O(T, 'podstava'));
      const q = plusR(kratR(a, a), kratR(b, b));
      const u = odm(q);
      return vysl(
        [{ popis: 'Rovina vede úhlopříčkou podstavy a svisle nahoru. Řez je obdélník.' }, { popis: 'Svislá strana je výška kvádru. Vodorovná strana je úhlopříčka podstavy:', latex: `\\sqrt{${texR(a)}^2 + ${texR(b)}^2} = \\sqrt{${texR(q)}} ${u.rel} ${u.tex}` }],
        `\\text{obdélník } ${cm(u.v)} \\times ${cm(c)}`,
        ['řez kvádru úhlopříčkou podstavy, ', tit],
        O(T, 'uhlopricka'),
      );
    }
    case 'jehlan': {
      const [a, v] = [cisloZ(z.a, 'podstavnou hranu a'), cisloZ(z.v, 'výšku v')];
      const T: TelesoZ = { druh: 'jehlan', n: 4, a: num(a), v: num(v) };
      const tit = `a = ${cm(a)},\\ v = ${cm(v)}`;
      if (z.rez === 'podstava') return vysl([{ popis: 'Řez rovnoběžný s podstavou má stejný tvar jako podstava, ale je menší. V polovině výšky jsou jeho strany poloviční:', latex: `${texR(a)} : 2 = ${texR(pul(a))}` }], `\\text{čtverec se stranou } ${cm(pul(a))}`, ['řez jehlanu v polovině výšky, ', tit], O(T, 'podstava'));
      if (z.rez === 'vedle') return vysl([{ popis: 'Svislá rovina je rovnoběžná s přední hranou podstavy a neprochází vrcholem. Protne podstavu a tři boční stěny.' }, { popis: 'Dolní a horní strana řezu jsou rovnoběžné, šikmé strany jsou stejně dlouhé.' }], zaver('rovnoramenný lichoběžník'), ['svislý řez jehlanu mimo vrchol, ', tit], O(T, 'vedle'));
      const uh = z.rez === 'uhlopricka';
      const u = odm(kratR(DVA, kratR(a, a)));
      return vysl(
        [
          { popis: `Rovina prochází vrcholem jehlanu a ${uh ? 'úhlopříčkou podstavy' : 'středem podstavy rovnoběžně s přední hranou'}. Řez je rovnoramenný trojúhelník.` },
          uh ? { popis: 'Jeho základna je úhlopříčka podstavy, výška je výška jehlanu:', latex: `\\sqrt{${texR(a)}^2 + ${texR(a)}^2} = \\sqrt{${texR(kratR(DVA, kratR(a, a)))}} ${u.rel} ${u.tex}` } : { popis: 'Jeho základna je stejně dlouhá jako podstavná hrana, výška je výška jehlanu.' },
        ],
        `\\text{trojúhelník: základna } ${cm(uh ? u.v : a)},\\ \\text{výška } ${cm(v)}`,
        [`řez jehlanu vrcholem${uh ? ' a úhlopříčkou podstavy' : ''}, `, tit],
        O(T, z.rez),
      );
    }
    case 'valec':
    case 'kuzel': {
      const [rr, v] = [cisloZ(z.r, 'poloměr r'), cisloZ(z.v, 'výšku v')];
      const V = z.teleso === 'valec';
      const T: TelesoZ = { druh: z.teleso, r: num(rr), v: num(v) };
      const tit = `r = ${cm(rr)},\\ v = ${cm(v)}`;
      const d = kratR(DVA, rr);
      if (z.rez === 'podstava')
        return V
          ? vysl([{ popis: 'Řez rovnoběžný s podstavou je v každé výšce stejný jako podstava.' }], `\\text{kruh s poloměrem } ${cm(rr)}`, ['řez válce rovnoběžný s podstavou, ', tit], O(T, 'podstava'))
          : vysl([{ popis: 'Řez rovnoběžný s podstavou je kruh. Čím blíž k vrcholu, tím je menší. V polovině výšky má poloviční poloměr:', latex: `${texR(rr)} : 2 = ${texR(pul(rr))}` }], `\\text{kruh s poloměrem } ${cm(pul(rr))}`, ['řez kužele v polovině výšky, ', tit], O(T, 'podstava'));
      if (z.rez === 'sikma') return vysl([{ popis: `Rovina je šikmá a protne jen plášť, podstavy se nedotkne. Je to jako hladina v nakloněné ${V ? 'sklenici' : 'kuželovité sklence'}.` }], zaver('elipsa'), [`šikmý řez ${V ? 'válce' : 'kužele'}, `, tit], O(T, 'sikma'));
      const S = V ? kratR(d, v) : pul(kratR(d, v));
      return vysl(
        [
          { popis: `Rovina prochází osou ${V ? 'válce' : 'kužele'}. ${V ? 'Řez je obdélník: jedna strana je průměr podstavy, druhá výška.' : 'Řez je rovnoramenný trojúhelník: základna je průměr podstavy, výška je výška kužele.'}`, latex: `2 \\cdot ${texR(rr)} = ${texR(d)}` },
          { popis: 'Obsah řezu:', latex: V ? `${texR(d)} \\cdot ${texR(v)} = ${texR(S)}` : `\\frac{${texR(d)} \\cdot ${texR(v)}}{2} = ${texR(S)}` },
        ],
        V ? `\\text{${porovnejR(d, v) === 0 ? 'čtverec' : 'obdélník'} } ${cm(d)} \\times ${cm(v)}` : `\\text{trojúhelník: základna } ${cm(d)},\\ \\text{výška } ${cm(v)}`,
        [`osový řez ${V ? 'válce' : 'kužele'}, `, tit],
        O(T, 'osa'),
      );
    }
    case 'koule': {
      const [rr, x] = [cisloZ(z.r, 'poloměr r'), z.x?.trim() === '0' ? r(0) : cisloZ(z.x, 'vzdálenost roviny od středu')];
      if (porovnejR(x, rr) >= 0) throw new ChybaT('Vzdálenost roviny od středu musí být menší než poloměr, jinak rovina kouli neřízne.');
      const T: TelesoZ = { druh: 'koule', r: num(rr) };
      if (x.c === 0n) return vysl([{ popis: 'Rovina prochází středem koule. Řez je největší možný kruh, má stejný poloměr jako koule.' }], `\\text{kruh s poloměrem } ${cm(rr)}`, ['řez koule středem, ', `r = ${cm(rr)}`], O(T, 'vedle', 0));
      const q = minusR(kratR(rr, rr), kratR(x, x));
      const p = odm(q);
      return vysl(
        [{ popis: 'Každý řez koule je kruh. Poloměr koule, vzdálenost roviny od středu a poloměr řezu tvoří pravoúhlý trojúhelník, poloměr koule je přepona:', latex: `\\sqrt{${texR(rr)}^2 - ${texR(x)}^2} = \\sqrt{${texR(q)}} ${p.rel} ${p.tex}` }],
        `\\text{kruh s poloměrem } ${cm(p.v)}`,
        ['řez koule, ', `r = ${cm(rr)}`, ', rovina je od středu ', cm(x)],
        O(T, 'vedle', num(x)),
      );
    }
  }
}

// ---------------------------------------------------------------------------
// Zadání pro texty a kalkulačku

export type ZadaniPT =
  | { typ: 'pohledy'; plan: string; smery?: Smer[] }
  | { typ: 'pocet'; plan: string }
  /** výšky sloupců v nárysu a v bokorysu (oba zleva), „321“; půdorys jako „111/101“ */
  | { typ: 'minmax'; narys: string; bokorys: string; pudorys?: string; co?: 'min' | 'max' }
  | { typ: 'pohledyTelesa'; teleso: JmenoTelesa }
  | ({ typ: 'vrp' } & ZadaniVrp)
  | { typ: 'hloubka'; x: string; naopak?: boolean }
  | { typ: 'pocty'; teleso: 'hranol' | 'jehlan'; n: number }
  | ({ typ: 'sit' } & ZadaniSite)
  | ({ typ: 'rez' } & ZadaniRezu);

const vysky = (s: string, co: string): number[] => {
  const v = [...s.replace(/[\s,;]/g, '')].map(Number);
  if (!v.length || v.length > 4 || v.some((x) => !Number.isInteger(x) || x < 1 || x > 5)) throw new ChybaT(`Výšky pro ${co} zapiš jako číslice zleva doprava, třeba 312. Nejvýš čtyři sloupce, výšky 1 až 5.`);
  return v;
};

export function resPT(z: ZadaniPT): VysledekPT {
  switch (z.typ) {
    case 'pohledy':
      return pohledyPostup(prectiPlan(z.plan), z.smery);
    case 'pocet':
      return pocetPostup(prectiPlan(z.plan));
    case 'minmax':
      return minmaxPostup(vysky(z.narys, 'nárys'), vysky(z.bokorys, 'bokorys'), z.pudorys ? prectiPlan(z.pudorys, 1) : undefined, z.co);
    case 'pohledyTelesa':
      return pohledyTelesaPostup(z.teleso);
    case 'vrp':
      return vrpPostup(z);
    case 'hloubka':
      return hloubkaPostup(z.x, z.naopak);
    case 'pocty':
      return poctyPostup(z.teleso, z.n);
    case 'sit':
      return sitPostup(z);
    case 'rez':
      return rezPostup(z);
  }
}
export { neviditelnych };
