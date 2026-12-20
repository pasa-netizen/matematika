import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  UTVARY,
  cesta,
  ctv,
  jeStredove,
  krokyBodu,
  lezNaOse,
  obraz,
  orientace,
  osyUtvaru,
  postupBodu,
  postupSlozeni,
  resZ,
  rozpoznej,
  texPolohy,
  utvar,
  type Bod,
  type Osa,
  type Zobr,
} from './zobrazeni.ts';
import { zkontrolujTex } from './overeni-tex.ts';

// Nezávislý výpočet v reálných číslech: souměrnost podle přímky (bod Q, směr u) přes průmět,
// otočení přes cos a sin.
function osaJakoPrimka(o: Osa): { Q: Bod; u: Bod } {
  switch (o.smer) {
    case 'svisla':
      return { Q: [o.k, 0], u: [0, 1] };
    case 'vodorovna':
      return { Q: [0, o.k], u: [1, 0] };
    case 'rostouci':
      return { Q: [0, o.k], u: [Math.SQRT1_2, Math.SQRT1_2] };
    case 'klesajici':
      return { Q: [0, o.k], u: [Math.SQRT1_2, -Math.SQRT1_2] };
  }
}
function zrcadliR(P: Bod, Q: Bod, u: Bod): Bod {
  const t = (P[0] - Q[0]) * u[0] + (P[1] - Q[1]) * u[1];
  const pata: Bod = [Q[0] + t * u[0], Q[1] + t * u[1]];
  return [2 * pata[0] - P[0], 2 * pata[1] - P[1]];
}
function otocR(P: Bod, S: Bod, stupne: number): Bod {
  const a = (stupne * Math.PI) / 180;
  const x = P[0] - S[0];
  const y = P[1] - S[1];
  return [S[0] + x * Math.cos(a) - y * Math.sin(a), S[1] + x * Math.sin(a) + y * Math.cos(a)];
}
function obrazR(z: Zobr, P: Bod): Bod {
  switch (z.typ) {
    case 'osova': {
      const { Q, u } = osaJakoPrimka(z.osa);
      return zrcadliR(P, Q, u);
    }
    case 'stredova':
      return otocR(P, z.S, 180);
    case 'posunuti':
      return [P[0] + z.v[0], P[1] + z.v[1]];
    case 'otoceni':
      return otocR(P, z.S, z.uhel);
  }
}
const blizko = (P: Bod, Q: Bod) => Math.abs(P[0] - Q[0]) < 1e-9 && Math.abs(P[1] - Q[1]) < 1e-9;
const vzd = (P: Bod, Q: Bod) => Math.hypot(P[0] - Q[0], P[1] - Q[1]);

const OSY: Osa[] = [];
for (const smer of ['svisla', 'vodorovna', 'rostouci', 'klesajici'] as const) for (let k = -3; k <= 6; k++) OSY.push({ smer, k });
const BODY: Bod[] = [];
for (let x = -4; x <= 6; x++) for (let y = -4; y <= 6; y++) BODY.push([x, y]);

const ZOBRAZENI: Zobr[] = [
  ...OSY.map((osa): Zobr => ({ typ: 'osova', osa })),
  ...[[0, 0], [2, 3], [-1, 4]].map((S): Zobr => ({ typ: 'stredova', S: S as Bod })),
  ...[[3, 0], [0, -2], [4, 2], [-3, 1]].map((v): Zobr => ({ typ: 'posunuti', v: v as Bod })),
  ...([90, -90, 180] as const).flatMap((uhel) => [[0, 0], [3, 2]].map((S): Zobr => ({ typ: 'otoceni', S: S as Bod, uhel }))),
];

test('obraz bodu souhlasí s nezávislým výpočtem v reálných číslech', () => {
  let n = 0;
  for (const z of ZOBRAZENI)
    for (const P of BODY) {
      const Q = obraz(z, P);
      assert.ok(Number.isInteger(Q[0]) && Number.isInteger(Q[1]), 'bod sítě se zobrazí na bod sítě');
      assert.ok(blizko(Q, obrazR(z, P)), `${JSON.stringify(z)} ${P} → ${Q} × ${obrazR(z, P)}`);
      n++;
    }
  assert.ok(n > 5000);
});

