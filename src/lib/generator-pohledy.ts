// Generátor příkladů k tématu 2.36 (sítě, pohledy, volné rovnoběžné promítání, řezy těles).
// Úrovně podle metodické podpory RVP ZV 2025, MAT-MAT-003-ZV9-008:
//   Na začátku: přiřadí těleso k síti, pozná síť krychle, určí nárys, půdorys a bokorys základního tělesa;
//   Na cestě: pohledy na stavby z krychliček, těleso podle tří pohledů, protější stěny v síti, náčrt
//     ve volném rovnoběžném promítání, počty stěn, hran a vrcholů;
//   Splněno: síť hranolu, jehlanu, válce a kužele, rozměry pláště, řezy těles, nejvíc krychliček
//     podle dvou pohledů, tvrzení a slovní úlohy.
// Pohledy, sítě i řezy počítá knihovna pohledy.ts.

import {
  kresbaStavby, nacrtPostup, nazevRezu, nazevTelesa, nejvicKrychli, nejvicPostup, ODKUD, pocetKrychli, pocty, poctyPostup, POHLEDY, pohledyPostup, popisRoviny, protejsi, protejsiPostup, rezPostup, rovinaRezu, sitValcePostup, stavbaPostup, trojice, tvarPohledu, tx, vyskyBokorysu, vyskyNarysu, zVysek,
  type Bod, type JakRez, type Kresba, type Plan, type Pohled, type TelesoZ,
} from './pohledy.ts';
import { ctyri, priklad, slovniP, t, vlastni, volba, vyberTyp, zamichej, type Gen, type Rng } from './generator-konstrukce.ts';
import { rng } from './generator-zlomky.ts';
import { r, strR } from './mocniny-deseti.ts';
import { otoceni, polyomina, sitKrychlePostup, slozSit, type ObrazekT } from './telesa.ts';
import type { Odpoved, Priklad, RadaOdpovedi, Uroven } from './priklad.ts';

const velke = (s: string) => s[0].toUpperCase() + s.slice(1);
const cisloO = (n: number): Odpoved => ({ typ: 'cislo', hodnota: n });
/** Délka v dané jednotce s radami k typickým chybám. */
function delka(x: number, jednotka: string, rady: [number, string][] = []): { o: Odpoved; tex: string } {
  const h = (y: number) => strR(r(Math.round(y * 1000), 1000));
  const rd: RadaOdpovedi[] = rady.filter(([y], i) => y > 0 && Math.abs(y - x) > 1e-9 && rady.findIndex(([z]) => Math.abs(z - y) < 1e-9) === i).map(([y, zprava]) => ({ hodnota: h(y), zprava }));
  const tex = `${tx(x)}\\ \\text{${jednotka}}`;
  return { o: { typ: 'velicina', hodnota: h(x), jednotka, tex, rady: rd.length ? rd : undefined }, tex };
}

// ---------------------------------------------------------------------------
// Zásoba těles a staveb

const ZAKLADNI: TelesoZ[] = [
  { druh: 'krychle', a: 3 },
  { druh: 'kvadr', a: 4.5, b: 2.5, c: 2 },
  { druh: 'hranol', n: 3, r: 1.8, v: 3.4 },
  { druh: 'jehlan', n: 4, r: 2, v: 3.2 },
  { druh: 'valec', r: 1.3, v: 3.4 },
  { druh: 'kuzel', r: 1.5, v: 3.4 },
];
const DALSI: TelesoZ[] = [
  { druh: 'hranol', n: 5, r: 1.6, v: 3 },
  { druh: 'hranol', n: 6, r: 1.6, v: 3 },
  { druh: 'jehlan', n: 3, r: 1.8, v: 3 },
  { druh: 'jehlan', n: 5, r: 1.8, v: 3.2 },
  { druh: 'jehlan', n: 6, r: 1.8, v: 3.2 },
];
const LEZICI: TelesoZ[] = [
  { druh: 'hranol', n: 3, r: 1.8, v: 3.4, osa: 'y' },
  { druh: 'valec', r: 1.3, v: 3.4, osa: 'y' },
  { druh: 'valec', r: 1.3, v: 3.4, osa: 'x' },
];
/** Každá krychle je i kvádr: k jedné takové správné odpovědi druhou do nabídky nedávej. */
const jineNazvy = (z: TelesoZ, z2: TelesoZ[]) => z2.map(nazevTelesa).filter((x) => x !== nazevTelesa(z) && !(z.druh === 'krychle' && x === 'kvádr'));

const SITE = (polyomina(6) as Bod[][]).filter((b) => slozSit(b).jeSit);
const NESITE = (polyomina(6) as Bod[][]).filter((b) => !slozSit(b).jeSit);
/** Náhodně otočená síť očíslovaná shora dolů a zleva doprava. */
function natoc(rr: Rng, b: Bod[]): Bod[] {
  const q = rr.vyber(otoceni(b));
  const [x0, y0] = [Math.min(...q.map((p) => p[0])), Math.min(...q.map((p) => p[1]))];
  return q.map(([x, y]) => [x - x0, y - y0] as Bod).sort((p, s) => s[1] - p[1] || p[0] - s[0]);
}
const CISLA = ['1', '2', '3', '4', '5', '6'];

