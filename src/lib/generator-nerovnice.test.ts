import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj } from './generator-nerovnice.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type ReseniZobrazeni, type Uroven } from './priklad.ts';
import { obsahuje, textInterval, type Mnozina } from './nerovnice.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { zl } from './zlomky.ts';
import { SADY } from './sady.ts';

/** všechny číselné výpočty v krocích (i v textu mezi $…$) a v závěru platí */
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

/** Správná odpověď tak, jak by ji napsal žák (interval, nebo ℝ / ∅). */
function napisOdpoved(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'nerovnice') {
    if (o.forma === 'nerovnost' && o.mnozina.typ === 'interval') {
      const m = o.mnozina;
      const q = (z: { c: number; j: number }) => (z.j === 1 ? String(z.c) : `${z.c}/${z.j}`);
      if (m.od && m.do) return `${q(m.od)} ${m.odV ? '<=' : '<'} ${o.x} ${m.doV ? '<=' : '<'} ${q(m.do)}`;
      return m.do ? `${o.x} ${m.doV ? '<=' : '<'} ${q(m.do)}` : `${o.x} ${m.odV ? '>=' : '>'} ${q(m.od!)}`;
    }
    return o.mnozina.typ === 'vse' ? 'R' : o.mnozina.typ === 'prazdna' ? '∅' : textInterval(o.mnozina).replace(/⟨/g, '<').replace(/⟩/g, '>');
  }
  if (o.typ === 'cislo') return String(o.hodnota);
  if (o.typ === 'celaSeznam') return o.hodnoty.join('; ');
  if (o.typ === 'anoNe') return o.ano ? 'ano' : 'ne';
  if (o.typ === 'volba') return String(o.spravne);
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

/** Nezávislý výpočet: nerovnice (text) převedená na JavaScript. */
function jsNerovnice(s: string): (x: number) => boolean {
  const t = s
    .replace(/(?<![a-z\\])[a-wyz](?![a-z])/g, 'x')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/<=/g, '≤')
    .replace(/>=/g, '≥')
    .replace(/\^/g, '**')
    .replace(/\s+/g, '')
    .replace(/([\d)x])(?=[x(])/g, '$1*');
  const m = t.match(/^(.*?)([<>≤≥])(.*)$/)!;
  const op = { '<': '<', '>': '>', '≤': '<=', '≥': '>=' }[m[2]]!;
  const L = new Function('x', `return ${m[1]};`) as (x: number) => number;
  const P = new Function('x', `return ${m[3]};`) as (x: number) => number;
  return (x) => {
    const l = L(x);
    const p = P(x);
    if (Math.abs(l - p) < 1e-9) return op.includes('=');
    return op === '<' || op === '<=' ? l < p : l > p;
  };
}

test('generátor nerovnic: postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí (${p.reseni.at(-1)!.reseni.zaverTex} × ${texSpravne(p)})`);
      for (const c of p.reseni) overPostup(c.reseni, p.id);
      const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
      assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
      const vse = [p.zadaniTex, p.slovni, p.zobrazeniTex, p.pokyn, JSON.stringify(p.reseni)].join(' | ');
      assert.ok(!/NaN|undefined|Infinity(?!\))|null(?![,}])|\[object|\^\{1\}|\+ -|- -|\{-0\}|(?<![\d,}])1x/.test(vse), `${p.id}: ${vse.slice(0, 300)}`);
      assert.ok(!/[+-] 0(?![,\d{])|\(x\)/.test(p.zadaniTex), `${p.id}: ${p.zadaniTex}`);
      assert.ok(!/\\[a-z]/.test((p.slovni ?? '').replace(/\$[^$]*\$/g, '') + (p.pokyn ?? '').replace(/\$[^$]*\$/g, '')), `${p.id}: LaTeX mimo $: ${p.slovni ?? p.pokyn}`);
    }
  }
});

test('generátor nerovnic: výsledky jsou nezávisle správně (dosazení v JS)', () => {
  const pocty: Record<string, number> = {};
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      const typ = p.id.split('-')[1];
      pocty[typ] = (pocty[typ] ?? 0) + 1;
      const o = p.odpoved;
      if (o.typ === 'nerovnice' && o.nerovnice) {
        const f = jsNerovnice(o.nerovnice);
        const m: Mnozina = o.mnozina;
        for (let i = -400; i <= 400; i++) {
          const x = i / 8;
          assert.equal(obsahuje(m, zl(i, 8)), f(x), `${p.id}: ${o.nerovnice} pro x = ${x}`);
        }
      }
      if (o.typ === 'celaSeznam') {
        const z = p.zadaniTex.replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '($1)/($2)').replace(/\\leq/g, '<=').replace(/\\geq/g, '>=').replace(/\\left|\\right/g, '');
        const f = jsNerovnice(z);
        const ok = Array.from({ length: 200 }, (_, i) => i + 1).filter(f);
        assert.deepEqual(o.hodnoty, ok, `${p.id}: ${z}`);
      }
      if (o.typ === 'volba' && typ === 'kolik') {
        const z = p.zadaniTex.replace(/\\leq/g, '<=').replace(/\\geq/g, '>=');
        const f = jsNerovnice(z);
        const vysl = Array.from({ length: 161 }, (_, i) => f((i - 80) * 2.5));
        const druh = vysl.every((v) => !v) ? 0 : vysl.every(Boolean) ? 1 : 2;
        assert.equal(o.spravne, druh, `${p.id}: ${z}`);
      }
    }
  }
  for (const t of ['slovy', 'naInterval', 'zOsy', 'naOsu', 'jeReseni', 'jednaUprava', 'dveUpravy', 'zaporny', 'obeStrany', 'zavorky', 'obor', 'osaReseni', 'zlomky', 'desetinna', 'kolik', 'mocniny', 'prirozena', 'slovni']) {
    assert.ok((pocty[t] ?? 0) >= 40, `typ ${t} se generuje málo: ${pocty[t]}`);
  }
});

test('generátor nerovnic: kontrolní test a deterministické semínko', () => {
  const s = SADY.nerovnice;
  for (let seed = 1; seed <= 200; seed++) {
    for (const t of s.test) {
      const p = s.generuj(t.u, seed, t);
      assert.ok(p.id.includes(`-${t.typ}-`), p.id);
    }
  }
  assert.deepEqual(generuj(2, 42), generuj(2, 42));
});
