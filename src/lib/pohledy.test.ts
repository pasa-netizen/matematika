import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  hrany, kresbaPohledu, kresbaStavby, mesh, nacrt, nazevRezu, nejvetsiPlan, nejvicKrychli, pocetKrychli, pocty, POHLEDY, protejsi, resPoh, rez, rovinaBody, rovinaRezu, sit, sitZBunek, skal, slozeni, tvarPohledu, vyskyBokorysu, vyskyNarysu,
  type Bod, type P3, type Plan, type TelesoNacrt, type TelesoZ, type ZadaniPoh,
} from './pohledy.ts';
import { polyomina, slozSit } from './telesa.ts';
import { zkontrolujTex } from './overeni-tex.ts';

const T: Record<string, TelesoZ> = {
  krychle: { druh: 'krychle', a: 4 },
  kvadr: { druh: 'kvadr', a: 5, b: 3, c: 2 },
  h3: { druh: 'hranol', n: 3, r: 2, v: 5 },
  h3l: { druh: 'hranol', n: 3, r: 2, v: 5, osa: 'y' },
  h6: { druh: 'hranol', n: 6, r: 2, v: 5 },
  j3: { druh: 'jehlan', n: 3, r: 2, v: 3 },
  j4: { druh: 'jehlan', n: 4, r: 2, v: 3 },
  j6: { druh: 'jehlan', n: 6, r: 2, v: 3 },
  valec: { druh: 'valec', r: 2, v: 5 },
  valecY: { druh: 'valec', r: 2, v: 5, osa: 'y' },
  valecX: { druh: 'valec', r: 2, v: 5, osa: 'x' },
  kuzel: { druh: 'kuzel', r: 2, v: 5 },
  koule: { druh: 'koule', r: 2 },
};
const vzd = (a: number[], b: number[]) => Math.hypot(...a.map((x, i) => x - b[i]));
const obsah = (b: P3[]) => {
  const s: P3 = [0, 0, 0];
  for (let i = 1; i < b.length - 1; i++) {
    const [u, v] = [b[i].map((x, k) => x - b[0][k]), b[i + 1].map((x, k) => x - b[0][k])];
    s[0] += u[1] * v[2] - u[2] * v[1];
    s[1] += u[2] * v[0] - u[0] * v[2];
    s[2] += u[0] * v[1] - u[1] * v[0];
  }
  return Math.hypot(...s) / 2;
};

test('mnohostěny: Eulerův vztah a známé počty', () => {
  for (const z of Object.values(T)) {
    if (z.druh === 'koule') continue;
    const M = mesh(z);
    assert.equal(M.V.length - hrany(M).length + M.S.length, 2, z.druh);
  }
  assert.deepEqual(pocty(T.krychle), { sten: 6, hran: 12, vrcholu: 8 });
  assert.deepEqual(pocty(T.h3), { sten: 5, hran: 9, vrcholu: 6 });
  assert.deepEqual(pocty(T.j4), { sten: 5, hran: 8, vrcholu: 5 });
  assert.deepEqual(pocty(T.j6), { sten: 7, hran: 12, vrcholu: 7 });
});

test('obrysy pohledů základních těles', () => {
  const c = (z: TelesoZ) => POHLEDY.map((p) => tvarPohledu(z, p)).join(' ');
  assert.equal(c(T.krychle), 'čtverec čtverec čtverec');
  assert.equal(c(T.kvadr), 'obdélník obdélník obdélník');
  assert.equal(c(T.h3), 'obdélník trojúhelník obdélník');
  assert.equal(c(T.h3l), 'trojúhelník obdélník obdélník');
  assert.equal(c(T.h6), 'obdélník šestiúhelník obdélník');
  assert.equal(c(T.j4), 'trojúhelník čtverec trojúhelník');
  assert.equal(c(T.valec), 'obdélník kruh obdélník');
  assert.equal(c(T.valecY), 'kruh obdélník obdélník');
  assert.equal(c(T.valecX), 'obdélník obdélník kruh');
  assert.equal(c(T.kuzel), 'trojúhelník kruh trojúhelník');
  assert.equal(c(T.koule), 'kruh kruh kruh');
});

