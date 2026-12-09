import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, TROJICE } from './generator-pythagoras.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { SADY } from './sady.ts';

/** všechny výpočty v krocích (i v textu mezi $…$) platí */
function overPostup(p: Priklad) {
  let pocet = 0;
  for (const c of p.reseni) {
    const r = c.reseni;
    const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex ?? ''];
    for (const t of texty) {
      for (const k of zkontrolujTex(t)) {
        assert.ok(k.plati, `${p.id}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo}`);
        pocet++;
      }
    }
  }
  assert.ok(pocet >= 1, `${p.id}: nic se neověřilo`);
}

/** Správná odpověď tak, jak by ji napsal žák. */
function napisOdpoved(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'velicina') return o.hodnota.replace('.', ',');
  if (o.typ === 'anoNe') return o.ano ? 'ano' : 'ne';
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

test('trojice jsou pythagorejské', () => {
  for (const [a, b, c] of TROJICE) assert.equal(a * a + b * b, c * c);
});

test('generátor: postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí`);
      overPostup(p);
      const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
      assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
      if (p.odpoved.typ === 'velicina') {
        assert.equal(zkontrolujOdpoved(p.odpoved, `${napisOdpoved(p)} ${p.jednotka}`).stav, 'spravne', `${p.id}: s jednotkou`);
        assert.ok(p.jednotka, `${p.id}: chybí jednotka u políčka`);
      }
      const text = p.zadaniTex + (p.slovni ?? '') + (p.zobrazeniTex ?? '') + (p.pokyn ?? '') + JSON.stringify(p.obrazek ?? {});
      assert.ok(!/NaN|undefined|Infinity|null/.test(text), `${p.id}: ${text}`);
      assert.ok(texSpravne(p).length > 0);
      if (p.slovni) assert.equal((p.slovni.match(/\$/g) ?? []).length % 2, 0, `${p.id}: lichý počet $`);
    }
  }
});

test('generátor: výsledek odpovídá zadání (nezávislý přepočet)', () => {
  for (const u of [1, 2] as Uroven[]) {
    for (let seed = 1; seed <= 600; seed++) {
      const p = generuj(u, seed);
      const o = p.odpoved;
      const z = p.zobrazeniTex ?? '';
      const cisla = [...z.matchAll(/([a-z]|S_[abc]) = (\d+(?:\{,\}\d+)?)/g)].map((m) => [m[1], Number(m[2].replace('{,}', '.'))] as const);
      const v = Object.fromEntries(cisla);
      if (o.typ === 'velicina' && 'a' in v && 'b' in v) {
        const c = Math.hypot(v.a, v.b);
        assert.ok(Math.abs(c - Number(o.hodnota)) <= 0.051, `${p.id}: ${z} → ${o.hodnota}, přesně ${c}`);
      } else if (o.typ === 'velicina' && 'c' in v && 'b' in v) {
        const a = Math.sqrt(v.c ** 2 - v.b ** 2);
        assert.ok(Math.abs(a - Number(o.hodnota)) <= 0.051, `${p.id}: ${z} → ${o.hodnota}, přesně ${a}`);
      } else if (o.typ === 'anoNe') {
        const s = [...z.matchAll(/(\d+(?:\{,\}\d+)?)\\ /g)].map((m) => Number(m[1].replace('{,}', '.'))).sort((x, y) => x - y);
        assert.equal(Math.abs(s[0] ** 2 + s[1] ** 2 - s[2] ** 2) < 1e-9, o.ano, `${p.id}: ${z}`);
      }
    }
  }
});

test('generátor: je deterministický a pestrý', () => {
  assert.deepEqual(generuj(2, 42), generuj(2, 42));
  for (const u of [1, 2, 3] as Uroven[]) {
    const zadani = new Set(Array.from({ length: 200 }, (_, i) => { const p = generuj(u, i + 1); return (p.zobrazeniTex ?? '') + (p.slovni ?? ''); }));
    assert.ok(zadani.size > 120, `úroveň ${u}: jen ${zadani.size} různých zadání`);
  }
  let ano = 0;
  let ne = 0;
  for (let s = 1; s <= 300; s++) {
    const p = generuj(2, s, { typ: 'pravouhly' });
    if (p.odpoved.typ === 'anoNe') p.odpoved.ano ? ano++ : ne++;
  }
  assert.ok(ano > 100 && ne > 100, `ano ${ano}, ne ${ne}`);
});

test('kontrolní test: každý typ existuje na své úrovni', () => {
  for (const t of SADY.pythagoras.test) {
    for (let seed = 1; seed <= 40; seed++) {
      const p = generuj(t.u, seed, { typ: t.typ });
      assert.ok(p.id.includes(t.typ!), `úroveň ${t.u}, typ ${t.typ}: vygenerováno ${p.id}`);
    }
  }
});
