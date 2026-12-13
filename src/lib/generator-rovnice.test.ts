import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj } from './generator-rovnice.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type ReseniZobrazeni, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { SADY } from './sady.ts';

/** všechny číselné výpočty v krocích (i v textu mezi $…$) a v závěru platí (zkouška, dosazení) */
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
  const q = (z: { c: number; j: number }) => (z.j === 1 ? String(z.c) : `${z.c}/${z.j}`);
  if (o.typ === 'koren') return `${o.tex.split(' = ')[0]} = ${q(o.hodnota)}`;
  if (o.typ === 'vzorec') return o.vyraz;
  if (o.typ === 'hodnota') return q(o.hodnota);
  if (o.typ === 'anoNe') return o.ano ? 'ano' : 'ne';
  if (o.typ === 'volba') return String(o.spravne);
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

/** Nezávislý výpočet: zápis rovnice nebo vzorce (text, jak ho píše žák) převedený na JavaScript. */
function jsFunkce(s: string, jmena: string[]): (...a: number[]) => number {
  const t = s
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/\^/g, '**')
    .replace(/\s+/g, '')
    // násobení bez znaménka: 3x, ab, 2(, )(, x(, 2π
    .replace(/([\dA-Za-zπρ)])(?=[A-Za-zπρ(])/g, '$1*');
  return new Function(...jmena.filter((j) => j !== 'π'), `const π = Math.PI; return ${t};`) as (...a: number[]) => number;
}
const blizko = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(b));

test('převod na JS v testu funguje', () => {
  assert.equal(jsFunkce('2(x + 1) - 3x', ['x'])(4), -2);
  assert.equal(jsFunkce('(x + 2)^2', ['x'])(1), 9);
  assert.equal(jsFunkce('0,5x + 1,2', ['x'])(2), 2.2);
  assert.ok(blizko(jsFunkce('2πr', ['r'])(1), 2 * Math.PI));
  assert.equal(jsFunkce('ρ*V', ['ρ', 'V'])(2, 3), 6);
  assert.equal(jsFunkce('((a + c)v)/2', ['a', 'c', 'v'])(1, 3, 2), 4);
});

test('generátor rovnic: postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí (${p.reseni.at(-1)!.reseni.zaverTex} × ${texSpravne(p)})`);
      let n = 0;
      for (const c of p.reseni) n += overPostup(c.reseni, p.id);
      if (!p.id.includes('-vzorec')) assert.ok(n > 0, `${p.id}: v postupu není nic k ověření`);
      const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
      assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
      // typické chyby dostanou svou radu
      if (p.odpoved.typ === 'vzorec') for (const ch of p.odpoved.chyby ?? []) assert.equal(zkontrolujOdpoved(p.odpoved, ch.vyraz).zprava, ch.zprava, `${p.id}: ${ch.vyraz}`);
      const vse = [p.zadaniTex, p.slovni, p.zobrazeniTex, p.pokyn, JSON.stringify(p.reseni)].join(' | ');
      assert.ok(!/NaN|undefined|Infinity|null(?!,)|\[object|\^\{1\}|\^1(?!\d)|\+ -|- -|\{-0\}|(?<![\d,}])1x/.test(vse), `${p.id}: ${p.zadaniTex} ${p.slovni}`);
      assert.ok(!/[+-] 0(?![,\d{])|\(x\)/.test(p.zadaniTex), `${p.id}: ${p.zadaniTex}`);
      assert.ok(!/\\[a-z]/.test((p.slovni ?? '').replace(/\$[^$]*\$/g, '') + (p.pokyn ?? '').replace(/\$[^$]*\$/g, '')), `${p.id}: LaTeX mimo $: ${p.slovni ?? p.pokyn}`);
    }
  }
});

