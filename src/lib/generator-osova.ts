// Generátor příkladů k tématu 2.29 (osová souměrnost). Úrovně odpovídají metodické podpoře RVP ZV 2025,
// MAT-MAT-003-ZV9-007 (a navazují na 1. stupeň ZV5: „Rozpozná osově souměrné dvojrozměrné útvary
// a určí jejich osu souměrnosti.“):
//   Na začátku: obraz bodu podle svislé a vodorovné osy ve čtvercové síti (i bod na ose), je útvar
//     osově souměrný?, vzdálenost bodu od obrazu;
//   Na cestě: „Rozpozná dvojice shodných dvojrozměrných útvarů (v osové … souměrnosti …)“: je
//     trojúhelník obrazem jiného?, obraz vrcholu trojúhelníku, počet os souměrnosti útvaru,
//     zachování délek a úhlů;
//   Splněno: „Popíše a používá geometrická zobrazení dvourozměrných obrazců“: šikmá osa, která
//     přímka je osou souměrnosti dvojice bodů, pravdivá tvrzení, slovní úlohy.
// Obrazy počítá knihovna zobrazeni.ts; typické chybné odpovědi dostanou radu.

import type { Krok } from './zlomky.ts';
import {
  UTVARY,
  konstrukce,
  obraz,
  osyUtvaru,
  postupBodu,
  prvkyZobrazeni,
  spojObrazky,
  stejne,
  textOs,
  type Bod,
  type ObrazekSit,
  type Osa,
  type RadaBodu,
  type Zobr,
} from './zobrazeni.ts';
import { r, strR, texR, kratR, delR, type R } from './mocniny-deseti.ts';
import { texU, STUPEN, type RadaUhlu } from './uhly.ts';
import type { Odpoved, Priklad, RadaOdpovedi, ReseniZobrazeni, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

export type Rng = ReturnType<typeof rng>;
export type Gen = (rr: Rng, id: string, u: Uroven) => Priklad;

export const SIRKA = 12;
export const VYSKA = 8;
export const sit = (w = SIRKA, h = VYSKA): ObrazekSit => ({ druh: 'sit', sirka: w, vyska: h });
export const vSiti = (P: Bod, w = SIRKA, h = VYSKA) => P[0] >= 0 && P[1] >= 0 && P[0] <= w && P[1] <= h;

export const vlastni = (kroky: Krok[], zaverTex: string): ReseniZobrazeni => ({ kroky, zadaniTex: '', zaverTex });

export function volba(moznosti: string[], spravne: string): Odpoved {
  return { typ: 'volba', moznosti, spravne: moznosti.indexOf(spravne) };
}

export function zamichej<T>(rr: Rng, pole: T[]): T[] {
  const a = [...pole];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rr.dalsi() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function vyberTyp<T extends string>(rr: Rng, vahy: [T, number][], typ?: string): T {
  if (typ && vahy.some(([k]) => k === typ)) return typ as T;
  const t = rr.dalsi();
  let s = 0;
  for (const [k, v] of vahy) {
    s += v;
    if (t < s) return k;
  }
  return vahy[vahy.length - 1][0];
}

/** Délka v cm jako odpověď; rady jsou typické chybné délky. */
export function odpCm(x: R, rady: [R, string][] = []): Odpoved {
  const rd: RadaOdpovedi[] = rady.filter(([h]) => !(h.c === x.c && h.j === x.j) && h.c > 0n).map(([h, zprava]) => ({ hodnota: strR(h), zprava }));
  const unik = rd.filter((a, i) => rd.findIndex((b) => b.hodnota === a.hodnota) === i);
  return { typ: 'velicina', hodnota: strR(x), jednotka: 'cm', tex: `${texR(x)}\\ \\text{cm}`, rady: unik.length ? unik : undefined };
}

export function odpUhel(s: number, rady: RadaUhlu[] = []): Odpoved {
  const ok = rady.filter((x) => x.s !== s && x.s > 0);
  return { typ: 'uhel', s, tvar: 'stupne', tex: texU(s), rady: ok.length ? ok : undefined };
}

/** Náhodná délka v cm: celá, nebo s jedním desetinným místem. */
export function nahodnaDelka(rr: Rng, od: number, do_: number, desetiny = true): R {
  const n = rr.cislo(od * 10, do_ * 10);
  return desetiny && rr.dalsi() < 0.5 ? r(n, 10) : r(Math.round(n / 10) || 1);
}

/** Rady k bodům: odstraní správný bod, body mimo síť a duplicity. */
export function rady(spravne: Bod, seznam: [Bod, string][], w = SIRKA, h = VYSKA): RadaBodu[] {
  const out: RadaBodu[] = [];
  for (const [P, zprava] of seznam) {
    if (stejne(P, spravne) || !vSiti(P, w, h) || out.some((x) => x.x === P[0] && x.y === P[1])) continue;
    out.push({ x: P[0], y: P[1], zprava });
  }
  return out;
}

/**
 * Úloha „klikni, kde leží obraz“: zadání v síti, odpověď bodSite, postup a obrázek řešení.
 * extra: další prvky do zadání (trojúhelník, už sestrojené obrazy).
 */
export function ulohaBodu(
  id: string,
  u: Uroven,
  z: Zobr,
  A: Bod,
  o: { pokyn?: string; slovni?: string; napoveda: string; rady?: [Bod, string][]; extra?: Partial<ObrazekSit>; jm?: string; w?: number; h?: number; reseni?: ReseniZobrazeni; Q?: Bod; obrReseni?: ObrazekSit },
): Priklad {
  const jm = o.jm ?? 'A';
  const w = o.w ?? SIRKA;
  const h = o.h ?? VYSKA;
  const res = o.reseni ?? postupBodu(z, A, jm);
  const Q = o.Q ?? obraz(z, A);
  const zaklad = spojObrazky(sit(w, h), prvkyZobrazeni(z), o.extra ?? {}, { body: [{ P: A, jmeno: jm, druh: 'vzor' }] });
  const reseniObr = o.obrReseni ?? spojObrazky(sit(w, h), prvkyZobrazeni(z), o.extra ?? {}, konstrukce(z, A, Q, z.typ === 'osova' ? 'P' : undefined), {
    body: stejne(A, Q) ? [{ P: A, jmeno: `${jm} = ${jm}'`, druh: 'obraz' }] : [{ P: A, jmeno: jm, druh: 'vzor' }, { P: Q, jmeno: `${jm}'`, druh: 'obraz' }],
  });
  return {
    id,
    uroven: u,
    pokyn: o.pokyn,
    slovni: o.slovni,
    zadaniTex: res.zadaniTex,
    zobrazeniTex: '',
    odpoved: { typ: 'bodSite', x: Q[0], y: Q[1], obrazek: zaklad, jmeno: `${jm}'`, tex: res.zaverTex!, rady: o.rady ? rady(Q, o.rady, w, h) : undefined },
    reseni: [{ reseni: res }],
    obrazekReseni: reseniObr,
    napoveda: o.napoveda,
  };
}

/** Náhodný bod sítě v obdélníku. */
export const bodV = (rr: Rng, x0: number, x1: number, y0: number, y1: number): Bod => [rr.cislo(x0, x1), rr.cislo(y0, y1)];

const d2 = (P: Bod, Q: Bod) => (P[0] - Q[0]) ** 2 + (P[1] - Q[1]) ** 2;

/** Různostranný trojúhelník (žádná souměrnost) s plochou aspoň 2 čtverečky; podm na vrcholy. */
export function trojuhelnik(rr: Rng, x0: number, x1: number, y0: number, y1: number, podm: (T: Bod[]) => boolean = () => true): Bod[] {
  for (let i = 0; i < 400; i++) {
    const T = [bodV(rr, x0, x1, y0, y1), bodV(rr, x0, x1, y0, y1), bodV(rr, x0, x1, y0, y1)];
    const plocha = Math.abs((T[1][0] - T[0][0]) * (T[2][1] - T[0][1]) - (T[1][1] - T[0][1]) * (T[2][0] - T[0][0])) / 2;
    const s = [d2(T[0], T[1]), d2(T[1], T[2]), d2(T[2], T[0])];
    if (plocha < 2 || new Set(s).size < 3) continue;
    if (podm(T)) return T;
  }
  throw new Error('trojúhelník se nepodařilo vybrat');
}

// ---------------------------------------------------------------------------
// Rady k osové souměrnosti

function pata(o: Osa, P: Bod): Bod {
  const Q = obraz({ typ: 'osova', osa: o }, P);
  return [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
}

export function radyOsove(o: Osa, A: Bod, jm = 'A'): [Bod, string][] {
  const Q = obraz({ typ: 'osova', osa: o }, A);
  const out: [Bod, string][] = [[A, `To je bod $${jm}$ sám. Obraz leží na druhé straně osy.`]];
  const M = pata(o, A);
  if (Number.isInteger(M[0]) && Number.isInteger(M[1])) out.push([M, 'Tohle je pata kolmice na ose. Obraz je za osou stejně daleko jako bod $' + jm + '$.']);
  const d: Bod = [Q[0] - A[0], Q[1] - A[1]];
  const delka = Math.max(Math.abs(d[0]), Math.abs(d[1]));
  if (delka > 0) {
    const u: Bod = [d[0] / delka, d[1] / delka];
    out.push([[Q[0] + u[0], Q[1] + u[1]], 'Skoro. Spočítej znovu čtverečky: obraz je od osy přesně stejně daleko jako bod $' + jm + '$.']);
    out.push([[Q[0] - u[0], Q[1] - u[1]], 'Skoro. Spočítej znovu čtverečky: obraz je od osy přesně stejně daleko jako bod $' + jm + '$.']);
  }
  if (o.smer === 'rostouci' || o.smer === 'klesajici') {
    // kolmice vedená vodorovně nebo svisle místo úhlopříčně
    const xOsy = o.smer === 'rostouci' ? A[1] - o.k : o.k - A[1];
    const yOsy = o.smer === 'rostouci' ? A[0] + o.k : o.k - A[0];
    out.push([[2 * xOsy - A[0], A[1]], 'Kolmice k šikmé ose nevede vodorovně. Veď ji úhlopříčně přes čtverečky, kolmo k ose.']);
    out.push([[A[0], 2 * yOsy - A[1]], 'Kolmice k šikmé ose nevede svisle. Veď ji úhlopříčně přes čtverečky, kolmo k ose.']);
  } else {
    // posun podél osy navíc
    const podel: Bod = o.smer === 'svisla' ? [0, 1] : [1, 0];
    for (const s of [1, -1]) out.push([[Q[0] + s * podel[0], Q[1] + s * podel[1]], `Spojnice bodu $${jm}$ a obrazu musí být kolmá k ose. Obraz leží ${o.smer === 'svisla' ? 've stejném řádku' : 've stejném sloupci'} jako $${jm}$.`]);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Úroveň 1: Na začátku

const NAPOVEDA_OSA = 'Spočítej, kolik čtverečků je bod od osy. Stejný počet čtverečků odpočítej na druhou stranu osy, po kolmici k ose.';

function nahodnaOsa(rr: Rng, smery: Osa['smer'][]): Osa {
  const smer = rr.vyber(smery);
  if (smer === 'svisla') return { smer, k: rr.cislo(4, 8) };
  if (smer === 'vodorovna') return { smer, k: rr.cislo(3, 5) };
  if (smer === 'rostouci') return { smer, k: rr.cislo(-3, 1) };
  return { smer, k: rr.cislo(7, 11) };
}

const obrazBodu: Gen = (rr, id, u) => {
  const osa = nahodnaOsa(rr, ['svisla', 'svisla', 'vodorovna']);
  const z: Zobr = { typ: 'osova', osa };
  const naOse = rr.dalsi() < 0.1;
  let A: Bod;
  do {
    A = bodV(rr, 0, SIRKA, 0, VYSKA);
    if (naOse) A = osa.smer === 'svisla' ? [osa.k, A[1]] : [A[0], osa.k];
  } while (!vSiti(obraz(z, A)) || (!naOse && stejne(obraz(z, A), A)));
  return ulohaBodu(id, u, z, A, {
    pokyn: `Sestroj obraz bodu $A$ v osové souměrnosti podle osy $o$. Klikni v síti na bod $A'$.`,
    napoveda: NAPOVEDA_OSA,
    rady: naOse ? [] : radyOsove(osa, A),
  });
};

const soumerny: Gen = (rr, id, u) => {
  const ut = rr.vyber(UTVARY.filter((x) => x.id !== 'kruh'));
  const osy = osyUtvaru(ut);
  const ano = osy === 'nekonecne' || osy.length > 0;
  const n = osy === 'nekonecne' ? 'nekonecne' : osy.length;
  const res = vlastni(
    [
      {
        popis: ano
          ? `Útvar (${ut.nazev}) jde přeložit podle přímky tak, že se obě poloviny kryjí. ${n === 1 ? 'Má jednu osu souměrnosti.' : `Má ${textOs(n)} os souměrnosti.`}`
          : `Útvar (${ut.nazev}) nejde přeložit podle žádné přímky tak, aby se obě poloviny kryly. Nemá žádnou osu souměrnosti.`,
      },
    ],
    `\\text{${ano ? 'Ano' : 'Ne'}}`,
  );
  return {
    id,
    uroven: u,
    pokyn: 'Je útvar na obrázku osově souměrný?',
    zadaniTex: '',
    zobrazeniTex: '',
    odpoved: { typ: 'anoNe', ano },
    reseni: [{ reseni: res }],
    obrazekZobrazeni: { druh: 'utvar', id: ut.id },
    obrazekReseni: { druh: 'utvar', id: ut.id, osy: true },
    napoveda: 'Představ si, že útvar přeložíš podle přímky. Útvar je osově souměrný, když se obě poloviny přesně kryjí.',
  };
};

const vzdalenost: Gen = (rr, id, u) => {
  const d = nahodnaDelka(rr, 1, 9);
  const obracene = u > 1 || rr.dalsi() < 0.3;
  const dd = kratR(d, r(2));
  if (!obracene) {
    const res = vlastni(
      [{ popis: "Obraz $A'$ leží na kolmici k ose, na druhé straně, stejně daleko od osy jako $A$. Osa půlí úsečku $AA'$." }],
      `|AA'| = 2 \\cdot ${texR(d)} = ${texR(dd)}\\ \\text{cm}`,
    );
    return {
      id,
      uroven: u,
      pokyn: `Bod $A$ je od osy $o$ vzdálený $${texR(d)}$ cm. Jak daleko je bod $A$ od svého obrazu $A'$ v osové souměrnosti podle osy $o$?`,
      zadaniTex: '',
      zobrazeniTex: '',
      odpoved: odpCm(dd, [[d, 'To je vzdálenost bodu $A$ od osy. Obraz je za osou ještě jednou tak daleko.'], [delR(d, r(2)), 'Osa úsečku $AA\'$ půlí. Celá úsečka je dvakrát delší než vzdálenost od osy.']]),
      reseni: [{ reseni: res }],
      napoveda: 'Bod a jeho obraz jsou od osy stejně daleko, každý na jedné straně.',
      jednotka: 'cm',
    };
  }
  const res = vlastni([{ popis: "Osa prochází středem úsečky $AA'$ a je k ní kolmá. Bod $A$ je od osy vzdálený polovinu délky $|AA'|$." }], `${texR(dd)} : 2 = ${texR(d)}\\ \\text{cm}`);
  return {
    id,
    uroven: u,
    pokyn: `Bod $A$ a jeho obraz $A'$ v osové souměrnosti jsou od sebe vzdálené $${texR(dd)}$ cm. Jak daleko je bod $A$ od osy?`,
    zadaniTex: '',
    zobrazeniTex: '',
    odpoved: odpCm(d, [[dd, "To je vzdálenost bodu $A$ od obrazu $A'$. Osa leží přesně uprostřed mezi nimi."], [kratR(dd, r(2)), 'Osa leží mezi bodem a obrazem. Vzdálenost od osy je menší, ne větší.']]),
    reseni: [{ reseni: res }],
    napoveda: "Osa leží přesně uprostřed úsečky $AA'$.",
    jednotka: 'cm',
  };
};

// ---------------------------------------------------------------------------
// Úroveň 2: Na cestě

const pocetOs: Gen = (rr, id, u) => {
  const ut = rr.vyber(UTVARY);
  const osy = osyUtvaru(ut);
  const spravne = textOs(osy === 'nekonecne' ? 'nekonecne' : osy.length);
  // čtyři možnosti: u kruhu i „nekonečně mnoho“, jinak čtyři po sobě jdoucí počty kolem správného
  const n = osy === 'nekonecne' ? -1 : osy.length;
  const od = Math.min(Math.max(n - 1, 0), 3);
  const moznosti = n < 0 ? ['1', '2', '4', 'nekonečně mnoho'] : [0, 1, 2, 3].map((i) => String(od + i));
  const res = vlastni(
    [
      {
        popis:
          spravne === 'nekonečně mnoho'
            ? 'Každá přímka středem kruhu ho rozdělí na dvě shodné poloviny. Os souměrnosti je nekonečně mnoho.'
            : spravne === '0'
              ? `Útvar (${ut.nazev}) nejde přeložit podle žádné přímky tak, aby se poloviny kryly.`
              : `Útvar (${ut.nazev}) má ${spravne} ${spravne === '1' ? 'osu' : Number(spravne) <= 4 ? 'osy' : 'os'} souměrnosti. Podle každé z nich se po přeložení obě poloviny kryjí.`,
      },
    ],
    `\\text{${spravne}}`,
  );
  return {
    id,
    uroven: u,
    pokyn: 'Kolik os souměrnosti má útvar na obrázku?',
    zadaniTex: '',
    zobrazeniTex: '',
    odpoved: volba(moznosti, spravne),
    reseni: [{ reseni: res }],
    obrazekZobrazeni: { druh: 'utvar', id: ut.id },
    obrazekReseni: { druh: 'utvar', id: ut.id, osy: true },
    napoveda: 'Hledej přímky, podle kterých jde útvar přeložit tak, aby se obě poloviny přesně kryly. Zkus svislou, vodorovnou i šikmé přímky.',
  };
};

const obrazVrcholu: Gen = (rr, id, u) => {
  const osa = nahodnaOsa(rr, ['svisla', 'vodorovna']);
  const z: Zobr = { typ: 'osova', osa };
  const T = trojuhelnik(rr, 0, SIRKA, 0, VYSKA, (T) => T.every((P) => vSiti(obraz(z, P)) && !stejne(obraz(z, P), P)) && (osa.smer === 'svisla' ? T.every((P) => P[0] < osa.k) || T.every((P) => P[0] > osa.k) : T.every((P) => P[1] < osa.k) || T.every((P) => P[1] > osa.k)));
  const T2 = T.map((P) => obraz(z, P));
  return ulohaBodu(id, u, z, T[2], {
    jm: 'C',
    pokyn: "Obrazy vrcholů $A$ a $B$ v osové souměrnosti podle osy $o$ jsou už sestrojené. Klikni, kde leží obraz $C'$ vrcholu $C$.",
    napoveda: NAPOVEDA_OSA,
    rady: [...radyOsove(osa, T[2], 'C'), [obraz({ typ: 'posunuti', v: [T2[0][0] - T[0][0], T2[0][1] - T[0][1]] }, T[2]), 'Trojúhelník jsi jen posunul/a. V osové souměrnosti se překlopí: každý vrchol zobraz zvlášť přes osu.']],
    extra: {
      utvary: [
        { body: T, druh: 'vzor', jmena: ['A', 'B', null], zavreny: true },
        { body: T2.slice(0, 2), druh: 'obraz', jmena: ["A'", "B'"] },
      ],
    },
  });
};

/** Je trojúhelník F' obrazem F v osové souměrnosti podle o? Vábničky: posunutí, souměrnost podle jiné osy, středová souměrnost. */
const jeObrazem: Gen = (rr, id, u) => {
  const osa = nahodnaOsa(rr, ['svisla', 'vodorovna']);
  const z: Zobr = { typ: 'osova', osa };
  const ano = rr.dalsi() < 0.5;
  const strana = (T: Bod[]) => (osa.smer === 'svisla' ? T.every((P) => P[0] < osa.k) : T.every((P) => P[1] < osa.k));
  for (let pokus = 0; ; pokus++) {
    const T = trojuhelnik(rr, 0, SIRKA, 0, VYSKA, strana);
    let T2: Bod[];
    let proc: string;
    if (ano) {
      T2 = T.map((P) => obraz(z, P));
      proc = 'Každý vrchol oranžového trojúhelníku leží na kolmici k ose naproti vrcholu modrého trojúhelníku, stejně daleko od osy. Oranžový trojúhelník je překlopený obraz.';
    } else {
      const t = rr.vyber(['posun', 'jinaOsa', 'stred'] as const);
      if (t === 'posun') {
        const Q = obraz(z, T[0]);
        T2 = T.map((P) => [P[0] + Q[0] - T[0][0], P[1] + Q[1] - T[0][1]] as Bod);
        proc = 'Oranžový trojúhelník je jen posunutý, není překlopený: jeho vrcholy jdou kolem dokola stejným směrem jako u modrého. V osové souměrnosti se směr obrátí.';
      } else if (t === 'jinaOsa') {
        const o2: Osa = { smer: osa.smer, k: osa.k + rr.vyber([-1, 1]) };
        T2 = T.map((P) => obraz({ typ: 'osova', osa: o2 }, P));
        proc = 'Oranžový trojúhelník je sice překlopený, ale vrcholy nejsou od osy $o$ stejně daleko jako vrcholy modrého trojúhelníku. Je to obraz podle jiné osy.';
      } else {
        const S: Bod = osa.smer === 'svisla' ? [osa.k, rr.cislo(2, VYSKA - 2)] : [rr.cislo(3, SIRKA - 3), osa.k];
        T2 = T.map((P) => obraz({ typ: 'stredova', S }, P));
        proc = 'Oranžový trojúhelník je otočený o $180^\\circ$, ne překlopený: vrcholy jdou kolem dokola stejným směrem jako u modrého. V osové souměrnosti se směr obrátí.';
      }
    }
    if (!T2.every((P) => vSiti(P)) || T2.some((P) => T.some((Q) => stejne(P, Q)))) {
      if (pokus > 50) throw new Error('jeObrazem');
      continue;
    }
    const spravne = T.every((P, i) => stejne(obraz(z, P), T2[i]));
    const res = vlastni([{ popis: proc }], `\\text{${spravne ? 'Ano' : 'Ne'}}`);
    const obr = spojObrazky(sit(), prvkyZobrazeni(z), { utvary: [{ body: T, druh: 'vzor', jmena: ['A', 'B', 'C'], zavreny: true }, { body: T2, druh: 'obraz', jmena: ["A'", "B'", "C'"], zavreny: true }] });
    const ok = T.map((P) => obraz(z, P));
    return {
      id,
      uroven: u,
      pokyn: "Je oranžový trojúhelník $A'B'C'$ obrazem modrého trojúhelníku $ABC$ v osové souměrnosti podle osy $o$?",
      zadaniTex: '',
      zobrazeniTex: '',
      odpoved: { typ: 'anoNe', ano: spravne },
      reseni: [{ reseni: res }],
      obrazekZobrazeni: obr,
      obrazekReseni: spravne ? obr : spojObrazky(sit(), prvkyZobrazeni(z), { utvary: [{ body: T, druh: 'vzor', jmena: ['A', 'B', 'C'], zavreny: true }, { body: T2, druh: 'navrh', jmena: ["A'", "B'", "C'"], zavreny: true }, { body: ok, druh: 'obraz', zavreny: true }] }),
      napoveda: 'Zkontroluj každý vrchol: obraz musí ležet na kolmici k ose, na druhé straně a stejně daleko od osy.',
    };
  }
};

const zachovani: Gen = (rr, id, u) => {
  if (rr.dalsi() < 0.5) {
    const s = nahodnaDelka(rr, 2, 12);
    const strana = rr.vyber(['AB', 'BC', 'AC']);
    const res = vlastni([{ popis: 'Osová souměrnost je shodné zobrazení: obraz má stejné délky stran i velikosti úhlů jako vzor, jen je překlopený.' }], `|${strana[0]}'${strana[1]}'| = |${strana}| = ${texR(s)}\\ \\text{cm}`);
    return {
      id,
      uroven: u,
      pokyn: `Trojúhelník $ABC$ má stranu $${strana}$ dlouhou $${texR(s)}$ cm. Jak dlouhá je strana $${strana[0]}'${strana[1]}'$ jeho obrazu v osové souměrnosti?`,
      zadaniTex: '',
      zobrazeniTex: '',
      odpoved: odpCm(s, [[kratR(s, r(2)), 'Délku nezdvojnásobuj. Dvakrát dál než od osy je obraz bodu od bodu, ale strany obrazu mají stejnou délku.']]),
      reseni: [{ reseni: res }],
      napoveda: 'Překlopením se délky nemění.',
      jednotka: 'cm',
    };
  }
  const a = rr.cislo(25, 125);
  const res = vlastni([{ popis: 'Osová souměrnost zachovává velikosti úhlů. Překlopený úhel je stejně velký.' }], `\\alpha' = \\alpha = ${a}^\\circ`);
  return {
    id,
    uroven: u,
    pokyn: `Úhel $\\alpha$ při vrcholu $A$ trojúhelníku $ABC$ měří $${a}^\\circ$. Jak velký je úhel $\\alpha'$ při vrcholu $A'$ jeho obrazu v osové souměrnosti?`,
    zadaniTex: '',
    zobrazeniTex: '',
    odpoved: odpUhel(a * STUPEN, [{ s: (180 - a) * STUPEN, zprava: 'Úhel se překlopením nemění na vedlejší úhel. Obraz úhlu je stejně velký.' }]),
    reseni: [{ reseni: res }],
    napoveda: 'Osová souměrnost nemění délky ani úhly.',
  };
};

// ---------------------------------------------------------------------------
// Úroveň 3: Splněno

const sikmaOsa: Gen = (rr, id, u) => {
  const osa = nahodnaOsa(rr, ['rostouci', 'klesajici']);
  const z: Zobr = { typ: 'osova', osa };
  let A: Bod;
  do A = bodV(rr, 0, SIRKA, 0, VYSKA);
  while (!vSiti(obraz(z, A)) || stejne(obraz(z, A), A));
  return ulohaBodu(id, u, z, A, {
    pokyn: "Osa $o$ je šikmá. Sestroj obraz bodu $A$ v osové souměrnosti podle osy $o$ a klikni na bod $A'$.",
    napoveda: 'Kolmice k šikmé ose vede také šikmo, úhlopříčně přes čtverečky. Počítej úhlopříčky od bodu k ose a stejný počet za osu.',
    rady: radyOsove(osa, A),
  });
};

/** Která z nakreslených přímek je osou souměrnosti, ve které je A' obrazem bodu A? */
const najdiOsu: Gen = (rr, id, u) => {
  for (;;) {
    const smer = rr.vyber(['svisla', 'vodorovna', 'rostouci', 'klesajici'] as const);
    const osa = nahodnaOsa(rr, [smer]);
    const z: Zobr = { typ: 'osova', osa };
    const A = bodV(rr, 1, SIRKA - 1, 1, VYSKA - 1);
    const Q = obraz(z, A);
    if (!vSiti(Q) || stejne(A, Q) || Math.max(Math.abs(Q[0] - A[0]), Math.abs(Q[1] - A[1])) < 4) continue;
    const M: Bod = [(A[0] + Q[0]) / 2, (A[1] + Q[1]) / 2];
    if (!Number.isInteger(M[0]) || !Number.isInteger(M[1])) continue;
    // vábničky: přímka středem M, ale ne kolmá; kolmá, ale ne středem
    const pres = (s: Osa['smer']): Osa => ({ smer: s, k: s === 'svisla' ? M[0] : s === 'vodorovna' ? M[1] : s === 'rostouci' ? M[1] - M[0] : M[0] + M[1] });
    const jineSmery = (['svisla', 'vodorovna', 'rostouci', 'klesajici'] as const).filter((s) => s !== smer);
    const nekolma = pres(rr.vyber(jineSmery.filter((s) => !(stejne(obraz({ typ: 'osova', osa: pres(s) }, A), Q)))));
    const posunuta: Osa = { smer, k: osa.k + rr.vyber([-2, 2]) };
    const osy = zamichej(rr, [
      [osa, 'spravna'],
      [nekolma, 'nekolma'],
      [posunuta, 'posunuta'],
    ] as [Osa, string][]);
    const jmena = ['p', 'q', 'r'];
    const ok = osy.findIndex(([, t]) => t === 'spravna');
    const obr = spojObrazky(sit(), { osy: osy.map(([o], i) => ({ osa: o, jmeno: jmena[i] })), body: [{ P: A, jmeno: 'A', druh: 'vzor' }, { P: Q, jmeno: "A'", druh: 'obraz' }] });
    const res = vlastni(
      [
        { popis: "Osa souměrnosti je osou úsečky $AA'$: prochází jejím středem a je k ní kolmá." },
        { popis: `Přímka $${jmena[osy.findIndex(([, t]) => t === 'nekolma')]}$ prochází středem, ale není kolmá k $AA'$. Přímka $${jmena[osy.findIndex(([, t]) => t === 'posunuta')]}$ je kolmá, ale neprochází středem: bod $A$ by od ní nebyl stejně daleko jako $A'$.` },
      ],
      `\\text{přímka ${jmena[ok]}}`,
    );
    return {
      id,
      uroven: u,
      pokyn: "Bod $A'$ je obrazem bodu $A$ v osové souměrnosti. Která přímka je osou této souměrnosti?",
      zadaniTex: '',
      zobrazeniTex: '',
      odpoved: volba(jmena.map((j) => `přímka ${j}`), `přímka ${jmena[ok]}`),
      reseni: [{ reseni: res }],
      obrazekZobrazeni: obr,
      obrazekReseni: spojObrazky(sit(), { osy: [{ osa, jmeno: jmena[ok] }], body: [{ P: A, jmeno: 'A', druh: 'vzor' }, { P: Q, jmeno: "A'", druh: 'obraz' }] }, konstrukce(z, A, Q)),
      napoveda: "Spoj body $A$ a $A'$. Osa musí procházet středem této úsečky a být k ní kolmá.",
    };
  }
};

const TVRZENI: [string, boolean, string][] = [
  ['Zobrazí se každý bod osy sám na sebe?', true, 'Ano. Body osy jsou samodružné: jsou od osy vzdálené nula, a tak zůstanou na místě.'],
  ['Bod $A$ leží mimo osu. Je úsečka $AA\'$ (bod a jeho obraz) kolmá k ose?', true, "Ano. Obraz leží na kolmici k ose vedené bodem $A$, osa úsečku $AA'$ půlí."],
  ['Může být úsečka $AA\'$ s osou rovnoběžná?', false, "Ne. Úsečka $AA'$ je k ose vždy kolmá a osa ji půlí."],
  ['Má obraz úsečky v osové souměrnosti stejnou délku jako úsečka?', true, 'Ano. Osová souměrnost je shodné zobrazení, délky se nemění.'],
  ['Má obraz trojúhelníku v osové souměrnosti stejně velké úhly jako trojúhelník?', true, 'Ano. Osová souměrnost zachovává délky i velikosti úhlů.'],
  ['Jdou vrcholy obrazu trojúhelníku kolem dokola stejným směrem jako vrcholy vzoru?', false, 'Ne. Osová souměrnost útvar překlopí: když vrcholy $A$, $B$, $C$ jdou proti směru hodinových ručiček, vrcholy $A\'$, $B\'$, $C\'$ jdou po směru.'],
  ['Má úsečka dvě osy souměrnosti?', true, 'Ano: přímku, na které leží, a kolmici vedenou jejím středem (osu úsečky).'],
  ['Má obdélník (který není čtverec) čtyři osy souměrnosti?', false, 'Ne, jen dvě: přímky středy protějších stran. Úhlopříčka osou souměrnosti obdélníku není.'],
  ['Je každý rovnoramenný trojúhelník osově souměrný?', true, 'Ano. Osou souměrnosti je osa jeho základny, prochází hlavním vrcholem.'],
  ['Má kruh nekonečně mnoho os souměrnosti?', true, 'Ano. Osou souměrnosti je každá přímka, která prochází středem kruhu.'],
  ['Je kosodélník osově souměrný?', false, 'Ne. Žádná přímka ho nerozdělí na dvě poloviny, které by se po přeložení kryly. Je ale středově souměrný.'],
  ['Má čtverec čtyři osy souměrnosti?', true, 'Ano: dvě úhlopříčky a dvě přímky středy protějších stran.'],
  ['Může mít trojúhelník přesně dvě osy souměrnosti?', false, 'Ne. Různostranný trojúhelník nemá žádnou osu, rovnoramenný jednu a rovnostranný tři.'],
  ['Zobrazí se obraz bodu $A\'$ v téže osové souměrnosti zpět na bod $A$?', true, 'Ano. Když překlopíš dvakrát podle stejné osy, vrátíš se na původní místo.'],
];

const tvrzeni: Gen = (rr, id, u) => {
  const [otazka, ano, proc] = rr.vyber(TVRZENI);
  return {
    id,
    uroven: u,
    pokyn: otazka,
    zadaniTex: '',
    zobrazeniTex: '',
    odpoved: { typ: 'anoNe', ano },
    reseni: [{ reseni: vlastni([{ popis: proc }], `\\text{${ano ? 'Ano' : 'Ne'}}`) }],
    napoveda: 'Vzpomeň si: bod a jeho obraz leží na kolmici k ose, stejně daleko od ní. Délky a úhly se nemění, útvar se překlopí.',
  };
};

const SLOVNI: Gen[] = [
  // přeložený papír propíchnutý kružítkem
  (rr, id, u) => {
    const d = nahodnaDelka(rr, 1, 8);
    const dd = kratR(d, r(2));
    const res = vlastni([{ popis: 'Přehyb je osa souměrnosti. Druhá dírka je obraz první: leží na kolmici k přehybu na druhé straně, stejně daleko.' }], `2 \\cdot ${texR(d)} = ${texR(dd)}\\ \\text{cm}`);
    return {
      id,
      uroven: u,
      slovni: `Ema přeložila papír napůl a kružítkem ho propíchla $${texR(d)}$ cm od přehybu. Pak papír rozložila. Jak daleko od sebe jsou obě dírky?`,
      zadaniTex: '',
      odpoved: odpCm(dd, [[d, 'To je vzdálenost jedné dírky od přehybu. Druhá je na druhé straně, stejně daleko.']]),
      reseni: [{ reseni: res }],
      napoveda: 'Přehyb papíru je osa souměrnosti.',
      jednotka: 'cm',
    };
  },
  // dvě dírky: vzdálenost od přehybu
  (rr, id, u) => {
    const d = nahodnaDelka(rr, 1, 7);
    const dd = kratR(d, r(2));
    const res = vlastni([{ popis: 'Přehyb (osa souměrnosti) leží přesně uprostřed mezi oběma dírkami, které jsou souměrné.' }], `${texR(dd)} : 2 = ${texR(d)}\\ \\text{cm}`);
    return {
      id,
      uroven: u,
      slovni: `Ondra přeložil papír, jednou ho propíchl a rozložil. Dírky jsou od sebe $${texR(dd)}$ cm a leží na přímce kolmé k přehybu. Jak daleko od přehybu papír propíchl?`,
      zadaniTex: '',
      odpoved: odpCm(d, [[dd, 'To je vzdálenost obou dírek. Přehyb je uprostřed mezi nimi.']]),
      reseni: [{ reseni: res }],
      napoveda: 'Přehyb je osa souměrnosti, leží uprostřed mezi dírkami.',
      jednotka: 'cm',
    };
  },
  // obvod obrazu
  (rr, id, u) => {
    const a = nahodnaDelka(rr, 3, 9);
    const b = nahodnaDelka(rr, 3, 9);
    const c = nahodnaDelka(rr, 3, 9);
    const o: R = r(a.c * b.j * c.j + b.c * a.j * c.j + c.c * a.j * b.j, a.j * b.j * c.j);
    // trojúhelníková nerovnost: jinak zkus jiné strany
    const s = [a, b, c].map((x) => Number(x.c) / Number(x.j)).sort((x, y) => x - y);
    if (s[0] + s[1] <= s[2]) return SLOVNI[2](rr, id, u);
    const res = vlastni(
      [{ popis: 'Obraz v osové souměrnosti má stejně dlouhé strany jako vzor. Obvod obrazu je proto stejný jako obvod vzoru:' }],
      `o' = ${texR(a)} + ${texR(b)} + ${texR(c)} = ${texR(o)}\\ \\text{cm}`,
    );
    return {
      id,
      uroven: u,
      slovni: `Trojúhelník $ABC$ má strany $${texR(a)}$ cm, $${texR(b)}$ cm a $${texR(c)}$ cm. Lucka sestrojila jeho obraz v osové souměrnosti. Jaký obvod má obraz $A'B'C'$?`,
      zadaniTex: '',
      odpoved: odpCm(o, [[kratR(o, r(2)), 'Obvod se překlopením nezdvojnásobí. Obraz je s trojúhelníkem shodný.']]),
      reseni: [{ reseni: res }],
      napoveda: 'Osová souměrnost nemění délky stran.',
      jednotka: 'cm',
    };
  },
  // motýl: šířka celého obrázku
  (rr, id, u) => {
    const d = nahodnaDelka(rr, 2, 8);
    const dd = kratR(d, r(2));
    const res = vlastni([{ popis: 'Druhé křídlo je obraz prvního v osové souměrnosti. Jeho nejvzdálenější bod je od osy stejně daleko, jen na druhé straně.' }], `2 \\cdot ${texR(d)} = ${texR(dd)}\\ \\text{cm}`);
    return {
      id,
      uroven: u,
      slovni: `Jakub kreslí motýla souměrného podle svislé osy. Levé křídlo už má hotové, jeho nejvzdálenější bod je $${texR(d)}$ cm od osy. Jak široký bude celý motýl?`,
      zadaniTex: '',
      odpoved: odpCm(dd, [[d, 'To je šířka jednoho křídla. Druhé křídlo je stejně široké na druhé straně osy.']]),
      reseni: [{ reseni: res }],
      napoveda: 'Pravé křídlo je obraz levého podle osy.',
      jednotka: 'cm',
    };
  },
  // doplň souměrný obrázek: chybějící vrchol domečku
  (rr, id, u) => {
    const k = rr.cislo(5, 7);
    const z: Zobr = { typ: 'osova', osa: { smer: 'svisla', k } };
    const s = rr.cislo(2, Math.min(4, k - 1));
    const v = rr.cislo(2, 3);
    const strecha = rr.cislo(v + 2, VYSKA - 1);
    // levá polovina domečku: [k; 1] … [k − s; 1] … [k − s; 1 + v] … [k; strecha]
    const L: Bod[] = [[k, 1], [k - s, 1], [k - s, 1 + v], [k, strecha]];
    const A: Bod = [k - s, 1 + v];
    const P2: Bod = obraz(z, [k - s, 1]);
    return ulohaBodu(id, u, z, A, {
      slovni: 'Tereza kreslí domeček souměrný podle osy $o$. Levou polovinu už má a v pravé polovině nakreslila spodní roh. Klikni, kam patří pravý roh střechy (obraz bodu $A$).',
      napoveda: 'Pravá polovina je obraz levé poloviny podle osy $o$. Spočítej, jak daleko je bod $A$ od osy.',
      rady: radyOsove(z.osa, A),
      extra: { utvary: [{ body: L, druh: 'vzor', jmena: [null, null, null, null] }, { body: [[k, 1], P2], druh: 'obraz' }] },
    });
  },
  // dlaždice: počet os
  (rr, id, u) => {
    const [ut, kde] = rr.vyber([
      ['sestiuhelnik', 'Dlaždice v koupelně má tvar pravidelného šestiúhelníku.'],
      ['ctverec', 'Dlaždice na chodníku má tvar čtverce.'],
      ['obdelnik', 'Cihla má při pohledu zepředu tvar obdélníku, který není čtverec.'],
      ['trojRovnostranny', 'Cedulka na dveřích má tvar rovnostranného trojúhelníku.'],
      ['kosoctverec', 'Logo má tvar kosočtverce, který není čtverec.'],
      ['lichobeznikR', 'Kbelík má při pohledu zepředu tvar rovnoramenného lichoběžníku.'],
    ] as const);
    const osy = osyUtvaru(UTVARY.find((x) => x.id === ut)!);
    const n = osy === 'nekonecne' ? 0 : osy.length;
    const moznosti = ['1', '2', '3', '4', '6'];
    const res = vlastni([{ popis: `${kde} Útvar má ${n} ${n === 1 ? 'osu' : n <= 4 ? 'osy' : 'os'} souměrnosti, jsou nakreslené čárkovaně.` }], `\\text{${n}}`);
    return {
      id,
      uroven: u,
      slovni: `${kde} Kolik os souměrnosti má?`,
      zadaniTex: '',
      odpoved: volba(moznosti, String(n)),
      reseni: [{ reseni: res }],
      obrazekReseni: { druh: 'utvar', id: ut, osy: true },
      napoveda: 'Nakresli si útvar a hledej přímky, podle kterých ho jde přeložit tak, aby se poloviny kryly.',
    };
  },
];

const slovni: Gen = (rr, id, u) => rr.vyber(SLOVNI)(rr, id, u);

// ---------------------------------------------------------------------------
// Typy a úrovně

type Tabulka = Record<Uroven, [string, number, Gen][]>;

const TAB: Tabulka = {
  1: [
    ['obrazBodu', 0.45, obrazBodu],
    ['soumerny', 0.3, soumerny],
    ['vzdalenost', 0.25, vzdalenost],
  ],
  2: [
    ['obrazVrcholu', 0.3, obrazVrcholu],
    ['pocetOs', 0.25, pocetOs],
    ['jeObrazem', 0.25, jeObrazem],
    ['zachovani', 0.2, zachovani],
  ],
  3: [
    ['sikmaOsa', 0.3, sikmaOsa],
    ['najdiOsu', 0.2, najdiOsu],
    ['tvrzeni', 0.15, tvrzeni],
    ['slovni', 0.35, slovni],
  ],
};

export function generuj(uroven: Uroven, seed: number, volby: { typ?: string } = {}): Priklad {
  const rr = rng(seed);
  rr.dalsi();
  const typ = vyberTyp(rr, TAB[uroven].map(([k, v]) => [k, v] as [string, number]), volby.typ);
  const g = TAB[uroven].find(([k]) => k === typ)![2];
  return g(rr, `os${uroven}-${typ}-${seed}`, uroven);
}

/** Pro testy: typy podle úrovní. */
export const TYPY = Object.fromEntries(Object.entries(TAB).map(([u, t]) => [u, t.map(([k]) => k)]));
export const POCET_SLOVNICH = SLOVNI.length;
export const POCET_TVRZENI = TVRZENI.length;
export const slovniUloha = (i: number, seed: number) => SLOVNI[i](rng(seed), `os3-slovni${i}-${seed}`, 3);
export const tvrzeniOs = TVRZENI;
