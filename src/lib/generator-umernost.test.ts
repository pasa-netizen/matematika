import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj } from './generator-umernost.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type ReseniZobrazeni, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { prectiCislo, textR } from './mocniny-deseti.ts';
import { SADY } from './sady.ts';

/** všechny výpočty v krocích (i v textu mezi $…$) a v závěru platí */
function overPostup(r: ReseniZobrazeni, co: string): number {
  const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex ?? ''];
  let n = 0;
  for (const t of texty) {
    for (const k of zkontrolujTex(t)) {
      assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
      n++;
    }
  }
  return n;
}

/** Správná odpověď tak, jak by ji napsal žák. */
function napisOdpoved(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'volba') return String(o.spravne);
  if (o.typ === 'hodnoty') return o.hodnoty.map((h) => textR(prectiCislo(h)!)).join('; ');
  if (o.typ === 'velicina') return textR(prectiCislo(o.hodnota)!);
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

/** čísla ze slovního zadání (mezery v tisících, desetinná čárka) */
const cislaZTextu = (s: string) => (s.replace(/(\d) (?=\d{3})/g, '$1').match(/\d+(?:,\d+)?/g) ?? []).map((x) => Number(x.replace(',', '.')));

test('generátor úměrnosti: postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí (${p.reseni.at(-1)!.reseni.zaverTex} × ${texSpravne(p)})`);
      let n = 0;
      for (const c of p.reseni) n += overPostup(c.reseni, p.id);
      for (const c of p.reseni) if (c.nadpis) for (const m of c.nadpis.match(/\$[^$]+\$/g) ?? []) for (const k of zkontrolujTex(m.slice(1, -1))) assert.ok(k.plati, `${p.id}: úvaha ${m}`);
      assert.ok(n > 0, `${p.id}: v postupu není nic k ověření`);
      const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
      assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
      const vse = p.zadaniTex + (p.slovni ?? '') + (p.zobrazeniTex ?? '') + (p.pokyn ?? '') + JSON.stringify(p.reseni, (_k, v) => (typeof v === 'bigint' ? String(v) : v));
      assert.ok(!/NaN|undefined|Infinity|null/.test(vse), `${p.id}: ${p.zadaniTex} ${p.slovni}`);
    }
  }
});

test('generátor úměrnosti: odpovědi jsou nezávisle správně', () => {
  for (const typ of ['prima', 'neprima']) {
    for (let seed = 1; seed <= 400; seed++) {
      const p = generuj(1, seed, { typ });
      const [a1, b1, a2] = cislaZTextu(p.slovni!);
      const o = p.odpoved;
      if (o.typ !== 'velicina') throw new Error(`${p.id}: čekám veličinu`);
      // přímá: x = b1 · a2 / a1, nepřímá: x = b1 · a1 / a2 (koně: „vystačí 12 koním na 10 dní“ má stejné pořadí)
      const x = typ === 'prima' ? (b1 * a2) / a1 : (b1 * a1) / a2;
      assert.ok(Math.abs(Number(o.hodnota) - x) < 1e-9, `${p.id}: ${p.slovni} → ${o.hodnota}, čekám ${x}`);
    }
  }
  // složená trojčlenka: čísla jsou v zadání v pořadí a1, b1, c1, a2, b2
  for (let seed = 1; seed <= 400; seed++) {
    const p = generuj(3, seed, { typ: 'slozena' });
    const [a1, b1, c1, a2, b2] = cislaZTextu(p.slovni!);
    const obe = p.slovni!.includes('garáž') ? (c1 * a1 * b1) / (a2 * b2) : (c1 * a2 * b2) / (a1 * b1);
    const o = p.odpoved;
    assert.ok(o.typ === 'velicina' && Math.abs(Number(o.hodnota) - obe) < 1e-9, `${p.id}: ${p.slovni} → ${o.typ === 'velicina' ? o.hodnota : ''}, čekám ${obe}`);
  }
  // graf: hledané y odpovídá koeficientu z vyznačeného bodu
  for (let seed = 1; seed <= 300; seed++) {
    const p = generuj(2, seed, { typ: 'graf' });
    const g = p.graf!;
    const [x0, y0] = g.body![0];
    assert.ok(Math.abs((g.druh === 'prima' ? y0 / x0 : x0 * y0) - g.k) < 1e-9, p.id);
    const xq = Number(p.slovni!.match(/x = (\d+)/)![1]);
    const o = p.odpoved;
    if (o.typ !== 'hodnoty') throw new Error(`${p.id}: čekám hodnoty`);
    const y = g.druh === 'prima' ? g.k * xq : g.k / xq;
    assert.ok(Math.abs(Number(o.hodnoty[0]) - y) < 1e-9, `${p.id}: ${o.hodnoty} × ${y}`);
    // bod leží na mřížce, aby šel přečíst
    assert.ok(Number.isInteger(x0 / (g.krokX ?? 1)) && Number.isInteger(y0 / (g.krokY ?? 1)), `${p.id}: bod [${x0}; ${y0}] není na mřížce`);
    assert.ok(x0 <= g.xMax && y0 <= g.yMax, p.id);
  }
});

test('generátor úměrnosti: kontrola odpovědí', () => {
  let volby = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const p = generuj(1, seed, { typ: 'rozpoznej' });
    const o = p.odpoved;
    if (o.typ !== 'volba') continue;
    assert.equal(zkontrolujOdpoved(o, String((o.spravne + 1) % 3)).stav, 'spatne');
    assert.equal(zkontrolujOdpoved(o, '').stav, 'neplatne');
    volby++;
  }
  assert.ok(volby === 200);
  // všechny tři možnosti se objevují
  const druhy = new Set(Array.from({ length: 200 }, (_, i) => { const o = generuj(2, i + 1, { typ: 'rozpoznejTab' }).odpoved; return o.typ === 'volba' ? o.spravne : -1; }));
  assert.deepEqual([...druhy].sort(), [0, 1, 2]);
});

test('generátor úměrnosti: je deterministický a pestrý', () => {
  assert.deepEqual(generuj(2, 42), generuj(2, 42));
  for (const u of [1, 2, 3] as Uroven[]) {
    const zadani = new Set(Array.from({ length: 200 }, (_, i) => { const p = generuj(u, i + 1); return p.zadaniTex + (p.slovni ?? '') + (p.zobrazeniTex ?? '') + (p.pokyn ?? ''); }));
    assert.ok(zadani.size > 150, `úroveň ${u}: jen ${zadani.size} různých zadání`);
  }
});

test('kontrolní test úměrnosti: každý typ existuje na své úrovni', () => {
  for (const t of SADY.umernost.test) {
    for (let seed = 1; seed <= 40; seed++) {
      const p = generuj(t.u, seed, { typ: t.typ });
      assert.ok(p.id.includes(`-${t.typ!}-`), `úroveň ${t.u}, typ ${t.typ}: vygenerováno ${p.id}`);
    }
  }
});
