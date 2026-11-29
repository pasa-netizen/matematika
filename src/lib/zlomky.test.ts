import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  nsd,
  nsn,
  zl,
  zkrat,
  secti,
  odecti,
  naSmisene,
  zeSmiseneho,
  text,
  tex,
  precti,
  zkontroluj,
  resPostup,
  operand,
  rovnaSe,
} from './zlomky.ts';
import { generuj, overVysledek, type Uroven } from './generator-zlomky.ts';

test('NSD a NSN', () => {
  assert.equal(nsd(12, 18), 6);
  assert.equal(nsd(7, 5), 1);
  assert.equal(nsd(0, 5), 5);
  assert.equal(nsd(-8, 12), 4);
  assert.equal(nsn(4, 6), 12);
  assert.equal(nsn(6, 8), 24);
  assert.equal(nsn(3, 9), 9);
  assert.equal(nsn(5, 7), 35);
});

test('zlomek se znaménkem a krácení', () => {
  assert.deepEqual(zl(3, -4), { c: -3, j: 4 });
  assert.deepEqual(zkrat(zl(6, 8)), { c: 3, j: 4 });
  assert.deepEqual(zkrat(zl(-10, 4)), { c: -5, j: 2 });
  assert.deepEqual(zkrat(zl(0, 7)), { c: 0, j: 1 });
  assert.throws(() => zl(1, 0));
});

test('sčítání a odčítání', () => {
  assert.deepEqual(secti(zl(1, 2), zl(1, 3)), { c: 5, j: 6 });
  assert.deepEqual(secti(zl(2, 8), zl(3, 8)), { c: 5, j: 8 });
  assert.deepEqual(secti(zl(5, 6), zl(3, 8)), { c: 29, j: 24 });
  assert.deepEqual(secti(zl(1, 4), zl(1, 4)), { c: 1, j: 2 });
  assert.deepEqual(odecti(zl(3, 4), zl(1, 3)), { c: 5, j: 12 });
  assert.deepEqual(odecti(zl(1, 3), zl(1, 2)), { c: -1, j: 6 });
  assert.deepEqual(odecti(zl(2), zl(3, 5)), { c: 7, j: 5 });
});

test('smíšená čísla', () => {
  assert.deepEqual(zeSmiseneho(2, 1, 3), { c: 7, j: 3 });
  assert.deepEqual(naSmisene(zl(29, 24)), { zaporne: false, cele: 1, c: 5, j: 24 });
  assert.deepEqual(naSmisene(zl(-7, 3)), { zaporne: true, cele: 2, c: 1, j: 3 });
  assert.equal(text(zl(7, 4), { smisene: true }), '1 3/4');
  assert.equal(text(zl(8, 4), { smisene: true }), '2');
  assert.equal(text(zl(3, 1)), '3');
  assert.equal(tex(zl(7, 4)), '\\frac{7}{4}');
  assert.equal(tex(zl(-3, 4)), '-\\frac{3}{4}');
  assert.equal(tex(zl(7, 4), { smisene: true }), '1\\frac{3}{4}');
});

test('čtení vstupu', () => {
  assert.deepEqual(precti('3/4')?.hodnota, { c: 3, j: 4 });
  assert.deepEqual(precti(' 3 / 4 ')?.hodnota, { c: 3, j: 4 });
  assert.deepEqual(precti('-3/4')?.hodnota, { c: -3, j: 4 });
  assert.deepEqual(precti('−3/4')?.hodnota, { c: -3, j: 4 });
  assert.deepEqual(precti('1 3/4')?.hodnota, { c: 7, j: 4 });
  assert.equal(precti('1 3/4')?.zapis, 'smisene');
  assert.deepEqual(precti('5')?.hodnota, { c: 5, j: 1 });
  assert.deepEqual(precti('0,75')?.hodnota, { c: 75, j: 100 });
  assert.equal(precti('3/0'), null);
  assert.equal(precti('abc'), null);
  assert.equal(precti(''), null);
  assert.equal(precti('1/2/3'), null);
});

test('kontrola odpovědi', () => {
  const v = zl(5, 6);
  assert.equal(zkontroluj('5/6', v).stav, 'spravne');
  assert.equal(zkontroluj('10/12', v).stav, 'zkratit');
  assert.equal(zkontroluj('2/5', v).stav, 'spatne');
  assert.equal(zkontroluj('nevim', v).stav, 'neplatne');
  const w = zl(29, 24);
  assert.equal(zkontroluj('29/24', w).stav, 'spravne');
  assert.equal(zkontroluj('1 5/24', w).stav, 'spravne');
  assert.equal(zkontroluj('1 10/48', w).stav, 'zkratit');
  assert.equal(zkontroluj('0 29/24', w).stav, 'zkratit');
  assert.equal(zkontroluj('2', zl(2)).stav, 'spravne');
  assert.equal(zkontroluj('4/2', zl(2)).stav, 'zkratit');
  assert.equal(zkontroluj('0,5', zl(1, 2)).stav, 'zkratit');
});

