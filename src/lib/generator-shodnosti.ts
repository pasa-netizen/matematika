// Generátor příkladů k tématu 2.30 (středová souměrnost, posunutí, otočení). Úrovně odpovídají
// metodické podpoře RVP ZV 2025, MAT-MAT-003-ZV9-007:
//   Na začátku: obraz bodu ve středové souměrnosti a v posunutí ve čtvercové síti, vzdálenost bodu
//     od obrazu, je útvar středově souměrný?;
//   Na cestě: „Rozpozná dvojice shodných dvojrozměrných útvarů (v osové a středové souměrnosti,
//     v posunutí, v otočení) a určí typ zobrazení.“: typ zobrazení dvojice trojúhelníků, obraz bodu
//     v otočení o 90°, obraz vrcholu, úhel a směr otočení;
//   Splněno: „Popíše a používá geometrická zobrazení složená ze dvou zobrazení“: obraz bodu po dvou
//     zobrazeních, čím jde složení nahradit, o kolik se posune nebo otočí, pravdivá tvrzení,
//     slovní úlohy (kolo, posuvné dveře, ventilátor, hodiny).
// Obrazy počítá knihovna zobrazeni.ts, typ složeného zobrazení určuje funkce rozpoznej ze tří
// dvojic bodů (nezávisle na tom, jak byla úloha vytvořena).

