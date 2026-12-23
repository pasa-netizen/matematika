// Generátor příkladů k tématu 2.36 (sítě těles, nárys, půdorys a bokorys, volné rovnoběžné promítání,
// řezy). Úrovně odpovídají metodické podpoře RVP ZV 2025, MAT-MAT-003-ZV9-008:
//   Na začátku („Přiřadí k sobě těleso a jeho síť. Určí nárys, bokorys, půdorys základního tělesa.“):
//     těleso podle sítě, je to síť krychle?, tvar pohledu, těleso podle pohledů, výběr pohledu
//     na stavbu, počet krychlí;
//   Na cestě („Určí různé pohledy na mnohostěny. Načrtne základní tělesa ve volném rovnoběžném
//     promítání.“): kreslení pohledů, délka hloubkové hrany, chyba v obrázku, neviditelné hrany,
//     protější stěny v síti, chybné sítě hranolů a válce, počty stěn, hran a vrcholů;
//   Splněno („Určí síť běžného trojrozměrného tělesa. Určí řez běžným trojrozměrným tělesem.“):
//     tvar a rozměry řezu, rozměry sítě, nejmenší a největší stavba podle pohledů, tvrzení, slovní úlohy.
// Postupy a výsledky bere generátor vždy z knihovny promitani.ts, tvary řezů z mnohosten.ts.

import {
  boky, minmaxPostup, NAZEV_TELESA, neviditelnych, obvodKruhu, pocetPostup, pocty, poctyPostup, pohledyPostup, pohledyTelesaPostup, protejsi, resPT, rezPostup, rovinaRezu, sitPostup, TVARY, UKAZKY,
  type DruhRezu, type JmenoTelesa, type VadaSite, type VadaVrp, type VysledekPT,
} from './promitani.ts';
import { rez, teleso, type TelesoZ } from './mnohosten.ts';
import { pocetKrychli, pohledStavby, popisPohledu, sloupce, stejne, textMrize, vseVidet, vyskyBokorysu, vyskyNarysu, zrcadli, NAZEV_POHLEDU, type Mriz, type Plan, type RadaMrize, type Smer } from './pohledy.ts';
import { polyomina, sitKrychlePostup, slozSit, type ObrazekT } from './telesa.ts';
import { cm, ctyri, odpU, priklad, slovniP, t, vlastni, volba, vyberTyp, zamichej, type Gen, type Rng } from './generator-konstrukce.ts';
import { odpDelka } from './generator-mnoziny.ts';
import { rng } from './generator-zlomky.ts';
import { r, strR } from './mocniny-deseti.ts';
import { STUPEN, texU } from './uhly.ts';
import type { Odpoved, Priklad, ReseniZobrazeni, Uroven } from './priklad.ts';

const zaver = (s: string) => `\\text{${s}}`;
/** Postup z knihovny s jiným závěrem. */
const res = (v: VysledekPT, zaverTex = v.r.zaverTex): ReseniZobrazeni => ({ kroky: v.r.kroky, zadaniTex: '', zaverTex });
const odpC = (n: number): Odpoved => ({ typ: 'cislo', hodnota: n });

// ---------------------------------------------------------------------------
// Stavby

const JINE: Smer[] = ['narys', 'pudorys', 'bokorys'];
/** Náhodná stavba, na jejímž obrázku je vidět každý sloupec. */
export function nahodnaStavba(rr: Rng, o: { rad?: number; sloupcu?: number; max?: number; prazdne?: boolean } = {}): Plan {
  const [rad, sl, max] = [o.rad ?? rr.cislo(2, 3), o.sloupcu ?? rr.cislo(2, 3), o.max ?? 3];
  for (;;) {
    const p = Array.from({ length: rad }, () => Array.from({ length: sl }, () => (rr.dalsi() < 0.3 ? 0 : rr.cislo(1, max))));
    const plne = p.every((x) => x.some(Boolean)) && p[0].every((_, j) => p.some((x) => x[j]));
    const n = pocetKrychli(p);
    if (!plne || n < 4 || n > 13 || (o.prazdne && !p.flat().includes(0)) || Math.max(...p.flat()) < 2 || !vseVidet(p)) continue;
    return p;
  }
}
const kPopisu: Record<Smer, string> = { narys: 'nárys (pohled zepředu)', pudorys: 'půdorys (pohled shora)', bokorys: 'bokorys (pohled zprava)', bokorysZleva: 'bokorys zleva' };
const NAP: Record<Smer, string> = {
  narys: 'Postav se před stavbu. V každém sloupci hledej nejvyšší číslo.',
  pudorys: 'Dívej se shora. Kde stojí aspoň jedna krychle, tam je čtverec.',
  bokorys: 'Postav se napravo od stavby. Přední řadu máš po levé ruce.',
  bokorysZleva: 'Postav se nalevo od stavby.',
};

/** V zadání je jen obrázek stavby, postup proto začíná plánem. */
function pohledPodleStavby(p: Plan, s: Smer) {
  const v = pohledyPostup(p, [s]);
  return { ...v, r: { ...v.r, kroky: [{ popis: 'Zapiš si plán stavby, tedy kolik krychlí stojí na každém políčku. Zadní řada je v plánu nahoře, přední dole.', teleso: { plan: p } }, ...v.r.kroky] } };
}

const ktery: Gen = (rr, id, u) => {
  for (;;) {
    const p = nahodnaStavba(rr);
    const s = rr.vyber(JINE);
    const m = pohledStavby(p, s);
    const zmen = (): Mriz => {
      const v = s === 'bokorys' ? vyskyBokorysu(p) : vyskyNarysu(p);
      if (s === 'pudorys') {
        const q = m.map((x) => [...x]);
        const [i, j] = [rr.cislo(0, q.length - 1), rr.cislo(0, q[0].length - 1)];
        q[i][j] = 1 - q[i][j];
        return q;
      }
      const w = [...v];
      const i = rr.cislo(0, w.length - 1);
      w[i] = w[i] === 3 ? 2 : w[i] === 1 ? 2 : w[i] + rr.vyber([-1, 1]);
      return sloupce(w);
    };
    const kand = [zrcadli(m), ...JINE.filter((x) => x !== s).map((x) => pohledStavby(p, x)), zmen(), zmen(), zmen()];
    const jine: Mriz[] = [];
    for (const k of kand) if (jine.length < 3 && !stejne(k, m) && k.flat().some(Boolean) && !jine.some((x) => stejne(x, k))) jine.push(k);
    if (jine.length < 3) continue;
    const vse = zamichej(rr, [m, ...jine]);
    const i = vse.indexOf(m);
    const PIS = ['A', 'B', 'C', 'D'];
    const v = pohledPodleStavby(p, s);
    return priklad(id, u, res(v, zaver(`${PIS[i]} (${popisPohledu(p, s)})`)), `Na obrázku je stavba z krychlí. Kterým písmenem je označený její ${kPopisu[s]}?`, volba(PIS, PIS[i]), NAP[s], {
      obrazekTeleso: { stavba: { plan: p, sipky: true }, nabidka: vse.map((x): ObrazekT => ({ pohledy: { [s]: x, bezPopisku: true } })) },
    });
  }
};

const pocet: Gen = (rr, id, u) => {
  const p = nahodnaStavba(rr);
  const v = pocetPostup(p);
  const n = pocetKrychli(p);
  const kroky = [{ popis: 'Představ si stavbu shora a na každé políčko si napiš, kolik krychlí na něm stojí. Vznikne plán stavby.', teleso: { plan: p } }, ...v.r.kroky];
  return priklad(id, u, { kroky, zadaniTex: '', zaverTex: v.r.zaverTex }, 'Z kolika krychlí je stavba na obrázku? Všechny sloupce jsou vidět, pod každou krychlí stojí další až k podložce.', odpC(n), 'Projdi sloupce jeden po druhém. Nezapomeň na krychle, které jsou schované pod jinými.', { obrazekTeleso: { stavba: { plan: p, sipky: true } } });
};

