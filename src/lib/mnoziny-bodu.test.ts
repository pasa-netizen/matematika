import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChybaS, DRUHY_M, dukazThalet, resMB, sestrojMB, spolecne, trojThalet, uhelZBodu, uhelZeStredu, type DruhM, type Podminka, type TrojThalet, type ZadaniMB } from './mnoziny-bodu.ts';
import { uhelStupne, vzdal, zapisText, type Bod, type PrvekK, type VysledekK } from './konstrukce.ts';
import { zkontrolujTex } from './overeni-tex.ts';

const blizko = (a: number, b: number, z: string, tol = 1e-6) => assert.ok(Math.abs(a - b) < tol, `${z}: ${a} ≠ ${b}`);
const cs = (x: number) => String(x).replace('.', ',');

function overTexty(v: VysledekK, co: string) {
  for (const t of [v.nazev, v.diskuse, v.kontrola ?? '', ...v.rozbor, ...v.kroky.map((k) => k.popis)]) {
    assert.ok(!/NaN|undefined|Infinity|null/.test(t), `${co}: ${t}`);
    assert.equal((t.match(/\$/g) ?? []).length % 2, 0, `${co}: ${t}`);
    for (const m of t.match(/\$[^$]+\$/g) ?? []) for (const k of zkontrolujTex(m.slice(1, -1))) assert.ok(k.plati, `${co}: neplatí ${m}`);
  }
  for (const k of v.kroky) {
    assert.ok(k.prvky.length, `${co}: prázdný krok ${k.zapis}`);
    assert.ok(!/[\\{}]|_\d|\^/.test(zapisText(k.zapis)), `${co}: ${zapisText(k.zapis)}`);
    assert.ok(!/NaN|null/.test(JSON.stringify(k.prvky)), `${co}: souřadnice`);
  }
}

const body = (v: VysledekK) => v.kroky.flatMap((k) => k.prvky).filter((p): p is Extract<PrvekK, { t: 'bod' }> => p.t === 'bod');
const mnoziny = (v: VysledekK) => v.kroky.flatMap((k) => k.prvky).filter((p) => (p.t === 'primka' || p.t === 'kruznice') && p.mnozina);
/** náhodné body na vyznačené množině */
function naMnozine(v: VysledekK): Bod[] {
  return mnoziny(v).flatMap((p): Bod[] => {
    if (p.t === 'kruznice') return [0.3, 1.2, 2.5, 4].map((f) => [p.s[0] + p.r * Math.cos(f), p.s[1] + p.r * Math.sin(f)]);
    if (p.t === 'primka') return [0.1, 0.35, 0.8].map((t) => [p.a[0] + t * (p.b[0] - p.a[0]), p.a[1] + t * (p.b[1] - p.a[1])]);
    return [];
  });
}
const odPrimky = (X: Bod, z: Bod, u: Bod) => Math.abs((X[0] - z[0]) * u[1] - (X[1] - z[1]) * u[0]) / Math.hypot(...u);