function plan(rr: Rng, sloupcu: number, rad: number, max: number, viditelny: boolean): Plan {
  for (;;) {
    const p = Array.from({ length: rad }, () => Array.from({ length: sloupcu }, () => rr.cislo(0, max)));
    if (viditelny) {
      // výšky rostou dozadu a doleva: žádná věž není schovaná za jinou
      p.forEach((row) => row.sort((a, b) => b - a));
      for (let x = 0; x < sloupcu; x++) {
        const s = p.map((row) => row[x]).sort((a, b) => b - a);
        s.forEach((v, i) => (p[i][x] = v));
      }
    }
    const [n, b] = [vyskyNarysu(p), vyskyBokorysu(p)];
    if (n.includes(0) || b.includes(0) || Math.max(...n) < 2) continue;
    return p;
  }
}

// ---------------------------------------------------------------------------
// Úroveň 1

const SITE_POPIS: Record<string, string> = { krychle: 'Šest stejných čtverců tvoří síť krychle.', kvádr: 'Šest obdélníků, vždy dva a dva stejné, tvoří síť kvádru.', válec: 'Dva stejné kruhy jsou podstavy a obdélník je rozvinutý plášť. Je to válec.', kužel: 'Jeden kruh je podstava a kruhová výseč je rozvinutý plášť. Je to kužel.' };
function popisSite(z: TelesoZ): string {
  if (z.druh !== 'hranol' && z.druh !== 'jehlan') return SITE_POPIS[nazevTelesa(z)];
  const n = z.n;
  const POD: Record<number, [string, string]> = { 3: ['trojúhelník', 'trojúhelníky'], 4: ['čtverec', 'čtverce'], 5: ['pětiúhelník', 'pětiúhelníky'], 6: ['šestiúhelník', 'šestiúhelníky'] };
  return z.druh === 'hranol' ? `Dva stejné ${POD[n][1]} jsou podstavy a obdélníky (je jich ${n}) jsou boční stěny. Je to ${nazevTelesa(z)}.` : `Jedna podstava je ${POD[n][0]}, trojúhelníky, které se sejdou ve vrcholu (je jich ${n}), jsou boční stěny. Je to ${nazevTelesa(z)}.`;
}
const NAP_SIT = 'Najdi podstavy. Jsou dvě stejné, nebo je jen jedna? Jaký tvar mají ostatní části?';
const sitTelesa: Gen = (rr, id, u) => {
  const z = rr.vyber(ZAKLADNI);
  const s = nazevTelesa(z);
  return priklad(id, u, vlastni([{ popis: popisSite(z) }], `\\text{${s}}`), 'Které těleso složíš z této sítě?', ctyri(rr, s, jineNazvy(z, ZAKLADNI)), NAP_SIT, { obrazekTeleso: { sitTelesa: { z } } });
};

const jeSit: Gen = (rr, id, u) => {
  const ano = rr.dalsi() < 0.5;
  const b = natoc(rr, rr.vyber(ano ? SITE : NESITE));
  return priklad(id, u, sitKrychlePostup(b), 'Dá se z těchto šesti čtverců složit krychle?', { typ: 'anoNe', ano }, 'Jeden čtverec nech ležet jako dno a ostatní v duchu přiklápěj. Nesmí se žádné dva překrýt.', { obrazekTeleso: { sitKrychle: { bunky: b, popisky: CISLA } } });
};

const TVARY = ['čtverec', 'obdélník', 'trojúhelník', 'kruh'];
const pohledTelesa: Gen = (rr, id, u) => {
  const z = rr.vyber([...ZAKLADNI, ...LEZICI, { druh: 'koule', r: 1.6 } as TelesoZ]);
  const p = rr.vyber(POHLEDY);
  const s = tvarPohledu(z, p);
  const x = pohledyPostup(z);
  const lezi = 'osa' in z && z.osa;
  return priklad(id, u, { ...x, kroky: [x.kroky[POHLEDY.indexOf(p)]], zaverTex: `\\text{${s}}` }, `Na obrázku ${lezi ? `leží ${nazevTelesa(z)}` : `je ${nazevTelesa(z)}`}. Jaký tvar má ${z.druh === 'krychle' || z.druh === 'koule' ? 'její' : 'jeho'} ${p}, tedy pohled ${ODKUD[p]}?`, volba(TVARY, s), `Představ si, že se na těleso díváš přesně ${ODKUD[p]} a vidíš jen plochý obrys.`, { obrazekTeleso: { mesh: { z, smery: z.druh !== 'koule' } } });
};

const nazvy: Gen = (rr, id, u) => {
  const p = rr.vyber(POHLEDY);
  const z = p === 'bokorys' ? 'z boku' : ODKUD[p];
  const POM: Record<Pohled, string> = { nárys: 'Nárys je pohled zepředu.', půdorys: 'Půdorys je pohled shora. Takhle se kreslí třeba plán bytu.', bokorys: 'Bokorys je pohled z boku.' };
  return rr.dalsi() < 0.5
    ? priklad(id, u, vlastni([{ popis: POM[p] }], `\\text{${p}}`), `Jak se jmenuje pohled na těleso ${z}?`, volba(POHLEDY, p), 'Slovo půdorys zná každý, kdo viděl plán bytu. Bokorys má pohled v názvu.')
    : priklad(id, u, vlastni([{ popis: POM[p] }], `\\text{${z}}`), `Odkud se na těleso díváš, když kreslíš ${p}?`, volba(['zepředu', 'shora', 'z boku'], z), 'Bokorys má směr pohledu v názvu a půdorys se používá pro plány bytů.');
};

