import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj } from './generator-poradi.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { prectiVyrazP } from './poradi.ts';
import type { ReseniZobrazeni } from './priklad.ts';
import { SADY } from './sady.ts';

/** všechny výpočty v krocích (i v textu mezi $…$ a v nadpisu) a v závěru platí */
function overPostup(r: ReseniZobrazeni, co: string, nadpis = '') {
  const vText = (s: string) => (s.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1));
  const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...vText(k.popis)]), ...vText(nadpis), r.zaverTex ?? ''];
  for (const t of texty) for (const k of zkontrolujTex(t)) assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo}`);
  assert.ok(zkontrolujTex((r.zaverTex ?? '').replace(/\\text\{[^}]*\}/g, '')).length > 0, `${co}: závěr ${r.zaverTex} nejde ověřit`);
}

/** Správná odpověď tak, jak by ji napsal žák. */
function napisOdpoved(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'hodnota') return o.hodnota.j === 1 ? String(o.hodnota.c) : `${o.hodnota.c}/${o.hodnota.j}`;
  if (o.typ === 'anoNe') return o.ano ? 'ano' : 'ne';
  if (o.typ === 'zavorky') {
    const reseni = o.tex.split(' = ')[0];
    return reseni.replace(/\\cdot/g, '*').replace(/\\left|\\right/g, '').replace(/\\\{/g, '{').replace(/\\\}/g, '}').replace(/\^\{(\d+)\}/g, '^$1').replace(/\{,\}/g, ',');
  }
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

test('generátor: postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí (${p.reseni.at(-1)!.reseni.zaverTex} × ${texSpravne(p)})`);
      for (const c of p.reseni) overPostup(c.reseni, p.id, c.nadpis);
      const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
      assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
      assert.ok(!/NaN|undefined|Infinity|null/.test(p.zadaniTex + (p.slovni ?? '') + (p.zobrazeniTex ?? '')), `${p.id}: ${p.zadaniTex} ${p.slovni}`);
      // desetinné číslo i zlomek se stejnou hodnotou jsou správně
      const o = p.odpoved;
      if (o.typ === 'hodnota' && o.tex.includes('{,}')) {
        assert.equal(zkontrolujOdpoved(o, o.tex.replace('{,}', ',').replace(/\\,/g, '')).stav, 'spravne', p.id);
      }
    }
  }
});

test('generátor: výsledek odpovídá zadání (nezávislý přepočet ověřovačem)', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 600; seed++) {
      const p = generuj(u, seed);
      if (p.odpoved.typ !== 'hodnota') continue;
      const k = zkontrolujTex(`${p.zadaniTex} = ${texSpravne(p)}`);
      assert.ok(k.length > 0 && k.every((x) => x.plati), `${p.id}: ${p.zadaniTex} ≠ ${texSpravne(p)}`);
    }
  }
});

test('generátor: rozumná čísla, deterministický a pestrý', () => {
  assert.deepEqual(generuj(2, 42), generuj(2, 42));
  for (const u of [1, 2, 3] as Uroven[]) {
    const zadani = new Set(Array.from({ length: 200 }, (_, i) => { const p = generuj(u, i + 1); return p.zadaniTex + (p.slovni ?? ''); }));
    assert.ok(zadani.size > 150, `úroveň ${u}: jen ${zadani.size} různých zadání`);
    for (let seed = 1; seed <= 400; seed++) {
      const p = generuj(u, seed);
      const o = p.odpoved;
      if (o.typ === 'hodnota') {
        if (!o.tex.includes('{,}')) assert.ok(o.hodnota.j <= 36, `${p.id}: výsledek ${o.tex}`);
        // na úrovni 1 se počítá jen s nezápornými čísly
        if (u === 1) assert.ok(o.hodnota.c >= 0, `${p.id}: ${o.tex}`);
      }
      // nejvýš 8 kroků
      assert.ok(p.reseni[0].reseni.kroky.length <= 9, `${p.id}: ${p.reseni[0].reseni.kroky.length} kroků`);
    }
  }
  let ano = 0;
  let ne = 0;
  for (let s = 1; s <= 300; s++) {
    const p = generuj(2, s, { typ: 'rovnost' });
    if (p.odpoved.typ === 'anoNe') p.odpoved.ano ? ano++ : ne++;
  }
  assert.ok(ano > 80 && ne > 80, `ano ${ano}, ne ${ne}`);
});

test('doplň závorky: bez závorek vyjde jiné číslo, zadání jde přečíst', () => {
  for (const u of [2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 300; seed++) {
      const p = generuj(u, seed, { typ: 'zavorky' });
      const o = p.odpoved;
      assert.equal(o.typ, 'zavorky');
      if (o.typ !== 'zavorky') continue;
      assert.doesNotThrow(() => prectiVyrazP(o.zadani));
      assert.equal(zkontrolujOdpoved(o, o.zadani).stav, 'spatne', `${p.id}: bez závorek by to platilo`);
    }
  }
});

test('kontrolní test: každý typ existuje na své úrovni', () => {
  for (const t of SADY.poradi.test) {
    for (let seed = 1; seed <= 40; seed++) {
      const p = generuj(t.u, seed, { typ: t.typ });
      assert.ok(p.id.includes(t.typ!), `úroveň ${t.u}, typ ${t.typ}: vygenerováno ${p.id}`);
    }
  }
});
