import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj } from './generator-jednotky.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type ReseniZobrazeni, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { kontrolaStupnice } from './jednotky.ts';
import { prectiCislo, textR } from './mocniny-deseti.ts';
import { SADY } from './sady.ts';

/** všechny výpočty v krocích (i v textu mezi $…$) a v závěru platí */
function overPostup(r: ReseniZobrazeni, co: string) {
  const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex ?? ''];
  for (const t of texty) for (const k of zkontrolujTex(t)) assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
  assert.ok(zkontrolujTex(r.zaverTex ?? '').length > 0, `${co}: závěr ${r.zaverTex} nejde ověřit`);
}

/** Správná odpověď tak, jak by ji napsal žák. */
function napisOdpoved(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'cislo') return String(o.hodnota);
  if (o.typ === 'velicina') return textR(prectiCislo(o.hodnota)!).replace('−', '-');
  if (o.typ === 'porovnani') return o.znak;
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
      assert.ok(!/NaN|undefined|Infinity|null/.test(p.zadaniTex + (p.slovni ?? '') + (p.zobrazeniTex ?? '') + (p.pokyn ?? '')), `${p.id}: ${p.zadaniTex} ${p.slovni}`);
      if (p.stupnice) kontrolaStupnice(p.stupnice);
      // výsledek nemá zbytečně dlouhý zápis
      if (p.odpoved.typ === 'velicina') assert.ok(p.odpoved.hodnota.replace(/^-?0\.|\./, '').length <= 10, `${p.id}: dlouhý výsledek ${p.odpoved.hodnota}`);
    }
  }
});

test('generátor: výsledek převodu odpovídá zadání (nezávislý přepočet ověřovačem)', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 800; seed++) {
      const p = generuj(u, seed);
      if (p.odpoved.typ !== 'velicina' || p.slovni || p.stupnice || p.id.includes('rozloz')) continue;
      const k = zkontrolujTex(`${p.zadaniTex} = ${texSpravne(p)}`);
      assert.ok(k.length > 0 && k.every((x) => x.plati), `${p.id}: ${p.zadaniTex} ≠ ${texSpravne(p)}`);
    }
  }
});

test('generátor: je deterministický a pestrý', () => {
  assert.deepEqual(generuj(2, 42), generuj(2, 42));
  for (const u of [1, 2, 3] as Uroven[]) {
    const zadani = new Set(Array.from({ length: 200 }, (_, i) => { const p = generuj(u, i + 1); return p.zadaniTex + (p.slovni ?? '') + JSON.stringify(p.stupnice ?? ''); }));
    assert.ok(zadani.size > 140, `úroveň ${u}: jen ${zadani.size} různých zadání`);
  }
  const znaky = new Set(Array.from({ length: 200 }, (_, i) => { const o = generuj(2, i + 1, { typ: 'porovnej' }).odpoved; return o.typ === 'porovnani' ? o.znak : ''; }));
  assert.deepEqual([...znaky].sort(), ['<', '=', '>']);
  // čtení mezi dílky opravdu leží mezi čárkami
  for (let s = 1; s <= 100; s++) {
    const p = generuj(3, s, { typ: 'interpolace' });
    assert.equal(kontrolaStupnice(p.stupnice!).k.j, 2n, p.id);
  }
});

test('kontrolní test: každý typ existuje na své úrovni', () => {
  for (const t of SADY.jednotky.test) {
    for (let seed = 1; seed <= 40; seed++) {
      const p = generuj(t.u, seed, { typ: t.typ });
      assert.ok(p.id.includes(t.typ!), `úroveň ${t.u}, typ ${t.typ}: vygenerováno ${p.id}`);
    }
  }
});

test('kontrola odpovědí: údaj s jednotkou', () => {
  const o = { typ: 'velicina' as const, hodnota: '3500', jednotka: 'm', tex: '' };
  assert.equal(zkontrolujOdpoved(o, '3500').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(o, '3 500').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(o, '3500 m').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(o, '3,5 km').stav, 'zkratit');
  assert.equal(zkontrolujOdpoved(o, '350').stav, 'spatne');
  assert.match(zkontrolujOdpoved(o, '3500 cm').zprava, /v m/);
  assert.equal(zkontrolujOdpoved(o, 'hodně').stav, 'neplatne');
  const m2 = { typ: 'velicina' as const, hodnota: '0.025', jednotka: 'm2', tex: '' };
  assert.equal(zkontrolujOdpoved(m2, '0,025').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(m2, '0,025 m2').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(m2, '250 cm2').stav, 'zkratit');
  assert.equal(zkontrolujOdpoved(m2, '0,25').stav, 'spatne');
  const t = { typ: 'velicina' as const, hodnota: '-7', jednotka: '°C', tex: '' };
  assert.equal(zkontrolujOdpoved(t, '-7').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(t, '−7 °C').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(t, '7').stav, 'spatne');
});
