import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj } from './generator-pomer.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type ReseniZobrazeni, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { prectiCislo, textR } from './mocniny-deseti.ts';
import { tex } from './zlomky.ts';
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
  if (o.typ === 'cislo') return String(o.hodnota);
  if (o.typ === 'anoNe') return o.ano ? 'ano' : 'ne';
  if (o.typ === 'pomer') return o.hodnoty.map((h) => textR(prectiCislo(h)!)).join(' : ');
  if (o.typ === 'casti') return o.hodnoty.map((h) => textR(prectiCislo(h)!)).join('; ');
  if (o.typ === 'velicina') return textR(prectiCislo(o.hodnota)!);
  if (o.typ === 'hodnota') return o.hodnota.j === 1 ? String(o.hodnota.c) : textR(prectiCislo(String(o.hodnota.c / o.hodnota.j))!);
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

test('generátor poměru: postupy platí a odpovídají kontrole odpovědi', () => {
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
      const vse = p.zadaniTex + (p.slovni ?? '') + (p.zobrazeniTex ?? '') + (p.pokyn ?? '') + JSON.stringify(p.reseni, (_k, v) => (typeof v === 'bigint' ? String(v) : v));
      assert.ok(!/NaN|undefined|Infinity|null/.test(vse), `${p.id}: ${p.zadaniTex} ${p.slovni}`);
    }
  }
});

test('generátor poměru: odpovědi jsou nezávisle správně', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      const o = p.odpoved;
      // části rozdělení dají dohromady celek ze zadání
      if (o.typ === 'casti') {
        const soucet = o.hodnoty.reduce((a, h) => a + Number(h), 0);
        const cisla = (p.slovni ?? '').replace(/(\d) (?=\d{3})/g, '$1').match(/\d+(?:,\d+)?/g)!.map((x) => Number(x.replace(',', '.')));
        assert.ok(cisla.some((c) => Math.abs(c - soucet) < 1e-9), `${p.id}: součet částí ${soucet} není v zadání (${p.slovni})`);
      }
      // výsledek poměru je v základním tvaru
      if (o.typ === 'pomer' && !o.meritko) {
        const xs = o.hodnoty.map(Number);
        const g = (a: number, b: number): number => (b ? g(b, a % b) : a);
        assert.ok(xs.every(Number.isInteger) && xs.reduce(g) === 1, `${p.id}: ${o.hodnoty}`);
      }
      // měřítko má jedničku na prvním, nebo na druhém místě
      if (o.typ === 'pomer' && o.meritko) assert.ok(o.hodnoty.includes('1'), `${p.id}: ${o.hodnoty}`);
    }
  }
});

test('generátor poměru: kontrola odpovědí hlídá pořadí, základní tvar a měřítko', () => {
  let opacne = 0;
  let nezkraceno = 0;
  for (let seed = 1; seed <= 300; seed++) {
    const p = generuj(1, seed, { typ: 'zapis' });
    const o = p.odpoved;
    if (o.typ !== 'pomer') continue;
    const [a, b] = o.hodnoty;
    if (a !== b) {
      assert.equal(zkontrolujOdpoved(o, `${b} : ${a}`).stav, 'spatne');
      opacne++;
    }
    assert.equal(zkontrolujOdpoved(o, `${Number(a) * 2} : ${Number(b) * 2}`).stav, 'zkratit');
    nezkraceno++;
  }
  assert.ok(opacne > 100 && nezkraceno > 100);
  for (let seed = 1; seed <= 100; seed++) {
    const p = generuj(3, seed, { typ: 'urcit' });
    const o = p.odpoved;
    if (o.typ !== 'pomer') continue;
    assert.equal(zkontrolujOdpoved(o, o.hodnoty.map((h) => Number(h) * 2).join(' : ')).stav, 'zkratit', p.id);
  }
});

test('generátor poměru: je deterministický a pestrý', () => {
  assert.deepEqual(generuj(2, 42), generuj(2, 42));
  for (const u of [1, 2, 3] as Uroven[]) {
    const zadani = new Set(Array.from({ length: 200 }, (_, i) => { const p = generuj(u, i + 1); return p.zadaniTex + (p.slovni ?? '') + (p.zobrazeniTex ?? ''); }));
    assert.ok(zadani.size > 150, `úroveň ${u}: jen ${zadani.size} různých zadání`);
  }
});

test('kontrolní test poměru: každý typ existuje na své úrovni', () => {
  for (const t of SADY.pomer.test) {
    for (let seed = 1; seed <= 40; seed++) {
      const p = generuj(t.u, seed, { typ: t.typ });
      assert.ok(p.id.includes(`-${t.typ!}-`), `úroveň ${t.u}, typ ${t.typ}: vygenerováno ${p.id}`);
    }
  }
});

test('generátor poměru: hodnota zlomkem odpovídá zápisu', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const p = generuj(3, seed, { typ: 'umera' });
    if (p.odpoved.typ === 'hodnota') assert.ok(p.reseni[0].reseni.zaverTex!.endsWith(p.odpoved.tex) || tex(p.odpoved.hodnota) === p.odpoved.tex, p.id);
  }
});
