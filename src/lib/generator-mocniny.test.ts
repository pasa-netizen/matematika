import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj } from './generator-mocniny.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type Uroven } from './priklad.ts';
import { textD } from './desetinna.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import type { ReseniM } from './mocniny.ts';
import { SADY } from './sady.ts';

/** všechny výpočty v krocích (i v textu mezi $…$) a v závěru platí */
function overPostup(r: ReseniM, co: string) {
  const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex];
  for (const t of texty) for (const k of zkontrolujTex(t)) assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo}`);
  assert.ok(zkontrolujTex(r.zaverTex.replace(/\\text\{[^}]*\}/g, '')).length > 0 || r.zaverTex.includes('neexistuje'), `${co}: závěr ${r.zaverTex} nejde ověřit`);
}

/** Správná odpověď tak, jak by ji napsal žák. */
function napisOdpoved(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'cislo') return String(o.hodnota);
  if (o.typ === 'zlomek') return o.hodnota.j === 1 ? String(o.hodnota.c) : `${o.hodnota.c}/${o.hodnota.j}`;
  if (o.typ === 'desetinne') return textD(o.hodnota).replace('−', '-').replace(/ /g, '');
  if (o.typ === 'porovnani') return o.znak;
  if (o.typ === 'anoNe') return o.ano ? 'ano' : 'ne';
  if (o.typ === 'mezi') return `${o.a}; ${o.b}`;
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

test('generátor: postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí`);
      for (const c of p.reseni) overPostup(c.reseni as ReseniM, p.id);
      const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
      assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
      assert.ok(!/NaN|undefined|Infinity/.test(p.zadaniTex + (p.slovni ?? '') + (p.zobrazeniTex ?? '')), `${p.id}: ${p.zadaniTex} ${p.slovni}`);
      assert.ok(texSpravne(p).length > 0);
    }
  }
});

test('generátor: výsledek odpovídá zadání (nezávislý přepočet ověřovačem)', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 600; seed++) {
      const p = generuj(u, seed);
      const o = p.odpoved;
      if (o.typ !== 'cislo' && o.typ !== 'desetinne' && o.typ !== 'zlomek') continue;
      if (p.zobrazeniTex?.includes('doteq') || (o.typ === 'desetinne' && o.mist !== undefined)) continue; // odhad a zaokrouhlení ověřuje závěr postupu
      const k = zkontrolujTex(`${p.zadaniTex} = ${texSpravne(p)}`);
      assert.ok(k.length > 0 && k.every((x) => x.plati), `${p.id}: ${p.zadaniTex} ≠ ${texSpravne(p)}`);
    }
  }
});

test('generátor: je deterministický a pestrý', () => {
  assert.deepEqual(generuj(2, 42), generuj(2, 42));
  for (const u of [1, 2, 3] as Uroven[]) {
    const zadani = new Set(Array.from({ length: 200 }, (_, i) => { const p = generuj(u, i + 1); return p.zadaniTex + (p.slovni ?? ''); }));
    assert.ok(zadani.size > (u === 1 ? 100 : 140), `úroveň ${u}: jen ${zadani.size} různých zadání`);
  }
  // u rovnosti „platí?“ jsou zastoupené obě odpovědi
  let ano = 0;
  let ne = 0;
  for (let s = 1; s <= 300; s++) {
    const p = generuj(2, s, { typ: 'plati' });
    if (p.odpoved.typ === 'anoNe') p.odpoved.ano ? ano++ : ne++;
  }
  assert.ok(ano > 80 && ne > 80, `ano ${ano}, ne ${ne}`);
});

test('kontrolní test: každý typ existuje na své úrovni', () => {
  for (const t of SADY.mocniny.test) {
    for (let seed = 1; seed <= 40; seed++) {
      const p = generuj(t.u, seed, { typ: t.typ });
      assert.ok(p.id.includes(t.typ!), `úroveň ${t.u}, typ ${t.typ}: vygenerováno ${p.id}`);
    }
  }
});

test('kontrola „mezi kterými čísly“', () => {
  const o = { typ: 'mezi' as const, a: 7, b: 8 };
  assert.equal(zkontrolujOdpoved(o, '7; 8').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(o, '8, 7').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(o, '6; 7').stav, 'spatne');
  assert.equal(zkontrolujOdpoved(o, '7; 9').stav, 'spatne');
  assert.equal(zkontrolujOdpoved(o, '7').stav, 'neplatne');
});