test('základní množiny: body množiny mají vlastnost (měřeno ze souřadnic)', () => {
  for (const d of [2, 3.5, 6, 7.5, 40]) {
    const vlastnost: Record<Exclude<DruhM, 'osyUhlu'>, (X: Bod) => void> = {
      kruznice: (X) => blizko(vzdal(X, [0, 0]), d, 'kružnice'),
      osaUsecky: (X) => blizko(vzdal(X, [0, 0]), vzdal(X, [d, 0]), 'osa úsečky'),
      rovnobezky: (X) => blizko(Math.abs(X[1]), d, 'rovnoběžky'),
      osaPasu: (X) => blizko(X[1], d - X[1], 'osa pásu'),
      thalet: (X) => blizko(uhelStupne([0, 0], X, [d, 0]), 90, 'Thaletova kružnice', 1e-4),
    };
    for (const druh of DRUHY_M) {
      if (druh === 'osyUhlu') continue;
      const v = sestrojMB({ typ: 'mnozina', druh, delka: cs(d) });
      overTexty(v, `${druh} ${d}`);
      const X = naMnozine(v);
      assert.ok(X.length >= 3);
      X.forEach(vlastnost[druh]);
      // i pojmenované body X₁, X₂ … mají vlastnost
      const pojm = body(v).filter((p) => /^X/.test(p.jm));
      if (druh !== 'osaPasu') assert.ok(pojm.length >= 2);
      pojm.forEach((p) => vlastnost[druh](p.p));
    }
  }
  for (const om of [30, 70, 90, 125]) {
    const v = sestrojMB({ typ: 'mnozina', druh: 'osyUhlu', uhel: String(om) });
    overTexty(v, `osy ${om}`);
    const q: Bod = [Math.cos((om * Math.PI) / 180), Math.sin((om * Math.PI) / 180)];
    assert.equal(mnoziny(v).length, 2);
    for (const X of naMnozine(v)) blizko(odPrimky(X, [0, 0], [1, 0]), odPrimky(X, [0, 0], q), `osy ${om}`);
  }
});

/** Změří podmínku na bodě X přímo ze souřadnic; 0 = splněno. */
function splnuje(X: Bod, p: Podminka, c: number): number {
  const [A, B]: Bod[] = [[0, 0], [c, 0]];
  if ('od' in p) return vzdal(X, p.od === 'A' ? A : B) - Number(p.d.replace(',', '.'));
  if ('stejne' in p) return vzdal(X, A) - vzdal(X, B);
  if ('primka' in p) return Math.abs(X[1]) - Number(p.primka.replace(',', '.'));
  return uhelStupne(A, X, B) - 90;
}

test('průnik dvou množin: body splňují obě podmínky a počty odpovídají známým případům', () => {
  const D = ['1', '2', '2,5', '3', '4', '5', '6', '7', '9'];
  let n = 0;
  const pocty = new Set<number>();
  for (const c of [4, 5, 6, 8]) {
    const P: Podminka[] = [...D.flatMap((d): Podminka[] => [{ od: 'A', d }, { od: 'B', d }, { primka: d }]), { stejne: true }, { pravy: true }];
    for (const a of P)
      for (const b of P) {
        const stejny = ('od' in a && 'od' in b && a.od === b.od) || ('primka' in a && 'primka' in b) || ('stejne' in a && 'stejne' in b) || ('pravy' in a && 'pravy' in b);
        if (stejny) {
          assert.throws(() => spolecne(String(c), [a, b]), ChybaS);
          continue;
        }
        const co = `${c} ${JSON.stringify([a, b])}`;
        const v = spolecne(String(c), [a, b]);
        overTexty(v, co);
        for (const X of v.X) {
          blizko(splnuje(X, a, c), 0, co, 1e-5);
          blizko(splnuje(X, b, c), 0, co, 1e-5);
        }
        for (let i = 0; i < v.X.length; i++) for (let k = 0; k < i; k++) assert.ok(vzdal(v.X[i], v.X[k]) > 1e-3, co);
        // na pořadí podmínek nezáleží
        assert.equal(spolecne(String(c), [b, a]).pocet, v.pocet, co);
        pocty.add(v.pocet);
        n++;
      }
  }
  assert.ok(n > 1000);
  assert.deepEqual([...pocty].sort(), [0, 1, 2, 4]);
  const p = (c: string, a: Podminka, b: Podminka) => spolecne(c, [a, b]).pocet;
  assert.equal(p('8', { od: 'A', d: '6' }, { od: 'B', d: '4' }), 2);
  assert.equal(p('8', { od: 'A', d: '5' }, { od: 'B', d: '3' }), 1);
  assert.equal(p('4', { od: 'A', d: '7' }, { od: 'B', d: '3' }), 1);
  assert.equal(p('6', { od: 'A', d: '3' }, { stejne: true }), 1);
  assert.equal(p('6', { od: 'A', d: '4' }, { primka: '2' }), 4);
  assert.equal(p('6', { pravy: true }, { primka: '3' }), 2);
  assert.equal(p('6', { pravy: true }, { primka: '2' }), 4);
  // krajní bod B do Thaletovy kružnice nepatří
  assert.equal(p('6', { pravy: true }, { od: 'A', d: '6' }), 0);
});

