import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChybaV, polomerValcePostup, prectiV, resVal, rovnostrannyPostup, trubkaPostup, valecPostup, vyskaValcePostup, type CoV, type ZadaniVal } from './valec.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { strR } from './mocniny-deseti.ts';
import type { ReseniT } from './telesa.ts';

const D = (s: string, j?: string) => prectiV(s, j);
const S = (s: string, j?: string) => prectiV(s, j, 'obsah');
const V = (s: string, j?: string) => prectiV(s, j, 'objem');
const v = (x: ReseniT) => strR(x.vysl);

/** Všechny výpočty v krocích platí (i v textu mezi $…$); vrátí počet ověřených vztahů. */
function overKroky(res: ReseniT, popis: string): number {
  let n = 0;
  for (const k of res.kroky) {
    const texty = [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))];
    for (const t of texty) {
      for (const c of zkontrolujTex(t)) {
        assert.ok(c.plati, `${popis}: neplatí ${c.vlevo} ${c.vztah} ${c.vpravo} (${t})`);
        n++;
      }
    }
  }
  return n;
}

test('TU Trnava (Pokorný): d = 12 cm, v = 2,5 dm, povrch a objem', () => {
  // S = 942 + 226,08 = 1 168,08 cm², V = 2 826 cm³ (π ≐ 3,14)
  const s = valecPostup('d', D('12', 'cm'), D('2,5 dm'), 'S');
  assert.equal(v(s), '1168.08');
  assert.equal(s.jednotka, 'cm2');
  assert.match(s.kroky.map((k) => k.latex).join(' '), /2{,}5\\ \\text\{dm\} = 25\\ \\text\{cm\}/);
  const o = valecPostup('d', D('12', 'cm'), D('2,5 dm'), 'V');
  assert.equal(v(o), '2826');
  assert.equal(o.jednotka, 'cm3');
  assert.equal(o.zaverTex, 'V \\doteq 2826\\ \\text{cm}^3');
});

test('Stejskalová: v = 3 cm, d = 10 cm (povrch 251,33 cm²; objem správně 235,62 cm³)', () => {
  assert.equal(v(valecPostup('d', D('10', 'cm'), D('3', 'cm'), 'S', { pi: 'kalkulacka' })), '251.33');
  // zdroj má ve vzorci objemu chybu 2πr²v (471,24); správně πr²v
  assert.equal(v(valecPostup('d', D('10', 'cm'), D('3', 'cm'), 'V', { pi: 'kalkulacka' })), '235.62');
  // s π ≐ 3,14
  assert.equal(v(valecPostup('d', D('10', 'cm'), D('3', 'cm'), 'S')), '251.2');
  assert.equal(v(valecPostup('d', D('10', 'cm'), D('3', 'cm'), 'V')), '235.5');
});

test('Stejskalová: poloměr z objemu 10 l a výšky 0,5 m', () => {
  // r = √(V : (πv)) = 0,797… dm ≐ 0,80 dm (zdroj useknul na 0,79)
  const res = polomerValcePostup('V', V('10 l'), D('0,5 m'), 'r', { pi: 'kalkulacka', na: 'dm' });
  assert.equal(v(res), '0.8');
  assert.equal(res.jednotka, 'dm');
  assert.equal(v(polomerValcePostup('V', V('10 l'), D('5 dm'), 'r', { pi: 'kalkulacka' })), '0.8');
  assert.equal(v(polomerValcePostup('V', V('10 l'), D('5 dm'), 'r', { pi: 'kalkulacka', mist: 3 })), '0.798');
});