test('osová souměrnost: osa je osou úsečky AA′, body osy jsou samodružné, orientace se obrací (Wikipedie, Chytrý)', () => {
  for (const osa of OSY) {
    const { Q, u } = osaJakoPrimka(osa);
    for (const P of BODY) {
      const P2 = obraz({ typ: 'osova', osa }, P);
      const M: Bod = [(P[0] + P2[0]) / 2, (P[1] + P2[1]) / 2];
      // střed AA′ leží na ose a AA′ je k ose kolmá
      assert.ok(Math.abs((M[0] - Q[0]) * u[1] - (M[1] - Q[1]) * u[0]) < 1e-9);
      assert.ok(Math.abs((P2[0] - P[0]) * u[0] + (P2[1] - P[1]) * u[1]) < 1e-9);
      // samodružné jsou právě body osy
      const naOse = Math.abs((P[0] - Q[0]) * u[1] - (P[1] - Q[1]) * u[0]) < 1e-9;
      assert.equal(lezNaOse(osa, P), naOse);
      // involuce
      assert.deepEqual(obraz({ typ: 'osova', osa }, P2), P);
    }
    const T: Bod[] = [[0, 0], [5, 1], [2, 4]];
    assert.equal(orientace(T.map((b) => obraz({ typ: 'osova', osa }, b))), -orientace(T));
  }
});

test('středová souměrnost, posunutí a otočení zachovávají orientaci a vzdálenosti; samodružné body (Wikipedie, Chytrý)', () => {
  const T: Bod[] = [[0, 0], [5, 1], [2, 4]];
  for (const z of ZOBRAZENI) {
    const T2 = T.map((b) => obraz(z, b));
    for (let i = 0; i < 3; i++) assert.ok(Math.abs(vzd(T[i], T[(i + 1) % 3]) - vzd(T2[i], T2[(i + 1) % 3])) < 1e-9, 'shodnost zachovává délky');
    if (z.typ !== 'osova') assert.equal(orientace(T2), orientace(T));
    if (z.typ === 'stredova' || z.typ === 'otoceni') {
      assert.deepEqual(obraz(z, z.S), z.S, 'střed je samodružný');
      for (const P of BODY) if (!(P[0] === z.S[0] && P[1] === z.S[1])) assert.notDeepEqual(obraz(z, P), P, 'jiný samodružný bod není');
    }
    if (z.typ === 'posunuti') for (const P of BODY) assert.notDeepEqual(obraz(z, P), P, 'posunutí nemá samodružný bod');
    if (z.typ === 'otoceni')
      for (const P of BODY) {
        const P2 = obraz(z, P);
        assert.ok(Math.abs(vzd(z.S, P) - vzd(z.S, P2)) < 1e-9);
        if (z.uhel !== 180 && vzd(z.S, P) > 0) assert.ok((P[0] - z.S[0]) * (P2[0] - z.S[0]) + (P[1] - z.S[1]) * (P2[1] - z.S[1]) === 0, 'pravý úhel ASA′');
      }
  }
  // středová souměrnost = otočení o 180° (Wikipedie)
  for (const P of BODY) assert.deepEqual(obraz({ typ: 'stredova', S: [2, 1] }, P), obraz({ typ: 'otoceni', S: [2, 1], uhel: 180 }, P));
  // kladný smysl: otočení o 90° proti směru hodinových ručiček pošle bod vpravo od S nad S
  assert.deepEqual(obraz({ typ: 'otoceni', S: [0, 0], uhel: 90 }, [3, 0]), [0, 3]);
  assert.deepEqual(obraz({ typ: 'otoceni', S: [0, 0], uhel: -90 }, [3, 0]), [0, -3]);
});

