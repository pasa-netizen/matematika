import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj } from './generator-procenta.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type ReseniZobrazeni, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { prectiCislo, textR } from './mocniny-deseti.ts';
import { texD } from './desetinna.ts';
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
  if (o.typ === 'velicina') return textR(prectiCislo(o.hodnota)!);
  if (o.typ === 'hodnota') return o.hodnota.j === 1 ? String(o.hodnota.c) : `${o.hodnota.c}/${o.hodnota.j}`;
  if (o.typ === 'zlomek') return `${o.hodnota.c}/${o.hodnota.j}`;
  if (o.typ === 'desetinne') return texD(o.hodnota).replace('{,}', ',').replace(/\\,/g, ' ');
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

/** čísla ze slovního zadání (mezery v tisících, desetinná čárka) */
const cislaZTextu = (s: string) => (s.replace(/(\d) (?=\d{3})/g, '$1').match(/\d+(?:,\d+)?/g) ?? []).map((x) => Number(x.replace(',', '.')));
const hodnota = (p: Priklad) => {
  const o = p.odpoved;
  if (o.typ === 'velicina') return Number(o.hodnota);
  if (o.typ === 'hodnota') return o.hodnota.c / o.hodnota.j;
  throw new Error(`${p.id}: čekám číslo`);
};
const blizko = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));

test('generátor procent: postupy platí a odpovídají kontrole odpovědi', () => {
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
      // matematika v textu zadání jen mezi $…$
      assert.ok(!/\\[a-z%]/.test((p.slovni ?? '') .replace(/\$[^$]*\$/g, '') + (p.pokyn ?? '').replace(/\$[^$]*\$/g, '')), `${p.id}: LaTeX mimo $: ${p.slovni ?? p.pokyn}`);
    }
  }
});

test('generátor procent: odpovědi jsou nezávisle správně', () => {
  for (let seed = 1; seed <= 300; seed++) {
    // síť: vybarvená políčka / všechna políčka · 100
    const s = generuj(1, seed, { typ: 'sit' });
    assert.ok(blizko(hodnota(s), (s.sit!.vybarveno / (s.sit!.radky * s.sit!.sloupce)) * 100), s.id);
    // procentová část: v zadání základ a procenta (kontext určí pořadí)
    const c = generuj(2, seed, { typ: 'cast' });
    const [a, b] = cislaZTextu(c.slovni!);
    const ocek = c.slovni!.startsWith('Mléko') ? (a * b) / 100 : (a * b) / 100;
    assert.ok(blizko(hodnota(c), ocek), `${c.id}: ${c.slovni} → ${hodnota(c)}`);
    // základ: část / p · 100 (v zadání je část i procenta, procenta mají za sebou %)
    const z = generuj(2, seed, { typ: 'zaklad' });
    const pz = Number(z.slovni!.match(/(\d+(?:,\d+)?)\s%/)![1].replace(',', '.'));
    const cz = cislaZTextu(z.slovni!.replace(/\d+(?:,\d+)?\s%/, ''))[0];
    assert.ok(blizko(hodnota(z), (cz / pz) * 100), `${z.id}: ${z.slovni} → ${hodnota(z)}`);
    // změna: nová cena
    const m = generuj(3, seed, { typ: 'zmena' });
    const pm = Number(m.slovni!.match(/o (\d+)\s%/)![1]);
    const zm = cislaZTextu(m.slovni!)[0];
    const kolik = /zlevnili/.test(m.slovni!) ? 1 - pm / 100 : 1 + pm / 100;
    assert.ok(blizko(hodnota(m), zm * kolik), `${m.id}: ${m.slovni} → ${hodnota(m)}`);
    // původní hodnota: nová / (1 ± p)
    const pu = generuj(3, seed, { typ: 'puvodni' });
    const ppu = Number(pu.slovni!.match(/(\d+)\s%/)![1]);
    const nova = cislaZTextu(pu.slovni!.replace(/\d+\s%/, ''))[0];
    const k2 = /slevě|ztratily/.test(pu.slovni!) ? 1 - ppu / 100 : 1 + ppu / 100;
    assert.ok(blizko(hodnota(pu), nova / k2), `${pu.id}: ${pu.slovni} → ${hodnota(pu)}`);
    // o kolik procent: |nová − stará| / stará · 100
    const ok = generuj(3, seed, { typ: 'oKolik' });
    const [st, nv] = cislaZTextu(ok.slovni!);
    assert.ok(blizko(hodnota(ok), (Math.abs(nv - st) / st) * 100), `${ok.id}: ${ok.slovni} → ${hodnota(ok)}`);
  }
});

test('generátor procent: kontrola odpovědí', () => {
  // počet procent napsaný desetinným číslem: „hodnota sedí“
  for (let seed = 1; seed <= 50; seed++) {
    const p = generuj(1, seed, { typ: 'pocet1' });
    const o = p.odpoved;
    if (o.typ !== 'velicina') throw new Error(p.id);
    const des = textR(prectiCislo(String(Number(o.hodnota) / 100))!);
    assert.equal(zkontrolujOdpoved(o, des).stav, 'zkratit', `${p.id}: ${des}`);
    assert.equal(zkontrolujOdpoved(o, `${o.hodnota} %`).stav, 'spravne');
    assert.equal(zkontrolujOdpoved(o, `${Number(o.hodnota) + 1}`).stav, 'spatne');
  }
});

test('generátor procent: je deterministický a pestrý', () => {
  assert.deepEqual(generuj(2, 42), generuj(2, 42));
  for (const u of [1, 2, 3] as Uroven[]) {
    const zadani = new Set(Array.from({ length: 200 }, (_, i) => { const p = generuj(u, i + 1); return p.zadaniTex + (p.slovni ?? '') + (p.zobrazeniTex ?? '') + (p.pokyn ?? '') + JSON.stringify(p.sit ?? ''); }));
    assert.ok(zadani.size > 150, `úroveň ${u}: jen ${zadani.size} různých zadání`);
  }
});

test('kontrolní test procent: každý typ existuje na své úrovni', () => {
  for (const t of SADY.procenta.test) {
    for (let seed = 1; seed <= 40; seed++) {
      const p = generuj(t.u, seed, { typ: t.typ });
      assert.ok(p.id.includes(`-${t.typ!}-`), `úroveň ${t.u}, typ ${t.typ}: vygenerováno ${p.id}`);
    }
  }
});