test('TU Trnava: válec silnice, odměrný válec, rovnostranný válec', () => {
  // d = 1,5 m, šířka 3 m: plášť 14,13 m², za 5 otáček 70,65 m²
  const pl = valecPostup('d', D('1,5', 'm'), D('3', 'm'), 'Spl');
  assert.equal(v(pl), '14.13');
  assert.equal(strR({ c: pl.vysl.c * 5n, j: pl.vysl.j }), '70.65');
  // r = 4 cm, 1 000 ml vody: v = 1 000 : 50,24 ≐ 19,9 cm
  const h = vyskaValcePostup('V', V('1000 ml'), 'r', D('4', 'cm'), { mist: 1 });
  assert.equal(v(h), '19.9');
  assert.equal(h.jednotka, 'cm');
  // rovnostranný válec s povrchem 650 cm²: r ≐ 5,874 cm (zdroj), v ≐ 11,75 cm
  assert.equal(v(rovnostrannyPostup(S('650', 'cm'), 'r', 'cm', { mist: 3 })), '5.874');
  assert.equal(v(rovnostrannyPostup(S('650', 'cm'), 'v', 'cm')), '11.75');
  // objem z nezaokrouhleného poloměru: 1 272,65 cm³; zdroj má 1 272,8 (z r ≐ 5,874 a v ≐ 11,748)
  assert.equal(v(rovnostrannyPostup(S('650', 'cm'), 'V', 'cm')), '1272.65');
});

test('pracovní list (mechmes): rovnostranný válec, bazén, příklop, vodojem, žlab, kotouče', () => {
  // rovnostranný válec 650 cm²: r = 5,87 cm (π z kalkulačky i 3,14); zdroj V = 1 270,2 cm³ počítal
  // ze zaokrouhleného r = 5,87 a v = 11,74; z nezaokrouhleného vyjde 1 272,33 cm³
  assert.equal(v(rovnostrannyPostup(S('650 cm2'), 'r', undefined, { pi: 'kalkulacka' })), '5.87');
  assert.equal(v(rovnostrannyPostup(S('650 cm2'), 'V', undefined, { pi: 'kalkulacka' })), '1272.33');
  assert.equal(Math.round(3.14 * 5.87 * 5.87 * 11.74 * 10) / 10, 1270.2);
  // bazén d = 6 m, v = 2 m, omítka dna a pláště: 21π m² ≐ 65,94 m², po 8,70 Kč asi 574 Kč
  const b = valecPostup('d', D('6', 'm'), D('2', 'm'), 'bezVika');
  assert.equal(v(b), '65.94');
  assert.equal(Math.round(65.94 * 8.7), 574);
  assert.equal(Math.round(Number(v(valecPostup('d', D('6', 'm'), D('2', 'm'), 'bezVika', { pi: 'kalkulacka' }))) * 8.7), 574);
  // příklop d = 1,2 m, tloušťka 9 cm: 0,101736 m³ · 2 200 kg ≐ 223,8 kg
  const p = valecPostup('d', D('1,2', 'm'), D('9', 'cm'), 'V', { na: 'm3', mist: 6 });
  assert.equal(v(p), '0.101736');
  assert.equal(Math.round(0.101736 * 2200 * 10) / 10, 223.8);
  // vodojem d = 4,2 m, voda 2,2 m: 304,64 hl
  const vj = valecPostup('d', D('4,2', 'm'), D('2,2', 'm'), 'V', { na: 'hl' });
  assert.equal(v(vj), '304.64');
  assert.equal(vj.jednotka, 'hl');
  // žlab: polovina pláště d = 400 mm, délka 12 m, +5 %: 7,91 m²
  const z = valecPostup('d', D('400', 'mm'), D('12', 'm'), 'Spl', { na: 'm2' });
  assert.equal(v(z), '15.07');
  assert.equal(v(valecPostup('d', D('0,4', 'm'), D('12', 'm'), 'Spl', { mist: 4 })), '15.072');
  assert.equal(Math.round(15.072 / 2 * 1.05 * 100) / 100, 7.91);
  // 100 kotoučů d = 86 mm, tloušťka 1,25 mm: 7 257,325 mm³ na kotouč, 2 700 kg/m³: 1,96 kg
  const k = valecPostup('d', D('86', 'mm'), D('1,25', 'mm'), 'V', { mist: 3 });
  assert.equal(v(k), '7257.325');
  assert.equal(Math.round(7257.325 * 100 * 1e-9 * 2700 * 100) / 100, 1.96);
});