const nakresli: Gen = (rr, id, u) => {
  const s = vyberTyp(rr, [['narys', 0.33], ['bokorys', 0.42], ['pudorys', 0.25]] as [Smer, number][]);
  const jenPlan = rr.dalsi() < 0.4;
  const p = nahodnaStavba(rr, { prazdne: s === 'pudorys' });
  const m = pohledStavby(p, s);
  const rady: RadaMrize[] = [];
  const rada = (x: Mriz, zprava: string) => {
    if (!stejne(x, m) && !rady.some((q) => stejne(q.vzor.split('/').map((y) => [...y].map(Number)), x))) rady.push({ vzor: textMrize(x), zprava });
  };
  rada(zrcadli(m), s === 'bokorys' ? 'Takhle vypadá stavba zleva. Zprava máš přední řadu po levé ruce, obrázek zrcadlově otoč.' : 'Máš to zrcadlově. Sloupce jdou zleva doprava stejně jako na stavbě.');
  if (s === 'pudorys') rada([...m].reverse(), 'Zaměnil/a jsi přední a zadní řadu. Přední řada je v půdorysu dole.');
  for (const j of JINE) if (j !== s) rada(pohledStavby(p, j), `To je ${NAZEV_POHLEDU[j]}. Hledáš ${kPopisu[s]}.`);
  const v = jenPlan ? pohledyPostup(p, [s]) : pohledPodleStavby(p, s);
  return priklad(id, u, res(v), `Nakresli ${kPopisu[s]} stavby ${jenPlan ? 'podle jejího plánu. Čísla říkají, kolik krychlí na políčku stojí' : 'na obrázku'}.`, { typ: 'mrizka', vzor: textMrize(m), sirka: 4, vyska: s === 'pudorys' ? Math.max(3, m.length) : 3, smer: s, tex: v.r.zaverTex, rady }, NAP[s], { obrazekTeleso: jenPlan ? { plan: p } : { stavba: { plan: p, sipky: true } } });
};

const minmax: Gen = (rr, id, u) => {
  for (;;) {
    const p = nahodnaStavba(rr, { rad: 2, sloupcu: rr.cislo(2, 3) });
    const [n, b] = [vyskyNarysu(p), vyskyBokorysu(p)];
    const pud = rr.dalsi() < 0.4 ? pohledStavby(p, 'pudorys') : undefined;
    const co = rr.dalsi() < 0.55 ? 'min' : 'max';
    const [mn, mx] = (['min', 'max'] as const).map((c) => Number(minmaxPostup(n, b, pud, c).r.zaverTex.split('= ')[1]));
    if (mn === mx) continue;
    const v = minmaxPostup(n, b, pud, co);
    return priklad(id, u, res(v), `Na obrázku ${pud ? 'je bokorys (zprava), nárys a půdorys' : 'je bokorys (zprava) a nárys'} stavby z krychlí. Kolik krychlí v ní může být ${co === 'min' ? 'nejméně' : 'nejvíc'}? Sloupce se nemusí dotýkat.`, odpC(co === 'min' ? mn : mx), 'Nakresli si prázdný plán a k němu připiš výšky z nárysu a z bokorysu.', { obrazekTeleso: v.obrazek });
  }
};

// ---------------------------------------------------------------------------
// Základní tělesa

const VSE = Object.keys(UKAZKY) as JmenoTelesa[];
const TVARY_VSE = ['čtverec', 'obdélník', 'trojúhelník', 'kruh', 'šestiúhelník'];
const pohledTeleso: Gen = (rr, id, u) => {
  const x = rr.vyber(VSE);
  if (rr.dalsi() < 0.55) {
    const i = rr.cislo(0, 2);
    const spr = TVARY[x][i];
    const v = pohledyTelesaPostup(x);
    return priklad(id, u, { kroky: [{ popis: v.r.kroky[i].popis }, { popis: 'Všechny tři pohledy:', teleso: { pohledyTelesa: { teleso: UKAZKY[x], smery: ['narys', 'pudorys', 'bokorys'] } } }], zadaniTex: '', zaverTex: zaver(spr) }, `Na obrázku je ${NAZEV_TELESA[x]}. Jaký tvar má ${[kPopisu.narys, kPopisu.pudorys, kPopisu.bokorys][i]}? Jde o obrys.`, ctyri(rr, spr, TVARY_VSE.filter((y) => !(spr === 'čtverec' && y === 'obdélník') && !(spr === 'obdélník' && y === 'čtverec'))), NAP[JINE[i]].split('.')[0] + '. Co uvidíš, když zmizí hloubka?', { obrazekTeleso: { rez: { teleso: UKAZKY[x] } } });
  }
  const [n, p, b] = TVARY[x];
  return priklad(id, u, vlastni([{ popis: `Nárys je ${n}, půdorys ${p} a bokorys ${b}.` }, { popis: 'Takové pohledy má:', teleso: { rez: { teleso: UKAZKY[x] } } }], zaver(NAZEV_TELESA[x])), 'Které těleso má tyto tři pohledy?', ctyri(rr, NAZEV_TELESA[x], VSE.map((y) => NAZEV_TELESA[y])), 'Půdorys prozradí podstavu. Podle nárysu poznáš, jestli se těleso nahoře zužuje.', { obrazekTeleso: { pohledyTelesa: { teleso: UKAZKY[x], smery: ['narys', 'pudorys', 'bokorys'] } } });
};

/** Náhodné rozměry, aby síť pokaždé vypadala trochu jinak. */
function nahodneTeleso(rr: Rng, x: JmenoTelesa): TelesoZ {
  const d = (a: number, b: number) => rr.cislo(a * 10, b * 10) / 10;
  switch (x) {
    case 'krychle':
      return { druh: 'kvadr', a: 2, b: 2, c: 2 };
    case 'kvadr':
      return { druh: 'kvadr', a: d(2.8, 4), b: d(1.6, 2.4), c: d(1, 1.4) + rr.vyber([0, 3.4]) };
    case 'hranol3':
      return { druh: 'hranol', n: 3, a: d(2, 3), v: d(3.4, 5) };
    case 'hranol6':
      return { druh: 'hranol', n: 6, a: d(1.2, 1.6), v: d(2.4, 4) };
    case 'jehlan':
      return { druh: 'jehlan', n: 4, a: d(2, 3), v: d(2.2, 3.8) };
    case 'valec':
      return { druh: 'valec', r: d(0.9, 1.3), v: d(2, 4) };
    case 'kuzel':
      return { druh: 'kuzel', r: d(1, 1.5), v: d(2.8, 4) };
    default:
      return UKAZKY[x];
  }
}
const CO_V_SITI: Record<string, string> = {
  krychle: 'V síti je šest shodných čtverců. Složí se z nich krychle.',
  kvadr: 'V síti je šest obdélníků, vždycky dva a dva shodné. Složí se z nich kvádr.',
  hranol3: 'V síti jsou dva shodné trojúhelníky (podstavy) a tři obdélníky (boční stěny). Je to trojboký hranol.',
  hranol6: 'V síti jsou dva shodné šestiúhelníky (podstavy) a šest obdélníků (boční stěny). Je to šestiboký hranol.',
  jehlan: 'V síti je čtverec (podstava) a čtyři trojúhelníky, které se sejdou ve vrcholu. Je to čtyřboký jehlan.',
  valec: 'V síti jsou dva shodné kruhy (podstavy) a obdélník (plášť). Je to válec.',
  kuzel: 'V síti je jeden kruh (podstava) a kruhová výseč (plášť). Je to kužel.',
};
const SE_SITI: JmenoTelesa[] = ['krychle', 'kvadr', 'hranol3', 'hranol6', 'jehlan', 'valec', 'kuzel'];
const telesoSit: Gen = (rr, id, u) => {
  const x = rr.vyber(SE_SITI);
  const z = nahodneTeleso(rr, x);
  if (rr.dalsi() < 0.6) return priklad(id, u, vlastni([{ popis: CO_V_SITI[x], teleso: { rez: { teleso: z } } }], zaver(NAZEV_TELESA[x])), 'Které těleso složíš z téhle sítě?', ctyri(rr, NAZEV_TELESA[x], SE_SITI.map((y) => NAZEV_TELESA[y])), 'Najdi podstavu nebo podstavy. Jaký mají tvar a kolik jich je?', { obrazekTeleso: { sit3: { teleso: z } } });
  // obráceně: těleso a čtyři sítě
  const jine = zamichej(rr, SE_SITI.filter((y) => y !== x)).slice(0, 3);
  const vse = zamichej(rr, [x, ...jine]);
  const PIS = ['A', 'B', 'C', 'D'];
  const i = vse.indexOf(x);
  return priklad(id, u, vlastni([{ popis: CO_V_SITI[x], teleso: { sit3: { teleso: z } } }], zaver(PIS[i])), `Na obrázku je ${NAZEV_TELESA[x]}. Která síť patří k tomuto tělesu?`, volba(PIS, PIS[i]), 'Jaké stěny má těleso a kolik jich je? Najdi síť se stejnými díly.', { obrazekTeleso: { rez: { teleso: z }, nabidka: vse.map((y): ObrazekT => ({ sit3: { teleso: y === x ? z : nahodneTeleso(rr, y) } })) } });
};

