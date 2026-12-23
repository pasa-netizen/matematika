// Kartézská soustava souřadnic (téma 2.37): poloha bodu, kvadranty, útvary zadané souřadnicemi,
// body zjištěné konstrukcí a zobrazení útvarů počítaná ze souřadnic.
// Obrazy bodů počítá knihovna zobrazeni.ts (tam slovy přes čtverečky, tady číselně se souřadnicemi),
// obrázek je čtvercová síť se souřadnicemi: body jsou skutečné souřadnice, od je levý dolní roh.
//
// Pojmy, pravidla a zápis ověřeny z více zdrojů, které se shodují:
//   - RVP ZV 2025, MAT-MAT-003-ZV9-010, metodická podpora: Na začátku „Najde a zakreslí body do
//     kartézské soustavy souřadnic.“; Na cestě „Narýsuje útvary do kartézské soustavy souřadnic
//     a určí souřadnice.“; Splněno „… určí souřadnice bodů zjištěných konstrukcí.“ a „Popíše
//     a realizuje geometrické zobrazení (osová souměrnost, středová souměrnost, otočení, posunutí,
//     podobnost) dvourozměrného obrazce v kartézském systému souřadnic.“;
//   - Wikipedie (cs), Kartézská soustava souřadnic: osy „vzájemně kolmé přímky, které se protínají
//     v jednom bodě – počátku soustavy souřadnic“, první osa „vodorovná a orientovaná doprava a druhá
//     osa je svislá, orientovaná směrem vzhůru“, kvadranty „se značí řím[skými číslicemi] … proti
//     směru hodinových ručiček“: I (+, +), II (−, +), III (−, −), IV (+, −); vzdálenost bodu od
//     počátku „se vypočte pomocí Pythagorovy věty“;
//   - Wikipedia (en), Quadrant (plane geometry): stejná znaménka i číslování, „The axes themselves
//     are, in general, not part of the respective quadrants.“;
//   - Matematika 6, Shodná zobrazení II (matika-note6.websnadno.cz): soustava je určena „dvěma
//     navzájem kolmými přímkami (číselnými osami) x a y“, zápis bodu [2; 3], bod [0; 7] na ose y;
//   - Alloprof (Québec), Rotations on a Cartesian Plane: otočení kolem počátku o 90° proti směru
//     hodinových ručiček (x, y) ↦ (−y, x), po směru (x, y) ↦ (y, −x), o 180° (x, y) ↦ (−x, −y);
//     otočení kolem jiného bodu: posunout střed do počátku, otočit, posunout zpět. Vyřešený příklad
//     (trojúhelník A(2,3), B(1,1), C(4,−1) kolem (−1,2) o 90°) je v testech;
//   - Texas Instruments, materiály k otočením (education.ti.com): R90°(x, y) = (−y, x);
//   - M. Koman, Škola mladých matematiků, sv. 15 (1966, dml.cz): střed úsečky má souřadnice
//     ½(x₁ + x₂), ½(y₁ + y₂), vzdálenost bodů je odmocnina ze součtu druhých mocnin rozdílů.
// Testy porovnávají výsledky s nezávislým výpočtem (souradnice.test.ts).

import type { Krok } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';
import { cesta, ctv, konstrukce, obraz, prvkyZobrazeni, spojObrazky, stejne, type Bod, type ObrazekSit, type Zobr } from './zobrazeni.ts';
import { kratR, plusR, porovnejR, prectiCislo, texR, textR, type R } from './mocniny-deseti.ts';
import { odmocninaR, zaokrouhlenaOdmocnina } from './pythagoras.ts';

export class ChybaSou extends Error {}
export type { Bod };

/** Zvětšení (zmenšení) od počátku k-krát: podobnost, přesněji stejnolehlost se středem v počátku. */
export type ZobrS = Zobr | { typ: 'zvetseni'; k: number };

export const POCATEK: Bod = [0, 0];
const O = POCATEK;
/** Souřadnice mají nejvýš pár desetinných míst: odstraní šum počítače (0,1 + 0,2) a zápornou nulu. */
const cist = (x: number) => Math.round(x * 1e6) / 1e6 + 0;
export const cistB = (P: Bod): Bod => [cist(P[0]), cist(P[1])];

// ---------------------------------------------------------------------------
// Zápis

/** Číslo v LaTeXu s desetinnou čárkou. */
export const texC = (x: number) => String(cist(x)).replace('.', '{,}');
/** Číslo v LaTeXu, záporné v závorce (uvnitř výpočtu). */
const texZ = (x: number) => (cist(x) < 0 ? `(${texC(x)})` : texC(x));
/** Číslo v obyčejném textu: −2,5. */
export const textC = (x: number) => String(cist(x)).replace('.', ',').replace('-', '−');
/** Souřadnice bodu v LaTeXu: [-3;\ 2]. */
export const texB = (P: Bod) => `[${texC(P[0])};\\ ${texC(P[1])}]`;
/** Bod se jménem v LaTeXu: A[-3;\ 2]. */
export const texJ = (jm: string, P: Bod) => `${jm}${texB(P)}`;
/** Bod v textu: [−3; 2]. */
export const textB = (P: Bod) => `[${textC(P[0])}; ${textC(P[1])}]`;

/** Oddělovač bodů v seznamu; na telefonu se za ním může řádek zalomit. */
const CARKA = ',\\ \\allowbreak ';

export type Reseni = ReseniZobrazeni & { zadaniTex: string };

// ---------------------------------------------------------------------------
// Poloha bodu

export type Poloha = 'I. kvadrant' | 'II. kvadrant' | 'III. kvadrant' | 'IV. kvadrant' | 'osa x' | 'osa y' | 'počátek';
export const POLOHY: Poloha[] = ['I. kvadrant', 'II. kvadrant', 'III. kvadrant', 'IV. kvadrant', 'osa x', 'osa y', 'počátek'];

export function poloha([x, y]: Bod): Poloha {
  if (x === 0 && y === 0) return 'počátek';
  if (y === 0) return 'osa x';
  if (x === 0) return 'osa y';
  return x > 0 ? (y > 0 ? 'I. kvadrant' : 'IV. kvadrant') : y > 0 ? 'II. kvadrant' : 'III. kvadrant';
}

