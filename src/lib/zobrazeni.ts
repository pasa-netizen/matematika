// Shodná zobrazení (témata 2.29 a 2.30): osová souměrnost, středová souměrnost, posunutí
// a otočení ve čtvercové síti, jejich skládání, osově a středově souměrné útvary.
// Body sítě mají celé souřadnice [x; y], x roste doprava, y nahoru. Žákovi souřadnice neukazujeme
// (soustava souřadnic je až téma 2.37): postup počítá čtverečky doprava, doleva, nahoru, dolů.
//
// Pojmy, vztahy a postupy ověřeny z více zdrojů, které se shodují:
//   - RVP ZV 2025, MAT-MAT-003-ZV9-007, metodická podpora: Na cestě „Rozpozná dvojice shodných
//     dvojrozměrných útvarů (v osové a středové souměrnosti, v posunutí, v otočení) a určí typ
//     zobrazení.“; Splněno „Popíše a používá geometrická zobrazení dvourozměrných obrazců (tzn. osová
//     souměrnost, středová souměrnost, otočení, posunutí, podobnost).“ a „Popíše a používá
//     geometrická zobrazení složená ze dvou zobrazení“; 1. stupeň ZV5: „Rozpozná osově souměrné
//     dvojrozměrné útvary a určí jejich osu souměrnosti.“;
//   - Wikipedie (cs), Osová souměrnost: obraz bodu A mimo osu leží „na polopřímce opačné k SA“
//     (S je průmět do osy) „ve stejné vzdálenosti od S jako bod A“, „Body ležící na ose souměrnosti
//     jsou právě všechny její samodružné body.“, „zachovává vzdálenosti (i úhly)“, „v rovině mění
//     orientaci útvarů“; úsečka má dvě osy, rovnoramenný (ne rovnostranný) trojúhelník jednu,
//     trojúhelník, který není rovnoramenný, žádnou, pravidelný n-úhelník n os („rovnostranný
//     trojúhelník má tři osy souměrnosti, čtverec čtyři, pravidelný šestiúhelník šest“), u kruhu
//     a kružnice „každá přímka … procházející středem je osou souměrnosti“;
//   - Wikipedie (cs), Středová souměrnost: střed S se zobrazí sám na sebe, bod A ≠ S na bod A′ „na
//     polopřímce opačné k SA“ „ve stejné vzdálenosti od S“, „v rovině i orientaci“ zachovává,
//     „Obdélník, čtverec, kosočtverec, pravidelný šestiúhelník nebo kruh jsou příklady středově
//     souměrných obrazců“, mnohoúhelník s lichým počtem vrcholů středově souměrný není, středová
//     souměrnost „je v rovině shodná s otočením o 180 stupňů“;
//   - Wikipedie (cs), Posunutí (geometrie): „každý bod se zobrazí na bod posunutý o stejný vektor“,
//     nemá „žádný pevný bod“, „Tvar a velikost … se při posunutí nemění“; Otočení: obraz bodu A ≠ S
//     je A′, pro který |SA| = |SA′| a úhel ASA′ má velikost α, „Obrazem středu otočení S je opět
//     bod S“;
//   - Wikipedie (cs), Shodné zobrazení: posunutí, otočení a středová souměrnost „jsou přímé shodnosti
//     …, zachovávají orientaci“, osové souměrnosti „mění orientaci“; „Složením dvou středových
//     souměrností je posunutí.“, „Složením dvou osových souměrností se stejnou osou je identita.“,
//     „s různými rovnoběžnými osami je posunutí“, „s různoběžnými osami je otočení kolem průsečíku
//     os“; Wikipedie (cs), Rovnoběžník: „Čtyřúhelník je rovnoběžník, právě když má střed
//     souměrnosti.“; Obdélník a Kosočtverec: dvě osy souměrnosti; Lichoběžník: rovnoramenný
//     lichoběžník je osově souměrný „podle jediné přímky, spojnice středů základen“;
//   - V. Chytrý, J. Prchalová: Geometrie s didaktikou II, PF UJEP 2013, kap. 3.2: značení O(o),
//     S(S), T, R(S, α); osová souměrnost: „přímka o je osou úsečky XX′“, samodružné body „všechny
//     body na ose o“; středová: „Samodružné body: pouze bod S.“, „Obrazem úsečky je úsečka s ní
//     shodná a rovnoběžná.“; posunutí: „Samodružné body: žádné“; otočení: |SX| = |SX′| a orientovaný
//     úhel XSX′ má velikost α; skládání: dvě rovnoběžné osy dají posunutí, „Velikost vektoru posunutí
//     bude dvojnásobná, než je vzdálenost těchto os.“, dvě různoběžné osy otočení s „dvojnásobný[m]
//     úhl[em], než svírají tyto dvě osy“, dvě kolmé osy středovou souměrnost; přímé shodnosti:
//     identita, posunutí, otočení, středová souměrnost; nepřímé: osová souměrnost;
//   - Matematika 7, Středová souměrnost (pracovní text, matika-note7.websnadno.cz): „Zápis:
//     S (S): A → A´“, „Střed souměrnosti je samodružný bod.“, konstrukce: kružítkem přeneseme
//     vzdálenost |AS| na polopřímku opačnou k SA; Matematika 6, Osová souměrnost – příklady 2
//     (matika-note6.websnadno.cz): „Kolik os souměrnosti má každá a) úsečka b) polopřímka c) přímka“;
//   - matweb.cz, Osová souměrnost a Středová souměrnost: ve čtvercové síti „spočítejte čtverečky
//     k ose a stejný počet naneste na druhou stranu“, „Střed S je sám svým obrazem“, „Středová
//     souměrnost se středem S otočí útvar kolem bodu S o 180°“, strana obrazu ve středové souměrnosti
//     je rovnoběžná se stranou vzoru; tabulky os souměrnosti útvarů a písmen;
//   - Wikipedia (en), Úhel / Rotation (mathematics): kladný smysl otáčení je proti směru hodinových
//     ručiček („a counterclockwise turn has a positive magnitude“); Wikipedie (cs), Úhel: „kladnou
//     orientací (proti směru hodinových ručiček)“; Wikipedia (en), Rotational symmetry: útvar se
//     nezmění otočením o 360°/n; Wikipedia (en), Reflection symmetry a Parallelogram: osově souměrné
//     čtyřúhelníky jsou deltoidy, kosočtverce, rovnoramenné lichoběžníky (a obdélníky, čtverce),
//     rovnoběžník se dvěma osami je kosočtverec nebo obdélník.
// Výsledky testy porovnávají se zdroji a s nezávislým výpočtem v reálných číslech (zobrazeni.test.ts):
// osy útvarů se hledají geometricky, ne z tabulky.

import type { Krok } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';
import { kratR, prectiCislo, r, texR, type R } from './mocniny-deseti.ts';

export class ChybaZ extends Error {}

export type Bod = [number, number];

