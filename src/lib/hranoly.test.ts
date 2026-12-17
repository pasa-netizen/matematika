import { test } from 'node:test';
import assert from 'node:assert/strict';
import { obrazekZeZadani, podstavaCisla, prvkyPostup, resH, tvarPodstavy, type PodstavaZ, type ZadaniH } from './hranoly.ts';
import { ChybaT, type ReseniT } from './telesa.ts';
import { strR, texR } from './mocniny-deseti.ts';
import { obsahBodu } from './obsahy.ts';
import { zkontrolujTex } from './overeni-tex.ts';

/** všechny výpočty v krocích (i v textu mezi $…$) a v závěru platí */
function overPostup(res: ReseniT, co: string) {
  const texty = [...res.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), res.zaverTex];
  let pocet = 0;
  for (const t of texty) {
    for (const k of zkontrolujTex(t)) {
      assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo}`);
      pocet++;
    }
  }
  assert.ok(pocet >= 1, `${co}: nic se neověřilo`);
}

function vysledek(z: ZadaniH): string {
  const x = resH(z);
  overPostup(x.r, JSON.stringify(z));
  return `${strR(x.r.vysl)} ${x.r.jednotka ?? ''}`.trim();
}

const H = (podstava: PodstavaZ, v: string, co: 'objem' | 'povrch' | 'plast' = 'objem', dalsi: Partial<Extract<ZadaniH, { typ: 'hranol' }>> = {}) =>
  vysledek({ typ: 'hranol', podstava, v, co, jednotka: 'cm', ...dalsi });

test('vrcholy, hrany, stěny: Wikipedie (2n, 3n, n + 2), pracovní list ZŠ Skýcov', () => {
  // trojboký 6, 9, 5; čtyřboký 8, 12, 6; šestiboký 12, 18, 8
  const t = (n: number) => (['vrcholy', 'hrany', 'steny'] as const).map((co) => Number(strR(prvkyPostup(n, co).vysl)));
  assert.deepEqual(t(3), [6, 9, 5]);
  assert.deepEqual(t(4), [8, 12, 6]);
  assert.deepEqual(t(6), [12, 18, 8]);
  overPostup(prvkyPostup(5, 'hrany'), 'prvky');
  assert.throws(() => prvkyPostup(2, 'hrany'), ChybaT);
});

test('pravoúhlá podstava: pracovní list ZŠ Skýcov', () => {
  // odvěsny 3 a 4 cm, h = 10 cm: S = 2 · 6 + 12 · 10 = 132 cm², V = 60 cm³
  const p: PodstavaZ = { druh: 'pravouhly', a: '3', b: '4', c: '5' };
  assert.equal(H(p, '10', 'povrch'), '132 cm2');
  assert.equal(H(p, '10'), '60 cm3');
  // 6 a 8, h = 12: 336 cm², 288 cm³; 5 a 12, h = 8: 300 cm², 240 cm³; 8 a 15, h = 10: 520 cm², 600 cm³
  assert.equal(H({ druh: 'pravouhly', a: '6', b: '8', c: '10' }, '12', 'povrch'), '336 cm2');
  assert.equal(H({ druh: 'pravouhly', a: '6', b: '8' }, '12'), '288 cm3');
  assert.equal(H({ druh: 'pravouhly', a: '5', b: '12', c: '13' }, '8', 'povrch'), '300 cm2');
  assert.equal(H({ druh: 'pravouhly', a: '8', b: '15', c: '17' }, '10', 'povrch'), '520 cm2');
  assert.equal(H({ druh: 'pravouhly', a: '8', b: '15' }, '10'), '600 cm3');
  // plášť: o · v = 12 · 10 = 120
  assert.equal(H(p, '10', 'plast'), '120 cm2');
  // přepona nesedí
  assert.throws(() => resH({ typ: 'hranol', podstava: { druh: 'pravouhly', a: '3', b: '4', c: '6' }, v: '10', co: 'povrch' }), ChybaT);
});

test('rovnoramenná a obecná trojúhelníková podstava: pracovní list ZŠ Skýcov', () => {
  // základna 8 cm, výška 3 cm, ramena 5 cm, h = 10 cm: S = 204 cm², V = 120 cm³
  const p: PodstavaZ = { druh: 'trojuhelnik', a: '8', va: '3', b: '5', c: '5' };
  assert.equal(H(p, '10', 'povrch'), '204 cm2');
  assert.equal(H(p, '10'), '120 cm3');
  // 16, výška 6, ramena 10, h = 12: 528 cm², 576 cm³; 10, výška 12, ramena 13, h = 8: 408, 480
  assert.equal(H({ druh: 'trojuhelnik', a: '16', va: '6', b: '10', c: '10' }, '12', 'povrch'), '528 cm2');
  assert.equal(H({ druh: 'trojuhelnik', a: '16', va: '6' }, '12'), '576 cm3');
  assert.equal(H({ druh: 'trojuhelnik', a: '10', va: '12', b: '13', c: '13' }, '8', 'povrch'), '408 cm2');
  assert.equal(H({ druh: 'trojuhelnik', a: '10', va: '12' }, '8'), '480 cm3');
  // obecný trojúhelník 13, 14, 15 (výška ke straně 14 je 12)
  assert.equal(H({ druh: 'trojuhelnik', a: '14', va: '12', b: '15', c: '13' }, '10', 'povrch'), `${2 * 84 + 42 * 10} cm2`);
  // výška nesedí ke stranám, strany nesplní trojúhelníkovou nerovnost
  assert.throws(() => resH({ typ: 'hranol', podstava: { druh: 'trojuhelnik', a: '8', va: '4', b: '5', c: '5' }, v: '10', co: 'povrch' }), ChybaT);
  assert.throws(() => resH({ typ: 'hranol', podstava: { druh: 'trojuhelnik', a: '10', va: '1', b: '4', c: '5' }, v: '10', co: 'povrch' }), ChybaT);
});

test('kosočtverec, čtverec, obdélník, rovnoběžník: ZŠ Skýcov, TU Trnava, Wikipedie (kvádr je hranol)', () => {
  // kosočtverec a = 5, va = 4, h = 10: S = 240 cm², V = 200 cm³; a = 12, va = 9, h = 15: 936, 1620
  assert.equal(H({ druh: 'kosoctverec', a: '5', va: '4' }, '10', 'povrch'), '240 cm2');
  assert.equal(H({ druh: 'kosoctverec', a: '5', va: '4' }, '10'), '200 cm3');
  assert.equal(H({ druh: 'kosoctverec', a: '12', va: '9' }, '15', 'povrch'), '936 cm2');
  assert.equal(H({ druh: 'kosoctverec', a: '12', va: '9' }, '15'), '1620 cm3');
  // pravidelný čtyřboký hranol a = 5,2 cm, v = 7 cm: V = 189,28 cm³, S = 199,68 cm²
  assert.equal(H({ druh: 'ctverec', a: '5,2' }, '7'), '189.28 cm3');
  assert.equal(H({ druh: 'ctverec', a: '5,2' }, '7', 'povrch'), '199.68 cm2');
  // kvádr 4 × 3 × 2 jako hranol s podstavou 4 × 3: stejně jako v tématu 2.21 (24 cm³, 52 cm²)
  assert.equal(H({ druh: 'obdelnik', a: '4', b: '3' }, '2'), '24 cm3');
  assert.equal(H({ druh: 'obdelnik', a: '4', b: '3' }, '2', 'povrch'), '52 cm2');
  // rovnoběžník 10 a 5 cm, výška 4 cm, h = 30 cm: Sp = 40, o = 30, V = 1 200, S = 2 · 40 + 30 · 30 = 980
  assert.equal(H({ druh: 'rovnobeznik', a: '10', b: '5', va: '4' }, '30'), '1200 cm3');
  assert.equal(H({ druh: 'rovnobeznik', a: '10', b: '5', va: '4' }, '30', 'povrch'), '980 cm2');
  assert.throws(() => resH({ typ: 'hranol', podstava: { druh: 'kosoctverec', a: '5', va: '6' }, v: '10' }), ChybaT);
  assert.throws(() => resH({ typ: 'hranol', podstava: { druh: 'rovnobeznik', a: '10', b: '3', va: '4' }, v: '10', co: 'povrch' }), ChybaT);
});

test('lichoběžníková podstava: ZŠ Skýcov, TU Trnava', () => {
  // pravoúhlý lichoběžník a = 9, c = 6, d = v = 4, b = 5, h = 10: Sp = 30, o = 24, S = 300 cm², V = 300 cm³
  const p: PodstavaZ = { druh: 'lichobeznik', a: '9', c: '6', vl: '4', b: '5', d: '4' };
  assert.equal(H(p, '10', 'povrch'), '300 cm2');
  assert.equal(H(p, '10'), '300 cm3');
  // a = 14, c = 8, d = v = 8, b = 10, h = 12: 656 cm², 1 056 cm³
  assert.equal(H({ druh: 'lichobeznik', a: '14', c: '8', vl: '8', b: '10', d: '8' }, '12', 'povrch'), '656 cm2');
  assert.equal(H({ druh: 'lichobeznik', a: '14', c: '8', vl: '8' }, '12'), '1056 cm3');
  // rovnoramenný lichoběžník 10, 4, výška 4, ramena 5
  assert.equal(H({ druh: 'lichobeznik', a: '10', c: '4', vl: '4', b: '5', d: '5' }, '10', 'povrch'), `${2 * 28 + 24 * 10} cm2`);
  // TU Trnava: a = 10 cm, c = 8 cm, výška 6 cm, V = 864 cm³ → Sp = 54 cm², v = 16 cm
  assert.equal(vysledek({ typ: 'hledej', hledam: 'vyska', V: '864', podstava: { druh: 'lichobeznik', a: '10', c: '8', vl: '6' }, jednotka: 'cm' }), '16 cm');
  assert.throws(() => resH({ typ: 'hranol', podstava: { druh: 'lichobeznik', a: '9', c: '6', vl: '4', b: '7', d: '4' }, v: '10', co: 'povrch' }), ChybaT);
});

test('šestiboký hranol a podstava daná obsahem: TU Trnava, ZŠ Skýcov', () => {
  // Sp = 36 cm², v = 6 cm: V = 216 cm³
  assert.equal(H({ druh: 'zadana', Sp: '36' }, '6'), '216 cm3');
  // šestiúhelník a = 6, výška trojúhelníku 5,2: Sp = 6 · 15,6 = 93,6; o = 36; h = 7: S = 187,2 + 252 = 439,2
  assert.equal(H({ druh: 'sestiuhelnik', a: '6', va: '5,2' }, '7', 'povrch'), '439.2 cm2');
  assert.throws(() => resH({ typ: 'hranol', podstava: { druh: 'sestiuhelnik', a: '6', va: '4' }, v: '7' }), ChybaT);
  // podstava daná obsahem a obvodem
  assert.equal(H({ druh: 'zadana', Sp: '24', o: '20' }, '5', 'povrch'), '148 cm2');
});

test('výška a obsah podstavy z objemu: TU Trnava', () => {
  // V = 11,1 dm³, Sp = 200 cm² → v = 55,5 cm
  assert.equal(vysledek({ typ: 'hledej', hledam: 'vyska', V: '11,1 dm3', podstava: { druh: 'zadana', Sp: '200 cm2' }, jednotka: 'cm' }), '55.5 cm');
  // Sp = V : v = 216 : 6 = 36
  assert.equal(vysledek({ typ: 'hledej', hledam: 'obsahPodstavy', V: '216', v: '6', jednotka: 'cm' }), '36 cm2');
});

test('slovní úlohy: stan, koryto, akvárium (ZŠ Skýcov), jednotky a otevřené nádoby', () => {
  // stan odvěsny 3 m a 4 m, délka 6 m: V = 36 m³, plachta S = 84 m²
  const stan: PodstavaZ = { druh: 'pravouhly', a: '3', b: '4', c: '5' };
  assert.equal(vysledek({ typ: 'hranol', podstava: stan, v: '6', jednotka: 'm' }), '36 m3');
  assert.equal(vysledek({ typ: 'hranol', podstava: stan, v: '6', co: 'povrch', jednotka: 'm' }), '84 m2');
  // koryto 0,4 m a 0,3 m, délka 2 m: 0,12 m³ = 120 l
  assert.equal(vysledek({ typ: 'hranol', podstava: { druh: 'pravouhly', a: '0,4', b: '0,3' }, v: '2', jednotka: 'm', na: 'l' }), '120 l');
  // akvárium 30 cm a 40 cm, délka 60 cm: 36 000 cm³ = 36 l
  assert.equal(vysledek({ typ: 'hranol', podstava: { druh: 'pravouhly', a: '30', b: '40' }, v: '60', jednotka: 'cm', na: 'l' }), '36 l');
  // různé jednotky: odvěsny v dm, délka v cm
  assert.equal(vysledek({ typ: 'hranol', podstava: { druh: 'pravouhly', a: '3 dm', b: '4 dm' }, v: '60 cm' }), '36000 cm3');
  // nádoba bez víka (stojí na podstavě): S = Sp + o · v; koryto bez horní stěny (přepona nahoře)
  assert.equal(H({ druh: 'ctverec', a: '10' }, '20', 'povrch', { otevreno: 'podstava' }), `${100 + 800} cm2`);
  assert.equal(H({ druh: 'pravouhly', a: '3', b: '4', c: '5' }, '10', 'povrch', { otevreno: 1 }), `${132 - 50} cm2`);
});

test('tvar podstavy: obsah obrázku sedí s obsahem z knihovny', () => {
  const pripady: [Parameters<typeof tvarPodstavy>[0], Record<string, number>][] = [
    ['pravouhly', { a: 3, b: 4, c: 5 }],
    ['trojuhelnik', { a: 14, va: 12, b: 15, c: 13 }],
    ['ctverec', { a: 5 }],
    ['obdelnik', { a: 4, b: 3 }],
    ['kosoctverec', { a: 5, va: 4 }],
    ['rovnobeznik', { a: 10, b: 5, va: 4 }],
    ['lichobeznik', { a: 9, c: 6, vl: 4, b: 5, d: 4 }],
    ['lichobeznik', { a: 10, c: 4, vl: 4, b: 5, d: 5 }],
  ];
  for (const [druh, x] of pripady) {
    const p = podstavaCisla(druh, x);
    const S = Number(p.Sp.c) / Number(p.Sp.j);
    assert.ok(Math.abs(obsahBodu(p.tvar.body) - S) < 1e-6, `${druh}: ${obsahBodu(p.tvar.body)} ≠ ${S}`);
    // vrcholy proti směru hodinových ručiček
    let s = 0;
    const b = p.tvar.body;
    for (let i = 0; i < b.length; i++) s += b[i][0] * b[(i + 1) % b.length][1] - b[(i + 1) % b.length][0] * b[i][1];
    assert.ok(s > 0, `${druh}: body po směru hodin`);
    // obvod podle stran obrázku
    const o = b.reduce((m, q, i) => m + Math.hypot(b[(i + 1) % b.length][0] - q[0], b[(i + 1) % b.length][1] - q[1]), 0);
    assert.ok(Math.abs(o - Number(p.o.c) / Number(p.o.j)) < 1e-6, `${druh}: obvod ${o} ≠ ${texR(p.o)}`);
  }
  // šestiúhelník: obvod 6a
  const h = tvarPodstavy('sestiuhelnik', { a: 2, va: Math.sqrt(3) });
  assert.equal(h.body.length, 6);
  const ob = obrazekZeZadani({ druh: 'pravouhly', a: '3', b: '4', c: '5' }, '6', 'm');
  assert.deepEqual(ob.hranol.strany, ['a = 3 m', 'c = 5 m', 'b = 4 m']);
  assert.equal(ob.hranol.vyska, 'v = 6 m');
});

test('chyby zadání', () => {
  assert.throws(() => resH({ typ: 'hranol', podstava: { druh: 'pravouhly', a: '3' }, v: '6' }), ChybaT);
  assert.throws(() => resH({ typ: 'hranol', podstava: { druh: 'pravouhly', a: '3', b: '4' }, v: '' }), ChybaT);
  assert.throws(() => resH({ typ: 'hranol', podstava: { druh: 'pravouhly', a: '3', b: '4' }, v: '6', co: 'povrch' }), ChybaT);
  assert.throws(() => resH({ typ: 'hranol', podstava: { druh: 'pravouhly', a: '3 cm', b: '4' }, v: '6' }), ChybaT);
});
