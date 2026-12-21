import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  bodyZeStran,
  ChybaS,
  doplnUhly,
  dopocitejPostup,
  najdiShodu,
  nactiTroj,
  odpovidajiciPostup,
  PERMUTACE,
  premisti,
  resS,
  rozhodniPostup,
  shodneNum,
  texUh,
  textUh,
  vyres,
  zBodu,
  ZNENI,
  type Trojice,
} from './shodnost.ts';
import { STUPEN } from './uhly.ts';
import { r } from './mocniny-deseti.ts';
import { zkontrolujTex } from './overeni-tex.ts';

const U = (d: number, m = 0) => d * STUPEN + m * 60;

function overTex(res: { kroky: { latex?: string; popis: string }[]; zaverTex?: string }) {
  const texty = [...res.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), res.zaverTex ?? ''];
  let n = 0;
  for (const t of texty)
    for (const k of zkontrolujTex(t)) {
      assert.ok(k.plati, `neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
      n++;
    }
  return n;
}

test('znění vět podle zdrojů (Vondrová 2013, matweb.cz)', () => {
  assert.match(ZNENI.sss, /ve všech třech stranách/);
  assert.match(ZNENI.sus, /ve dvou stranách a úhlu jimi sevřeném/);
  assert.match(ZNENI.usu, /v jedné straně a úhlech k ní přilehlých/);
  assert.match(ZNENI.Ssu, /úhlu proti větší z nich/);
});

test('jména úhlů: α, β, γ; κ, λ, μ; α′; jinak ∢', () => {
  const t = { v: ['A', 'B', 'C'] as Trojice<string> };
  assert.equal(texUh(t, 1), '\\beta');
  assert.equal(texUh({ v: ['K', 'L', 'M'] }, 2), '\\mu');
  assert.equal(texUh({ v: ["A'", "B'", "C'"] }, 0), "\\alpha'");
  assert.equal(textUh({ v: ["A'", "B'", "C'"] }, 0), 'α′');
  assert.equal(textUh({ v: ['U', 'V', 'Z'] }, 0), '∢VUZ');
});

// Pracovní list 7.2 (věta sss): ABC: |AB| = 30, |BC| = 40, |AC| = 50; KLM: |KL| = 40, |KM| = 50, |LM| = 30.
// Strana AB (30) ↔ LM, BC (40) ↔ KL, AC (50) ↔ KM. Vrchol B (AB, BC) ↔ L, A (AB, AC) ↔ M, C ↔ K.
test('pracovní list sss: △ABC ≅ △MLK', () => {
  const res = rozhodniPostup({ v: 'ABC', s: { AB: '30', BC: '40', AC: '50' } }, { v: 'KLM', s: { KL: '40', KM: '50', LM: '30' } }, 'mm');
  assert.equal(res.verdikt, 'sss');
  assert.equal(res.zaverTex, '\\text{sss: } \\triangle ABC \\cong \\triangle MLK');
  const res2 = rozhodniPostup({ v: 'ABC', s: { AB: '40', BC: '30', AC: '50' } }, { v: 'KLM', s: { KL: '30', KM: '50', LM: '40' } }, 'mm');
  assert.equal(res2.zaverTex, '\\text{sss: } \\triangle ABC \\cong \\triangle MLK');
});

// Pracovní list 7.3 (věta sus): UVZ: |UV| = 40, |UZ| = 50, ∢VUZ = 60°; OPR: |OP| = 40, |PR| = 50, ∢OPR = 60°.
// Úhel u U ↔ úhel u P, UV (40) ↔ PO, UZ (50) ↔ PR: U ↔ P, V ↔ O, Z ↔ R.
test('pracovní list sus: △UVZ ≅ △POR', () => {
  const res = rozhodniPostup({ v: 'UVZ', s: { UV: '40', UZ: '50' }, u: { U: '60' } }, { v: 'OPR', s: { OP: '40', PR: '50' }, u: { P: '60' } }, 'mm');
  assert.equal(res.verdikt, 'sus');
  assert.equal(res.zaverTex, '\\text{sus: } \\triangle UVZ \\cong \\triangle POR');
  assert.ok(res.kroky.some((k) => k.popis.includes('\\sphericalangle VUZ')));
});

test('usu: strana a dva přilehlé úhly; dva úhly a strana (dopočítá třetí úhel, Vondrová)', () => {
  const a = rozhodniPostup({ v: 'ABC', s: { AB: '6' }, u: { A: '40', B: '75' } }, { v: 'KLM', s: { KL: '6' }, u: { K: '40', L: '75' } });
  assert.equal(a.zaverTex, '\\text{usu: } \\triangle ABC \\cong \\triangle KLM');
  // AB = 6, α = 40°, γ = 65° → β = 75°; KLM: LM = 6, λ = 40°, κ = 75°: AB ↔ LM s úhly 40° (A ↔ L) a 75° (B ↔ M)
  const b = rozhodniPostup({ v: 'ABC', s: { AB: '6' }, u: { A: '40', C: '65' } }, { v: 'KLM', s: { LM: '6' }, u: { L: '40', M: '75' } });
  assert.equal(b.verdikt, 'usu');
  assert.equal(b.zaverTex, '\\text{usu: } \\triangle ABC \\cong \\triangle LMK');
  assert.ok(b.kroky.some((k) => k.latex === '\\beta = 180^\\circ - 40^\\circ - 65^\\circ = 75^\\circ'));
  assert.ok(overTex(b) >= 2);
});

test('Ssu: úhel proti větší straně; proti kratší nelze rozhodnout (matweb.cz, Wikipedia: SSA)', () => {
  const a = rozhodniPostup({ v: 'ABC', s: { BC: '7', AB: '5' }, u: { A: '70' } }, { v: 'KLM', s: { LM: '7', KL: '5' }, u: { K: '70' } });
  assert.equal(a.zaverTex, '\\text{Ssu: } \\triangle ABC \\cong \\triangle KLM');
  const b = rozhodniPostup({ v: 'ABC', s: { BC: '4', AB: '6' }, u: { A: '35' } }, { v: 'KLM', s: { LM: '4', KL: '6' }, u: { K: '35' } });
  assert.equal(b.verdikt, 'nelze rozhodnout');
  assert.ok(b.obrazy);
  // dva různé trojúhelníky se stejnými údaji
  assert.ok(!shodneNum(b.obrazy![0], b.obrazy![1]));
  for (const t of b.obrazy!) {
    assert.ok(Math.abs(t.s[0] - 4) < 1e-9 && Math.abs(t.s[2] - 6) < 1e-9 && Math.abs(t.u[0] - 35) < 1e-9);
  }
});

test('tři úhly nestačí (uuu): nelze rozhodnout, ukázka dvou různě velkých', () => {
  const res = rozhodniPostup({ v: 'ABC', u: { A: '50', B: '60', C: '70' } }, { v: 'KLM', u: { K: '50', L: '60' } });
  assert.equal(res.verdikt, 'nelze rozhodnout');
  assert.ok(!shodneNum(res.obrazy![0], res.obrazy![1]));
  assert.match(res.kroky.at(-1)!.popis, /podobné/);
});

test('nejsou shodné: různé strany, různé úhly, sus s jiným úhlem', () => {
  const a = rozhodniPostup({ v: 'ABC', s: { AB: '4', BC: '5', AC: '6' } }, { v: 'KLM', s: { KL: '4', LM: '5', KM: '7' } });
  assert.equal(a.verdikt, 'nejsou shodné');
  const b = rozhodniPostup({ v: 'ABC', s: { AB: '5' }, u: { A: '50', B: '60' } }, { v: 'KLM', s: { KL: '5' }, u: { K: '50', L: '65' } });
  assert.equal(b.verdikt, 'nejsou shodné');
  assert.match(b.kroky.at(-1)!.popis, /50°, 60°, 70°/);
  const c = rozhodniPostup({ v: 'ABC', s: { BC: '5', AC: '6' }, u: { C: '50' } }, { v: 'KLM', s: { LM: '5', KM: '6' }, u: { M: '60' } });
  assert.equal(c.verdikt, 'nejsou shodné');
  assert.match(c.kroky.at(-1)!.popis, /svírají úhel 50°/);
});

test('rovnoramenný: úhly při základně, pak usu', () => {
  const d = doplnUhly(nactiTroj({ v: 'ABC', s: { AC: '5', BC: '5' }, u: { A: '70' } }));
  assert.equal(d.t.u[1], U(70));
  assert.equal(d.t.u[2], U(40));
});

test('chyby zadání', () => {
  assert.throws(() => rozhodniPostup({ v: 'ABC', s: { AB: '1', BC: '2', AC: '5' } }, { v: 'KLM', s: { KL: '1', LM: '2', KM: '5' } }), ChybaS);
  assert.throws(() => rozhodniPostup({ v: 'ABC', u: { A: '100', B: '90' } }, { v: 'KLM', u: { K: '50' } }), ChybaS);
  assert.throws(() => rozhodniPostup({ v: 'ABC', s: { AB: '3', BC: '4', AC: '5' }, u: { A: '30' } }, { v: 'KLM', s: { KL: '3' } }), ChybaS);
  assert.throws(() => rozhodniPostup({ v: 'ABC' }, { v: 'ABC' }), ChybaS);
  assert.throws(() => odpovidajiciPostup(['ABC', 'BKL'], 'AB'), ChybaS);
  assert.equal(odpovidajiciPostup(['ABS', 'KLS'], 'AS').slovo, 'KS');
});

test('zápis shodnosti: odpovídající strana a úhel (matweb.cz: A na K, B na L, C na M)', () => {
  const a = odpovidajiciPostup(['ABC', 'KLM'], 'AB');
  assert.equal(a.slovo, 'KL');
  const b = odpovidajiciPostup(['ABC', 'LMK'], 'BC');
  assert.equal(b.slovo, 'MK');
  const c = odpovidajiciPostup(['ABC', 'LMK'], 'C');
  assert.equal(c.slovo, 'K');
  assert.equal(c.zaverTex, '\\text{K}: \\gamma = \\kappa');
});

test('dopočítání ze shodnosti', () => {
  const a = dopocitejPostup(['ABC', 'MKL'], { v: 'ABC', s: { AB: '5', BC: '7', AC: '6,5' } }, 'KL');
  // K ↔ B, L ↔ C: KL ↔ BC = 7
  assert.deepEqual(a.delka, r(7));
  const b = dopocitejPostup(['ABC', 'MKL'], { v: 'ABC', u: { A: '48', B: '67' } }, 'L');
  assert.equal(b.uhel, U(65));
  assert.ok(overTex(b) >= 1);
  assert.throws(() => dopocitejPostup(['ABC', 'MKL'], { v: 'ABC', s: { AB: '5', BC: '7', AC: '6,5' }, u: { A: '48', B: '67' } }, 'M'), ChybaS);
  const c = dopocitejPostup(['ABC', 'KLM'], { v: 'ABC', s: { AB: '5', BC: '7', AC: '6,5' } }, 'obvod');
  assert.deepEqual(c.delka, r(37, 2));
  assert.ok(overTex(c) >= 1);
});

test('nezávisle ze souřadnic: přemístěný trojúhelník má stejné strany a úhly', () => {
  for (const s of [[5, 6, 7], [3, 4, 5], [4, 4, 6.5], [2.5, 6, 7.2]] as Trojice<number>[]) {
    const T = bodyZeStran(s);
    const n = zBodu(T);
    n.s.forEach((x, i) => assert.ok(Math.abs(x - s[i]) < 1e-9));
    for (const [f, z] of [[37, false], [200, true], [-90, true]] as [number, boolean][]) {
      const m = zBodu(premisti(T, f, z));
      assert.ok(shodneNum(n, m));
      m.u.forEach((x, i) => assert.ok(Math.abs(x - n.u[i]) < 1e-9));
    }
  }
});

test('věty vrací jen shodné trojúhelníky: náhodné údaje, kontrola ze souřadnic', () => {
  let seed = 7;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  let shodnych = 0;
  for (let n = 0; n < 3000; n++) {
    const s = [3 + Math.floor(rnd() * 6), 3 + Math.floor(rnd() * 6), 3 + Math.floor(rnd() * 6)] as Trojice<number>;
    const m = Math.max(...s);
    if (s[0] + s[1] + s[2] - m <= m) continue;
    const t1 = nactiTroj({ v: 'ABC', s: { BC: String(s[0]), AC: String(s[1]), AB: String(s[2]) } });
    const p = PERMUTACE[Math.floor(rnd() * 6)];
    const v2 = ['K', 'L', 'M'];
    // druhý trojúhelník: strana proti vrcholu p[i] má délku s[i]
    const z2: Record<string, string> = {};
    for (let i = 0; i < 3; i++) {
      const k = p[i];
      const jm = [0, 1, 2].filter((x) => x !== k).map((x) => v2[x]).join('');
      z2[jm] = String(s[i]);
    }
    const t2 = nactiTroj({ v: 'KLM', s: z2 });
    const sh = najdiShodu(t1, t2);
    if (!sh) throw new Error('nenalezeno');
    assert.equal(sh.veta, 'sss');
    // nalezené přiřazení musí zachovat délky
    for (let i = 0; i < 3; i++) assert.equal(t2.s[sh.p[i]]!.c, t1.s[i]!.c);
    shodnych++;
    const r1 = vyres(t1);
    assert.equal(r1.typ, 'jeden');
  }
  assert.ok(shodnych > 1000);
});

test('resS: titulek a obrázek', () => {
  const x = resS({ typ: 'rozhodni', t1: { v: 'ABC', s: { AB: '5', AC: '4' }, u: { A: '60' } }, t2: { v: 'KLM', s: { KL: '5', KM: '4' }, u: { K: '60' } }, otoceni: 30, zrcadlo: true });
  assert.equal(x.r.verdikt, 'sus');
  assert.equal(x.obrazek!.troj.length, 2);
  const y = resS({ typ: 'dopocitej', zapis: ['ABC', 'KLM'], t1: { v: 'ABC', s: { AB: '5', BC: '6', AC: '7' } }, hledam: 'LM' });
  assert.equal(y.obrazek!.troj[1].strany![0], 'LM = ?');
  const z = resS({ typ: 'odpovidajici', zapis: ['ABC', 'KLM'], prvek: 'B' });
  assert.equal(z.r.slovo, 'L');
});
