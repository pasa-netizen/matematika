import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  analyza,
  bodyLichobezniku,
  bodyRovnobezniku,
  bodyZUhlu,
  ChybaC,
  ctvrtyUhelPostup,
  DRUHY,
  druhPostup,
  kosoctverecPostup,
  lichobeznikPostup,
  obdelnikPostup,
  obvodPostup,
  osyPostup,
  resC,
  rovnobeznikPostup,
  TABULKA,
  uhlyBodu,
  vzorovy,
  type Bod,
  type Ctverice,
  type Druh,
  type Vlastnost,
} from './ctyruhelniky.ts';
import { STUPEN } from './uhly.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { rng } from './generator-zlomky.ts';
import { strR } from './mocniny-deseti.ts';

const st = (s: number) => s / STUPEN;
const deg = (d: number, m = 0) => d * STUPEN + m * 60;

/** všechny výpočty v krocích platí */
function overKroky(r: { kroky: { popis: string; latex?: string }[]; zaverTex?: string }): number {
  let n = 0;
  for (const t of [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex ?? '']) {
    for (const k of zkontrolujTex(t)) {
      assert.ok(k.plati, `neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
      n++;
    }
  }
  return n;
}

/** Úhel ve vrcholu V mezi body P a Q ve stupních (nezávisle na knihovně). */
function uhelMezi(V: Bod, P: Bod, Q: Bod): number {
  const a = Math.atan2(P[1] - V[1], P[0] - V[0]);
  const b = Math.atan2(Q[1] - V[1], Q[0] - V[0]);
  let d = Math.abs(a - b) * (180 / Math.PI);
  if (d > 180) d = 360 - d;
  return d;
}

// ---------------------------------------------------------------------------
// Třídění ze souřadnic

test('vzorové útvary se zařadí do svého druhu a skupiny', () => {
  for (const d of DRUHY) {
    const a = analyza(vzorovy(d));
    assert.ok(a.platny && a.konvexni, d);
    assert.equal(a.druh, d);
  }
  assert.equal(analyza(vzorovy('čtverec')).skupina, 'rovnoběžník');
  assert.equal(analyza(vzorovy('pravoúhlý lichoběžník')).skupina, 'lichoběžník');
  // deltoid, který není kosočtverec, nemá rovnoběžné strany (Odvárko–Robová: „některé deltoidy a některé další různoběžníky“)
  assert.equal(analyza(vzorovy('deltoid')).skupina, 'různoběžník');
});

test('zkřížený čtyřúhelník a tři body na přímce nejsou platné, nekonvexní se pozná', () => {
  assert.equal(analyza([[0, 0], [4, 0], [0, 3], [4, 3]]).platny, false);
  assert.equal(analyza([[0, 0], [2, 0], [4, 0], [2, 3]]).platny, false);
  const n = analyza([[0, 0], [4, 0], [2, 1], [2, 4]]);
  assert.ok(n.platny && !n.konvexni);
});

/** Vlastnosti spočítané přímo ze souřadnic, nezávisle na funkci analyza. */
function vlastnostiZBodu(T: Ctverice): Record<Vlastnost, boolean> & { osy: number } {
  const d = (p: Bod, q: Bod) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const s = [d(T[0], T[1]), d(T[1], T[2]), d(T[2], T[3]), d(T[3], T[0])];
  const u = [0, 1, 2, 3].map((i) => uhelMezi(T[i], T[(i + 3) % 4], T[(i + 1) % 4]));
  const eq = (x: number, y: number) => Math.abs(x - y) < 1e-7;
  const rov = (i: number, j: number) => {
    const a = [T[(i + 1) % 4][0] - T[i][0], T[(i + 1) % 4][1] - T[i][1]];
    const b = [T[(j + 1) % 4][0] - T[j][0], T[(j + 1) % 4][1] - T[j][1]];
    return Math.abs(a[0] * b[1] - a[1] * b[0]) < 1e-7;
  };
  const e: Bod = [T[2][0] - T[0][0], T[2][1] - T[0][1]];
  const f: Bod = [T[3][0] - T[1][0], T[3][1] - T[1][1]];
  const S: Bod = [(T[0][0] + T[2][0]) / 2, (T[0][1] + T[2][1]) / 2];
  const S2: Bod = [(T[1][0] + T[3][0]) / 2, (T[1][1] + T[3][1]) / 2];
  // osa úhlu u A půlí úhel DAB: úhlopříčka AC svírá stejné úhly se stranami AB a AD (u všech vrcholů)
  const pulíUhly = [0, 1, 2, 3].every((i) => eq(uhelMezi(T[i], T[(i + 1) % 4], T[(i + 2) % 4]), uhelMezi(T[i], T[(i + 3) % 4], T[(i + 2) % 4])));
  // osy souměrnosti hrubou silou: přímky přes vrcholy a středy stran
  const kandidati: Bod[] = [...T, ...[0, 1, 2, 3].map((i) => [(T[i][0] + T[(i + 1) % 4][0]) / 2, (T[i][1] + T[(i + 1) % 4][1]) / 2] as Bod)];
  const osy: [Bod, Bod][] = [];
  for (let i = 0; i < kandidati.length; i++)
    for (let j = i + 1; j < kandidati.length; j++) {
      const [X, Y] = [kandidati[i], kandidati[j]];
      if (d(X, Y) < 1e-9) continue;
      const zr = (P: Bod): Bod => {
        const dx = Y[0] - X[0];
        const dy = Y[1] - X[1];
        const t = ((P[0] - X[0]) * dx + (P[1] - X[1]) * dy) / (dx * dx + dy * dy);
        return [2 * (X[0] + t * dx) - P[0], 2 * (X[1] + t * dy) - P[1]];
      };
      const obrazy = T.map(zr);
      const idx = obrazy.map((p) => T.findIndex((q) => d(p, q) < 1e-7));
      if (idx.some((k) => k < 0)) continue;
      // sousední vrcholy zůstanou sousední
      if (![0, 1, 2, 3].every((k) => [1, 3].includes((idx[(k + 1) % 4] - idx[k] + 4) % 4))) continue;
      const stejna = osy.some(([P, Q]) => Math.abs((Q[0] - P[0]) * (X[1] - P[1]) - (Q[1] - P[1]) * (X[0] - P[0])) < 1e-7 && Math.abs((Q[0] - P[0]) * (Y[1] - P[1]) - (Q[1] - P[1]) * (Y[0] - P[0])) < 1e-7);
      if (!stejna) osy.push([X, Y]);
    }
  return {
    protejsiRovnobezne: rov(0, 2) && rov(1, 3),
    protejsiShodne: eq(s[0], s[2]) && eq(s[1], s[3]),
    vseStranyShodne: s.every((x) => eq(x, s[0])),
    vsePrave: u.every((x) => eq(x, 90)),
    protejsiUhlyShodne: eq(u[0], u[2]) && eq(u[1], u[3]),
    sousedni180: [0, 1, 2, 3].every((i) => eq(u[i] + u[(i + 1) % 4], 180)),
    pulíSe: d(S, S2) < 1e-7,
    shodneUhlopricky: eq(Math.hypot(...e), Math.hypot(...f)),
    kolmeUhlopricky: Math.abs(e[0] * f[0] + e[1] * f[1]) < 1e-7,
    pulíUhly,
    stredove: d(S, S2) < 1e-7,
    osy: osy.length,
  };
}

/** Náhodný útvar daného druhu. */
function nahodny(d: Druh, rr: ReturnType<typeof rng>): Ctverice {
  const a = rr.cislo(3, 9);
  let b = rr.cislo(2, 8);
  if (b === a) b = a + 1;
  const alfa = rr.cislo(35, 80);
  const otoc = (T: Ctverice): Ctverice => {
    const f = (rr.dalsi() * Math.PI) / 2;
    return T.map(([x, y]) => [x * Math.cos(f) - y * Math.sin(f) + 3, x * Math.sin(f) + y * Math.cos(f) - 2]) as Ctverice;
  };
  switch (d) {
    case 'čtverec':
      return otoc([[0, 0], [a, 0], [a, a], [0, a]]);
    case 'obdélník':
      return otoc([[0, 0], [a, 0], [a, b], [0, b]]);
    case 'kosočtverec':
      return otoc(bodyRovnobezniku(alfa, a, a));
    case 'kosodélník':
      return otoc(bodyRovnobezniku(alfa, a, b));
    case 'obecný lichoběžník': {
      let beta = rr.cislo(35, 80);
      if (beta === alfa) beta++;
      return otoc(bodyLichobezniku(alfa, beta, 3, 9));
    }
    case 'rovnoramenný lichoběžník':
      return otoc(bodyLichobezniku(alfa, alfa, 3, 9));
    case 'pravoúhlý lichoběžník':
      return otoc(bodyLichobezniku(90, alfa, 3, 9));
    case 'deltoid': {
      // vrcholy na kolmých úhlopříčkách: AC je osa, B a D souměrně
      const h = rr.cislo(2, 4);
      let k = rr.cislo(1, 4);
      if (2 * h === a + k) k++;
      return otoc([[0, 0], [h, a / 2], [0, a + k], [-h, a / 2]]);
    }
    case 'různoběžník':
      return otoc([[0, 0], [a, 0.7], [a - 1, b + 0.3], [0.8, b - 0.6]]);
  }
}

test('tabulka vlastností souhlasí s geometrií (Odvárko–Robová, tab. 1; Wikipedie)', () => {
  const rr = rng(7);
  for (const d of DRUHY) {
    if (d === 'různoběžník') continue;
    for (let i = 0; i < 40; i++) {
      const T = i === 0 ? vzorovy(d) : nahodny(d, rr);
      assert.equal(analyza(T).druh, d, `${d} ${JSON.stringify(T)}`);
      const g = vlastnostiZBodu(T);
      const t = TABULKA[d];
      for (const k of Object.keys(g) as (Vlastnost | 'osy')[]) assert.equal(g[k], t[k], `${d}: ${k} (${JSON.stringify(T)})`);
      assert.equal(analyza(T).osy.length, t.osy, `${d}: osy z analýzy`);
      assert.equal(analyza(T).stredove, t.stredove, `${d}: střed`);
    }
  }
});

test('součet vnitřních úhlů je 360° u konvexních i nekonvexních čtyřúhelníků', () => {
  const rr = rng(3);
  let n = 0;
  for (let i = 0; i < 3000; i++) {
    const T = [0, 1, 2, 3].map(() => [rr.cislo(0, 24) / 2, rr.cislo(0, 16) / 2]) as Ctverice;
    const a = analyza(T);
    if (!a.platny) continue;
    const u = uhlyBodu(T);
    assert.ok(Math.abs(u.reduce((x, y) => x + y, 0) - 360) < 1e-6, JSON.stringify(T));
    // nezávisle: úhel mezi stranami (bez ohledu na konvexnost) je u konvexního stejný
    if (a.konvexni) for (let k = 0; k < 4; k++) assert.ok(Math.abs(u[k] - uhelMezi(T[k], T[(k + 3) % 4], T[(k + 1) % 4])) < 1e-6);
    else assert.equal(u.filter((x) => x > 180).length, 1, 'nekonvexní má právě jeden úhel větší než 180°');
    n++;
  }
  assert.ok(n > 1500);
});

test('bodyZUhlu dá čtyřúhelník s požadovanými úhly', () => {
  for (const [a, b, c] of [
    [80, 100, 70],
    [90, 90, 120],
    [60, 120, 60],
    [105, 75, 95],
    [70, 65, 110],
  ]) {
    const u = uhlyBodu(bodyZUhlu(a, b, c));
    assert.ok(Math.abs(u[0] - a) < 1e-6 && Math.abs(u[1] - b) < 1e-6 && Math.abs(u[2] - c) < 1e-6, `${a} ${b} ${c}: ${u}`);
    assert.ok(Math.abs(u[3] - (360 - a - b - c)) < 1e-6);
  }
});

// ---------------------------------------------------------------------------
// Postupy

test('čtvrtý úhel: 360° − (α + β + γ), i se stupni a minutami', () => {
  const r1 = ctvrtyUhelPostup('80°', '100°', '70°');
  assert.equal(r1.uhel, deg(110));
  assert.ok(overKroky(r1) >= 2);
  const r2 = ctvrtyUhelPostup("47° 35'", '100°', "85° 50'");
  assert.equal(r2.uhel, deg(126, 35));
  assert.ok(overKroky(r2) >= 3);
  // nekonvexní
  const r3 = ctvrtyUhelPostup('30°', '30°', '40°');
  assert.equal(r3.uhel, deg(260));
  assert.ok(r3.kroky.some((k) => /nekonvexní/.test(k.popis)));
  assert.throws(() => ctvrtyUhelPostup('100°', '150°', '110°'), ChybaC);
  assert.throws(() => ctvrtyUhelPostup('200°', '190°', '10°'), ChybaC);
  assert.equal(ctvrtyUhelPostup('200°', '40°', '50°').uhel, deg(70));
  assert.throws(() => ctvrtyUhelPostup('60°', '60°', '60°'), ChybaC); // čtvrtý by měl 180°
  // nezávisle: úhly z bodů
  const rr = rng(11);
  for (let i = 0; i < 200; i++) {
    const a = rr.cislo(50, 130);
    const b = rr.cislo(50, 130);
    const c = rr.cislo(Math.max(40, 220 - a - b), Math.min(150, 330 - a - b - 20));
    if (360 - a - b - c >= 180 || 360 - a - b - c <= 20) continue;
    const T = bodyZUhlu(a, b, c);
    assert.ok(Math.abs(uhlyBodu(T)[3] - st(ctvrtyUhelPostup(`${a}°`, `${b}°`, `${c}°`).uhel!)) < 1e-6);
  }
});

test('úhly rovnoběžníku: protější shodné, sousední 180° (ověřeno na bodech)', () => {
  for (const [a, m] of [
    [65, 0],
    [112, 30],
    [48, 15],
    [90, 0],
  ]) {
    const s = `${a}° ${m}'`;
    const vse = rovnobeznikPostup(s);
    const T = bodyRovnobezniku(a + m / 60, 6, 4);
    const u = uhlyBodu(T);
    vse.uhly.forEach((x, i) => assert.ok(Math.abs(st(x) - u[i]) < 1e-6, `${s}: ${i}`));
    assert.equal(rovnobeznikPostup(s, 'beta').uhel, deg(180) - deg(a, m));
    assert.equal(rovnobeznikPostup(s, 'gama').uhel, deg(a, m));
    assert.equal(rovnobeznikPostup(s, 'delta').uhel, deg(180) - deg(a, m));
    for (const h of ['beta', 'gama', 'delta', 'vse'] as const) overKroky(rovnobeznikPostup(s, h));
  }
});

test('úhly lichoběžníku: při rameni 180°, rovnoramenný má shodné úhly při základně', () => {
  const o = lichobeznikPostup('obecny', '70°', '55°', 'gama');
  assert.equal(o.uhel, deg(125));
  const u = uhlyBodu(bodyLichobezniku(70, 55));
  o.uhly.forEach((x, i) => assert.ok(Math.abs(st(x) - u[i]) < 1e-6));
  assert.equal(lichobeznikPostup('obecny', '70°', '55°', 'delta').uhel, deg(110));
  assert.equal(lichobeznikPostup('rovnoramenny', "62° 40'", undefined, 'delta').uhel, deg(117, 20));
  assert.equal(lichobeznikPostup('rovnoramenny', "62° 40'", undefined, 'gama').uhel, deg(117, 20));
  assert.equal(lichobeznikPostup('rovnoramenny', "62° 40'", undefined, 'beta').uhel, deg(62, 40));
  const p = lichobeznikPostup('pravouhly', '58°', undefined, 'gama');
  assert.equal(p.uhel, deg(122));
  const up = uhlyBodu(bodyLichobezniku(90, 58));
  p.uhly.forEach((x, i) => assert.ok(Math.abs(st(x) - up[i]) < 1e-6));
  assert.throws(() => lichobeznikPostup('rovnoramenny', '90°', undefined, 'gama'), ChybaC);
  assert.throws(() => lichobeznikPostup('pravouhly', '90°', undefined, 'gama'), ChybaC);
  for (const h of ['gama', 'delta'] as const) overKroky(lichobeznikPostup('obecny', "73° 25'", "48° 50'", h));
});

test('kosočtverec: úhlopříčky půlí úhly (ověřeno na bodech)', () => {
  for (const [a, m] of [
    [60, 0],
    [63, 20],
    [124, 0],
    [47, 50],
  ]) {
    const s = `${a}° ${m}'`;
    const T = bodyRovnobezniku(a + m / 60, 5, 5);
    const ac = kosoctverecPostup(s, 'AC');
    const bd = kosoctverecPostup(s, 'BD');
    assert.ok(Math.abs(st(ac.uhel!) - uhelMezi(T[0], T[1], T[2])) < 1e-6);
    assert.ok(Math.abs(st(bd.uhel!) - uhelMezi(T[1], T[0], T[3])) < 1e-6);
    overKroky(ac);
    overKroky(bd);
  }
  assert.throws(() => kosoctverecPostup('90°', 'AC'), ChybaC);
});

test('obdélník: úhel úhlopříček (ověřeno na bodech)', () => {
  for (const [a, m] of [
    [30, 0],
    [32, 15],
    [55, 0],
    [41, 40],
  ]) {
    const f = a + m / 60;
    const t = Math.tan((f * Math.PI) / 180) * 6;
    const T: Ctverice = [[0, 0], [6, 0], [6, t], [0, t]];
    const S: Bod = [3, t / 2];
    const res = obdelnikPostup(`${a}° ${m}'`);
    assert.ok(Math.abs(st(res.uhel!) - uhelMezi(S, T[0], T[1])) < 1e-6);
    assert.ok(overKroky(res) >= 2);
  }
});

test('druh z vlastností souhlasí se třídicí funkcí', () => {
  const vzor: Record<string, Druh> = {
    '2-ano-ano': 'čtverec',
    '2-ano-ne': 'obdélník',
    '2-ne-ano': 'kosočtverec',
    '2-ne-ne': 'kosodélník',
    '1-ano-ne': 'pravoúhlý lichoběžník',
    '1-ne-ano': 'rovnoramenný lichoběžník',
    '1-ne-ne': 'obecný lichoběžník',
  };
  for (const [k, d] of Object.entries(vzor)) {
    const [dv, p, x] = k.split('-');
    const dvojic = Number(dv) as 1 | 2;
    const z = { dvojic, pravy: p === 'ano', sousedni: dvojic === 2 ? x === 'ano' : undefined, ramena: dvojic === 1 ? x === 'ano' : undefined };
    assert.equal(druhPostup(z).druh, d);
    const a = analyza(vzorovy(d));
    assert.equal(a.dvojic, dvojic);
    assert.equal(a.prave.length > 0, z.pravy, d);
  }
  assert.throws(() => druhPostup({ dvojic: 1, pravy: true, ramena: true }), ChybaC);
  assert.equal(druhPostup({ dvojic: 0, pravy: false }).druh, 'různoběžník');
});

test('osy souměrnosti z tabulky souhlasí s geometrií', () => {
  for (const d of DRUHY) {
    if (d === 'různoběžník') {
      assert.throws(() => osyPostup(d), ChybaC);
      assert.equal(analyza(vzorovy(d)).osy.length, 0);
      continue;
    }
    assert.equal(osyPostup(d).pocet, analyza(vzorovy(d)).osy.length, d);
  }
});

test('obvod rovnoběžníku a kosočtverce', () => {
  assert.equal(strR(obvodPostup('rovnobeznik', '4,5', '3').delka!), '15');
  assert.equal(strR(obvodPostup('kosoctverec', '2,5').delka!), '10');
  assert.equal(strR(obvodPostup('stranaKosoctverce', '18').delka!), '4.5');
  overKroky(obvodPostup('rovnobeznik', '12,4', '7,85'));
});

test('řešené příklady se sestaví bez chyby', () => {
  const zadani = [
    { typ: 'ctvrtyUhel', alfa: '80°', beta: '100°', gama: '70°' },
    { typ: 'ctvrtyUhel', alfa: '30°', beta: '30°', gama: '40°' },
    { typ: 'rovnobeznik', alfa: '65°' },
    { typ: 'rovnobeznik', alfa: '65°', hledam: 'gama' },
    { typ: 'lichobeznik', druh: 'obecny', x: '70°', y: '55°', hledam: 'gama' },
    { typ: 'lichobeznik', druh: 'rovnoramenny', x: '64°', hledam: 'delta' },
    { typ: 'lichobeznik', druh: 'pravouhly', x: '58°', hledam: 'gama' },
    { typ: 'kosoctverec', alfa: '64°', hledam: 'AC' },
    { typ: 'obdelnik', phi: '35°' },
    { typ: 'druh', dvojic: 2, pravy: false, sousedni: true },
    { typ: 'osy', druh: 'deltoid' },
    { typ: 'obvod', druh: 'rovnobeznik', a: '4,5', b: '3' },
  ] as const;
  for (const z of zadani) {
    const x = resC(z as never);
    assert.ok(x.titulek.length > 0 && x.r.zaverTex);
    assert.ok(!/NaN|undefined/.test(JSON.stringify(x, (_k, v) => (typeof v === "bigint" ? String(v) : v))), JSON.stringify(z));
    if (x.obrazek) assert.ok(analyza(x.obrazek.body).platny, JSON.stringify(z));
  }
});
