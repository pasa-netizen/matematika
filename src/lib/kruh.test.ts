import { test } from 'node:test';
import assert from 'node:assert/strict';
import { castKruhuPostup, ChybaK, koloPostup, kruhPostup, mezikruziPostup, PI_PRESNE, prectiK, resK, type Pi, type Velicina, type ZadaniK } from './kruh.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { r, strR, type R } from './mocniny-deseti.ts';
import type { ReseniT } from './telesa.ts';

const D = (s: string, j?: string) => prectiK(s, j);
const S = (s: string, j?: string) => prectiK(s, j, 'obsah');
const v = (x: ReseniT) => strR(x.vysl);

/** Všechny výpočty v krocích platí (i v textu mezi $…$) a aspoň jeden se ověřil. */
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

test('π: přibližné hodnoty', () => {
  // Wikipedie: π ≐ 3,14159…; 22/7 stačí na setiny; Archimédés 223/71 < π < 22/7
  assert.ok(Math.abs(Number(PI_PRESNE.c) / Number(PI_PRESNE.j) - Math.PI) < 1e-15);
  assert.ok(223 / 71 < Math.PI && Math.PI < 22 / 7);
  assert.equal(Math.round((22 / 7) * 100) / 100, Math.round(Math.PI * 100) / 100);
  assert.equal(Math.round((22 / 7) * 1000) / 1000 === Math.round(Math.PI * 1000) / 1000, false);
});

test('Stejskalová: délka kružnice a poloměr z délky kružnice', () => {
  // r = 2 cm, o = 2 · 3,14 · 2 = 12,56 cm
  const a = kruhPostup('r', D('2', 'cm'), 'o');
  assert.equal(v(a), '12.56');
  assert.equal(a.zaverTex, 'o \\doteq 12{,}56\\ \\text{cm}');
  // o = 15 cm, r = 15 : (2π) = 2,39 cm (s π z kalkulačky)
  assert.equal(v(kruhPostup('o', D('15', 'cm'), 'r', { pi: 'kalkulacka' })), '2.39');
  // s π ≐ 3,14 vyjde stejně: 15 : 6,28 = 2,388…
  assert.equal(v(kruhPostup('o', D('15', 'cm'), 'r')), '2.39');
});

test('Stejskalová: obsah kruhu a poloměr z obsahu', () => {
  // r = 5 cm: S = π · 5² = 78,54 cm² (π z kalkulačky), s π ≐ 3,14 je to 78,5 cm²
  assert.equal(v(kruhPostup('r', D('5', 'cm'), 'S', { pi: 'kalkulacka' })), '78.54');
  assert.equal(v(kruhPostup('r', D('5', 'cm'), 'S')), '78.5');
  // S = 20 m²: r = √(20 : π) = 2,52 m. Zdroj zaokrouhlil poloměr a pak násobil: d = 5,04 m;
  // z nezaokrouhleného poloměru je d = 5,046… ≐ 5,05 m.
  const rr = kruhPostup('S', S('20', 'm'), 'r', { pi: 'kalkulacka' });
  assert.equal(v(rr), '2.52');
  assert.equal(rr.jednotka, 'm');
  assert.equal(v(kruhPostup('S', S('20', 'm'), 'd', { pi: 'kalkulacka' })), '5.05');
  // kráva na provaze 3,5 m spase 38,5 m² (zaokrouhleno na desetiny)
  const k = kruhPostup('r', D('3,5', 'm'), 'S', { pi: 'kalkulacka', mist: 1 });
  assert.equal(v(k), '38.5');
  assert.equal(k.jednotka, 'm2');
});

test('Stejskalová: půlkruh a obdélník bez půlkruhu', () => {
  // půlkruh s r = 2 cm: S = 3,14 · 2² : 2 = 6,28 cm²
  const p = castKruhuPostup(2, 'r', D('2', 'cm'), 'S');
  assert.equal(v(p), '6.28');
  // obdélník 4 × 2 bez půlkruhu: 8 − 6,28 = 1,72 cm²
  assert.equal(strR({ c: 800n - 628n, j: 100n }), '1.72');
});

test('RVP ZV9-005, ilustrativní úloha: r = 7 cm', () => {
  // s π ≐ 22/7 vyjde přesně o = 44 cm a S = 154 cm², s π ≐ 3,14 o = 43,96 cm a S = 153,86 cm²
  assert.equal(v(kruhPostup('r', D('7', 'cm'), 'o', { pi: '22/7' })), '44');
  assert.equal(v(kruhPostup('r', D('7', 'cm'), 'S', { pi: '22/7' })), '154');
  assert.equal(v(kruhPostup('r', D('7', 'cm'), 'o')), '43.96');
  assert.equal(v(kruhPostup('r', D('7', 'cm'), 'S')), '153.86');
  assert.equal(v(kruhPostup('r', D('7', 'cm'), 'o', { pi: 'kalkulacka' })), '43.98');
  assert.equal(v(kruhPostup('r', D('7', 'cm'), 'S', { pi: 'kalkulacka' })), '153.94');
});

