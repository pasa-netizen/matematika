import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj } from './generator-linearni-funkce.ts';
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
  const q = (z: { c: number; j: number }) => (z.j === 1 ? String(z.c) : `${z.c}/${z.j}`);
  if (o.typ === 'predpis') {
    const k = o.k.c === 0 ? '' : `${q(o.k)}*${o.x}`;
    return `${o.y} = ${k}${o.q.c === 0 && k ? '' : `${k && o.q.c >= 0 ? ' + ' : ' '}${q(o.q)}`}`.replace('+ -', '- ').replace('= -', '= -');
  }
  if (o.typ === 'bod') return `[${q(o.x)}; ${q(o.y)}]`;
  if (o.typ === 'hodnota') return q(o.hodnota);
  if (o.typ === 'hodnoty') return o.hodnoty.join('; ').replace(/\./g, ',');
  if (o.typ === 'anoNe') return o.ano ? 'ano' : 'ne';
  if (o.typ === 'volba') return String(o.spravne);
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

/** Nezávislý výpočet: předpis „y = …“ v LaTeXu převedený na funkci v JavaScriptu. */
function jsFunkce(tex: string): (x: number) => number {
  const prava = tex
    .replace(/^.*?=/, '')
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '(($1)/($2))')
    .replace(/\{,\}/g, '.')
    .replace(/\s+/g, '')
    .replace(/([\d)])(?=[a-z(])/g, '$1*');
  return new Function('x', `return ${prava.replace(/[a-z]/g, 'x')};`) as (x: number) => number;
}

test('generátor lineární funkce: postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1200; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí (${p.reseni.at(-1)!.reseni.zaverTex} × ${texSpravne(p)})`);
      for (const c of p.reseni) overPostup(c.reseni, p.id);
      const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
      assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
      const vse = [p.zadaniTex, p.slovni, p.zobrazeniTex, p.pokyn, JSON.stringify(p.reseni)].join(' | ');
      assert.ok(!/NaN|undefined|Infinity|null(?![,}])|\[object|\+ -|- -|\{-0\}|(?<![\d,}.])1x(?!\d)|\b0x\b|\(\+/.test(vse), `${p.id}: ${vse.slice(0, 300)}`);
      assert.ok(!/\\[a-z]/.test((p.slovni ?? '').replace(/\$[^$]*\$/g, '') + (p.pokyn ?? '').replace(/\$[^$]*\$/g, '')), `${p.id}: LaTeX mimo $: ${p.slovni ?? p.pokyn}`);
      if (p.grafFunkce) {
        const g = p.grafFunkce;
        assert.ok(g.x[0] < g.x[1] && g.y[0] < g.y[1], `${p.id}: rozsah grafu`);
        for (const b of g.body ?? []) assert.ok(b.x >= g.x[0] && b.x <= g.x[1] && b.y >= g.y[0] && b.y <= g.y[1], `${p.id}: bod mimo graf`);
      }
    }
  }
});

test('generátor lineární funkce: výsledky jsou nezávisle správné (výpočet v JS)', () => {
  const pocty: Record<string, number> = {};
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1200; seed++) {
      const p = generuj(u, seed);
      const typ = p.id.split('-')[1];
      pocty[typ] = (pocty[typ] ?? 0) + 1;
      const o = p.odpoved;
      const n = (z: { c: number; j: number }) => z.c / z.j;
      if (typ === 'hodnota') {
        const m = p.zobrazeniTex!.match(/^(.*),\\quad x = (-?\d+),/)!;
        assert.ok(Math.abs(jsFunkce(m[1])(Number(m[2])) - n((o as { hodnota: { c: number; j: number } }).hodnota)) < 1e-9, p.id);
      }
      if (typ === 'hodnotaX' && o.typ === 'hodnota') {
        const m = p.zobrazeniTex!.match(/^(.*),\\quad y = (-?\d+),/)!;
        assert.ok(Math.abs(jsFunkce(m[1])(n(o.hodnota)) - Number(m[2])) < 1e-9, p.id);
      }
      if (o.typ === 'bod') {
        const f = jsFunkce(p.zadaniTex);
        assert.ok(Math.abs(f(n(o.x)) - n(o.y)) < 1e-9, `${p.id}: bod neleží na grafu`);
        assert.ok(o.osa === 'x' ? o.y.c === 0 : o.x.c === 0, `${p.id}: bod není na ose`);
      }
      if (o.typ === 'predpis' && o.body) {
        for (const [bx, by] of o.body) assert.ok(Math.abs(n(o.k) * n(bx) + n(o.q) - n(by)) < 1e-9, `${p.id}: bod [${n(bx)}; ${n(by)}] neleží na ${o.tex}`);
      }
      if (o.typ === 'predpis' && p.grafFunkce && typ === 'zGrafuPredpis') {
        const c = p.grafFunkce.cary[0];
        assert.ok(Math.abs(c.k - n(o.k)) < 1e-9 && Math.abs(c.q - n(o.q)) < 1e-9, `${p.id}: graf a předpis`);
      }
      if (o.typ === 'anoNe' && typ === 'naGrafu') {
        const m = p.zobrazeniTex!.match(/^B\[(-?\d+);\\ (-?\d+)\],\\quad (.*)$/)!;
        assert.equal(Math.abs(jsFunkce(m[3])(Number(m[1])) - Number(m[2])) < 1e-9, o.ano, p.id);
      }
    }
  }
  for (const t of ['hodnota', 'tabulka', 'zGrafuHodnota', 'monotonie', 'druh', 'pruseciky', 'naGrafu', 'priradGraf', 'priradTabulku', 'priradPredpis', 'hodnotaX', 'dvaBody', 'zGrafuPredpis', 'poCastech', 'slovni', 'rozpoznejText']) {
    assert.ok((pocty[t] ?? 0) >= 40, `typ ${t} se generuje málo: ${pocty[t]}`);
  }
});

test('generátor lineární funkce: typické chybné odpovědi dostanou radu', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const p = generuj(3, seed, { typ: 'dvaBody' });
    const o = p.odpoved;
    if (o.typ !== 'predpis' || o.k.c === o.q.c * o.k.j / o.q.j || o.q.c === 0) continue;
    const q = (z: { c: number; j: number }) => (z.j === 1 ? String(z.c) : `(${z.c}/${z.j})`);
    const h = zkontrolujOdpoved(o, `y = ${q(o.q)}x + ${q(o.k)}`);
    assert.equal(h.stav, 'spatne');
    assert.match(h.zprava, /prohodil/, p.id);
  }
  for (let seed = 1; seed <= 200; seed++) {
    const p = generuj(2, seed, { typ: 'pruseciky' });
    const o = p.odpoved;
    if (o.typ !== 'bod' || (o.x.c === 0 && o.y.c === 0)) continue;
    const q = (z: { c: number; j: number }) => (z.j === 1 ? String(z.c) : `${z.c}/${z.j}`);
    assert.match(zkontrolujOdpoved(o, `[${q(o.y)}; ${q(o.x)}]`).zprava, /opačném pořadí/, p.id);
  }
});

test('generátor lineární funkce: kontrolní test a deterministické semínko', () => {
  const s = SADY.linearniFunkce;
  for (let seed = 1; seed <= 200; seed++) {
    for (const t of s.test) {
      const p = s.generuj(t.u, seed, t);
      assert.ok(p.id.includes(`-${t.typ}-`), p.id);
    }
  }
  assert.deepEqual(generuj(2, 42), generuj(2, 42));
});