const SESTIMINA = polyomina(6);
const SITE = SESTIMINA.filter((x) => slozSit(x).jeSit);
/** Šestimina, u kterých není na první pohled poznat, že síť nejsou (nejvýš čtyři čtverce v řadě). */
const NESITE = SESTIMINA.filter((x) => !slozSit(x).jeSit && Math.max(...[0, 1].map((i) => Math.max(...x.map((b) => b[i])))) <= 4);
const sitKrychle: Gen = (rr, id, u) => {
  const b = rr.vyber(rr.dalsi() < 0.55 ? SITE : NESITE);
  const v = sitKrychlePostup(b);
  return priklad(id, u, { kroky: v.kroky, zadaniTex: '', zaverTex: v.zaverTex }, 'Dá se z těchto šesti čtverců složit krychle?', { typ: 'anoNe', ano: slozSit(b).jeSit }, 'Vyber jeden čtverec jako dno a ostatní v duchu přiklápěj. Nepřekryjí se některé dva?', { obrazekTeleso: { sitKrychle: { bunky: b, popisky: b.map((_, i) => String(i + 1)) } } });
};

const protejsiG: Gen = (rr, id, u) => {
  const b = rr.vyber(SITE);
  const cisla = zamichej(rr, [1, 2, 3, 4, 5, 6]);
  const i = rr.cislo(0, 5);
  const j = protejsi(b, i);
  const s = slozSit(b);
  return priklad(id, u, vlastni([{ popis: 'Slož si síť v duchu (nebo z papíru) a pojmenuj stěny. Proti sobě leží vždycky dno a víko, přední a zadní, levá a pravá stěna.', teleso: { sitKrychle: { bunky: b, popisky: s.steny.map((x, k) => `${cisla[k]}: ${x}`), zvyraznit: [i, j] } } }, { popis: `Čtverec ${cisla[i]} je stěna „${s.steny[i]}“, proti ní je „${s.steny[j]}“, tedy čtverec ${cisla[j]}.` }], `${cisla[j]}`), `Ze sítě na obrázku složíš krychli. Které číslo bude na stěně naproti číslu ${cisla[i]}?`, odpC(cisla[j]), 'Protější stěny spolu v síti nikdy nesousedí. V rovném pásu leží vždycky ob jeden čtverec.', { obrazekTeleso: { sitKrychle: { bunky: b, popisky: cisla.map(String) } } });
};

const PROC_VADA: Record<VadaSite, string> = {
  podstavy: 'Obě podstavy jsou na stejné straně pláště. Po složení by jedna strana zůstala otevřená a na druhé by se podstavy překryly.',
  chybi: '',
  navic: 'Jedna boční stěna je navíc.',
};
const sitVada: Gen = (rr, id, u) => {
  const x = rr.vyber(['hranol3', 'hranol6', 'valec', 'jehlan'] as JmenoTelesa[]);
  const z = nahodneTeleso(rr, x);
  const vada = rr.dalsi() < 0.4 ? undefined : rr.vyber<VadaSite>(x === 'valec' ? ['podstavy', 'podstavy', 'chybi'] : x === 'jehlan' ? ['chybi'] : ['podstavy', 'chybi', 'navic']);
  const n = 'n' in z ? z.n : 0;
  const PAD: Record<string, string> = { hranol3: 'trojbokého hranolu', hranol6: 'šestibokého hranolu', valec: 'válce', jehlan: 'čtyřbokého jehlanu' };
  const proc = !vada ? 'Počet a tvar dílů sedí a každá podstava je na svém místě.' : vada !== 'chybi' ? PROC_VADA[vada] : x === 'valec' ? 'Válec má dvě podstavy, jeden kruh chybí.' : `Boční stěny mají být ${n === 3 ? 'tři' : n === 4 ? 'čtyři' : 'šest'}, jedna chybí.`;
  return priklad(id, u, vlastni([{ popis: x === 'valec' ? 'Síť válce má dva kruhy a obdélník mezi nimi.' : x === 'jehlan' ? 'Síť čtyřbokého jehlanu má čtverec a čtyři trojúhelníky.' : `Síť ${PAD[x]} má dvě podstavy a tolik obdélníků, kolik má podstava stran.` }, { popis: proc, teleso: vada ? { sit3: { teleso: z } } : { rez: { teleso: z } } }], vada ? zaver('Ne, není to síť.') : zaver('Ano, je to síť.')), `Je na obrázku síť ${PAD[x]}?`, { typ: 'anoNe', ano: !vada }, 'Spočítej díly. Potom si představ skládání: kam se dostane která podstava?', { obrazekTeleso: { sit3: { teleso: z, vada } } });
};

const poctyG: Gen = (rr, id, u) => {
  const druh = rr.vyber(['hranol', 'jehlan'] as const);
  const n = rr.vyber([3, 4, 5, 6, 7, 8, 10]);
  const k = rr.cislo(0, 2);
  const v = poctyPostup(druh, n);
  const hod = Object.values(pocty(druh, n))[k];
  return priklad(id, u, { kroky: [v.r.kroky[0].popis.includes('Podstava') && k > 0 ? { popis: v.r.kroky[0].popis.split('. ')[0] + '.' } : v.r.kroky[0], ...(k > 0 ? [v.r.kroky[k]] : [])], zadaniTex: '', zaverTex: v.r.kroky[k].latex! }, `Kolik ${['stěn (i s podstavami)', 'hran', 'vrcholů'][k]} má ${boky(n)} ${druh}?`, odpC(hod), druh === 'hranol' ? 'Hranol má dvě shodné podstavy. Kolik stran má každá?' : 'Jehlan má jednu podstavu a nad ní vrchol.');
};

// ---------------------------------------------------------------------------
// Volné rovnoběžné promítání

