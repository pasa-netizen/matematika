import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj } from './generator-mnohocleny.ts';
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
  if (o.typ === 'mnohoclen') return o.vyraz.replace(/\^\{(\d+)\}/g, '^$1');
  if (o.typ === 'hodnota') return o.hodnota.j === 1 ? String(o.hodnota.c) : `${o.hodnota.c}/${o.hodnota.j}`;
  if (o.typ === 'cislo') return String(o.hodnota);
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

/**
 * Nezávislý výpočet: výraz v LaTeXu převedený na JavaScript (bez knihovny mnohočlenů).
 * 3x^{2} → 3*x**2, \frac{6x}{2x} → ((6*x)/(2*x)), 2x(x + 1) → 2*x*(x+1).
 */
function jsHodnota(tex: string, h: Record<string, number>): number {
  // „: 2x^{2}“ znamená dělení celým jednočlenem (zápis u mnohočlenů)
  let s = tex
    .replace(/: (\S+)/g, '/($1)')
    .replace(/\\left|\\right/g, '')
    .replace(/\\\{|\[/g, '(')
    .replace(/\\\}|\]/g, ')')
    .replace(/\{,\}/g, '.')
    .replace(/\^\{(\d+)\}/g, '**$1');
  for (let i = 0; i < 5; i++) s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))');
  s = s.replace(/\\cdot/g, '*').replace(/:/g, '/').replace(/\s+/g, '');
  // násobení bez znaménka: 3a, ab, 2(, )(, a(, **2b
  s = s.replace(/([0-9a-z)])(?=[a-z(])/g, '$1*');
  // záporný základ mocniny se v JS musí závorkovat: -x**2 je -(x**2)
  s = s.replace(/(^|[(*/+-])-([a-z0-9.]+\*\*\d+)/g, '$1-($2)');
  const jmena = Object.keys(h);
  return new Function(...jmena, `return ${s};`)(...jmena.map((k) => h[k]));
}

const blizko = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(b));
const BODY = [
  { a: 1.3, b: -0.7, x: 1.7, y: -0.6, z: 0.9, m: 1.1, n: 2.3 },
  { a: -2.1, b: 1.9, x: -1.3, y: 2.2, z: -0.4, m: -0.8, n: 0.7 },
];

test('generátor mnohočlenů: postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí (${p.reseni.at(-1)!.reseni.zaverTex} × ${texSpravne(p)})`);
      let n = 0;
      for (const c of p.reseni) n += overPostup(c.reseni, p.id);
      if (!p.id.includes('-pojmy-') && !p.id.includes('-dlazdiceCti-')) assert.ok(n > 0, `${p.id}: v postupu není nic k ověření`);
      const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
      assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
      // typické chyby dostanou svou radu
      if (p.odpoved.typ === 'mnohoclen') for (const ch of p.odpoved.chyby ?? []) assert.equal(zkontrolujOdpoved(p.odpoved, ch.vyraz).zprava, ch.zprava, `${p.id}: ${ch.vyraz}`);
      const vse = p.zadaniTex + (p.slovni ?? '') + (p.zobrazeniTex ?? '') + (p.pokyn ?? '') + JSON.stringify(p.reseni);
      assert.ok(!/NaN|undefined|Infinity|null|\[object|\^\{1\}|\^1(?!\d)/.test(vse), `${p.id}: ${p.zadaniTex} ${p.slovni}`);
      assert.ok(!/\\[a-z]/.test((p.slovni ?? '').replace(/\$[^$]*\$/g, '') + (p.pokyn ?? '').replace(/\$[^$]*\$/g, '')), `${p.id}: LaTeX mimo $: ${p.slovni ?? p.pokyn}`);
    }
  }
});

test('generátor mnohočlenů: výsledky jsou nezávisle správně (dosazení v JS)', () => {
  let n = 0;
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1000; seed++) {
      const p = generuj(u, seed);
      const o = p.odpoved;
      if (p.dlazdice?.typ === 'skupiny' && p.dlazdice.skupiny.length === 1 && o.typ === 'mnohoclen') {
        const t = p.dlazdice.skupiny[0];
        for (const b of BODY) assert.ok(blizko(jsHodnota(o.tex, b), t.a * b.x ** 2 + t.b * b.x + t.c), `${p.id}: ${o.tex}`);
        n++;
        continue;
      }
      if (o.typ === 'mnohoclen' && p.zadaniTex) {
        for (const b of BODY) {
          const ocek = jsHodnota(p.zadaniTex, b);
          assert.ok(blizko(jsHodnota(o.tex, b), ocek), `${p.id}: ${p.zadaniTex} = ${o.tex}: ${jsHodnota(o.tex, b)} × ${ocek}`);
        }
        n++;
      } else if (o.typ === 'hodnota' && p.zobrazeniTex?.includes('\\text{pro }')) {
        const h: Record<string, number> = {};
        for (const m of p.zobrazeniTex.split('\\text{pro }')[1].matchAll(/([a-z]) = (-?\d+)/g)) h[m[1]] = Number(m[2]);
        assert.ok(blizko(o.hodnota.c / o.hodnota.j, jsHodnota(p.zadaniTex, h)), `${p.id}: ${p.zobrazeniTex}`);
        n++;
      }
    }
  }
  assert.ok(n > 2000, `ověřeno jen ${n}`);
});

test('generátor mnohočlenů: obdélník z dlaždic odpovídá zadání', () => {
  for (const [u, typ] of [
    [1, 'obdelnik'],
    [2, 'dvojclen'],
  ] as [Uroven, string][]) {
    for (let seed = 1; seed <= 200; seed++) {
      const p = generuj(u, seed, { typ });
      const d = p.dlazdice;
      if (!d) continue;
      if (d.typ !== 'obdelnik' || p.odpoved.typ !== 'mnohoclen') throw new Error(p.id);
      for (const b of BODY) assert.ok(blizko(jsHodnota(p.odpoved.tex, b), (d.radek.x * b.x + d.radek.c) * (d.sloupec.x * b.x + d.sloupec.c)), p.id);
    }
  }
});

test('generátor mnohočlenů: je deterministický a pestrý', () => {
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

test('kontrolní test mnohočlenů: každý typ existuje na své úrovni', () => {
  for (const t of SADY.mnohocleny.test) {
    for (let seed = 1; seed <= 40; seed++) {
      const p = generuj(t.u, seed, { typ: t.typ });
      assert.ok(p.id.includes(`-${t.typ!}-`), `úroveň ${t.u}, typ ${t.typ}: vygenerováno ${p.id}`);
    }
  }
});
