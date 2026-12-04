import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  absMensiPostup,
  absPostup,
  absVyrazPostup,
  cislo,
  hodnotaV,
  meziPostup,
  opacnePostup,
  osaPostup,
  porovnejPostup,
  prectiCelaCisla,
  prectiVyraz,
  sAbsPostup,
  situacePostup,
  usporadejPostup,
  vzdalenaOdPostup,
  vzdalenostPostup,
  type VyrazC,
} from './cela-cisla.ts';
import { generuj } from './generator-cela-cisla.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { SADY } from './sady.ts';

/** všechny výpočty v krocích a závěru platí */
function overPostup(r: { kroky: { latex?: string }[]; zaverTex: string }, co: string) {
  for (const t of [...r.kroky.map((k) => k.latex ?? ''), r.zaverTex])
    for (const k of zkontrolujTex(t)) assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo}`);
}

const V = (s: string): VyrazC => {
  const v = prectiVyraz(s);
  assert.ok(v, `nečitelné ${s}`);
  return v!;
};

test('ověřovač rozumí absolutní hodnotě', () => {
  assert.equal(zkontrolujTex('|-9| = 9')[0].plati, true);
  assert.equal(zkontrolujTex('|-3| + |+9| = 3 + 9 = 12').every((k) => k.plati), true);
  assert.equal(zkontrolujTex('|13| = -13')[0].plati, false);
  assert.equal(zkontrolujTex('-|-4| < |-2|')[0].plati, true);
  assert.equal(zkontrolujTex('\\left| -7 \\right| = 7')[0].plati, true);
  assert.equal(zkontrolujTex('\\lvert -7 \\rvert = 7')[0].plati, true);
  assert.equal(zkontrolujTex('| |+5| + |-7| | = 12')[0].plati, true);
  assert.equal(zkontrolujTex('|6 - 8| = 2')[0].plati, true);
  assert.equal(zkontrolujTex('|-2 - 3| = 5')[0].plati, true);
});

test('absolutní hodnota podle zdrojů (Matematik.cz, Matematika 7, Wikipedie)', () => {
  for (const [n, h] of [
    [-9, 9],
    [5, 5],
    [0, 0],
    [-3, 3],
    [3, 3],
    [-100, 100],
  ]) {
    const r = absPostup(n);
    assert.equal(r.zaverTex, `\\lvert ${n} \\rvert = ${h}`);
    overPostup(r, `|${n}|`);
  }
  // |-3| + |+9| = 3 + 9 = 12; |-3| - |+2| = 3 - 2 = 1; |-3| · |-3| = 9; 5 · |-7| = 35
  assert.equal(absVyrazPostup({ n: -3, abs: true }, '+', { n: 9, abs: true }).vysl, 12);
  assert.equal(absVyrazPostup({ n: -3, abs: true }, '-', { n: 2, abs: true }).vysl, 1);
  assert.equal(absVyrazPostup({ n: -3, abs: true }, '·', { n: -3, abs: true }).vysl, 9);
  assert.equal(absVyrazPostup({ n: 5, abs: false }, '·', { n: -7, abs: true }).vysl, 35);
  overPostup(absVyrazPostup({ n: -11, abs: true }, '+', { n: 8, abs: true }), '|-11| + |8|');
});

test('opačné číslo (Wikipedie, tabulka opačných čísel G. Stejskalové)', () => {
  for (const [n, o] of [
    [7, -7],
    [-2, 2],
    [31, -31],
    [-5, 5],
    [0, 0],
  ]) {
    const r = opacnePostup(n);
    assert.ok(r.zaverTex.endsWith(`= ${o}`), r.zaverTex);
    overPostup(r, `opačné k ${n}`);
  }
  assert.equal(hodnotaV(V('-(-5)')), 5);
  assert.equal(hodnotaV(V('−(+4)')), -4);
  assert.equal(hodnotaV(V('-|-3|')), -3);
  assert.equal(hodnotaV(V('|−2|')), 2);
});

test('porovnání dvojic z Matematiky 7 (příklad 2)', () => {
  const pripady: [number, number, string][] = [
    [2, -4, '>'],
    [-8, -6, '<'],
    [7, 6, '>'],
    [-54, -45, '<'],
    [13, -13, '>'],
    [26, 24, '>'],
    [-26, -24, '<'],
    [-7, 0, '<'],
    [-14, 24, '<'],
    [15, -15, '>'],
    [0, -1, '>'],
    [2, 0, '>'],
    [-5, 5, '<'],
    [-5, -2, '<'],
    [-4, -4, '='],
  ];
  for (const [a, b, z] of pripady) {
    const r = porovnejPostup(cislo(a), cislo(b));
    assert.equal(r.znak, z, `${a} ? ${b}`);
    overPostup(r, `${a} ? ${b}`);
  }
  // výrazy
  assert.equal(porovnejPostup(V('|-8|'), V('5')).znak, '>');
  assert.equal(porovnejPostup(V('-(-4)'), V('-5')).znak, '>');
  assert.equal(porovnejPostup(V('-|-3|'), V('|-3|')).znak, '<');
  assert.equal(porovnejPostup(V('|-3|'), V('3')).znak, '=');
});

test('uspořádání z výzkumu L. Bejčkové: −4; −3; |−3|; 0; 3; |−2|', () => {
  const r = usporadejPostup(['-4', '-3', '|-3|', '0', '3', '|-2|'].map(V));
  assert.deepEqual(r.poradi, [-4, -3, 0, 2, 3, 3]);
  overPostup(r, 'uspořádání');
  const s = usporadejPostup([-7, 3, 0, -12, 5].map(cislo), 'sestupne');
  assert.deepEqual(s.poradi, [5, 3, 0, -7, -12]);
  overPostup(s, 'sestupně');
});

test('vzdálenost čísel na ose (Matematika 7, příklad 1)', () => {
  for (const [a, b, d] of [
    [3, 4, 1],
    [2, 5, 3],
    [0, 7, 7],
    [-3, -1, 2],
    [-4, -7, 3],
    [-2, 4, 6],
    [-5, 0, 5],
    [6, -6, 12],
  ]) {
    const r = vzdalenostPostup(a, b);
    assert.equal(r.vysl, d, `${a}, ${b}`);
    overPostup(r, `${a}, ${b}`);
  }
  // čísla ve vzdálenosti 2 od −2 (pracovní list G. Stejskalové)
  assert.deepEqual(vzdalenaOdPostup(-2, 2).cisla, [-4, 0]);
});

test('celá čísla v rozmezí a |x| = k (Matematika 7, příklad 3 a absolutní hodnota)', () => {
  assert.deepEqual(meziPostup(-4, 3).cisla, [-3, -2, -1, 0, 1, 2]);
  assert.deepEqual(meziPostup(-1, 5).cisla, [0, 1, 2, 3, 4]);
  assert.deepEqual(meziPostup(-2, 0).cisla, [-1]);
  assert.deepEqual(meziPostup(2, -3).cisla, []);
  assert.deepEqual(meziPostup(-14, -13).cisla, []);
  overPostup(meziPostup(-4, 3), 'mezi');
  assert.deepEqual(sAbsPostup(5).cisla, [5, -5]);
  assert.deepEqual(sAbsPostup(0).cisla, [0]);
  assert.deepEqual(sAbsPostup(-3).cisla, []);
  overPostup(sAbsPostup(5), '|x| = 5');
  assert.deepEqual(absMensiPostup(3).cisla, [-2, -1, 0, 1, 2]);
  assert.deepEqual(absMensiPostup(3, true).cisla, [-3, -2, -1, 0, 1, 2, 3]);
  overPostup(absMensiPostup(4), '|x| < 4');
});

test('číselná osa a situace', () => {
  const r = osaPostup({ od: -30, dilku: 10, krok: 5, popsane: [0, 10], bod: -15 });
  assert.equal(r.zaverTex, 'A = -15');
  overPostup(r, 'osa');
  assert.equal(situacePostup({ kontext: 'teplota', n: -6 }).zaverTex.includes('-6'), true);
});

test('čtení seznamu celých čísel', () => {
  assert.deepEqual(prectiCelaCisla('-3, -1, 0, 2'), [-3, -1, 0, 2]);
  assert.deepEqual(prectiCelaCisla('−3; −1; 0'), [-3, -1, 0]);
  assert.deepEqual(prectiCelaCisla('-9 < -4 < 0 < 3'), [-9, -4, 0, 3]);
  assert.deepEqual(prectiCelaCisla('5 a -5'), [5, -5]);
  assert.deepEqual(prectiCelaCisla('- 4, +2'), [-4, 2]);
  assert.deepEqual(prectiCelaCisla('-0'), [0]);
  assert.equal(prectiCelaCisla('abc'), null);
  assert.equal(prectiCelaCisla(''), null);
});

test('kontrola odpovědí: pořadí a seznam', () => {
  const poradi = { typ: 'poradi' as const, hodnoty: [-4, -3, 0, 2] };
  assert.equal(zkontrolujOdpoved(poradi, '-4, -3, 0, 2').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(poradi, '-3, -4, 0, 2').stav, 'spatne');
  assert.equal(zkontrolujOdpoved(poradi, 'x').stav, 'neplatne');
  const seznam = { typ: 'celaSeznam' as const, hodnoty: [5, -5] };
  assert.equal(zkontrolujOdpoved(seznam, '-5; 5').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(seznam, '5').stav, 'spatne');
  assert.equal(zkontrolujOdpoved(seznam, '5, -5, 0').stav, 'spatne');
  assert.equal(zkontrolujOdpoved({ typ: 'cislo', hodnota: -7 }, '−7').stav, 'spravne');
  assert.equal(zkontrolujOdpoved({ typ: 'cislo', hodnota: -7 }, '7').stav, 'spatne');
});

/** správná odpověď tak, jak by ji napsal žák */
function vstupSpravne(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'cislo') return String(o.hodnota);
  if (o.typ === 'porovnani') return o.znak;
  if (o.typ === 'celaSeznam' || o.typ === 'poradi') return o.hodnoty.join(', ');
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

test('generátor: všechny úrovně a typy, postup platí a vede k odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      assert.deepEqual(generuj(u, seed), p, 'generátor musí být deterministický');
      const r = p.reseni[p.reseni.length - 1].reseni;
      overPostup({ kroky: p.reseni.flatMap((c) => c.reseni.kroky), zaverTex: r.zaverTex ?? '' }, p.id);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nevede k odpovědi`);
      assert.equal(zkontrolujOdpoved(p.odpoved, vstupSpravne(p)).stav, 'spravne', `${p.id}: správná odpověď neprošla`);
      assert.ok(texSpravne(p).length > 0);
      assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(p)), `${p.id}: ${JSON.stringify(p)}`);
      const o = p.odpoved;
      if (o.typ === 'celaSeznam') assert.ok(o.hodnoty.length > 0, `${p.id}: prázdný seznam`);
      if (o.typ === 'poradi') {
        const s = [...o.hodnoty].sort((a, b) => a - b);
        assert.ok(s.join() === o.hodnoty.join() || [...s].reverse().join() === o.hodnoty.join(), `${p.id}: pořadí`);
      }
      if (p.osa) {
        const a = p.osa;
        assert.equal((a.bod - a.od) % a.krok, 0, `${p.id}: bod není na čárce`);
        assert.ok(a.bod >= a.od && a.bod <= a.od + a.dilku * a.krok, `${p.id}: bod mimo osu`);
        for (const x of a.popsane) assert.ok(x >= a.od && x <= a.od + a.dilku * a.krok, `${p.id}: popisek mimo osu`);
        assert.notEqual(a.bod, 0);
      }
    }
  }
});

test('kontrolní test: všechny položky jdou vygenerovat', () => {
  for (let z = 1; z <= 200; z++) {
    for (const [i, s] of SADY.cela.test.entries()) {
      const p = SADY.cela.generuj(s.u, z * 7919 + i, { typ: s.typ });
      assert.equal(p.uroven, s.u);
    }
  }
});