export function postupPolohy(P: Bod, jm = 'A'): Reseni {
  const p = poloha(P);
  const kroky: Krok[] = [];
  if (p === 'počátek') kroky.push({ popis: 'Obě souřadnice jsou nula: to je počátek.' });
  else if (P[1] === 0) kroky.push({ popis: `Druhá souřadnice je $0$. Od počátku jdeš jen vodorovně, nahoru ani dolů ne. Bod leží na ose $x$.` });
  else if (P[0] === 0) kroky.push({ popis: `První souřadnice je $0$. Od počátku jdeš jen svisle, doprava ani doleva ne. Bod leží na ose $y$.` });
  else {
    kroky.push({ popis: `První souřadnice $${texC(P[0])}$ je ${P[0] > 0 ? 'kladná: bod je vpravo' : 'záporná: bod je vlevo'} od osy $y$.` });
    kroky.push({ popis: `Druhá souřadnice $${texC(P[1])}$ je ${P[1] > 0 ? 'kladná: bod je nad osou' : 'záporná: bod je pod osou'} $x$.` });
    kroky.push({ popis: `Část ${P[0] > 0 ? 'vpravo' : 'vlevo'} ${P[1] > 0 ? 'nahoře' : 'dole'} je ${p}. Kvadranty se číslují od pravého horního proti směru hodinových ručiček.` });
  }
  return { kroky, zadaniTex: texJ(jm, P), zaverTex: `\\text{${p}}` };
}

/** Pomocné čáry od bodu k osám. */
export const kOsam = (P: Bod): Partial<ObrazekSit> => ({ pomocne: [...(P[1] !== 0 ? [{ od: P, do: [P[0], 0] as Bod }] : []), ...(P[0] !== 0 ? [{ od: P, do: [0, P[1]] as Bod }] : [])] });

export function postupCteni(P: Bod, jm = 'A'): Reseni {
  return {
    kroky: [
      { popis: P[0] === 0 ? `Bod $${jm}$ leží na ose $y$, od počátku není doprava ani doleva. První souřadnice je $0$.` : `${P[1] === 0 ? `Bod $${jm}$ leží přímo na ose $x$. Přečti` : `Z bodu $${jm}$ jdi svisle k ose $x$ a přečti`} na ní číslo: $${texC(P[0])}$. To je první souřadnice.` },
      { popis: P[1] === 0 ? `Nad osou $x$ ani pod ní bod není. Druhá souřadnice je $0$.` : `${P[0] === 0 ? 'Na ose $y$ přečti' : `Z bodu $${jm}$ jdi vodorovně k ose $y$ a přečti na ní`} číslo: $${texC(P[1])}$. To je druhá souřadnice.` },
      { popis: 'Zapiš je do hranaté závorky, nejdřív $x$, pak $y$, oddělené středníkem.' },
    ],
    zadaniTex: jm,
    zaverTex: texJ(jm, P),
  };
}

export function postupKresleni(P: Bod, jm = 'A'): Reseni {
  const v = P[0] === 0 ? 'První souřadnice je $0$: vodorovně se nepohneš.' : `Začni v počátku. První souřadnice je $${texC(P[0])}$: jdi po ose $x$ o ${ctv(P[0])} ${P[0] > 0 ? 'doprava' : 'doleva'}.`;
  const s = P[1] === 0 ? 'Druhá souřadnice je $0$: nahoru ani dolů se nepohneš, bod leží na ose $x$.' : `Druhá souřadnice je $${texC(P[1])}$: ${P[0] === 0 ? 'z počátku' : 'odtud'} jdi o ${ctv(P[1])} ${P[1] > 0 ? 'nahoru' : 'dolů'}${P[0] === 0 ? ' po ose $y$' : ''}.`;
  return { kroky: [{ popis: v }, { popis: s }, { popis: `Bod vyznač a připiš jméno $${jm}$.` }], zadaniTex: texJ(jm, P), zaverTex: texCesty(P, jm) };
}
/** Poloha slovy pro odpověď kliknutím. */
export const texCesty = (P: Bod, jm = 'A') => (stejne(P, O) ? `\\text{${jm} je počátek}` : `\\text{${jm}: od počátku ${cesta(P)}}`);

// ---------------------------------------------------------------------------
// Obrázek

/** Síť se souřadnicemi, do které se vejdou všechny body; nejmenší rozsah os je min. */
export function soustava(body: Bod[], min: { x: [number, number]; y: [number, number] } = { x: [-1, 6], y: [-1, 5] }): ObrazekSit {
  const m = (i: 0 | 1, [a, b]: [number, number]): [number, number] => [Math.min(a, ...body.map((P) => Math.floor(P[i]) - 1)), Math.max(b, ...body.map((P) => Math.ceil(P[i]) + 1))];
  const x = m(0, min.x);
  const y = m(1, min.y);
  return { druh: 'sit', od: [x[0], y[0]], sirka: x[1] - x[0], vyska: y[1] - y[0], souradnice: true };
}
/** Síť s pevným rozsahem os. */
export const pevna = (x: [number, number], y: [number, number]): ObrazekSit => ({ druh: 'sit', od: [x[0], y[0]], sirka: x[1] - x[0], vyska: y[1] - y[0], souradnice: true });

const jmena = (n: number) => 'ABCDEFGH'.slice(0, n).split('');
export const utvar = (body: Bod[], druh: 'vzor' | 'obraz' | 'navrh' = 'vzor', jm: (string | null)[] = jmena(body.length)): Partial<ObrazekSit> =>
  body.length === 1 ? { body: [{ P: body[0], jmeno: jm[0] ?? '', druh }] } : { utvary: [{ body, druh, jmena: jm, zavreny: body.length > 2 }] };

// ---------------------------------------------------------------------------
// Zobrazení

export function obrazS(z: ZobrS, P: Bod): Bod {
  return cistB(z.typ === 'zvetseni' ? [z.k * P[0], z.k * P[1]] : obraz(z, P));
}