/** Osa: svislá x = k, vodorovná y = k, šikmá rostoucí y = x + k (╱), šikmá klesající y = −x + k (╲). */
export interface Osa {
  smer: 'svisla' | 'vodorovna' | 'rostouci' | 'klesajici';
  k: number;
}

/** Úhel otočení ve stupních: kladný proti směru hodinových ručiček. */
export type UhelOtoceni = 90 | -90 | 180;

export type Zobr =
  | { typ: 'osova'; osa: Osa; jmeno?: string }
  | { typ: 'stredova'; S: Bod; jmeno?: string }
  /** posunutí o v[0] čtverečků doprava a v[1] nahoru (šipka z bodu od) */
  | { typ: 'posunuti'; v: Bod; od?: Bod; jmena?: [string, string] }
  | { typ: 'otoceni'; S: Bod; uhel: UhelOtoceni; jmeno?: string };

// ---------------------------------------------------------------------------
// Obraz bodu (přesně, celá čísla)

export function obrazOsa(o: Osa, [x, y]: Bod): Bod {
  switch (o.smer) {
    case 'svisla':
      return [2 * o.k - x, y];
    case 'vodorovna':
      return [x, 2 * o.k - y];
    case 'rostouci':
      return [y - o.k, x + o.k];
    case 'klesajici':
      return [o.k - y, o.k - x];
  }
}

/** Bez záporné nuly (−0 by se lišilo při porovnání bodů). */
const bez0 = ([x, y]: Bod): Bod => [x + 0, y + 0];

export function otoc([dx, dy]: Bod, uhel: UhelOtoceni): Bod {
  return bez0(uhel === 90 ? [-dy, dx] : uhel === -90 ? [dy, -dx] : [-dx, -dy]);
}

export function obraz(z: Zobr, P: Bod): Bod {
  return bez0(obraz_(z, P));
}

function obraz_(z: Zobr, P: Bod): Bod {
  switch (z.typ) {
    case 'osova':
      return obrazOsa(z.osa, P);
    case 'stredova':
      return [2 * z.S[0] - P[0], 2 * z.S[1] - P[1]];
    case 'posunuti':
      return [P[0] + z.v[0], P[1] + z.v[1]];
    case 'otoceni': {
      const d = otoc([P[0] - z.S[0], P[1] - z.S[1]], z.uhel);
      return [z.S[0] + d[0], z.S[1] + d[1]];
    }
  }
}

export const stejne = (P: Bod, Q: Bod) => P[0] === Q[0] && P[1] === Q[1];
export const lezNaOse = (o: Osa, P: Bod) => stejne(obrazOsa(o, P), P);

/** Orientace trojúhelníku: 1 proti směru hodinových ručiček, −1 po směru, 0 body na přímce. */
export function orientace([A, B, C]: Bod[]): -1 | 0 | 1 {
  const z = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
  return z > 1e-12 ? 1 : z < -1e-12 ? -1 : 0;
}

// ---------------------------------------------------------------------------
// Slova: čtverečky a směry

/** „1 čtvereček“, „3 čtverečky“, „5 čtverečků“ (4. pád: jdi o …). */
export function ctv(n: number): string {
  const a = Math.abs(n);
  return `${a} ${a === 1 ? 'čtvereček' : a >= 2 && a <= 4 ? 'čtverečky' : 'čtverečků'}`;
}

/** „1 úhlopříčku čtverečku“, „3 úhlopříčky čtverečků“. */
const uhlopricky = (n: number) => (n === 1 ? '1 úhlopříčku čtverečku' : `${n} ${n <= 4 ? 'úhlopříčky' : 'úhlopříček'} čtverečků`);

const VODOROVNE = (n: number) => (n > 0 ? 'doprava' : 'doleva');
const SVISLE = (n: number) => (n > 0 ? 'nahoru' : 'dolů');
const VPRAVO = (n: number) => (n > 0 ? 'vpravo' : 'vlevo');
const NAD = (n: number) => (n > 0 ? 'nad' : 'pod');

/** „o 3 čtverečky doprava a 2 nahoru“, „o 4 čtverečky dolů“; nulový posun „nikam“. */
export function cesta([dx, dy]: Bod): string {
  if (dx === 0 && dy === 0) return 'nikam (zůstane na místě)';
  if (dy === 0) return `o ${ctv(dx)} ${VODOROVNE(dx)}`;
  if (dx === 0) return `o ${ctv(dy)} ${SVISLE(dy)}`;
  return `o ${ctv(dx)} ${VODOROVNE(dx)} a ${Math.abs(dy)} ${SVISLE(dy)}`;
}

/** Prvočárka v LaTeXu: A' → A' (KaTeX), u dvou čárek A''. */
const jmT = (j: string) => j;

/** Výsledek do odpovědi a do závěru postupu: kde leží obraz vzhledem ke vzoru. */
export function texPolohy(P: Bod, Q: Bod, jmP: string, jmQ: string): string {
  const d: Bod = [Q[0] - P[0], Q[1] - P[1]];
  if (d[0] === 0 && d[1] === 0) return `${jmT(jmQ)} = ${jmT(jmP)}`;
  return `\\text{${jmQ} je od ${jmP} ${cesta(d)}}`;
}

// ---------------------------------------------------------------------------
// Popisy zobrazení

export const NAZEV_TYPU: Record<Zobr['typ'], string> = {
  osova: 'osová souměrnost',
  stredova: 'středová souměrnost',
  posunuti: 'posunutí',
  otoceni: 'otočení',
};

export function popisOsy(o: Osa): string {
  return o.smer === 'svisla' ? 'svislá' : o.smer === 'vodorovna' ? 'vodorovná' : 'šikmá';
}

/** Popis zobrazení ve větě: „osová souměrnost podle osy o“, „otočení kolem S o 90° proti směru hodinových ručiček“. */
export function popisZobrazeni(z: Zobr): string {
  switch (z.typ) {
    case 'osova':
      return `osová souměrnost podle osy $${z.jmeno ?? 'o'}$`;
    case 'stredova':
      return `středová souměrnost se středem $${z.jmeno ?? 'S'}$`;
    case 'posunuti':
      return z.jmena ? `posunutí určené šipkou $${z.jmena[0]}${z.jmena[1]}$` : `posunutí ${cesta(z.v)}`;
    case 'otoceni':
      return `otočení kolem bodu $${z.jmeno ?? 'S'}$ o $${Math.abs(z.uhel)}^\\circ$${z.uhel === 180 ? '' : z.uhel > 0 ? ' proti směru hodinových ručiček' : ' po směru hodinových ručiček'}`;
  }
}

// ---------------------------------------------------------------------------
// Postup: obraz jednoho bodu

export interface ReseniZ extends ReseniZobrazeni {
  obraz: Bod;
}

