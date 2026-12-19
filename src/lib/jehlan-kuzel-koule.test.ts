import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChybaJK, jehlanPostup, jehlanZpetPostup, koulePostup, kouleZpetPostup, kuzelPostup, kuzelZObjemuPostup, objemJehlanuSpPostup, prectiJK, resJKK, type CoJ, type CoKoule, type CoKuzel, type ZadaniJKK } from './jehlan-kuzel-koule.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { strR } from './mocniny-deseti.ts';
import type { ReseniT } from './telesa.ts';

const D = (s: string, j?: string) => prectiJK(s, j);
const S = (s: string, j?: string) => prectiJK(s, j, 'obsah');
const V = (s: string, j?: string) => prectiJK(s, j, 'objem');
const v = (x: ReseniT) => strR(x.vysl);

/** Všechny výpočty v krocích platí (i v textu mezi $…$); vrátí počet ověřených vztahů. */
function overKroky(res: ReseniT, popis: string): number {
  let n = 0;
  for (const k of [...res.kroky, { popis: '', latex: res.zaverTex }]) {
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

test('Lovosice: jehlan a = 12 cm, v = 5 cm (stěnová výška, povrch, objem)', () => {
  // stěnová výška √61 ≐ 7,8 cm; zdroj S = 144 + 2 · 12 · 7,8 = 331,2 cm² ze zaokrouhlené
  // stěnové výšky, z nezaokrouhlené 331,45 cm²; V = 240 cm³
  const a = D('12', 'cm');
  const h = D('5', 'cm');
  assert.equal(v(jehlanPostup(a, 'v', h, 'vs', { mist: 1 })), '7.8');
  assert.equal(v(jehlanPostup(a, 'v', h, 'vs')), '7.81');
  const s = jehlanPostup(a, 'v', h, 'S');
  assert.equal(v(s), '331.45');
  assert.equal(s.jednotka, 'cm2');
  assert.equal(144 + 2 * 12 * 7.8, 331.2);
  const o = jehlanPostup(a, 'v', h, 'V');
  assert.equal(v(o), '240');
  assert.equal(o.zaverTex, 'V = 240\\ \\text{cm}^3');
});

test('Lovosice: výsledky úloh k jehlanu', () => {
  // a = 10, v = 7: Sp = 100, Spl = 172 (ze stěnové výšky 8,6), S = 272, V = 233,3
  const a = D('10', 'cm');
  const h = D('7', 'cm');
  assert.equal(v(jehlanPostup(a, 'v', h, 'Sp')), '100');
  assert.equal(v(jehlanPostup(a, 'v', h, 'Spl', { mist: 0 })), '172');
  assert.equal(v(jehlanPostup(a, 'v', h, 'S', { mist: 0 })), '272');
  assert.equal(v(jehlanPostup(a, 'v', h, 'V', { mist: 1 })), '233.3');
  // obdélník 24 × 13 cm, v = 18 cm: Sp = 312, V = 1 872; zdroj Spl = 739,2 ze stěnových výšek
  // zaokrouhlených na desetiny (19,1 a 21,6), přesněji 740.54
  const A = D('24', 'cm');
  const B = D('13', 'cm');
  const H = D('18', 'cm');
  assert.equal(v(jehlanPostup(A, 'v', H, 'Sp', {}, B)), '312');
  assert.equal(v(jehlanPostup(A, 'v', H, 'V', {}, B)), '1872');
  assert.equal(v(jehlanPostup(A, 'v', H, 'Spl', {}, B)), '740.54');
  assert.equal(Math.round((24 * 19.1 + 13 * 21.6) * 10) / 10, 739.2);
  // V = 24 dm³, a = 4 dm: v = 4,5 dm; stěnová výška √24,25 ≐ 4,92 dm
  assert.equal(v(jehlanZpetPostup('V', V('24', 'dm'), 'a', D('4', 'dm'), 'v')), '4.5');
  assert.equal(v(jehlanPostup(D('4', 'dm'), 'v', D('4,5', 'dm'), 'vs')), '4.92');
  // V = 73,5 m³, v = 7 m: Sp = 31,5 m², a ≐ 5,6 m
  assert.equal(v(jehlanZpetPostup('V', V('73,5', 'm'), 'v', D('7', 'm'), 'a', { mist: 1 })), '5.6');
  // v = 14 dm, boční hrana 18 dm: a = 16 dm, S ≐ 772 dm², V ≐ 1 195 dm³
  // (z boční hrany a výšky: poloviční úhlopříčka √(18² − 14²) = √128, a = √128 · √2 = 16)
  assert.equal(v(jehlanPostup(D('16', 'dm'), 'h', D('18', 'dm'), 'v')), '14');
  assert.equal(v(jehlanPostup(D('16', 'dm'), 'v', D('14', 'dm'), 'S', { mist: 0 })), '772');
  assert.equal(v(jehlanPostup(D('16', 'dm'), 'v', D('14', 'dm'), 'V', { mist: 0 })), '1195');
  // těžítko a = 4 cm, v = 6 cm: V = 32 cm³, 8 g/cm³ → 256 g
  assert.equal(v(jehlanPostup(D('4', 'cm'), 'v', D('6', 'cm'), 'V')), '32');
  // S = 384 cm², a = 12 cm → stěnová výška 10 cm, výška 8 cm
  assert.equal(v(jehlanZpetPostup('S', S('384', 'cm'), 'a', D('12', 'cm'), 'vs')), '10');
  assert.equal(v(jehlanZpetPostup('S', S('384', 'cm'), 'a', D('12', 'cm'), 'v')), '8');
});

test('jdunastredni.cz, prevedeno.cz, materiál Jehlan, kužel: stěnová výška z Pythagorovy věty', () => {
  // a = 6 cm, v = 4 cm: v_s = 5 cm, S = 96 cm², V = 48 cm³
  assert.equal(v(jehlanPostup(D('6', 'cm'), 'v', D('4', 'cm'), 'vs')), '5');
  assert.equal(v(jehlanPostup(D('6', 'cm'), 'v', D('4', 'cm'), 'S')), '96');
  assert.equal(v(jehlanPostup(D('6', 'cm'), 'v', D('4', 'cm'), 'V')), '48');
  // a = 10, v = 12: l = 13, S = 360, V = 400
  assert.equal(v(jehlanPostup(D('10'), 'v', D('12'), 'S')), '360');
  assert.equal(v(jehlanPostup(D('10'), 'v', D('12'), 'V')), '400');
  // a = 12 cm, v = 8 cm → v_s = 10 cm
  assert.equal(v(jehlanPostup(D('12', 'cm'), 'v', D('8', 'cm'), 'vs')), '10');
  // h = 10 cm, v_s = 8 cm → a = 12 cm, v ≐ 5,3 cm
  assert.equal(v(jehlanPostup(D('12', 'cm'), 'vs', D('8', 'cm'), 'v', { mist: 1 })), '5.3');
  assert.equal(v(jehlanPostup(D('12', 'cm'), 'vs', D('8', 'cm'), 'h')), '10');
  // h = 10, v = 6 → a ≐ 11,3, v_s ≐ 8,24 (zdroj počítá z a ≐ 11,3; přesně a = √128)
  assert.equal(v(jehlanPostup(D('11,3137', 'cm'), 'h', D('10', 'cm'), 'vs')), '8.25');
  assert.equal(Math.round(Math.sqrt(36 + 5.65 ** 2) * 100) / 100, 8.24);
  // obecný jehlan: Sp = 18 cm², v = 5 cm → 30 cm³
  assert.equal(v(objemJehlanuSpPostup(S('18', 'cm'), D('5', 'cm'))), '30');
});

test('Wikipedie: S = a(a + √(4v² + a²)), V = a²v/3', () => {
  for (const [a, h] of [[1, 1], [2, 5], [3.5, 4], [7, 10], [0.6, 1.2], [12, 5]]) {
    const vol = { mist: 6 };
    const A = D(String(a).replace('.', ','), 'cm');
    const H = D(String(h).replace('.', ','), 'cm');
    const s = Number(v(jehlanPostup(A, 'v', H, 'S', vol)));
    const o = Number(v(jehlanPostup(A, 'v', H, 'V', vol)));
    assert.ok(Math.abs(s - a * (a + Math.sqrt(4 * h * h + a * a))) < 1e-5, `S: ${a}, ${h} → ${s}`);
    assert.ok(Math.abs(o - (a * a * h) / 3) < 1e-5);
    // zpátky: ze stěnové výšky a z boční hrany stejný objem
    const vs = Math.sqrt(h * h + (a / 2) ** 2);
    const bh = Math.sqrt(vs * vs + (a / 2) ** 2);
    assert.ok(Math.abs(Number(v(jehlanPostup(A, 'vs', D(vs.toFixed(4).replace('.', ','), 'cm'), 'V', vol))) - o) < 1e-2);
    assert.ok(Math.abs(Number(v(jehlanPostup(A, 'h', D(bh.toFixed(4).replace('.', ','), 'cm'), 'S', vol))) - s) < 1e-2);
  }
});

test('Lovosice a materiál Jehlan, kužel: kužel d = 20 cm, v = 12 cm', () => {
  // s ≐ 15,62 cm, Sp = 314 cm², zdroj Spl = 3,14 · 10 · 15,6 = 489,84 cm² ze zaokrouhlené
  // strany (z nezaokrouhlené 490,48), S = 803,84 (z nezaokrouhlené 804,48), V = 1 256 cm³
  const z = { d: D('20', 'cm'), v: D('12', 'cm') };
  assert.equal(v(kuzelPostup(z, 's')), '15.62');
  assert.equal(v(kuzelPostup(z, 'Sp')), '314');
  assert.equal(v(kuzelPostup(z, 'Spl')), '490.48');
  assert.equal(Math.round(3.14 * 10 * 15.6 * 100) / 100, 489.84);
  assert.equal(v(kuzelPostup(z, 'S')), '804.48');
  const o = kuzelPostup(z, 'V');
  assert.equal(v(o), '1256');
  assert.equal(o.jednotka, 'cm3');
});

test('Lovosice: kužel z objemu, kužel z výšky a strany, hromada písku', () => {
  // V = 462 cm³, r = 7 cm: v ≐ 9 cm (s 22/7 přesně 9), s ≐ 11,4 cm, Sp = 153,86 cm², Spl ≐ 250,6 cm²
  assert.equal(v(kuzelZObjemuPostup(V('462', 'cm'), 'r', D('7', 'cm'), 'v', { mist: 0 })), '9');
  assert.equal(v(kuzelZObjemuPostup(V('462', 'cm'), 'r', D('7', 'cm'), 'v', { pi: '22/7' })), '9');
  const z = { r: D('7', 'cm'), v: D('9', 'cm') };
  assert.equal(v(kuzelPostup(z, 's', { mist: 1 })), '11.4');
  assert.equal(v(kuzelPostup(z, 'Sp')), '153.86');
  assert.equal(v(kuzelPostup(z, 'Spl', { mist: 1 })), '250.6');
  // V = 307,72 cm³, v = 6 cm: d = 14 cm, s ≐ 9,22 cm
  assert.equal(v(kuzelZObjemuPostup(V('307,72', 'cm'), 'v', D('6', 'cm'), 'd')), '14');
  assert.equal(v(kuzelPostup({ r: D('7', 'cm'), v: D('6', 'cm') }, 's')), '9.22');
  // V = 9,42 cm³, d = 3 cm: v = 4 cm, s ≐ 4,27 cm
  assert.equal(v(kuzelZObjemuPostup(V('9,42', 'cm'), 'd', D('3', 'cm'), 'v')), '4');
  assert.equal(v(kuzelPostup({ d: D('3', 'cm'), v: D('4', 'cm') }, 's')), '4.27');
  // v = 12 cm, s = 15 cm: r = 9 cm, V ≐ 1 017 cm³, S ≐ 678,2 cm²
  const k = { v: D('12', 'cm'), s: D('15', 'cm') };
  assert.equal(v(kuzelPostup(k, 'r')), '9');
  assert.equal(v(kuzelPostup(k, 'V')), '1017.36');
  assert.equal(v(kuzelPostup(k, 'S', { mist: 1 })), '678.2');
  // hromada písku d = 4 m, v = 1 m: asi 4,2 m³
  assert.equal(v(kuzelPostup({ d: D('4', 'm'), v: D('1', 'm') }, 'V', { mist: 1 })), '4.2');
});

test('prezentace Kužel: r = 9 cm, s = 23 cm → S = 904,32 cm²; d = 12 cm, v = 8 cm → V = 301,44 cm³', () => {
  assert.equal(v(kuzelPostup({ r: D('9', 'cm'), s: D('23', 'cm') }, 'S')), '904.32');
  assert.equal(v(kuzelPostup({ d: D('12', 'cm'), v: D('8', 'cm') }, 'V')), '301.44');
});

test('Wikipedie: kužel S = πr(r + s), V = πr²v/3; koule S = 4πr², V = 4/3 πr³', () => {
  for (const [rr, h] of [[1, 1], [2, 5], [3.5, 4], [7, 10], [0.5, 12]]) {
    const vol = { pi: 'kalkulacka' as const, mist: 6 };
    const R1 = D(String(rr).replace('.', ','), 'cm');
    const H = D(String(h).replace('.', ','), 'cm');
    const s = Math.hypot(rr, h);
    assert.ok(Math.abs(Number(v(kuzelPostup({ r: R1, v: H }, 'S', vol))) - Math.PI * rr * (rr + s)) < 1e-5);
    assert.ok(Math.abs(Number(v(kuzelPostup({ r: R1, v: H }, 'Spl', vol))) - Math.PI * rr * s) < 1e-5);
    assert.ok(Math.abs(Number(v(kuzelPostup({ r: R1, v: H }, 'V', vol))) - (Math.PI * rr * rr * h) / 3) < 1e-5);
    assert.ok(Math.abs(Number(v(koulePostup('r', R1, 'S', vol))) - 4 * Math.PI * rr * rr) < 1e-5);
    assert.ok(Math.abs(Number(v(koulePostup('r', R1, 'V', vol))) - (4 / 3) * Math.PI * rr ** 3) < 1e-5);
    // opsaný válec má 3/2 objemu koule
    assert.ok(Math.abs(Math.PI * rr * rr * 2 * rr - 1.5 * Number(v(koulePostup('r', R1, 'V', vol)))) < 1e-4);
  }
  // r = 7 cm, v = 3 cm s π ≐ 22/7: V = 154 cm³ přesně
  assert.equal(v(kuzelPostup({ r: D('7', 'cm'), v: D('3', 'cm') }, 'V', { pi: '22/7' })), '154');
});

test('Lovosice a pracovní list Koule (komenacek.cz)', () => {
  // d = 12 cm: V = 904,3 cm³ (na desetiny), S = 452,16 cm²
  assert.equal(v(koulePostup('d', D('12', 'cm'), 'V')), '904.32');
  assert.equal(v(koulePostup('d', D('12', 'cm'), 'V', { mist: 1 })), '904.3');
  assert.equal(v(koulePostup('d', D('12', 'cm'), 'S')), '452.16');
  // r = 3 cm: V = 113,04 cm³, S = 113,04 cm²
  assert.equal(v(koulePostup('r', D('3', 'cm'), 'V')), '113.04');
  assert.equal(v(koulePostup('r', D('3', 'cm'), 'S')), '113.04');
  // zpátky: S = 200,96 cm² → r = 4 cm; V = 113,04 dm³ → r = 3 dm
  assert.equal(v(kouleZpetPostup('S', S('200,96 cm2'), 'r', undefined)), '4');
  assert.equal(v(kouleZpetPostup('V', V('113,04 dm3'), 'r', undefined)), '3');
  assert.equal(v(kouleZpetPostup('V', V('113,04', 'dm'), 'd', 'dm')), '6');
  // objem koule 1 l: r ≐ 6,2 cm
  assert.equal(v(kouleZpetPostup('V', V('1 l'), 'r', 'cm', { na: 'cm', mist: 1 })), '6.2');
  // polokoule r = 3: objem 18π, kopule 18π, celý povrch 27π
  assert.equal(v(koulePostup('r', D('3', 'cm'), 'Vpol')), '56.52');
  assert.equal(v(koulePostup('r', D('3', 'cm'), 'Skop')), '56.52');
  assert.equal(v(koulePostup('r', D('3', 'cm'), 'Spol')), '84.78');
});

test('převody jednotek a zaokrouhlení až v jednotce výsledku', () => {
  // kužel r = 6 cm, v = 10 cm: V = 120π cm³ ≐ 376,8 cm³ ≐ 0,38 l
  const l = kuzelPostup({ r: D('6', 'cm'), v: D('10', 'cm') }, 'V', { na: 'l' });
  assert.equal(v(l), '0.38');
  assert.equal(l.jednotka, 'l');
  // koule d = 24 cm: 7 234,56 cm³ ≐ 7,23 l
  assert.equal(v(koulePostup('d', D('24', 'cm'), 'V')), '7234.56');
  assert.equal(v(koulePostup('d', D('24', 'cm'), 'V', { na: 'l' })), '7.23');
  // jehlan v různých jednotkách
  assert.equal(v(jehlanPostup(D('6', 'dm'), 'v', D('40', 'cm'), 'V')), '48000');
  assert.equal(v(jehlanPostup(D('6', 'dm'), 'v', D('40', 'cm'), 'V', { na: 'l' })), '48');
});

test('všechny výpočty v postupech platí', () => {
  const zadani: ZadaniJKK[] = [];
  const coJ: CoJ[] = ['V', 'S', 'Spl', 'Sp', 'vs', 'v', 'h'];
  for (const co of coJ) {
    for (const [dano, x] of [['v', '8'], ['vs', '10'], ['h', '13'], ['v', '5'], ['vs', '7,5'], ['h', '9']] as const) {
      if (co === dano) continue;
      zadani.push({ typ: 'jehlan', a: '12', dano, x, co, jednotka: 'cm' });
      zadani.push({ typ: 'jehlan', a: '1,2 dm', dano, x, co, jednotka: 'cm', na: co === 'V' ? 'l' : undefined });
    }
  }
  for (const co of ['V', 'S', 'Spl', 'Sp'] as CoJ[]) zadani.push({ typ: 'jehlan', a: '24', b: '13', dano: 'v', x: '18', co, jednotka: 'cm' });
  zadani.push({ typ: 'jehlan', a: '24', b: '10', dano: 'v', x: '12', co: 'S', jednotka: 'cm' });
  zadani.push({ typ: 'jehlanSp', Sp: '18', v: '5', jednotka: 'cm' });
  zadani.push({ typ: 'jehlanSp', Sp: '2 dm2', v: '7', jednotka: 'cm' });
  zadani.push({ typ: 'jehlanZpet', z: 'V', U: '24', dano: 'a', x: '4', hledam: 'v', jednotka: 'dm' });
  zadani.push({ typ: 'jehlanZpet', z: 'V', U: '100', dano: 'a', x: '7', hledam: 'v', jednotka: 'cm' });
  zadani.push({ typ: 'jehlanZpet', z: 'V', U: '73,5', dano: 'v', x: '7', hledam: 'a', jednotka: 'm' });
  zadani.push({ typ: 'jehlanZpet', z: 'V', U: '1 l', dano: 'v', x: '12', hledam: 'a', jednotka: 'cm' });
  zadani.push({ typ: 'jehlanZpet', z: 'S', U: '384', dano: 'a', x: '12', hledam: 'v', jednotka: 'cm' });
  zadani.push({ typ: 'jehlanZpet', z: 'S', U: '500', dano: 'a', x: '10', hledam: 'v', jednotka: 'cm' });
  zadani.push({ typ: 'jehlanZpet', z: 'S', U: '500', dano: 'a', x: '10', hledam: 'vs', jednotka: 'cm' });
  const coK: CoKuzel[] = ['V', 'S', 'Spl', 'Sp', 's', 'v', 'r'];
  const coKo: CoKoule[] = ['V', 'S', 'Vpol', 'Spol', 'Skop'];
  for (const pi of ['3,14', '22/7', 'kalkulacka'] as const) {
    for (const co of coK) {
      if (co !== 'v' && co !== 's') zadani.push({ typ: 'kuzel', v: '12', s: '15', co, pi, jednotka: 'cm' });
      if (co !== 'r' && co !== 'v') zadani.push({ typ: 'kuzel', d: '20', v: '12', co, pi, jednotka: 'cm' });
      if (co !== 'r' && co !== 's') zadani.push({ typ: 'kuzel', r: '7', s: '25', co, pi, jednotka: 'cm' });
      if (co !== 'r' && co !== 's') zadani.push({ typ: 'kuzel', r: '5', s: '9', co, pi, jednotka: 'cm' });
      if (co !== 'v' && co !== 's') zadani.push({ typ: 'kuzel', v: '6', s: '11', co, pi, jednotka: 'cm' });
      if (co !== 'r' && co !== 'v') zadani.push({ typ: 'kuzel', r: '2,5', v: '4 dm', co, pi, jednotka: 'cm', na: co === 'V' ? 'l' : undefined });
    }
    zadani.push({ typ: 'kuzelZpet', V: '462', dano: 'r', x: '7', hledam: 'v', pi, jednotka: 'cm' });
    zadani.push({ typ: 'kuzelZpet', V: '1 l', dano: 'd', x: '10', hledam: 'v', pi, jednotka: 'cm' });
    zadani.push({ typ: 'kuzelZpet', V: '307,72', dano: 'v', x: '6', hledam: 'r', pi, jednotka: 'cm' });
    zadani.push({ typ: 'kuzelZpet', V: '500', dano: 'v', x: '7', hledam: 'd', pi, jednotka: 'cm' });
    for (const co of coKo) {
      zadani.push({ typ: 'koule', dano: 'r', x: '5', co, pi, jednotka: 'cm' });
      zadani.push({ typ: 'koule', dano: 'd', x: '2,4', co, pi, jednotka: 'dm', na: co.startsWith('V') ? 'l' : undefined });
    }
    zadani.push({ typ: 'kouleZpet', z: 'V', U: '113,04', hledam: 'r', pi, jednotka: 'dm' });
    zadani.push({ typ: 'kouleZpet', z: 'V', U: '2 l', hledam: 'd', pi, jednotka: 'cm' });
    zadani.push({ typ: 'kouleZpet', z: 'S', U: '200,96', hledam: 'r', pi, jednotka: 'cm' });
    zadani.push({ typ: 'kouleZpet', z: 'S', U: '500', hledam: 'd', pi, jednotka: 'cm' });
  }
  for (const z of zadani) {
    const x = resJKK(z);
    const n = overKroky(x.r, JSON.stringify(z));
    assert.ok(n >= 1, `${JSON.stringify(z)}: nic se neověřilo`);
    assert.ok(x.titulek.length > 0);
    assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(x, (_, h) => (typeof h === 'bigint' ? String(h) : h))), JSON.stringify(z));
  }
});