test('pravoúhlý trojúhelník z přepony', () => {
  const over = (z: TrojThalet, pocet: number) => {
    const v = trojThalet(z);
    overTexty(v, JSON.stringify(z));
    assert.equal(v.pocet, pocet, JSON.stringify(z));
    for (const [A, B, C] of v.utvary) {
      const f = (x: string) => Number(x.replace(',', '.'));
      blizko(uhelStupne(A, C, B), 90, 'pravý úhel', 1e-4);
      blizko(vzdal(A, B), f(z.c), 'přepona');
      if (z.a) blizko(vzdal(B, C), f(z.a), 'a');
      if (z.b) blizko(vzdal(A, C), f(z.b), 'b');
      if (z.alfa) blizko(uhelStupne(B, A, C), f(z.alfa), 'α', 1e-4);
      if (z.beta) blizko(uhelStupne(A, B, C), f(z.beta), 'β', 1e-4);
      if (z.vyska) blizko(C[1], f(z.vyska), 'výška');
    }
    return v;
  };
  over({ c: '8', a: '5' }, 1);
  over({ c: '8', b: '4,5' }, 1);
  over({ c: '8', a: '8' }, 0);
  over({ c: '8', b: '9' }, 0);
  over({ c: '7', alfa: '35' }, 1);
  over({ c: '7', beta: '62' }, 1);
  over({ c: '8', vyska: '3' }, 2);
  over({ c: '8', vyska: '4' }, 1);
  over({ c: '8', vyska: '4,5' }, 0);
  over({ v: 'KLM', c: '9', a: '4' }, 1);
  // 6–8–10: druhá odvěsna vyjde 8 cm
  assert.match(over({ c: '10', a: '6' }, 1).kontrola!, /\|AC\|\$ asi 8 cm/);
  assert.throws(() => trojThalet({ c: '8' }), ChybaS);
  assert.throws(() => trojThalet({ c: '8', a: '3', b: '4' }), ChybaS);
  assert.throws(() => trojThalet({ c: '8', alfa: '90' }), ChybaS);
});

test('úhly v Thaletově kružnici', () => {
  assert.equal(uhelZBodu('8', '4').druh, 'pravý');
  assert.equal(uhelZBodu('8', '3,9').druh, 'tupý');
  assert.equal(uhelZBodu('7', '3,6').druh, 'ostrý');
  assert.match(uhelZeStredu('110').zaverTex!, /CAB\| = 35\^\\circ,\\ .*ABC\| = 55\^\\circ/);
  const z: ZadaniMB[] = [{ typ: 'dukaz', alfa: '35' }, { typ: 'dukaz', alfa: '27,5' }, { typ: 'uhel', alfa: '41' }, { typ: 'uhelZeStredu', asc: '75' }, { typ: 'uhelZBodu', ab: '7', xs: '4' }];
  for (const x of z) {
    const { r } = resMB(x);
    for (const k of r.kroky) for (const t of [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((m) => m.slice(1, -1))]) for (const q of zkontrolujTex(t)) assert.ok(q.plati, t);
    // obrázek: úhly odpovídají popiskům
    for (const p of r.konstrukce!.kroky.flat()) if (p.t === 'uhel' && p.popis && /^\d+°$/.test(p.popis)) blizko(uhelStupne(p.p, p.v, p.q), parseInt(p.popis), 'popisek', 1e-4);
  }
  assert.throws(() => dukazThalet('95'), ChybaS);
});
