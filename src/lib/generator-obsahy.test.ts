import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generujMnohouhelniky, generujRovnobezniky, generujTrojuhelniky, obsahBodu, skyline, TYPY } from './generator-obsahy.ts';
import { bunky, stranySite } from './obsahy.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { SADY } from './sady.ts';

const GEN = { mnohouhelniky: generujMnohouhelniky, trojuhelniky: generujTrojuhelniky, rovnobezniky: generujRovnobezniky };

/** všechny výpočty v krocích (i v textu mezi $…$) platí */
function overPostup(p: Priklad) {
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
  assert.ok(pocet >= 1, `${p.id}: nic se neověřilo`);
}

/** Správná odpověď tak, jak by ji napsal žák. */
function napisOdpoved(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'velicina') return o.hodnota.replace('.', ',');
  if (o.typ === 'cislo') return String(o.hodnota);
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

/** Číselná hodnota z LaTeXu: 4{,}5 → 4.5, 43\,200 → 43200. */
const cislo = (t: string) => Number(t.replace(/\\,/g, '').replace('{,}', '.'));

test('skyline: obsah je součet výšek sloupců', () => {
  const b = skyline([2, 2, 4, 1]);
  assert.equal(obsahBodu(b), 9);
  assert.deepEqual(stranySite(b), [4, 1, 1, 3, 1, 2, 2, 2]);
});