const OTOC_SLOVA: Record<string, Record<string, string>> = {
  '90': { doprava: 'nahoru', nahoru: 'doleva', doleva: 'dolů', dolů: 'doprava' },
  '-90': { doprava: 'dolů', dolů: 'doleva', doleva: 'nahoru', nahoru: 'doprava' },
  '180': { doprava: 'doleva', doleva: 'doprava', nahoru: 'dolů', dolů: 'nahoru' },
};

/** Kroky, jak najít obraz bodu P (jméno jm, obraz jmO). */
export function krokyBodu(z: Zobr, P: Bod, jm = 'A', jmO = `${jm}'`, volby: { uvod?: boolean; pata?: string } = {}): { kroky: Krok[]; obraz: Bod } {
  const uvod = volby.uvod ?? true;
  const pt = volby.pata ?? 'P';
  const Q = obraz(z, P);
  const kroky: Krok[] = [];
  const J = `$${jm}$`;
  const JO = `$${jmO}$`;
  switch (z.typ) {
    case 'osova': {
      const o = z.osa;
      const on = `$${z.jmeno ?? 'o'}$`;
      if (lezNaOse(o, P)) {
        kroky.push({ popis: `Bod ${J} leží na ose ${on}. Body osy se zobrazí samy na sebe, jsou samodružné: ${JO} je totéž místo jako ${J}.` });
        break;
      }
      if (o.smer === 'svisla' || o.smer === 'vodorovna') {
        const svisla = o.smer === 'svisla';
        const d = svisla ? P[0] - o.k : P[1] - o.k;
        const kolmice = svisla ? 'vodorovně, po řádku sítě' : 'svisle, po sloupci sítě';
        if (pt) {
          if (uvod) kroky.push({ popis: `Osa ${on} je ${svisla ? 'svislá' : 'vodorovná'}. Kolmice k ní z bodu ${J} vede ${kolmice}. Na ose leží pata kolmice $${pt}$.` });
          kroky.push({ popis: `Bod ${J} je ${ctv(d)} ${svisla ? VPRAVO(d) : NAD(d)} ${svisla ? 'od osy' : 'osou'}:`, latex: `|${jm}${pt}| = ${Math.abs(d)}` });
          kroky.push({
            popis: `Obraz ${JO} leží na téže kolmici na druhé straně osy, stejně daleko: ${ctv(d)} ${svisla ? VPRAVO(-d) : NAD(-d)} ${svisla ? 'od osy' : 'osou'}.`,
            latex: `|${pt}${jmO}| = |${jm}${pt}| = ${Math.abs(d)}`,
          });
        } else {
          if (uvod) kroky.push({ popis: `Osa ${on} je ${svisla ? 'svislá' : 'vodorovná'}. Kolmice k ní vede ${kolmice}.` });
          kroky.push({ popis: `Bod ${J} je ${ctv(d)} ${svisla ? VPRAVO(d) : NAD(d)} ${svisla ? 'od osy' : 'osou'}. Obraz ${JO} leží na téže kolmici ${ctv(d)} ${svisla ? VPRAVO(-d) : NAD(-d)} ${svisla ? 'od osy' : 'osou'}.` });
        }
      } else {
        const rost = o.smer === 'rostouci';
        // posun z P do obrazu: n · (1; −1) u rostoucí osy, n · (1; 1) u klesající
        const n = rost ? P[1] - P[0] - o.k : o.k - P[0] - P[1];
        const smer = rost ? (n > 0 ? 'doprava dolů' : 'doleva nahoru') : n > 0 ? 'doprava nahoru' : 'doleva dolů';
        kroky.push({ popis: `Osa ${on} je šikmá, vede úhlopříčně přes čtverečky. Kolmice k ní vede také úhlopříčně, ale druhým směrem: z bodu ${J} ${smer}.` });
        kroky.push({
          popis:
            Math.abs(n) % 2 === 0
              ? `Po kolmici dojdeš k ose přes ${uhlopricky(Math.abs(n) / 2)}. Stejně daleko pokračuj za osu.`
              : `Osa protne kolmici uprostřed čtverečku. Za osou musíš jít stejně daleko jako před ní.`,
        });
        kroky.push({ popis: `Celkem projdeš ${uhlopricky(Math.abs(n))}, tedy ${cesta([Q[0] - P[0], Q[1] - P[1]])}. Tam leží ${JO}.` });
      }
      break;
    }
    case 'stredova': {
      const S = z.S;
      const sn = `$${z.jmeno ?? 'S'}$`;
      if (stejne(P, S)) {
        kroky.push({ popis: `Bod ${J} je střed souměrnosti. Střed se zobrazí sám na sebe, je samodružný: ${JO} je totéž místo jako ${J}.` });
        break;
      }
      const d: Bod = [S[0] - P[0], S[1] - P[1]];
      kroky.push({ popis: `Spoj bod ${J} se středem ${sn}. Od ${J} ke středu vede cesta ${cesta(d)}.` });
      kroky.push({ popis: `Obraz ${JO} leží na přímce $${jm}${z.jmeno ?? 'S'}$ za středem, stejně daleko. Od středu ${sn} proto jdi znovu ${cesta(d)}.`, latex: `|${z.jmeno ?? 'S'}${jmO}| = |${jm}${z.jmeno ?? 'S'}|` });
      break;
    }
    case 'posunuti': {
      const sp = z.jmena ? `Šipka $${z.jmena[0]}${z.jmena[1]}$ vede` : 'Posunutí vede';
      if (uvod) kroky.push({ popis: `${sp} ${cesta(z.v)}. Při posunutí se o stejný kus a stejným směrem posune každý bod.` });
      kroky.push({ popis: `Od bodu ${J} proto jdi ${cesta(z.v)}. Tam leží ${JO}.` });
      break;
    }
    case 'otoceni': {
      const S = z.S;
      const sj = z.jmeno ?? 'S';
      const sn = `$${sj}$`;
      if (stejne(P, S)) {
        kroky.push({ popis: `Bod ${J} je střed otočení. Střed se při otáčení nehne: ${JO} je totéž místo jako ${J}.` });
        break;
      }
      const d: Bod = [P[0] - S[0], P[1] - S[1]];
      const d2 = otoc(d, z.uhel);
      const kus = (n: number, slovo: string) => `${Math.abs(n)} ${slovo}`;
      const casti: [number, string][] = [];
      if (d[0]) casti.push([d[0], VODOROVNE(d[0])]);
      if (d[1]) casti.push([d[1], SVISLE(d[1])]);
      kroky.push({ popis: `Od středu ${sn} k bodu ${J} vede cesta ${cesta(d)}.` });
      if (z.uhel === 180) {
        kroky.push({ popis: `Otočení o $180^\\circ$ je středová souměrnost se středem ${sn}. Každý krok cesty se obrátí: ${casti.map(([n, s]) => `z „${kus(n, s)}“ bude „${kus(n, OTOC_SLOVA['180'][s])}“`).join(', ')}.` });
      } else {
        const smer = z.uhel > 0 ? 'proti směru hodinových ručiček' : 'po směru hodinových ručiček';
        kroky.push({
          popis: `Otáčíš o $90^\\circ$ ${smer}. Celá cesta od středu se otočí, každý její krok o čtvrt otáčky: ${casti.map(([n, s]) => `z „${kus(n, s)}“ bude „${kus(n, OTOC_SLOVA[String(z.uhel)][s])}“`).join(', ')}.`,
        });
      }
      kroky.push({ popis: `Od středu ${sn} k obrazu ${JO} proto vede cesta ${cesta(d2)}. Úsečky $${sj}${jm}$ a $${sj}${jmO}$ jsou stejně dlouhé${z.uhel === 180 ? ' a leží na jedné přímce' : ' a svírají pravý úhel'}.` });
      break;
    }
  }
  return { kroky, obraz: Q };
}