test('kresby pohledů: vnitřní a skryté čáry', () => {
  // jehlan shora: čtverec a čtyři boční hrany, nic skrytého
  const j = kresbaPohledu(T.j4, 'půdorys');
  assert.equal(j.plochy.length, 4);
  assert.ok(j.cary.every((c) => !c.skryta));
  // stojící trojboký hranol (strana vpředu, hrana vzadu): zadní hrana je v nárysu čárkovaně
  assert.equal(kresbaPohledu(T.h3, 'nárys').cary.filter((c) => c.skryta).length, 1);
  // kvádr nemá v žádném pohledu nic navíc
  for (const p of POHLEDY) assert.equal(kresbaPohledu(T.kvadr, p).cary.filter((c) => c.skryta).length, 0);
});

test('stavby z krychliček: nezávisle po krychličkách', () => {
  const p: Plan = [[3, 1, 0], [2, 0, 1]];
  assert.deepEqual(vyskyNarysu(p), [3, 1, 1]);
  assert.deepEqual(vyskyBokorysu(p), [2, 3]);
  assert.equal(pocetKrychli(p), 7);
  // seznam krychliček [x, y, z], y roste dozadu; pohled = množina průmětů
  const K = p.flatMap((r, i) => r.flatMap((v, x) => Array.from({ length: v }, (_, z) => [x, p.length - 1 - i, z])));
  const mn = (f: (k: number[]) => number[]) => [...new Set(K.map((k) => f(k).join()))].sort();
  const z = (co: 'nárys' | 'půdorys' | 'bokorys') => kresbaStavby(p, co).plochy.map((c) => c[0].join()).sort();
  assert.deepEqual(z('nárys'), mn(([x, , h]) => [x, h]));
  assert.deepEqual(z('půdorys'), mn(([x, y]) => [x, y]));
  assert.deepEqual(z('bokorys'), mn(([, y, h]) => [y, h]));
});

test('nejvíc krychliček: hrubou silou', () => {
  for (const [n, b] of [[[2, 1], [2, 1]], [[1, 2], [2, 2]], [[2, 2], [1, 2]]]) {
    let max = 0;
    for (let k = 0; k < 81; k++) {
      const c = [k % 3, Math.floor(k / 3) % 3, Math.floor(k / 9) % 3, Math.floor(k / 27)];
      const p = [[c[0], c[1]], [c[2], c[3]]];
      if (vyskyNarysu(p).join() === n.join() && vyskyBokorysu(p).join() === b.join()) max = Math.max(max, pocetKrychli(p));
    }
    assert.equal(nejvicKrychli(n, b), max);
    assert.deepEqual([vyskyNarysu(nejvetsiPlan(n, b)), vyskyBokorysu(nejvetsiPlan(n, b))], [n, b]);
  }
});

