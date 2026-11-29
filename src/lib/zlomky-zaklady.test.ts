import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zl, rovnaSe, zkrat, nsd } from './zlomky.ts';
import { rozsirPostup, rozsirNaPostup, zkratPostup, doplnPostup, porovnejPostup, porovnejHodnoty } from './zlomky-zaklady.ts';
import { zkontrolujOdpoved, postupSediSOdpovedi, type Uroven } from './priklad.ts';
import { generuj } from './generator-zlomky-zaklady.ts';
import { zkontrolujTex } from './overeni-tex.ts';

test('rozšiřování', () => {
  const r = rozsirPostup(zl(2, 3), 5);
  assert.deepEqual(r.vysledek, { c: 10, j: 15 });
  assert.match(r.kroky[0].latex ?? '', /2 \\cdot 5/);
  assert.deepEqual(rozsirNaPostup(zl(3, 4), 20)?.vysledek, { c: 15, j: 20 });
  assert.equal(rozsirNaPostup(zl(3, 4), 10), null);
  assert.throws(() => rozsirPostup(zl(1, 2), 0));
});

test('krácení na základní tvar', () => {
  const r = zkratPostup(zl(36, 48));
  assert.deepEqual(r.vysledek, { c: 3, j: 4 });
  // postupně 2, 2, 3 a pak najednou NSD 12
  assert.match(r.kroky.map((k) => k.popis).join(' '), /NSD\(36, 48\) = 12/);
  assert.deepEqual(zkratPostup(zl(30, 50)).vysledek, { c: 3, j: 5 });
  assert.match(zkratPostup(zl(30, 50)).kroky[0].popis, /deseti/);
  assert.deepEqual(zkratPostup(zl(12, 4)).vysledek, { c: 3, j: 1 });
  assert.match(zkratPostup(zl(12, 4)).zaverTex, /= 3$/);
  const z = zkratPostup(zl(8, 9));
  assert.deepEqual(z.vysledek, { c: 8, j: 9 });
  assert.match(z.kroky[0].popis, /nesoudělná/);
  for (let c = 1; c <= 60; c++)
    for (let j = 1; j <= 60; j++) {
      const v = zkratPostup(zl(c, j)).vysledek;
      assert.deepEqual(v, zkrat(zl(c, j)));
    }
});

test('doplnění chybějícího čísla', () => {
  assert.equal(doplnPostup({ zlomek: zl(3, 4), zname: { kde: 'jmenovatel', hodnota: 20 } })?.hledane, 15);
  assert.equal(doplnPostup({ zlomek: zl(3, 4), zname: { kde: 'citatel', hodnota: 12 } })?.hledane, 16);
  // přes krácení: 6/8 = ?/12
  const r = doplnPostup({ zlomek: zl(6, 8), zname: { kde: 'jmenovatel', hodnota: 12 } });
  assert.equal(r?.hledane, 9);
  assert.match(r!.kroky[0].popis, /zkrátíme/);
  assert.equal(doplnPostup({ zlomek: zl(2, 3), zname: { kde: 'jmenovatel', hodnota: 10 } }), null);
});

test('porovnávání', () => {
  assert.equal(porovnejPostup(zl(3, 7), zl(5, 7)).znak, '<');
  assert.match(porovnejPostup(zl(3, 7), zl(5, 7)).kroky[0].popis, /stejného jmenovatele/);
  assert.equal(porovnejPostup(zl(2, 5), zl(2, 9)).znak, '>');
  assert.match(porovnejPostup(zl(2, 5), zl(2, 9)).kroky[0].popis, /stejného čitatele/);
  assert.equal(porovnejPostup(zl(3, 4), zl(5, 7)).znak, '>'); // 21/28 > 20/28
  assert.match(porovnejPostup(zl(3, 4), zl(5, 7)).kroky[0].popis, /NSN\(4, 7\) = 28/);
  assert.equal(porovnejPostup(zl(4, 6), zl(6, 9)).znak, '=');
  assert.equal(porovnejPostup(zl(7, 4), zl(9, 10)).znak, '>');
  assert.match(porovnejPostup(zl(7, 4), zl(9, 10)).kroky[0].popis, /jedničkou/);
  assert.equal(porovnejPostup(zl(2), zl(9, 4)).znak, '<');
  assert.equal(porovnejPostup(zl(-1, 2), zl(1, 3)).znak, '<');
  assert.equal(porovnejPostup(zl(-1, 2), zl(-1, 3)).znak, '<');
  assert.equal(porovnejHodnoty(zl(1, 2), zl(2, 4)), '=');
});

