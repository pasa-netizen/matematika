import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj } from './generator-lomene.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type ReseniZobrazeni, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { SADY } from './sady.ts';

/** všechny výpočty v krocích (i v textu mezi $…$) a v závěru platí, i rovnosti mnohočlenů */
function overPostup(r: ReseniZobrazeni, co: string): number {
  // u rovnic rovnost s neznámou neplatí pro každé číslo; kořen ověřuje další test
  const promenne = !/-(rovnice|slovni|hodnota)/.test(co);
  const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex ?? ''];
  let n = 0;
  for (const t of texty) {
    for (const k of zkontrolujTex(t, { promenne })) {
      assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
      n++;
    }
  }
  return n;
}

/** Správná odpověď tak, jak by ji napsal žák. */
function napisOdpoved(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'lomeny' || o.typ === 'mnohoclen') return o.vyraz.replace(/\^\{(\d+)\}/g, '^$1');
  if (o.typ === 'korenL') return o.hodnota ? `${o.hodnota.c}/${o.hodnota.j}` : 'nemá řešení';
  if (o.typ === 'celaSeznam') return o.hodnoty.join(', ');
  if (o.typ === 'hodnota') return `${o.hodnota.c}/${o.hodnota.j}`;
  if (o.typ === 'anoNe') return o.ano ? 'ano' : 'ne';
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

/** Nezávislý výpočet: výraz v LaTeXu převedený na JavaScript (bez knihovny lomených výrazů). */
function js(tex: string, x: number): number {
  let s = tex.replace(/\\left|\\right/g, '').replace(/\^\{(\d+)\}/g, '**$1').replace(/\\%/g, '');
  // zlomky zevnitř ven
  for (let i = 0; i < 6; i++) s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))');
  s = s.replace(/\\cdot/g, '*').replace(/:/g, '/').replace(/\\,/g, '').replace(/\s+/g, '');
  s = s.replace(/([0-9a-z)])(?=[a-z(])/g, '$1*').replace(/[a-z]/g, '(X)');
  s = s.replace(/(^|[(*/+-])-(\([^()]*\)\*\*\d+)/g, '$1-1*$2');
  return new Function('X', `return ${s};`)(x);
}
const blizko = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(b));
const BODY = [1.37, -2.71, 0.43, 11.3];