const hloubka: Gen = (rr, id, u) => {
  const k = rr.cislo(0, 2);
  if (k === 0) {
    const a = rr.cislo(3, 12);
    const v = resPT({ typ: 'vrp', teleso: 'krychle', a: String(a) });
    const { o, tex } = odpDelka(a / 2, 'cm', [[a, 'To je skutečná délka. Hrany do hloubky se rýsují poloviční.'], [2 * a, 'Hloubka se zkracuje, ne prodlužuje.']]);
    return priklad(id, u, res(v, `${a} : 2 = ${tex}`), `Rýsuješ krychli s hranou $${cm(a)}$ ve volném rovnoběžném promítání. Jak dlouhé budou na obrázku hrany, které jdou dozadu?`, o, 'Které hrany mají skutečnou délku a které jsou zkrácené?');
  }
  const [a, b, c] = [rr.cislo(4, 10), rr.cislo(2, 9), rr.cislo(3, 9)];
  if (k === 1) {
    const v = resPT({ typ: 'vrp', teleso: 'kvadr', a: String(a), b: String(b), c: String(c) });
    const { o, tex } = odpDelka(b / 2, 'cm', [[b, 'To je skutečná hloubka. Na obrázku je poloviční.'], [a, 'Šířku kvádru vidíš zepředu ve skutečné velikosti. Hledáš hloubku.'], [a / 2, 'Zkrátil/a jsi šířku. Zkracuje se jen hloubka.'], [c, 'To je výška, ta se nezkracuje. Hledáš hloubku.'], [c / 2, 'Zkrátil/a jsi výšku. Zkracuje se jen hloubka.']]);
    return priklad(id, u, res(v, `${b} : 2 = ${tex}`), `Kvádr je široký $${cm(a)}$, hluboký $${cm(b)}$ a vysoký $${cm(c)}$. Rýsuješ ho ve volném rovnoběžném promítání. Jak dlouhé budou šikmé hrany na obrázku?`, o, 'Šikmo se rýsují hrany, které jdou do hloubky.');
  }
  const h = rr.cislo(3, 12) / 2;
  const v = resPT({ typ: 'hloubka', x: t(h), naopak: true });
  const { o, tex } = odpDelka(2 * h, 'cm', [[h, 'To je délka na obrázku. Skutečná hloubka je dvojnásobná.'], [h / 2, 'Na obrázku už zkrácená je. Skutečná hloubka musí být větší.']]);
  return priklad(id, u, res(v, `2 \\cdot ${t(h).replace(',', '{,}')} = ${tex}`), `Na obrázku kvádru ve volném rovnoběžném promítání jsou šikmé hrany dlouhé $${cm(h)}$. Jak hluboký je kvádr doopravdy?`, o, 'Hloubka se při rýsování zkracuje na polovinu.');
};

const CHYBY_VRP: Record<VadaVrp, string> = { delka: 'šikmé hrany mají být poloviční', uhel: 'šikmé hrany mají svírat úhel 45°', skryte: 'neviditelné hrany mají být čárkovaně', zadna: 'nic, obrázek je správně' };
const PROC_VRP: Record<VadaVrp, string> = {
  delka: 'Šikmé hrany jsou stejně dlouhé jako přední. Těleso proto vypadá moc hluboké, na obrázku mají mít polovinu skutečné délky.',
  uhel: 'Šikmé hrany jsou skoro vodorovné. S vodorovnou hranou mají svírat úhel $45^\\circ$, tedy polovinu pravého úhlu.',
  skryte: 'Všechny hrany jsou vytažené plně, takže nepoznáš, co je vpředu a co vzadu. Zakryté hrany patří čárkovaně.',
  zadna: 'Přední stěna je ve skutečné velikosti, šikmé hrany mají polovinu délky a úhel $45^\\circ$, zakryté hrany jsou čárkované.',
};
const chybaVrp: Gen = (rr, id, u) => {
  const vada = rr.vyber(['delka', 'uhel', 'skryte', 'zadna'] as VadaVrp[]);
  const T: TelesoZ = { druh: 'kvadr', a: 3, b: 3, c: 3 };
  return priklad(id, u, vlastni([{ popis: PROC_VRP[vada] }, { popis: 'Správný obrázek:', teleso: { vrp: { teleso: T } } }], zaver(CHYBY_VRP[vada])), 'Na obrázku má být krychle ve volném rovnoběžném promítání (šikmé hrany pod úhlem 45° v poloviční délce). Co je na něm špatně?', volba(Object.values(CHYBY_VRP), CHYBY_VRP[vada]), 'Zkontroluj postupně délku šikmých hran, jejich úhel a čárkované hrany.', { obrazekTeleso: { vrp: { teleso: T, vada } } });
};

const NEVID: [string, TelesoZ][] = [
  ['krychle', { druh: 'kvadr', a: 3, b: 3, c: 3 }],
  ['kvádr', { druh: 'kvadr', a: 4, b: 3, c: 2 }],
  ['čtyřboký jehlan', { druh: 'jehlan', n: 4, a: 3, v: 3.5 }],
  ['trojboký hranol (jednou boční stěnou dopředu)', { druh: 'hranol', n: 3, a: 3, v: 4 }],
  ['šestiboký hranol (jednou boční stěnou dopředu)', { druh: 'hranol', n: 6, a: 1.6, v: 3 }],
];
const neviditelne: Gen = (rr, id, u) => {
  const [jm, z] = rr.vyber(NEVID);
  const n = neviditelnych(z);
  const vsech = z.druh === 'kvadr' ? 12 : 'n' in z ? pocty(z.druh, z.n).hran : 0;
  const vidit = rr.dalsi() < 0.35;
  const f = z.druh === 'kvadr' ? 'Vidíš přední, pravou a horní stěnu.' : z.druh === 'jehlan' ? 'Vidíš přední a pravou stěnu.' : z.n === 3 ? 'Vidíš jen přední a horní stěnu, pravá stěna je otočená dozadu.' : 'Vidíš horní podstavu a boční stěny, které jsou vpředu a vpravo.';
  return priklad(id, u, vlastni([{ popis: `${f} Čárkovaná je každá hrana, která leží mezi dvěma stěnami, na které nevidíš.` }, { popis: `Čárkovaných hran je ${n}:`, teleso: { rez: { teleso: z } } }, ...(vidit ? [{ popis: `Všech hran je ${vsech}. Zbývají viditelné:`, latex: `${vsech} - ${n} = ${vsech - n}` }] : [])], vidit ? `${vsech} - ${n} = ${vsech - n}` : `${n}`), `Rýsuješ těleso ${jm} ve volném rovnoběžném promítání při pohledu zepředu, zprava a shora. Kolik hran bude ${vidit ? 'viditelných (plnou čarou)' : 'neviditelných (čárkovaně)'}?`, odpC(vidit ? vsech - n : n), 'Načrtni si těleso. Které stěny vidíš?');
};

// ---------------------------------------------------------------------------
// Řezy