const pocetKostek: Gen = (rr, id, u) => {
  const p = plan(rr, 3, 2, 3, true);
  const n = pocetKrychli(p);
  return priklad(id, u, vlastni([{ popis: 'Zapiš do plánu, kolik krychliček stojí na každém políčku. Počítej i ty, které jsou schované pod jinými.', teleso: { stavba: { plan: p, jen: 'plan' } } }, { popis: 'Čísla sečti.', latex: `${p.flat().filter(Boolean).join(' + ')} = ${n}` }], `${n}`), 'Kolik krychliček má stavba na obrázku? Pod každou krychličkou stojí další až na zem.', cisloO(n), 'Počítej po věžích: jak vysoká je každá?', { obrazekTeleso: { stavba: { plan: p, jen: 'stavba' } } });
};

// ---------------------------------------------------------------------------
// Úroveň 2

const klic = (k: Kresba) => JSON.stringify(k.plochy.map((p) => p[0].join()).sort());
/** Čtyři různé obrázky A–D, jeden správný. */
function nabidka(rr: Rng, spravna: Kresba, chybne: Kresba[]): { spravne: string; obr: ObrazekT } | null {
  const ruzne = chybne.filter((k, i) => k.plochy.length && klic(k) !== klic(spravna) && chybne.findIndex((q) => klic(q) === klic(k)) === i);
  if (ruzne.length < 3) return null;
  const v = zamichej(rr, [spravna, ...ruzne.slice(0, 3)]);
  return { spravne: 'ABCD'[v.indexOf(spravna)], obr: { pohledy: { kresby: v, popisky: ['A', 'B', 'C', 'D'] } } };
}
const zmenVysku = (rr: Rng, h: number[]): number[] => {
  const i = rr.cislo(0, h.length - 1);
  return h.map((v, k) => (k === i ? (v === 1 ? 2 : v - 1) : v));
};
const pohledStavby: Gen = (rr, id, u) => {
  for (;;) {
    const p = plan(rr, 3, rr.cislo(2, 3), 3, false);
    const co = rr.vyber(POHLEDY);
    const s = kresbaStavby(p, co);
    const [n, b] = [vyskyNarysu(p), vyskyBokorysu(p)];
    let chybne: Kresba[];
    if (co === 'půdorys') {
      if (!p.flat().includes(0)) continue;
      const jiny = (q: Plan) => kresbaStavby(q, 'půdorys');
      const [i, x] = [rr.cislo(0, p.length - 1), rr.cislo(0, 2)];
      chybne = [jiny(p.map((row) => [...row].reverse())), jiny([...p].reverse()), jiny(p.map((row, a) => row.map((v, c) => (a === i && c === x ? (v ? 0 : 1) : v)))), jiny(p.map((row) => row.map(() => 1)))];
    } else {
      const [h, jine] = co === 'nárys' ? [n, b] : [b, n];
      chybne = [zVysek([...h].reverse()), zVysek(jine), zVysek(zmenVysku(rr, h)), zVysek(zmenVysku(rr, h)), zVysek(zmenVysku(rr, [...h].reverse()))];
    }
    const nab = nabidka(rr, s, chybne);
    if (!nab) continue;
    const x = stavbaPostup(p);
    return priklad(id, u, { ...x, kroky: [x.kroky[POHLEDY.indexOf(co)]], zaverTex: `\\text{${nab.spravne}}` }, `Čísla v plánu říkají, kolik krychliček stojí na políčku. Který obrázek A až D je ${co} stavby (pohled ${ODKUD[co]})?`, volba(['A', 'B', 'C', 'D'], nab.spravne), co === 'půdorys' ? 'Shora nepoznáš, jak je věž vysoká. Vidíš jen, kde něco stojí.' : co === 'nárys' ? 'V každém sloupci plánu najdi nejvyšší číslo.' : 'Díváš se zprava: přední řada je vlevo. V každé řadě plánu najdi nejvyšší číslo.', { obrazekTeleso: { stavba: { plan: p }, ...nab.obr } });
  }
};

const ctverecku: Gen = (rr, id, u) => {
  const p = plan(rr, 3, 3, 4, false);
  const co = rr.vyber(['nárys', 'bokorys'] as const);
  const h = co === 'nárys' ? vyskyNarysu(p) : vyskyBokorysu(p);
  const n = h.reduce((a, b) => a + b, 0);
  const x = stavbaPostup(p);
  return priklad(id, u, vlastni([x.kroky[co === 'nárys' ? 0 : 2], { popis: 'Výšky sečti.', latex: `${h.join(' + ')} = ${n}` }], `${n}`), `Plán ukazuje, kolik krychliček stojí na každém políčku. Kolik čtverečků má ${co} stavby (pohled ${ODKUD[co]})?`, cisloO(n), 'Věže za sebou se zakryjí. Vidět je vždy jen nejvyšší z nich.', { obrazekTeleso: { stavba: { plan: p, jen: 'plan' } } });
};

const protejsiS: Gen = (rr, id, u) => {
  const b = natoc(rr, rr.vyber(SITE));
  const i = rr.cislo(0, 5);
  const j = protejsi(b, i);
  const x = protejsiPostup(b);
  return priklad(id, u, { ...x, zaverTex: `${j + 1}` }, `Ze sítě složíš krychli. Které číslo bude na stěně proti číslu ${i + 1}?`, cisloO(j + 1), 'V řadě čtverců leží proti sobě ty, mezi kterými je právě jeden další. Ostatní v duchu přiklop.', { obrazekTeleso: { sitKrychle: { bunky: b, popisky: CISLA, zvyraznit: [i] } } });
};

