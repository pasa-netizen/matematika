import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj } from './generator-neprima-kvadraticka.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type ReseniZobrazeni, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { SADY } from './sady.ts';

/** všechny číselné výpočty v krocích (i v textu mezi $…$) a v závěru platí */
function overPostup(r: ReseniZobrazeni, co: string): void {
  const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex ?? ''];
  for (const t of texty) for (const k of zkontrolujTex(t)) assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
}

/** Správná odpověď tak, jak by ji napsal žák. */
function napisOdpoved(p: Priklad): string {
  const o = p.odpoved;
  const q = (z: { c: number; j: number }) => (z.j === 1 ? String(z.c) : Number.isInteger((z.c * 1000) / z.j) ? String(z.c / z.j).replace('.', ',') : `${z.c}/${z.j}`);
  if (o.typ === 'hodnota') return q(o.hodnota);
  if (o.typ === 'hodnoty') return o.hodnoty.join('; ').replace(/\./g, ',');
  if (o.typ === 'anoNe') return o.ano ? 'ano' : 'ne';
  if (o.typ === 'volba') return String(o.spravne);
  if (o.typ === 'celaSeznam') return o.hodnoty.join(', ');
  if (o.typ === 'predpisNK') return o.text;
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

/** Předpis z LaTeXu jako funkce v JS (nezávislý výpočet). */
function jsFunkce(tex: string): (x: number) => number {
  const prava = tex
    .replace(/^[a-zA-Z] = /, '')
    .replace(/\\left|\\right/g, '')
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))')
    .replace(/\{,\}/g, '.')
    .replace(/\^\{(\d)\}/g, '**$1')
    .replace(/\\cdot/g, '*')
    .replace(/:/g, '/')
    .replace(/\s+/g, '')
    .replace(/(\d|\))(?=[a-z(])/g, '$1*')
    .replace(/-([a-z])\*\*2/g, '-($1**2)')
    .replace(/^-(\(\(.*)$/, '-1*$1');
  return new Function('x', `return ${prava.replace(/[a-z]/g, 'x')};`) as (x: number) => number;
}

test('generátor 2.59: postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 800; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí (${p.reseni.at(-1)!.reseni.zaverTex} × ${texSpravne(p)})`);
      for (const c of p.reseni) overPostup(c.reseni, p.id);
      const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
      assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
      const vse = [p.zadaniTex, p.slovni, p.zobrazeniTex, p.pokyn, JSON.stringify(p.reseni)].join(' | ');
      assert.ok(!/NaN|undefined|Infinity|\[object|\+ -|- -|\{-0\}|\(\+/.test(vse), `${p.id}: ${vse.slice(0, 300)}`);
      assert.ok(!/\\[a-z]/.test((p.slovni ?? '').replace(/\$[^$]*\$/g, '') + (p.pokyn ?? '').replace(/\$[^$]*\$/g, '')), `${p.id}: LaTeX mimo $: ${p.slovni ?? p.pokyn}`);
      if (p.odpoved.typ === 'volba') {
        assert.equal(new Set(p.odpoved.moznosti).size, p.odpoved.moznosti.length, `${p.id}: stejné možnosti ${p.odpoved.moznosti}`);
        for (const m of p.odpoved.moznosti) assert.ok(m.length <= 36, `${p.id}: dlouhá možnost ${m}`);
      }
      const g = p.grafFunkce;
      if (g) {
        assert.ok(g.x[0] < g.x[1] && g.y[0] < g.y[1], `${p.id}: rozsah grafu`);
        assert.ok((g.x[1] - g.x[0]) / (g.krokX ?? 1) <= 14 && (g.y[1] - g.y[0]) / (g.krokY ?? 1) <= 14, `${p.id}: moc dílků`);
        for (const b of g.body ?? []) assert.ok(b.x >= g.x[0] && b.x <= g.x[1] && b.y >= g.y[0] && b.y <= g.y[1], `${p.id}: bod mimo graf`);
        for (const k of g.krivky ?? []) for (const [x, y] of k.body) assert.ok(Number.isFinite(x) && Number.isFinite(y), `${p.id}: křivka`);
        assert.ok((g.krivky ?? []).length > 0, `${p.id}: graf bez křivky`);
      }
    }
  }
});

