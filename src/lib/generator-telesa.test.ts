import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, POCET_SLOVNICH, TYPY } from './generator-telesa.ts';
import { slozSit } from './telesa.ts';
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
      if (!p.id.includes('-sit-')) assert.ok(n >= 1, `${p.id}: nic se neověřilo`);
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
      // síť krychle: odpověď sedí se skládáním, čtverce jsou celé souřadnice od nuly
      const s = p.obrazekTeleso?.sitKrychle;
      if (s) {
        assert.equal(s.bunky.length, 6);
        assert.equal((p.odpoved as { ano: boolean }).ano, slozSit(s.bunky).jeSit, p.id);
        assert.ok(s.bunky.every(([x, y]) => Number.isInteger(x) && x >= 0 && y >= 0), p.id);
      }
      // obrázek kvádru má kladné rozměry
      const k = p.obrazekTeleso?.kvadr;
      if (k) assert.ok(k.a > 0 && k.b > 0 && k.c > 0, p.id);
    }
  }
});

test('nezávislý přepočet: objem a povrch z rozměrů v zadání', () => {
  let n = 0;
  for (const u of [1, 2] as Uroven[]) {
    for (let seed = 1; seed <= 800; seed++) {
      const p = generuj(u, seed);
      if (!p.zobrazeniTex || p.odpoved.typ !== 'velicina') continue;
      const m = [...p.zobrazeniTex.matchAll(/([abcVS]) = ([\d{},\\]+)\\ \\text\{(mm|cm|dm|m)\}(\^[23])?/g)];
      const hr: Record<string, number> = {};
      const f: Record<string, number> = { mm: 0.001, cm: 0.01, dm: 0.1, m: 1 };
      for (const x of m) if (!x[4]) hr[x[1]] = cislo(x[2]) * f[x[3]];
      const ji = p.odpoved.jednotka.match(/^(mm|cm|dm|m)([23])$/);
      if (!ji || !/[VS] = \\;\?/.test(p.zobrazeniTex)) continue;
      const k = f[ji[1]] ** Number(ji[2]);
      const a = hr.a;
      const b = hr.b ?? a;
      const c = hr.c ?? a;
      const bez = p.id.includes('bezVika');
      const ocek = ji[2] === '3' ? a * b * c : bez ? a * b + 2 * a * c + 2 * b * c : 2 * (a * b + a * c + b * c);
      const ma = Number(p.odpoved.hodnota) * k;
      assert.ok(Math.abs(ma - ocek) < 1e-9 * Math.max(1, ocek), `${p.id}: ${p.zobrazeniTex} → ${p.odpoved.hodnota} ${p.odpoved.jednotka}, čekám ${ocek / k}`);
      n++;
    }
  }
  assert.ok(n > 500, `přepočteno jen ${n}`);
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
  // síť: ano i ne
  const odp = new Set<boolean>();
  for (let seed = 1; seed <= 50; seed++) odp.add((generuj(1, seed, { typ: 'sit' }).odpoved as { ano: boolean }).ano);
  assert.equal(odp.size, 2);
});

test('kontrolní test: sada a typy existují', () => {
  const sada = SADY.telesa;
  for (const t of sada.test) assert.ok(TYPY[t.u].includes(t.typ!), `${t.typ} na úrovni ${t.u}`);
  for (let seed = 1; seed <= 30; seed++) for (const t of sada.test) assert.ok(sada.generuj(t.u, seed, { typ: t.typ }));
});
