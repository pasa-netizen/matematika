import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, POCET_SLOVNICH, POJMY, slovniUloha, TVRZENI_F, TYPY } from './generator-finance.ts';
import { json, overPriklad } from './overeni-prikladu.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { zkontrolujOdpoved, type Priklad, type Uroven } from './priklad.ts';

const U: Uroven[] = [1, 2, 3];
const cisla = (t: string) => (t.replace(/\u00a0/g, ' ').match(/\d[\d ]*(,\d+)?/g) ?? []).map((x) => Number(x.replace(/\s/g, '').replace(',', '.')));

test('postupy platí, vedou k odpovědi a rady fungují', () => {
  for (const u of U)
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      overPriklad(p);
      if (p.odpoved.typ === 'velicina') {
        // na celé koruny, nejvýš na haléře; odpověď i s jednotkou
        assert.ok(/^\d+(\.\d{1,2})?$/.test(p.odpoved.hodnota), `${p.id}: ${p.odpoved.hodnota}`);
        assert.equal(zkontrolujOdpoved(p.odpoved, `${p.odpoved.hodnota.replace('.', ',')} ${p.odpoved.jednotka}`).stav, 'spravne', p.id);
      }
    }
});

test('všechny typy se generují a jsou deterministické', () => {
  for (const u of U) {
    const videne = new Set<string>();
    for (let seed = 1; seed <= 900; seed++) videne.add(generuj(u, seed).id.split('-')[1]);
    assert.deepEqual([...videne].sort(), [...TYPY[u]].sort());
    for (const t of TYPY[u]) {
      assert.equal(json(generuj(u, 42, { typ: t })), json(generuj(u, 42, { typ: t })));
      for (let seed = 1; seed <= 150; seed++) overPriklad(generuj(u, seed, { typ: t }));
    }
  }
});

test('slovní úlohy, pojmy a tvrzení', () => {
  for (let i = 0; i < POCET_SLOVNICH; i++) for (let seed = 1; seed <= 200; seed++) overPriklad(slovniUloha(i, seed));
  for (const [t, , proc] of TVRZENI_F) for (const m of `${t} ${proc}`.match(/\$[^$]+\$/g) ?? []) for (const k of zkontrolujTex(m.slice(1, -1))) assert.ok(k.plati, m);
  assert.ok(TVRZENI_F.filter((x) => x[1]).length >= 5 && TVRZENI_F.filter((x) => !x[1]).length >= 5);
  for (const [, ok, ne] of POJMY) assert.ok(!ne.includes(ok) && ne.length === 3);
});

const hodnota = (p: Priklad) => (p.odpoved.typ === 'velicina' ? Number(p.odpoved.hodnota) : NaN);

test('nezávislý přepočet z textu zadání', () => {
  for (let seed = 1; seed <= 400; seed++) {
    let p = generuj(1, seed, { typ: 'rok' });
    let c = cisla(p.slovni!);
    assert.equal(hodnota(p), (c[0] * c[1]) / 100, p.slovni);
    p = generuj(2, seed, { typ: 'celkem' });
    c = cisla(p.slovni!);
    assert.ok(Math.abs(hodnota(p) - c[0] * (1 + (c[2] / 100) * (c[1] / (p.slovni!.includes('měsíc') ? 12 : 360)))) < 1e-6, p.slovni);
    p = generuj(3, seed, { typ: 'naCizi' });
    c = cisla(p.slovni!);
    if (p.diagram?.druh !== 'tabulka') throw new Error();
    const [, mn, , prodej] = p.diagram.radky[0].map((x) => Number(x.replace(',', '.')));
    assert.ok(Math.abs(hodnota(p) - (c[0] / prodej) * mn) < 1e-6, p.slovni);
  }
});

test('kurzovní lístek: nákup je levnější než prodej', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const p = generuj(2, seed, { typ: 'listek' });
    if (p.diagram?.druh !== 'tabulka') throw new Error();
    assert.equal(p.diagram.radky.length, 3);
    for (const x of p.diagram.radky) assert.ok(Number(x[2].replace(',', '.')) < Number(x[3].replace(',', '.')), p.id);
  }
});
