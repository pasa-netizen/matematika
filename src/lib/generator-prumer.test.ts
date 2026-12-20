import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, TYPY } from './generator-prumer.ts';
import { prumer, soucet } from './statistika.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type Uroven } from './priklad.ts';
import { textD } from './desetinna.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { SADY } from './sady.ts';

export function overPostup(p: Priklad): number {
  let n = 0;
  for (const c of p.reseni) {
    const r = c.reseni;
    const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex ?? ''];
    for (const t of texty) {
      for (const k of zkontrolujTex(t)) {
        assert.ok(k.plati, `${p.id}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
        n++;
      }
    }
  }
  return n;
}

export function napisOdpoved(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'cislo') return String(o.hodnota);
  if (o.typ === 'desetinne') return textD(o.hodnota).replace(/\s/g, '');
  if (o.typ === 'volba') return String(o.spravne);
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

/** Společné kontroly každého vygenerovaného příkladu. */
export function zkontrolujPriklad(p: Priklad) {
  assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí (${p.reseni.at(-1)!.reseni.zaverTex})`);
  overPostup(p);
  const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
  assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
  const o = p.odpoved;
  if (o.typ === 'desetinne') {
    assert.equal(zkontrolujOdpoved(o, textD({ n: o.hodnota.n + 1, d: o.hodnota.d })).stav, 'spatne', p.id);
    assert.ok(o.hodnota.d <= 2, `${p.id}: moc desetinných míst`);
  }
  if (o.typ === 'cislo') assert.equal(zkontrolujOdpoved(o, String(o.hodnota + 1)).stav, 'spatne');
  if (o.typ === 'volba') {
    assert.ok(o.spravne >= 0 && o.spravne < o.moznosti.length, p.id);
    assert.equal(new Set(o.moznosti).size, o.moznosti.length, `${p.id}: stejné možnosti`);
  }
  const text = (p.slovni ?? '') + JSON.stringify(p.diagram ?? {}) + p.napoveda + JSON.stringify(p.reseni);
  assert.ok(!/NaN|undefined|Infinity|−0\b/.test(text), `${p.id}: ${text.slice(0, 300)}`);
  assert.ok(texSpravne(p).length > 0);
  for (const t of [p.slovni ?? '', p.napoveda, ...p.reseni.flatMap((c) => c.reseni.kroky.map((k) => k.popis))]) assert.equal((t.match(/\$/g) ?? []).length % 2, 0, `${p.id}: lichý počet $ v ${t}`);
  assert.ok(!/\s{2}|\s[.,?]/.test(p.slovni ?? ''), `${p.id}: mezery v zadání „${p.slovni}“`);
}

const typ = (p: Priklad) => p.id.split('-')[2];

test('postupy platí, odpověď sedí s postupem i s kontrolou', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 600; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      zkontrolujPriklad(p);
    }
  }
});

test('nezávislý přepočet průměru z čísel v zadání', () => {
  for (const u of [1, 2] as Uroven[]) {
    for (let seed = 1; seed <= 300; seed++) {
      const p = generuj(u, seed);
      const t = typ(p);
      if ((t === 'prumerCisel' || t === 'prumerSlovni' || t === 'prumerDesetinny') && p.odpoved.typ === 'desetinne') {
        const cisla = p.slovni!.replace(/(\d) (\d{3})/g, '$1$2').match(/\d+(,\d+)?/g)!.map((x) => Number(x.replace(',', '.')));
        // u slovních úloh je první číslo někdy počet (dní, zápasů): vezmi posledních n čísel
        const hodnoty = cisla.slice(-p.reseni[0].reseni.kroky[0].latex!.split(' + ').length);
        assert.equal(Number(textD(p.odpoved.hodnota).replace(',', '.').replace(/\s/g, '')), prumer(hodnoty), p.id);
      }
      if (t === 'prumerZGrafu' && p.diagram?.druh === 'sloupcovy' && p.odpoved.typ === 'desetinne') {
        assert.equal(p.odpoved.hodnota.n / 10 ** p.odpoved.hodnota.d, prumer(p.diagram.rady[0].hodnoty), p.id);
        const [od, doo, k] = p.diagram.osa;
        for (const h of p.diagram.rady[0].hodnoty) assert.ok(h > od && h < doo && Number.isInteger(h / k), `${p.id}: ${h} mimo mřížku`);
      }
      if (t === 'prumerZnamek' && p.diagram?.druh === 'tabulka' && p.odpoved.typ === 'desetinne') {
        const c = p.diagram.radky.slice(0, -1).map((r) => Number(r[1]));
        const x = soucet(c.map((ci, i) => ci * (i + 1))) / soucet(c);
        assert.ok(Math.abs(p.odpoved.hodnota.n / 10 ** p.odpoved.hodnota.d - x) <= 0.005 + 1e-9, p.id);
      }
      if (t === 'aspon' && p.odpoved.typ === 'desetinne') assert.ok(p.odpoved.hodnota.n > 0 && p.odpoved.hodnota.d === 0, p.id);
    }
  }
});

test('každý typ se dá vygenerovat, test je složený z existujících typů, generátor je deterministický', () => {
  for (const u of [1, 2, 3] as Uroven[]) for (const [t] of TYPY[u]) for (let s = 1; s <= 40; s++) assert.equal(typ(generuj(u, s, { typ: t })), t);
  for (const t of SADY.prumer.test) assert.ok(TYPY[t.u].some(([n]) => n === t.typ), t.typ);
  assert.deepEqual(generuj(2, 42), generuj(2, 42));
});