const T_REZ: Record<string, [string, TelesoZ]> = {
  krychle: ['krychli', { druh: 'kvadr', a: 3, b: 3, c: 3 }],
  kvadr: ['kvádr', { druh: 'kvadr', a: 4, b: 2.6, c: 2.2 }],
  jehlan: ['pravidelný čtyřboký jehlan', UKAZKY.jehlan],
  valec: ['válec', { druh: 'valec', r: 1.4, v: 3.8 }],
  kuzel: ['kužel', UKAZKY.kuzel],
  koule: ['kouli', UKAZKY.koule],
};
/** těleso, řez, poloha roviny slovy, tvar řezu, proč */
export const REZY: [keyof typeof T_REZ, DruhRezu, string, string, string][] = [
  ['krychle', 'podstava', 'rovnoběžně s podstavou', 'čtverec', 'Řez rovnoběžný s podstavou je s ní shodný, a podstava krychle je čtverec.'],
  ['krychle', 'uhlopricka', 'svisle úhlopříčkou podstavy', 'obdélník', 'Dvě strany jsou hrany krychle, druhé dvě jsou úhlopříčky stěn a ty jsou delší. Všechny úhly jsou pravé, je to obdélník a ne čtverec.'],
  ['krychle', 'roh', 'třemi vrcholy, které sousedí s jedním společným vrcholem', 'trojúhelník', 'Rovina protne jen tři stěny, řez má tedy tři strany.'],
  ['krychle', 'sest', 'středy šesti hran', 'šestiúhelník', 'Rovina protne všech šest stěn a v každé vznikne jedna strana řezu.'],
  ['kvadr', 'uhlopricka', 'svisle úhlopříčkou podstavy', 'obdélník', 'Dvě strany jsou svislé hrany kvádru, druhé dvě úhlopříčky podstav.'],
  ['jehlan', 'podstava', 'rovnoběžně s podstavou', 'čtverec', 'Řez rovnoběžný s podstavou má tvar podstavy, jen je menší.'],
  ['jehlan', 'osa', 'svisle vrcholem', 'trojúhelník', 'Řez vede vrcholem a podstavou, vznikne trojúhelník.'],
  ['jehlan', 'uhlopricka', 'svisle vrcholem a úhlopříčkou podstavy', 'trojúhelník', 'Dvě strany jsou boční hrany jehlanu, třetí je úhlopříčka podstavy.'],
  ['jehlan', 'vedle', 'svisle, rovnoběžně s přední hranou podstavy, ale mimo vrchol', 'lichoběžník', 'Dolní a horní strana řezu jsou rovnoběžné, šikmé strany leží v bočních stěnách.'],
  ['valec', 'podstava', 'rovnoběžně s podstavou', 'kruh', 'Řez rovnoběžný s podstavou je s ní shodný.'],
  ['valec', 'osa', 'svisle osou válce', 'obdélník', 'Dvě strany jsou průměry podstav, druhé dvě jsou výšky válce.'],
  ['valec', 'sikma', 'šikmo tak, že neprotne podstavy', 'elipsa', 'Šikmý řez pláštěm válce je protažený kruh, tedy elipsa.'],
  ['kuzel', 'podstava', 'rovnoběžně s podstavou', 'kruh', 'Řez rovnoběžný s podstavou je menší kruh.'],
  ['kuzel', 'osa', 'svisle osou kužele', 'trojúhelník', 'Dvě strany jsou strany kužele, třetí je průměr podstavy.'],
  ['kuzel', 'sikma', 'mírně šikmo tak, že neprotne podstavu', 'elipsa', 'Rovina protne plášť dokola, ale na jedné straně výš. Vznikne elipsa.'],
  ['koule', 'vedle', 'mimo střed', 'kruh', 'Každý řez koule je kruh, čím blíž ke středu, tím větší.'],
];
const TVARY_REZU = ['čtverec', 'obdélník', 'trojúhelník', 'kruh', 'elipsa', 'šestiúhelník', 'lichoběžník'];
const rezTvar: Gen = (rr, id, u) => {
  const [x, d, text, tvar, proc] = rr.vyber(REZY);
  const [jm, z] = T_REZ[x];
  const rov = rovinaRezu(z, d, z.druh === 'koule' ? 0.5 * z.r : 0);
  const jine = TVARY_REZU.filter((y) => !(tvar === 'lichoběžník' && ['čtverec', 'obdélník'].includes(y)));
  return priklad(id, u, vlastni([{ popis: proc, teleso: { rez: { teleso: z, rovina: rov, tvar: true } } }], zaver(tvar)), `Rovina rozřízne ${jm} ${text}. Jaký tvar má řez?`, ctyri(rr, tvar, jine), 'Kolik stěn rovina protne? Každá protnutá stěna dá jednu stranu řezu, oblý plášť dá oblouk.', { obrazekTeleso: { rez: { teleso: z, rovina: rov } } });
};

const TROJICE: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]];
const CM2 = 'cm²';
const plochaCm = (S: number, rady: [number, string][]): { oo: Odpoved; tex: string } => {
  const { o } = odpDelka(S, CM2, rady);
  const tex = `${S}\\ \\text{cm}^2`.replace('.', '{,}');
  return { oo: { ...o, tex } as Odpoved, tex };
};
const rezRozmer: Gen = (rr, id, u) => {
  const k = rr.cislo(0, 5);
  if (k === 0 || k === 1) {
    const V = k === 0;
    const [rp, v] = [rr.cislo(2, 8), rr.cislo(5, 14)];
    const S = V ? 2 * rp * v : rp * v;
    const p = rezPostup({ teleso: V ? 'valec' : 'kuzel', r: String(rp), v: String(v), rez: 'osa' });
    const { tex, oo } = plochaCm(S, V ? [[rp * v, 'Vodorovná strana řezu je průměr podstavy, ne poloměr.']] : [[2 * rp * v, 'To je obsah obdélníku. Řez kužele je trojúhelník, vyděl ještě dvěma.'], [(rp * v) / 2, 'Základna trojúhelníku je průměr podstavy, ne poloměr.']]);
    return priklad(id, u, res(p, `${p.r.kroky[1].latex!}\\ \\Rightarrow\\ S = ${tex}`), `${V ? 'Válec' : 'Kužel'} má poloměr podstavy $${cm(rp)}$ a výšku $${cm(v)}$. Jaký obsah má jeho osový řez?`, oo, `Jaký tvar má řez, který prochází osou? Jak dlouhá je jeho vodorovná strana?`);
  }
  if (k === 2) {
    const [a, b, e] = rr.vyber(TROJICE);
    const c = rr.cislo(5, 12);
    const p = rezPostup({ teleso: 'kvadr', a: String(b), b: String(a), c: String(c), rez: 'uhlopricka' });
    const { tex, oo } = plochaCm(e * c, [[a * c, 'To je obsah boční stěny. Vodorovná strana řezu je úhlopříčka podstavy.'], [b * c, 'To je obsah přední stěny. Vodorovná strana řezu je úhlopříčka podstavy.'], [(a + b) * c, 'Úhlopříčku nezískáš sečtením stran, použij Pythagorovu větu.']]);
    return priklad(id, u, { kroky: [...p.r.kroky, { popis: 'Obsah řezu:', latex: `${e} \\cdot ${c} = ${e * c}` }], zadaniTex: '', zaverTex: `S = ${e} \\cdot ${c} = ${tex}` }, `Kvádr má podstavu $${b}\\ \\text{cm} \\times ${a}\\ \\text{cm}$ a výšku $${cm(c)}$. Rozřízneš ho svisle podél úhlopříčky podstavy. Jaký obsah má řez?`, oo, 'Řez je obdélník. Jedna strana je výška kvádru, druhá úhlopříčka podstavy.', { obrazekTeleso: { rez: { teleso: { druh: 'kvadr', a: b, b: a, c }, rovina: rovinaRezu({ druh: 'kvadr', a: b, b: a, c }, 'uhlopricka') } } });
  }
  if (k === 3) {
    const [x0, y0, R] = rr.vyber(TROJICE);
    const [x, y] = rr.dalsi() < 0.5 ? [x0, y0] : [y0, x0];
    const p = rezPostup({ teleso: 'koule', r: String(R), x: String(x), rez: 'vedle' });
    const { o, tex } = odpDelka(y, 'cm', [[R - x, 'Poloměry se neodečítají. Najdi pravoúhlý trojúhelník a použij Pythagorovu větu.'], [2 * y, 'To je průměr řezu. Ptáme se na poloměr.'], [R, 'Tak velký je řez jen tehdy, když rovina prochází středem.']]);
    return priklad(id, u, res(p, `\\sqrt{${R}^2 - ${x}^2} = ${tex}`), `Koule má poloměr $${cm(R)}$. Rovina ji řízne ve vzdálenosti $${cm(x)}$ od středu. Jaký poloměr má řez?`, o, 'Poloměr koule, vzdálenost roviny a poloměr řezu tvoří pravoúhlý trojúhelník. Co je přepona?');
  }
  if (k === 4) {
    const J = rr.dalsi() < 0.5;
    const [a, v] = [rr.cislo(4, 15), rr.cislo(5, 16)];
    const p = rezPostup(J ? { teleso: 'jehlan', a: String(a), v: String(v), rez: 'podstava' } : { teleso: 'kuzel', r: String(a), v: String(v), rez: 'podstava' });
    const { o, tex } = odpDelka(a / 2, 'cm', [[a, 'Stejně velký je řez jen u hranolu a válce. Tady se těleso nahoru zužuje.'], [v / 2, 'Tak vysoko je řez. Ptáme se na jeho velikost.']]);
    return priklad(id, u, res(p, `${a} : 2 = ${tex}`), J ? `Pravidelný čtyřboký jehlan má podstavnou hranu $${cm(a)}$ a výšku $${cm(v)}$. Rozřízneš ho v polovině výšky rovnoběžně s podstavou. Jak dlouhá je strana řezu?` : `Kužel má poloměr podstavy $${cm(a)}$ a výšku $${cm(v)}$. Rozřízneš ho v polovině výšky rovnoběžně s podstavou. Jaký poloměr má řez?`, o, 'Těleso se k vrcholu rovnoměrně zužuje. Jak je široké v polovině cesty?');
  }
  const a = rr.cislo(3, 12);
  const d = rr.vyber(['uhlopricka', 'roh'] as const);
  const p = rezPostup({ teleso: 'krychle', a: String(a), rez: d });
  const x = Math.round(a * Math.SQRT2 * 10) / 10;
  const { o, tex } = odpDelka(x, 'cm', [[a, 'To je hrana krychle. Hledaná strana je úhlopříčka stěny, a ta je delší.'], [2 * a, 'Úhlopříčka není součet dvou hran, použij Pythagorovu větu.']]);
  if (o.typ === 'velicina') o.tolerance = '0.1';
  return priklad(id, u, res(p, `\\sqrt{${a}^2 + ${a}^2} \\doteq ${tex}`), d === 'roh' ? `Krychle má hranu $${cm(a)}$. Rovina prochází třemi vrcholy, které sousedí s jedním společným vrcholem. Jak dlouhá je strana řezu? Zaokrouhli na desetiny.` : `Krychle má hranu $${cm(a)}$. Rozřízneš ji svisle podél úhlopříčky podstavy. Jak dlouhá je delší strana řezu? Zaokrouhli na desetiny.`, o, 'Hledaná strana je úhlopříčka stěny krychle.', { obrazekTeleso: { rez: { teleso: { druh: 'kvadr', a: 3, b: 3, c: 3 }, rovina: rovinaRezu({ druh: 'kvadr', a: 3, b: 3, c: 3 }, d) } } });
};