for (const u of [1, 2, 3] as Uroven[])
  test(`generátor lomených výrazů, úroveň ${u}: postupy platí a odpovídají kontrole odpovědi`, () => {
    for (let seed = 1; seed <= 1200; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí (${p.reseni.at(-1)!.reseni.zaverTex} × ${texSpravne(p)})`);
      let n = 0;
      for (const c of p.reseni) n += overPostup(c.reseni, p.id);
      if (!/-(smysl|jeSpravne|rovnice)/.test(p.id)) assert.ok(n > 0, `${p.id}: v postupu není nic k ověření`);
      const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
      assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
      if (p.odpoved.typ === 'mnohoclen' || p.odpoved.typ === 'lomeny') {
        for (const ch of p.odpoved.chyby ?? []) assert.equal(zkontrolujOdpoved(p.odpoved, ch.vyraz).zprava, ch.zprava, `${p.id}: ${ch.vyraz}`);
      }
      const vse = p.zadaniTex + (p.slovni ?? '') + (p.zobrazeniTex ?? '') + (p.pokyn ?? '') + JSON.stringify(p.reseni.map((c) => [c.reseni.kroky, c.reseni.zaverTex]));
      assert.ok(!/NaN|undefined|Infinity|null|\[object|\^\{1\}|\+ -|- -|\{-0\}|(?<![\d,}])1[a-z(]/.test(vse.replace(/\\[a-z]+/g, ' ')), `${p.id}: ${vse}`);
      assert.ok(!/\\[a-z]/.test((p.slovni ?? '').replace(/\$[^$]*\$/g, '') + (p.pokyn ?? '').replace(/\$[^$]*\$/g, '')), `${p.id}: LaTeX mimo $`);
    }
  });

test('generátor lomených výrazů: výsledky jsou nezávisle správně (dosazení v JS)', () => {
  let n = 0;
  for (const u of [1, 2, 3] as Uroven[])
    for (let seed = 1; seed <= 1000; seed++) {
      const p = generuj(u, seed);
      const o = p.odpoved;
      if (o.typ === 'lomeny' && !/[a-z].*[a-z]/.test([...new Set(p.zadaniTex.replace(/\\[a-z]+/g, '').match(/[a-z]/g))].join(''))) {
        for (const x of BODY) assert.ok(blizko(js(o.tex, x), js(p.zadaniTex, x)), `${p.id}: ${p.zadaniTex} = ${o.tex}, x = ${x}`);
        n++;
      } else if (o.typ === 'korenL' || p.id.includes('-slovni-')) {
        const [l, pr] = p.zadaniTex.split(' = ');
        const k = o.typ === 'korenL' ? o.hodnota : o.typ === 'hodnota' ? o.hodnota : null;
        if (k) assert.ok(blizko(js(l, k.c / k.j), js(pr, k.c / k.j)), `${p.id}: ${p.zadaniTex}, ${k.c}/${k.j}`);
        else {
          // kořen neexistuje: rozdíl stran nemění znaménko přes nulu v žádném čísle z husté sítě
          for (let i = -200; i <= 200; i++) {
            const d = js(l, i / 2) - js(pr, i / 2);
            assert.ok(!Number.isFinite(d) || Math.abs(d) > 1e-9, `${p.id}: ${p.zadaniTex} platí pro ${i / 2}`);
          }
        }
        n++;
      } else if (o.typ === 'celaSeznam') {
        // ve vyloučených číslech je jmenovatel nula, jinde ne
        const jm = p.zadaniTex.match(/^\\frac\{((?:[^{}]|\{[^{}]*\})*)\}\{((?:[^{}]|\{[^{}]*\})*)\}$/)![2];
        for (let i = -40; i <= 40; i++) assert.equal(js(jm, i) === 0, o.hodnoty.includes(i), `${p.id}: ${jm}, ${i}`);
        n++;
      } else if (o.typ === 'mnohoclen') {
        for (const x of BODY) assert.ok(blizko(js(p.zadaniTex.split(' = ')[0], x), js(p.zadaniTex.split(' = ')[1].replace('?', o.tex), x)), p.id);
        n++;
      } else if (o.typ === 'hodnota') {
        const x = Number(p.pokyn!.match(/= (-?\d+)\$/)![1]);
        assert.ok(blizko(js(p.zadaniTex, x), o.hodnota.c / o.hodnota.j), `${p.id}: ${p.zadaniTex}`);
        n++;
      } else if (o.typ === 'anoNe') {
        const [l, pr] = p.zadaniTex.split(' \\overset{?}{=} ');
        assert.equal(BODY.every((x) => blizko(js(l, x), js(pr, x))), o.ano, `${p.id}: ${p.zadaniTex}`);
        n++;
      }
    }
  assert.ok(n > 2800, `ověřeno jen ${n}`);
});

test('generátor lomených výrazů: je deterministický a pestrý', () => {
  assert.deepEqual(generuj(2, 42), generuj(2, 42));
  for (const u of [1, 2, 3] as Uroven[]) {
    const zadani = new Set(Array.from({ length: 200 }, (_, i) => { const p = generuj(u, i + 1); return p.zadaniTex + (p.slovni ?? '') + (p.pokyn ?? ''); }));
    assert.ok(zadani.size > 170, `úroveň ${u}: jen ${zadani.size} různých zadání`);
  }
});

test('generátor lomených výrazů: rovnice bez řešení i s řešením, obě odpovědi ano/ne', () => {
  const reseni = new Set<boolean>();
  const ano = new Set<boolean>();
  for (let seed = 1; seed <= 100; seed++) {
    const o = generuj(3, seed, { typ: 'rovnice3' }).odpoved;
    if (o.typ === 'korenL') reseni.add(!!o.hodnota);
    const a = generuj(1, seed, { typ: 'jeSpravne' }).odpoved;
    if (a.typ === 'anoNe') ano.add(a.ano);
  }
  assert.equal(reseni.size, 2);
  assert.equal(ano.size, 2);
});

test('kontrolní test lomených výrazů: každý typ existuje na své úrovni', () => {
  for (const t of SADY.lomene.test)
    for (let seed = 1; seed <= 40; seed++) {
      const p = generuj(t.u, seed, { typ: t.typ });
      assert.ok(p.id.includes(`-${t.typ!}-`), `úroveň ${t.u}, typ ${t.typ}: vygenerováno ${p.id}`);
    }
});
