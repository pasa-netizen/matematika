import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  delka3, hrany, kamera, minus3, nakresli, neviditelnych, normala, plochaSit, POHLEDY, rez, rovinaBodem, rovinaTri, rozloz, skal, skutecnyTvar, stredTelesa, stromSite, teleso, teziste, VRP,
  type TelesoZ, type V3,
} from './mnohosten.ts';
import type { Bod } from './obsahy.ts';

const blizko = (a: number, b: number, z = 1e-6, m = '') => assert.ok(Math.abs(a - b) < z, `${m} ${a} ≠ ${b}`);
const obsah = (b: Bod[]) => Math.abs(b.reduce((s, p, i) => s + p[0] * b[(i + 1) % b.length][1] - b[(i + 1) % b.length][0] * p[1], 0)) / 2;
const KRYCHLE: TelesoZ = { druh: 'kvadr', a: 2, b: 2, c: 2 };
const TELESA: TelesoZ[] = [KRYCHLE, { druh: 'kvadr', a: 5, b: 3, c: 2 }, ...[3, 4, 5, 6].flatMap((n): TelesoZ[] => [{ druh: 'hranol', n, a: 2, v: 4 }, { druh: 'jehlan', n, a: 2, v: 3 }]), { druh: 'valec', r: 2, v: 5 }, { druh: 'kuzel', r: 2, v: 4 }];

test('tělesa: normály míří ven, platí Eulerův vztah, podstavná hrana má zadanou délku', () => {
  for (const z of TELESA) {
    const T = teleso(z);
    const S = stredTelesa(z);
    for (const s of T.steny) {
      const p = s.map((i) => T.vrcholy[i]);
      assert.ok(skal(normala(p), minus3(teziste(p), S)) > 0, JSON.stringify(z));
    }
    assert.equal(T.vrcholy.length - hrany(T).length + T.steny.length, 2);
    if ('n' in z) blizko(delka3(minus3(T.vrcholy[0], T.vrcholy[1])), z.a);
  }
});

test('neviditelné hrany ve volném rovnoběžném promítání: krychle i kvádr 3, jehlan 3, stojící trojboký hranol 3', () => {
  assert.equal(neviditelnych(KRYCHLE), 3);
  assert.equal(neviditelnych({ druh: 'jehlan', n: 4, a: 4, v: 4 }), 3);
  // zadní svislá hrana a dvě hrany dolní podstavy
  assert.equal(neviditelnych({ druh: 'hranol', n: 3, a: 4, v: 5 }), 3);
});

test('volné rovnoběžné promítání: průčelné délky se zachovají, hloubka je poloviční pod 45°', () => {
  const [a, b, c] = [[0, 0, 0], [4, 0, 0], [0, 4, 0]].map((p) => VRP.P(p as V3));
  blizko(b[0] - a[0], 4);
  blizko(Math.hypot(c[0] - a[0], c[1] - a[1]), 2);
  blizko(c[0] - a[0], -(c[1] - a[1]));
});

test('pohledy: v bokorysu zprava je přední stěna vlevo, v půdorysu dole', () => {
  const vpredu: V3 = [0, -1, 0];
  const vzadu: V3 = [0, 1, 0];
  assert.ok(POHLEDY.bokorys.P(vpredu)[0] < POHLEDY.bokorys.P(vzadu)[0]);
  assert.ok(POHLEDY.bokorysZleva.P(vpredu)[0] > POHLEDY.bokorysZleva.P(vzadu)[0]);
  assert.ok(POHLEDY.pudorys.P(vpredu)[1] > POHLEDY.pudorys.P(vzadu)[1]);
  assert.ok(POHLEDY.narys.P([1, 0, 0])[0] > 0);
  // kužel zepředu: obrys je trojúhelník (dvě strany a podstava), žádné pomocné hrany
  const k = nakresli(teleso({ druh: 'kuzel', r: 2, v: 4 }), POHLEDY.narys).hrany.filter((h) => h.vidi && Math.abs(h.a[2] - h.b[2]) > 1);
  assert.equal(k.length, 2);
  blizko(kamera(0, 0).k[1], -1);
});

test('řezy krychle: trojúhelník až šestiúhelník, nikdy sedmiúhelník', () => {
  const T = teleso(KRYCHLE);
  const S = stredTelesa(KRYCHLE);
  const f = (n: V3, p: V3) => rez(T, rovinaBodem(n, p))!;
  assert.equal(f([0, 0, 1], S).nazev, 'čtverec');
  assert.equal(f([1, 1, 0], S).nazev, 'obdélník');
  assert.equal(f([1, 1, 1], S).nazev, 'pravidelný šestiúhelník');
  const r3 = rez(T, rovinaTri([1, -1, 0], [-1, -1, 2], [1, 1, 2]))!;
  assert.equal(r3.nazev, 'rovnostranný trojúhelník');
  assert.ok(f([1, 0, 0.5], S).nazev === 'obdélník');
  const pocty = new Set<number>();
  for (let i = 0; i < 4000; i++) {
    const g = (k: number) => Math.sin(i * k) * 1.0;
    const x = rez(T, rovinaBodem([g(1.7), g(2.3), g(3.1)], [g(0.7) * 0.95, g(5.3) * 0.95, 1 + g(4.1) * 0.95]));
    if (!x) continue;
    pocty.add(x.body.length);
    assert.ok(x.steny.every((s) => s >= 0));
    assert.equal(new Set(x.steny).size, x.body.length, 'každá strana řezu leží v jiné stěně');
  }
  assert.deepEqual([...pocty].sort(), [3, 4, 5, 6]);
  // šestiúhelník má stranu a√2/2
  const h = f([1, 1, 1], S).body;
  blizko(delka3(minus3(h[0], h[1])), Math.SQRT2);
});