/** Název zobrazení se souřadnicemi: „osová souměrnost podle osy $x$“, „otočení kolem bodu $S[1; 2]$ o …“. */
export function popisS(z: ZobrS): string {
  switch (z.typ) {
    case 'osova': {
      const s = z.osa.smer;
      if (s !== 'svisla' && s !== 'vodorovna') throw new ChybaSou('Osa musí být svislá nebo vodorovná.');
      if (z.osa.k === 0) return `osová souměrnost podle osy $${s === 'svisla' ? 'y' : 'x'}$`;
      return `osová souměrnost podle ${s === 'svisla' ? 'svislé' : 'vodorovné'} přímky, která protíná osu $${s === 'svisla' ? 'x' : 'y'}$ v čísle $${texC(z.osa.k)}$`;
    }
    case 'stredova':
      return stejne(z.S, O) ? 'středová souměrnost se středem v počátku $O$' : `středová souměrnost se středem $${texJ('S', z.S)}$`;
    case 'posunuti':
      return `posunutí ${posunText(z.v)}`;
    case 'otoceni':
      return `otočení kolem ${stejne(z.S, O) ? 'počátku $O$' : `bodu $${texJ('S', z.S)}$`} o $${Math.abs(z.uhel)}^\\circ$${z.uhel === 180 ? '' : z.uhel > 0 ? ' proti směru hodinových ručiček' : ' po směru hodinových ručiček'}`;
    case 'zvetseni':
      return z.k >= 1 ? `zvětšení ${texNas(z.k)} od počátku $O$` : `zmenšení na $${texC(z.k)}$ násobek od počátku $O$`;
  }
}
const texNas = (k: number) => `$${texC(k)}$krát`;
/** „o 4 doprava a 3 dolů“ (jednotky os). */
export function posunText([a, b]: Bod): string {
  const c: string[] = [];
  if (a) c.push(`${textC(Math.abs(a))} ${a > 0 ? 'doprava' : 'doleva'}`);
  if (b) c.push(`${textC(Math.abs(b))} ${b > 0 ? 'nahoru' : 'dolů'}`);
  return c.length ? `o ${c.join(' a ')}` : 'nikam (o nula)';
}

/**
 * Postup obrazu bodů: u os souřadnic a počátku pravidlo pro znaménka, jinak výpočet přes
 * vzdálenost od osy nebo cestu od středu. Každý číselný řádek ověřují testy.
 */