test('výsledky se shodují s výpočtem v plovoucí čárce i zpátky', () => {
  for (let a = 1; a <= 9; a++) {
    for (let h = 1; h <= 9; h++) {
      const A = D(String(a), 'cm');
      const H = D(String(h), 'cm');
      const Vx = Number(v(jehlanPostup(A, 'v', H, 'V', { mist: 4 })));
      assert.ok(Math.abs(Vx - (a * a * h) / 3) < 1e-4);
      const back = Number(v(jehlanZpetPostup('V', V(String(Vx).replace('.', ','), 'cm'), 'a', A, 'v', { mist: 3 })));
      assert.ok(Math.abs(back - h) < 0.002, `v z V: ${a}, ${h} → ${back}`);
      const kV = Number(v(kuzelPostup({ r: A, v: H }, 'V', { pi: 'kalkulacka', mist: 4 })));
      const kr = Number(v(kuzelZObjemuPostup(V(String(kV).replace('.', ','), 'cm'), 'v', H, 'r', { pi: 'kalkulacka', mist: 3 })));
      assert.ok(Math.abs(kr - a) < 0.002, `r z V kužele: ${a}, ${h} → ${kr}`);
      const kv = Number(v(kuzelZObjemuPostup(V(String(kV).replace('.', ','), 'cm'), 'r', A, 'v', { pi: 'kalkulacka', mist: 3 })));
      assert.ok(Math.abs(kv - h) < 0.002, `v z V kužele: ${a}, ${h} → ${kv}`);
    }
    const kV = Number(v(koulePostup('r', D(String(a), 'cm'), 'V', { pi: 'kalkulacka', mist: 4 })));
    assert.ok(Math.abs(Number(v(kouleZpetPostup('V', V(String(kV).replace('.', ','), 'cm'), 'r', 'cm', { pi: 'kalkulacka', mist: 3 }))) - a) < 0.002);
    const kS = Number(v(koulePostup('r', D(String(a), 'cm'), 'S', { pi: 'kalkulacka', mist: 4 })));
    assert.ok(Math.abs(Number(v(kouleZpetPostup('S', S(String(kS).replace('.', ','), 'cm'), 'r', 'cm', { pi: 'kalkulacka', mist: 3 }))) - a) < 0.002);
  }
});

