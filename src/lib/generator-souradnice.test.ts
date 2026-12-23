import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, POCET_SLOVNICH, slovniUloha, TVRZENI, TYPY } from './generator-souradnice.ts';
import { json, overPriklad } from './overeni-prikladu.ts';
import type { Uroven } from './priklad.ts';
import { SADY } from './sady.ts';

/** Body ze zápisu v zadání: A[1;\ -2] … */
const bodyZ = (t: string) => [...t.matchAll(/\[(-?[\d{},]+);\\ (-?[\d{},]+)\]/g)].map((m) => [m[1], m[2]].map((x) => Number(x.replace('{,}', '.'))) as [number, number]);
const num = (z: { c: number; j: number }) => z.c / z.j;

test('postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[])
    for (let seed = 1; seed <= 1200; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      overPriklad(p);
    }
});

test('všechny typy se generují a jsou deterministické', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    const videne = new Set<string>();
    for (let seed = 1; seed <= 600; seed++) videne.add(generuj(u, seed).id.split('-')[1]);
    assert.deepEqual([...videne].sort(), [...TYPY[u]].sort(), `úroveň ${u}`);
    for (const t of TYPY[u]) assert.equal(json(generuj(u, 42, { typ: t })), json(generuj(u, 42, { typ: t })));
  }
});

test('body úloh leží v síti obrázku a vybíraný bod není v zadání prozrazený', () => {
  for (const [u, typ] of [[1, 'cti'], [1, 'zakresli'], [1, 'ktery'], [2, 'vrchol'], [3, 'obrazUtvaru']] as [Uroven, string][])
    for (let seed = 1; seed <= 300; seed++) {
      const p = generuj(u, seed, { typ });
      const o = p.odpoved;
      const obr = o.typ === 'bodSite' ? o.obrazek : p.obrazekZobrazeni;
      if (!obr) continue;
      if (obr.druh !== 'sit') throw new Error();
      const vse = [...(obr.utvary ?? []).flatMap((x) => x.body), ...(obr.body ?? []).map((b) => b.P)];
      const [x0, y0] = obr.od!;
      const uvnitr = ([x, y]: number[]) => x >= x0 && y >= y0 && x <= x0 + obr.sirka && y <= y0 + obr.vyska;
      assert.ok(vse.every(uvnitr), p.id);
      if (o.typ === 'bodSite') {
        assert.ok(uvnitr([o.x, o.y]), p.id);
        assert.ok(!vse.some(([x, y]) => x === o.x && y === o.y), `${p.id}: řešení je v zadání`);
      }
    }
});

test('nezávislá kontrola: délka, střed, obsah a vrchol ze zadání', () => {
  for (let seed = 1; seed <= 400; seed++) {
    const d = generuj(2, seed, { typ: 'delka' });
    const [A, B] = bodyZ(d.pokyn!);
    if (d.odpoved.typ !== 'hodnota') throw new Error();
    assert.equal(num(d.odpoved.hodnota), Math.hypot(A[0] - B[0], A[1] - B[1]));
    const s = generuj(2, seed, { typ: 'stred' });
    const K = bodyZ(s.pokyn!);
    if (s.odpoved.typ !== 'bod') throw new Error();
    if (K.length === 2) for (const i of [0, 1] as const) assert.equal(2 * num([s.odpoved.x, s.odpoved.y][i]), K[0][i] + K[1][i]);
    const o = generuj(2, seed, { typ: 'obsah' });
    const T = bodyZ(o.pokyn!);
    if (o.odpoved.typ !== 'hodnota') throw new Error();
    if (T.length) {
      const S = Math.abs(T.reduce((a, P, i) => a + P[0] * T[(i + 1) % T.length][1] - P[1] * T[(i + 1) % T.length][0], 0)) / 2;
      const ob = T.reduce((a, P, i) => a + Math.hypot(P[0] - T[(i + 1) % T.length][0], P[1] - T[(i + 1) % T.length][1]), 0);
      assert.equal(num(o.odpoved.hodnota), /obvod/.test(o.pokyn!) ? ob : S, o.id);
    }
    const v = generuj(2, seed, { typ: 'vrchol' });
    const [a, b, c] = bodyZ(v.reseni[0].reseni.zadaniTex);
    const D = v.odpoved.typ === 'bod' ? [num(v.odpoved.x), num(v.odpoved.y)] : v.odpoved.typ === 'bodSite' ? [v.odpoved.x, v.odpoved.y] : [];
    // AC a BD mají společný střed
    assert.deepEqual([D[0] + b[0], D[1] + b[1]], [a[0] + c[0], a[1] + c[1]], v.id);
  }
});

test('střed kružnice opsané je stejně daleko od všech vrcholů, pata výšky je kolmo', () => {
  let n = 0;
  for (let seed = 1; seed <= 600; seed++) {
    const p = generuj(3, seed, { typ: 'konstrukce' });
    if (p.odpoved.typ !== 'bod') throw new Error();
    const [A, B, C] = bodyZ(p.pokyn!);
    const P = [num(p.odpoved.x), num(p.odpoved.y)];
    const d = (X: number[]) => (X[0] - P[0]) ** 2 + (X[1] - P[1]) ** 2;
    if (/opsané/.test(p.pokyn!)) assert.ok(d(A) === d(B) && d(B) === d(C), p.id), n++;
    if (/výšku/.test(p.pokyn!)) assert.ok((B[0] - A[0]) * (C[0] - P[0]) + (B[1] - A[1]) * (C[1] - P[1]) === 0, p.id), n++;
  }
  assert.ok(n > 200);
});

test('tvrzení, slovní úlohy a sada', () => {
  assert.ok(TVRZENI.filter(([, a]) => a).length >= 5 && TVRZENI.filter(([, a]) => !a).length >= 5);
  for (let i = 0; i < POCET_SLOVNICH; i++) for (let seed = 1; seed <= 150; seed++) overPriklad(slovniUloha(i, seed));
  for (const t of SADY.souradnice.test) assert.ok(TYPY[t.u as Uroven].includes(t.typ), t.typ);
});