const VYSECE: [number, number, number][] = [];
for (let s = 4; s <= 24; s++) for (let q = 2; q < s; q++) if ((360 * q) % s === 0 && (360 * q) / s <= 170 && (360 * q) / s >= 60) VYSECE.push([q, s, (360 * q) / s]);
const odpKruh = (rp: number, jednotka = 'cm') => {
  const x = Number(strR(obvodKruhu(r(rp * 2, 2))));
  const { o, tex } = odpDelka(x, jednotka, [[Math.round(31.4 * rp) / 10, 'Chybí násobení dvěma: $o = 2 \\pi r$.'.replace(/\$/g, '').replace('\\pi', 'π')], [2 * rp, 'To je průměr. Plášť se ale namotá dokola kolem podstavy.'], [Math.round(31.4 * rp * rp) / 10, 'To je obsah podstavy. Délka pláště je obvod podstavy.']].filter(([y]) => Math.abs((y as number) - x) > 0.2) as [number, string][]);
  if (o.typ === 'velicina') o.tolerance = '0.1';
  return { o, tex, x };
};
const sitRozmer: Gen = (rr, id, u) => {
  const k = rr.cislo(0, 2);
  if (k === 0) {
    const [rp, v] = [rr.cislo(2, 12), rr.cislo(5, 25)];
    const p = sitPostup({ teleso: 'valec', r: String(rp), v: String(v) });
    const { o, tex } = odpKruh(rp);
    return priklad(id, u, res(p, `2 \\cdot 3{,}14 \\cdot ${rp} \\doteq ${tex}`), `V síti válce s poloměrem podstavy $${cm(rp)}$ a výškou $${cm(v)}$ je plášť obdélník. Jedna jeho strana měří $${cm(v)}$. Jak dlouhá je druhá? Počítej s $\\pi \\doteq 3{,}14$ a zaokrouhli na desetiny.`, o, 'Druhá strana se při skládání namotá na okraj podstavy.');
  }
  if (k === 1) {
    const [q, s, uh] = rr.vyber(VYSECE);
    const p = sitPostup({ teleso: 'kuzel', r: String(q), s: String(s) });
    return priklad(id, u, res(p, `360^\\circ \\cdot \\frac{${q}}{${s}} = ${texU(uh * STUPEN)}`), `Kužel má poloměr podstavy $${cm(q)}$ a stranu $s = ${cm(s)}$. Jeho plášť je v síti kruhová výseč. Jaký má středový úhel?`, odpU(uh * STUPEN, [{ s: (360 - uh) * STUPEN, zprava: 'To je úhel zbytku kruhu, který odstřihneš.' }]), 'Jakou částí celého kruhu s poloměrem s je výseč? Porovnej délky kružnic.');
  }
  const n = rr.vyber([3, 5, 6, 8]);
  const [a, v] = [rr.cislo(2, 9), rr.cislo(5, 15)];
  const p = sitPostup({ teleso: 'hranol', n, a: String(a), v: String(v) });
  const { o, tex } = odpDelka(n * a, 'cm', [[(n + 2) * a, 'Podstavy do pásu nepatří, jen boční stěny.'], [n * v, 'Pás je dlouhý jako obvod podstavy, výška je jeho druhý rozměr.'], [a, 'To je šířka jedné boční stěny. Celý pás jich má víc.']]);
  return priklad(id, u, res(p, `${n} \\cdot ${a} = ${tex}`), `Pravidelný ${boky(n)} hranol má podstavnou hranu $${cm(a)}$ a výšku $${cm(v)}$. Boční stěny narýsuješ v síti vedle sebe do jednoho pásu. Jak bude pás dlouhý?`, o, 'Pás se při skládání ovine kolem podstavy.');
};