test('chybné zadání', () => {
  assert.throws(() => resJKK({ typ: 'jehlan', a: '', dano: 'v', x: '3', co: 'V', jednotka: 'cm' }), ChybaJK);
  assert.throws(() => resJKK({ typ: 'jehlan', a: '10', dano: 'vs', x: '5', co: 'V', jednotka: 'cm' }), ChybaJK);
  assert.throws(() => resJKK({ typ: 'jehlan', a: '10', dano: 'h', x: '7', co: 'S', jednotka: 'cm' }), ChybaJK);
  assert.throws(() => resJKK({ typ: 'jehlan', a: '10', dano: 'v', x: '7', co: 'v', jednotka: 'cm' }), ChybaJK);
  assert.throws(() => resJKK({ typ: 'kuzel', r: '5', v: '3', s: '6', co: 'V', jednotka: 'cm' }), ChybaJK);
  assert.throws(() => resJKK({ typ: 'kuzel', r: '5', s: '4', co: 'V', jednotka: 'cm' }), ChybaJK);
  assert.throws(() => resJKK({ typ: 'kuzel', v: '5', s: '5', co: 'S', jednotka: 'cm' }), ChybaJK);
  assert.throws(() => resJKK({ typ: 'koule', dano: 'r', x: '3 l', co: 'V', jednotka: 'cm' }), ChybaJK);
  assert.throws(() => resJKK({ typ: 'jehlanZpet', z: 'S', U: '100', dano: 'a', x: '10', hledam: 'v', jednotka: 'cm' }), ChybaJK);
});