export function postupBodu(z: Zobr, P: Bod, jm = 'A', jmO = `${jm}'`): ReseniZ {
  const { kroky, obraz: Q } = krokyBodu(z, P, jm, jmO);
  return { kroky, obraz: Q, zadaniTex: `${jm} \\to ${jmO}`, zaverTex: texPolohy(P, Q, jm, jmO) };
}

/** Složení dvou zobrazení: nejdřív z1 (A → A'), pak z2 (A' → A''). */
export function postupSlozeni(z1: Zobr, z2: Zobr, P: Bod, jm = 'A'): ReseniZ {
  const a = krokyBodu(z1, P, jm, `${jm}'`, { pata: '' });
  const b = krokyBodu(z2, a.obraz, `${jm}'`, `${jm}''`, { pata: '' });
  const kroky: Krok[] = [
    { popis: `Nejdřív ${popisZobrazeni(z1)}: najdi obraz $${jm}'$ bodu $${jm}$.` },
    ...a.kroky,
    { popis: `Pak ${popisZobrazeni(z2)}: najdi obraz $${jm}''$ bodu $${jm}'$.` },
    ...b.kroky,
  ];
  return { kroky, obraz: b.obraz, zadaniTex: `${jm} \\to ${jm}' \\to ${jm}''`, zaverTex: texPolohy(P, b.obraz, jm, `${jm}''`) };
}

// ---------------------------------------------------------------------------
// Rozpoznání zobrazení ze tří dvojic bodů (vzor → obraz)

export type TypZobrazeni = 'osova' | 'stredova' | 'posunuti' | 'otoceni90' | 'otoceni-90' | 'identita' | 'posunutaSoumernost';

/**
 * Typ shodnosti, která zobrazí body P[i] na Q[i] (P nesmí ležet na přímce). Spočítá lineární
 * část z rozdílů a posun; osovou souměrnost odliší od posunuté souměrnosti podle samodružného bodu.
 */
export function rozpoznej(P: Bod[], Q: Bod[]): TypZobrazeni {
  const u: Bod = [P[1][0] - P[0][0], P[1][1] - P[0][1]];
  const w: Bod = [P[2][0] - P[0][0], P[2][1] - P[0][1]];
  const u2: Bod = [Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]];
  const w2: Bod = [Q[2][0] - Q[0][0], Q[2][1] - Q[0][1]];
  const det = u[0] * w[1] - u[1] * w[0];
  if (Math.abs(det) < 1e-12) throw new ChybaZ('Body vzoru leží na přímce.');
  // matice M s M·u = u2, M·w = w2: M = [u2 w2] · [u w]⁻¹
  const inv = [
    [w[1] / det, -w[0] / det],
    [-u[1] / det, u[0] / det],
  ];
  const M = [
    [u2[0] * inv[0][0] + w2[0] * inv[1][0], u2[0] * inv[0][1] + w2[0] * inv[1][1]],
    [u2[1] * inv[0][0] + w2[1] * inv[1][0], u2[1] * inv[0][1] + w2[1] * inv[1][1]],
  ];
  const t: Bod = [Q[0][0] - (M[0][0] * P[0][0] + M[0][1] * P[0][1]), Q[0][1] - (M[1][0] * P[0][0] + M[1][1] * P[0][1])];
  const je = (a: number, b: number) => Math.abs(a - b) < 1e-9;
  const D = M[0][0] * M[1][1] - M[0][1] * M[1][0];
  if (!je(Math.abs(D), 1) || !je(M[0][0] ** 2 + M[1][0] ** 2, 1)) throw new ChybaZ('Nejde o shodné zobrazení.');
  if (D > 0) {
    if (je(M[0][0], 1) && je(M[1][0], 0)) return je(t[0], 0) && je(t[1], 0) ? 'identita' : 'posunuti';
    if (je(M[0][0], -1) && je(M[1][0], 0)) return 'stredova';
    if (je(M[0][0], 0) && je(M[1][0], 1)) return 'otoceni90';
    if (je(M[0][0], 0) && je(M[1][0], -1)) return 'otoceni-90';
    throw new ChybaZ('Otočení o jiný úhel.');
  }
  // nepřímá: osová souměrnost má samodružný bod, tedy (M − I)x = −t má řešení ⇔ M·t = −t
  const Mt: Bod = [M[0][0] * t[0] + M[0][1] * t[1], M[1][0] * t[0] + M[1][1] * t[1]];
  return je(Mt[0], -t[0]) && je(Mt[1], -t[1]) ? 'osova' : 'posunutaSoumernost';
}

// ---------------------------------------------------------------------------
// Souměrné útvary: osy a střed souměrnosti hledá geometrie, ne tabulka

export interface Utvar {
  id: string;
  /** název do zadání: „čtverec“, „písmeno H“ */
  nazev: string;
  /** lomené čáry (uzavřený mnohoúhelník opakuje první bod na konci) */
  cary: Bod[][];
  /** kruh se středem a poloměrem (osy: nekonečně mnoho) */
  kruh?: { S: Bod; r: number };
  /** počet os podle zdrojů (Wikipedie, matweb.cz, pracovní listy); testy ho porovnají s výpočtem */
  osy: number | 'nekonecne';
  /** je středově souměrný (podle zdrojů) */
  stredova: boolean;
}

const pravidelny = (n: number, R: number, natoceni = 90): Bod[] => {
  const b: Bod[] = [];
  for (let i = 0; i <= n; i++) {
    const a = ((natoceni + (360 * i) / n) * Math.PI) / 180;
    b.push([R * Math.cos(a), R * Math.sin(a)]);
  }
  return b;
};