test('skládání: stejná osa = identita, rovnoběžné osy = posunutí o dvojnásobek, kolmé osy = středová, různoběžné = otočení o dvojnásobný úhel, dva středy = posunutí (Wikipedie, Chytrý)', () => {
  const T: Bod[] = [[0, 0], [5, 1], [2, 4]];
  const sloz = (z1: Zobr, z2: Zobr) => T.map((P) => obraz(z2, obraz(z1, P)));
  for (const k1 of [-2, 0, 3])
    for (const k2 of [-1, 1, 3, 5]) {
      const s = sloz({ typ: 'osova', osa: { smer: 'svisla', k: k1 } }, { typ: 'osova', osa: { smer: 'svisla', k: k2 } });
      if (k1 === k2) assert.equal(rozpoznej(T, s), 'identita');
      else {
        assert.equal(rozpoznej(T, s), 'posunuti');
        assert.deepEqual([s[0][0] - T[0][0], s[0][1] - T[0][1]], [2 * (k2 - k1), 0], 'o dvojnásobek vzdálenosti os, od první ke druhé');
      }
      const v = sloz({ typ: 'osova', osa: { smer: 'svisla', k: k1 } }, { typ: 'osova', osa: { smer: 'vodorovna', k: k2 } });
      assert.equal(rozpoznej(T, v), 'stredova');
      assert.deepEqual(v, T.map((P) => obraz({ typ: 'stredova', S: [k1, k2] }, P)), 'střed v průsečíku os');
      // svislá a šikmá osa svírají 45°: otočení o 90°
      const w = sloz({ typ: 'osova', osa: { smer: 'svisla', k: k1 } }, { typ: 'osova', osa: { smer: 'rostouci', k: k2 - k1 } });
      const typ = rozpoznej(T, w);
      assert.ok(typ === 'otoceni90' || typ === 'otoceni-90', typ);
      const S: Bod = [k1, k2]; // průsečík x = k1 a y = x + (k2 − k1)
      for (let i = 0; i < 3; i++) {
        const a = T[i];
        const b = w[i];
        if (vzd(a, S) < 1e-9) continue;
        const cos = ((a[0] - S[0]) * (b[0] - S[0]) + (a[1] - S[1]) * (b[1] - S[1])) / (vzd(a, S) * vzd(b, S));
        assert.ok(Math.abs(cos) < 1e-9, 'úhel otočení 2 · 45° = 90°');
      }
    }
  for (const S1 of [[0, 0], [2, 1]] as Bod[])
    for (const S2 of [[3, 0], [1, 4]] as Bod[]) {
      const s = sloz({ typ: 'stredova', S: S1 }, { typ: 'stredova', S: S2 });
      assert.equal(rozpoznej(T, s), 'posunuti');
      assert.deepEqual([s[0][0] - T[0][0], s[0][1] - T[0][1]], [2 * (S2[0] - S1[0]), 2 * (S2[1] - S1[1])]);
    }
  // dvě otočení o 90° kolem téhož středu = otočení o 180°
  const s = sloz({ typ: 'otoceni', S: [1, 1], uhel: 90 }, { typ: 'otoceni', S: [1, 1], uhel: 90 });
  assert.equal(rozpoznej(T, s), 'stredova');
});

test('rozpoznání typu zobrazení ze tří dvojic bodů', () => {
  const T: Bod[] = [[1, 1], [6, 2], [3, 5]];
  for (const z of ZOBRAZENI) {
    const T2 = T.map((P) => obraz(z, P));
    const typ = rozpoznej(T, T2);
    const ocek = z.typ === 'otoceni' ? (z.uhel === 180 ? 'stredova' : z.uhel === 90 ? 'otoceni90' : 'otoceni-90') : z.typ;
    assert.equal(typ, ocek, JSON.stringify(z));
  }
  // posunutá souměrnost není osová souměrnost
  const g = T.map(([x, y]): Bod => [x + 3, -y]);
  assert.equal(rozpoznej(T, g), 'posunutaSoumernost');
});

