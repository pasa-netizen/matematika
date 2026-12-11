import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj } from './generator-vyrazy.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type ReseniZobrazeni, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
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
  if (o.typ === 'hodnota') return o.hodnota.j === 1 ? String(o.hodnota.c) : `${o.hodnota.c}/${o.hodnota.j}`;
  if (o.typ === 'cislo') return String(o.hodnota);
  if (o.typ === 'vyraz') return o.vyraz.replace(/\s+/g, '');
  if (o.typ === 'hodnoty') return o.hodnoty.map((x) => x.replace('.', ',')).join('; ');
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

/**
 * Nezávislý výpočet: výraz v LaTeXu převedený na JavaScript (bez knihovny výrazů).
 * 3a + 5 → 3*a+5, -2x^{2} → -2*x**2, \frac{a + b}{2} → ((a + b)/(2)).
 */
function jsHodnota(tex: string, hodnoty: Record<string, number>): number {
  let s = tex.replace(/\\left|\\right/g, '').replace(/\{,\}/g, '.');
  for (let i = 0; i < 5; i++) s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))');
  s = s
    .replace(/\\cdot/g, '*')
    .replace(/:/g, '/')
    .replace(/\^\{(\d+)\}/g, '**$1')
    .replace(/\s+/g, '');
  // násobení bez znaménka: 3a, ab, 2(, )(, a(
  s = s.replace(/([0-9a-z)])(?=[a-z(])/g, '$1*');
  // záporný základ mocniny se v JS musí závorkovat: -x**2 je -(x**2)
  s = s.replace(/(^|[(*/+-])-([a-z0-9.]+\*\*\d)/g, '$1-($2)');
  const jmena = Object.keys(hodnoty);
  return new Function(...jmena, `return ${s};`)(...jmena.map((k) => hodnoty[k]));
}

/** Hodnoty proměnných ze zobrazení „… \text{pro } x = -3,\ y = \frac{1}{2}“. */
function hodnotyZeZadani(t: string): Record<string, number> {
  const out: Record<string, number> = {};
  const cast = t.split('\\text{pro }')[1];
  for (const m of cast.matchAll(/([a-z]) = (-?)(?:\\frac\{(\d+)\}\{(\d+)\}|(\d+(?:\{,\}\d+)?))/g)) {
    const v = m[3] ? Number(m[3]) / Number(m[4]) : Number(m[5].replace('{,}', '.'));
    out[m[1]] = m[2] ? -v : v;
  }
  return out;
}

const blizko = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));

test('generátor výrazů: postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí (${p.reseni.at(-1)!.reseni.zaverTex} × ${texSpravne(p)})`);
      let n = 0;
      for (const c of p.reseni) n += overPostup(c.reseni, p.id);
      assert.ok(n > 0, `${p.id}: v postupu není nic k ověření`);
      const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
      assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
      const vse = p.zadaniTex + (p.slovni ?? '') + (p.zobrazeniTex ?? '') + (p.pokyn ?? '') + JSON.stringify(p.reseni);
      assert.ok(!/NaN|undefined|Infinity|null|\[object/.test(vse), `${p.id}: ${p.zadaniTex} ${p.slovni}`);
      assert.ok(!/\\[a-z]/.test((p.slovni ?? '').replace(/\$[^$]*\$/g, '') + (p.pokyn ?? '')), `${p.id}: LaTeX mimo $: ${p.slovni ?? p.pokyn}`);
      // proměnné v textu zadání jsou vždy v matematice (kurzívou)
      assert.ok(!/(čísla|číslu|než|čísel [\d]+ a) (?![aikosuvz] )[a-z](?=[ .,?]|$)/.test((p.slovni ?? '').replace(/\$[^$]*\$/g, '$')), `${p.id}: proměnná mimo $: ${p.slovni}`);
    }
  }
});