test('Wikipedie a Mathigon: kruh o průměru 1 má obvod π, π = o : d', () => {
  assert.equal(v(kruhPostup('d', D('1'), 'o', { pi: 'kalkulacka', mist: 5 })), '3.14159');
  // poměr délky kružnice a průměru je pro každý kruh stejný
  for (const d of ['2', '7,5', '100']) {
    const o = kruhPostup('d', D(d), 'o', { pi: 'kalkulacka', mist: 6 }).vysl;
    const dd = prectiK(d, undefined).x;
    assert.ok(Math.abs(Number(o.c) / Number(o.j) / (Number(dd.c) / Number(dd.j)) - Math.PI) < 1e-5);
  }
});

test('poloměr a průměr', () => {
  assert.equal(v(kruhPostup('r', D('4,5', 'cm'), 'd')), '9');
  assert.equal(v(kruhPostup('d', D('13', 'cm'), 'r')), '6.5');
  // z délky kružnice: d = o : π
  assert.equal(v(kruhPostup('o', D('31,4', 'cm'), 'd')), '10');
  assert.equal(v(kruhPostup('o', D('31,4', 'cm'), 'r')), '5');
  // z obsahu: r² = 78,5 : 3,14 = 25, r = 5
  assert.equal(v(kruhPostup('S', S('78,5', 'cm'), 'r')), '5');
  assert.equal(v(kruhPostup('S', S('78,5', 'cm'), 'd')), '10');
  assert.equal(v(kruhPostup('S', S('78,5', 'cm'), 'o')), '31.4');
  // stejná veličina
  assert.throws(() => kruhPostup('r', D('2'), 'r'), ChybaK);
});

test('délka kružnice a obsah z obsahu nebo z délky kružnice (dum.rvp.cz: obvod 120 cm)', () => {
  // r = 120 : 6,28 = 19,108…, S = 3,14 · r² = 120² : (4 · 3,14) = 1 146,496… ≐ 1 146,5 cm²
  const s = kruhPostup('o', D('120', 'cm'), 'S');
  assert.equal(v(s), '1146.5');
  assert.equal(s.zaverTex, 'S \\doteq 1146{,}5\\ \\text{cm}^2');
});

test('jednotky: převod výsledku', () => {
  // kruhový záhon r = 4 m: S = 3,14 · 16 = 50,24 m² = 0,5024 a, na setiny aru 0,5 a
  assert.equal(v(kruhPostup('r', D('4', 'm'), 'S', { na: 'a', mist: 4 })), '0.5024');
  assert.equal(v(kruhPostup('r', D('4', 'm'), 'S', { na: 'a' })), '0.5');
  // r = 35 cm: o = 219,8 cm = 2,198 m; zaokrouhluje se až v metrech: 2,20 m
  assert.equal(v(kruhPostup('r', D('35', 'cm'), 'o', { na: 'm', mist: 3 })), '2.198');
  assert.equal(v(kruhPostup('r', D('35', 'cm'), 'o', { na: 'm' })), '2.2');
  // d = 0,3 dm: o = 0,942 dm = 9,42 cm (nezaokrouhlí se v decimetrech na 0,94)
  assert.equal(v(kruhPostup('d', D('0,3', 'dm'), 'o', { na: 'cm' })), '9.42');
  assert.throws(() => kruhPostup('r', D('35', 'cm'), 'o', { na: 'm2' }), ChybaK);
});

test('půlkruh a čtvrtkruh: obvod a obsah', () => {
  // půlkruh r = 5: oblouk 15,7, obvod 15,7 + 10 = 25,7; obsah 39,25
  assert.equal(v(castKruhuPostup(2, 'r', D('5', 'cm'), 'o')), '25.7');
  assert.equal(v(castKruhuPostup(2, 'r', D('5', 'cm'), 'S')), '39.25');
  // čtvrtkruh r = 10: oblouk 15,7, obvod 15,7 + 20 = 35,7; obsah 78,5
  assert.equal(v(castKruhuPostup(4, 'r', D('10', 'cm'), 'o')), '35.7');
  assert.equal(v(castKruhuPostup(4, 'r', D('10', 'cm'), 'S')), '78.5');
  // půlkruh s průměrem 8: r = 4, obsah 3,14 · 16 : 2 = 25,12
  assert.equal(v(castKruhuPostup(2, 'd', D('8', 'cm'), 'S')), '25.12');
});

test('mezikruží: S = π(R² − r²)', () => {
  assert.equal(v(mezikruziPostup(D('6', 'cm'), D('4', 'cm'), false)), '62.8');
  // průměry 12 cm a 8 cm jsou poloměry 6 cm a 4 cm
  assert.equal(v(mezikruziPostup(D('12', 'cm'), D('8', 'cm'), true)), '62.8');
  // různé jednotky
  assert.equal(v(mezikruziPostup(D('1', 'dm'), D('6', 'cm'), false)), '200.96');
  assert.throws(() => mezikruziPostup(D('4'), D('6'), false), ChybaK);
});