test('kontrola odpovědí různých typů', () => {
  const tvar = { typ: 'tvar', hodnota: zl(10, 15) } as const;
  assert.equal(zkontrolujOdpoved(tvar, '10/15').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(tvar, '2/3').stav, 'zkratit');
  assert.equal(zkontrolujOdpoved(tvar, '20/30').stav, 'zkratit');
  assert.equal(zkontrolujOdpoved(tvar, '10/12').stav, 'spatne');
  assert.equal(zkontrolujOdpoved(tvar, 'x').stav, 'neplatne');
  const cislo = { typ: 'cislo', hodnota: 15 } as const;
  assert.equal(zkontrolujOdpoved(cislo, ' 15 ').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(cislo, '30/2').stav, 'zkratit');
  assert.equal(zkontrolujOdpoved(cislo, '14').stav, 'spatne');
  const por = { typ: 'porovnani', znak: '<' } as const;
  assert.equal(zkontrolujOdpoved(por, '<').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(por, '>').stav, 'spatne');
  assert.equal(zkontrolujOdpoved(por, '').stav, 'neplatne');
  const zlomek = { typ: 'zlomek', hodnota: zl(3, 4) } as const;
  assert.equal(zkontrolujOdpoved(zlomek, '3/4').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(zlomek, '6/8').stav, 'zkratit');
});

test('generátor 2.05: tisíce příkladů, správné odpovědi a ověřené postupy', () => {
  const typy = new Map<string, number>();
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 3000; seed++) {
      const p = generuj(u, seed);
      assert.deepEqual(generuj(u, seed), p, 'generátor musí být deterministický');
      assert.ok(postupSediSOdpovedi(p), `postup nesedí s odpovědí ${p.id}`);
      typy.set(`${u}-${p.odpoved.typ}`, (typy.get(`${u}-${p.odpoved.typ}`) ?? 0) + 1);
      if (p.slovni) assert.ok(!/undefined|NaN/.test(p.slovni), p.slovni);
      // každý výpočet v postupu musí platit
      for (const cast of p.reseni) {
        const r = cast.reseni;
        for (const latex of [...r.kroky.map((k) => k.latex ?? ''), r.zaverTex ?? '']) {
          for (const k of zkontrolujTex(latex)) assert.ok(k.plati, `${p.id}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo}`);
        }
      }
      // nezávislý přepočet odpovědi
      const o = p.odpoved;
      if (o.typ === 'tvar') assert.ok(o.hodnota.j > 0 && nsd(o.hodnota.c, o.hodnota.j) > 1);
      if (o.typ === 'zlomek') assert.equal(nsd(o.hodnota.c, o.hodnota.j), 1);
      if (o.typ === 'cislo') assert.ok(Number.isInteger(o.hodnota) && o.hodnota > 0, `${p.id}: ${o.hodnota}`);
      if (p.uroven < 3 && o.typ === 'zlomek') {
        const m = p.zadaniTex.match(/^\\frac\{(\d+)\}\{(\d+)\}$/);
        assert.ok(m, p.zadaniTex);
        assert.ok(rovnaSe(zl(+m[1], +m[2]), o.hodnota));
        assert.ok(nsd(+m[1], +m[2]) > 1, `zadání už je v základním tvaru: ${p.zadaniTex}`);
      }
      if (p.uroven < 3 && o.typ === 'porovnani') {
        const m = p.zadaniTex.match(/^(\d+|\\frac\{(\d+)\}\{(\d+)\}) \\;\?\\; (\d+|\\frac\{(\d+)\}\{(\d+)\})$/);
        assert.ok(m, p.zadaniTex);
        const a = m[2] ? zl(+m[2], +m[3]) : zl(+m[1]);
        const b = m[5] ? zl(+m[5], +m[6]) : zl(+m[4]);
        assert.equal(porovnejHodnoty(a, b), o.znak);
      }
    }
  }
  for (const k of ['1-tvar', '1-zlomek', '1-cislo', '1-porovnani', '2-zlomek', '2-cislo', '2-porovnani', '3-zlomek', '3-cislo', '3-porovnani']) {
    assert.ok((typy.get(k) ?? 0) > 200, `málo příkladů typu ${k}: ${typy.get(k)}`);
  }
});

test('generátor 2.05: úroveň 1 porovnává jen stejné jmenovatele nebo čitatele', () => {
  for (let seed = 1; seed <= 2000; seed++) {
    const p = generuj(1, seed);
    if (p.odpoved.typ !== 'porovnani') continue;
    const [a, b] = [...p.zadaniTex.matchAll(/\\frac\{(\d+)\}\{(\d+)\}/g)].map((m) => [+m[1], +m[2]]);
    assert.ok(a[0] === b[0] || a[1] === b[1], p.zadaniTex);
    assert.notEqual(p.odpoved.znak, '=');
  }
});
