import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj } from './generator-soustavy.ts';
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
  if (o.typ === 'dvojice') return o.popisky ? `${q(o.x)}; ${q(o.y)}` : `[${q(o.x)}; ${q(o.y)}]`;
  if (o.typ === 'vzorec') return `${o.nezname} = ${o.vyraz}`;
  if (o.typ === 'anoNe') return o.ano ? 'ano' : 'ne';
  if (o.typ === 'volba') return String(o.spravne);
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

/** Nezávislý výpočet: rovnice (text) převedená na JavaScript, vrací levou minus pravou stranu. */
function jsRovnice(s: string): (x: number, y: number) => number {
  const t = s
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/\s+/g, '')
    .replace(/([\d)xy])(?=[xy(])/g, '$1*');
  const [l, p] = t.split('=');
  return new Function('x', 'y', `return (${l}) - (${p});`) as (x: number, y: number) => number;
}
const lin = (f: (x: number, y: number) => number) => {
  const c0 = f(0, 0);
  return { a: f(1, 0) - c0, b: f(0, 1) - c0, c: -c0 };
};

test('generátor soustav: postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1200; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí (${p.reseni.at(-1)!.reseni.zaverTex} × ${texSpravne(p)})`);
      for (const c of p.reseni) overPostup(c.reseni, p.id);
      const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
      assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
      const vse = [p.zadaniTex, p.slovni, p.zobrazeniTex, p.pokyn, JSON.stringify(p.reseni)].join(' | ');
      assert.ok(!/NaN|undefined|Infinity|null(?![,}])|\[object|\+ -|- -|\{-0\}|(?<![\d,}.])1[xy](?!\d)|\b0[xy]\b|\(\+/.test(vse), `${p.id}: ${vse.slice(0, 300)}`);
      assert.ok(!/[+-] 0(?![,\d{])/.test(p.zadaniTex), `${p.id}: ${p.zadaniTex}`);
      assert.ok(!/\\[a-z]/.test((p.slovni ?? '').replace(/\$[^$]*\$/g, '') + (p.pokyn ?? '').replace(/\$[^$]*\$/g, '')), `${p.id}: LaTeX mimo $: ${p.slovni ?? p.pokyn}`);
    }
  }
});

test('generátor soustav: výsledky jsou nezávisle správné (dosazení v JS)', () => {
  const pocty: Record<string, number> = {};
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1200; seed++) {
      const p = generuj(u, seed);
      const typ = p.id.split('-')[1];
      pocty[typ] = (pocty[typ] ?? 0) + 1;
      const o = p.odpoved;
      if (o.typ === 'dvojice') {
        const [x, y] = [o.x.c / o.x.j, o.y.c / o.y.j];
        for (const r of o.soustava!) assert.ok(Math.abs(jsRovnice(r)(x, y)) < 1e-9, `${p.id}: ${r} pro [${x}; ${y}]`);
        const [L1, L2] = o.soustava!.map((r) => lin(jsRovnice(r)));
        assert.ok(Math.abs(L1.a * L2.b - L2.a * L1.b) > 1e-9, `${p.id}: soustava nemá jediné řešení`);
        if (p.slovni) assert.ok(Number.isInteger(x) && Number.isInteger(y) && x > 0 && y > 0, `${p.id}: ${x}, ${y}`);
      }
      if (o.typ === 'vzorec') {
        const f = jsRovnice(p.zadaniTex.replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '($1)/($2)'));
        const e = new Function(o.nezname === 'x' ? 'y' : 'x', `return ${o.vyraz.replace(/(\d)(?=[xy(])/g, '$1*')};`) as (t: number) => number;
        for (const t of [-3, 0, 2, 7]) {
          const v = e(t);
          assert.ok(Math.abs(o.nezname === 'x' ? f(v, t) : f(t, v)) < 1e-9, `${p.id}: ${o.vyraz}`);
        }
      }
      if (o.typ === 'volba' && typ === 'kolik') {
        const rov = p.zadaniTex.replace(/\\begin\{aligned\}|\\end\{aligned\}|&/g, '').split('\\\\');
        const [L1, L2] = rov.map((r) => lin(jsRovnice(r)));
        const D = L1.a * L2.b - L2.a * L1.b;
        let druh = 1;
        if (Math.abs(D) < 1e-9) {
          const k = L1.a ? L2.a / L1.a : L2.b / L1.b;
          druh = Math.abs(L2.c - k * L1.c) < 1e-9 ? 2 : 0;
        }
        assert.equal(o.spravne, druh, `${p.id}: ${p.zadaniTex}`);
      }
    }
  }
  for (const t of ['jeReseni', 'zGrafu', 'vyjadri', 'jednoducha', 'soucetRozdil', 'dosazovaci', 'scitaci1', 'scitaci2', 'zakladni', 'graficky', 'zlomky', 'kolik', 'slovni', 'ktera']) {
    assert.ok((pocty[t] ?? 0) >= 40, `typ ${t} se generuje málo: ${pocty[t]}`);
  }
});

test('generátor soustav: kontrolní test a deterministické semínko', () => {
  const s = SADY.soustavy;
  for (let seed = 1; seed <= 200; seed++) {
    for (const t of s.test) {
      const p = s.generuj(t.u, seed, t);
      assert.ok(p.id.includes(`-${t.typ}-`), p.id);
    }
  }
  assert.deepEqual(generuj(2, 42), generuj(2, 42));
});