test('Zuntová (MatemaTech): roura délky 4,5 m s průměrem 30 cm', () => {
  // plech 94,2 × 450 cm: plášť π · d · v = 42 390 cm²
  assert.equal(v(valecPostup('d', D('30', 'cm'), D('4,5', 'm'), 'Spl')), '42390');
  // V = 3,14 · 15² · 450 = 317 925 cm³ ≐ 318 l
  assert.equal(v(valecPostup('d', D('30', 'cm'), D('4,5', 'm'), 'V')), '317925');
  const l = valecPostup('d', D('30', 'cm'), D('4,5', 'm'), 'V', { na: 'l', mist: 0 });
  assert.equal(v(l), '318');
  assert.equal(l.jednotka, 'l');
  // zpátky: z pláště a délky obvod 94,2 cm, průměr 30 cm, poloměr 15 cm
  assert.equal(v(polomerValcePostup('Spl', S('42390', 'cm'), D('450', 'cm'), 'd')), '30');
  assert.equal(v(polomerValcePostup('Spl', S('42390', 'cm'), D('450', 'cm'), 'r')), '15');
  assert.equal(v(vyskaValcePostup('Spl', S('42390', 'cm'), 'd', D('30', 'cm'))), '450');
});

test('Wikipedie: S = 2πr(r + v), V = πr²v, plášť 2πrv; π ≐ 22/7', () => {
  for (const [rr, vv] of [[1, 1], [2, 5], [3.5, 4], [7, 10], [0.5, 12]]) {
    const vol = { pi: 'kalkulacka' as const, mist: 6 };
    const s = Number(v(valecPostup('r', D(String(rr).replace('.', ','), 'cm'), D(String(vv), 'cm'), 'S', vol)));
    const o = Number(v(valecPostup('r', D(String(rr).replace('.', ','), 'cm'), D(String(vv), 'cm'), 'V', vol)));
    const p = Number(v(valecPostup('r', D(String(rr).replace('.', ','), 'cm'), D(String(vv), 'cm'), 'Spl', vol)));
    assert.ok(Math.abs(s - 2 * Math.PI * rr * (rr + vv)) < 1e-6);
    assert.ok(Math.abs(o - Math.PI * rr * rr * vv) < 1e-6);
    assert.ok(Math.abs(p - 2 * Math.PI * rr * vv) < 1e-6);
  }
  // r = 7 cm, v = 10 cm s π ≐ 22/7 vyjde přesně
  assert.equal(v(valecPostup('r', D('7', 'cm'), D('10', 'cm'), 'V', { pi: '22/7' })), '1540');
  assert.equal(v(valecPostup('r', D('7', 'cm'), D('10', 'cm'), 'S', { pi: '22/7' })), '748');
});

test('výška z povrchu, trubka, obsah podstavy', () => {
  // r = 5 cm, S = 251,2 cm² (π ≐ 3,14) → v = 3 cm
  assert.equal(v(vyskaValcePostup('S', S('251,2', 'cm'), 'r', D('5', 'cm'))), '3');
  assert.equal(v(vyskaValcePostup('S', S('251,33', 'cm'), 'd', D('10', 'cm'), { pi: 'kalkulacka' })), '3');
  // trubka R = 5 cm, r = 4 cm, délka 10 cm: 90π ≐ 282,6 cm³
  assert.equal(v(trubkaPostup(D('5', 'cm'), D('4', 'cm'), D('10', 'cm'), false)), '282.6');
  assert.equal(v(trubkaPostup(D('10', 'cm'), D('8', 'cm'), D('1', 'dm'), true)), '282.6');
  assert.equal(v(valecPostup('r', D('3', 'cm'), D('1', 'cm'), 'Sp')), '28.26');
});