const nacrtU: Gen = (rr, id, u) => {
  const a = rr.cislo(4, 9);
  const b = rr.cislo(5, 16) / 2;
  const c = rr.cislo(3, 8);
  const x = nacrtPostup({ druh: 'kvadr', a, b, c });
  const k = rr.cislo(0, 3);
  const cm = (y: number) => `$${tx(y)}\\ \\text{cm}$`;
  const NAP = 'Přední stěna se kreslí ve skutečné velikosti. Hrany dozadu se kreslí pod úhlem 45° a zkrátí se na polovinu.';
  const obr = { obrazekTeleso: { mesh: { z: { druh: 'kvadr', a, b, c } as TelesoZ, vrcholy: true } } };
  if (k === 0) {
    const { o, tex } = delka(b / 2, 'cm', [[b, 'To je skutečná délka. Hrany dozadu se v náčrtu zkracují na polovinu.'], [2 * b, 'Hrany dozadu se zkracují, ne prodlužují.']]);
    return priklad(id, u, { ...x, zaverTex: `${tx(b)} : 2 = ${tex}` }, `Kreslíš kvádr ve volném rovnoběžném promítání. Hrana $AB$ měří ${cm(a)}, hrana $BC$ vede dozadu a měří ${cm(b)}, výška je ${cm(c)}. Kolik centimetrů bude v náčrtu měřit úsečka $BC$?`, o, NAP, obr);
  }
  if (k === 1) {
    const [jm, h] = rr.vyber([['AB', a], ['AE', c]] as [string, number][]);
    const { o, tex } = delka(h, 'cm', [[h / 2, 'Zkracují se jen hrany, které vedou dozadu. Tahle leží v přední stěně.']]);
    return priklad(id, u, vlastni([{ popis: `Hrana $${jm}$ leží v přední stěně. Ta se kreslí ve skutečné velikosti.` }], `|${jm}| = ${tex}`), `Kvádr má hrany $|AB| = ${tx(a)}\\ \\text{cm}$, $|BC| = ${tx(b)}\\ \\text{cm}$ a $|AE| = ${tx(c)}\\ \\text{cm}$. Přední stěna je $ABFE$. Kolik centimetrů bude ve volném rovnoběžném promítání měřit hrana $${jm}$?`, o, NAP, obr);
  }
  if (k === 2) {
    const { o, tex } = delka(b, 'cm', [[b / 2, 'To je změřená délka z náčrtu. Ve skutečnosti je hrana dvakrát delší.'], [b / 4, 'Náčrt už je zkrácený. Skutečná délka je dvojnásobek.']]);
    return priklad(id, u, vlastni([{ popis: 'Hrana $BC$ vede dozadu, v náčrtu je zkrácená na polovinu. Skutečná délka je dvojnásobek.', latex: `2 \\cdot ${tx(b / 2)} = ${tx(b)}` }], `|BC| = ${tex}`), `V náčrtu kvádru ve volném rovnoběžném promítání jsi změřil/a, že úsečka $BC$, která vede šikmo dozadu, má ${cm(b / 2)}. Kolik centimetrů měří hrana $BC$ ve skutečnosti?`, o, NAP, obr);
  }
  return priklad(id, u, vlastni([{ popis: 'Díváš se zepředu, trochu shora a zprava. Zakrytý je zadní levý dolní vrchol $D$.' }, { popis: 'Neviditelné jsou právě hrany, které z něj vycházejí: $AD$, $CD$ a $DH$.' }], '\\text{AD, CD, DH}'), 'Krychle $ABCDEFGH$ je nakreslená tak, že vidíš přední, horní a pravou stěnu. Které hrany nakreslíš čárkovaně?', ctyri(rr, 'AD, CD, DH', ['BC, CG, CD', 'AB, BC, CD', 'EH, GH, DH', 'AE, AD, EH']), 'Který vrchol krychle není vidět? Hrany, které z něj vycházejí, jsou neviditelné.', { obrazekTeleso: { mesh: { z: { druh: 'krychle', a: 4 }, vrcholy: true, plne: true } } });
};

const podlePohledu: Gen = (rr, id, u) => {
  const z = rr.vyber([...ZAKLADNI, DALSI[1], LEZICI[0], { druh: 'koule', r: 1.6 } as TelesoZ]);
  const s = nazevTelesa(z);
  const [n, p, b] = POHLEDY.map((q) => tvarPohledu(z, q));
  return priklad(id, u, vlastni([{ popis: `Obrysy pohledů jsou: nárys ${n}, půdorys ${p}, bokorys ${b}.` }, { popis: 'Takové pohledy má jen jedno těleso z nabídky.', teleso: { mesh: { z } } }], `\\text{${s}}`), 'Které těleso má tyhle tři pohledy?', ctyri(rr, s, [...jineNazvy(z, [...ZAKLADNI, DALSI[1]]), ...(z.druh === 'koule' ? [] : ['koule'])]), 'Začni půdorysem, ten ti většinou ukáže podstavu.', { obrazekTeleso: { pohledy: trojice(z) } });
};

const CO_POCTY = { sten: 'stěn', hran: 'hran', vrcholu: 'vrcholů' } as const;
const poctyG: Gen = (rr, id, u) => {
  const druh = rr.vyber(['hranol', 'jehlan'] as const);
  const n = rr.vyber([3, 4, 5, 6, 8]);
  const z: TelesoZ = { druh, n, r: 2, v: 3 };
  const co = rr.vyber(['sten', 'hran', 'vrcholu'] as const);
  const h = pocty(z)[co];
  const x = poctyPostup(druh, n);
  return priklad(id, u, vlastni([x.kroky[0], x.kroky[{ sten: 1, hran: 2, vrcholu: 3 }[co]]], `${h}`), `Kolik ${CO_POCTY[co]} má ${nazevTelesa(z)}?`, cisloO(h), `Podstava má ${n} ${n < 5 ? 'strany' : 'stran'}. ${druh === 'hranol' ? 'Hranol má dvě podstavy.' : 'Jehlan má jednu podstavu a vrchol.'}`, rr.dalsi() < 0.4 ? { obrazekTeleso: { mesh: { z } } } : {});
};