test('kolo: počet otáček a ujetá dráha (Stejskalová: kola 65 cm a 56 cm, 23 km)', () => {
  // π z kalkulačky: 2 300 000 : (65π) = 11 263,3…, 2 300 000 : (56π) = 13 073,4…, rozdíl asi 1 810 otáček.
  // Zdroj zaokrouhlil obvody na 2,04 m a 1,76 m a dostal 11 275 a 13 068 (rozdíl 1 793).
  const t = koloPostup('d', D('65', 'cm'), { draha: D('23', 'km') }, { pi: 'kalkulacka' });
  const d = koloPostup('d', D('56', 'cm'), { draha: D('23', 'km') }, { pi: 'kalkulacka' });
  assert.equal(v(t), '11263');
  assert.equal(v(d), '13073');
  // se zaokrouhlenými obvody jako ve zdroji
  assert.equal(Math.round(23000 / 2.04), 11275);
  assert.equal(Math.round(23000 / 1.76), 13068);
  // π ≐ 3,14: obvod 204,1 cm, 2 300 000 : 204,1 = 11 268,9…
  assert.equal(v(koloPostup('d', D('65', 'cm'), { draha: D('23', 'km') })), '11269');
  // ujetá dráha: kolo s poloměrem 30 cm se otočí 100krát: s = 100 · 3,14 · 60 = 18 840 cm = 188,4 m
  assert.equal(v(koloPostup('r', D('30', 'cm'), { otacky: r(100) }, { na: 'm' })), '188.4');
});

test('všechny výpočty v postupech platí', () => {
  const PI: Pi[] = ['3,14', '22/7', 'kalkulacka'];
  const VEL: Velicina[] = ['r', 'd', 'o', 'S'];
  const HODNOTY = ['1', '2', '3,5', '7', '10', '12,5', '20', '31,4', '78,5', '120', '0,6', '154', '44'];
  let n = 0;
  for (const pi of PI) {
    for (const dano of VEL) {
      for (const hledam of VEL) {
        if (dano === hledam) continue;
        for (const x of HODNOTY) {
          const z: ZadaniK = { typ: 'kruh', dano, x, hledam, pi, jednotka: 'cm' };
          const res = resK(z).r;
          n += overKroky(res, JSON.stringify(z));
          assert.ok(res.vysl.c > 0n);
        }
      }
    }
    for (const x of ['2', '5', '7', '3,5']) {
      for (const dil of [2, 4] as const) for (const co of ['o', 'S'] as const) n += overKroky(castKruhuPostup(dil, 'r', D(x, 'cm'), co, { pi }), `${dil} ${co} ${x} ${pi}`);
      n += overKroky(mezikruziPostup(D(String(Number(x.replace(',', '.')) * 2).replace('.', ','), 'cm'), D(x, 'cm'), false, { pi }), `mezikruží ${x}`);
      n += overKroky(koloPostup('d', D(x, 'dm'), { draha: D('1', 'km') }, { pi }), `kolo ${x}`);
      n += overKroky(koloPostup('r', D(x, 'dm'), { otacky: r(250) }, { pi, na: 'm' }), `kolo n ${x}`);
    }
  }
  assert.ok(n > 1000, `ověřeno jen ${n}`);
});

test('výsledky se shodují s výpočtem v plovoucí čárce', () => {
  const num = (x: R) => Number(x.c) / Number(x.j);
  for (const x of [1, 2.5, 7, 13, 40]) {
    const o = num(kruhPostup('r', D(String(x).replace('.', ','), 'cm'), 'o', { pi: 'kalkulacka' }).vysl);
    const s = num(kruhPostup('r', D(String(x).replace('.', ','), 'cm'), 'S', { pi: 'kalkulacka' }).vysl);
    assert.ok(Math.abs(o - 2 * Math.PI * x) <= 0.005 + 1e-9);
    assert.ok(Math.abs(s - Math.PI * x * x) <= 0.005 + 1e-9);
    // zpětně: z obsahu poloměr
    const rr = num(kruhPostup('S', S(String(Math.round(Math.PI * x * x * 100) / 100).replace('.', ','), 'cm'), 'r', { pi: 'kalkulacka' }).vysl);
    assert.ok(Math.abs(rr - x) <= 0.01);
  }
});

test('chybné zadání', () => {
  assert.throws(() => resK({ typ: 'kruh', dano: 'r', x: 'abc', hledam: 'o' }), ChybaK);
  assert.throws(() => resK({ typ: 'kruh', dano: 'r', x: '-2', hledam: 'o' }), ChybaK);
  assert.throws(() => resK({ typ: 'kruh', dano: 'S', x: '5 cm', hledam: 'r' }), ChybaK);
  assert.throws(() => resK({ typ: 'kolo', dano: 'd', x: '60' }), ChybaK);
});
