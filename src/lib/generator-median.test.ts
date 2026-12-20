import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, TYPY } from './generator-median.ts';
import { median, mody, prumer, rozpeti } from './statistika.ts';
import type { Priklad, Uroven } from './priklad.ts';
import { zkontrolujPriklad } from './generator-prumer.test.ts';
import { SADY } from './sady.ts';

const typ = (p: Priklad) => p.id.split('-')[2];
const hodnota = (p: Priklad) => (p.odpoved.typ === 'desetinne' ? p.odpoved.hodnota.n / 10 ** p.odpoved.hodnota.d : p.odpoved.typ === 'cislo' ? p.odpoved.hodnota : NaN);
/** Čísla ze zadání (desetinná čárka, mezery v tisících, minus). */
const cisla = (t: string) => t.replace(/(\d) (\d{3})/g, '$1$2').replace(/−/g, '-').match(/-?\d+(,\d+)?/g)!.map((x) => Number(x.replace(',', '.')));

test('postupy platí, odpověď sedí s postupem i s kontrolou', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 600; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      zkontrolujPriklad(p);
    }
  }
});

test('nezávislý přepočet odpovědí z čísel v zadání', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 400; seed++) {
      const p = generuj(u, seed);
      const t = typ(p);
      const s = p.slovni!;
      if (t === 'modus' && !/kostkou/.test(s)) assert.deepEqual([hodnota(p)], mody(cisla(s)), p.id);
      if (t === 'modus' && /kostkou/.test(s)) assert.deepEqual([hodnota(p)], mody(cisla(s)), p.id);
      if (t === 'medianLichy' || t === 'medianSudy') {
        const d = cisla(s);
        assert.equal(hodnota(p), median(d), p.id);
        assert.equal(d.length % 2, t === 'medianLichy' ? 1 : 0, p.id);
      }
      if (t === 'rozpeti') assert.equal(hodnota(p), rozpeti(cisla(s)), p.id);
      if (t === 'porovnani') {
        const [a, b] = s.split('třídy B');
        const A = cisla(a);
        const B = cisla(b).slice(0, cisla(b).length);
        const f = /průměr/.test(s) ? prumer : /medián/.test(s) ? median : rozpeti;
        assert.ok(Math.abs(hodnota(p) - (f(A) - f(B))) < 1e-9, p.id);
      }
      if (t === 'chybejiciMedian' && p.odpoved.typ === 'desetinne') {
        const d = s.match(/Čísla (.*) jsou/)![1].split(', ').map((x) => (x === 'x' ? hodnota(p) : Number(x)));
        assert.equal(median(d), cisla(s.split('medián je')[1])[0], p.id);
        assert.deepEqual(d, [...d].sort((x, y) => x - y), p.id);
      }
      if (t === 'odlehlaUrci' && p.odpoved.typ === 'volba') {
        const d = cisla(s.split('Která')[0]);
        const o = Number(p.odpoved.moznosti[p.odpoved.spravne].replace(/\s/g, ''));
        const zbytek = d.filter((x) => x !== o);
        // odlehlá hodnota je od ostatních aspoň trojnásobek jejich rozpětí daleko
        const vzd = Math.min(Math.abs(o - Math.max(...zbytek)), Math.abs(o - Math.min(...zbytek)));
        assert.ok(vzd >= 2 * rozpeti(zbytek), `${p.id}: ${o} není dost odlehlá (${d})`);
      }
      if (t === 'odhad') assert.ok(Number.isInteger(hodnota(p)) && hodnota(p) > 0, p.id);
    }
  }
});

test('každý typ se dá vygenerovat, test je složený z existujících typů, generátor je deterministický', () => {
  for (const u of [1, 2, 3] as Uroven[]) for (const [t] of TYPY[u]) for (let s = 1; s <= 40; s++) assert.equal(typ(generuj(u, s, { typ: t })), t);
  for (const t of SADY.median.test) assert.ok(TYPY[t.u].some(([n]) => n === t.typ), t.typ);
  assert.deepEqual(generuj(3, 7), generuj(3, 7));
  // u volby „jak se změní“ se objeví všechny tři odpovědi
  const smery = new Set<number>();
  for (let s = 1; s <= 200; s++) {
    const p = generuj(2, s, { typ: 'vliv' });
    if (p.odpoved.typ === 'volba') smery.add(p.odpoved.spravne);
  }
  assert.equal(smery.size, 3);
});