import {
  UTVARY,
  jeStredove,
  konstrukce,
  obraz,
  postupSlozeni,
  prvkyZobrazeni,
  rozpoznej,
  spojObrazky,
  stejne,
  type Bod,
  type Osa,
  type TypZobrazeni,
  type UhelOtoceni,
  type Zobr,
} from './zobrazeni.ts';
import { r, texR, kratR } from './mocniny-deseti.ts';
import { STUPEN, texU } from './uhly.ts';
import type { Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';
import {
  SIRKA,
  VYSKA,
  bodV,
  nahodnaDelka,
  odpCm,
  odpUhel,
  sit,
  trojuhelnik,
  ulohaBodu,
  vlastni,
  volba,
  vSiti,
  vyberTyp,
  zamichej,
  type Gen,
  type Rng,
} from './generator-osova.ts';

// ---------------------------------------------------------------------------
// Rady k typickým chybám

function radyStredove(S: Bod, A: Bod, jm = 'A'): [Bod, string][] {
  const d: Bod = [S[0] - A[0], S[1] - A[1]];
  return [
    [A, `To je bod $${jm}$ sám. Obraz leží za středem $S$.`],
    [S, 'To je střed souměrnosti. Obraz leží za ním, stejně daleko jako bod od středu.'],
    [[2 * S[0] - A[0], A[1]], 'Bod jsi překlopil/a přes svislou čáru, to je osová souměrnost. Ve středové souměrnosti jdi přes střed $S$: znovu stejnou cestu, jakou vede bod ke středu.'],
    [[A[0], 2 * S[1] - A[1]], 'Bod jsi překlopil/a přes vodorovnou čáru, to je osová souměrnost. Ve středové souměrnosti jdi přes střed $S$: znovu stejnou cestu, jakou vede bod ke středu.'],
    [[S[0] + 2 * d[0], S[1] + 2 * d[1]], 'Za středem jsi šel/šla dvakrát dál. Obraz je od středu stejně daleko jako bod.'],
    [[A[0] + d[0] * 3, A[1] + d[1] * 3], 'Za středem jsi šel/šla dvakrát dál. Obraz je od středu stejně daleko jako bod.'],
  ];
}

function radyPosunuti(z: Extract<Zobr, { typ: 'posunuti' }>, A: Bod, jm = 'A'): [Bod, string][] {
  const out: [Bod, string][] = [
    [A, `To je bod $${jm}$ sám. Posuň ho podle šipky.`],
    [[A[0] - z.v[0], A[1] - z.v[1]], 'Posunul/a jsi opačným směrem, než ukazuje šipka.'],
    [[A[0] + z.v[1], A[1] + z.v[0]], 'Prohodil/a jsi kroky: kolik čtverečků vede šipka doprava (doleva) a kolik nahoru (dolů)?'],
  ];
  if (z.od) {
    out.push([[z.od[0] + z.v[0], z.od[1] + z.v[1]], `To je konec šipky. Stejně jako šipka se má posunout bod $${jm}$.`]);
  }
  return out;
}

function radyOtoceni(z: Extract<Zobr, { typ: 'otoceni' }>, A: Bod, jm = 'A'): [Bod, string][] {
  const out: [Bod, string][] = [
    [A, `To je bod $${jm}$ sám. Otoč ho kolem středu $S$.`],
    [z.S, 'To je střed otočení. Obraz je od středu stejně daleko jako bod.'],
  ];
  if (z.uhel !== 180) {
    out.push([obraz({ typ: 'otoceni', S: z.S, uhel: (-z.uhel) as UhelOtoceni }, A), `Otočil/a jsi opačným směrem. Máš otáčet ${z.uhel > 0 ? 'proti směru' : 'po směru'} hodinových ručiček.`]);
    out.push([obraz({ typ: 'stredova', S: z.S }, A), 'To je otočení o $180^\\circ$. Máš otočit jen o $90^\\circ$, o čtvrt otáčky.']);
  }
  return out;
}

export function radyPro(z: Zobr, A: Bod, jm = 'A'): [Bod, string][] {
  if (z.typ === 'stredova') return radyStredove(z.S, A, jm);
  if (z.typ === 'posunuti') return radyPosunuti(z, A, jm);
  if (z.typ === 'otoceni') return radyOtoceni(z, A, jm);
  return [[A, `To je bod $${jm}$ sám.`]];
}

const NAPOVEDA: Record<Zobr['typ'], string> = {
  osova: 'Spočítej čtverečky od bodu k ose a stejný počet za osu, po kolmici.',
  stredova: 'Spočítej, o kolik čtverečků doprava (doleva) a nahoru (dolů) vede cesta od bodu ke středu $S$. Stejnou cestu ujdi ještě jednou za střed.',
  posunuti: 'Spočítej, o kolik čtverečků vede šipka doprava (doleva) a nahoru (dolů). Stejně posuň bod.',
  otoceni: 'Zjisti cestu od středu $S$ k bodu. Při otočení o $90^\\circ$ proti směru hodinových ručiček se z „doprava“ stane „nahoru“, z „nahoru“ „doleva“, z „doleva“ „dolů“ a z „dolů“ „doprava“.',
};

// ---------------------------------------------------------------------------
// Úroveň 1: Na začátku

const stredovaBod: Gen = (rr, id, u) => {
  const S: Bod = bodV(rr, 4, SIRKA - 4, 3, VYSKA - 3);
  const z: Zobr = { typ: 'stredova', S };
  const vStredu = rr.dalsi() < 0.08;
  let A: Bod;
  do A = vStredu ? S : bodV(rr, 0, SIRKA, 0, VYSKA);
  while (!vSiti(obraz(z, A)) || (!vStredu && stejne(A, S)));
  return ulohaBodu(id, u, z, A, {
    pokyn: "Sestroj obraz bodu $A$ ve středové souměrnosti se středem $S$. Klikni v síti na bod $A'$.",
    napoveda: NAPOVEDA.stredova,
    rady: vStredu ? [] : radyStredove(S, A),
  });
};

function nahodnePosunuti(rr: Rng): Extract<Zobr, { typ: 'posunuti' }> {
  let v: Bod;
  do v = [rr.cislo(-5, 5), rr.cislo(-3, 3)];
  while ((v[0] === 0 && v[1] === 0) || Math.abs(v[0]) + Math.abs(v[1]) < 2);
  // šipka XY v síti
  let od: Bod;
  do od = bodV(rr, 0, SIRKA, 0, VYSKA);
  while (!vSiti([od[0] + v[0], od[1] + v[1]]));
  return { typ: 'posunuti', v, od, jmena: ['X', 'Y'] };
}

const posunutiBod: Gen = (rr, id, u) => {
  for (;;) {
    const z = nahodnePosunuti(rr);
    const A = bodV(rr, 0, SIRKA, 0, VYSKA);
    const Q = obraz(z, A);
    const Y: Bod = [z.od![0] + z.v[0], z.od![1] + z.v[1]];
    if (!vSiti(Q) || [z.od!, Y].some((P) => stejne(P, A) || stejne(P, Q))) continue;
    return ulohaBodu(id, u, z, A, {
      pokyn: "Posuň bod $A$ podle šipky $XY$ (v posunutí určeném šipkou $XY$). Klikni v síti na obraz $A'$.",
      napoveda: NAPOVEDA.posunuti,
      rady: radyPosunuti(z, A),
    });
  }
};

const vzdalenostStred: Gen = (rr, id, u) => {
  const d = nahodnaDelka(rr, 1, 9);
  const dd = kratR(d, r(2));
  const res = vlastni([{ popis: "Obraz $A'$ leží na přímce $AS$ za středem, stejně daleko od středu $S$ jako bod $A$. Střed $S$ je středem úsečky $AA'$." }], `|AA'| = 2 \\cdot ${texR(d)} = ${texR(dd)}\\ \\text{cm}`);
  return {
    id,
    uroven: u,
    pokyn: `Bod $A$ je od středu souměrnosti $S$ vzdálený $${texR(d)}$ cm. Jak daleko je bod $A$ od svého obrazu $A'$ ve středové souměrnosti se středem $S$?`,
    zadaniTex: '',
    zobrazeniTex: '',
    odpoved: odpCm(dd, [[d, "To je vzdálenost bodu $A$ od středu. Obraz $A'$ je za středem ještě jednou tak daleko."]]),
    reseni: [{ reseni: res }],
    napoveda: 'Střed souměrnosti leží přesně uprostřed mezi bodem a jeho obrazem.',
    jednotka: 'cm',
  };
};

const stredoveSoumerny: Gen = (rr, id, u) => {
  const ut = rr.vyber(UTVARY);
  const ano = jeStredove(ut);
  const res = vlastni(
    [
      {
        popis: ano
          ? `Útvar (${ut.nazev}) vypadá po otočení o $180^\\circ$ kolem svého středu stejně. Každý bod má naproti přes střed $S$ svůj obraz.`
          : `Útvar (${ut.nazev}) by po otočení o $180^\\circ$ vypadal jinak, nemá střed souměrnosti.`,
      },
    ],
    `\\text{${ano ? 'Ano' : 'Ne'}}`,
  );
  return {
    id,
    uroven: u,
    pokyn: 'Je útvar na obrázku středově souměrný?',
    zadaniTex: '',
    zobrazeniTex: '',
    odpoved: { typ: 'anoNe', ano },
    reseni: [{ reseni: res }],
    obrazekZobrazeni: { druh: 'utvar', id: ut.id },
    obrazekReseni: { druh: 'utvar', id: ut.id, stred: true },
    napoveda: 'Otoč (v duchu nebo s papírem) útvar o půl otáčky. Je středově souměrný, když vypadá stejně.',
  };
};

// ---------------------------------------------------------------------------
// Úroveň 2: Na cestě

function nahodneOtoceni(rr: Rng, uhly: UhelOtoceni[] = [90, -90]): Extract<Zobr, { typ: 'otoceni' }> {
  return { typ: 'otoceni', S: bodV(rr, 4, SIRKA - 4, 3, VYSKA - 3), uhel: rr.vyber(uhly) };
}

const otoceniBod: Gen = (rr, id, u) => {
  for (;;) {
    const z = nahodneOtoceni(rr, [90, 90, -90, -90, 180]);
    const A = bodV(rr, 0, SIRKA, 0, VYSKA);
    if (stejne(A, z.S) || !vSiti(obraz(z, A))) continue;
    if (A[0] === z.S[0] || A[1] === z.S[1] ? rr.dalsi() < 0.6 : false) continue; // spíš šikmé cesty
    const smer = z.uhel === 180 ? '' : z.uhel > 0 ? ' proti směru hodinových ručiček' : ' po směru hodinových ručiček';
    return ulohaBodu(id, u, z, A, {
      pokyn: `Otoč bod $A$ kolem středu $S$ o $${Math.abs(z.uhel)}^\\circ$${smer}. Klikni v síti na obraz $A'$.`,
      napoveda: z.uhel === 180 ? 'Otočení o $180^\\circ$ je středová souměrnost: jdi od bodu přes střed $S$ stejně daleko na druhou stranu.' : NAPOVEDA.otoceni,
      rady: radyOtoceni(z, A),
    });
  }
};

const MOZNOSTI_TYPU = ['osová souměrnost', 'středová souměrnost', 'posunutí', 'otočení o 90°'];
const NAZEV_ROZPOZNANEHO: Partial<Record<TypZobrazeni, string>> = {
  osova: 'osová souměrnost',
  stredova: 'středová souměrnost',
  posunuti: 'posunutí',
  otoceni90: 'otočení o 90°',
  'otoceni-90': 'otočení o 90°',
};

function nahodneZobrazeni(rr: Rng, typ: 'osova' | 'stredova' | 'posunuti' | 'otoceni'): Zobr {
  if (typ === 'osova') {
    const smer = rr.vyber(['svisla', 'vodorovna', 'rostouci', 'klesajici'] as const);
    const k = smer === 'svisla' ? rr.cislo(5, 7) : smer === 'vodorovna' ? rr.cislo(3, 5) : smer === 'rostouci' ? rr.cislo(-3, 0) : rr.cislo(8, 11);
    return { typ: 'osova', osa: { smer, k } };
  }
  if (typ === 'stredova') return { typ: 'stredova', S: bodV(rr, 5, 7, 3, 5) };
  if (typ === 'posunuti') {
    const v: Bod = [rr.vyber([-6, -5, -4, 4, 5, 6]), rr.cislo(-2, 2)];
    return { typ: 'posunuti', v };
  }
  return { typ: 'otoceni', S: bodV(rr, 5, 7, 3, 5), uhel: rr.vyber([90, -90] as const) };
}

const VYSVETLENI_TYPU: Record<string, string> = {
  'osová souměrnost': "Obraz je překlopený: vrcholy $A$, $B$, $C$ jdou kolem dokola jiným směrem než $A'$, $B'$, $C'$. Útvar překlopí jen osová souměrnost. Osa je osou úseček $AA'$, $BB'$, $CC'$.",
  'středová souměrnost': "Obraz je otočený vzhůru nohama, o $180^\\circ$: každá strana obrazu je rovnoběžná s odpovídající stranou vzoru, ale míří opačně. Úsečky $AA'$, $BB'$, $CC'$ se protínají v jednom bodě, ve středu souměrnosti $S$, který je všechny půlí.",
  posunutí: "Všechny vrcholy se posunuly o stejný kus stejným směrem: šipky $AA'$, $BB'$, $CC'$ jsou stejně dlouhé a rovnoběžné. Strany obrazu jsou rovnoběžné se stranami vzoru a míří stejně.",
  'otočení o 90°': 'Strany obrazu jsou kolmé k odpovídajícím stranám vzoru: trojúhelník se otočil o čtvrt otáčky. Vrcholy jdou kolem dokola stejným směrem, obraz tedy není překlopený.',
};

const typZobrazeni: Gen = (rr, id, u) => {
  const typ = rr.vyber(['osova', 'stredova', 'posunuti', 'otoceni'] as const);
  for (let pokus = 0; ; pokus++) {
    const z = nahodneZobrazeni(rr, typ);
    const T = trojuhelnik(rr, 0, SIRKA, 0, VYSKA, (T) => {
      const T2 = T.map((P) => obraz(z, P));
      return T2.every((P) => vSiti(P)) && T2.every((P) => T.every((Q) => !stejne(P, Q)));
    });
    const T2 = T.map((P) => obraz(z, P));
    const spravne = NAZEV_ROZPOZNANEHO[rozpoznej(T, T2)];
    if (!spravne) {
      if (pokus > 30) throw new Error('typZobrazeni');
      continue;
    }
    const utvary = [
      { body: T, druh: 'vzor' as const, jmena: ['A', 'B', 'C'], zavreny: true },
      { body: T2, druh: 'obraz' as const, jmena: ["A'", "B'", "C'"], zavreny: true },
    ];
    return {
      id,
      uroven: u,
      pokyn: "Oranžový trojúhelník $A'B'C'$ je obrazem modrého trojúhelníku $ABC$. Ve kterém zobrazení?",
      zadaniTex: '',
      zobrazeniTex: '',
      odpoved: volba(MOZNOSTI_TYPU, spravne),
      reseni: [{ reseni: vlastni([{ popis: VYSVETLENI_TYPU[spravne] }], `\\text{${spravne}}`) }],
      obrazekZobrazeni: spojObrazky(sit(), { utvary }),
      obrazekReseni: spojObrazky(sit(), prvkyZobrazeni(z.typ === 'posunuti' ? { ...z, od: T[0], jmena: undefined } : z), { utvary }),
      napoveda: 'Je obraz překlopený (vrcholy jdou kolem dokola opačně)? Pak jde o osovou souměrnost. Jsou strany obrazu rovnoběžné se stranami vzoru? Míří stejně (posunutí), nebo opačně (středová souměrnost)? Jsou k nim kolmé (otočení o 90°)?',
    };
  }
};

const obrazVrcholu: Gen = (rr, id, u) => {
  const typ = rr.vyber(['stredova', 'posunuti', 'otoceni'] as const);
  for (;;) {
    const z: Zobr = typ === 'posunuti' ? nahodnePosunuti(rr) : typ === 'stredova' ? { typ: 'stredova', S: bodV(rr, 5, 7, 3, 5) } : nahodneOtoceni(rr);
    let T: Bod[];
    try {
      T = trojuhelnik(rr, 0, SIRKA, 0, VYSKA, (T) => {
        const T2 = T.map((P) => obraz(z, P));
        const zakazane: Bod[] = z.typ === 'posunuti' ? [z.od!, [z.od![0] + z.v[0], z.od![1] + z.v[1]]] : [z.S];
        return T2.every((P) => vSiti(P)) && [...T, ...T2].every((P) => zakazane.every((Q) => !stejne(P, Q))) && T2.every((P) => T.every((Q) => !stejne(P, Q)));
      });
    } catch {
      continue;
    }
    const T2 = T.map((P) => obraz(z, P));
    const pokyn =
      z.typ === 'stredova'
        ? "Obrazy vrcholů $A$ a $B$ ve středové souměrnosti se středem $S$ jsou už sestrojené. Klikni, kde leží obraz $C'$."
        : z.typ === 'posunuti'
          ? "Trojúhelník $ABC$ posouváme podle šipky $XY$. Obrazy vrcholů $A$ a $B$ už jsou sestrojené. Klikni, kde leží obraz $C'$."
          : `Trojúhelník $ABC$ otáčíme kolem středu $S$ o $90^\\circ$ ${z.uhel > 0 ? 'proti směru' : 'po směru'} hodinových ručiček. Obrazy vrcholů $A$ a $B$ už jsou sestrojené. Klikni, kde leží obraz $C'$.`;
    return ulohaBodu(id, u, z, T[2], {
      jm: 'C',
      pokyn,
      napoveda: NAPOVEDA[z.typ],
      rady: radyPro(z, T[2], 'C'),
      extra: { utvary: [{ body: T, druh: 'vzor', jmena: ['A', 'B', null], zavreny: true }, { body: T2.slice(0, 2), druh: 'obraz', jmena: ["A'", "B'"] }] },
    });
  }
};

const SMERY = ['o 90° proti směru hodinových ručiček', 'o 90° po směru hodinových ručiček', 'o 180°'];

const otoceniSmer: Gen = (rr, id, u) => {
  for (;;) {
    const z = nahodneOtoceni(rr, [90, -90, 180]);
    const A = bodV(rr, 0, SIRKA, 0, VYSKA);
    const Q = obraz(z, A);
    if (stejne(A, z.S) || !vSiti(Q) || (A[0] - z.S[0]) ** 2 + (A[1] - z.S[1]) ** 2 < 5) continue;
    const spravne = z.uhel === 180 ? SMERY[2] : z.uhel > 0 ? SMERY[0] : SMERY[1];
    const res = vlastni(
      [
        { popis: "Spoj střed $S$ s body $A$ a $A'$. Úsečky $SA$ a $SA'$ jsou stejně dlouhé." },
        {
          popis:
            z.uhel === 180
              ? "Body $A$, $S$, $A'$ leží na jedné přímce: úhel $ASA'$ je přímý, $180^\\circ$. To je středová souměrnost."
              : `Úhel $ASA'$ je pravý. Cesta od $S$ k $A$ se otočila ${z.uhel > 0 ? 'doleva, proti směru' : 'doprava, po směru'} hodinových ručiček.`,
        },
      ],
      `\\text{${spravne}}`,
    );
    const obr = spojObrazky(sit(), { stredy: [{ S: z.S, jmeno: 'S' }], body: [{ P: A, jmeno: 'A', druh: 'vzor' }, { P: Q, jmeno: "A'", druh: 'obraz' }] });
    return {
      id,
      uroven: u,
      pokyn: "Bod $A'$ vznikl otočením bodu $A$ kolem středu $S$. O jaký úhel a kterým směrem se bod otočil?",
      zadaniTex: '',
      zobrazeniTex: '',
      odpoved: volba(SMERY, spravne),
      reseni: [{ reseni: res }],
      obrazekZobrazeni: obr,
      obrazekReseni: spojObrazky(obr, konstrukce(z, A, Q), { otoceni: [{ S: z.S, uhel: z.uhel }] }),
      napoveda: "Spoj $S$ s body $A$ a $A'$. Jaký úhel úsečky svírají? Kterým směrem se otáčí od $A$ k $A'$?",
    };
  }
};

// ---------------------------------------------------------------------------
// Úroveň 3: Splněno

type Dvojice = { z1: Zobr; z2: Zobr };

function nahodnaDvojice(rr: Rng): Dvojice {
  const t = rr.vyber(['rovnobezne', 'kolme', 'stredy', 'posunOsa', 'osaStred'] as const);
  if (t === 'rovnobezne') {
    const k1 = rr.cislo(3, 6);
    return { z1: { typ: 'osova', osa: { smer: 'svisla', k: k1 }, jmeno: 'o_1' }, z2: { typ: 'osova', osa: { smer: 'svisla', k: k1 + rr.vyber([2, 3]) }, jmeno: 'o_2' } };
  }
  if (t === 'kolme') return { z1: { typ: 'osova', osa: { smer: 'svisla', k: rr.cislo(4, 8) }, jmeno: 'o_1' }, z2: { typ: 'osova', osa: { smer: 'vodorovna', k: rr.cislo(3, 5) }, jmeno: 'o_2' } };
  if (t === 'stredy') {
    const S1 = bodV(rr, 3, 6, 3, 5);
    return { z1: { typ: 'stredova', S: S1, jmeno: 'S_1' }, z2: { typ: 'stredova', S: [S1[0] + rr.vyber([2, 3]), S1[1] + rr.vyber([-1, 0, 1])], jmeno: 'S_2' } };
  }
  if (t === 'posunOsa') return { z1: { typ: 'posunuti', v: [rr.vyber([-3, -2, 2, 3]), rr.vyber([-2, -1, 1, 2])], od: [0, 0], jmena: ['X', 'Y'] }, z2: { typ: 'osova', osa: { smer: 'svisla', k: rr.cislo(5, 7) } } };
  return { z1: { typ: 'osova', osa: { smer: 'vodorovna', k: rr.cislo(3, 5) } }, z2: { typ: 'stredova', S: bodV(rr, 5, 7, 3, 5) } };
}

const slozeni: Gen = (rr, id, u) => {
  for (;;) {
    const { z1, z2 } = nahodnaDvojice(rr);
    if (z1.typ === 'posunuti') {
      // šipku umístit do volného místa
      let od: Bod;
      let n = 0;
      do od = bodV(rr, 0, SIRKA, 0, VYSKA);
      while (!vSiti([od[0] + z1.v[0], od[1] + z1.v[1]]) && n++ < 50);
      z1.od = od;
    }
    const A = bodV(rr, 0, SIRKA, 0, VYSKA);
    const A1 = obraz(z1, A);
    const A2 = obraz(z2, A1);
    if (![A1, A2].every((P) => vSiti(P)) || stejne(A, A1) || stejne(A1, A2) || stejne(A, A2)) continue;
    if (z1.typ === 'posunuti' && [z1.od!, [z1.od![0] + z1.v[0], z1.od![1] + z1.v[1]] as Bod].some((P) => stejne(P, A) || stejne(P, A2))) continue;
    const res = postupSlozeni(z1, z2, A);
    const opacne = obraz(z1, obraz(z2, A));
    const pr = (z: Zobr) => (z.typ === 'osova' ? `v osové souměrnosti podle osy $${z.jmeno ?? 'o'}$` : z.typ === 'stredova' ? `ve středové souměrnosti se středem $${z.jmeno ?? 'S'}$` : z.typ === 'posunuti' ? 'v posunutí podle šipky $XY$' : 'v otočení');
    return ulohaBodu(id, u, z2, A, {
      pokyn: `Bod $A$ zobraz nejdřív ${pr(z1)} (vznikne $A'$) a potom ${pr(z2)}. Klikni, kde leží výsledný bod $A''$.`,
      napoveda: 'Najdi nejdřív obraz $A\'$ v prvním zobrazení. Ten pak zobraz ve druhém zobrazení.',
      reseni: res,
      Q: A2,
      extra: prvkyZobrazeni(z1),
      obrReseni: spojObrazky(sit(), prvkyZobrazeni(z1), prvkyZobrazeni(z2), konstrukce(z1, A, A1), konstrukce(z2, A1, A2), {
        body: [
          { P: A, jmeno: 'A', druh: 'vzor' },
          { P: A1, jmeno: "A'", druh: 'obraz' },
          { P: A2, jmeno: "A''", druh: 'obraz2' },
        ],
      }),
      rady: [
        [A1, "To je bod $A'$ po prvním zobrazení. Ten ještě zobraz ve druhém zobrazení."],
        [opacne, 'Zobrazení jsi provedl/a v opačném pořadí. Nejdřív to první, pak druhé.'],
        [obraz(z2, A), 'Bod $A$ jsi zobrazil/a jen druhým zobrazením. Nejdřív najdi $A\'$ v prvním zobrazení.'],
        [A, 'To je původní bod $A$.'],
      ],
    });
  }
};

/** Jméno odpovědi z rozpoznaného typu složení. */
const NAZEV_SLOZENI: Partial<Record<TypZobrazeni, string>> = { ...NAZEV_ROZPOZNANEHO };
const MOZNOSTI_SLOZENI = ['posunutí', 'středová souměrnost', 'otočení o 90°', 'osová souměrnost'];

const slozeniTyp: Gen = (rr, id, u) => {
  for (;;) {
    const t = rr.vyber(['rovnobezne', 'kolme', 'stredy', 'ruznobezne', 'osaPosun', 'stredPosun'] as const);
    let z1: Zobr;
    let z2: Zobr;
    let popis: string;
    let proc: string;
    if (t === 'rovnobezne' || t === 'kolme' || t === 'ruznobezne') {
      const k = rr.cislo(4, 7);
      const o1: Osa = { smer: 'svisla', k };
      const o2: Osa = t === 'rovnobezne' ? { smer: 'svisla', k: k + rr.vyber([2, 3]) } : t === 'kolme' ? { smer: 'vodorovna', k: rr.cislo(3, 5) } : { smer: 'rostouci', k: rr.cislo(-3, 0) };
      z1 = { typ: 'osova', osa: o1, jmeno: 'o_1' };
      z2 = { typ: 'osova', osa: o2, jmeno: 'o_2' };
      popis = `Útvar zobrazíme v osové souměrnosti podle osy $o_1$ a obraz pak v osové souměrnosti podle osy $o_2$. Osy jsou ${t === 'rovnobezne' ? 'rovnoběžné' : t === 'kolme' ? 'kolmé' : 'různoběžné a svírají úhel $45^\\circ$'}.`;
      proc =
        t === 'rovnobezne'
          ? 'Dvě překlopení přes rovnoběžné osy: první obrátí orientaci, druhé ji vrátí. Všechny body se posunou kolmo k osám o dvojnásobek vzdálenosti os. Je to posunutí.'
          : t === 'kolme'
            ? 'Osy jsou kolmé. Dvě překlopení dají otočení kolem průsečíku os o dvojnásobek úhlu os, $2 \\cdot 90^\\circ = 180^\\circ$. Je to středová souměrnost se středem v průsečíku os.'
            : 'Osy jsou různoběžné. Dvě překlopení dají otočení kolem průsečíku os o dvojnásobek úhlu os: $2 \\cdot 45^\\circ = 90^\\circ$.';
    } else if (t === 'stredy') {
      const S1 = bodV(rr, 3, 6, 3, 5);
      z1 = { typ: 'stredova', S: S1, jmeno: 'S_1' };
      z2 = { typ: 'stredova', S: [S1[0] + rr.vyber([2, 3]), S1[1] + rr.vyber([-1, 0, 1])], jmeno: 'S_2' };
      popis = 'Útvar zobrazíme ve středové souměrnosti se středem $S_1$ a obraz pak ve středové souměrnosti se středem $S_2$.';
      proc = 'Dvě otočení o $180^\\circ$ dají otočení o $360^\\circ$: směr se nezmění. Body se posunou o dvojnásobek úsečky $S_1S_2$. Je to posunutí.';
    } else if (t === 'osaPosun') {
      const k = rr.cislo(4, 7);
      z1 = { typ: 'osova', osa: { smer: 'svisla', k } };
      const v: Bod = [rr.vyber([-4, -2, 2, 4]), 0];
      z2 = { typ: 'posunuti', v, od: [v[0] < 0 ? 5 : 1, 1], jmena: ['X', 'Y'] };
      popis = 'Útvar zobrazíme v osové souměrnosti podle svislé osy $o$ a obraz pak posuneme vodorovně podle šipky $XY$, kolmo k ose.';
      proc = 'Po překlopení a posunutí kolmo k ose je útvar pořád překlopený. Jde o osovou souměrnost podle jiné osy, rovnoběžné s $o$ a posunuté o polovinu šipky.';
    } else {
      z1 = { typ: 'stredova', S: bodV(rr, 4, 7, 3, 5) };
      const v: Bod = [rr.vyber([-4, -2, 2, 4]), rr.vyber([-2, 0, 2])];
      z2 = { typ: 'posunuti', v, od: [v[0] < 0 ? 5 : 1, v[1] < 0 ? 3 : 1], jmena: ['X', 'Y'] };
      popis = 'Útvar zobrazíme ve středové souměrnosti se středem $S$ a obraz pak posuneme podle šipky $XY$.';
      proc = 'Středová souměrnost otočí útvar o $180^\\circ$ a posunutí ho už neotočí ani nepřeklopí. Výsledek je otočení o $180^\\circ$ kolem jiného středu: středová souměrnost.';
    }
    // typ výsledku určí nezávislý výpočet ze tří dvojic bodů
    const T: Bod[] = [[1, 1], [6, 2], [3, 5]];
    const T2 = T.map((P) => obraz(z2, obraz(z1, P)));
    const spravne = NAZEV_SLOZENI[rozpoznej(T, T2)];
    if (!spravne) continue;
    const obr = spojObrazky(sit(), prvkyZobrazeni(z1), prvkyZobrazeni(z2));
    return {
      id,
      uroven: u,
      pokyn: `${popis} Kterým jediným zobrazením jde tato dvě zobrazení nahradit?`,
      zadaniTex: '',
      zobrazeniTex: '',
      odpoved: volba(MOZNOSTI_SLOZENI, spravne),
      reseni: [{ reseni: vlastni([{ popis: proc }], `\\text{${spravne}}`) }],
      obrazekZobrazeni: obr,
      napoveda: 'Každá osová souměrnost útvar překlopí, dvě překlopení ho vrátí. Zkus si zobrazit jeden bod nebo trojúhelník a podívej se, kam se dostane.',
    };
  }
};

const slozeniVelikost: Gen = (rr, id, u) => {
  const t = rr.vyber(['rovnobezne', 'stredy', 'ruznobezne'] as const);
  if (t === 'ruznobezne') {
    const a = rr.cislo(10, 85);
    const res = vlastni([{ popis: 'Složením dvou osových souměrností s různoběžnými osami vznikne otočení kolem průsečíku os o dvojnásobek úhlu, který osy svírají:' }], `2 \\cdot ${a}^\\circ = ${texU(2 * a * STUPEN)}`);
    return {
      id,
      uroven: u,
      pokyn: `Osy $o_1$ a $o_2$ se protínají a svírají úhel $${a}^\\circ$. Útvar zobrazíme podle osy $o_1$ a pak podle osy $o_2$. O jaký úhel se útvar otočí?`,
      zadaniTex: '',
      zobrazeniTex: '',
      odpoved: odpUhel(2 * a * STUPEN, [{ s: a * STUPEN, zprava: 'Úhel otočení není stejný jako úhel os. Je dvojnásobný.' }]),
      reseni: [{ reseni: res }],
      napoveda: 'Úhel otočení je dvojnásobek úhlu os.',
    };
  }
  const d = nahodnaDelka(rr, 1, 8);
  const dd = kratR(d, r(2));
  const stredy = t === 'stredy';
  const res = vlastni(
    [
      {
        popis: stredy
          ? 'Složením dvou středových souměrností vznikne posunutí o dvojnásobek vzdálenosti středů, ve směru od prvního středu ke druhému:'
          : 'Složením dvou osových souměrností s rovnoběžnými osami vznikne posunutí kolmo k osám o dvojnásobek vzdálenosti os:',
      },
    ],
    `2 \\cdot ${texR(d)} = ${texR(dd)}\\ \\text{cm}`,
  );
  return {
    id,
    uroven: u,
    pokyn: stredy
      ? `Středy $S_1$ a $S_2$ jsou od sebe $${texR(d)}$ cm. Útvar zobrazíme ve středové souměrnosti se středem $S_1$ a obraz pak se středem $S_2$. O kolik centimetrů se útvar posune?`
      : `Rovnoběžné osy $o_1$ a $o_2$ jsou od sebe $${texR(d)}$ cm. Útvar zobrazíme podle osy $o_1$ a obraz pak podle osy $o_2$. O kolik centimetrů se útvar posune?`,
    zadaniTex: '',
    zobrazeniTex: '',
    odpoved: odpCm(dd, [[d, stredy ? 'Posunutí je dvakrát delší než vzdálenost středů.' : 'Posunutí je dvakrát delší než vzdálenost os.']]),
    reseni: [{ reseni: res }],
    napoveda: stredy ? 'Zkus si to v síti: dva středy dva čtverečky od sebe posunou bod o čtyři čtverečky.' : 'Zkus si to v síti: dvě osy dva čtverečky od sebe posunou bod o čtyři čtverečky.',
    jednotka: 'cm',
  };
};

const TVRZENI: [string, boolean, string][] = [
  ['Má středová souměrnost jen jeden samodružný bod?', true, 'Ano. Na místě zůstane jen střed $S$, každý jiný bod se přesune na druhou stranu středu.'],
  ['Má posunutí (o nenulovou šipku) nějaký samodružný bod?', false, 'Ne. Každý bod se posune o stejný kus, žádný nezůstane na místě.'],
  ['Je středová souměrnost totéž co otočení o $180^\\circ$ kolem středu $S$?', true, 'Ano. Bod se otočí o půl otáčky a skončí na přímce s bodem $A$ a středem $S$, stejně daleko od středu.'],
  ['Je obraz přímky ve středové souměrnosti s přímkou rovnoběžný?', true, 'Ano. Pokud přímka prochází středem $S$, zobrazí se sama na sebe. Jinak je obraz rovnoběžná přímka na druhé straně středu.'],
  ['Mění posunutí délky úseček?', false, 'Ne. Posunutí je shodné zobrazení, délky i úhly zůstanou stejné.'],
  ['Jdou při otočení vrcholy obrazu kolem dokola stejným směrem jako vrcholy vzoru?', true, 'Ano. Otočení útvar nepřeklopí, orientace zůstane. Překlopí ho jen osová souměrnost.'],
  ['Může být trojúhelník středově souměrný?', false, 'Ne. Mnohoúhelník s lichým počtem vrcholů středově souměrný není: vrchol by musel mít naproti přes střed další vrchol.'],
  ['Je kosodélník středově souměrný?', true, 'Ano. Každý rovnoběžník je středově souměrný, středem je průsečík úhlopříček.'],
  ['Je rovnoramenný lichoběžník středově souměrný?', false, 'Ne. Je jen osově souměrný. Středově souměrné čtyřúhelníky jsou právě rovnoběžníky.'],
  ['Vznikne složením dvou osových souměrností s rovnoběžnými osami posunutí?', true, 'Ano. Posunutí je kolmé k osám a je o dvojnásobek vzdálenosti os.'],
  ['Vznikne složením dvou středových souměrností s různými středy zase středová souměrnost?', false, 'Ne, vznikne posunutí. Dvě otočení o $180^\\circ$ dají $360^\\circ$, směr útvaru se nezmění.'],
  ['Zůstane bod na místě, když ho otočíme kolem středu o $360^\\circ$?', true, 'Ano. Celá otáčka vrátí každý bod na původní místo.'],
  ['Je při otočení každý bod stejně daleko od středu jako jeho obraz?', true, 'Ano. Otočení zachovává vzdálenost od středu: $|SA| = |SA\'|$.'],
  ['Mohou se v jednom posunutí dva body posunout různými směry?', false, 'Ne. V posunutí se všechny body posunou stejným směrem o stejný kus.'],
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
    napoveda: 'Vzpomeň si, co dělá každé zobrazení: posunutí posune, otočení otočí, středová souměrnost otočí o $180^\\circ$, osová souměrnost překlopí.',
  };
};

