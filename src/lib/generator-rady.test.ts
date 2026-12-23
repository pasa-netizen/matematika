import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, POCET_SLOVNICH, slovniUloha, TVRZENI_R, TYPY } from './generator-rady.ts';
import { json, overPriklad } from './overeni-prikladu.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { zkontrolujOdpoved, type Priklad, type Uroven } from './priklad.ts';

const U: Uroven[] = [1, 2, 3];
const cisla = (t: string) => (t.replace(/−/g, '-').replace(/(\d)[\u00a0\u202f](?=\d{3})/g, '$1').match(/-?\d+/g) ?? []).map(Number);
const hodnoty = (p: Priklad) => (p.odpoved.typ === 'hodnoty' ? p.odpoved.hodnoty.map(Number) : []);

test('postupy platí, vedou k odpovědi a rady fungují', () => {
  for (const u of U)
    for (let seed = 1; seed <= 1200; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      overPriklad(p);
      // věta zadání končí tečkou, otazníkem nebo třemi tečkami, ne „… .“
      assert.match(p.slovni!, /[.?…]$/, p.slovni);
      assert.doesNotMatch(p.slovni!, /…\./, p.slovni);
    }
});

test('všechny typy se generují a jsou deterministické', () => {
  for (const u of U) {
    const videne = new Set<string>();
    for (let seed = 1; seed <= 700; seed++) videne.add(generuj(u, seed).id.split('-')[1]);
    assert.deepEqual([...videne].sort(), [...TYPY[u]].sort());
    for (const t of TYPY[u]) {
      assert.equal(json(generuj(u, 42, { typ: t })), json(generuj(u, 42, { typ: t })));
      for (let seed = 1; seed <= 150; seed++) overPriklad(generuj(u, seed, { typ: t }));
    }
  }
});

test('slovní úlohy a tvrzení', () => {
  for (let i = 0; i < POCET_SLOVNICH; i++) for (let seed = 1; seed <= 150; seed++) overPriklad(slovniUloha(i, seed));
  for (const [t, , proc] of TVRZENI_R) for (const m of `${t} ${proc}`.match(/\$[^$]+\$/g) ?? []) for (const k of zkontrolujTex(m.slice(1, -1))) assert.ok(k.plati, m);
  assert.ok(TVRZENI_R.filter((x) => x[1]).length >= 5 && TVRZENI_R.filter((x) => !x[1]).length >= 5);
});

test('další členy: nezávislá kontrola rozdílů, podílů a předpisů', () => {
  const D = (x: number[]) => x.slice(1).map((y, i) => y - x[i]);
  const st = (x: number[]) => new Set(x).size === 1;
  for (const [u, typ] of [[1, 'dalsi1'], [2, 'dalsi2'], [3, 'dalsi3']] as [Uroven, string][])
    for (let seed = 1; seed <= 500; seed++) {
      const p = generuj(u, seed, { typ });
      const znam = cisla(p.slovni!.split('řady ')[1]);
      const x = [...znam, ...hodnoty(p)];
      assert.equal(x.length, znam.length + 2);
      const podily = x.slice(1).map((y, i) => y / x[i]);
      const d = D(x);
      const ok =
        st(d) || // stálý rozdíl
        podily.every((q) => Math.abs(q - podily[0]) < 1e-9) ||
        (st(D(d)) && znam.length >= 4) || // druhá mocnina
        (st(D(D(d))) && D(D(d))[0] === 6) || // třetí mocnina
        x.every((y, i) => i < 2 || y === x[i - 1] + x[i - 2]) ||
        d.every((y, i) => i === 0 || y / d[i - 1] === d[1] / d[0]);
      assert.ok(ok, p.slovni + ' → ' + hodnoty(p).join('; '));
    }
});

test('posuď řadu, vetřelec, daleký člen a poslední číslice nezávisle', () => {
  for (let seed = 1; seed <= 300; seed++) {
    let p = generuj(3, seed, { typ: 'cislice' });
    const [z, n] = cisla(p.slovni!);
    let c = 1;
    for (let i = 0; i < n; i++) c = (c * z) % 10;
    assert.deepEqual(hodnoty(p), [c], p.slovni);
    p = generuj(3, seed, { typ: 'vetrelec' });
    const x = cisla(p.slovni!);
    assert.ok(x.includes(hodnoty(p)[0]) && hodnoty(p)[0] !== hodnoty(p)[1], p.slovni);
    p = generuj(3, seed, { typ: 'clen' });
    // Lagrangeova interpolace prvními třemi členy
    const [m, a, b, e] = cisla(p.slovni!);
    const v = (a * (m - 2) * (m - 3)) / 2 - b * (m - 1) * (m - 3) + (e * (m - 1) * (m - 2)) / 2;
    assert.deepEqual(hodnoty(p), [v], p.slovni);
  }
});

test('odpovědi žáka: oddělovače, pořadí a počet čísel', () => {
  const p = generuj(2, 5, { typ: 'dalsi2' });
  const [a, b] = hodnoty(p);
  for (const s of [`${a}; ${b}`, `${a};${b}`, `${a}, ${b}`]) assert.equal(zkontrolujOdpoved(p.odpoved, s).stav, 'spravne', s);
  assert.match(zkontrolujOdpoved(p.odpoved, `${b}; ${a}`).zprava, /jiném pořadí/);
  assert.match(zkontrolujOdpoved(p.odpoved, `${a}`).zprava, /má být 2/);
  assert.equal(zkontrolujOdpoved(p.odpoved, 'nevím').stav, 'neplatne');
});
