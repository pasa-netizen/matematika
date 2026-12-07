import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj } from './generator-mocniny-deseti.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type Uroven } from './priklad.ts';
import { textD } from './desetinna.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { prectiCislo, textR, type ReseniMD } from './mocniny-deseti.ts';
import type { ReseniZobrazeni } from './priklad.ts';
import { SADY } from './sady.ts';

/** všechny výpočty v krocích (i v textu mezi $…$) a v závěru platí */
function overPostup(r: ReseniZobrazeni, co: string) {
  const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex ?? ''];
  for (const t of texty) for (const k of zkontrolujTex(t)) assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo}`);
  assert.ok(zkontrolujTex((r.zaverTex ?? '').replace(/\\text\{[^}]*\}/g, '')).length > 0, `${co}: závěr ${r.zaverTex} nejde ověřit`);
}

/** Správná odpověď tak, jak by ji napsal žák. */
function napisOdpoved(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'cislo') return String(o.hodnota);
  if (o.typ === 'zlomek') return o.hodnota.j === 1 ? String(o.hodnota.c) : `${o.hodnota.c}/${o.hodnota.j}`;
  if (o.typ === 'desetinne') return textD(o.hodnota).replace('−', '-').replace(/ /g, '');
  if (o.typ === 'presne') return textR(prectiCislo(o.hodnota)!).replace('−', '-');
  if (o.typ === 'vedecky') return `${o.a.replace('.', ',')}*10^${o.n}`;
  if (o.typ === 'mocnina') return `${o.zaklad < 0 ? `(${o.zaklad})` : o.zaklad}^${o.n}`;
  if (o.typ === 'porovnani') return o.znak;
  if (o.typ === 'anoNe') return o.ano ? 'ano' : 'ne';
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

test('generátor: postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí (${p.reseni.at(-1)!.reseni.zaverTex} × ${texSpravne(p)})`);
      for (const c of p.reseni) overPostup(c.reseni, p.id);
      const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
      assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
      assert.ok(!/NaN|undefined|Infinity|null/.test(p.zadaniTex + (p.slovni ?? '') + (p.zobrazeniTex ?? '')), `${p.id}: ${p.zadaniTex} ${p.slovni}`);
      assert.ok(texSpravne(p).length > 0);
    }
  }
});

test('generátor: výsledek odpovídá zadání (nezávislý přepočet ověřovačem)', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 600; seed++) {
      const p = generuj(u, seed);
      if (p.odpoved.typ === 'porovnani' || p.odpoved.typ === 'anoNe' || p.zadaniTex.includes('\\text')) continue;
      const k = zkontrolujTex(`${p.zadaniTex} = ${texSpravne(p)}`);
      assert.ok(k.length > 0 && k.every((x) => x.plati), `${p.id}: ${p.zadaniTex} ≠ ${texSpravne(p)}`);
    }
  }
});

test('generátor: je deterministický a pestrý', () => {
  assert.deepEqual(generuj(2, 42), generuj(2, 42));
  for (const u of [1, 2, 3] as Uroven[]) {
    const zadani = new Set(Array.from({ length: 200 }, (_, i) => { const p = generuj(u, i + 1); return p.zadaniTex + (p.slovni ?? ''); }));
    assert.ok(zadani.size > 140, `úroveň ${u}: jen ${zadani.size} různých zadání`);
  }
  let ano = 0;
  let ne = 0;
  for (let s = 1; s <= 300; s++) {
    const p = generuj(2, s, { typ: 'plati' });
    if (p.odpoved.typ === 'anoNe') p.odpoved.ano ? ano++ : ne++;
  }
  assert.ok(ano > 80 && ne > 80, `ano ${ano}, ne ${ne}`);
  // u porovnání jsou zastoupené všechny tři znaky
  const znaky = new Set(Array.from({ length: 200 }, (_, i) => { const o = generuj(2, i + 1, { typ: 'porovnej' }).odpoved; return o.typ === 'porovnani' ? o.znak : ''; }));
  assert.deepEqual([...znaky].sort(), ['<', '=', '>']);
});

test('kontrolní test: každý typ existuje na své úrovni', () => {
  for (const t of SADY.mocninyDeseti.test) {
    for (let seed = 1; seed <= 40; seed++) {
      const p = generuj(t.u, seed, { typ: t.typ });
      assert.ok(p.id.includes(t.typ!), `úroveň ${t.u}, typ ${t.typ}: vygenerováno ${p.id}`);
    }
  }
});

test('kontrola odpovědí: přesné číslo, tvar a · 10ⁿ, mocnina', () => {
  const p = { typ: 'presne' as const, hodnota: '310000' };
  assert.equal(zkontrolujOdpoved(p, '310 000').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(p, '310000').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(p, '3,1*10^5').stav, 'zkratit');
  assert.equal(zkontrolujOdpoved(p, '3 100 000').stav, 'spatne');
  assert.equal(zkontrolujOdpoved(p, 'hodně').stav, 'neplatne');
  const m = { typ: 'presne' as const, hodnota: '0.0072' };
  assert.equal(zkontrolujOdpoved(m, '0,0072').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(m, '0,072').stav, 'spatne');

  const v = { typ: 'vedecky' as const, a: '3.1', n: 5 };
  for (const s of ['3,1*10^5', '3,1 · 10^5', '3,1 . 10^5', '3,1e5', '3,1×10⁵']) assert.equal(zkontrolujOdpoved(v, s).stav, 'spravne', s);
  assert.equal(zkontrolujOdpoved(v, '31*10^4').stav, 'zkratit');
  assert.equal(zkontrolujOdpoved(v, '310000').stav, 'zkratit');
  assert.equal(zkontrolujOdpoved(v, '3,1*10^6').stav, 'spatne');
  assert.match(zkontrolujOdpoved(v, '3,1*10^6').zprava, /mocnitel ne/);
  assert.equal(zkontrolujOdpoved(v, 'abc').stav, 'neplatne');
  const w = { typ: 'vedecky' as const, a: '2', n: -3 };
  assert.equal(zkontrolujOdpoved(w, '2*10^-3').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(w, '2*10^(-3)').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(w, '2*10^3').stav, 'spatne');
  assert.equal(zkontrolujOdpoved(w, '0,002').stav, 'zkratit');

  const mo = { typ: 'mocnina' as const, zaklad: 2, n: 7 };
  assert.equal(zkontrolujOdpoved(mo, '2^7').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(mo, '2⁷').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(mo, '128').stav, 'zkratit');
  assert.equal(zkontrolujOdpoved(mo, '2^12').stav, 'spatne');
  assert.match(zkontrolujOdpoved(mo, '2^12').zprava, /Základ sedí/);
  assert.equal(zkontrolujOdpoved({ typ: 'mocnina', zaklad: 4, n: 3 }, '2^6').stav, 'zkratit');
  assert.equal(zkontrolujOdpoved(mo, 'x').stav, 'neplatne');
});