export const TVRZENI: [string, boolean, string][] = [
  ['Řez koule rovinou je vždycky kruh.', true, 'Ať kouli rozřízneš kdekoli, řez je kruh. Největší je, když rovina prochází středem.'],
  ['Krychli jde rozříznout rovinou tak, že řez je šestiúhelník.', true, 'Stačí vést rovinu středy šesti hran, protne všech šest stěn.'],
  ['Krychli jde rozříznout rovinou tak, že řez je sedmiúhelník.', false, 'Krychle má jen šest stěn a každá dá řezu nejvýš jednu stranu.'],
  ['Řez válce může být obdélník.', true, 'Stačí válec rozříznout rovinou rovnoběžnou s osou.'],
  ['Řez kužele může být obdélník.', false, 'Svislý řez vrcholem je trojúhelník, ostatní řezy mají oblou hranici.'],
  ['Dvě stavby z krychlí se stejným nárysem, půdorysem i bokorysem mají vždycky stejně krychlí.', false, 'Třeba stavby s plány 22/22 (8 krychlí) a 21/12 (6 krychlí) mají všechny tři pohledy stejné.'],
  ['Rovnoběžné hrany jsou i ve volném rovnoběžném promítání rovnoběžné.', true, 'Rovnoběžnost se při tomhle promítání zachovává, proto se tak jmenuje.'],
  ['Ve volném rovnoběžném promítání mají všechny hrany krychle na obrázku stejnou délku.', false, 'Hrany, které jdou do hloubky, se kreslí poloviční.'],
  ['Ve volném rovnoběžném promítání se každý pravý úhel zobrazí jako pravý.', false, 'Pravé zůstanou jen úhly v přední a zadní stěně. V boční stěně a v podstavě se zkreslí.'],
  ['Nárys a půdorys téhož tělesa jsou stejně široké.', true, 'V obou pohledech vidíš šířku tělesa, liší se jen druhý rozměr.'],
  ['Krychle má jen jednu síť.', false, 'Krychle má 11 různých sítí.'],
  ['Nárys válce může být kruh.', true, 'Stačí válec položit tak, aby jeho podstava mířila na tebe.'],
  ['Řez jehlanu rovinou rovnoběžnou s podstavou má stejný tvar jako podstava.', true, 'Má stejný tvar, jen je menší.'],
  ['V síti hranolu je tolik útvarů, kolik má hranol stěn.', true, 'Každá stěna je v síti právě jednou.'],
  ['Plášť kužele rozvinutý do roviny je trojúhelník.', false, 'Je to kruhová výseč. Všechny body okraje podstavy jsou od vrcholu stejně daleko.'],
];
const tvrzeni: Gen = (rr, id, u) => {
  const [text, ano, proc] = rr.vyber(TVRZENI);
  return priklad(id, u, vlastni([{ popis: proc }], ano ? '\\text{Ano}' : '\\text{Ne}'), `Platí toto tvrzení? ${text}`, { typ: 'anoNe', ano }, 'Načrtni si těleso a zkus najít příklad, kdy tvrzení neplatí.');
};

// ---------------------------------------------------------------------------
// Slovní úlohy

const uvodem = (v: ReseniZobrazeni, popis: string): ReseniZobrazeni => ({ ...v, kroky: [{ popis }, ...v.kroky] });