// ---------------------------------------------------------------------------
// Úroveň 3

const sitObecna: Gen = (rr, id, u) => {
  const z = rr.vyber([ZAKLADNI[2], ZAKLADNI[3], ZAKLADNI[4], ZAKLADNI[5], ...DALSI]);
  const s = nazevTelesa(z);
  const obr = rr.dalsi() < 0.6;
  const POD: Record<number, [string, string]> = { 3: ['rovnostranný trojúhelník', 'rovnostranné trojúhelníky'], 4: ['čtverec', 'čtverce'], 5: ['pětiúhelník', 'pětiúhelníky'], 6: ['šestiúhelník', 'šestiúhelníky'] };
  const cast = (n: number, a: string, b: string) => `${n} ${n < 5 ? a : b}`;
  const slovy =
    z.druh === 'valec' ? 'dva stejné kruhy a obdélník' : z.druh === 'kuzel' ? 'kruh a kruhová výseč' : z.druh === 'hranol' ? `dva stejné ${POD[z.n][1]} a ${cast(z.n, 'obdélníky', 'obdélníků')}` : z.druh === 'jehlan' ? `jeden ${POD[z.n][0]} a ${cast(z.n, 'stejné rovnoramenné trojúhelníky', 'stejných rovnoramenných trojúhelníků')}` : '';
  return priklad(id, u, vlastni([{ popis: popisSite(z), teleso: { mesh: { z } } }], `\\text{${s}}`), obr ? 'Které těleso složíš z této sítě?' : `Síť tělesa tvoří ${slovy}. Které je to těleso?`, ctyri(rr, s, jineNazvy(z, [...ZAKLADNI.slice(2), ...DALSI])), NAP_SIT, obr ? { obrazekTeleso: { sitTelesa: { z } } } : {});
};

const plast: Gen = (rr, id, u) => {
  const r0 = rr.cislo(2, 16) / 2;
  const v = rr.cislo(5, 20);
  const o1 = 2 * 3.14 * r0;
  if (rr.dalsi() < 0.65) {
    const pr = rr.dalsi() < 0.5;
    const x = sitValcePostup(r0, v);
    const { o, tex } = delka(o1, 'cm', [[2 * r0, 'To je průměr. Obdélník se obtočí kolem celé podstavy, potřebuješ obvod.'], [3.14 * r0 * r0, 'To je obsah podstavy. Potřebuješ její obvod.'], [3.14 * r0, 'To je jen polovina obvodu.'], ...(pr ? [[2 * o1, 'Zadaný je průměr. Obvod je π krát průměr.'] as [number, string]] : [])]);
    return priklad(id, u, { ...x, kroky: pr ? [{ popis: 'Zadaný je průměr. Poloměr je jeho polovina.', latex: `${tx(2 * r0)} : 2 = ${tx(r0)}` }, x.kroky[0], x.kroky[2]] : [x.kroky[0], x.kroky[2]], zaverTex: `o \\doteq ${tex}` }, `Válec má ${pr ? `průměr podstavy $${tx(2 * r0)}\\ \\text{cm}$` : `poloměr podstavy $${tx(r0)}\\ \\text{cm}$`} a výšku $${v}\\ \\text{cm}$. V jeho síti je plášť obdélník. Jedna strana měří $${v}\\ \\text{cm}$. Kolik centimetrů měří druhá? Počítej s $\\pi \\doteq 3{,}14$ a nezaokrouhluj.`, o, 'Druhá strana obdélníku se při skládání obtočí kolem podstavy.');
  }
  const { o, tex } = delka(r0, 'cm', [[2 * r0, 'To je průměr. Poloměr je jeho polovina.'], [o1, 'To už je zadaný obvod. Vyděl ho číslem 2 · 3,14.']]);
  return priklad(id, u, vlastni([{ popis: 'Strana, která se obtočí kolem podstavy, je obvod kruhu.', latex: 'o = 2 \\cdot \\pi \\cdot r' }, { popis: 'Poloměr dostaneš, když obvod vydělíš dvěma a číslem 3,14.', latex: `${tx(o1)} : 2 : 3{,}14 = ${tx(r0)}` }], `r = ${tex}`), `Plášť válce v síti je obdélník $${tx(o1)}\\ \\text{cm} \\times ${v}\\ \\text{cm}$. Strana dlouhá $${tx(o1)}\\ \\text{cm}$ se obtočí kolem podstavy. Kolik centimetrů má poloměr podstavy? Počítej s $\\pi \\doteq 3{,}14$.`, o, 'Obvod kruhu je 2 · π · r.');
};

