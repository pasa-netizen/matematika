import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, POCET_SLOVNICH, slovniUloha, TYPY } from './generator-uhly.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { prectiUhel, rozloz, STUPEN, uhelRucicek } from './uhly.ts';
import { SADY } from './sady.ts';

/** všechny výpočty v krocích (i v textu mezi $…$) platí */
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

/** Správná odpověď tak, jak by ji napsal žák. */
function napisOdpoved(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'volba') return String(o.spravne);
  if (o.typ === 'uhel') {
    if (o.tvar === 'minuty') return String(o.s / 60);
    if (o.tvar === 'desetinne') return String(o.s / STUPEN).replace('.', ',');
    const { d, m, v } = rozloz(o.s);
    return `${d}°${m ? ` ${m}'` : ''}${v ? ` ${v}"` : ''}`;
  }
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

test('postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí (${p.reseni.at(-1)!.reseni.zaverTex})`);
      const n = overPostup(p);
      if (p.odpoved.typ === 'uhel' && !/uhlomer|dvojice|rovnobezky/.test(p.id)) assert.ok(n >= 1, `${p.id}: nic se neověřilo`);
      const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
      assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
      if (p.odpoved.typ === 'uhel') {
        assert.ok(Number.isInteger(p.odpoved.s) && p.odpoved.s >= 0 && p.odpoved.s <= 360 * STUPEN, `${p.id}: ${p.odpoved.s}`);
        if (p.odpoved.tvar === 'stupne') assert.equal(p.odpoved.s % 60, 0, `${p.id}: výsledek má vteřiny`);
        // rady: každá hodnota je špatně a dostane svou radu
        for (const rd of p.odpoved.rady ?? []) {
          assert.notEqual(rd.s, p.odpoved.s, p.id);
          const { d, m } = rozloz(rd.s);
          const h2 = zkontrolujOdpoved(p.odpoved, p.odpoved.tvar === 'minuty' ? String(rd.s / 60) : `${d}° ${m}'`);
          assert.equal(h2.stav, 'spatne', `${p.id}: rada ${rd.s}`);
          assert.equal(h2.zprava, rd.zprava);
          assert.equal((rd.zprava.match(/\$/g) ?? []).length % 2, 0, `${p.id}: lichý počet $ v radě`);
        }
      }
      if (p.odpoved.typ === 'volba') {
        assert.ok(p.odpoved.spravne >= 0 && p.odpoved.spravne < p.odpoved.moznosti.length, p.id);
        assert.equal(new Set(p.odpoved.moznosti).size, p.odpoved.moznosti.length, `${p.id}: stejné možnosti`);
      }
      const text = p.zadaniTex + (p.slovni ?? '') + (p.zobrazeniTex ?? '') + (p.pokyn ?? '') + JSON.stringify(p.obrazekUhel ?? {});
      assert.ok(!/NaN|undefined|Infinity|null\b(?!,|\])/.test(text.replace(/null[,\]]/g, '')), `${p.id}: ${text}`);
      assert.ok(texSpravne(p).length > 0);
      for (const t of [p.slovni ?? '', p.pokyn ?? '', p.napoveda]) assert.equal((t.match(/\$/g) ?? []).length % 2, 0, `${p.id}: lichý počet $`);
    }
  }
});

test('nezávislý přepočet výpočtů se stupni a minutami', () => {
  let n = 0;
  const cti = (t: string) => {
    // 72^\circ\,53' → vteřiny
    const m = t.match(/^(\d+)\^\\circ(?:\\,(\d+)')?$/) ?? t.match(/^()(\d+)'$/);
    if (!m) return null;
    return Number(m[1] || 0) * 3600 + Number(m[2] ?? 0) * 60;
  };
  for (const u of [1, 2] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      if (p.odpoved.typ !== 'uhel' || !/vypocet|scitani|odcitani|nasobDel/.test(p.id)) continue;
      const m = p.zadaniTex.match(/^(.+?) ([+\-]|\\cdot|:) (.+)$/);
      assert.ok(m, `${p.id}: ${p.zadaniTex}`);
      if (!m) continue;
      const a = cti(m[1])!;
      const op = m[2];
      const ocek = op === '+' ? a + cti(m[3])! : op === '-' ? a - cti(m[3])! : op === '\\cdot' ? a * Number(m[3]) : a / Number(m[3]);
      assert.equal(p.odpoved.s, ocek, `${p.id}: ${p.zadaniTex}`);
      n++;
    }
  }
  assert.ok(n > 400, `přepočteno jen ${n}`);
});

test('nezávislý přepočet: ručičky hodin podle vzorce |0,5° · (60H − 11M)|', () => {
  let n = 0;
  for (const u of [1, 3] as Uroven[]) {
    for (let seed = 1; seed <= 800; seed++) {
      const p = generuj(u, seed, { typ: u === 1 ? 'hodiny' : 'slovni' });
      const c = (p.slovni ?? p.pokyn ?? '').match(/ručičky v (\d+)\.(\d{2})/);
      if (!c || p.odpoved.typ !== 'uhel') continue;
      const H = Number(c[1]) % 12;
      const M = Number(c[2]);
      let d = Math.abs(0.5 * (60 * H - 11 * M));
      if (d > 180) d = 360 - d;
      assert.equal(p.odpoved.s, d * STUPEN, `${p.id}`);
      assert.equal(uhelRucicek(H, M), d * STUPEN);
      n++;
    }
  }
  assert.ok(n > 300, `přepočteno jen ${n}`);
});