test('řezy válce, kužele, jehlanu a koule', () => {
  const V = teleso({ druh: 'valec', r: 2, v: 5 });
  const K = teleso({ druh: 'kuzel', r: 2, v: 4 });
  const J = teleso({ druh: 'jehlan', n: 4, a: 4, v: 4 });
  const o = (T: typeof V, n: V3, p: V3) => rez(T, rovinaBodem(n, p))?.nazev;
  assert.equal(o(V, [0, 0, 1], [0, 0, 1]), 'kruh');
  assert.equal(o(V, [1, 0, 0], [0.5, 0, 0]), 'obdélník');
  assert.equal(o(V, [1, 0, 1], [0, 0, 2.5]), 'elipsa');
  assert.equal(o(V, [3, 0, 1], [0, 0, 2.5]), 'část elipsy');
  assert.equal(rez(teleso({ druh: 'valec', r: 2, v: 4 }), rovinaBodem([1, 0, 0], [0, 0, 0]))!.nazev, 'čtverec');
  assert.equal(o(K, [0, 0, 1], [0, 0, 1]), 'kruh');
  assert.equal(o(K, [1, 0, 0], [0, 0, 0]), 'rovnoramenný trojúhelník');
  assert.equal(o(K, [1, 0, 0], [0.7, 0, 0]), 'hyperbola');
  assert.equal(o(K, [2, 0, 1], [0.5, 0, 0]), 'parabola');
  assert.equal(o(K, [0.5, 0, 1], [0, 0, 2]), 'elipsa');
  assert.equal(o(J, [0, 0, 1], [0, 0, 2]), 'čtverec');
  assert.equal(o(J, [0, 1, 0], [0, 0, 0]), 'rovnoramenný trojúhelník');
  assert.equal(o(J, [0, 1, 0], [0, 1, 0]), 'rovnoramenný lichoběžník');
  assert.equal(o(teleso({ druh: 'koule', r: 3 }), [1, 2, 3], [0, 0, 3]), 'kruh');
  assert.equal(rez(V, rovinaBodem([0, 0, 1], [0, 0, 9])), null);
  // jehlan v polovině výšky: strana poloviční
  const c = rez(J, rovinaBodem([0, 0, 1], [0, 0, 2]))!;
  blizko(obsah(skutecnyTvar(c.body, { n: [0, 0, 1], d: 2 })), 4);
  // osový řez válce: 2r · v
  const R = rovinaBodem([0, 1, 0], [0, 0, 0]);
  blizko(obsah(skutecnyTvar(rez(V, R)!.body, R)), 20, 0.1);
});

test('síť: po rozložení leží v rovině, stěny mají stejný obsah a nepřekrývají se', () => {
  for (const z of TELESA) {
    const T = teleso(z);
    const st = stromSite(T);
    const slozene = rozloz(T, st, 0);
    slozene.forEach((s, i) => s.forEach((p, k) => blizko(delka3(minus3(p, T.vrcholy[T.steny[i][k]])), 0)));
    const plocha = rozloz(T, st, 1);
    const z0 = plocha[0][0][2];
    plocha.flat().forEach((p) => blizko(p[2], z0, 1e-6, JSON.stringify(z)));
    const S = plochaSit(z);
    S.steny.forEach((b, i) => {
      const p = T.steny[i].map((j) => T.vrcholy[j]);
      const [, ...zb] = p;
      const ob = zb.slice(0, -1).reduce((s, _, k) => {
        const [u, w] = [minus3(zb[k], p[0]), minus3(zb[k + 1], p[0])];
        return s + Math.sqrt(Math.max(skal(u, u) * skal(w, w) - skal(u, w) ** 2, 0)) / 2;
      }, 0);
      blizko(obsah(b), ob, 1e-6);
      // bod uvnitř stěny (těžiště) neleží v žádné jiné
      const C: Bod = [b.reduce((s, q) => s + q[0], 0) / b.length, b.reduce((s, q) => s + q[1], 0) / b.length];
      S.steny.forEach((c, j) => {
        if (i === j) return;
        const zn = c.map((q, k) => { const w = c[(k + 1) % c.length]; return (w[0] - q[0]) * (C[1] - q[1]) - (w[1] - q[1]) * (C[0] - q[0]); });
        assert.ok(!(zn.every((x) => x > 1e-9) || zn.every((x) => x < -1e-9)), `${JSON.stringify(z)}: stěny ${i} a ${j} se překrývají`);
      });
    });
  }
  // plášť válce je obdélník: délka se blíží 2πr
  const v = plochaSit({ druh: 'valec', r: 2, v: 5 });
  const xs = v.steny.filter((_, i) => v.casti[i] === 'plast').flat().map((p) => p[0]);
  blizko(Math.max(...xs) - Math.min(...xs), 4 * Math.PI, 0.02);
});