const REZ_VARIANTY: [TelesoZ, JakRez][] = [
  [ZAKLADNI[0], 'rovnobezny'], [ZAKLADNI[1], 'svisly'], [ZAKLADNI[2], 'rovnobezny'], [ZAKLADNI[2], 'svisly'], [ZAKLADNI[3], 'rovnobezny'], [ZAKLADNI[3], 'osovy'], [ZAKLADNI[3], 'svisly'],
  [ZAKLADNI[4], 'rovnobezny'], [ZAKLADNI[4], 'osovy'], [ZAKLADNI[4], 'sikmy'], [ZAKLADNI[5], 'rovnobezny'], [ZAKLADNI[5], 'osovy'], [ZAKLADNI[5], 'sikmy'], [DALSI[1], 'rovnobezny'], [DALSI[1], 'osovy'], [DALSI[4], 'rovnobezny'], [{ druh: 'koule', r: 1.6 }, 'rovnobezny'],
];
const TVARY_REZU = ['trojúhelník', 'čtverec', 'obdélník', 'lichoběžník', 'šestiúhelník', 'kruh', 'elipsa'];
const rezG: Gen = (rr, id, u) => {
  const [z, jak] = rr.vyber(REZ_VARIANTY);
  const x = nazevRezu(z, rovinaRezu(z, jak))!;
  const jine = TVARY_REZU.filter((q) => q !== x.druh && !(x.druh === 'čtverec' && (q === 'obdélník' || q === 'lichoběžník')) && !(x.druh === 'obdélník' && q === 'lichoběžník') && !(x.druh === 'kruh' && q === 'elipsa'));
  const y = rezPostup(z, jak);
  const text = z.druh === 'koule' ? 'Kouli rozřízneš rovinou.' : `${velke(nazevTelesa(z))} rozřízneš ${popisRoviny[jak]}.`;
  return priklad(id, u, { ...y, zaverTex: `\\text{${x.druh}}` }, `${text} Jaký tvar má řez?`, ctyri(rr, x.druh, jine), 'Které stěny rovina protne? V rovné stěně vznikne úsečka, v oblém plášti křivka nebo úsečka.', rr.dalsi() < 0.6 ? { obrazekTeleso: { mesh: { z, rez: rovinaRezu(z, jak) } } } : {});
};

const rezRozmer: Gen = (rr, id, u) => {
  const r0 = rr.cislo(4, 16) / 2;
  const v = rr.cislo(5, 20);
  const valec = rr.dalsi() < 0.6;
  const z: TelesoZ = valec ? { druh: 'valec', r: r0, v } : { druh: 'kuzel', r: r0, v };
  const S = valec ? 2 * r0 * v : r0 * v;
  const { o, tex } = delka(S, 'cm²', valec ? [[r0 * v, 'Strana řezu v podstavě je průměr, ne poloměr.'], [2 * 3.14 * r0 * v, 'To je obsah pláště. Řez je obdélník průměr krát výška.']] : [[2 * r0 * v, 'Řez je trojúhelník. Součin základny a výšky ještě vyděl dvěma.'], [(r0 * v) / 2, 'Základna trojúhelníku je průměr, ne poloměr.']]);
  const obr = Math.max(2 * r0, v) <= 3.5 * Math.min(2 * r0, v) ? [{ popis: valec ? 'Řez prochází osou, je to obdélník.' : 'Řez prochází osou, je to rovnoramenný trojúhelník.', teleso: { mesh: { z, rez: rovinaRezu(z, 'osovy') } } }] : [{ popis: valec ? 'Řez prochází osou, je to obdélník.' : 'Řez prochází osou, je to rovnoramenný trojúhelník.' }];
  return priklad(id, u, vlastni([...obr, { popis: 'Strana řezu, která leží v podstavě, je průměr.', latex: `2 \\cdot ${tx(r0)} = ${tx(2 * r0)}` }, { popis: valec ? 'Obsah obdélníku je součin stran.' : 'Obsah trojúhelníku je základna krát výška děleno dvěma.', latex: valec ? `${tx(2 * r0)} \\cdot ${v} = ${tx(S)}` : `${tx(2 * r0)} \\cdot ${v} : 2 = ${tx(S)}` }], `S = ${tex}`), `${valec ? 'Válec' : 'Kužel'} má poloměr podstavy $${tx(r0)}\\ \\text{cm}$ a výšku $${v}\\ \\text{cm}$. Rozřízneš ho svislou rovinou, která prochází jeho osou. Kolik centimetrů čtverečních má řez?`, o, 'Načrtni si řez. Jaký má tvar a jak dlouhá je jeho strana v podstavě?');
};

const nejvic: Gen = (rr, id, u) => {
  for (;;) {
    const p = plan(rr, rr.cislo(2, 3), rr.cislo(2, 3), 3, false);
    const [n, b] = [vyskyNarysu(p), vyskyBokorysu(p)];
    if (new Set([...n, ...b]).size < 2) continue;
    const N = nejvicKrychli(n, b);
    const x = nejvicPostup(n, b);
    return priklad(id, u, { ...x, zaverTex: `${N}` }, 'Na obrázku je nárys a bokorys (zprava) stavby z krychliček. Kolik nejvíc krychliček může stavba mít?', cisloO(N), 'Nakresli si prázdný plán. Na každé políčko napiš menší z obou výšek, které pro něj platí.', { obrazekTeleso: { pohledy: { kresby: [zVysek(n), zVysek(b)], popisky: ['nárys', 'bokorys (zprava)'] } } });
  }
};

