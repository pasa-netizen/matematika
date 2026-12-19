import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, POCET_SLOVNICH, slovniUloha, TYPY } from './generator-valec.ts';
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
        assert.ok(k.plati, `${p.id}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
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
  if (o.typ === 'volba') return String(o.spravne);
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

test('postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí (${p.reseni.at(-1)!.reseni.zaverTex})`);
      const n = overPostup(p);
      if (p.odpoved.typ !== 'volba') assert.ok(n >= 1, `${p.id}: nic se neověřilo`);
      const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
      assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
      if (p.odpoved.typ === 'velicina') {
        assert.ok(p.jednotka, `${p.id}: chybí jednotka u políčka`);
        assert.equal(zkontrolujOdpoved(p.odpoved, `${napisOdpoved(p)} ${p.jednotka}`).stav, 'spravne', `${p.id}: s jednotkou`);
        // rady: každá hodnota je špatně a dostane svou radu, správná odpověď žádnou
        for (const rd of p.odpoved.rady ?? []) {
          const h2 = zkontrolujOdpoved(p.odpoved, rd.hodnota.replace('.', ','));
          assert.equal(h2.stav, 'spatne', `${p.id}: rada ${rd.hodnota}`);
          assert.ok(h2.zprava.length > 10);
          assert.equal((rd.zprava.match(/\$/g) ?? []).length % 2, 0, `${p.id}: lichý počet $ v radě`);
        }
      }
      if (p.odpoved.typ === 'volba') {
        assert.ok(p.odpoved.spravne >= 0 && p.odpoved.spravne < p.odpoved.moznosti.length, p.id);
        assert.equal(new Set(p.odpoved.moznosti).size, p.odpoved.moznosti.length, `${p.id}: stejné možnosti`);
      }
      const text = p.zadaniTex + (p.slovni ?? '') + (p.zobrazeniTex ?? '') + (p.pokyn ?? '') + JSON.stringify(p.obrazekTeleso ?? {});
      assert.ok(!/NaN|undefined|Infinity|null/.test(text), `${p.id}: ${text}`);
      assert.ok(texSpravne(p).length > 0);
      for (const t of [p.slovni ?? '', p.pokyn ?? '', p.napoveda]) assert.equal((t.match(/\$/g) ?? []).length % 2, 0, `${p.id}: lichý počet $`);
      if (!p.slovni?.includes('jaký tvar tělesa má')) assert.ok(p.obrazekTeleso, `${p.id}: chybí obrázek`);
    }
  }
});

test('pokyn říká, s jakým π počítat, a o zaokrouhlení, když je potřeba', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 600; seed++) {
      const p = generuj(u, seed);
      if (p.odpoved.typ !== 'velicina') continue;
      const t = (p.pokyn ?? '') + (p.slovni ?? '');
      const sPi = p.reseni.some((c) => c.reseni.kroky.some((k) => /\\pi|3\{,\}14|\\frac\{22\}\{7\}/.test(k.latex ?? '')));
      if (sPi) assert.ok(/\\pi \\doteq|π z kalkulačky/.test(t), `${p.id}: chybí π v zadání: ${t}`);
      const zaokrouhleno = p.reseni.some((c) => c.reseni.kroky.some((k) => /\\doteq [\d{},\\]+(\s*\\end\{aligned\})?$/.test(k.latex ?? '') && !/= [\d{},\\]+(\s*\\end\{aligned\})?$/.test(k.latex ?? '')));
      if (zaokrouhleno) assert.ok(/zaokrouhli/.test(t), `${p.id}: chybí pokyn k zaokrouhlení: ${t}`);
    }
  }
});