test('generátor 2.59: výsledky jsou nezávisle správné', () => {
  const pocty: Record<string, number> = {};
  const odpovedi: Record<string, Set<number>> = {};
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 800; seed++) {
      const p = generuj(u, seed);
      const typ = p.id.split('-')[1];
      pocty[typ] = (pocty[typ] ?? 0) + 1;
      const o = p.odpoved;
      const n = (z: { c: number; j: number }) => z.c / z.j;
      if (o.typ === 'volba') (odpovedi[typ] ??= new Set()).add(o.spravne);
      if (typ === 'hodnota' && o.typ === 'hodnota') {
        const [predpis, x] = p.zadaniTex.split('|');
        assert.ok(Math.abs(jsFunkce(predpis)(Number(x)) - n(o.hodnota)) < 1e-9, `${p.id}: ${predpis} pro ${x}`);
      }
      if (typ === 'tabulka' && o.typ === 'hodnoty') {
        const [predpis, xs] = p.zadaniTex.split('|');
        const f = jsFunkce(predpis);
        xs.split(',').map(Number).forEach((x, i) => assert.ok(Math.abs(f(x) - Number(o.hodnoty[i].replace(',', '.'))) < 1e-9, `${p.id}: ${predpis} pro ${x}`));
      }
      if (typ === 'naGrafu' && o.typ === 'anoNe') {
        const [predpis, x, y] = p.zadaniTex.split('|');
        assert.equal(Math.abs(jsFunkce(predpis)(Number(x)) - Number(y)) < 1e-9, o.ano, p.id);
      }
      if (typ === 'zGrafu') {
        const [predpis, co, v] = JSON.parse(p.zadaniTex) as [string, string, number];
        const f = jsFunkce(predpis);
        if (co === 'y' && o.typ === 'hodnota') assert.ok(Math.abs(f(v) - n(o.hodnota)) < 1e-9, p.id);
        if (co === 'x' && o.typ === 'celaSeznam') for (const x of o.hodnoty) assert.ok(Math.abs(f(x) - v) < 1e-9, p.id);
        // přečtené hodnoty leží v mřížce grafu
        assert.ok(Number.isInteger(v), p.id);
      }
      if (typ === 'hodnotaX') {
        const [predpis, y] = p.zadaniTex.split('|');
        const f = jsFunkce(predpis);
        const xs = o.typ === 'celaSeznam' ? o.hodnoty : o.typ === 'hodnota' ? [n(o.hodnota)] : [];
        assert.ok(xs.length > 0, p.id);
        for (const x of xs) assert.ok(Math.abs(f(x) - Number(y)) < 1e-9, `${p.id}: ${predpis} = ${y} pro ${x}`);
      }
      if (typ === 'predpisZBodu' && o.typ === 'predpisNK') {
        const [druh, [x, y], c] = JSON.parse(p.zadaniTex) as [string, [number, number], number];
        const v = druh === 'neprima' ? n(o.a) / x : n(o.a) * x * x + n(o.c);
        assert.ok(Math.abs(v - y) < 1e-9, `${p.id}: bod na grafu`);
        assert.equal(n(o.c), c, p.id);
        assert.ok(Math.abs(jsFunkce(o.tex)(x) - y) < 1e-9, `${p.id}: ${o.tex}`);
      }
      if (typ === 'druhTabulky' && o.typ === 'volba') {
        const [xs, ys] = p.zadaniTex.split('|').map((r) => r.split(',').map(Number));
        const stejne = (v: number[]) => v.every((a) => Math.abs(a - v[0]) < 1e-9);
        const lin = stejne(xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i])));
        const nepr = !xs.includes(0) && stejne(xs.map((x, i) => x * ys[i]));
        // y = ax² + c: druhé mocniny a hodnoty, c z nuly nebo ze dvou bodů
        const x2 = xs.map((x) => x * x);
        const j = x2.findIndex((v) => v !== x2[0]);
        const a = (ys[j] - ys[0]) / (x2[j] - x2[0]);
        const c = ys[0] - a * x2[0];
        const kv = a !== 0 && xs.every((x, i) => Math.abs(a * x * x + c - ys[i]) < 1e-9);
        const ocek = lin ? 0 : nepr ? 1 : kv ? 2 : 3;
        assert.equal(o.spravne, ocek, `${p.id}: ${p.zadaniTex}`);
        // aspoň tři různá |x|, aby tabulka parabolu určila
        assert.ok(new Set(xs.map(Math.abs)).size >= 3 || ocek === 1, `${p.id}: málo sloupců`);
      }
      if (typ === 'slovni' && o.typ === 'hodnota') {
        const z = JSON.parse(p.zadaniTex) as [string, ...number[]];
        const h = n(o.hodnota);
        if (z[0] === 'cas') assert.ok(Math.abs(h - z[1] / z[2]) < 1e-9, p.id);
        if (z[0] === 'rychlost') assert.ok(Math.abs(h * z[2] - z[1]) < 1e-9, p.id);
        if (z[0] === 'delnici') assert.ok(Math.abs(h * z[3] - z[1] * z[2]) < 1e-9, p.id);
        if (z[0] === 'ctverec') assert.equal(h, z[2] * z[2], p.id);
        if (z[0] === 'pad') assert.equal(h, z[1] === 't' ? Math.sqrt(z[2] / 5) : 5 * z[2] * z[2], p.id);
        if (z[0] === 'zahon') assert.ok(Math.abs(h * z[2] - z[1]) < 1e-9, p.id);
      }
    }
  }
  for (const t of ['hodnota', 'zGrafu', 'druhPredpisu', 'zavislost', 'tabulka', 'priradTabulku', 'naGrafu', 'vlastnost', 'predpisZBodu', 'predpisKGrafu', 'grafKPredpisu', 'druhTabulky', 'hodnotaX', 'slovni']) assert.ok((pocty[t] ?? 0) >= 40, `málo příkladů typu ${t}: ${pocty[t]}`);
  // u voleb se objeví všechny správné možnosti
  for (const t of ['druhPredpisu', 'zavislost', 'priradTabulku', 'predpisKGrafu', 'grafKPredpisu', 'druhTabulky']) assert.ok(odpovedi[t].size >= 3, `${t}: správná odpověď je pořád stejná`);
});

test('generátor 2.59: deterministický podle semínka a kontrolní test', () => {
  assert.deepEqual(generuj(3, 42), generuj(3, 42));
  const s = SADY.neprimaKvadraticka;
  for (let seed = 1; seed <= 60; seed++) {
    for (const t of s.test) {
      const p = s.generuj(t.u, seed, t);
      if (t.typ) assert.equal(p.id.split('-')[1], t.typ);
    }
  }
});
