// Společná kontrola vygenerovaných příkladů pro testy generátorů (témata 2.34 až 2.37).

import assert from 'node:assert/strict';
import { postupSediSOdpovedi, prostyText, texSpravne, zkontrolujOdpoved, type Priklad } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { rozloz, STUPEN, type TvarUhlu } from './uhly.ts';
import type { Zlomek } from './zlomky.ts';

export const json = (x: unknown) => JSON.stringify(x, (_k, v) => (typeof v === 'bigint' ? String(v) : v));

const zlomekText = (z: Zlomek) => (z.j === 1 ? String(z.c) : `${z.c}/${z.j}`);

const napisUhel = (s: number, tvar: TvarUhlu) => (tvar === 'desetinne' ? String(s / STUPEN).replace('.', ',') : `${rozloz(s).d}°`);

export function napisOdpoved(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'volba') return String(o.spravne);
  if (o.typ === 'anoNe') return o.ano ? 'ano' : 'ne';
  if (o.typ === 'velicina') return o.hodnota.replace('.', ',');
  if (o.typ === 'cislo') return String(o.hodnota);
  if (o.typ === 'mrizka') return o.vzor;
  if (o.typ === 'desetinne') return (o.hodnota.n / 10 ** o.hodnota.d).toFixed(o.mist ?? o.hodnota.d).replace('.', ',');
  if (o.typ === 'uhel') return napisUhel(o.s, o.tvar);
  if (o.typ === 'bodSite') return `${o.x};${o.y}`;
  if (o.typ === 'bod') return `[${zlomekText(o.x)}; ${zlomekText(o.y)}]`;
  if (o.typ === 'hodnota') return zlomekText(o.hodnota);
  if (o.typ === 'hodnoty') return o.hodnoty.join('; ').replace(/\./g, ',');
  if (o.typ === 'vyraz') return o.vyraz;
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

/** Vše, co se u příkladu žákovi ukáže jako text s $…$. */
const texty = (p: Priklad) => [p.pokyn ?? '', p.slovni ?? '', p.napoveda ?? '', ...p.reseni.flatMap(({ reseni: r }) => [...r.kroky.map((k) => k.popis), ...(r.uvod ?? []).map((x) => x.text), ...(r.dodatky ?? []).map((x) => x.text)])];
const latexy = (p: Priklad) => [...p.reseni.flatMap(({ reseni: r }) => [...r.kroky.map((k) => k.latex ?? ''), r.zaverTex ?? '']), ...(p.zapisKonstrukce ?? []).map((x) => x ?? '')];

/** Postup vede k odpovědi, výpočty platí, odpověď i rady k chybám fungují, možnosti se neopakují. */
export function overPriklad(p: Priklad) {
  assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí (${p.reseni.at(-1)!.reseni.zaverTex})`);
  const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
  assert.equal(h.stav, 'spravne', `${p.id}: ${h.zprava}`);
  for (const t of texty(p)) {
    assert.ok(!/NaN|undefined|Infinity|null/.test(t), `${p.id}: ${t}`);
    assert.equal((t.match(/\$/g) ?? []).length % 2, 0, `${p.id}: lichý počet $: ${t}`);
    for (const m of t.match(/\$[^$]+\$/g) ?? []) for (const k of zkontrolujTex(m.slice(1, -1))) assert.ok(k.plati, `${p.id}: neplatí ${m}`);
  }
  for (const t of latexy(p)) for (const k of zkontrolujTex(t)) assert.ok(k.plati, `${p.id}: neplatí ${t}`);
  assert.ok(!/NaN|Infinity/.test(json(p)), p.id);
  assert.ok(texSpravne(p).length > 0);
  const o = p.odpoved;
  if (o.typ === 'volba') {
    assert.ok(o.moznosti.length >= 3, `${p.id}: ${o.moznosti}`);
    assert.equal(new Set(o.moznosti).size, o.moznosti.length, `${p.id}: stejné možnosti`);
    for (const m of o.moznosti) {
      assert.ok(!/[\\{}$]/.test(m), `${p.id}: LaTeX v možnosti ${m}`);
      // značky, které KaTeX v \text{} neumí, se vypíšou jako obyčejný text
      if (/[∈∩∪∥⊥∢↦↔△₀-₉]/.test(m)) assert.equal(prostyText(`\\text{${m}}`, 99), m, p.id);
    }
  }
  if (o.typ === 'mrizka') {
    const [v, w] = [o.vzor.split('/').length, o.vzor.split('/')[0].length];
    assert.ok(v <= o.vyska && w <= o.sirka, `${p.id}: vzor se nevejde do sítě`);
    for (const rd of o.rady ?? []) assert.equal(zkontrolujOdpoved(o, rd.vzor).zprava, rd.zprava, p.id);
  }
  if (o.typ === 'bodSite' || o.typ === 'bod') {
    for (const rd of o.rady ?? []) {
      const v = zkontrolujOdpoved(o, o.typ === 'bod' ? `[${String(rd.x).replace('.', ',')}; ${String(rd.y).replace('.', ',')}]` : `${rd.x};${rd.y}`);
      assert.deepEqual([v.stav, v.zprava], ['spatne', rd.zprava], p.id);
    }
  }
  if (o.typ === 'uhel') {
    assert.ok(o.s > 0 && o.s < 180 * STUPEN, p.id);
    for (const rd of o.rady ?? []) assert.equal(zkontrolujOdpoved(o, napisUhel(rd.s, o.tvar)).zprava, rd.zprava, p.id);
  }
  if (o.typ === 'hodnoty') for (const c of o.hlasky?.chyby ?? []) assert.equal(zkontrolujOdpoved(o, c.hodnoty.join('; ')).zprava, c.zprava, p.id);
  if (o.typ === 'hodnota') for (const c of o.rady ?? []) assert.equal(zkontrolujOdpoved(o, zlomekText(c)).zprava, c.zprava, p.id);
  if (o.typ === 'velicina') {
    const x = Number(o.hodnota);
    const tol = Number(o.tolerance ?? 0);
    assert.ok(x > 0, p.id);
    const f = (y: number) => zkontrolujOdpoved(o, String(Math.round(y * 1000) / 1000).replace('.', ',')).stav;
    if (tol) for (const s of [-1, 1]) assert.equal(f(x + s * tol), 'spravne', `${p.id}: mez ${s}`);
    for (const s of [-1, 1]) if (x + s * 1.5 * tol - 0.01 > 0) assert.ok(['spatne', ...(o.zaokrouhleno ? ['zkratit'] : [])].includes(f(x + s * (1.5 * tol + 0.01))), `${p.id}: za mezí ${s}`);
    for (const rd of o.rady ?? []) assert.equal(zkontrolujOdpoved(o, rd.hodnota.replace('.', ',')).zprava, rd.zprava, p.id);
  }
}
