import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj } from './generator-racionalni.ts';
import { postupSediSOdpovedi, zkontrolujOdpoved, type Priklad, type Uroven } from './priklad.ts';
import { tex } from './zlomky.ts';
import { textD } from './desetinna.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import type { ReseniQ } from './racionalni.ts';
import { SADY } from './sady.ts';

/** všechny výpočty v krocích (i v textu mezi $…$) a v závěru platí */
function overPostupQ(r: ReseniQ, co: string) {
  const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex];
  for (const t of texty) for (const k of zkontrolujTex(t)) assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo}`);
  assert.ok(zkontrolujTex(r.zaverTex).length > 0, `${co}: závěr ${r.zaverTex} nejde ověřit`);
}

/** Správná odpověď tak, jak by ji napsal žák. */
function napisOdpoved(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'zlomek') return o.hodnota.j === 1 ? String(o.hodnota.c) : `${o.hodnota.c}/${o.hodnota.j}`;
  if (o.typ === 'desetinne') return textD(o.hodnota).replace('−', '-').replace(/ /g, '');
  if (o.typ === 'porovnani') return o.znak;
  if (o.typ === 'poradiQ') return o.hodnoty.map((z) => (z.j === 1 ? String(z.c) : `${z.c}/${z.j}`)).join('; ');
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

test('generátor: postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí`);
      for (const c of p.reseni) overPostupQ(c.reseni as ReseniQ, p.id);
      const r = p.reseni.at(-1)!.reseni as ReseniQ;
      // poslední řádek postupu vede k odpovědi
      if (p.odpoved.typ === 'zlomek') {
        const v = p.odpoved.hodnota;
        assert.ok(r.zaverTex.includes(`= ${tex(v)}`) || r.zaverTex.endsWith(`= ${tex(v, { smisene: true })}`), `${p.id}: ${r.zaverTex} × ${tex(v)}`);
        if (!p.slovni) assert.ok(Math.abs(v.c) <= 400 && v.j <= 200, `${p.id}: příliš velký výsledek ${tex(v)}`);
      }
      // správná odpověď projde kontrolou
      const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
      assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
      // slovní úloha má smysluplné zadání
      if (p.slovni) assert.ok(!/NaN|undefined/.test(p.slovni), `${p.id}: ${p.slovni}`);
      assert.ok(!/NaN|undefined/.test(p.zadaniTex), `${p.id}: ${p.zadaniTex}`);
    }
  }
});

test('generátor: je deterministický a pestrý', () => {
  assert.deepEqual(generuj(2, 42), generuj(2, 42));
  for (const u of [1, 2, 3] as Uroven[]) {
    const zadani = new Set(Array.from({ length: 200 }, (_, i) => generuj(u, i + 1).zadaniTex));
    assert.ok(zadani.size > 150, `úroveň ${u}: jen ${zadani.size} různých zadání`);
  }
  // většina příkladů obsahuje záporné číslo
  let zap = 0;
  for (let s = 1; s <= 300; s++) if (generuj(2, s).zadaniTex.includes('-')) zap++;
  assert.ok(zap > 200, `jen ${zap} příkladů se záporným číslem`);
});

test('kontrolní test: každý typ existuje na své úrovni', () => {
  for (const t of SADY.racionalni.test) {
    for (let seed = 1; seed <= 40; seed++) {
      const p = generuj(t.u, seed, { typ: t.typ });
      assert.ok(p.id.includes(t.typ!), `úroveň ${t.u}, typ ${t.typ}: vygenerováno ${p.id}`);
    }
  }
});

test('kontrola seřazení: hodnota i pořadí', () => {
  const o = { typ: 'poradiQ' as const, hodnoty: [{ c: -3, j: 4 }, { c: -7, j: 10 }, { c: 1, j: 3 }] };
  assert.equal(zkontrolujOdpoved(o, '-3/4; -0,7; 1/3').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(o, '-0,75; -7/10; 1/3').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(o, '-0,7; -3/4; 1/3').stav, 'spatne');
  assert.equal(zkontrolujOdpoved(o, '-3/4, -0,7, 1/3').stav, 'neplatne');
  assert.equal(zkontrolujOdpoved(o, '-3/4; 1/3').stav, 'spatne');
});