const SLOVNI: Gen[] = [
  // ventilek kola: středová souměrnost
  (rr, id, u) => {
    const d = r(rr.cislo(25, 36));
    const dd = kratR(d, r(2));
    const res = vlastni([{ popis: 'Půl otáčky je otočení o $180^\\circ$, tedy středová souměrnost se středem ve středu kola. Nová poloha ventilku leží naproti přes střed, stejně daleko od středu.' }], `2 \\cdot ${texR(d)} = ${texR(dd)}\\ \\text{cm}`);
    return {
      id,
      uroven: u,
      slovni: `Ventilek kola je $${texR(d)}$ cm od středu kola. Kolo se otočí o půl otáčky. Jak daleko je nová poloha ventilku od původní?`,
      zadaniTex: '',
      odpoved: odpCm(dd, [[d, 'To je vzdálenost ventilku od středu. Nová poloha je naproti přes střed, celkem dvakrát tak daleko.']]),
      reseni: [{ reseni: res }],
      napoveda: 'Otočení o půl otáčky je středová souměrnost.',
      jednotka: 'cm',
    };
  },
  // posuvné dveře: posunutí
  (rr, id, u) => {
    const x = r(rr.cislo(6, 9) * 10);
    const sirka = r(rr.cislo(8, 10) * 10 + 5);
    const res = vlastni([{ popis: 'Dveře se posunou, každý jejich bod se posune o stejný kus stejným směrem. Klika se proto posune stejně jako dveře.' }], `\\text{posun kliky} = ${texR(x)}\\ \\text{cm}`);
    return {
      id,
      uroven: u,
      slovni: `Posuvné dveře široké $${texR(sirka)}$ cm se otevřou posunutím o $${texR(x)}$ cm doleva. O kolik centimetrů se posune klika?`,
      zadaniTex: '',
      odpoved: odpCm(x, [[sirka, 'Šířka dveří nerozhoduje. Při posunutí se každý bod posune o stejný kus jako celé dveře.'], [kratR(x, r(2)), 'Klika se posune o stejný kus jako dveře, ne o dvojnásobek.']]),
      reseni: [{ reseni: res }],
      napoveda: 'V posunutí se všechny body posunou o stejný kus.',
      jednotka: 'cm',
    };
  },
  // ventilátor: nejmenší úhel otočení
  (rr, id, u) => {
    const n = rr.vyber([3, 4, 5, 6]);
    const res = vlastni([{ popis: `Lopatky jsou rozmístěné pravidelně, celou otáčku $360^\\circ$ dělí na ${n} stejných dílů. Po otočení o jeden díl se lopatka dostane na místo vedlejší a ventilátor vypadá stejně:` }], `360^\\circ : ${n} = ${texU((360 / n) * STUPEN)}`);
    return {
      id,
      uroven: u,
      slovni: `Ventilátor má ${n} ${n >= 5 ? 'stejných lopatek pravidelně rozmístěných' : 'stejné lopatky pravidelně rozmístěné'} kolem středu. O jaký nejmenší úhel se musí otočit, aby vypadal stejně jako na začátku?`,
      zadaniTex: '',
      odpoved: odpUhel((360 / n) * STUPEN, [{ s: 360 * STUPEN, zprava: 'Po celé otáčce vypadá stejně každý útvar. Hledáš nejmenší úhel, stačí posun o jednu lopatku.' }, { s: 180 * STUPEN, zprava: `Lopatky jsou ${n}, otočení o $180^\\circ$ by stačilo jen u dvou lopatek. Rozděl $360^\\circ$ na ${n} dílů.` }]),
      reseni: [{ reseni: res }],
      napoveda: 'Celá otáčka má $360^\\circ$. Lopatky ji dělí na stejné díly.',
    };
  },
  // hodiny: o kolik stupňů se otočí minutová ručička
  (rr, id, u) => {
    const m = rr.vyber([5, 10, 15, 20, 25, 40, 45]);
    const res = vlastni(
      [
        { popis: 'Minutová ručička se otočí o celou otáčku $360^\\circ$ za 60 minut. Za jednu minutu se otočí o:', latex: '360^\\circ : 60 = 6^\\circ' },
        { popis: `Za ${m} minut:` },
      ],
      `${m} \\cdot 6^\\circ = ${texU(m * 6 * STUPEN)}`,
    );
    return {
      id,
      uroven: u,
      slovni: `O jaký úhel se otočí minutová ručička hodin za ${m} minut?`,
      zadaniTex: '',
      odpoved: odpUhel(m * 6 * STUPEN, [{ s: m * STUPEN, zprava: 'Za minutu se ručička neotočí o $1^\\circ$. Celá otáčka $360^\\circ$ trvá 60 minut.' }]),
      reseni: [{ reseni: res }],
      napoveda: 'Celou otáčku $360^\\circ$ udělá minutová ručička za 60 minut.',
    };
  },
];

