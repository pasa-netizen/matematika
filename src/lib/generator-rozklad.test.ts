import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj } from './generator-rozklad.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type ReseniZobrazeni, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { SADY } from './sady.ts';

/** všechny výpočty v krocích (i v textu mezi $…$) a v závěru platí, i rovnosti mnohočlenů */
function overPostup(r: ReseniZobrazeni, co: string): number {
  const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex ?? ''];
  let n = 0;
  for (const t of texty) {
    for (const k of zkontrolujTex(t, { promenne: true })) {
      assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
      n++;
    }
  }
  return n;
}

/** Správná odpověď tak, jak by ji napsal žák. */
function napisOdpoved(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'mnohoclen' || o.typ === 'soucin') return o.vyraz.replace(/\^\{(\d+)\}/g, '^$1');
  if (o.typ === 'cislo') return String(o.hodnota);
  if (o.typ === 'anoNe') return o.ano ? 'ano' : 'ne';
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

/**
 * Nezávislý výpočet: výraz v LaTeXu převedený na JavaScript (bez knihovny mnohočlenů).
 * 3x^{2} → 3*x**2, 2(x + 3)(x - 3) → 2*(x+3)*(x-3), -(a - 3)^{2} → -1*(a-3)**2.
 */
function jsHodnota(tex: string, h: Record<string, number>): number {
  let s = tex.replace(/\\left|\\right/g, '').replace(/\^\{(\d+)\}/g, '**$1');
  s = s.replace(/\\cdot/g, '*').replace(/\\,/g, '').replace(/\s+/g, '');
  // násobení bez znaménka: 3a, ab, 2(, )(, a(, )x
  s = s.replace(/([0-9a-z)])(?=[a-z(])/g, '$1*');
  // záporný základ mocniny se v JS musí závorkovat: -x**2 je -(x**2)
  s = s.replace(/(^|[(*/+-])-([a-z0-9.]+\*\*\d+)/g, '$1-($2)');
  s = s.replace(/(^|[(*/+-])-\(/g, '$1-1*(');
  const jmena = Object.keys(h);
  return new Function(...jmena, `return ${s};`)(...jmena.map((k) => h[k]));
}

const blizko = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(b));
const BODY = [
  { a: 1.3, b: -0.7, c: 0.4, d: 2.1, k: -1.6, m: 1.1, n: 2.3, p: -0.9, q: 0.6, r: 1.7, s: -1.2, t: 0.8, x: 1.7, y: -0.6, z: 0.9 },
  { a: -2.1, b: 1.9, c: -0.5, d: 0.3, k: 1.4, m: -0.8, n: 0.7, p: 1.5, q: -1.1, r: -0.6, s: 2.2, t: -1.3, x: -1.3, y: 2.2, z: -0.4 },
];

test('generátor rozkladu: postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí (${p.reseni.at(-1)!.reseni.zaverTex} × ${texSpravne(p)})`);
      let n = 0;
      for (const c of p.reseni) n += overPostup(c.reseni, p.id);
      if (!p.id.includes('-lze-')) assert.ok(n > 0, `${p.id}: v postupu není nic k ověření`);
      const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
      assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
      // typické chyby dostanou svou radu
      if (p.odpoved.typ === 'mnohoclen' || p.odpoved.typ === 'soucin') {
        for (const ch of p.odpoved.chyby ?? []) assert.equal(zkontrolujOdpoved(p.odpoved, ch.vyraz).zprava, ch.zprava, `${p.id}: ${ch.vyraz}`);
      }
      const vse = p.zadaniTex + (p.slovni ?? '') + (p.zobrazeniTex ?? '') + (p.pokyn ?? '') + JSON.stringify(p.reseni);
      assert.ok(!/NaN|undefined|Infinity|null|\[object|\^\{1\}|\^1(?!\d)|\+ -|- -|\{-0\}/.test(vse), `${p.id}: ${p.zadaniTex} ${p.slovni}`);
      assert.ok(!/\\[a-z]/.test((p.slovni ?? '').replace(/\$[^$]*\$/g, '') + (p.pokyn ?? '').replace(/\$[^$]*\$/g, '')), `${p.id}: LaTeX mimo $: ${p.slovni ?? p.pokyn}`);
    }
  }
});