export const UTVARY: Utvar[] = [
  { id: 'usecka', nazev: 'úsečka', cary: [[[0, 0], [4, 0]]], osy: 2, stredova: true },
  { id: 'ctverec', nazev: 'čtverec', cary: [[[0, 0], [3, 0], [3, 3], [0, 3], [0, 0]]], osy: 4, stredova: true },
  { id: 'obdelnik', nazev: 'obdélník', cary: [[[0, 0], [4.4, 0], [4.4, 2.6], [0, 2.6], [0, 0]]], osy: 2, stredova: true },
  { id: 'kosoctverec', nazev: 'kosočtverec', cary: [[[0, 1.6], [2.4, 0], [4.8, 1.6], [2.4, 3.2], [0, 1.6]]], osy: 2, stredova: true },
  { id: 'kosodelnik', nazev: 'kosodélník', cary: [[[0, 0], [3.4, 0], [4.6, 2.4], [1.2, 2.4], [0, 0]]], osy: 0, stredova: true },
  { id: 'lichobeznikR', nazev: 'rovnoramenný lichoběžník', cary: [[[0, 0], [4.6, 0], [3.5, 2.4], [1.1, 2.4], [0, 0]]], osy: 1, stredova: false },
  { id: 'lichobeznik', nazev: 'lichoběžník (obecný)', cary: [[[0, 0], [4.6, 0], [3.8, 2.4], [0.6, 2.4], [0, 0]]], osy: 0, stredova: false },
  { id: 'deltoid', nazev: 'deltoid', cary: [[[0, 0], [1.7, 1.8], [0, 4.4], [-1.7, 1.8], [0, 0]]], osy: 1, stredova: false },
  { id: 'trojRovnostranny', nazev: 'rovnostranný trojúhelník', cary: [pravidelny(3, 2.2)], osy: 3, stredova: false },
  { id: 'trojRovnoramenny', nazev: 'rovnoramenný trojúhelník', cary: [[[0, 0], [3.6, 0], [1.8, 3.4], [0, 0]]], osy: 1, stredova: false },
  { id: 'trojObecny', nazev: 'obecný (různostranný) trojúhelník', cary: [[[0, 0], [4.4, 0], [1.2, 2.8], [0, 0]]], osy: 0, stredova: false },
  { id: 'petiuhelnik', nazev: 'pravidelný pětiúhelník', cary: [pravidelny(5, 2)], osy: 5, stredova: false },
  { id: 'sestiuhelnik', nazev: 'pravidelný šestiúhelník', cary: [pravidelny(6, 2, 0)], osy: 6, stredova: true },
  { id: 'kruh', nazev: 'kruh', cary: [], kruh: { S: [0, 0], r: 2 }, osy: 'nekonecne', stredova: true },
  // písmena z rovných čar (souměrnost nezávisí na písmu)
  { id: 'A', nazev: 'písmeno A', cary: [[[0, 0], [1.5, 4], [3, 0]], [[0.75, 2], [2.25, 2]]], osy: 1, stredova: false },
  { id: 'H', nazev: 'písmeno H', cary: [[[0, 0], [0, 4]], [[2.8, 0], [2.8, 4]], [[0, 2], [2.8, 2]]], osy: 2, stredova: true },
  { id: 'I', nazev: 'písmeno I', cary: [[[0, 0], [0, 4]]], osy: 2, stredova: true },
  { id: 'T', nazev: 'písmeno T', cary: [[[0, 4], [3, 4]], [[1.5, 4], [1.5, 0]]], osy: 1, stredova: false },
  { id: 'V', nazev: 'písmeno V', cary: [[[0, 4], [1.5, 0], [3, 4]]], osy: 1, stredova: false },
  { id: 'M', nazev: 'písmeno M', cary: [[[0, 0], [0, 4], [1.6, 1.6], [3.2, 4], [3.2, 0]]], osy: 1, stredova: false },
  { id: 'E', nazev: 'písmeno E', cary: [[[2.8, 4], [0, 4], [0, 0], [2.8, 0]], [[0, 2], [2.2, 2]]], osy: 1, stredova: false },
  { id: 'X', nazev: 'písmeno X', cary: [[[0, 0], [3, 4]], [[0, 4], [3, 0]]], osy: 2, stredova: true },
  { id: 'N', nazev: 'písmeno N', cary: [[[0, 0], [0, 4], [3, 0], [3, 4]]], osy: 0, stredova: true },
  { id: 'Z', nazev: 'písmeno Z', cary: [[[0, 4], [3, 4], [0, 0], [3, 0]]], osy: 0, stredova: true },
  { id: 'L', nazev: 'písmeno L', cary: [[[0, 4], [0, 0], [2.4, 0]]], osy: 0, stredova: false },
  { id: 'F', nazev: 'písmeno F', cary: [[[2.8, 4], [0, 4], [0, 0]], [[0, 2], [2, 2]]], osy: 0, stredova: false },
];

export const utvar = (id: string): Utvar => {
  const u = UTVARY.find((x) => x.id === id);
  if (!u) throw new ChybaZ(`Neznámý útvar ${id}.`);
  return u;
};

type Usecka = [Bod, Bod];
const useckyUtvaru = (u: Utvar): Usecka[] => u.cary.flatMap((c) => c.slice(1).map((b, i) => [c[i], b] as Usecka));

/** Těžiště všech krajních bodů úseček: každá souměrnost útvaru ho nechá na místě. */
export function stredUtvaru(u: Utvar): Bod {
  if (u.kruh) return u.kruh.S;
  const body = useckyUtvaru(u).flat();
  return [body.reduce((s, b) => s + b[0], 0) / body.length, body.reduce((s, b) => s + b[1], 0) / body.length];
}

const EPS = 1e-7;
const blizko = (P: Bod, Q: Bod) => Math.abs(P[0] - Q[0]) < EPS && Math.abs(P[1] - Q[1]) < EPS;
const stejnaUsecka = (a: Usecka, b: Usecka) => (blizko(a[0], b[0]) && blizko(a[1], b[1])) || (blizko(a[0], b[1]) && blizko(a[1], b[0]));

/** Zobrazí f všechny úsečky útvaru na úsečky útvaru? */
function zachova(u: Utvar, f: (P: Bod) => Bod): boolean {
  const s = useckyUtvaru(u);
  return s.every((a) => s.some((b) => stejnaUsecka([f(a[0]), f(a[1])], b)));
}

/** Souměrnost podle přímky bodem G se směrem (cos θ; sin θ) v reálných číslech. */
export function zrcadli(P: Bod, G: Bod, theta: number): Bod {
  const c = Math.cos(2 * theta);
  const s = Math.sin(2 * theta);
  const x = P[0] - G[0];
  const y = P[1] - G[1];
  return [G[0] + c * x + s * y, G[1] + s * x - c * y];
}

/**
 * Osy souměrnosti útvaru jako úhly (0 ≤ θ < π) přímek těžištěm. Kandidáti: směry k bodům
 * útvaru (bod na ose) a kolmice k spojnicím dvojic bodů (bod a jeho obraz). Kruh: nekonečně.
 */