test('sítě: rozložené leží v rovině, složené dají zpátky těleso', () => {
  for (const [jm, z] of Object.entries(T)) {
    if (z.druh === 'koule') continue;
    const M = mesh(z, 36);
    const s = sit(z);
    // stěny mají v síti stejný obsah jako na tělese
    s.forEach((f, i) => assert.ok(Math.abs(obsah(f.body) - obsah(M.S[i].map((k) => M.V[k]))) < 1e-6, `${jm} ${i}`));
    assert.ok(slozeni(s, 0).flat().every((p) => Math.abs(p[2]) < 1e-9), jm);
    // po složení padne každý vrchol na stejné místo ze všech svých stěn a vzdálenosti sedí
    const t = slozeni(s, 1);
    const V: P3[] = [];
    M.S.forEach((st, i) => st.forEach((k, m) => {
      if (V[k]) assert.ok(vzd(V[k], t[i][m]) < 1e-6, `${jm}: vrchol ${k}`);
      else V[k] = t[i][m];
    }));
    for (let k = 1; k < V.length; k++) assert.ok(Math.abs(vzd(V[0], V[k]) - vzd(M.V[0], M.V[k])) < 1e-6, jm);
    assert.ok(V.every((p) => p[2] > -1e-6), `${jm}: skládá se nahoru`);
    // stěny sítě se nepřekrývají: součet obsahů je povrch a středy cizích stěn leží mimo
    const flat = s.map((f) => f.body);
    flat.forEach((f, i) => {
      const c = f[0].map((_, k) => f.reduce((a, p) => a + p[k], 0) / f.length);
      flat.forEach((g, j) => {
        if (i === j) return;
        const zn = g.map((p, k) => { const q = g[(k + 1) % g.length]; return (q[0] - p[0]) * (c[1] - p[1]) - (q[1] - p[1]) * (c[0] - p[0]); });
        assert.ok(!(zn.every((x) => x > 1e-6) || zn.every((x) => x < -1e-6)), `${jm}: stěny ${i} a ${j} se překrývají`);
      });
    });
  }
});

test('11 sítí krychle se složí do krychle, protější stěny jsou rovnoběžné', () => {
  const site = polyomina(6).filter((b) => slozSit(b).jeSit) as Bod[][];
  assert.equal(site.length, 11);
  for (const b of site) {
    const t = slozeni(sitZBunek(b), 1);
    assert.equal(new Set(t.flat().map((p) => p.map((x) => Math.round(x * 1000) + 0).join())).size, 8);
    const stred = t.map((f) => f[0].map((_, k) => f.reduce((a, p) => a + p[k], 0) / 4));
    b.forEach((_, i) => {
      const j = protejsi(b, i);
      assert.equal(protejsi(b, j), i);
      assert.ok(Math.abs(vzd(stred[i], stred[j]) - 1) < 1e-9, 'středy protějších stěn jsou od sebe o hranu');
    });
  }
});

test('řezy: tvary', () => {
  const n = (z: TelesoZ, j: Parameters<typeof rovinaRezu>[1]) => nazevRezu(z, rovinaRezu(z, j))?.presne;
  assert.equal(n(T.krychle, 'rovnobezny'), 'čtverec');
  assert.equal(n(T.kvadr, 'svisly'), 'obdélník');
  assert.equal(n(T.kvadr, 'sikmy'), 'obdélník');
  assert.equal(n(T.h3, 'rovnobezny'), 'rovnostranný trojúhelník');
  assert.equal(n(T.h6, 'rovnobezny'), 'pravidelný šestiúhelník');
  assert.equal(n(T.h6, 'sikmy'), 'šestiúhelník');
  assert.equal(n(T.j4, 'rovnobezny'), 'čtverec');
  assert.equal(n(T.j4, 'osovy'), 'rovnoramenný trojúhelník');
  assert.equal(n(T.j4, 'svisly'), 'lichoběžník');
  assert.equal(n(T.valec, 'rovnobezny'), 'kruh');
  assert.equal(n(T.valec, 'osovy'), 'obdélník');
  assert.equal(n(T.valec, 'svisly'), 'obdélník');
  assert.equal(n(T.valec, 'sikmy'), 'elipsa');
  assert.equal(n(T.kuzel, 'rovnobezny'), 'kruh');
  assert.equal(n(T.kuzel, 'osovy'), 'rovnoramenný trojúhelník');
  assert.equal(n(T.kuzel, 'sikmy'), 'elipsa');
  assert.equal(n(T.koule, 'osovy'), 'kruh');
  // krychle: trojúhelník u rohu, pravidelný šestiúhelník středem, pětiúhelník; mimo těleso nic
  const u = (c: number) => nazevRezu(T.krychle, { n: [1, 1, 1], c })?.presne;
  assert.equal(u(2), 'rovnostranný trojúhelník');
  assert.equal(u(6), 'pravidelný šestiúhelník');
  assert.equal(u(13), undefined);
  assert.equal(nazevRezu(T.krychle, rovinaBody([4, 0, 1.1], [0, 4, 1.1], [0, 0, 3.5]))!.druh, 'pětiúhelník');
});