test('generátor rovnic: výsledky jsou nezávisle správně (dosazení v JS)', () => {
  const pocty: Record<string, number> = {};
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      const typ = p.id.split('-')[1];
      pocty[typ] = (pocty[typ] ?? 0) + 1;
      const o = p.odpoved;
      if (o.typ === 'koren') {
        const [L, P] = o.rovnice.split(' = ');
        const x = o.tex.split(' = ')[0];
        const k = o.hodnota.c / o.hodnota.j;
        assert.ok(blizko(jsFunkce(L, [x])(k), jsFunkce(P, [x])(k)), `${p.id}: ${o.rovnice}, ${o.tex}`);
        // jediné řešení: rozdíl stran je lineární a nekonstantní
        const f = (t: number) => jsFunkce(L, [x])(t) - jsFunkce(P, [x])(t);
        assert.ok(!blizko(f(k + 1), 0), `${p.id}: víc řešení`);
        if (p.vahy) {
          const v = p.vahy;
          assert.equal(v.l.x * k + v.l.c, v.p.x * k + v.p.c, `${p.id}: váhy nejsou v rovnováze`);
          assert.ok(Number.isInteger(k) && k > 0, `${p.id}: závaží ${k}`);
        }
      } else if (o.typ === 'vzorec') {
        // dosaď za ostatní veličiny čísla, vypočítej neznámou z odpovědi a ověř původní vzorec
        const [L, P] = p.zadaniTex.includes('\\frac') ? [null, null] : p.zadaniTex.split(' = ');
        const zapis = { 'S = \\frac{a \\cdot v}{2}': ['S', '(a*v)/2'], 'S = \\frac{(a + c)v}{2}': ['S', '((a + c)v)/2'], 'ρ = \\frac{m}{V}': ['ρ', 'm/V'], 'p = \\frac{F}{S}': ['p', 'F/S'] }[p.zadaniTex] ?? [L!.replace(/\\,|\\cdot /g, (m) => (m === '\\,' ? '' : '*')), P!.replace(/\\,|\\cdot /g, (m) => (m === '\\,' ? '' : '*'))];
        const jmena = [...new Set((zapis.join(' ') + ' ' + o.vyraz).match(/[a-zA-Zρ]/g)!)].filter((j) => j !== 'π' && j !== o.nezname);
        for (const b of [1.3, -0.7, 2.9]) {
          const h = jmena.map((_, i) => b + 0.37 * i);
          const n = jsFunkce(o.vyraz, jmena)(...h);
          const vse = [...jmena, o.nezname];
          const hv = [...h, n];
          assert.ok(blizko(jsFunkce(zapis[0], vse)(...hv), jsFunkce(zapis[1], vse)(...hv)), `${p.id}: ${p.zadaniTex}, ${o.nezname} = ${o.vyraz}`);
        }
      } else if (o.typ === 'volba') {
        const z = p.zadaniTex.replace(/\^\{(\d+)\}/g, '^$1');
        const [L, P] = z.split(' = ');
        const f = (t: number) => jsFunkce(L, ['x'])(t) - jsFunkce(P, ['x'])(t);
        const k = f(1) - f(0);
        const spravne = !blizko(k, 0) ? 0 : blizko(f(0), 0) ? 2 : 1;
        assert.equal(o.spravne, spravne, `${p.id}: ${z}`);
      } else if (o.typ === 'anoNe') {
        const t = Number(p.pokyn!.match(/\$(-?\d+)\$/)![1]);
        const [L, P] = p.zadaniTex.split(' = ');
        assert.equal(blizko(jsFunkce(L, ['x'])(t), jsFunkce(P, ['x'])(t)), o.ano, `${p.id}: ${p.zadaniTex}, x = ${t}`);
      } else if (o.typ === 'hodnota') {
        assert.ok(o.hodnota.j === 1 && o.hodnota.c > 0, `${p.id}: odpověď ${o.tex}`);
      }
    }
  }
  for (const t of ['vahy', 'jednaUprava', 'dveUpravy', 'jeKoren', 'myslim', 'obeStrany', 'zavorky', 'minusZavorka', 'zlomkovyKoren', 'vzorec1', 'dosazeni', 'zlomky', 'desetinna', 'kolik', 'mocniny', 'vzorec2', 'slovni']) assert.ok((pocty[t] ?? 0) > 50, `typ ${t}: ${pocty[t]}`);
});

test('generátor rovnic: „kolik řešení“ má všechny tři možnosti', () => {
  const n = [0, 0, 0];
  for (let seed = 1; seed <= 300; seed++) {
    const p = generuj(3, seed, { typ: 'kolik' });
    if (p.odpoved.typ === 'volba') n[p.odpoved.spravne]++;
  }
  assert.ok(n.every((k) => k > 50), n.join(', '));
});

test('generátor rovnic: slovní úlohy ze zdrojů (Hejný, Jirotková 2010)', () => {
  // Jarda o 18 víc, celkem 86 → David 34, Jarda 52; obdélník: obvod 212, délka o 4 větší než dvojnásobek šířky → 72
  const druhy = new Set<string>();
  for (let seed = 1; seed <= 400; seed++) {
    const p = generuj(3, seed, { typ: 'slovni' });
    druhy.add(p.slovni!.slice(0, 12));
    const r = p.reseni[0].reseni;
    assert.ok(r.kroky.at(-1)!.popis.startsWith('Odpověď ověř'), p.id);
  }
  assert.ok(druhy.size >= 7, [...druhy].join(' | '));
});

test('generátor rovnic: kontrolní test má úlohy ze všech úrovní', () => {
  const s = SADY.rovnice;
  assert.ok(s.test.length >= 8);
  for (const t of s.test) {
    const p = s.generuj(t.u, 7, { typ: t.typ });
    assert.ok(p.id.includes(`-${t.typ}-`), `${t.typ} → ${p.id}`);
  }
});