export function osyUtvaru(u: Utvar): number[] | 'nekonecne' {
  if (u.kruh) return 'nekonecne';
  const G = stredUtvaru(u);
  const body = useckyUtvaru(u).flat();
  const kand: number[] = [];
  const pridej = (t: number) => {
    let x = t % Math.PI;
    if (x < 0) x += Math.PI;
    if (Math.PI - x < 1e-9) x = 0;
    if (!kand.some((y) => Math.abs(y - x) < 1e-7)) kand.push(x);
  };
  for (const P of body) if (!blizko(P, G)) pridej(Math.atan2(P[1] - G[1], P[0] - G[0]));
  for (const P of body) for (const Q of body) if (!blizko(P, Q)) pridej(Math.atan2(Q[1] - P[1], Q[0] - P[0]) + Math.PI / 2);
  return kand.filter((t) => zachova(u, (P) => zrcadli(P, G, t))).sort((a, b) => a - b);
}

/** Je útvar středově souměrný (podle těžiště)? */
export function jeStredove(u: Utvar): boolean {
  if (u.kruh) return true;
  const G = stredUtvaru(u);
  return zachova(u, (P) => [2 * G[0] - P[0], 2 * G[1] - P[1]]);
}

export const textOs = (n: number | 'nekonecne') => (n === 'nekonecne' ? 'nekonečně mnoho' : String(n));

// ---------------------------------------------------------------------------
// Délky (cm): bod a obraz

/** Kladná délka ze zápisu „2,5“. */
export function delka(vstup: string, co = 'Vzdálenost'): R {
  const x = prectiCislo(vstup.replace(/\s*(cm|mm|dm|m|km)\s*$/, ''));
  if (!x) throw new ChybaZ(`${co}: tomuhle zápisu nerozumím („${vstup}“). Piš číslo, třeba 2,5.`);
  if (x.c <= 0n) throw new ChybaZ(`${co} musí být kladné číslo.`);
  return x;
}

// ---------------------------------------------------------------------------
// Obrázky (kreslí komponenta ObrazekZobrazeni)

export type DruhUtvaru = 'vzor' | 'obraz' | 'obraz2' | 'navrh';

export interface ObrazekSit {
  druh: 'sit';
  /** počet čtverečků vodorovně a svisle (body sítě 0 … sirka, 0 … vyska) */
  sirka: number;
  vyska: number;
  /** levý dolní roh sítě, výchozí [0; 0] (téma 2.37: body jsou skutečné souřadnice, i záporné) */
  od?: Bod;
  /** nakreslit osy souřadnic x, y s čísly (téma 2.37) */
  souradnice?: boolean;
  osy?: { osa: Osa; jmeno?: string }[];
  stredy?: { S: Bod; jmeno?: string }[];
  /** šipka posunutí */
  sipky?: { od: Bod; do: Bod; jmena?: [string, string] }[];
  /** oblouček se šipkou: směr otočení kolem středu */
  otoceni?: { S: Bod; uhel: UhelOtoceni }[];
  /** útvary (lomené čáry, uzavřené když je zavreny) se jmény vrcholů */
  utvary?: { body: Bod[]; druh: DruhUtvaru; jmena?: (string | null)[]; zavreny?: boolean }[];
  /** samostatné body */
  body?: { P: Bod; jmeno: string; druh?: DruhUtvaru }[];
  /** pomocné čáry konstrukce (čárkovaně), u šipky se šipkou */
  pomocne?: { od: Bod; do: Bod; sipka?: boolean; pravy?: Bod }[];
  /** pravý úhel ve vrcholu V mezi směry k P a Q */
  prave?: { V: Bod; P: Bod; Q: Bod }[];
  /** obloučky úhlu otočení: střed, od, do */
  uhly?: { V: Bod; P: Bod; Q: Bod; popisek?: string }[];
}

export interface ObrazekUtvaru {
  druh: 'utvar';
  id: string;
  /** dokreslit osy souměrnosti (spočítané), nebo střed souměrnosti */
  osy?: boolean;
  stred?: boolean;
}

export type ObrazekZ = ObrazekSit | ObrazekUtvaru;

/** Prvky obrázku, které určují zobrazení (osa, střed, šipka, oblouček). */
export function prvkyZobrazeni(z: Zobr): Partial<ObrazekSit> {
  switch (z.typ) {
    case 'osova':
      return { osy: [{ osa: z.osa, jmeno: z.jmeno ?? 'o' }] };
    case 'stredova':
      return { stredy: [{ S: z.S, jmeno: z.jmeno ?? 'S' }] };
    case 'posunuti':
      return z.od ? { sipky: [{ od: z.od, do: [z.od[0] + z.v[0], z.od[1] + z.v[1]], jmena: z.jmena }] } : {};
    case 'otoceni':
      return { stredy: [{ S: z.S, jmeno: z.jmeno ?? 'S' }], otoceni: [{ S: z.S, uhel: z.uhel }] };
  }
}

/** Sloučení částí obrázku (pole se spojí). */
export function spojObrazky(zaklad: ObrazekSit, ...casti: Partial<ObrazekSit>[]): ObrazekSit {
  const out: ObrazekSit = { ...zaklad };
  for (const c of casti) {
    for (const [k, v] of Object.entries(c) as [keyof ObrazekSit, unknown][]) {
      if (Array.isArray(v)) (out as unknown as Record<string, unknown[]>)[k] = [...(((out as unknown as Record<string, unknown[]>)[k] as unknown[]) ?? []), ...v];
      else if (v !== undefined) (out as unknown as Record<string, unknown>)[k] = v;
    }
  }
  return out;
}

/** Pomocné čáry konstrukce obrazu bodu P → Q v zobrazení z; u svislé a vodorovné osy i pata kolmice se jménem. */
export function konstrukce(z: Zobr, P: Bod, Q: Bod, jmenoPaty?: string): Partial<ObrazekSit> {
  if (stejne(P, Q)) return {};
  switch (z.typ) {
    case 'osova': {
      const M: Bod = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
      const pata = jmenoPaty && (z.osa.smer === 'svisla' || z.osa.smer === 'vodorovna') ? { body: [{ P: M, jmeno: jmenoPaty, druh: 'navrh' as const }] } : {};
      return { pomocne: [{ od: P, do: Q }], prave: [{ V: M, P: Q, Q: osaBod(z.osa, M) }], ...pata };
    }
    case 'stredova':
      return { pomocne: [{ od: P, do: Q }] };
    case 'posunuti':
      return { pomocne: [{ od: P, do: Q, sipka: true }] };
    case 'otoceni':
      return { pomocne: [{ od: z.S, do: P }, { od: z.S, do: Q }], ...(z.uhel === 180 ? {} : { prave: [{ V: z.S, P, Q }] }) };
  }
}

/** Jiný bod osy než M (pro značku pravého úhlu). */
function osaBod(o: Osa, M: Bod): Bod {
  switch (o.smer) {
    case 'svisla':
      return [M[0], M[1] + 1];
    case 'vodorovna':
      return [M[0] + 1, M[1]];
    case 'rostouci':
      return [M[0] + 1, M[1] + 1];
    case 'klesajici':
      return [M[0] + 1, M[1] - 1];
  }
}

// ---------------------------------------------------------------------------
// Řešené příklady a kalkulačka