export function krokyObrazu(z: ZobrS, body: Bod[], jm: string[] = jmena(body.length)): { kroky: Krok[]; obrazy: Bod[] } {
  const obrazy = body.map((P) => obrazS(z, P));
  const kroky: Krok[] = [];
  const radky = () => body.forEach((P, i) => kroky.push({ popis: `Bod $${jm[i]}$:`, latex: `${texJ(jm[i], P)} \\to ${texJ(`${jm[i]}'`, obrazy[i])}` }));
  const naS = z.typ === 'stredova' || z.typ === 'otoceni' ? z.S : O;
  switch (z.typ) {
    case 'osova': {
      const svisla = z.osa.smer === 'svisla';
      const i = svisla ? 0 : 1;
      const [mena, zustava] = svisla ? ['první', 'druhá'] : ['druhá', 'první'];
      if (!svisla && z.osa.smer !== 'vodorovna') throw new ChybaSou('Osa musí být svislá nebo vodorovná.');
      if (z.osa.k === 0) {
        kroky.push({ popis: `Kolmice k ose $${svisla ? 'y' : 'x'}$ je ${svisla ? 'vodorovná' : 'svislá'}, a tak ${zustava} souřadnice zůstane stejná. Obraz je na druhé straně osy stejně daleko: ${mena} souřadnice změní znaménko.` });
        radky();
        break;
      }
      const k = z.osa.k;
      kroky.push({ popis: `Osa je ${svisla ? 'svislá' : 'vodorovná'}. Kolmice k ní je ${svisla ? 'vodorovná' : 'svislá'}, a tak ${zustava} souřadnice zůstane stejná. Mění se jen ${mena}.` });
      body.forEach((P, n) => {
        const d = cist(P[i] - k);
        if (d === 0) {
          kroky.push({ popis: `Bod $${texJ(jm[n], P)}$ leží na ose souměrnosti, zobrazí se sám na sebe: $${texJ(`${jm[n]}'`, P)}$.` });
          return;
        }
        const a = Math.abs(d);
        const vzd = d > 0 ? `${texC(P[i])} - ${texZ(k)} = ${texC(a)}` : `${texC(k)} - ${texZ(P[i])} = ${texC(a)}`;
        kroky.push({ popis: `Bod $${texJ(jm[n], P)}$ je ${svisla ? (d > 0 ? 'vpravo od osy' : 'vlevo od osy') : d > 0 ? 'nad osou' : 'pod osou'} ve vzdálenosti:`, latex: vzd });
        kroky.push({ popis: `Obraz je stejně daleko na druhé straně, ${mena} souřadnice je:`, latex: `${texC(k)} ${d > 0 ? '-' : '+'} ${texC(a)} = ${texC(obrazy[n][i])}` });
      });
      break;
    }
    case 'posunuti':
      kroky.push({ popis: `Při posunutí ${posunText(z.v)} přičti ke každé první souřadnici $${texC(z.v[0])}$ a ke každé druhé $${texC(z.v[1])}$. Doprava a nahoru je kladný směr, doleva a dolů záporný.` });
      body.forEach((P, n) => {
        kroky.push({ popis: `Bod $${texJ(jm[n], P)}$, první souřadnice:`, latex: `${texC(P[0])} + ${texZ(z.v[0])} = ${texC(obrazy[n][0])}` });
        kroky.push({ popis: `Bod $${jm[n]}$, druhá souřadnice:`, latex: `${texC(P[1])} + ${texZ(z.v[1])} = ${texC(obrazy[n][1])}` });
      });
      break;
    case 'zvetseni':
      kroky.push({ popis: `Obě souřadnice každého bodu vynásob číslem $${texC(z.k)}$. Obraz pak leží na polopřímce z počátku $O$ k bodu, $${texC(z.k)}$krát tak daleko od $O$.` });
      body.forEach((P, n) => {
        kroky.push({ popis: `Bod $${texJ(jm[n], P)}$, první souřadnice:`, latex: `${texC(z.k)} \\cdot ${texZ(P[0])} = ${texC(obrazy[n][0])}` });
        kroky.push({ popis: `Bod $${jm[n]}$, druhá souřadnice:`, latex: `${texC(z.k)} \\cdot ${texZ(P[1])} = ${texC(obrazy[n][1])}` });
      });
      break;
    case 'stredova':
    case 'otoceni': {
      const pul = z.typ === 'stredova' || z.uhel === 180;
      if (stejne(naS, O)) {
        kroky.push({
          popis: pul
            ? 'Střed je počátek. Obraz leží naproti přes počátek, stejně daleko: obě souřadnice změní znaménko.'
            : `Otočením o $90^\\circ$ ${(z as { uhel: number }).uhel > 0 ? 'proti směru' : 'po směru'} hodinových ručiček si souřadnice vymění místo a ${(z as { uhel: number }).uhel > 0 ? 'nová první' : 'nová druhá'} souřadnice má opačné znaménko: ${(z as { uhel: number }).uhel > 0 ? 'první je opačné číslo k původní druhé, druhá je původní první' : 'první je původní druhá, druhá je opačné číslo k původní první'}.`,
        });
        radky();
        break;
      }
      kroky.push({
        popis: pul
          ? 'Od bodu ke středu $S$ vede nějaká cesta. Stejnou cestu ujdi ještě jednou za střed.'
          : `Zjisti cestu od středu $S$ k bodu. Při otočení o $90^\\circ$ ${(z as { uhel: number }).uhel > 0 ? 'proti směru hodinových ručiček se „doprava“ změní na „nahoru“, „nahoru“ na „doleva“, „doleva“ na „dolů“ a „dolů“ na „doprava“' : 'po směru hodinových ručiček se „doprava“ změní na „dolů“, „dolů“ na „doleva“, „doleva“ na „nahoru“ a „nahoru“ na „doprava“'}. Otočenou cestu ujdi od středu.`,
      });
      body.forEach((P, n) => {
        if (stejne(P, naS)) {
          kroky.push({ popis: `Bod $${texJ(jm[n], P)}$ je střed $S$, zůstane na místě: $${texJ(`${jm[n]}'`, P)}$.` });
          return;
        }
        const Q = obrazy[n];
        const d1 = cistB(pul ? [naS[0] - P[0], naS[1] - P[1]] : [P[0] - naS[0], P[1] - naS[1]]);
        const d2 = cistB([Q[0] - naS[0], Q[1] - naS[1]]);
        kroky.push({ popis: pul ? `Cesta z $${texJ(jm[n], P)}$ do $S$ vede ${posunText(d1)}. Ze středu znovu ${posunText(d1)}, první souřadnice obrazu je:` : `Cesta z $S$ do $${texJ(jm[n], P)}$ vede ${posunText(d1)}. Otočená cesta vede ${posunText(d2)}, první souřadnice obrazu je:`, latex: `${texC(naS[0])} + ${texZ(d2[0])} = ${texC(Q[0])}` });
        kroky.push({ popis: 'Druhá souřadnice obrazu je:', latex: `${texC(naS[1])} + ${texZ(d2[1])} = ${texC(Q[1])}` });
      });
      break;
    }
  }
  return { kroky, obrazy };
}

export function postupObrazu(z: ZobrS, body: Bod[], jm: string[] = jmena(body.length)): Reseni & { obrazy: Bod[] } {
  const { kroky, obrazy } = krokyObrazu(z, body, jm);
  if (body.length > 1)
    kroky.push({
      popis:
        z.typ === 'zvetseni'
          ? `Obrazy vrcholů spoj. Nový útvar je původnímu podobný: úhly má stejné, strany $${texC(z.k)}$krát tak dlouhé.`
          : `Obrazy vrcholů spoj. Obraz je s původním útvarem shodný${z.typ === 'osova' ? ', jen je překlopený' : ''}.`,
    });
  return { kroky, obrazy, zadaniTex: body.map((P, i) => texJ(jm[i], P)).join(CARKA), zaverTex: obrazy.map((P, i) => texJ(`${jm[i]}'`, P)).join(CARKA) };
}

/** Osa, střed a pomocné čáry zobrazení do obrázku. */
export function prvkyS(z: ZobrS, body: Bod[] = []): Partial<ObrazekSit> {
  const obr: ObrazekSit = { druh: 'sit', sirka: 0, vyska: 0 };
  if (z.typ === 'zvetseni') return { stredy: [{ S: O, jmeno: 'O' }], pomocne: body.map((P) => ({ od: O, do: z.k > 1 ? obrazS(z, P) : P })) };
  const jm = (z.typ === 'stredova' || z.typ === 'otoceni') && stejne(z.S, O) ? { jmeno: 'O' } : z.typ === 'osova' && z.osa.k === 0 ? { jmeno: '' } : {};
  const casti = [prvkyZobrazeni({ ...z, ...jm } as Zobr), ...body.map((P) => konstrukce(z, P, obrazS(z, P)))];
  const { druh: _d, sirka: _s, vyska: _v, ...jen } = spojObrazky(obr, ...casti);
  // na osách souřadnic by značky pravého úhlu zakryly čísla
  return z.typ === 'osova' && z.osa.k === 0 ? { ...jen, prave: undefined } : jen;
}

// ---------------------------------------------------------------------------
// Úsečky a útvary

/** Délka vodorovné nebo svislé úsečky; null, když je šikmá. */
export const delkaRovne = (A: Bod, B: Bod): number | null => (A[1] === B[1] ? cist(Math.abs(A[0] - B[0])) : A[0] === B[0] ? cist(Math.abs(A[1] - B[1])) : null);

/** Rozdíl větší − menší souřadnice: „4 - (-3) = 7“. */
const rozdil = (a: number, b: number) => `${texC(Math.max(a, b))} - ${texZ(Math.min(a, b))} = ${texC(Math.abs(a - b))}`;

function krokDelky(A: Bod, B: Bod, jm: string): Krok {
  const vod = A[1] === B[1];
  if (delkaRovne(A, B) === null || stejne(A, B)) throw new ChybaSou(`Úsečka ${jm} není vodorovná ani svislá.`);
  return {
    popis: `Body úsečky $${jm}$ mají stejnou ${vod ? 'druhou' : 'první'} souřadnici, úsečka je ${vod ? 'vodorovná' : 'svislá'}. Délka je rozdíl ${vod ? 'prvních' : 'druhých'} souřadnic, větší minus menší:`,
    latex: `|${jm}| = ${vod ? rozdil(A[0], B[0]) : rozdil(A[1], B[1])}`,
  };
}

export function postupDelky(A: Bod, B: Bod): Reseni & { d: number } {
  const k = krokDelky(A, B, 'AB');
  return { kroky: [k], d: delkaRovne(A, B)!, zadaniTex: '|AB|', zaverTex: k.latex };
}

export const stredB = (A: Bod, B: Bod): Bod => cistB([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]);

function krokyStredu(A: Bod, B: Bod, jm = 'S'): Krok[] {
  const S = stredB(A, B);
  const r = (i: 0 | 1) => `\\frac{${texC(A[i])} + ${texZ(B[i])}}{2} = ${A[i] + B[i] === 0 ? '0' : `\\frac{${texC(A[i] + B[i])}}{2} = ${texC(S[i])}`}`;
  return [
    { popis: `První souřadnice bodu $${jm}$ je přesně uprostřed mezi prvními souřadnicemi krajních bodů, je to jejich průměr:`, latex: r(0) },
    { popis: 'Druhá souřadnice je průměr druhých souřadnic:', latex: r(1) },
  ];
}

export function postupStredu(A: Bod, B: Bod): Reseni & { S: Bod } {
  const S = stredB(A, B);
  return { S, kroky: krokyStredu(A, B), zadaniTex: `${texJ('A', A)}${CARKA}${texJ('B', B)}`, zaverTex: texJ('S', S) };
}

/** Čtvrtý vrchol D rovnoběžníku ABCD: cesta z B do C je stejná jako z A do D. */
export function ctvrtyVrchol(A: Bod, B: Bod, C: Bod): Bod {
  return cistB([A[0] + C[0] - B[0], A[1] + C[1] - B[1]]);
}

const naPrimce = (A: Bod, B: Bod, C: Bod) => cist((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])) === 0;

export function postupVrcholu(A: Bod, B: Bod, C: Bod, nazev = 'rovnoběžníku'): Reseni & { D: Bod } {
  if (naPrimce(A, B, C)) throw new ChybaSou('Body A, B, C leží na jedné přímce, rovnoběžník z nich nevznikne.');
  const D = ctvrtyVrchol(A, B, C);
  const v = cistB([C[0] - B[0], C[1] - B[1]]);
  return {
    D,
    kroky: [
      { popis: `Strany $BC$ a $AD$ ${nazev} jsou rovnoběžné a stejně dlouhé. Cesta z $A$ do $D$ je proto stejná jako cesta z $B$ do $C$.` },
      { popis: `Z $${texJ('B', B)}$ do $${texJ('C', C)}$ vede cesta ${posunText(v)}. Stejně jdi z bodu $${texJ('A', A)}$. První souřadnice bodu $D$:`, latex: `${texC(A[0])} + ${texZ(v[0])} = ${texC(D[0])}` },
      { popis: 'Druhá souřadnice bodu $D$:', latex: `${texC(A[1])} + ${texZ(v[1])} = ${texC(D[1])}` },
    ],
    zadaniTex: [A, B, C].map((P, i) => texJ('ABC'[i], P)).join(CARKA),
    zaverTex: texJ('D', D),
  };
}

/** Obsah mnohoúhelníku ze souřadnic (kontrola a model). */
export function obsah(T: Bod[]): number {
  let s = 0;
  T.forEach((P, i) => {
    const Q = T[(i + 1) % T.length];
    s += P[0] * Q[1] - P[1] * Q[0];
  });
  return cist(Math.abs(s) / 2);
}

/** Obvod a obsah obdélníku ABCD se stranami rovnoběžnými s osami. */
export function postupObdelniku(T: Bod[], co: 'obsah' | 'obvod'): Reseni & { hodnota: number } {
  const [A, B, C, D] = T;
  const a = delkaRovne(A, B);
  const b = delkaRovne(B, C);
  if (T.length !== 4 || !a || !b || (A[0] === B[0]) === (B[0] === C[0]) || !stejne(D, ctvrtyVrchol(A, B, C))) throw new ChybaSou('Útvar není obdélník se stranami rovnoběžnými s osami.');
  const kroky = [krokDelky(A, B, 'AB'), krokDelky(B, C, 'BC')];
  const h = co === 'obsah' ? cist(a * b) : cist(2 * (a + b));
  const tvar = a === b ? 'čtverec' : 'obdélník';
  kroky.push({ popis: `Útvar je ${tvar} se stranami $${texC(a)}$ a $${texC(b)}$. ${co === 'obsah' ? 'Obsah je součin stran:' : 'Obvod je součet délek všech stran:'}` });
  return { kroky, hodnota: h, zadaniTex: co === 'obsah' ? 'S' : 'o', zaverTex: co === 'obsah' ? `S = ${texC(a)} \\cdot ${texC(b)} = ${texC(h)}` : `o = 2 \\cdot (${texC(a)} + ${texC(b)}) = ${texC(h)}` };
}

/** Obsah trojúhelníku ABC, jehož strana AB je rovnoběžná s některou osou. */
export function postupTrojuhelniku([A, B, C]: Bod[]): Reseni & { hodnota: number; pata: Bod } {
  const c = delkaRovne(A, B);
  if (!c || naPrimce(A, B, C)) throw new ChybaSou('Strana AB musí být rovnoběžná s některou osou.');
  const vod = A[1] === B[1];
  const pata: Bod = vod ? [C[0], A[1]] : [A[0], C[1]];
  const v = delkaRovne(C, pata)!;
  const h = cist((c * v) / 2);
  return {
    hodnota: h,
    pata,
    kroky: [
      krokDelky(A, B, 'AB'),
      { popis: `Výška z bodu $C$ je kolmá k $AB$, je tedy ${vod ? 'svislá' : 'vodorovná'}. Její délka je rozdíl ${vod ? 'druhých' : 'prvních'} souřadnic bodu $C$ a strany $AB$:`, latex: `v = ${vod ? rozdil(C[1], A[1]) : rozdil(C[0], A[0])}` },
      { popis: 'Obsah trojúhelníku je polovina součinu strany a výšky k ní:' },
    ],
    zadaniTex: 'S',
    zaverTex: `S = \\frac{${texC(c)} \\cdot ${texC(v)}}{2} = ${texC(h)}`,
  };
}

/** Vzdálenost dvou bodů: rovná úsečka rozdílem, šikmá Pythagorovou větou (přesně, nebo na 2 místa). */
export function postupVzdalenosti(A: Bod, B: Bod): Reseni & { vzdal: number; presne: boolean } {
  if (stejne(A, B)) throw new ChybaSou('Body A a B jsou totožné, jejich vzdálenost je 0.');
  const rovna = delkaRovne(A, B);
  if (rovna !== null) {
    const r = postupDelky(A, B);
    return { ...r, vzdal: rovna, presne: true };
  }
  const R_ = (x: number): R => prectiCislo(String(cist(x)))!;
  const [dx, dy] = [cist(Math.abs(A[0] - B[0])), cist(Math.abs(A[1] - B[1]))];
  const q = plusR(kratR(R_(dx), R_(dx)), kratR(R_(dy), R_(dy)));
  const p = odmocninaR(q);
  const v = p ?? zaokrouhlenaOdmocnina(q, 2);
  return {
    vzdal: Number(textR(v).replace(',', '.').replace(/\s/g, '')),
    presne: !!p,
    kroky: [
      { popis: 'Doplň pravoúhlý trojúhelník s přeponou $AB$ a odvěsnami rovnoběžnými s osami. Vodorovná odvěsna:', latex: rozdil(A[0], B[0]) },
      { popis: 'Svislá odvěsna:', latex: rozdil(A[1], B[1]) },
      { popis: 'Přeponu $AB$ spočítej Pythagorovou větou:', latex: `|AB|^2 = ${texC(dx)}^2 + ${texC(dy)}^2 = ${texR(q)}` },
    ],
    zadaniTex: `${texJ('A', A)}${CARKA}${texJ('B', B)}`,
    zaverTex: `|AB| = \\sqrt{${texR(q)}} ${p && porovnejR(kratR(p, p), q) === 0 ? '=' : '\\doteq'} ${texR(v)}`,
  };
}

// ---------------------------------------------------------------------------
// Body zjištěné konstrukcí

/** Pata výšky z bodu C na stranu AB rovnoběžnou s osou. */
export function postupPaty(T: Bod[]): Reseni & { P: Bod } {
  const [A, B, C] = T;
  const { pata: P } = postupTrojuhelniku(T);
  const vod = A[1] === B[1];
  return {
    P,
    kroky: [
      { popis: `Body $${texJ('A', A)}$ a $${texJ('B', B)}$ mají stejnou ${vod ? 'druhou' : 'první'} souřadnici: strana $AB$ je ${vod ? 'vodorovná' : 'svislá'}.` },
      { popis: `Výška z bodu $${texJ('C', C)}$ je k ní kolmá, je tedy ${vod ? 'svislá' : 'vodorovná'}. Všechny její body mají ${vod ? 'první' : 'druhou'} souřadnici stejnou jako $C$: $${texC(vod ? C[0] : C[1])}$.` },
      { popis: `Pata $P$ leží i na přímce $AB$, ${vod ? 'druhou' : 'první'} souřadnici má proto $${texC(vod ? A[1] : A[0])}$.` },
    ],
    zadaniTex: 'P',
    zaverTex: texJ('P', P),
  };
}

/** Průsečík úhlopříček rovnoběžníku ABCD. */
export function postupUhlopricek(T: Bod[]): Reseni & { P: Bod } {
  const [A, B, C, D] = T;
  if (!stejne(D, ctvrtyVrchol(A, B, C)) || naPrimce(A, B, C)) throw new ChybaSou('Útvar není rovnoběžník.');
  return {
    P: stredB(A, C),
    kroky: [{ popis: 'Úhlopříčky rovnoběžníku (i obdélníku, čtverce a kosočtverce) se navzájem půlí. Jejich průsečík $P$ je střed úhlopříčky $AC$.' }, ...krokyStredu(A, C, 'P'), { popis: `Zkouška: střed úhlopříčky $BD$ s vrcholy $${texJ('B', B)}$ a $${texJ('D', D)}$ vyjde stejně.` }],
    zadaniTex: 'P',
    zaverTex: texJ('P', stredB(A, C)),
  };
}

/** Střed kružnice opsané pravoúhlému trojúhelníku ABC s pravým úhlem u C a odvěsnami rovnoběžnými s osami. */
export function postupOpsane(T: Bod[]): Reseni & { P: Bod } {
  const [A, B, C] = T;
  if (delkaRovne(A, C) === null || delkaRovne(B, C) === null || naPrimce(A, B, C)) throw new ChybaSou('Trojúhelník nemá pravý úhel u vrcholu C.');
  const S = stredB(A, B);
  const o = (jm: string, i: 0 | 1) => `Odvěsna $${jm}$ je ${i ? 'svislá, její osa je vodorovná a prochází jejím středem' : 'vodorovná, její osa je svislá a prochází jejím středem'}. Každý bod osy má ${i ? 'druhou' : 'první'} souřadnici:`;
  const i: 0 | 1 = A[1] === C[1] ? 0 : 1;
  const j: 0 | 1 = i ? 0 : 1;
  const p = (x: number, y: number) => `\\frac{${texC(x)} + ${texZ(y)}}{2} = ${texC((x + y) / 2)}`;
  return {
    P: S,
    kroky: [
      { popis: 'Střed kružnice opsané je průsečík os stran. Stačí osy dvou stran.' },
      { popis: o('AC', i), latex: p(A[i], C[i]) },
      { popis: o('BC', j), latex: p(B[j], C[j]) },
      { popis: 'Průsečík os je střed $S$. Vyšel přesně uprostřed přepony $AB$, jak říká Thaletova věta.' },
    ],
    zadaniTex: 'S',
    zaverTex: texJ('S', S),
  };
}

/** Cesta po čtverečkách: z bodu A postupně o dané kroky. */
export function postupCesty(A: Bod, kroky: Bod[]): Reseni & { konec: Bod; body: Bod[] } {
  const body: Bod[] = [A];
  for (const k of kroky) body.push(cistB([body[body.length - 1][0] + k[0], body[body.length - 1][1] + k[1]]));
  const konec = body[body.length - 1];
  const soucet = (i: 0 | 1) => {
    const cl = [A[i], ...kroky.map((k) => k[i]).filter((x) => x !== 0)];
    return `${cl.map((x, n) => (n ? texZ(x) : texC(x))).join(' + ')}${cl.length > 1 ? ` = ${texC(konec[i])}` : ''}`;
  };
  return {
    konec,
    body,
    kroky: [
      { popis: 'Kroky doprava a doleva mění první souřadnici: doprava přičítáš, doleva odčítáš (přičítáš záporné číslo).', latex: soucet(0) },
      { popis: 'Kroky nahoru a dolů mění druhou souřadnici: nahoru přičítáš, dolů odčítáš.', latex: soucet(1) },
    ],
    zadaniTex: texJ('A', A),
    zaverTex: texJ('B', konec),
  };
}

// ---------------------------------------------------------------------------
// Čtení vstupu kalkulačky

/** Souřadnice z textu: celé nebo desetinné číslo, nejvýš 2 desetinná místa, |x| ≤ 1000. */
export function prectiSouradnici(s: string, co: string): number {
  const x = prectiCislo(s.trim().replace('−', '-'));
  if (!x) throw new ChybaSou(`${co}: číslu „${s.trim()}“ nerozumím. Piš třeba 3, -2 nebo 1,5.`);
  const n = Number(x.c) / Number(x.j);
  if (Math.abs(n) > 1000) throw new ChybaSou(`${co}: číslo je moc velké, zadej souřadnice od -1000 do 1000.`);
  if (cist(n * 100) !== Math.round(n * 100)) throw new ChybaSou(`${co}: zadej nejvýš 2 desetinná místa.`);
  return cist(n);
}

/** Body z textu „[1; 2], [4; -1]“, i se jmény „A[1; 2] B[4; -1]“. */
export function prectiBody(s: string): Bod[] {
  const m = [...s.matchAll(/\[([^\[\]]*)\]/g)];
  const zbytek = s.replace(/\[[^\[\]]*\]/g, '');
  if (!m.length || !/^[\sA-Za-z'=,;]*$/.test(zbytek)) throw new ChybaSou('Napiš body v hranatých závorkách, souřadnice odděl středníkem: [1; 2], [4; -1].');
  return m.map((x) => {
    const c = x[1].split(';');
    if (c.length !== 2) throw new ChybaSou(`Bod [${x[1]}]: napiš dvě souřadnice oddělené středníkem, třeba [2; -3].`);
    return [prectiSouradnici(c[0], `Bod [${x[1]}]`), prectiSouradnici(c[1], `Bod [${x[1]}]`)] as Bod;
  });
}

// ---------------------------------------------------------------------------
// Řešené příklady, kalkulačka, generátor

export type ZadaniSou =
  /** přečti souřadnice bodu z obrázku */
  | { typ: 'cti'; A: Bod; jm?: string }
  /** zakresli bod daný souřadnicemi */
  | { typ: 'zakresli'; A: Bod; jm?: string }
  /** kvadrant nebo osa, kde bod leží */
  | { typ: 'poloha'; A: Bod }
  /** obraz bodu nebo útvaru */
  | { typ: 'zobrazeni'; z: ZobrS; body: Bod[] }
  /** délka vodorovné nebo svislé úsečky */
  | { typ: 'delka'; A: Bod; B: Bod }
  | { typ: 'stred'; A: Bod; B: Bod }
  | { typ: 'vzdalenost'; A: Bod; B: Bod }
  /** čtvrtý vrchol D rovnoběžníku (nazev ve 2. pádě: „obdélníku“) */
  | { typ: 'vrchol'; A: Bod; B: Bod; C: Bod; nazev?: string }
  | { typ: 'obdelnik'; body: Bod[]; co: 'obsah' | 'obvod' }
  | { typ: 'trojuhelnik'; body: Bod[] }
  /** body zjištěné konstrukcí */
  | { typ: 'pata'; body: Bod[] }
  | { typ: 'uhlopricky'; body: Bod[] }
  | { typ: 'opsana'; body: Bod[] }
  /** cesta po čtverečkách */
  | { typ: 'cesta'; A: Bod; kroky: Bod[] };

export function resSou(zad: ZadaniSou): { r: Reseni; titulek: string[]; obrazek?: ObrazekSit } {
  const V = (body: Bod[], ...casti: Partial<ObrazekSit>[]) => (body.some((P) => Math.abs(P[0]) > 12 || Math.abs(P[1]) > 12) ? undefined : spojObrazky(soustava(body), ...casti));
  const seznam = (T: Bod[]) => T.map((P, i) => texJ('ABCDEFGH'[i], P)).join(CARKA);
  switch (zad.typ) {
    case 'cti': {
      const jm = zad.jm ?? 'A';
      return { r: postupCteni(zad.A, jm), titulek: ['přečti souřadnice bodu ', jm], obrazek: V([zad.A], kOsam(zad.A), utvar([zad.A], 'vzor', [jm])) };
    }
    case 'zakresli': {
      const jm = zad.jm ?? 'A';
      const A = zad.A;
      const roh: Bod = [A[0], 0];
      const cary = [...(A[0] ? [{ od: O, do: roh, sipka: true }] : []), ...(A[1] ? [{ od: roh, do: A, sipka: true }] : [])];
      return { r: postupKresleni(A, jm), titulek: ['zakresli bod ', texJ(jm, A)], obrazek: V([A], { pomocne: cary }, utvar([A], 'vzor', [jm])) };
    }
    case 'poloha':
      return { r: postupPolohy(zad.A), titulek: ['kde leží bod ', texJ('A', zad.A), '?'], obrazek: V([zad.A], kOsam(zad.A), utvar([zad.A])) };
    case 'zobrazeni': {
      if (zad.body.length === 0 || zad.body.length > 6) throw new ChybaSou('Zadej jeden až šest bodů.');
      const r = postupObrazu(zad.z, zad.body);
      const n = zad.body.length;
      const jm1 = r.obrazy.map((_, i) => `${'ABCDEF'[i]}'`);
      const stredy = zad.z.typ === 'stredova' || zad.z.typ === 'otoceni' ? [zad.z.S] : zad.z.typ === 'osova' ? [(zad.z.osa.smer === 'svisla' ? [zad.z.osa.k, 0] : [0, zad.z.osa.k]) as Bod] : [];
      return {
        r,
        titulek: [`${popisS(zad.z)}: ${n === 1 ? 'obraz bodu ' : n === 2 ? 'obraz úsečky ' : n === 3 ? 'obraz trojúhelníku ' : 'obraz útvaru '}`, seznam(zad.body)],
        obrazek: V([...zad.body, ...r.obrazy, ...stredy], prvkyS(zad.z, zad.body), utvar(zad.body), utvar(r.obrazy, 'obraz', jm1)),
      };
    }
    case 'delka':
      return { r: postupDelky(zad.A, zad.B), titulek: ['délka úsečky s krajními body ', seznam([zad.A, zad.B])], obrazek: V([zad.A, zad.B], utvar([zad.A, zad.B])) };
    case 'stred': {
      const r = postupStredu(zad.A, zad.B);
      return { r, titulek: ['střed úsečky s krajními body ', seznam([zad.A, zad.B])], obrazek: V([zad.A, zad.B], utvar([zad.A, zad.B]), utvar([r.S], 'obraz', ['S'])) };
    }
    case 'vzdalenost': {
      const r = postupVzdalenosti(zad.A, zad.B);
      const C: Bod = [zad.B[0], zad.A[1]];
      const cary = delkaRovne(zad.A, zad.B) === null ? { pomocne: [{ od: zad.A, do: C }, { od: C, do: zad.B }], prave: [{ V: C, P: zad.A, Q: zad.B }] } : {};
      return { r, titulek: ['vzdálenost bodů ', seznam([zad.A, zad.B])], obrazek: V([zad.A, zad.B], cary, utvar([zad.A, zad.B])) };
    }
    case 'vrchol': {
      const r = postupVrcholu(zad.A, zad.B, zad.C, zad.nazev);
      const T = [zad.A, zad.B, zad.C, r.D];
      return { r, titulek: [`vrchol $D$ ${zad.nazev ?? 'rovnoběžníku'} $ABCD$, když `, seznam(T.slice(0, 3))], obrazek: V(T, { pomocne: [{ od: zad.B, do: zad.C, sipka: true }, { od: zad.A, do: r.D, sipka: true }] }, utvar(T, 'vzor', ['A', 'B', 'C', null]), utvar([r.D], 'obraz', ['D'])) };
    }
    case 'obdelnik':
      return { r: postupObdelniku(zad.body, zad.co), titulek: [`${zad.co} útvaru `, seznam(zad.body)], obrazek: V(zad.body, utvar(zad.body)) };
    case 'trojuhelnik': {
      const r = postupTrojuhelniku(zad.body);
      return { r, titulek: ['obsah trojúhelníku ', seznam(zad.body)], obrazek: V(zad.body, vyska(zad.body, r.pata), utvar(zad.body)) };
    }
    case 'pata': {
      const r = postupPaty(zad.body);
      return { r, titulek: ['pata výšky z vrcholu $C$ v trojúhelníku ', seznam(zad.body)], obrazek: V([...zad.body, r.P], vyska(zad.body, r.P), utvar(zad.body), utvar([r.P], 'obraz', ['P'])) };
    }
    case 'uhlopricky': {
      const r = postupUhlopricek(zad.body);
      const [A, B, C, D] = zad.body;
      return { r, titulek: ['průsečík úhlopříček rovnoběžníku ', seznam(zad.body)], obrazek: V(zad.body, { pomocne: [{ od: A, do: C }, { od: B, do: D }] }, utvar(zad.body), utvar([r.P], 'obraz', ['P'])) };
    }
    case 'opsana': {
      const r = postupOpsane(zad.body);
      const [A, B, C] = zad.body;
      return {
        r,
        titulek: ['střed kružnice opsané trojúhelníku ', seznam(zad.body)],
        obrazek: V(zad.body, { pomocne: [{ od: stredB(A, C), do: r.P }, { od: stredB(B, C), do: r.P }], prave: [{ V: C, P: A, Q: B }] }, utvar(zad.body), utvar([r.P], 'obraz', ['S'])),
      };
    }
    case 'cesta': {
      const r = postupCesty(zad.A, zad.kroky);
      return { r, titulek: ['kam dojdeš z bodu ', texJ('A', zad.A)], obrazek: V(r.body, { pomocne: r.body.slice(1).map((P, i) => ({ od: r.body[i], do: P, sipka: true })) }, utvar([zad.A]), utvar([r.konec], 'obraz', ['B'])) };
    }
  }
}

/** Čárkovaná výška z C na přímku AB (i s prodloužením strany, když je pata mimo ni). */
function vyska([A, B, C]: Bod[], P: Bod): Partial<ObrazekSit> {
  if (stejne(C, P) || stejne(P, A) || stejne(P, B)) return {};
  const i = A[1] === B[1] ? 0 : 1;
  const mimo = P[i] < Math.min(A[i], B[i]) || P[i] > Math.max(A[i], B[i]);
  const blizsi = Math.abs(P[i] - A[i]) < Math.abs(P[i] - B[i]) ? A : B;
  return { pomocne: [{ od: C, do: P }, ...(mimo ? [{ od: blizsi, do: P }] : [])], prave: [{ V: P, P: C, Q: mimo ? blizsi : A }] };
}
