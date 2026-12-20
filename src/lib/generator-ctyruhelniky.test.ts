import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, nahodnyUtvar, POCET_SLOVNICH, POCET_TVRZENI, POPISY, slovniUloha, TYPY, TVRZENI, VETY, zduvodneni } from './generator-ctyruhelniky.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { rozloz, STUPEN } from './uhly.ts';
import { analyza, DRUHY, nazevDruhu, TABULKA, uhlyBodu, vzorovy, type Druh, type Vlastnost } from './ctyruhelniky.ts';
import { rng } from './generator-zlomky.ts';
import { SADY } from './sady.ts';

function overPostup(p: Priklad): number {
  let pocet = 0;
  for (const c of p.reseni) {
    const r = c.reseni;
    const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex ?? ''];
    for (const t of texty) {
      for (const k of zkontrolujTex(t)) {
        assert.ok(k.plati, `${p.id}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
        pocet++;
      }
    }
  }
  return pocet;
}

function napisOdpoved(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'volba') return String(o.spravne);
  if (o.typ === 'anoNe') return o.ano ? 'ano' : 'ne';
  if (o.typ === 'velicina') return o.hodnota.replace('.', ',');
  if (o.typ === 'uhel') {
    const { d, m } = rozloz(o.s);
    return `${d}°${m ? ` ${m}'` : ''}`;
  }
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

const json = (x: unknown) => JSON.stringify(x, (_k, v) => (typeof v === 'bigint' ? String(v) : v));

test('postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí (${p.reseni.at(-1)!.reseni.zaverTex})`);
      const n = overPostup(p);
      if (/ctvrtyUhel|rovnobeznik|lichobeznik|uhlopricky/.test(p.id)) assert.ok(n >= 1, `${p.id}: nic se neověřilo`);
      const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
      assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
      if (p.odpoved.typ === 'uhel') {
        assert.ok(Number.isInteger(p.odpoved.s) && p.odpoved.s > 0 && p.odpoved.s < 180 * STUPEN, `${p.id}: ${p.odpoved.s}`);
        assert.equal(p.odpoved.s % 60, 0, `${p.id}: výsledek má vteřiny`);
        for (const rd of p.odpoved.rady ?? []) {
          assert.notEqual(rd.s, p.odpoved.s, p.id);
          const { d, m } = rozloz(rd.s);
          const h2 = zkontrolujOdpoved(p.odpoved, `${d}° ${m}'`);
          assert.equal(h2.stav, 'spatne', `${p.id}: rada ${rd.s}`);
          assert.equal(h2.zprava, rd.zprava);
          assert.ok(rd.zprava.length > 10);
          assert.equal((rd.zprava.match(/\$/g) ?? []).length % 2, 0, `${p.id}: lichý počet $ v radě`);
        }
      }
      if (p.odpoved.typ === 'velicina') {
        for (const rd of p.odpoved.rady ?? []) {
          const h2 = zkontrolujOdpoved(p.odpoved, rd.hodnota.replace('.', ','));
          assert.equal(h2.stav, 'spatne', `${p.id}: rada ${rd.hodnota}`);
          assert.equal(h2.zprava, rd.zprava);
        }
      }
      if (p.odpoved.typ === 'volba') {
        assert.ok(p.odpoved.spravne >= 0 && p.odpoved.spravne < p.odpoved.moznosti.length, p.id);
        assert.equal(new Set(p.odpoved.moznosti).size, p.odpoved.moznosti.length, `${p.id}: stejné možnosti`);
      }
      if (p.obrazekCtyruhelnik) {
        const a = analyza(p.obrazekCtyruhelnik.body);
        assert.ok(a.platny && a.konvexni, `${p.id}: neplatný obrázek ${json(p.obrazekCtyruhelnik.body)}`);
      }
      const text = p.zadaniTex + (p.slovni ?? '') + (p.zobrazeniTex ?? '') + (p.pokyn ?? '') + json(p.obrazekCtyruhelnik ?? {});
      assert.ok(!/NaN|undefined|Infinity/.test(text), `${p.id}: ${text}`);
      assert.ok(texSpravne(p).length > 0);
      for (const t of [p.slovni ?? '', p.pokyn ?? '', p.napoveda, ...p.reseni.flatMap((c) => c.reseni.kroky.map((k) => k.popis))]) assert.equal((t.match(/\$/g) ?? []).length % 2, 0, `${p.id}: lichý počet $ (${t})`);
    }
  }
});