test('úloha RVP s hodinami: právě jedna možnost má stejný úhel', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const p = generuj(2, seed, { typ: 'hodiny' });
    assert.equal(p.odpoved.typ, 'volba');
    if (p.odpoved.typ !== 'volba') continue;
    const [, a] = p.slovni!.match(/^V (\d+):00/)!;
    const A = uhelRucicek(Number(a), 0);
    const stejne = p.odpoved.moznosti.filter((c) => {
      const [h, m] = c.split(':').map(Number);
      return uhelRucicek(h, m) === A;
    });
    assert.deepEqual(stejne, [p.odpoved.moznosti[p.odpoved.spravne]], p.id);
    assert.equal(p.odpoved.moznosti.length, 4);
  }
});

test('typické chyby dostanou radu', () => {
  // úhloměr: čtení na druhé stupnici
  let videno = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const p = generuj(1, seed, { typ: 'uhlomer' });
    if (p.odpoved.typ !== 'uhel') continue;
    const x = p.odpoved.s / STUPEN;
    assert.match(zkontrolujOdpoved(p.odpoved, String(180 - x)).zprava, /druhé stupnici/);
    videno++;
  }
  assert.ok(videno > 100);
  // odčítání: zapomenutá půjčka
  videno = 0;
  for (let seed = 1; seed <= 300; seed++) {
    const p = generuj(2, seed, { typ: 'odcitani' });
    const m = p.zadaniTex.match(/^(\d+)\^\\circ(?:\\,(\d+)')? - (\d+)\^\\circ\\,(\d+)'$/);
    if (!m || p.odpoved.typ !== 'uhel') continue;
    const [da, ma, db, mb] = [Number(m[1]), Number(m[2] ?? 0), Number(m[3]), Number(m[4])];
    if (ma >= mb) continue;
    const h = zkontrolujOdpoved(p.odpoved, `${da - db}° ${60 + ma - mb}'`);
    assert.equal(h.stav, 'spatne');
    assert.match(h.zprava, /půjčil/);
    videno++;
  }
  assert.ok(videno > 50);
  // nenormovaný výsledek je „zkrátit“, ne špatně
  const p = generuj(2, 5, { typ: 'scitani' });
  if (p.odpoved.typ === 'uhel') {
    const { d, m } = rozloz(p.odpoved.s);
    if (d > 0) assert.equal(zkontrolujOdpoved(p.odpoved, `${d - 1}° ${m + 60}'`).stav, 'zkratit');
  }
});

test('obrázek a zápis zadání', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 400; seed++) {
      const p = generuj(u, seed);
      if (/uhlomer|druh|hodiny|dvojice|rovnobezky|nazev/.test(p.id)) assert.ok(p.obrazekUhel, `${p.id}: chybí obrázek`);
      const o = p.obrazekUhel;
      if (o?.druh === 'primky' || o?.druh === 'rovnobezky') assert.ok(o.phi > 0 && o.phi < 180, `${p.id}: φ = ${o.phi}`);
      if (o?.druh === 'uhlomer') assert.ok(o.velikost > 0 && o.velikost < 180);
    }
  }
  // zápis úhlu v zadání se dá přečíst
  assert.equal(prectiUhel("37° 25'")!.s, 37 * 3600 + 25 * 60);
});

test('všechny typy a slovní úlohy se objeví', () => {
  for (const [u, typy] of Object.entries(TYPY)) {
    const videno = new Set<string>();
    for (let seed = 1; seed <= 400; seed++) videno.add(generuj(Number(u) as Uroven, seed).id.split('-')[1]);
    for (const t of typy) assert.ok(videno.has(t), `úroveň ${u}: typ ${t} se neobjevil`);
  }
  const zacatky = new Set<string>();
  for (let seed = 1; seed <= 800; seed++) {
    const p = generuj(3, seed, { typ: 'slovni' });
    zacatky.add(p.slovni!.split(' ').slice(0, 2).join(' '));
  }
  assert.ok(zacatky.size >= POCET_SLOVNICH - 1, `slovní úlohy: ${[...zacatky].join(' | ')}`);
  for (let i = 0; i < POCET_SLOVNICH; i++) for (let seed = 1; seed <= 200; seed++) overPostup(slovniUloha(i, seed));
});

test('kontrolní test: sada a typy existují', () => {
  const sada = SADY.uhly;
  for (const t of sada.test) assert.ok(TYPY[t.u].includes(t.typ!), `${t.typ} na úrovni ${t.u}`);
  for (let seed = 1; seed <= 30; seed++) for (const t of sada.test) assert.ok(sada.generuj(t.u, seed, { typ: t.typ }));
});