const slovni: Gen = (rr, id, u) => rr.vyber(SLOVNI)(rr, id, u);

// ---------------------------------------------------------------------------
// Typy a úrovně

type Tabulka = Record<Uroven, [string, number, Gen][]>;

const TAB: Tabulka = {
  1: [
    ['stredovaBod', 0.35, stredovaBod],
    ['posunutiBod', 0.3, posunutiBod],
    ['vzdalenost', 0.15, vzdalenostStred],
    ['stredoveSoumerny', 0.2, stredoveSoumerny],
  ],
  2: [
    ['otoceniBod', 0.3, otoceniBod],
    ['typZobrazeni', 0.3, typZobrazeni],
    ['obrazVrcholu', 0.2, obrazVrcholu],
    ['otoceniSmer', 0.2, otoceniSmer],
  ],
  3: [
    ['slozeni', 0.3, slozeni],
    ['slozeniTyp', 0.2, slozeniTyp],
    ['slozeniVelikost', 0.15, slozeniVelikost],
    ['tvrzeni', 0.1, tvrzeni],
    ['slovni', 0.25, slovni],
  ],
};

export function generuj(uroven: Uroven, seed: number, volby: { typ?: string } = {}): Priklad {
  const rr = rng(seed);
  rr.dalsi();
  const typ = vyberTyp(rr, TAB[uroven].map(([k, v]) => [k, v] as [string, number]), volby.typ);
  const g = TAB[uroven].find(([k]) => k === typ)![2];
  return g(rr, `sh${uroven}-${typ}-${seed}`, uroven);
}

export const TYPY = Object.fromEntries(Object.entries(TAB).map(([u, t]) => [u, t.map(([k]) => k)]));
export const POCET_SLOVNICH = SLOVNI.length;
export const POCET_TVRZENI = TVRZENI.length;
export const slovniUloha = (i: number, seed: number) => SLOVNI[i](rng(seed), `sh3-slovni${i}-${seed}`, 3);
export { zamichej };