export type ZadaniZ =
  /** obraz bodu A v zobrazení */
  | { typ: 'bod'; z: Zobr; A: Bod; sit?: [number, number] }
  /** obraz trojúhelníku (mnohoúhelníku) ABC… */
  | { typ: 'utvar'; z: Zobr; body: Bod[]; sit?: [number, number]; jmena?: string[] }
  /** složení dvou zobrazení: A → A' → A'' */
  | { typ: 'slozeni'; z1: Zobr; z2: Zobr; A: Bod; sit?: [number, number] }
  /** osy souměrnosti a střed souměrnosti útvaru */
  | { typ: 'osy'; id: string }
  /** vzdálenost bodu od obrazu: bod je d cm od osy (od středu) */
  | { typ: 'vzdalenost'; d: string; od: 'osa' | 'stred' }
  /** složení dvou souměrností: dvě rovnoběžné osy vzdálené d, dvě kolmé osy, dva středy vzdálené d, dvě osy svírající úhel */
  | { typ: 'slozeniSoumernosti'; druh: 'rovnobezne' | 'kolme' | 'stredy' | 'ruznobezne'; d: string };

const sitPro = (body: Bod[], sit?: [number, number]): [number, number] => {
  if (sit) return sit;
  const xs = body.map((b) => b[0]);
  const ys = body.map((b) => b[1]);
  return [Math.max(8, Math.max(...xs) + 1), Math.max(6, Math.max(...ys) + 1)];
};

/** Body, které musí být vidět, aby obrázek dával smysl (střed, šipka). */
function bodyZobrazeni(z: Zobr): Bod[] {
  if (z.typ === 'stredova' || z.typ === 'otoceni') return [z.S];
  if (z.typ === 'posunuti' && z.od) return [z.od, [z.od[0] + z.v[0], z.od[1] + z.v[1]]];
  return [];
}

export function kontrolaSite(body: Bod[], [w, h]: [number, number]) {
  for (const b of body) if (b[0] < 0 || b[1] < 0 || b[0] > w || b[1] > h) throw new ChybaZ('Obraz se do sítě nevejde. Zvol jiný bod nebo posuň osu, střed či šipku.');
}