test('všechny výpočty v postupech platí', () => {
  const zadani: ZadaniVal[] = [];
  const co: CoV[] = ['V', 'S', 'Spl', 'bezVika', 'Sp'];
  for (const pi of ['3,14', '22/7', 'kalkulacka'] as const) {
    for (const c of co) {
      zadani.push({ typ: 'valec', dano: 'r', x: '7', v: '12', co: c, pi, jednotka: 'cm' });
      zadani.push({ typ: 'valec', dano: 'd', x: '2,5', v: '4 dm', co: c, pi, jednotka: 'cm', na: c === 'V' ? 'l' : 'dm2' });
    }
    zadani.push({ typ: 'vyska', z: 'V', U: '1 l', dano: 'r', x: '4', pi, jednotka: 'cm' });
    zadani.push({ typ: 'vyska', z: 'Spl', U: '300', dano: 'd', x: '6', pi, jednotka: 'cm' });
    zadani.push({ typ: 'vyska', z: 'S', U: '500', dano: 'r', x: '5', pi, jednotka: 'cm' });
    zadani.push({ typ: 'polomer', z: 'V', U: '2 l', v: '20', hledam: 'r', pi, jednotka: 'cm' });
    zadani.push({ typ: 'polomer', z: 'V', U: '1000', v: '3', hledam: 'd', pi, jednotka: 'cm' });
    zadani.push({ typ: 'polomer', z: 'Spl', U: '500', v: '7', hledam: 'r', pi, jednotka: 'cm' });
    zadani.push({ typ: 'polomer', z: 'Spl', U: '314', v: '10', hledam: 'd', pi, jednotka: 'cm' });
    zadani.push({ typ: 'trubka', R: '6', r: '5', v: '2 m', pi, jednotka: 'cm' });
    zadani.push({ typ: 'rovnostranny', S: '650', hledam: 'r', pi, jednotka: 'cm' });
    zadani.push({ typ: 'rovnostranny', S: '650', hledam: 'v', pi, jednotka: 'cm' });
    zadani.push({ typ: 'rovnostranny', S: '6 dm2', hledam: 'V', pi, jednotka: 'cm' });
  }
  for (const z of zadani) {
    const x = resVal(z);
    const n = overKroky(x.r, JSON.stringify(z));
    assert.ok(n >= 1, `${JSON.stringify(z)}: nic se neověřilo`);
    assert.ok(x.titulek.length > 0);
    assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(x, (_, h) => (typeof h === 'bigint' ? String(h) : h))), JSON.stringify(z));
  }
});

test('výsledky se shodují s výpočtem v plovoucí čárce', () => {
  for (let rr = 1; rr <= 9; rr++) {
    for (let vv = 1; vv <= 9; vv++) {
      const Vx = Number(v(valecPostup('r', D(String(rr), 'cm'), D(String(vv), 'cm'), 'V', { pi: 'kalkulacka', mist: 4 })));
      assert.ok(Math.abs(Vx - Math.PI * rr * rr * vv) < 1e-4);
      // zpátky: výška z objemu a poloměr z objemu
      const h = Number(v(vyskaValcePostup('V', V(String(Vx).replace('.', ','), 'cm'), 'r', D(String(rr), 'cm'), { pi: 'kalkulacka', mist: 3 })));
      assert.ok(Math.abs(h - vv) < 0.002, `v z V: ${rr}, ${vv} → ${h}`);
      const r2 = Number(v(polomerValcePostup('V', V(String(Vx).replace('.', ','), 'cm'), D(String(vv), 'cm'), 'r', { pi: 'kalkulacka', mist: 3 })));
      assert.ok(Math.abs(r2 - rr) < 0.002, `r z V: ${rr}, ${vv} → ${r2}`);
    }
  }
});

test('chybné zadání', () => {
  assert.throws(() => resVal({ typ: 'valec', dano: 'r', x: '', v: '3', jednotka: 'cm' }), ChybaV);
  assert.throws(() => resVal({ typ: 'valec', dano: 'r', x: '3 l', v: '3', jednotka: 'cm' }), ChybaV);
  assert.throws(() => resVal({ typ: 'vyska', z: 'S', U: '10', dano: 'r', x: '5', jednotka: 'cm' }), ChybaV);
  assert.throws(() => resVal({ typ: 'trubka', R: '4', r: '5', v: '3', jednotka: 'cm' }), ChybaV);
  assert.throws(() => resVal({ typ: 'valec', dano: 'r', x: '3', v: '-2', jednotka: 'cm' }), ChybaV);
});
