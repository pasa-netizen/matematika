import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj } from './generator-cas.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type ReseniZobrazeni, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { prectiCislo, textR } from './mocniny-deseti.ts';
import { jednotkaC, rozdel, textCas, textUC } from './cas.ts';
import { SADY } from './sady.ts';

/** všechny výpočty v krocích (i v textu mezi $…$) a v závěru platí */
function overPostup(r: ReseniZobrazeni, co: string): number {
  const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex ?? ''];
  let n = 0;
  for (const t of texty) for (const k of zkontrolujTex(t)) {
    assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
    n++;
  }
  return n;
}

/** Správná odpověď tak, jak by ji napsal žák. */
function napisOdpoved(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'cislo') return String(o.hodnota);
  if (o.typ === 'anoNe') return o.ano ? 'ano' : 'ne';
  if (o.typ === 'cas') return textCas(o.min);
  if (o.typ === 'doba') {
    const js = o.jednotky.map(jednotkaC);
    const h = prectiCislo(o.hodnota)!;
    if (js.length === 1) {
      const x = { c: h.c * js[0].f.j, j: h.j * js[0].f.c };
      const g = (a: bigint, b: bigint): bigint => (b ? g(b, a % b) : a);
      const d = g(x.c < 0n ? -x.c : x.c, x.j);
      return textR({ c: x.c / d, j: x.j / d });
    }
    return rozdel(Number(h.c / js[js.length - 1].f.c), js, js[js.length - 1]).map(textUC).join(' ');
  }
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

test('generátor času: postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí (${p.reseni.at(-1)!.reseni.zaverTex} × ${texSpravne(p)})`);
      let n = 0;
      for (const c of p.reseni) n += overPostup(c.reseni, p.id);
      if (!p.id.includes('jizdniRad')) assert.ok(n > 0, `${p.id}: v postupu není nic k ověření`);
      const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
      assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
      assert.ok(!/NaN|undefined|Infinity|null/.test(p.zadaniTex + (p.slovni ?? '') + (p.zobrazeniTex ?? '') + (p.pokyn ?? '') + JSON.stringify(p.reseni, (_k, v) => (typeof v === 'bigint' ? String(v) : v))), `${p.id}: ${p.zadaniTex} ${p.slovni}`);
      if (p.jizdniRad) for (const s of p.jizdniRad.spoje) for (const c of s.casy) assert.ok(c === null || (c >= 0 && c < 1440), p.id);
    }
  }
});

test('generátor času: převody odpovídají zadání (nezávislý přepočet ověřovačem)', () => {
  for (const u of [2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 800; seed++) {
      const p = generuj(u, seed);
      if (p.odpoved.typ !== 'doba' || p.slovni || /doba|pulnoc/.test(p.id)) continue;
      const kk = zkontrolujTex(`${p.zadaniTex} = ${texSpravne(p)}`);
      assert.ok(kk.length > 0 && kk.every((x) => x.plati), `${p.id}: ${p.zadaniTex} ≠ ${texSpravne(p)}`);
    }
  }
});

test('generátor času: je deterministický a pestrý', () => {
  assert.deepEqual(generuj(2, 42), generuj(2, 42));
  for (const u of [1, 2, 3] as Uroven[]) {
    const zadani = new Set(Array.from({ length: 200 }, (_, i) => { const p = generuj(u, i + 1); return p.zadaniTex + (p.slovni ?? '') + JSON.stringify(p.jizdniRad ?? ''); }));
    assert.ok(zadani.size > 140, `úroveň ${u}: jen ${zadani.size} různých zadání`);
  }
});

test('kontrolní test času: každý typ existuje na své úrovni', () => {
  for (const t of SADY.cas.test) {
    for (let seed = 1; seed <= 40; seed++) {
      const p = generuj(t.u, seed, { typ: t.typ });
      assert.ok(p.id.includes(t.typ!), `úroveň ${t.u}, typ ${t.typ}: vygenerováno ${p.id}`);
    }
  }
});