test('řez krychle má nejvýš šest stran a každá leží v jiné stěně', () => {
  const M = mesh(T.krychle);
  const videne = new Set<number>();
  for (let i = 1; i < 4000; i++) {
    const s = (k: number) => Math.sin(i * k) * 2;
    const m: P3 = [s(1.3), s(2.7), s(3.9)];
    const c = skal(m, [2 + s(0.7), 2 + s(5.1), 2 + s(4.3)]);
    // rovina jen o chlup mimo vrchol: strana kratší než přesnost výpočtu
    if (M.V.some((p) => Math.abs(skal(m, p) - c) < 1e-3)) continue;
    const x = rez(M, { n: m, c });
    if (!x) continue;
    videne.add(x.body.length);
    assert.equal(new Set(x.steny).size, x.steny.length);
    assert.ok(!x.steny.includes(-1));
  }
  assert.deepEqual([...videne].sort(), [3, 4, 5, 6]);
});

test('náčrt: konec je celé těleso, kvádr má tři skryté hrany', () => {
  for (const z of Object.values(T)) if (z.druh !== 'koule') assert.ok(nacrt(z as TelesoNacrt).length >= 4);
  const k = nacrt(T.kvadr as TelesoNacrt).at(-1)!.cary.filter((c) => c.skryta);
  assert.equal(k.reduce((a, c) => a + c.b.length - 1, 0), 3);
});

test('postupy platí', () => {
  const z: ZadaniPoh[] = [
    { typ: 'stavba', plan: [[3, 1], [2, 0]] },
    { typ: 'stavba', plan: [[1]] },
    ...Object.values(T).map((x) => ({ typ: 'pohledy', z: x }) as ZadaniPoh),
    ...[3, 4, 5, 6, 7, 12].flatMap((n) => [{ typ: 'pocty', druh: 'hranol', n }, { typ: 'pocty', druh: 'jehlan', n }] as ZadaniPoh[]),
    { typ: 'sitValce', r: '3,5', v: '10' },
    { typ: 'protejsi', bunky: [[1, 3], [0, 2], [1, 2], [2, 2], [1, 1], [1, 0]] },
    ...Object.values(T).filter((x) => x.druh !== 'koule').map((x) => ({ typ: 'nacrt', z: x }) as ZadaniPoh),
    ...Object.values(T).filter((x) => !('osa' in x)).flatMap((x) => (['rovnobezny', 'osovy', 'svisly', 'sikmy'] as const).map((jak) => ({ typ: 'rez', z: x, jak }) as ZadaniPoh)),
    { typ: 'rezKrychle', a: 4, k: 1, l: 2, m: 3 },
    { typ: 'nejvic', narys: [2, 3, 1], bokorys: [1, 3] },
  ];
  for (const x of z) {
    const { r } = resPoh(x);
    for (const k of r.kroky) if (k.latex) for (const c of zkontrolujTex(k.latex)) assert.ok(c.plati, k.latex);
    assert.ok(r.zaverTex && !/NaN|undefined/.test(JSON.stringify(r)), JSON.stringify(x));
  }
  assert.throws(() => resPoh({ typ: 'rezKrychle', a: 4, k: 1, l: 3, m: 1 }));
  assert.throws(() => resPoh({ typ: 'stavba', plan: [[1, 2], [1]] }));
  assert.throws(() => resPoh({ typ: 'nejvic', narys: [2], bokorys: [3] }));
});