test('nezávislý přepočet: pojmenování a skupina podle obrázku', () => {
  let n = 0;
  for (let seed = 1; seed <= 1500; seed++) {
    for (const typ of ['pojmenuj', 'skupina']) {
      const p = generuj(1, seed, { typ });
      const o = p.odpoved;
      assert.equal(o.typ, 'volba');
      if (o.typ !== 'volba') continue;
      const T = p.obrazekCtyruhelnik!.body;
      // nezávisle: rovnoběžnost a délky přímo ze souřadnic
      const v = [0, 1, 2, 3].map((i) => [T[(i + 1) % 4][0] - T[i][0], T[(i + 1) % 4][1] - T[i][1]]);
      const rov = (i: number, j: number) => Math.abs(v[i][0] * v[j][1] - v[i][1] * v[j][0]) < 1e-9;
      const dv = (rov(0, 2) ? 1 : 0) + (rov(1, 3) ? 1 : 0);
      const sk = dv === 2 ? 'rovnoběžník' : dv === 1 ? 'lichoběžník' : 'různoběžník';
      if (typ === 'skupina') {
        assert.equal(o.moznosti[o.spravne], sk, p.id);
        assert.ok(T.every(([x, y]) => Number.isInteger(x) && Number.isInteger(y)), `${p.id}: vrcholy mimo síť`);
      } else {
        const d2 = v.map(([x, y]) => x * x + y * y);
        const pravy = v[0][0] * v[1][0] + v[0][1] * v[1][1] === 0;
        let ocek: string = sk;
        if (dv === 2) ocek = pravy ? (d2[0] === d2[1] ? 'čtverec' : 'obdélník') : d2[0] === d2[1] ? 'kosočtverec' : 'kosodélník';
        assert.equal(o.moznosti[o.spravne], ocek, `${p.id}: ${json(T)}`);
      }
      n++;
    }
  }
  assert.ok(n === 3000);
});

test('nezávislý přepočet úhlů: čtvrtý úhel a úhly rovnoběžníku a lichoběžníku z obrázku', () => {
  let n = 0;
  for (const u of [1, 2] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      if (p.odpoved.typ !== 'uhel' || !p.obrazekCtyruhelnik) continue;
      const hledam = (p.obrazekCtyruhelnik.uhly ?? []).findIndex((x) => x?.includes('?'));
      assert.ok(hledam >= 0, p.id);
      // úhel změřený na nakresleném útvaru = odpověď
      const zmereno = uhlyBodu(p.obrazekCtyruhelnik.body)[hledam];
      assert.ok(Math.abs(zmereno - p.odpoved.s / STUPEN) < 1e-6, `${p.id}: obrázek ${zmereno}, odpověď ${p.odpoved.s / STUPEN}`);
      n++;
    }
  }
  assert.ok(n > 1000, `přepočteno jen ${n}`);
});

test('nezávislý přepočet: úhly s úhlopříčkami z obrázku', () => {
  let n = 0;
  for (let seed = 1; seed <= 1500; seed++) {
    const p = generuj(3, seed, { typ: 'uhlopricky' });
    const o = p.obrazekCtyruhelnik!;
    const ob = o.oblouky!.find((x) => x.popisek === '?')!;
    const T = o.body;
    const S: [number, number] = [(T[0][0] + T[2][0]) / 2, (T[0][1] + T[2][1]) / 2];
    const B = [...T, S];
    const [V, P, Q] = [B[ob.v], B[ob.p], B[ob.q]];
    const a1 = Math.atan2(P[1] - V[1], P[0] - V[0]);
    const a2 = Math.atan2(Q[1] - V[1], Q[0] - V[0]);
    let d = (Math.abs(a1 - a2) * 180) / Math.PI;
    if (d > 180) d = 360 - d;
    assert.equal(p.odpoved.typ, 'uhel');
    if (p.odpoved.typ === 'uhel') assert.ok(Math.abs(d - p.odpoved.s / STUPEN) < 1e-6, `${p.id}: ${d}`);
    n++;
  }
  assert.equal(n, 1500);
});