test('nezávislý přepočet: objem, povrch a plášť z rozměrů v zadání', () => {
  let n = 0;
  const f: Record<string, number> = { mm: 0.001, cm: 0.01, dm: 0.1, m: 1 };
  const prevod: Record<string, number> = { mm3: 1e-9, cm3: 1e-6, dm3: 1e-3, m3: 1, ml: 1e-6, l: 1e-3, hl: 0.1, mm2: 1e-6, cm2: 1e-4, dm2: 1e-2, m2: 1 };
  const cislo = (t: string) => Number(t.replace(/\\,/g, '').replace('{,}', '.'));
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 800; seed++) {
      const p = generuj(u, seed);
      if (!p.zobrazeniTex || p.odpoved.typ !== 'velicina' || !p.pokyn) continue;
      const m = p.zobrazeniTex.match(/^([rd]) = ([\d{},\\]+)\\ \\text\{(mm|cm|dm|m)\},\\quad v = ([\d{},\\]+)\\ \\text\{(mm|cm|dm|m)\},\\quad (V|S|S_\{pl\}|S_p) = \\;\?$/);
      if (!m) continue;
      const pi = /22\}\{7/.test(p.pokyn) ? 22 / 7 : 3.14;
      const x = cislo(m[2]) * f[m[3]];
      const rr = m[1] === 'r' ? x : x / 2;
      const v = cislo(m[4]) * f[m[5]];
      const bezVika = p.id.includes('bezVika');
      const ocek = m[6] === 'V' ? pi * rr * rr * v : m[6] === 'S_{pl}' ? 2 * pi * rr * v : m[6] === 'S_p' ? pi * rr * rr : (bezVika ? 1 : 2) * pi * rr * rr + 2 * pi * rr * v;
      const ji = p.odpoved.jednotka;
      const k = prevod[ji];
      const ma = Number(p.odpoved.hodnota) * k;
      const mist = /na celé/.test(p.pokyn) ? 0 : /na desetiny/.test(p.pokyn) ? 1 : 2;
      const tol = /zaokrouhli/.test(p.pokyn) ? 0.51 * 10 ** -mist * k : 1e-9 * Math.max(1, ocek);
      assert.ok(Math.abs(ma - ocek) <= tol, `${p.id}: ${p.zobrazeniTex} → ${p.odpoved.hodnota} ${ji}, čekám ${ocek / k}`);
      n++;
    }
  }
  assert.ok(n > 600, `přepočteno jen ${n}`);
});

test('typické chyby dostanou radu', () => {
  // objem z průměru: dosazený průměr místo poloměru
  let videno = 0;
  for (let seed = 1; seed <= 300; seed++) {
    const p = generuj(2, seed, { typ: 'objem' });
    if (p.odpoved.typ !== 'velicina' || !/^d = /.test(p.zobrazeniTex ?? '') || !/3\{,\}14/.test(p.pokyn ?? '')) continue;
    const m = p.zobrazeniTex!.match(/^d = ([\d{},]+)\\ \\text\{\w+\},\\quad v = ([\d{},]+)/)!;
    const [d, v] = [Number(m[1].replace('{,}', '.')), Number(m[2].replace('{,}', '.'))];
    const spatne = Math.round(3.14 * d * d * v * 10000) / 10000;
    const h = zkontrolujOdpoved(p.odpoved, String(spatne).replace('.', ','));
    assert.equal(h.stav, 'spatne');
    assert.match(h.zprava, /poloměr, ne průměr/, p.id);
    videno++;
  }
  assert.ok(videno > 20);
  // povrch: jen jedna podstava
  videno = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const p = generuj(2, seed, { typ: 'povrch' });
    if (p.odpoved.typ !== 'velicina' || !/^r = /.test(p.zobrazeniTex ?? '') || !/3\{,\}14/.test(p.pokyn ?? '')) continue;
    const m = p.zobrazeniTex!.match(/^r = ([\d{},]+)\\ \\text\{\w+\},\\quad v = ([\d{},]+)/)!;
    const [rr, v] = [Number(m[1].replace('{,}', '.')), Number(m[2].replace('{,}', '.'))];
    const spatne = Math.round((3.14 * rr * rr + 2 * 3.14 * rr * v) * 10000) / 10000;
    assert.match(zkontrolujOdpoved(p.odpoved, String(spatne).replace('.', ',')).zprava, /dvě podstavy/, p.id);
    videno++;
  }
  assert.ok(videno > 20);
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
  for (let i = 0; i < POCET_SLOVNICH; i++) for (let seed = 1; seed <= 200; seed++) overPostup(slovniUloha(i, seed));
});

test('kontrolní test: sada a typy existují', () => {
  const sada = SADY.valec;
  for (const t of sada.test) assert.ok(TYPY[t.u].includes(t.typ!), `${t.typ} na úrovni ${t.u}`);
  for (let seed = 1; seed <= 30; seed++) for (const t of sada.test) assert.ok(sada.generuj(t.u, seed, { typ: t.typ }));
});