/** [tvrzení, platí, zdůvodnění] */
export const TVRZENI: [string, boolean, string][] = [
  ['Krychle má právě jednu síť.', false, 'Krychle má 11 různých sítí.'],
  ['Koule má síť.', false, 'Povrch koule se do roviny rozložit nedá, vždycky by se pomačkal nebo potrhal.'],
  ['Dvě různá tělesa můžou mít stejný nárys.', true, 'Třeba krychle a válec, jehož výška se rovná průměru, mají v nárysu stejný čtverec.'],
  ['Každý řez koule rovinou je kruh.', true, 'Povrch koule je všude stejně zakřivený, obrys řezu je vždy kružnice.'],
  ['Každý řez válce rovinou je kruh.', false, 'Kruh vznikne jen rovinou rovnoběžnou s podstavou. Šikmý řez je elipsa, svislý obdélník.'],
  ['Řez krychle rovinou může být trojúhelník.', true, 'Stačí odříznout roh. Rovina protne jen tři stěny.'],
  ['Řez krychle rovinou může být šestiúhelník.', true, 'Rovina může protnout všech šest stěn, v každé vznikne jedna strana.'],
  ['Řez krychle rovinou může být sedmiúhelník.', false, 'Krychle má jen šest stěn a v každé vznikne nejvýš jedna strana řezu.'],
  ['Ve volném rovnoběžném promítání se zkracují všechny hrany.', false, 'Zkracují se jen hrany, které vedou dozadu. Hrany rovnoběžné s přední stěnou zůstanou ve skutečné délce.'],
  ['Hrany, které jsou ve skutečnosti rovnoběžné, jsou rovnoběžné i ve volném rovnoběžném promítání.', true, 'Rovnoběžnost se v tomto promítání zachová. Podle toho náčrt zkontroluješ.'],
  ['Na náčrtu krychle ve volném rovnoběžném promítání mají všechny úhly 90°.', false, 'Pravé úhly zůstanou v přední a zadní stěně. Horní a boční stěna se zobrazí jako rovnoběžník.'],
  ['Hranol má vždy o dvě stěny víc, než kolik stran má jeho podstava.', true, 'Ke každé straně podstavy patří jedna boční stěna a k nim přidej dvě podstavy.'],
  ['Jehlan má vždy stejný počet stěn a vrcholů.', true, 'Pro podstavu s n stranami je to n + 1 stěn i n + 1 vrcholů.'],
  ['Z nárysu a půdorysu vždy poznáš, o jaké těleso jde.', false, 'Někdy je potřeba i bokorys. Stejný nárys a půdorys (obdélníky) má třeba kvádr a vhodně položený trojboký hranol.'],
];
const tvrzeni: Gen = (rr, id, u) => {
  const [text, ano, proc] = rr.vyber(TVRZENI);
  return priklad(id, u, vlastni([{ popis: proc }], ano ? '\\text{Ano}' : '\\text{Ne}'), `Platí toto tvrzení? ${text}`, { typ: 'anoNe', ano }, 'Zkus najít příklad, kdy tvrzení neplatí.');
};

// ---------------------------------------------------------------------------
// Slovní úlohy