const SLOVNI: Gen[] = [
  // etiketa na plechovku
  (rr, id, u) => {
    const [rp, v] = [rr.cislo(3, 9), rr.cislo(8, 16)];
    const { o, tex } = odpKruh(rp);
    const p = sitPostup({ teleso: 'valec', r: String(rp), v: String(v) });
    return slovniP(id, u, `Plechovka má tvar válce s průměrem ${2 * rp} cm a výškou ${v} cm. Papírová etiketa ji obepíná kolem dokola bez překrytí. Jak dlouhá je etiketa, když ji sundáš a narovnáš? Počítej s π ≐ 3,14 a zaokrouhli na desetiny.`, vlastni([{ popis: 'Etiketa je plášť válce, po narovnání obdélník. Zadaný je průměr, vypočítej poloměr:', latex: `${2 * rp} : 2 = ${rp}` }, { popis: p.r.kroky[1].popis.replace('Plášť rozstřihni svisle a narovnej. Vznikne obdélník. ', ''), latex: p.r.kroky[1].latex }], `2 \\cdot 3{,}14 \\cdot ${rp} \\doteq ${tex}`), o, 'Etiketa obepíná podstavu. Jak dlouhá je kružnice?', { jednotka: 'cm' });
  },
  // skříň v měřítku
  (rr, id, u) => {
    const [a, b, c] = [rr.cislo(8, 18) * 10, rr.cislo(3, 8) * 10, rr.cislo(16, 22) * 10];
    const { o, tex } = odpDelka(b / 20, 'cm', [[b / 10, 'Tolik je hloubka v měřítku. Ve volném rovnoběžném promítání ji ještě zkrať na polovinu.'], [b / 2, 'Nezapomeň na měřítko, 10 cm ve skutečnosti je 1 cm na papíru.'], [a / 10, 'To je šířka skříně. Šikmé hrany ukazují hloubku.']]);
    return slovniP(id, u, `Skříň je široká ${a} cm, hluboká ${b} cm a vysoká ${c} cm. Kreslíš ji ve volném rovnoběžném promítání tak, že 10 cm ve skutečnosti je 1 cm na papíru. Jak dlouhé budou na papíru šikmé hrany?`, vlastni([{ popis: 'Šikmé hrany ukazují hloubku. Zmenši ji podle měřítka:', latex: `${b} : 10 = ${b / 10}` }, { popis: 'Hloubka se rýsuje v poloviční délce:', latex: `${b / 10} : 2 = ${t(b / 20).replace(',', '{,}')}` }], `${b / 10} : 2 = ${tex}`), o, 'Nejdřív přepočítej hloubku podle měřítka, potom ji zkrať.', { jednotka: 'cm' });
  },
  // klín ze dřeva
  (rr, id, u) => {
    const [a, b, e] = rr.vyber(TROJICE);
    const c = rr.cislo(2, 5) * 10;
    const { tex, oo } = plochaCm(e * c, [[b * c, 'To je obsah jedné stěny trámu. Řez vede úhlopříčkou průřezu.'], [(a + b) * c, 'Úhlopříčka není součet stran, použij Pythagorovu větu.']]);
    return slovniP(id, u, `Trámek má průřez ${b} cm × ${a} cm a délku ${c} cm. Truhlář ho rozřízne podélně úhlopříčkou průřezu na dva klíny. Jaký obsah má plocha řezu na jednom klínu?`, vlastni([{ popis: 'Řez je obdélník. Jedna strana je délka trámku, druhá úhlopříčka průřezu.' }, { popis: 'Úhlopříčku vypočítej Pythagorovou větou:', latex: `\\sqrt{${a}^2 + ${b}^2} = \\sqrt{${a * a + b * b}} = ${e}` }, { popis: 'Obsah řezu:', latex: `${e} \\cdot ${c} = ${e * c}` }], `S = ${e} \\cdot ${c} = ${tex}`), oo, 'Načrtni si průřez trámku a jeho úhlopříčku.', { jednotka: CM2 });
  },
  // půlka polena
  (rr, id, u) => {
    const [d, v] = [rr.cislo(6, 15) * 2, rr.cislo(5, 10) * 5];
    const p = rezPostup({ teleso: 'valec', r: String(d / 2), v: String(v), rez: 'osa' });
    const { tex, oo } = plochaCm(d * v, [[(d * v) / 2, 'Vodorovná strana řezu je celý průměr polena.']]);
    return slovniP(id, u, `Poleno tvaru válce má průměr ${d} cm a délku ${v} cm. Rozštípneš ho přesně osou na dvě poloviny. Jaký obsah má rovná plocha, která na jedné polovině vznikne?`, vlastni([{ popis: 'Řez osou válce je obdélník. Jedna strana je průměr polena, druhá jeho délka.', teleso: p.obrazek }, { popis: 'Obsah řezu:', latex: `${d} \\cdot ${v} = ${d * v}` }], `S = ${d} \\cdot ${v} = ${tex}`), oo, 'Jaký tvar má řez válce, který prochází osou?', { jednotka: CM2 });
  },
  // meloun
  (rr, id, u) => {
    const [x, y, R] = rr.vyber(TROJICE.filter((q) => q[2] >= 10));
    const p = rezPostup({ teleso: 'koule', r: String(R), x: String(x), rez: 'vedle' });
    const { o, tex } = odpDelka(2 * y, 'cm', [[y, 'To je poloměr řezu. Ptáme se na průměr.'], [2 * (R - x), 'Poloměry se neodečítají, použij Pythagorovu větu.']]);
    return slovniP(id, u, `Meloun má tvar koule s poloměrem ${R} cm. Rozřízneš ho rovným řezem ve vzdálenosti ${x} cm od středu. Jaký průměr má kruh, který na řezu uvidíš?`, vlastni([...p.r.kroky, { popis: 'Průměr řezu je dvojnásobek poloměru:', latex: `2 \\cdot ${y} = ${2 * y}` }], `2 \\cdot ${y} = ${tex}`), o, 'Nejdřív najdi poloměr řezu. Pomůže pravoúhlý trojúhelník s přeponou, kterou je poloměr melounu.', { jednotka: 'cm' });
  },
  // dvě fotky stavby
  (rr, id, u) => {
    for (;;) {
      const p = nahodnaStavba(rr, { rad: 2, sloupcu: 3 });
      const v = minmaxPostup(vyskyNarysu(p), vyskyBokorysu(p), undefined, 'min');
      const mx = Number(minmaxPostup(vyskyNarysu(p), vyskyBokorysu(p), undefined, 'max').r.zaverTex.split('= ')[1]);
      const mn = Number(v.r.zaverTex.split('= ')[1]);
      if (mn === mx) continue;
      const max = rr.dalsi() < 0.4;
      const w = max ? minmaxPostup(vyskyNarysu(p), vyskyBokorysu(p), undefined, 'max') : v;
      return slovniP(id, u, `Klára postavila stavbu ze stejných krychlí a vyfotila ji jednou přesně zepředu a jednou přesně zprava. Na obrázku jsou obě fotky: bokorys vlevo a nárys vpravo. Kolik krychlí mohla použít ${max ? 'nejvíc' : 'nejméně'}? Sloupce se nemusí dotýkat.`, uvodem(res(w), 'Fotka zepředu je nárys, fotka zprava bokorys.'), odpC(max ? mx : mn), 'Nakresli si plán se dvěma řadami a třemi sloupci a připiš k němu výšky z fotek.', { obrazekTeleso: w.obrazek });
    }
  },
  // drátěný model
  (rr, id, u) => {
    const n = rr.vyber([3, 4, 5, 6]);
    const [a, v] = [rr.cislo(4, 10), rr.cislo(8, 20)];
    const H = rr.dalsi() < 0.6;
    const x = (H ? 2 : 1) * n * a + n * v;
    const { o, tex } = odpDelka(x, 'cm', H ? [[n * a + n * v, 'Hranol má dvě podstavy, započítej hrany obou.'], [2 * n * a, 'Chybí boční hrany.']] : [[2 * n * a + n * v, 'Jehlan má jen jednu podstavu.'], [n * a, 'Chybí boční hrany.']]);
    return slovniP(id, u, `Ze špejlí stavíš model hran tělesa ${H ? `„pravidelný ${boky(n)} hranol“ s podstavnou hranou ${a} cm a výškou` : `„pravidelný ${boky(n)} jehlan“ s podstavnou hranou ${a} cm a boční hranou`} ${v} cm. Kolik centimetrů špejlí potřebuješ?`, vlastni([{ popis: H ? 'Podstavy jsou dvě, dohromady mají hran:' : `Podstava má ${n} ${n < 5 ? 'hrany' : 'hran'}, jejich délka je:`, latex: H ? `2 \\cdot ${n} = ${2 * n}` : `${n} \\cdot ${a} = ${n * a}` }, ...(H ? [{ popis: 'Délka podstavných hran:', latex: `${2 * n} \\cdot ${a} = ${2 * n * a}` }] : []), { popis: `Bočních hran je ${n}, jejich délka je:`, latex: `${n} \\cdot ${v} = ${n * v}` }, { popis: 'Sečti:', latex: `${(H ? 2 : 1) * n * a} + ${n * v} = ${x}` }], `${(H ? 2 : 1) * n * a} + ${n * v} = ${tex}`), o, 'Kolik hran má podstava, kolik jich je bočních a kolik je podstav?', { jednotka: 'cm' });
  },
  // čepice
  (rr, id, u) => {
    const [q, s, uh] = rr.vyber(VYSECE.filter(([a, b]) => a >= 5 && b >= 12));
    const p = sitPostup({ teleso: 'kuzel', r: String(q), s: String(s) });
    return slovniP(id, u, `Papírová čepice má tvar kužele bez podstavy. Dole má poloměr ${q} cm a od okraje ke špičce měří ${s} cm. Vystřihneš ji jako výseč z kruhu s poloměrem ${s} cm. Jaký středový úhel má výseč mít? Na slepení nic nepřidávej.`, { ...res(p, `360^\\circ \\cdot \\frac{${q}}{${s}} = ${texU(uh * STUPEN)}`), kroky: p.r.kroky.slice(1).map(({ teleso: _, ...k }) => k) }, odpU(uh * STUPEN, [{ s: (360 - uh) * STUPEN, zprava: 'To je úhel zbytku kruhu, který odstřihneš.' }]), 'Oblouk výseče musí být stejně dlouhý jako dolní okraj čepice.');
  },
];
export const POCET_SLOVNICH = SLOVNI.length;
export const slovniUloha = (i: number, seed: number): Priklad => SLOVNI[i](rng(seed), `3-slovni-${seed}-${i}`, 3);

// ---------------------------------------------------------------------------

const TAB: Record<Uroven, [string, number, Gen][]> = {
  1: [
    ['telesoSit', 0.24, telesoSit],
    ['sitKrychle', 0.14, sitKrychle],
    ['pohledTeleso', 0.24, pohledTeleso],
    ['ktery', 0.22, ktery],
    ['pocet', 0.16, pocet],
  ],
  2: [
    ['nakresli', 0.32, nakresli],
    ['hloubka', 0.15, hloubka],
    ['chybaVrp', 0.1, chybaVrp],
    ['neviditelne', 0.09, neviditelne],
    ['protejsi', 0.12, protejsiG],
    ['sitVada', 0.12, sitVada],
    ['pocty', 0.1, poctyG],
  ],
  3: [
    ['rezTvar', 0.2, rezTvar],
    ['rezRozmer', 0.18, rezRozmer],
    ['sitRozmer', 0.14, sitRozmer],
    ['minmax', 0.15, minmax],
    ['tvrzeni', 0.12, tvrzeni],
    ['slovni', 0.21, (rr, id, u) => rr.vyber(SLOVNI)(rr, id, u)],
  ],
};

export const TYPY: Record<Uroven, string[]> = { 1: TAB[1].map((x) => x[0]), 2: TAB[2].map((x) => x[0]), 3: TAB[3].map((x) => x[0]) };

export function generuj(uroven: Uroven, seed: number, moznosti: { typ?: string } = {}): Priklad {
  const rr = rng(seed * 7919 + uroven * 104729);
  const tab = TAB[uroven];
  const typ = moznosti.typ && tab.some(([k]) => k === moznosti.typ) ? moznosti.typ : vyberTyp(rr, tab.map(([k, w]) => [k, w] as [string, number]));
  const p = tab.find(([k]) => k === typ)![2](rr, `${uroven}-${typ}-${seed}`, uroven);
  return p.odpoved.typ === 'velicina' ? { jednotka: p.odpoved.jednotka, ...p } : p;
}

/** Tvar řezu z geometrie (pro test tabulky REZY). */
export const tvarRezu = (x: string, d: DruhRezu) => {
  const z = T_REZ[x][1];
  return rez(teleso(z), rovinaRezu(z, d, z.druh === 'koule' ? 0.5 * z.r : 0))!.nazev;
};