test('postup řešení: různí jmenovatelé', () => {
  const r = resPostup(operand(zl(5, 6)), '+', operand(zl(3, 8)));
  assert.deepEqual(r.vysledek, { c: 29, j: 24 });
  const popisy = r.kroky.map((k) => k.popis).join(' | ');
  assert.match(popisy, /NSN\(6, 8\) = 24/);
  assert.match(popisy, /smíšené číslo/);
});

test('postup řešení: stejný jmenovatel a krácení', () => {
  const r = resPostup(operand(zl(1, 4)), '+', operand(zl(1, 4)));
  assert.deepEqual(r.vysledek, { c: 1, j: 2 });
  assert.match(r.kroky[0].popis, /stejného jmenovatele/);
  assert.match(r.kroky[r.kroky.length - 1].popis, /zkrátíme číslem 2/);
});

test('postup řešení: smíšená čísla', () => {
  const r = resPostup(operand(zeSmiseneho(3, 1, 4), 'smisene'), '-', operand(zeSmiseneho(1, 2, 3), 'smisene'));
  assert.deepEqual(r.vysledek, { c: 19, j: 12 }); // 3 1/4 − 1 2/3 = 1 7/12
  assert.match(r.kroky[0].popis, /nepravé zlomky/);
  assert.match(r.kroky[0].latex ?? '', /3\\cdot 4 \+ 1/);
});

test('postup řešení: celé číslo minus zlomek', () => {
  const r = resPostup(operand(zl(2), 'cele'), '-', operand(zl(3, 5)));
  assert.deepEqual(r.vysledek, { c: 7, j: 5 });
  assert.equal(r.zadaniTex, '2 - \\frac{3}{5}');
});

test('postup řešení: výsledek nula', () => {
  const r = resPostup(operand(zl(2, 4)), '-', operand(zl(1, 2)));
  assert.deepEqual(r.vysledek, { c: 0, j: 1 });
});

test('generátor: tisíce příkladů, všechny správně a v mezích', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 3000; seed++) {
      const p = generuj(u, seed);
      assert.ok(overVysledek(p), `nesedí výsledek ${p.id}`);
      // výsledek musí odpovídat skutečnému výpočtu zadaných čísel
      assert.ok(p.vysledek.c >= 0, `záporný výsledek ${p.id}: ${p.zadaniTex}`);
      assert.ok(p.vysledek.c > 0, `nulový výsledek ${p.id}: ${p.zadaniTex}`);
      // generátor musí být deterministický
      assert.deepEqual(generuj(u, seed), p);
      if (u === 1) assert.ok(rovnaSe(p.vysledek, p.vysledek) && p.vysledek.c <= p.vysledek.j, `úroveň 1 má výsledek nad 1: ${p.zadaniTex}`);
      if (u === 2) assert.ok(p.vysledek.j <= 60, `úroveň 2 má velkého jmenovatele: ${p.zadaniTex}`);
    }
  }
});

test('generátor: úroveň 1 a 2 mají správné typy jmenovatelů', () => {
  for (let seed = 1; seed <= 2000; seed++) {
    const p1 = generuj(1, seed);
    const [a, b] = jmenovatele(p1.zadaniTex);
    assert.ok(a === b || Math.max(a, b) % Math.min(a, b) === 0, `úroveň 1: ${p1.zadaniTex}`);
    const p2 = generuj(2, seed);
    const [c, d] = jmenovatele(p2.zadaniTex);
    assert.ok(c !== d && Math.max(c, d) % Math.min(c, d) !== 0, `úroveň 2: ${p2.zadaniTex}`);
  }
});

test('generátor: úroveň 3 obsahuje slovní úlohy i výpočty', () => {
  let slovni = 0;
  let vypocty = 0;
  for (let seed = 1; seed <= 500; seed++) {
    const p = generuj(3, seed);
    if (p.slovni) {
      slovni++;
      assert.ok(!p.slovni.includes('undefined'), p.slovni);
    } else vypocty++;
  }
  assert.ok(slovni > 100 && vypocty > 100, `slovní ${slovni}, výpočty ${vypocty}`);
});

test('generátor: výsledek odpovídá zadání (nezávislý přepočet)', () => {
  for (let seed = 1; seed <= 2000; seed++) {
    for (const u of [1, 2] as Uroven[]) {
      const p = generuj(u, seed);
      const m = p.zadaniTex.match(/^\\frac\{(\d+)\}\{(\d+)\} ([+-]) \\frac\{(\d+)\}\{(\d+)\}$/);
      assert.ok(m, `neočekávaný tvar ${p.zadaniTex}`);
      const a = zl(+m[1], +m[2]);
      const b = zl(+m[4], +m[5]);
      const ocek = m[3] === '+' ? secti(a, b) : odecti(a, b);
      assert.ok(rovnaSe(ocek, p.vysledek), `${p.zadaniTex} ≠ ${text(p.vysledek)}`);
    }
  }
});

function jmenovatele(t: string): [number, number] {
  const m = [...t.matchAll(/\\frac\{\d+\}\{(\d+)\}/g)].map((x) => Number(x[1]));
  return [m[0], m[1]];
}