for (const [nazev, gen] of Object.entries(GEN)) {
  test(`${nazev}: postupy platí a odpovídají kontrole odpovědi`, () => {
    for (const u of [1, 2, 3] as Uroven[]) {
      for (let seed = 1; seed <= 1200; seed++) {
        const p = gen(u, seed);
        assert.equal(p.uroven, u);
        assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí`);
        overPostup(p);
        const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
        assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
        if (p.odpoved.typ === 'velicina') {
          assert.ok(p.jednotka, `${p.id}: chybí jednotka u políčka`);
          assert.equal(zkontrolujOdpoved(p.odpoved, `${napisOdpoved(p)} ${p.jednotka}`).stav, 'spravne', `${p.id}: s jednotkou`);
        }
        const text = p.zadaniTex + (p.slovni ?? '') + (p.zobrazeniTex ?? '') + (p.pokyn ?? '') + JSON.stringify(p.obrazekObsah ?? {});
        assert.ok(!/NaN|undefined|Infinity|null/.test(text), `${p.id}: ${text}`);
        assert.ok(texSpravne(p).length > 0);
        if (p.slovni) assert.equal((p.slovni.match(/\$/g) ?? []).length % 2, 0, `${p.id}: lichý počet $`);
        // útvar v síti: odpověď sedí s obsahem spočítaným ze souřadnic, nebo s obvodem
        const o = p.obrazekObsah;
        if (o?.sit && p.odpoved.typ === 'velicina') {
          const S = obsahBodu(o.body);
          if (p.odpoved.jednotka === 'cm2') assert.equal(Number(p.odpoved.hodnota), S, `${p.id}: síť ${JSON.stringify(o.body)}`);
          else assert.equal(Number(p.odpoved.hodnota), stranySite(o.body)!.reduce((a, b) => a + b, 0), p.id);
          assert.ok(o.body.every(([x, y]) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0), p.id);
          if (p.id.includes('sitObsah')) assert.equal(bunky(o.body).jine.length, 0, p.id);
        }
      }
    }
  });
}

test('nezávislý přepočet vzorcových příkladů', () => {
  let n = 0;
  for (const gen of Object.values(GEN)) {
    for (const u of [1, 2] as Uroven[]) {
      for (let seed = 1; seed <= 600; seed++) {
        const p = gen(u, seed);
        const z = p.zobrazeniTex ?? '';
        if (p.odpoved.typ !== 'velicina' || p.slovni) continue;
        // jen zadání ve stejné jednotce
        const jedn = new Set([...z.matchAll(/\\text\{([a-z]+)\}/g)].map((m) => m[1]));
        if (jedn.size !== 1) continue;
        const v = Object.fromEntries([...z.matchAll(/([a-zS]|v_[abc]|u_[12]) = (\d+(?:\{,\}\d+)?)/g)].map((m) => [m[1], cislo(m[2])]));
        const x = Number(p.odpoved.hodnota);
        const hledam = z.match(/([a-zS]|v_[abc]) = \\;\?/)?.[1];
        let ocek: number | undefined;
        const vk = Object.keys(v).find((k) => k.startsWith('v_'));
        if (p.id.includes('-obdelnik-')) ocek = 'b' in v ? (hledam === 'o' ? 2 * (v.a + v.b) : v.a * v.b) : hledam === 'o' ? 4 * v.a : v.a * v.a;
        else if (p.id.startsWith('tr') && p.id.includes('-trojuhelnik-')) ocek = 'b' in v && !vk ? (v.a * v.b) / 2 : (Object.entries(v).find(([k]) => !k.startsWith('v_'))![1] * v[vk!]) / 2;
        else if (p.id.includes('-lichobeznik-')) ocek = ((v.a + v.c) * v.v) / 2;
        else if (p.id.includes('-kosoctverec-')) ocek = (v.u_1 * v.u_2) / 2;
        else if (p.id.includes('-rovnobeznik-') || p.id.includes('-past-')) ocek = Object.entries(v).find(([k]) => k === 'a' || k === 'b')![1] * v[vk!];
        else if (p.id.includes('-zpet-') && hledam?.startsWith('v_') && p.id.startsWith('tr')) ocek = (2 * v.S) / Object.entries(v).find(([k]) => k !== 'S')![1];
        else if (p.id.includes('-zpet-') && p.id.startsWith('tr')) ocek = (2 * v.S) / v[vk!];
        else if (p.id.includes('-zpet-') && hledam === 'v_a') ocek = v.S / v.a;
        else if (p.id.includes('-zpet-') && hledam === 'v' ) ocek = (2 * v.S) / (v.a + v.c);
        else if (p.id.includes('-zpet-') && hledam === 'c') ocek = (2 * v.S) / v.v - v.a;
        if (ocek === undefined) continue;
        assert.ok(Math.abs(ocek - x) < 1e-9, `${p.id}: ${z} → ${x}, čekám ${ocek}`);
        n++;
      }
    }
  }
  assert.ok(n > 500, `přepočítáno jen ${n}`);
});

test('generátory jsou deterministické a pestré', () => {
  for (const [nazev, gen] of Object.entries(GEN)) {
    assert.deepEqual(gen(2, 42), gen(2, 42));
    for (const u of [1, 2, 3] as Uroven[]) {
      const typy = new Set<string>();
      const zadani = new Set<string>();
      for (let seed = 1; seed <= 300; seed++) {
        const p = gen(u, seed);
        typy.add(p.id.split('-')[1]);
        zadani.add((p.slovni ?? '') + (p.zobrazeniTex ?? '') + JSON.stringify(p.obrazekObsah?.body ?? []));
      }
      const ocek = (TYPY as Record<string, Record<string, string[]>>)[nazev][u];
      assert.deepEqual([...typy].sort(), [...ocek].sort(), `${nazev} ${u}`);
      assert.ok(zadani.size > 200, `${nazev} ${u}: jen ${zadani.size} různých zadání`);
    }
  }
});

test('sady a kontrolní testy', () => {
  for (const k of ['mnohouhelniky', 'trojuhelniky', 'rovnobezniky'] as const) {
    const sada = SADY[k];
    for (const t of sada.test) {
      const p = sada.generuj(t.u, 7, { typ: t.typ });
      assert.equal(p.id.split('-')[1], t.typ, `${k}: test chce typ ${t.typ}`);
    }
  }
});