test('osy souměrnosti útvarů: výpočet souhlasí se zdroji', () => {
  for (const u of UTVARY) {
    const osy = osyUtvaru(u);
    assert.equal(osy === 'nekonecne' ? 'nekonecne' : osy.length, u.osy, `${u.nazev}: osy`);
    assert.equal(jeStredove(u), u.stredova, `${u.nazev}: středová souměrnost`);
  }
  // Wikipedie (cs), Osová souměrnost: úsečka 2, rovnoramenný trojúhelník 1, různostranný 0,
  // rovnostranný 3, čtverec 4, pravidelný šestiúhelník 6, kruh nekonečně mnoho
  const pocet = (id: string) => {
    const o = osyUtvaru(utvar(id));
    return o === 'nekonecne' ? o : o.length;
  };
  assert.equal(pocet('usecka'), 2);
  assert.equal(pocet('trojRovnoramenny'), 1);
  assert.equal(pocet('trojObecny'), 0);
  assert.equal(pocet('trojRovnostranny'), 3);
  assert.equal(pocet('ctverec'), 4);
  assert.equal(pocet('sestiuhelnik'), 6);
  assert.equal(pocet('petiuhelnik'), 5);
  assert.equal(pocet('kruh'), 'nekonecne');
  // Obdélník a Kosočtverec (Wikipedie): dvě osy; Lichoběžník: rovnoramenný jednu; kosodélník (en: Parallelogram) žádnou
  assert.equal(pocet('obdelnik'), 2);
  assert.equal(pocet('kosoctverec'), 2);
  assert.equal(pocet('lichobeznikR'), 1);
  assert.equal(pocet('kosodelnik'), 0);
  assert.equal(pocet('deltoid'), 1);
  // Rovnoběžník je středově souměrný, trojúhelník (lichý počet vrcholů) ne
  for (const id of ['kosodelnik', 'obdelnik', 'ctverec', 'kosoctverec', 'sestiuhelnik', 'kruh', 'usecka']) assert.ok(jeStredove(utvar(id)), id);
  for (const id of ['trojRovnostranny', 'trojRovnoramenny', 'trojObecny', 'petiuhelnik', 'lichobeznikR', 'deltoid']) assert.ok(!jeStredove(utvar(id)), id);
  // písmena podle matweb.cz: A, M, T, V, E jedna osa; H, I, X dvě; N, Z žádná, ale středově souměrná
  for (const id of ['A', 'M', 'T', 'V', 'E']) assert.equal(pocet(id), 1, id);
  for (const id of ['H', 'I', 'X']) assert.equal(pocet(id), 2, id);
  for (const id of ['N', 'Z', 'L', 'F']) assert.equal(pocet(id), 0, id);
  for (const id of ['H', 'I', 'X', 'N', 'Z']) assert.ok(jeStredove(utvar(id)), id);
  for (const id of ['A', 'M', 'T', 'V', 'E', 'L', 'F']) assert.ok(!jeStredove(utvar(id)), id);
});

/** Z popisu „o 3 čtverečky doprava a 2 nahoru“ zpět posun. */
function prectiCestu(t: string): Bod {
  const m = /o (\d+) (?:čtvereček|čtverečky|čtverečků) (doprava|doleva|nahoru|dolů)(?: a (\d+) (nahoru|dolů))?/.exec(t);
  if (!m) throw new Error(`cesta: ${t}`);
  const v: Bod = [0, 0];
  const pridej = (n: number, s: string) => {
    if (s === 'doprava') v[0] += n;
    if (s === 'doleva') v[0] -= n;
    if (s === 'nahoru') v[1] += n;
    if (s === 'dolů') v[1] -= n;
  };
  pridej(Number(m[1]), m[2]);
  if (m[3]) pridej(Number(m[3]), m[4]);
  return v;
}

