import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, POCET_SLOVNICH, TYPY } from './generator-hranoly.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { SADY } from './sady.ts';

/** všechny výpočty v krocích (i v textu mezi $…$) platí */
function overPostup(p: Priklad): number {
  let pocet = 0;
  for (const c of p.reseni) {
    const r = c.reseni;
    const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex ?? '', ...(c.nadpis?.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))];
    for (const t of texty) {
      for (const k of zkontrolujTex(t)) {
        assert.ok(k.plati, `${p.id}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo}`);
        pocet++;
      }
    }
  }
  return pocet;
}

/** Správná odpověď tak, jak by ji napsal žák. */
function napisOdpoved(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'velicina') return o.hodnota.replace('.', ',');
  if (o.typ === 'cislo') return String(o.hodnota);
  if (o.typ === 'anoNe') return o.ano ? 'ano' : 'ne';
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

/** Číselná hodnota z LaTeXu: 4{,}5 → 4.5, 43\,200 → 43200. */
const cislo = (t: string) => Number(t.replace(/\\,/g, '').replace('{,}', '.'));

test('postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí`);
      const n = overPostup(p);
      assert.ok(n >= 1, `${p.id}: nic se neověřilo`);
      const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
      assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
      if (p.odpoved.typ === 'velicina') {
        assert.ok(p.jednotka, `${p.id}: chybí jednotka u políčka`);
        assert.equal(zkontrolujOdpoved(p.odpoved, `${napisOdpoved(p)} ${p.jednotka}`).stav, 'spravne', `${p.id}: s jednotkou`);
      }
      const text = p.zadaniTex + (p.slovni ?? '') + (p.zobrazeniTex ?? '') + (p.pokyn ?? '') + JSON.stringify(p.obrazekTeleso ?? {});
      assert.ok(!/NaN|undefined|Infinity|null/.test(text), `${p.id}: ${text}`);
      assert.ok(texSpravne(p).length > 0);
      if (p.slovni) assert.equal((p.slovni.match(/\$/g) ?? []).length % 2, 0, `${p.id}: lichý počet $`);
      // obrázek hranolu: konečná čísla, kladná výška, podstava proti směru hodin
      const hr = p.obrazekTeleso?.hranol;
      if (hr) {
        assert.ok(hr.v > 0 && hr.podstava.length >= 3, p.id);
        assert.ok(hr.podstava.flat().every(Number.isFinite), p.id);
        let o = 0;
        for (let i = 0; i < hr.podstava.length; i++) {
          const [a, b] = [hr.podstava[i], hr.podstava[(i + 1) % hr.podstava.length]];
          o += a[0] * b[1] - b[0] * a[1];
        }
        assert.ok(o > 0, `${p.id}: podstava po směru hodin`);
      }
    }
  }
});

test('nezávislý přepočet: objem, povrch a plášť z rozměrů v zadání', () => {
  let n = 0;
  const f: Record<string, number> = { mm: 0.001, cm: 0.01, dm: 0.1, m: 1 };
  for (const u of [1, 2] as Uroven[]) {
    for (let seed = 1; seed <= 800; seed++) {
      const p = generuj(u, seed);
      if (!p.zobrazeniTex || p.odpoved.typ !== 'velicina' || !p.pokyn) continue;
      const m = [...p.zobrazeniTex.matchAll(/(v_a|v_l|S_p|[abcdv]) = ([\d{},\\]+)\\ \\text\{(mm|cm|dm|m)\}(\^[23])?/g)];
      const x: Record<string, number> = {};
      for (const y of m) x[y[1]] = cislo(y[2]) * f[y[3]] ** (y[4] ? Number(y[4][1]) : 1);
      const cil = p.zobrazeniTex.match(/(V|S_\{pl\}|S) = \\;\?/)?.[1];
      if (!cil || x.v === undefined) continue;
      const t = p.pokyn;
      let Sp: number;
      let o = NaN;
      if (x.S_p !== undefined) Sp = x.S_p;
      else if (/pravoúhlý/.test(t)) [Sp, o] = [(x.a * x.b) / 2, x.a + x.b + (x.c ?? NaN)];
      else if (/šestiúhelník/.test(t)) [Sp, o] = [3 * x.a * x.v_a, 6 * x.a];
      else if (/trojúhelník/.test(t)) [Sp, o] = [(x.a * x.v_a) / 2, x.a + (x.b ?? NaN) + (x.c ?? NaN)];
      else if (/kosočtverec/.test(t)) [Sp, o] = [x.a * x.v_a, 4 * x.a];
      else if (/rovnoběžník/.test(t)) [Sp, o] = [x.a * x.v_a, 2 * (x.a + (x.b ?? NaN))];
      else if (/lichoběžník/.test(t)) [Sp, o] = [((x.a + x.c) * x.v_l) / 2, x.a + (x.b ?? NaN) + x.c + (x.d ?? NaN)];
      else if (/čtverec/.test(t)) [Sp, o] = [x.a * x.a, 4 * x.a];
      else if (/obdélník/.test(t)) [Sp, o] = [x.a * x.b, 2 * (x.a + x.b)];
      else continue;
      const ocek = cil === 'V' ? Sp * x.v : cil === 'S' ? 2 * Sp + o * x.v : o * x.v;
      const ji = p.odpoved.jednotka;
      const k = ji === 'l' ? 0.001 : f[ji.slice(0, -1)] ** Number(ji.slice(-1));
      const ma = Number(p.odpoved.hodnota) * k;
      assert.ok(Math.abs(ma - ocek) < 1e-9 * Math.max(1, ocek), `${p.id}: ${p.zobrazeniTex} → ${p.odpoved.hodnota} ${ji}, čekám ${ocek / k}`);
      n++;
    }
  }
  assert.ok(n > 600, `přepočteno jen ${n}`);
});

test('všechny typy a slovní úlohy se objeví', () => {
  for (const [u, typy] of Object.entries(TYPY)) {
    const videno = new Set<string>();
    for (let seed = 1; seed <= 400; seed++) videno.add(generuj(Number(u) as Uroven, seed).id.split('-')[1]);
    for (const t of typy) assert.ok(videno.has(t), `úroveň ${u}: typ ${t} se neobjevil`);
  }
  const zacatky = new Set<string>();
  for (let seed = 1; seed <= 600; seed++) {
    const p = generuj(3, seed, { typ: 'slovni' });
    zacatky.add(p.slovni!.split(' ').slice(0, 2).join(' '));
  }
  assert.ok(zacatky.size >= POCET_SLOVNICH - 1, `slovní úlohy: ${[...zacatky].join(' | ')}`);
});

test('kontrolní test: sada a typy existují', () => {
  const sada = SADY.hranoly;
  for (const t of sada.test) assert.ok(TYPY[t.u].includes(t.typ!), `${t.typ} na úrovni ${t.u}`);
  for (let seed = 1; seed <= 30; seed++) for (const t of sada.test) assert.ok(sada.generuj(t.u, seed, { typ: t.typ }));
});
