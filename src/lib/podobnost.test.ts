import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  dopocitejPostupP,
  najdiPodobnost,
  obdelnikyPostup,
  odpovidajiciPostupP,
  planObsahPostup,
  podobneMnohouhelniky,
  podobneNum,
  pomerPostup,
  resP,
  rovnobezkaPostup,
  rozhodniPostupP,
  vyskaPostup,
  zmenaPostup,
  ZNENI_P,
  type Bod,
  type ReseniP,
} from './podobnost.ts';
import { bodyZeStran, ChybaS, nactiTroj, PERMUTACE, premisti, zBodu, type Trojice, type UdajeZ } from './shodnost.ts';
import { STUPEN } from './uhly.ts';
import { r, strR } from './mocniny-deseti.ts';
import { zkontrolujTex } from './overeni-tex.ts';

function overTex(res: ReseniP): number {
  const texty = [...res.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), res.zaverTex ?? ''];
  let n = 0;
  for (const k of res.kroky) assert.equal(k.popis.split('$').length % 2, 1, k.popis);
  for (const t of texty)
    for (const k of zkontrolujTex(t)) {
      assert.ok(k.plati, `neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
      n++;
    }
  return n;
}
const tri = (v: string, s: (string | number)[]): UdajeZ => ({ v, s: { [v[0] + v[1]]: String(s[0]), [v[1] + v[2]]: String(s[1]), [v[0] + v[2]]: String(s[2]) } });
/** hodnota s přesností na čtyři místa */
const h = (res: ReseniP) => Number(res.hodnota!.c) / Number(res.hodnota!.j);

test('znění vět podle zdrojů (Moravcová, Hromadová; Wikipedie; matweb.cz)', () => {
  assert.match(ZNENI_P.uu, /ve dvou úhlech/);
  assert.match(ZNENI_P.sus, /úhlu, který tyto strany svírají/);
  assert.match(ZNENI_P.sss, /všech tří dvojic/);
  assert.match(ZNENI_P.Ssu, /proti delší z těchto stran/);
});

// Pracovný list (J. Zvolenský), příklady 51–60 s výsledky
test('pracovní list: věta sss', () => {
  const zadani: [number[], number[], boolean][] = [
    [[3, 4, 5], [6, 8, 10], true],
    [[5, 6, 7], [10, 12, 15], false],
    [[4, 5, 6], [8, 10, 11], false],
    [[6, 8, 10], [9, 12, 16], false],
    [[3, 5, 7], [9, 15, 21], true],
    [[2, 3, 4], [4, 6, 9], false],
    [[5, 12, 13], [10, 24, 26], true],
    [[7, 9, 11], [14, 18, 22], true],
    [[6, 7, 8], [12, 14, 15], false],
    [[9, 12, 15], [3, 4, 5], true],
  ];
  for (const [a, b, ano] of zadani) {
    const res = rozhodniPostupP(tri('ABC', a), tri('KLM', b));
    assert.equal(res.verdikt, ano ? 'sss' : 'nejsou podobné', `${a} ${b}`);
    assert.ok(overTex(res) >= 2, `${a} ${b}`);
  }
});

// příklady 61–68: a, b a úhel mezi nimi (γ u vrcholu C)
test('pracovní list: věta sus', () => {
  const zadani: [number, number, number, number, number, number, boolean][] = [
    [4, 6, 50, 8, 12, 50, true],
    [5, 7, 60, 10, 14, 65, false],
    [3, 9, 40, 6, 18, 40, true],
    [6, 8, 70, 9, 12, 70, true],
    [5, 10, 55, 15, 25, 55, false],
    [4, 5, 80, 12, 15, 80, true],
    [7, 8, 45, 14, 16, 50, false],
    [2, 6, 35, 5, 15, 35, true],
  ];
  for (const [a, b, g, a2, b2, g2, ano] of zadani) {
    const res = rozhodniPostupP({ v: 'ABC', s: { BC: String(a), AC: String(b) }, u: { C: String(g) } }, { v: 'KLM', s: { LM: String(a2), KM: String(b2) }, u: { M: String(g2) } });
    assert.equal(res.verdikt, ano ? 'sus' : 'nejsou podobné', `${a} ${b} ${g}`);
    overTex(res);
  }
});

// příklady 69–75; u č. 72 výsledek listu říká „nie“ s třetími úhly 70° a 70°: úhly 30°, 80°, 70° a 40°, 70°, 70° se liší
test('pracovní list: věta uu', () => {
  const zadani: [number, number, number, number, boolean][] = [
    [60, 70, 60, 70, true],
    [50, 60, 50, 65, false],
    [45, 45, 45, 45, true],
    [30, 80, 40, 70, false],
    [55, 65, 50, 60, false],
    [90, 40, 90, 40, true],
    [100, 30, 100, 35, false],
  ];
  for (const [a, b, c, d, ano] of zadani) {
    const res = rozhodniPostupP({ v: 'ABC', u: { A: String(a), B: String(b) } }, { v: 'KLM', u: { K: String(c), L: String(d) } });
    assert.equal(res.verdikt, ano ? 'uu' : 'nejsou podobné');
    overTex(res);
  }
  // dva úhly na různých místech: 55°, 65° a 60°, 55° mají stejnou trojici 55°, 60°, 65°
  assert.equal(rozhodniPostupP({ v: 'ABC', u: { A: '55', B: '65' } }, { v: 'KLM', u: { K: '60', L: '55' } }).zaverTex, '\\text{uu: } \\triangle ABC \\sim \\triangle LMK');
});

test('pracovní list: poměr podobnosti k = a′ : a (č. 11–30)', () => {
  for (const [a, b, k] of [[6, 12, '2'], [8, 4, '0{,}5'], [10, 6, '0{,}6'], [4, 10, '2{,}5'], [9, 3, '\\frac{1}{3}'], [12, 18, '1{,}5'], [20, 5, '0{,}25'], [25, 10, '0{,}4']] as [number, number, string][]) {
    const res = pomerPostup(String(a), String(b));
    assert.equal(res.zaverTex, `k = ${k}`);
    assert.ok(overTex(res) >= 1);
  }
});

test('výška podle stínu: matweb.cz (16 m) a pracovní list (č. 76, 80, 84, 86, 90, 94, 97, 100)', () => {
  const v = (vA: string, sA: string, sB: string) => h(vyskaPostup({ druh: 'stin', vA, sA, sB }));
  assert.equal(v('2', '1,5', '12'), 16);
  assert.equal(v('1,5', '2', '12'), 9);
  assert.equal(v('1,6', '2,4', '9'), 6);
  assert.equal(v('2', '3', '45'), 30);
  assert.equal(v('1', '1,2', '15'), 12.5);
  assert.equal(v('1,2', '1,8', '27'), 18);
  assert.equal(v('1,5', '2', '16'), 12);
  assert.equal(v('1', '1,5', '60'), 40);
  // strom 20 m, stín 25 m, tyč 1 m → stín 1,25 m
  assert.equal(h(vyskaPostup({ druh: 'stin', vA: '20', sA: '25', vB: '1' })), 1.25);
  assert.equal(h(vyskaPostup({ druh: 'zrcadlo', vA: '1,6', sA: '2', sB: '15' })), 12);
  assert.throws(() => vyskaPostup({ druh: 'stin', vA: '1', sA: '1' }), ChybaS);
  for (const z of [{ vA: '2', sA: '1,5', sB: '12' }, { vA: '1,6', sA: '2,4', sB: '5' }, { vA: '1,7', sA: '3', vB: '10' }]) assert.ok(overTex(vyskaPostup({ druh: 'stin', ...z })) >= 2);
});

test('obvod a obsah: k a k² (matweb.cz, Wikipedia)', () => {
  assert.equal(h(zmenaPostup({ co: 'obsah', k: '2', x1: '6' })), 24);
  assert.equal(h(zmenaPostup({ co: 'obsah', k: '3', x1: '5' })), 45);
  assert.equal(h(zmenaPostup({ co: 'obsah', k: '3', x2: '45' })), 5);
  assert.equal(h(zmenaPostup({ co: 'obvod', k: '1,5', x1: '12' })), 18);
  assert.equal(h(zmenaPostup({ co: 'obvod', k: '2', x2: '18' })), 9);
  assert.equal(zmenaPostup({ co: 'obsah', x1: '8', x2: '18' }).zaverTex, 'k = \\sqrt{2{,}25} = 1{,}5');
  assert.equal(zmenaPostup({ co: 'obsah', x1: '5', x2: '10' }).zaverTex, 'k = \\sqrt{2} \\doteq 1{,}41');
  for (const z of [{ co: 'obsah', k: '2', x1: '6' }, { co: 'obsah', k: '1,5', x2: '9' }, { co: 'obvod', x1: '12', x2: '30' }, { co: 'obsah', x1: '8', x2: '18' }, { co: 'obsah', x1: '5', x2: '10' }] as const) assert.ok(overTex(zmenaPostup(z)) >= 1);
  assert.throws(() => zmenaPostup({ co: 'obsah', k: '2' }), ChybaS);
  // nezávisle: obsah trojúhelníku ze souřadnic
  const S = (T: Bod[]) => Math.abs((T[1][0] - T[0][0]) * (T[2][1] - T[0][1]) - (T[2][0] - T[0][0]) * (T[1][1] - T[0][1])) / 2;
  const T = bodyZeStran([4, 5, 6]);
  assert.ok(Math.abs(S(T.map(([x, y]) => [2.5 * x, 2.5 * y])) - 6.25 * S(T)) < 1e-9);
});

test('obsah podle měřítka plánu', () => {
  // 1 : 200, 3 cm²: 3 · 40 000 cm² = 12 m²; kontrola obdélníkem 1 cm × 3 cm = 2 m × 6 m
  const a = planObsahPostup('1 : 200', '3');
  assert.equal(h(a), 12);
  assert.ok(overTex(a) >= 3);
  const b = planObsahPostup('50', '20', 'plan');
  assert.equal(h(b), 80);
  assert.ok(overTex(b) >= 2);
});

test('obdélníky', () => {
  assert.equal(obdelnikyPostup(['10', '15'], ['20', '30']).ano, true);
  assert.equal(obdelnikyPostup(['10', '15'], ['45', '30']).ano, true);
  const n = obdelnikyPostup(['10', '15'], ['13', '18']);
  assert.equal(n.ano, false);
  assert.ok(n.kroky.some((k) => /ne o kolik/.test(k.popis)));
  assert.ok(!obdelnikyPostup(['10', '15'], ['13', '20']).kroky.some((k) => /ne o kolik/.test(k.popis)));
  for (const x of [n, obdelnikyPostup(['4', '6'], ['6', '9'])]) assert.ok(overTex(x) >= 1);
});

test('Ssu, úhel proti kratší straně, nedostatek údajů', () => {
  const a = rozhodniPostupP({ v: 'ABC', s: { BC: '6', AB: '4' }, u: { A: '70' } }, { v: 'KLM', s: { LM: '9', KL: '6' }, u: { K: '70' } });
  assert.equal(a.zaverTex, '\\text{Ssu: } \\triangle ABC \\sim \\triangle KLM,\\ k = 1{,}5');
  const b = rozhodniPostupP({ v: 'ABC', s: { BC: '4', AB: '6' }, u: { A: '35' } }, { v: 'KLM', s: { LM: '8', KL: '12' }, u: { K: '35' } });
  assert.equal(b.verdikt, 'nelze rozhodnout');
  assert.ok(!podobneNum(...b.obrazy!));
  assert.equal(rozhodniPostupP({ v: 'ABC', u: { A: '50' } }, { v: 'KLM', u: { K: '50' } }).verdikt, 'nelze rozhodnout');
  assert.equal(rozhodniPostupP({ v: 'ABC', u: { A: '50', B: '60' } }, { v: 'KLM', u: { K: '80' } }).verdikt, 'nejsou podobné');
  for (const x of [a, b]) overTex(x);
  assert.throws(() => rozhodniPostupP(tri('ABC', [1, 2, 5]), tri('KLM', [2, 4, 10])), ChybaS);
});

test('zápis podobnosti a dopočítání', () => {
  assert.equal(odpovidajiciPostupP(['ABC', 'LMK'], 'BC').slovo, 'MK');
  assert.equal(odpovidajiciPostupP(['ABC', 'LMK'], 'C').slovo, 'K');
  // △ABC ∼ △MKL, AB = 4 ↔ MK = 6 (k = 1,5), BC = 7 ↔ KL
  const a = dopocitejPostupP(['ABC', 'MKL'], tri('ABC', [4, 7, 6]), { v: 'KLM', s: { KM: '6' } }, 'KL');
  assert.equal(h(a), 10.5);
  assert.deepEqual(a.k, r(3, 2));
  const b = dopocitejPostupP(['ABC', 'KLM'], { v: 'ABC', s: { AB: '4' } }, { v: 'KLM', s: { KL: '6', LM: '9' } }, 'BC');
  assert.equal(h(b), 6);
  const c = dopocitejPostupP(['ABC', 'KLM'], tri('ABC', [6, 9, 12]), { v: 'KLM', s: { KL: '4' } }, 'KM');
  assert.equal(h(c), 8);
  assert.equal(h(dopocitejPostupP(['ABC', 'KLM'], tri('ABC', [4, 5, 7]), { v: 'KLM', s: { KL: '10' } }, 'obvod')), 40);
  const u = dopocitejPostupP(['ABC', 'MKL'], { v: 'ABC', u: { A: '48', B: '67' } }, { v: 'KLM' }, 'L');
  assert.equal(u.uhel, 65 * STUPEN);
  const d = dopocitejPostupP(['ABC', 'KLM'], tri('ABC', [4, 5, 7]), { v: 'KLM' }, 'LM', 'cm', '1,2');
  assert.equal(h(d), 6);
  const t = dopocitejPostupP(['ABC', 'KLM'], tri('ABC', [3, 5, 7]), { v: 'KLM', s: { KL: '4' } }, 'LM');
  assert.match(t.zaverTex!, /\\frac\{20\}\{3\}.*\\doteq 6\{,\}67/);
  for (const x of [a, b, c, u, d, t]) assert.ok(overTex(x) >= 1);
  assert.throws(() => dopocitejPostupP(['ABC', 'KLM'], tri('ABC', [3, 5, 7]), { v: 'KLM', s: { KL: '6', LM: '9' } }, 'KM'), ChybaS);
  assert.throws(() => dopocitejPostupP(['ABC', 'KLM'], tri('ABC', [3, 5, 9]), { v: 'KLM', s: { KL: '6' } }, 'KM'), ChybaS);
});

test('rovnoběžka v trojúhelníku a vrcholové úhly', () => {
  // SC = 4, CA = 6 → SA = 10, k = 2,5; CD = 3 → AB = 7,5
  const a = rovnobezkaPostup({ tvar: 'v', sc: '4', ca: '6', cd: '3' });
  assert.equal(h(a), 7.5);
  const b = rovnobezkaPostup({ tvar: 'x', sc: '20', sa: '50', cd: '30' });
  assert.equal(h(b), 75);
  const c = rovnobezkaPostup({ tvar: 'v', sc: '4', sa: '6', ab: '9' });
  assert.equal(h(c), 6);
  for (const x of [a, b, c]) assert.ok(overTex(x) >= 2);
  assert.throws(() => rovnobezkaPostup({ tvar: 'v', sc: '4', sa: '3', cd: '3' }), ChybaS);
});

test('nezávisle: zvětšený, otočený a přejmenovaný trojúhelník je podobný, změněný není', () => {
  let seed = 11;
  const rnd = (n: number) => (seed = (seed * 1103515245 + 12345) % 2 ** 31) && Math.floor(seed / 65536) % n;
  let ano = 0;
  let ne = 0;
  for (let n = 0; n < 3000; n++) {
    const s = [3 + rnd(7), 3 + rnd(7), 3 + rnd(7)] as Trojice<number>;
    const m = Math.max(...s);
    if (s[0] + s[1] + s[2] <= 2 * m) continue;
    const k = [2, 3, 0.5, 1.5][rnd(4)];
    const p = PERMUTACE[rnd(6)];
    const q = [0, 0, 0] as Trojice<number>;
    const zmen = rnd(2);
    for (let i = 0; i < 3; i++) q[p[i]] = s[i] * k + (zmen && i === 0 ? 1 : 0);
    if (q[0] + q[1] + q[2] <= 2 * Math.max(...q)) continue;
    const z = (v: string, x: Trojice<number>): UdajeZ => ({ v, s: { [v[1] + v[2]]: String(x[0]), [v[0] + v[2]]: String(x[1]), [v[0] + v[1]]: String(x[2]) } });
    const nez = podobneNum(zBodu(bodyZeStran(s)), zBodu(premisti(bodyZeStran(q), 30 * rnd(12), rnd(2) === 1)));
    const v = rozhodniPostupP(z('ABC', s), z('KLM', q));
    assert.equal(v.verdikt === 'sss', nez, `${s} ${q}`);
    if (nez) {
      ano++;
      const f = najdiPodobnost(nactiTroj(z('ABC', s)), nactiTroj(z('KLM', q)))!;
      for (let i = 0; i < 3; i++) assert.ok(Math.abs(q[f.p[i]] - s[i] * (Number(f.k!.c) / Number(f.k!.j))) < 1e-9);
    } else ne++;
  }
  assert.ok(ano > 300 && ne > 300, `${ano} ${ne}`);
});

test('podobné mnohoúhelníky v síti', () => {
  const L: Bod[] = [[0, 0], [2, 0], [2, 1], [1, 1], [1, 3], [0, 3]];
  const f = (T: Bod[], g: (p: Bod) => Bod) => T.map(g);
  assert.ok(podobneMnohouhelniky(L, f(L, ([x, y]) => [2 * x + 5, 2 * y])));
  assert.ok(podobneMnohouhelniky(L, f(L, ([x, y]) => [-2 * y, 2 * x])));
  assert.ok(podobneMnohouhelniky(L, f(L, ([x, y]) => [-x, y]).reverse()));
  assert.ok(!podobneMnohouhelniky(L, f(L, ([x, y]) => [2 * x, y])));
  // kosočtverec a čtverec: stejný poměr stran, jiné úhly
  assert.ok(!podobneMnohouhelniky([[0, 0], [5, 0], [5, 5], [0, 5]], [[0, 0], [5, 0], [8, 4], [3, 4]]));
});

test('resP: titulky a obrázky', () => {
  const a = resP({ typ: 'rozhodni', t1: tri('ABC', [3, 4, 5]), t2: tri('KLM', [6, 8, 10]) });
  assert.equal(a.obrazek!.druh, 'troj');
  if (a.obrazek!.druh === 'troj') {
    const [x, y] = a.obrazek!.o.troj.map((t) => zBodu(t.body));
    for (let i = 0; i < 3; i++) assert.ok(Math.abs(y.s[i] - 2 * x.s[i]) < 1e-9, 'obrázek je v poměru k');
  }
  const b = resP({ typ: 'dopocitej', zapis: ['ABC', 'KLM'], t1: tri('ABC', [4, 5, 7]), t2: { v: 'KLM', s: { KL: '6' } }, hledam: 'LM' });
  if (b.obrazek!.druh === 'troj') assert.equal(b.obrazek!.o.troj[1].strany![0], '?');
  const c = resP({ typ: 'vyska', druh: 'stin', vA: '1,5', sA: '2', sB: '12' });
  assert.ok(c.obrazek!.druh === 'vyska' && c.obrazek!.poznamka);
  assert.equal(strR(resP({ typ: 'planObsah', meritko: '1 : 100', S: '20' }).r.hodnota!), '20');
  assert.equal(resP({ typ: 'rovnobezka', tvar: 'v', sc: '4', sa: '6', cd: '3' }).obrazek!.druh, 'troj');
  assert.equal(resP({ typ: 'zmena', co: 'obsah', k: '2', x1: '6' }).titulek.length, 2);
});