export function resZ(zad: ZadaniZ): { r: ReseniZobrazeni; titulek: string[]; obrazek?: ObrazekZ } {
  switch (zad.typ) {
    case 'bod': {
      const res = postupBodu(zad.z, zad.A);
      const sit = sitPro([zad.A, res.obraz, ...bodyZobrazeni(zad.z)], zad.sit);
      kontrolaSite([zad.A, res.obraz], sit);
      const obr = spojObrazky(
        { druh: 'sit', sirka: sit[0], vyska: sit[1] },
        prvkyZobrazeni(zad.z),
        konstrukce(zad.z, zad.A, res.obraz, 'P'),
        { body: stejne(zad.A, res.obraz) ? [{ P: zad.A, jmeno: "A = A'", druh: 'vzor' }] : [{ P: zad.A, jmeno: 'A', druh: 'vzor' }, { P: res.obraz, jmeno: "A'", druh: 'obraz' }] },
      );
      return { r: res, titulek: [`${popisZobrazeni(zad.z)}: najdi obraz bodu `, 'A'], obrazek: obr };
    }
    case 'utvar': {
      const jm = zad.jmena ?? zad.body.map((_, i) => 'ABCDEF'[i]);
      const kroky: Krok[] = [];
      const obrazy: Bod[] = [];
      zad.body.forEach((P, i) => {
        const k = krokyBodu(zad.z, P, jm[i], `${jm[i]}'`, { uvod: i === 0, pata: '' });
        kroky.push({ popis: `Vrchol $${jm[i]}$: ${k.kroky[0].popis}`, latex: k.kroky[0].latex }, ...k.kroky.slice(1));
        obrazy.push(k.obraz);
      });
      const co = zad.body.length === 2 ? 'úsečky' : zad.body.length === 3 ? 'trojúhelníku' : 'útvaru';
      kroky.push({
        popis:
          zad.body.length === 2
            ? `Spoj obrazy krajních bodů. Obraz úsečky je úsečka stejně dlouhá.`
            : `Spoj obrazy vrcholů. Obraz ${co} je s ním shodný: ${zad.z.typ === 'osova' ? 'je ale překlopený, vrcholy jdou kolem dokola opačným směrem' : 'vrcholy jdou kolem dokola stejným směrem'}.`,
      });
      const sit = sitPro([...zad.body, ...obrazy, ...bodyZobrazeni(zad.z)], zad.sit);
      kontrolaSite([...zad.body, ...obrazy], sit);
      const casti = zad.body.map((P, i) => konstrukce(zad.z, P, obrazy[i]));
      const obr = spojObrazky(
        { druh: 'sit', sirka: sit[0], vyska: sit[1] },
        prvkyZobrazeni(zad.z),
        ...casti,
        { utvary: [{ body: zad.body, druh: 'vzor', jmena: jm, zavreny: true }, { body: obrazy, druh: 'obraz', jmena: jm.map((j) => `${j}'`), zavreny: true }] },
      );
      const nazev = jm.join('');
      return {
        r: { kroky, zadaniTex: `${nazev} \\to ${jm.map((j) => `${j}'`).join('')}`, zaverTex: `\\text{obraz ${co} je ${jm.map((j) => `${j}'`).join('')}}` },
        titulek: [`${popisZobrazeni(zad.z)}: sestroj obraz ${co} `, nazev],
        obrazek: obr,
      };
    }
    case 'slozeni': {
      const res = postupSlozeni(zad.z1, zad.z2, zad.A);
      const A1 = obraz(zad.z1, zad.A);
      const sit = sitPro([zad.A, A1, res.obraz, ...bodyZobrazeni(zad.z1), ...bodyZobrazeni(zad.z2)], zad.sit);
      kontrolaSite([zad.A, A1, res.obraz], sit);
      const obr = spojObrazky(
        { druh: 'sit', sirka: sit[0], vyska: sit[1] },
        prvkyZobrazeni(zad.z1),
        prvkyZobrazeni(zad.z2),
        konstrukce(zad.z1, zad.A, A1),
        konstrukce(zad.z2, A1, res.obraz),
        { body: [{ P: zad.A, jmeno: 'A', druh: 'vzor' }, { P: A1, jmeno: "A'", druh: 'obraz' }, { P: res.obraz, jmeno: "A''", druh: 'obraz2' }] },
      );
      return { r: res, titulek: ['složení dvou zobrazení: najdi bod ', "A''"], obrazek: obr };
    }
    case 'osy': {
      const u = utvar(zad.id);
      const osy = osyUtvaru(u);
      const st = jeStredove(u);
      const n = osy === 'nekonecne' ? 'nekonecne' : osy.length;
      const kroky: Krok[] = [];
      if (n === 'nekonecne') kroky.push({ popis: 'Každá přímka, která prochází středem kruhu, ho rozdělí na dvě shodné poloviny, které se po přeložení kryjí. Os je proto nekonečně mnoho.' });
      else if (n === 0) kroky.push({ popis: `Žádná přímka nerozdělí ${u.nazev.replace(/^písmeno/, 'písmeno')} na dvě části, které by se po přeložení podle ní kryly. Útvar není osově souměrný.` });
      else kroky.push({ popis: `Útvar přelož (v duchu) podle přímky tak, aby se obě poloviny kryly. Takových přímek je ${n}, jsou nakreslené čárkovaně.` });
      kroky.push({
        popis: st
          ? `Útvar je i středově souměrný: po otočení o $180^\\circ$ kolem středu (průsečíku ${u.kruh ? 'průměrů' : 'os nebo úhlopříček'}) vypadá stejně.`
          : 'Středově souměrný není: po otočení o $180^\\circ$ by vypadal jinak.',
      });
      return {
        r: { kroky, zadaniTex: `\\text{${u.nazev}}`, zaverTex: `\\text{počet os: ${textOs(n)}${st ? ', je středově souměrný' : ''}}` },
        titulek: [`kolik os souměrnosti má ${u.nazev}?`],
        obrazek: { druh: 'utvar', id: u.id, osy: true, stred: st },
      };
    }
    case 'vzdalenost': {
      const d = delka(zad.d);
      const dd = kratR(d, r(2));
      const osa = zad.od === 'osa';
      return {
        r: {
          kroky: [
            {
              popis: osa
                ? "Obraz $A'$ leží na kolmici k ose na druhé straně, stejně daleko od osy jako $A$. Úsečku $AA'$ osa půlí."
                : "Obraz $A'$ leží na přímce $AS$ za středem $S$, stejně daleko od středu jako $A$. Úsečku $AA'$ střed půlí.",
            },
          ],
          zadaniTex: osa ? `|AP| = ${texR(d)}\\ \\text{cm}` : `|AS| = ${texR(d)}\\ \\text{cm}`,
          zaverTex: `|AA'| = 2 \\cdot ${texR(d)} = ${texR(dd)}\\ \\text{cm}`,
        },
        titulek: [osa ? `bod $A$ je $${texR(d)}$ cm od osy. Jak daleko je od svého obrazu $A'$?` : `bod $A$ je $${texR(d)}$ cm od středu souměrnosti. Jak daleko je od svého obrazu $A'$?`],
      };
    }
    case 'slozeniSoumernosti': {
      if (zad.druh === 'kolme') {
        return {
          r: {
            kroky: [
              { popis: 'Bod $A$ se v první souměrnosti překlopí přes osu $o_1$ a ve druhé přes osu $o_2$. Každé překlopení obrátí orientaci, dvě překlopení ji vrátí: výsledek je přímá shodnost.' },
              { popis: 'Osy jsou kolmé, svírají $90^\\circ$. Výsledek je otočení kolem průsečíku os o dvojnásobek úhlu os:', latex: '2 \\cdot 90^\\circ = 180^\\circ' },
            ],
            zadaniTex: 'o_1 \\perp o_2',
            zaverTex: '\\text{středová souměrnost se středem v průsečíku os}',
          },
          titulek: ['složení dvou osových souměrností s kolmými osami'],
        };
      }
      if (zad.druh === 'ruznobezne') {
        const m = /^\s*(\d+)\s*°?\s*$/.exec(zad.d);
        if (!m || Number(m[1]) <= 0 || Number(m[1]) >= 90) throw new ChybaZ('Úhel os piš v celých stupních, větší než 0° a menší než 90°.');
        const a = Number(m[1]);
        return {
          r: {
            kroky: [
              { popis: 'Dvě osové souměrnosti s různoběžnými osami dají dohromady otočení kolem průsečíku os.' },
              { popis: 'Úhel otočení je dvojnásobek úhlu, který osy svírají:', latex: `2 \\cdot ${a}^\\circ = ${2 * a}^\\circ` },
            ],
            zadaniTex: `\\text{osy svírají } ${a}^\\circ`,
            zaverTex: `\\text{otočení o } ${2 * a}^\\circ`,
          },
          titulek: [`složení dvou osových souměrností, osy svírají úhel $${a}^\\circ$`],
        };
      }
      const d = delka(zad.d);
      const dd = kratR(d, r(2));
      const stredy = zad.druh === 'stredy';
      return {
        r: {
          kroky: [
            {
              popis: stredy
                ? 'Dvě středové souměrnosti jsou dvě otočení o $180^\\circ$. Dohromady se bod otočí o $360^\\circ$, tedy směr se nezmění: výsledek je posunutí.'
                : 'Dvě osové souměrnosti s rovnoběžnými osami: první překlopení obrátí orientaci, druhé ji vrátí. Výsledek je posunutí kolmo k osám.',
            },
            { popis: stredy ? 'Posunutí je o dvojnásobek vzdálenosti středů, ve směru od prvního středu ke druhému:' : 'Posunutí je o dvojnásobek vzdálenosti os, ve směru od první osy ke druhé:', latex: `2 \\cdot ${texR(d)} = ${texR(dd)}` },
          ],
          zadaniTex: stredy ? `|S_1S_2| = ${texR(d)}\\ \\text{cm}` : `\\text{vzdálenost os } ${texR(d)}\\ \\text{cm}`,
          zaverTex: `\\text{posunutí o } ${texR(dd)}\\ \\text{cm}`,
        },
        titulek: [stredy ? 'složení dvou středových souměrností, středy vzdálené ' : 'složení dvou osových souměrností s rovnoběžnými osami vzdálenými ', `${texR(d)}\\ \\text{cm}`],
      };
    }
  }
}

// ---------------------------------------------------------------------------
// Odpověď kliknutím na bod sítě

export interface RadaBodu {
  x: number;
  y: number;
  zprava: string;
}

/** Zápis vybraného bodu sítě: „3;5“. */
export const zapisBodu = (P: Bod) => `${P[0]};${P[1]}`;

export function prectiBod(vstup: string): Bod | null {
  const m = /^\s*(-?\d+)\s*;\s*(-?\d+)\s*$/.exec(vstup);
  return m ? [Number(m[1]), Number(m[2])] : null;
}

export function zkontrolujBodSite(spravne: Bod, vstup: string, rady: RadaBodu[] = []): { stav: 'spravne' | 'spatne' | 'neplatne'; zprava: string } {
  const P = prectiBod(vstup);
  if (!P) return { stav: 'neplatne', zprava: 'Klikni v síti na bod, kde leží obraz.' };
  if (stejne(P, spravne)) return { stav: 'spravne', zprava: 'Správně!' };
  const rada = rady.find((x) => x.x === P[0] && x.y === P[1]);
  return { stav: 'spatne', zprava: rada?.zprava ?? 'To není správně. Zkus to znovu, nebo si nech poradit.' };
}