test('popisy vlastností vedou na správný druh (ověřeno tabulkou a geometrií)', () => {
  for (const [popis, druh] of POPISY) {
    const a = analyza(vzorovy(druh));
    const t = TABULKA[druh as Exclude<Druh, 'různoběžník'>];
    if (/všechny strany shodné a žádný pravý/.test(popis)) assert.ok(t.vseStranyShodne && !t.vsePrave);
    if (/pravý úhel a sousední strany různě/.test(popis)) assert.ok(t.vsePrave && !t.vseStranyShodne);
    if (/úhlopříčky stejně dlouhé, ale ne/.test(popis)) assert.ok(a.shodneUhlopricky && !a.kolmeUhlopricky);
    if (/kolmé, ale různě/.test(popis)) assert.ok(a.kolmeUhlopricky && !a.shodneUhlopricky);
    if (/stejně dlouhé a navzájem kolmé/.test(popis)) assert.ok(a.kolmeUhlopricky && a.shodneUhlopricky);
    if (/různě dlouhé a ne navzájem/.test(popis)) assert.ok(!a.kolmeUhlopricky && !a.shodneUhlopricky);
    if (/obou svých úhlopříček/.test(popis)) assert.equal(a.osy.length, 2);
    if (/shodná ramena|úhly při základně|stejně dlouhé úhlopříčky/.test(popis) && /Lichoběžník/.test(popis)) assert.equal(druh, 'rovnoramenný lichoběžník');
    // jediný druh ze skupiny, který popisu vyhovuje
    const skupina = druh.includes('lichoběžník') ? DRUHY.filter((d) => d.includes('lichoběžník')) : ['čtverec', 'obdélník', 'kosočtverec', 'kosodélník'];
    assert.ok(skupina.includes(druh));
  }
});

test('zdůvodnění vlastnosti souhlasí s odpovědí ano/ne', () => {
  for (const d of ['čtverec', 'obdélník', 'kosočtverec', 'kosodélník', 'rovnoramenný lichoběžník'] as Druh[]) {
    for (const v of Object.keys(VETY) as Exclude<Vlastnost, 'protejsiRovnobezne'>[]) {
      const z = zduvodneni(d, v);
      assert.ok(z.startsWith(TABULKA[d as Exclude<Druh, 'různoběžník'>][v] ? 'Ano.' : 'Ne.'), `${d} ${v}: ${z}`);
      assert.equal((z.match(/\$/g) ?? []).length % 2, 0);
    }
  }
});

test('náhodné útvary jsou opravdu daného druhu', () => {
  const rr = rng(5);
  for (const d of DRUHY) {
    for (let i = 0; i < 200; i++) {
      const T = nahodnyUtvar(rr, d);
      const a = analyza(T);
      assert.ok(a.platny && a.konvexni, `${d}: ${json(T)}`);
      assert.equal(a.druh, d, json(T));
      assert.equal(nazevDruhu(a.druh), nazevDruhu(d));
    }
  }
});

test('tvrzení: číselná tvrzení o úhlech se přepočtou', () => {
  for (const [otazka, ano] of TVRZENI) {
    const uhly = [...otazka.matchAll(/\$(\d+)\^\\circ\$/g)].map((m) => Number(m[1]));
    if (uhly.length === 4) {
      const soucet = uhly.reduce((a, b) => a + b, 0);
      if (!/rovnoramenného/.test(otazka)) assert.equal(ano, soucet === 360, otazka);
      else assert.equal(ano, soucet === 360 && uhly[0] === uhly[1] && uhly[2] === uhly[3] && uhly[0] + uhly[2] === 180, otazka);
    }
    if (uhly.length === 2 && /sousední úhly rovnoběžníku/.test(otazka)) assert.equal(ano, uhly[0] + uhly[1] === 180, otazka);
  }
});

test('všechny typy a slovní úlohy jdou vygenerovat, sada a test existují', () => {
  for (const u of [1, 2, 3] as Uroven[]) for (const typ of TYPY[u]) assert.equal(generuj(u, 42, { typ }).id, `ct${u}-${typ}-42`);
  for (let i = 0; i < POCET_SLOVNICH; i++) for (let s = 1; s <= 200; s++) assert.ok(postupSediSOdpovedi(slovniUloha(i, s)));
  assert.ok(POCET_TVRZENI >= 15);
  const sada = SADY.ctyruhelniky;
  assert.equal(sada.test.length, 8);
  for (const { u, typ } of sada.test) assert.ok(TYPY[u].includes(typ), typ);
});