test('postup: popsaná cesta vede přesně do obrazu, výpočty v LaTeXu platí', () => {
  assert.equal(ctv(1), '1 čtvereček');
  assert.equal(ctv(-3), '3 čtverečky');
  assert.equal(ctv(5), '5 čtverečků');
  assert.equal(cesta([3, -2]), 'o 3 čtverečky doprava a 2 dolů');
  for (const z of ZOBRAZENI)
    for (const P of BODY.filter((_, i) => i % 7 === 0)) {
      const res = postupBodu(z, P);
      const Q = obraz(z, P);
      assert.deepEqual(res.obraz, Q);
      if (P[0] !== Q[0] || P[1] !== Q[1]) assert.deepEqual(prectiCestu(res.zaverTex!), [Q[0] - P[0], Q[1] - P[1]], res.zaverTex);
      else assert.equal(res.zaverTex, "A' = A");
      // kroky otočení: cesta od středu k obrazu
      if (z.typ === 'otoceni' && (P[0] !== z.S[0] || P[1] !== z.S[1])) {
        const k = res.kroky.at(-1)!.popis;
        assert.deepEqual(prectiCestu(k), [Q[0] - z.S[0], Q[1] - z.S[1]], k);
      }
      if (z.typ === 'stredova' && (P[0] !== z.S[0] || P[1] !== z.S[1])) {
        assert.deepEqual(prectiCestu(res.kroky[0].popis), [z.S[0] - P[0], z.S[1] - P[1]]);
        assert.deepEqual(prectiCestu(res.kroky[1].popis), [Q[0] - z.S[0], Q[1] - z.S[1]]);
      }
      for (const k of res.kroky) {
        if (k.latex) for (const c of zkontrolujTex(k.latex)) assert.ok(c.plati, k.latex);
        assert.equal((k.popis.match(/\$/g) ?? []).length % 2, 0, k.popis);
      }
    }
  const s = postupSlozeni({ typ: 'osova', osa: { smer: 'svisla', k: 2 } }, { typ: 'stredova', S: [5, 3] }, [0, 1]);
  assert.deepEqual(s.obraz, obraz({ typ: 'stredova', S: [5, 3] }, obraz({ typ: 'osova', osa: { smer: 'svisla', k: 2 } }, [0, 1])));
  assert.equal(texPolohy([0, 0], [0, 0], 'A', "A'"), "A' = A");
});

test('řešené příklady a kalkulačka: všechny druhy zadání', () => {
  const zad = [
    resZ({ typ: 'bod', z: { typ: 'osova', osa: { smer: 'svisla', k: 5 } }, A: [2, 3] }),
    resZ({ typ: 'utvar', z: { typ: 'stredova', S: [6, 4] }, body: [[2, 2], [5, 1], [3, 5]] }),
    resZ({ typ: 'slozeni', z1: { typ: 'osova', osa: { smer: 'svisla', k: 3 } }, z2: { typ: 'osova', osa: { smer: 'svisla', k: 6 } }, A: [1, 2] }),
    resZ({ typ: 'osy', id: 'obdelnik' }),
    resZ({ typ: 'vzdalenost', d: '2,5', od: 'osa' }),
    resZ({ typ: 'slozeniSoumernosti', druh: 'rovnobezne', d: '3' }),
    resZ({ typ: 'slozeniSoumernosti', druh: 'stredy', d: '4,5' }),
    resZ({ typ: 'slozeniSoumernosti', druh: 'kolme', d: '' }),
    resZ({ typ: 'slozeniSoumernosti', druh: 'ruznobezne', d: '35' }),
  ];
  for (const x of zad) {
    for (const t of [...x.r.kroky.map((k) => k.latex ?? ''), x.r.zaverTex ?? '']) for (const c of zkontrolujTex(t)) assert.ok(c.plati, t);
  }
  assert.equal(zad[4].r.zaverTex, "|AA'| = 2 \\cdot 2{,}5 = 5\\ \\text{cm}");
  assert.equal(zad[5].r.zaverTex, '\\text{posunutí o } 6\\ \\text{cm}');
  assert.equal(zad[6].r.zaverTex, '\\text{posunutí o } 9\\ \\text{cm}');
  assert.equal(zad[8].r.zaverTex, '\\text{otočení o } 70^\\circ');
  assert.throws(() => resZ({ typ: 'bod', z: { typ: 'posunuti', v: [20, 0] }, A: [2, 3], sit: [10, 8] }));
});

test('kroky obrazu bodu na ose a ve středu', () => {
  const k = krokyBodu({ typ: 'osova', osa: { smer: 'rostouci', k: 0 } }, [3, 3]);
  assert.deepEqual(k.obraz, [3, 3]);
  assert.match(k.kroky[0].popis, /samodružné/);
  const s = krokyBodu({ typ: 'stredova', S: [3, 3] }, [3, 3]);
  assert.match(s.kroky[0].popis, /samodružný/);
});
