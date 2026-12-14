import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bezOtazky, generuj } from './generator-slovni-rovnice.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type ReseniZobrazeni, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { textCas } from './cas.ts';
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

/** Správná odpověď tak, jak by ji napsal žák. */
function napisOdpoved(p: Priklad): string {
  const o = p.odpoved;
  const q = (z: { c: number; j: number }) => (z.j === 1 ? String(z.c) : [2, 4, 5, 10, 20, 25, 50, 100].includes(z.j) ? String(z.c / z.j).replace('.', ',') : `${z.c}/${z.j}`);
  if (o.typ === 'hodnota') return q(o.hodnota);
  if (o.typ === 'cas') return textCas(o.min);
  if (o.typ === 'anoNe') return o.ano ? 'ano' : 'ne';
  if (o.typ === 'volba') return String(o.spravne);
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

test('bez otázky: odstraní jen závěrečné otázky', () => {
  assert.equal(bezOtazky('V 10.00 vyšel Petr. Dohoní ho ještě před cílem? Když ano, jak daleko od Plzně?'), 'V 10.00 vyšel Petr.');
  assert.equal(bezOtazky('Máme 6 l roztoku. Kolik litrů vody přilít?'), 'Máme 6 l roztoku.');
});

test('generátor slovních úloh: postupy platí a odpovídají kontrole odpovědi', () => {
  const pocty: Record<string, number> = {};
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 600; seed++) {
      const p = generuj(u, seed);
      const typ = p.id.split('-')[1];
      pocty[typ] = (pocty[typ] ?? 0) + 1;
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí (${p.reseni.at(-1)!.reseni.zaverTex} × ${texSpravne(p)})`);
      let n = 0;
      for (const c of p.reseni) n += overPostup(c.reseni, p.id);
      if (typ !== 'ktera') assert.ok(n > 0, `${p.id}: v postupu není nic k ověření`);
      const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
      assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
      const vse = [p.zadaniTex, p.slovni, JSON.stringify(p.reseni)].join(' | ');
      assert.ok(!/NaN|undefined|Infinity|null(?!,)|\[object|\+ -|- -|(?<![\d,}])1x/.test(vse), `${p.id}: ${p.slovni}`);
      assert.ok(!/\\[a-z]/.test((p.slovni ?? '').replace(/\$[^$]*\$/g, '')), `${p.id}: LaTeX mimo $: ${p.slovni}`);
      assert.ok(!/\d\.\d/.test((p.slovni ?? '').replace(/\$[^$]*\$/g, '').replace(/\b\d{1,2}\.\d{2}\b/g, '')), `${p.id}: desetinná tečka: ${p.slovni}`);
      assert.ok(p.slovni!.trim().endsWith('?') || p.slovni!.trim().endsWith('.'), `${p.id}: ${p.slovni}`);
      assert.equal((p.slovni!.match(/\?/g) ?? []).length, 1, `${p.id}: víc otázek: ${p.slovni}`);
      // výsledek má smysl: kladný
      if (p.odpoved.typ === 'hodnota') assert.ok(p.odpoved.hodnota.c > 0, `${p.id}: ${p.odpoved.tex}`);
      if (p.odpoved.typ === 'cas') assert.ok(p.odpoved.min > 0 && p.odpoved.min < 24 * 60, `${p.id}: ${p.odpoved.min}`);
    }
  }
  for (const t of ['draha', 'cast', 'ktera', 'proti1', 'proti', 'dohanen', 'naskok', 'prace', 'smes', 'kusy', 'roztok', 'protiCas', 'dohanenCas', 'tamZpet', 'pracePredem', 'pritokOdtok', 'dobaJednoho', 'redeni', 'teplota']) assert.ok((pocty[t] ?? 0) > 30, `typ ${t}: ${pocty[t]}`);
});

test('generátor slovních úloh: výsledky jsou nezávisle správně', () => {
  for (let seed = 1; seed <= 300; seed++) {
    // proti sobě: (v1 + v2) · t = s
    const p = generuj(2, seed, { typ: 'proti' });
    const cisla = (p.slovni!.match(/\d+(,\d+)?(?= km)/g) ?? []).map((x) => Number(x.replace(',', '.')));
    const v = (p.slovni!.match(/(\d+) km\/h/g) ?? []).map((x) => Number(x.split(' ')[0]));
    const s = cisla[0];
    if (p.odpoved.typ === 'hodnota' && p.jednotka === 'min') {
      const t = p.odpoved.hodnota.c / 60;
      assert.ok(Math.abs((v[0] + v[1]) * t - s) < 1e-9, `${p.id}: ${p.slovni}`);
    }
  }
  for (let seed = 1; seed <= 300; seed++) {
    // směs: c1 x + c2 y = cena · celkem, kontrola z odpovědi
    const p = generuj(3, seed, { typ: 'teplota' });
    const t = (p.slovni!.match(/(\d+) °C/g) ?? []).map((x) => Number(x.split(' ')[0]));
    const l = (p.slovni!.match(/(\d+) l/g) ?? []).map((x) => Number(x.split(' ')[0]));
    const o = p.odpoved.typ === 'hodnota' ? p.odpoved.hodnota.c / p.odpoved.hodnota.j : NaN;
    if (p.jednotka === '°C') assert.ok(Math.abs(l[0] * (t[0] - o) - l[1] * (o - t[1])) < 1e-9, `${p.id}: ${p.slovni}`);
    else assert.ok(Math.abs(l[0] * (t[0] - t[2]) - o * (t[2] - t[1])) < 1e-9, `${p.id}: ${p.slovni}`);
  }
});

test('generátor slovních úloh: „která rovnice“ má správnou možnost', () => {
  const n = [0, 0, 0];
  for (let seed = 1; seed <= 300; seed++) {
    const p = generuj(1, seed, { typ: 'ktera' });
    if (p.odpoved.typ === 'volba') n[p.odpoved.spravne]++;
  }
  assert.ok(n.every((k) => k > 40), n.join(', '));
});

test('generátor slovních úloh: kontrolní test má úlohy ze všech úrovní', () => {
  const s = SADY.slovniRovnice;
  assert.ok(s.test.length >= 8);
  for (const t of s.test) {
    const p = s.generuj(t.u, 7, { typ: t.typ });
    assert.ok(p.id.includes(`-${t.typ}-`), `${t.typ} → ${p.id}`);
  }
});