const SLOVNI: Gen[] = [
  // etiketa na plechovku
  (rr, id, u) => {
    const r0 = rr.cislo(6, 14) / 2;
    const v = rr.cislo(8, 18);
    const o1 = 2 * 3.14 * r0;
    const { o, tex } = delka(o1, 'cm', [[2 * r0, 'To je průměr. Etiketa ale vede kolem dokola.'], [2 * o1, 'Zadaný je průměr. Obvod je π krát průměr.'], [o1 / 2, 'To je jen polovina obvodu.']]);
    return slovniP(id, u, `Plechovka má průměr ${t(2 * r0)} cm a výšku ${v} cm. Papírová etiketa ji celou obtočí a konce se přesně dotknou. Kolik centimetrů je etiketa dlouhá? Počítej s π ≐ 3,14 a nezaokrouhluj.`, vlastni([{ popis: 'Etiketa je plášť válce. Rozvinutá má tvar obdélníku.', teleso: { sitTelesa: { z: { druh: 'valec', r: r0, v } } } }, { popis: 'Její délka je obvod podstavy, tedy π krát průměr.', latex: `3{,}14 \\cdot ${tx(2 * r0)} = ${tx(o1)}` }], `o \\doteq ${tex}`), o, 'Etiketu si představ sundanou a narovnanou. Kolem čeho byla obtočená?', { jednotka: 'cm' });
  },
  // hrací kostka
  (rr, id, u) => {
    const b = natoc(rr, rr.vyber(SITE));
    const i = rr.cislo(0, 5);
    const j = protejsi(b, i);
    const oka = rr.cislo(1, 6);
    const pop = b.map((_, k) => (k === i ? String(oka) : k === j ? '?' : ''));
    const x = protejsiPostup(b);
    return slovniP(id, u, `Na hrací kostce mají protější stěny dohromady vždy 7 ok. Vyrábíš kostku ze sítě a na jednu stěnu jsi nakreslil/a ${oka} ${oka === 1 ? 'oko' : oka < 5 ? 'oka' : 'ok'}. Kolik ok patří na stěnu označenou otazníkem?`, vlastni([{ popis: 'Slož síť v duchu a najdi, které stěny jsou proti sobě.', teleso: x.kroky[0].teleso }, { popis: `Stěna s číslem ${oka} (čtverec ${i + 1}) a stěna s otazníkem (čtverec ${j + 1}) leží proti sobě.`, latex: `7 - ${oka} = ${7 - oka}` }], `${7 - oka}`), cisloO(7 - oka), 'Jsou obě stěny proti sobě, nebo spolu sousedí?', { obrazekTeleso: { sitKrychle: { bunky: b, popisky: pop } } });
  },
  // rozměry pohledu na krabici
  (rr, id, u) => {
    const [a, b, c] = zamichej(rr, [30, 40, 50, 60, 80, 90]).slice(0, 3);
    const p = rr.vyber(POHLEDY);
    const [x, y] = p === 'nárys' ? [a, c] : p === 'půdorys' ? [a, b] : [b, c];
    const S = x * y;
    const { o, tex } = delka(S, 'cm²', [[a * c, 'Tak velký je nárys.'], [a * b, 'Tak velký je půdorys.'], [b * c, 'Tak velký je bokorys.']].filter(([q]) => q !== S) as [number, string][]);
    return slovniP(id, u, `Skříňka má tvar kvádru. Zepředu je široká ${a} cm, hluboká je ${b} cm a vysoká ${c} cm. Kolik centimetrů čtverečních má ve skutečné velikosti její ${p}?`, vlastni([{ popis: `${velke(p)} je pohled ${ODKUD[p]}. Vidíš při něm ${p === 'nárys' ? 'šířku a výšku' : p === 'půdorys' ? 'šířku a hloubku' : 'hloubku a výšku'}.` }, { popis: 'Obrazec je obdélník.', latex: `${x} \\cdot ${y} = ${S}` }], `S = ${tex}`), o, `Které dva rozměry vidíš, když se díváš ${ODKUD[p]}?`, { jednotka: 'cm²' });
  },
  // krájení
  (rr, id, u) => {
    const V: [string, TelesoZ, JakRez, string][] = [
      ['Salám má tvar válce. Kuchař ho krájí šikmo, aby byla kolečka větší. Jaký tvar mají plátky?', ZAKLADNI[4], 'sikmy', 'elipsa'],
      ['Dřevěný kolík má tvar válce. Truhlář ho podélně rozřízne přesně osou. Jaký tvar má plocha řezu?', ZAKLADNI[4], 'osovy', 'obdélník'],
      ['Dřevěnou hračku ve tvaru kužele rozřízneš od špičky svisle dolů středem podstavy. Jaký tvar má plocha řezu?', ZAKLADNI[5], 'osovy', 'trojúhelník'],
      ['Svíčka má tvar čtyřbokého jehlanu se čtvercovou podstavou. Vodorovným řezem jí odřízneš špičku. Jaký tvar má plocha řezu?', ZAKLADNI[3], 'rovnobezny', 'čtverec'],
      ['Tužka má tvar šestibokého hranolu. Přeřízneš ji kolmo na její délku. Jaký tvar má řez?', DALSI[1], 'rovnobezny', 'šestiúhelník'],
      ['Koláč ve tvaru kužele rozkrojíš vodorovně napůl výšky. Jaký tvar má plocha řezu?', ZAKLADNI[5], 'rovnobezny', 'kruh'],
    ];
    const [text, z, jak, s] = rr.vyber(V);
    const x = nazevRezu(z, rovinaRezu(z, jak))!;
    if (x.druh !== s) throw new Error(`krájení: ${s} ≠ ${x.druh}`);
    const jine = TVARY_REZU.filter((q) => q !== s && !(s === 'čtverec' && (q === 'obdélník' || q === 'lichoběžník')) && !(s === 'obdélník' && q === 'lichoběžník') && !(s === 'kruh' && q === 'elipsa'));
    return slovniP(id, u, text, { ...rezPostup(z, jak), zaverTex: `\\text{${s}}` }, ctyri(rr, s, jine), 'Urči, jaké je to těleso, a představ si, kudy nůž nebo pila prochází.');
  },
  // stavebnice: náčrt v měřítku
  (rr, id, u) => {
    const m = rr.vyber([10, 20]);
    const b = rr.cislo(2, 8) * m;
    const a = rr.cislo(4, 9) * m;
    const h = b / m / 2;
    const { o, tex } = delka(h, 'cm', [[b / m, 'Měřítko je v pořádku, ale hrana vede dozadu. Zkrať ji ještě na polovinu.'], [b / 2, 'Zkrátil/a jsi na polovinu, ale zapomněl/a na měřítko.']]);
    return slovniP(id, u, `Bednu tvaru kvádru, zepředu širokou ${a} cm a hlubokou ${b} cm, kreslíš ve volném rovnoběžném promítání v měřítku 1 : ${m}. Kolik centimetrů bude na papíře měřit hrana, která vede dozadu?`, vlastni([{ popis: 'Hloubku zmenši podle měřítka.', latex: `${b} : ${m} = ${b / m}` }, { popis: 'Hrany dozadu se ve volném rovnoběžném promítání zkracují na polovinu.', latex: `${b / m} : 2 = ${tx(h)}` }], `${b / m} : 2 = ${tex}`), o, 'Nejdřív použij měřítko, pak zkrať hranu na polovinu.', { jednotka: 'cm' });
  },
];
export const POCET_SLOVNICH = SLOVNI.length;
export const slovniUloha = (i: number, seed: number): Priklad => SLOVNI[i](rng(seed), `3-slovni-${seed}-${i}`, 3);

// ---------------------------------------------------------------------------

const TAB: Record<Uroven, [string, number, Gen][]> = {
  1: [
    ['sitTelesa', 0.22, sitTelesa],
    ['jeSit', 0.2, jeSit],
    ['pohledTelesa', 0.28, pohledTelesa],
    ['nazvy', 0.1, nazvy],
    ['pocetKostek', 0.2, pocetKostek],
  ],
  2: [
    ['pohledStavby', 0.24, pohledStavby],
    ['ctverecku', 0.12, ctverecku],
    ['podlePohledu', 0.16, podlePohledu],
    ['protejsi', 0.16, protejsiS],
    ['nacrt', 0.18, nacrtU],
    ['pocty', 0.14, poctyG],
  ],
  3: [
    ['sit', 0.14, sitObecna],
    ['plast', 0.12, plast],
    ['rez', 0.2, rezG],
    ['rezRozmer', 0.12, rezRozmer],
    ['nejvic', 0.1, nejvic],
    ['tvrzeni', 0.12, tvrzeni],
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