test('generátor rozkladu: výsledky jsou nezávisle správně (dosazení v JS)', () => {
  let n = 0;
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1000; seed++) {
      const p = generuj(u, seed);
      const o = p.odpoved;
      if (o.typ === 'soucin' || (o.typ === 'mnohoclen' && !p.id.includes('-dopln-'))) {
        for (const b of BODY) {
          const ocek = jsHodnota(p.zadaniTex, b);
          assert.ok(blizko(jsHodnota(o.tex, b), ocek), `${p.id}: ${p.zadaniTex} = ${o.tex}: ${jsHodnota(o.tex, b)} × ${ocek}`);
        }
        n++;
      } else if (o.typ === 'mnohoclen') {
        // doplnění: zadání = činitel · (odpověď)
        const [, pravo] = p.zobrazeniTex!.split(' = ');
        const cin = pravo.replace(/\s*\\cdot\s*\(\\;\?\\;\)$|\(\\;\?\\;\)$/, '');
        for (const b of BODY) assert.ok(blizko(jsHodnota(`${cin}(${o.tex})`, b), jsHodnota(p.zadaniTex, b)), `${p.id}: ${p.zobrazeniTex} → ${o.tex}`);
        n++;
      } else if (o.typ === 'cislo') {
        assert.equal(jsHodnota(p.zadaniTex, {}), o.hodnota, p.id);
        n++;
      }
    }
  }
  assert.ok(n > 2500, `ověřeno jen ${n}`);
});

test('generátor rozkladu: dlaždice odpovídají zadání', () => {
  for (const [u, typ] of [
    [1, 'dlazdice'],
    [1, 'ctverecDlazdice'],
    [2, 'umocni'],
    [2, 'rozdil'],
    [2, 'ctverec'],
  ] as [Uroven, string][]) {
    let s = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const p = generuj(u, seed, { typ });
      const d = p.dlazdice;
      if (!d) continue;
      s++;
      if (d.typ !== 'obdelnik') throw new Error(p.id);
      for (const b of BODY) assert.ok(blizko(jsHodnota(p.zadaniTex, b), (d.radek.x * b.x + d.radek.c) * (d.sloupec.x * b.x + d.sloupec.c)), `${p.id}: ${p.zadaniTex}`);
    }
    assert.ok(s > 3, `${typ}: dlaždice jen ${s}×`);
  }
});

test('generátor rozkladu: je deterministický a pestrý', () => {
  assert.deepEqual(generuj(2, 42), generuj(2, 42));
  for (const u of [1, 2, 3] as Uroven[]) {
    const zadani = new Set(
      Array.from({ length: 200 }, (_, i) => {
        const p = generuj(u, i + 1);
        return (p.zobrazeniTex ?? p.zadaniTex) + (p.slovni ?? '') + (p.pokyn ?? '') + JSON.stringify(p.dlazdice ?? '');
      }),
    );
    assert.ok(zadani.size > 150, `úroveň ${u}: jen ${zadani.size} různých zadání`);
  }
});

test('generátor rozkladu: „jde to podle vzorce?“ má obě odpovědi', () => {
  const ano = new Set<boolean>();
  for (let seed = 1; seed <= 100; seed++) {
    const o = generuj(3, seed, { typ: 'lze' }).odpoved;
    if (o.typ === 'anoNe') ano.add(o.ano);
  }
  assert.deepEqual([...ano].sort(), [false, true]);
});

test('kontrolní test rozkladu: každý typ existuje na své úrovni', () => {
  for (const t of SADY.rozklad.test) {
    for (let seed = 1; seed <= 40; seed++) {
      const p = generuj(t.u, seed, { typ: t.typ });
      assert.ok(p.id.includes(`-${t.typ!}-`), `úroveň ${t.u}, typ ${t.typ}: vygenerováno ${p.id}`);
    }
  }
});