test('generátor výrazů: hodnoty výrazů jsou nezávisle správně', () => {
  let n = 0;
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 400; seed++) {
      const p = generuj(u, seed, { typ: `hodnota${u}` });
      const o = p.odpoved;
      if (o.typ !== 'hodnota') throw new Error(p.id);
      const ocek = jsHodnota(p.zadaniTex, hodnotyZeZadani(p.zobrazeniTex!));
      assert.ok(blizko(o.hodnota.c / o.hodnota.j, ocek), `${p.id}: ${p.zobrazeniTex} → ${o.hodnota.c}/${o.hodnota.j}, JS ${ocek}`);
      n++;
    }
  }
  // tabulka: každý sloupec zvlášť
  for (let seed = 1; seed <= 300; seed++) {
    const p = generuj(2, seed, { typ: 'tabulka' });
    const o = p.odpoved;
    if (o.typ !== 'hodnoty') throw new Error(p.id);
    const m = p.zadaniTex.match(/^\\begin\{array\}\{[^}]*\} ([a-z]) & (.*?) \\\\ \\hline (.*?) & /)!;
    const xs = m[2].split(' & ').map(Number);
    xs.forEach((x, i) => assert.ok(blizko(Number(o.hodnoty[i]), jsHodnota(m[3], { [m[1]]: x })), `${p.id}: ${m[3]} pro ${x}`));
    n++;
  }
  // kdy nemá smysl: po dosazení je jmenovatel nula
  for (let seed = 1; seed <= 200; seed++) {
    const p = generuj(3, seed, { typ: 'smysl' });
    const o = p.odpoved;
    if (o.typ !== 'hodnota') throw new Error(p.id);
    assert.ok(!Number.isFinite(jsHodnota(p.zadaniTex, { x: o.hodnota.c / o.hodnota.j })), `${p.id}: ${p.zadaniTex}`);
  }
  assert.ok(n > 1000);
});

test('generátor výrazů: zapsané výrazy odpovídají zkoušce v postupu', () => {
  // zkouška: poslední krok postupu dosazuje do výrazu odpovědi; JS spočítá totéž
  for (const [u, typ] of [[1, 'zapis1'], [1, 'situace1'], [2, 'zapis2'], [2, 'situace2'], [3, 'vice']] as [Uroven, string][]) {
    for (let seed = 1; seed <= 200; seed++) {
      const p = generuj(u, seed, { typ });
      const o = p.odpoved;
      if (o.typ !== 'vyraz') throw new Error(p.id);
      const z = p.reseni[0].reseni.kroky.at(-1)!;
      const hodnoty: Record<string, number> = {};
      for (const m of z.popis.matchAll(/\$([a-z]) = (-?\d+)\$/g)) hodnoty[m[1]] = Number(m[2]);
      const vys = z.latex!.split(' = ').at(-1)!;
      const cislo = vys.startsWith('\\frac') ? jsHodnota(vys, {}) : Number(vys.replace(/\\,/g, '').replace('{,}', '.'));
      assert.ok(blizko(jsHodnota(o.tex, hodnoty), cislo), `${p.id}: ${o.tex} pro ${JSON.stringify(hodnoty)} → ${vys}`);
    }
  }
});

test('generátor výrazů: je deterministický a pestrý', () => {
  assert.deepEqual(generuj(2, 42), generuj(2, 42));
  for (const u of [1, 2, 3] as Uroven[]) {
    const zadani = new Set(Array.from({ length: 200 }, (_, i) => { const p = generuj(u, i + 1); return (p.zobrazeniTex ?? p.zadaniTex) + (p.slovni ?? '') + (p.pokyn ?? ''); }));
    assert.ok(zadani.size > 120, `úroveň ${u}: jen ${zadani.size} různých zadání`);
  }
});

test('kontrolní test výrazů: každý typ existuje na své úrovni', () => {
  for (const t of SADY.vyrazy.test) {
    for (let seed = 1; seed <= 40; seed++) {
      const p = generuj(t.u, seed, { typ: t.typ });
      assert.ok(p.id.includes(`-${t.typ!}-`), `úroveň ${t.u}, typ ${t.typ}: vygenerováno ${p.id}`);
    }
  }
});
