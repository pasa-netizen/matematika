import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, POCET_SLOVNICH, slovniUloha, TYPY } from './generator-kruh.ts';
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
      const text = p.zadaniTex + (p.slovni ?? '') + (p.zobrazeniTex ?? '') + (p.pokyn ?? '') + JSON.stringify(p.obrazekKruh ?? {});
      assert.ok(!/NaN|undefined|Infinity|null/.test(text), `${p.id}: ${text}`);
      assert.ok(texSpravne(p).length > 0);
      for (const t of [p.slovni ?? '', p.pokyn ?? '', p.napoveda]) assert.equal((t.match(/\$/g) ?? []).length % 2, 0, `${p.id}: lichý počet $`);
      assert.ok(p.obrazekKruh, `${p.id}: chybí obrázek`);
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
      if (sPi && !/krát víc pizzy/.test(t)) assert.ok(/\\pi \\doteq|π z kalkulačky/.test(t), `${p.id}: chybí π v zadání: ${t}`);
      const zaokrouhleno = p.reseni.some((c) => c.reseni.kroky.some((k) => /\\doteq [\d{},\\]+(\s*\\end\{aligned\})?$/.test(k.latex ?? '') && !/= [\d{},\\]+(\s*\\end\{aligned\})?$/.test(k.latex ?? '')));
      if (zaokrouhleno && !/otáčky|otáček/.test(t)) assert.ok(/zaokrouhli/.test(t), `${p.id}: chybí pokyn k zaokrouhlení: ${t}`);
    }
  }
});

test('nezávislý přepočet: délka kružnice a obsah z rozměru v zadání', () => {
  let n = 0;
  const f: Record<string, number> = { mm: 0.001, cm: 0.01, dm: 0.1, m: 1 };
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 800; seed++) {
      const p = generuj(u, seed);
      if (!p.zobrazeniTex || p.odpoved.typ !== 'velicina' || !p.pokyn || /půlkruhu|čtvrtkruhu|mezikruží/.test(p.pokyn)) continue;
      const m = p.zobrazeniTex.match(/^([rdoS]) = ([\d{},\\]+)\\ \\text\{(mm|cm|dm|m)\}(\^2)?,\\quad ([rdoS]) = \\;\?$/);
      if (!m) continue;
      const pi = /22\}\{7/.test(p.pokyn) ? 22 / 7 : 3.14;
      const x = Number(m[2].replace(/\\,/g, '').replace('{,}', '.')) * f[m[3]] ** (m[4] ? 2 : 1);
      const rr = { r: x, d: x / 2, o: x / (2 * pi), S: Math.sqrt(x / pi) }[m[1] as 'r']!;
      const ocek = { r: rr, d: 2 * rr, o: 2 * pi * rr, S: pi * rr * rr }[m[5] as 'r']!;
      const ji = p.odpoved.jednotka;
      const k = f[ji.replace(/2$/, '')] ** (ji.endsWith('2') ? 2 : 1);
      const ma = Number(p.odpoved.hodnota) * k;
      const tol = /zaokrouhli/.test(p.pokyn) ? 0.0051 * k : 1e-9 * Math.max(1, ocek);
      assert.ok(Math.abs(ma - ocek) <= tol, `${p.id}: ${p.zobrazeniTex} → ${p.odpoved.hodnota} ${ji}, čekám ${ocek / k}`);
      n++;
    }
  }
  assert.ok(n > 600, `přepočteno jen ${n}`);
});

test('typické chyby dostanou radu', () => {
  // obsah z průměru: dosazený průměr místo poloměru
  let videno = 0;
  for (let seed = 1; seed <= 300; seed++) {
    const p = generuj(2, seed, { typ: 'obsah' });
    if (p.odpoved.typ !== 'velicina' || !/^d = /.test(p.zobrazeniTex ?? '') || !/3\{,\}14/.test(p.pokyn ?? '')) continue;
    const d = Number(p.zobrazeniTex!.match(/^d = ([\d{},]+)/)![1].replace('{,}', '.'));
    const spatne = Math.round(3.14 * d * d * 10000) / 10000;
    const h = zkontrolujOdpoved(p.odpoved, String(spatne).replace('.', ','));
    assert.equal(h.stav, 'spatne');
    assert.match(h.zprava, /poloměr, ne průměr/, p.id);
    videno++;
  }
  assert.ok(videno > 20);
  // π z kalkulačky místo 3,14
  const p = generuj(2, 7, { typ: 'obsah' });
  if (p.odpoved.typ === 'velicina' && /3\{,\}14/.test(p.pokyn ?? '')) {
    const x = Number(p.odpoved.hodnota) * (Math.PI / 3.14);
    if (Math.abs(x - Number(p.odpoved.hodnota)) > 0.01) assert.match(zkontrolujOdpoved(p.odpoved, x.toFixed(2).replace('.', ',')).zprava, /hodnotou π/);
  }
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
  const sada = SADY.kruh;
  for (const t of sada.test) assert.ok(TYPY[t.u].includes(t.typ!), `${t.typ} na úrovni ${t.u}`);
  for (let seed = 1; seed <= 30; seed++) for (const t of sada.test) assert.ok(sada.generuj(t.u, seed, { typ: t.typ }));
});
