import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, POCET_SLOVNICH, POCET_TVRZENI, slovniUloha, TYPY } from './generator-trojuhelnik.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { rozloz, STUPEN } from './uhly.ts';
import { bodyZeStran, druhUhluBodu, polohaBodu, uhlyBodu, type DruhUhlu, type VyznacnyBod } from './trojuhelnik.ts';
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
  if (o.typ === 'anoNe') return o.ano ? 'ano' : 'ne';
  if (o.typ === 'velicina') return o.hodnota.replace('.', ',');
  if (o.typ === 'uhel') {
    const { d, m } = rozloz(o.s);
    return `${d}°${m ? ` ${m}'` : ''}`;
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
      if (/tretiUhel|rovnoramenny|vnejsi|nerovnost|teziste|tretiStrana|druhUhlu/.test(p.id)) assert.ok(n >= 1, `${p.id}: nic se neověřilo`);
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
      const text = p.zadaniTex + (p.slovni ?? '') + (p.zobrazeniTex ?? '') + (p.pokyn ?? '') + JSON.stringify(p.obrazekTrojuhelnik ?? {});
      assert.ok(!/NaN|undefined|Infinity/.test(text), `${p.id}: ${text}`);
      assert.ok(texSpravne(p).length > 0);
      for (const t of [p.slovni ?? '', p.pokyn ?? '', p.napoveda]) assert.equal((t.match(/\$/g) ?? []).length % 2, 0, `${p.id}: lichý počet $`);
    }
  }
});

test('nezávislý přepočet: třetí úhel, rovnoramenný a vnější úhel', () => {
  let n = 0;
  const cti = (t: string) => {
    const m = t.match(/^(\d+)\^\\circ(?:\\,(\d+)')?$/);
    return m ? Number(m[1]) * 3600 + Number(m[2] ?? 0) * 60 : null;
  };
  for (const u of [1, 2] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      if (p.odpoved.typ !== 'uhel') continue;
      const z = p.pokyn ?? '';
      const uh = [...z.matchAll(/\$(?:\\alpha|\\beta|\\gamma) = ([^$]+)\$/g)].map((m) => cti(m[1])!);
      const jeden = z.match(/velikost \$([^$]+)\$/);
      let ocek: number | null = null;
      if (/tretiUhel/.test(p.id)) ocek = 180 * STUPEN - uh[0] - uh[1];
      else if (/vnejsi/.test(p.id)) ocek = uh.length === 2 ? uh[0] + uh[1] : 180 * STUPEN - uh[0];
      else if (/rovnoramenny/.test(p.id) && jeden) {
        const x = cti(jeden[1])!;
        ocek = /při základně má/.test(z) || /úhel při základně velikost/.test(z) ? 180 * STUPEN - 2 * x : (180 * STUPEN - x) / 2;
      }
      if (ocek === null) continue;
      assert.equal(p.odpoved.s, ocek, `${p.id}: ${z}`);
      n++;
    }
  }
  assert.ok(n > 900, `přepočteno jen ${n}`);
});

test('nezávislý přepočet: trojúhelníková nerovnost a druh podle stran', () => {
  let n = 0;
  for (let seed = 1; seed <= 1500; seed++) {
    for (const typ of ['nerovnost', 'druhStran']) {
      const p = generuj(1, seed, { typ });
      const s = [...p.pokyn!.matchAll(/= (\d+)\$ cm/g)].map((m) => Number(m[1]));
      assert.equal(s.length, 3, p.pokyn);
      const [a, b, c] = [...s].sort((x, y) => x - y);
      if (p.odpoved.typ === 'anoNe') assert.equal(p.odpoved.ano, a + b > c, p.id);
      if (p.odpoved.typ === 'volba') {
        assert.ok(a + b > c);
        const ocek = a === c ? 'rovnostranný' : a === b || b === c ? 'rovnoramenný' : 'různostranný';
        assert.equal(p.odpoved.moznosti[p.odpoved.spravne], ocek, p.id);
      }
      n++;
    }
  }
  assert.ok(n === 3000);
});

test('nezávislý přepočet: druh podle úhlů ze souřadnic a poloha bodů', () => {
  for (let seed = 1; seed <= 600; seed++) {
    const p = generuj(2, seed, { typ: 'druhUhlu' });
    const [a, b] = [...p.pokyn!.matchAll(/= (\d+)\^\\circ/g)].map((m) => Number(m[1]));
    const g = 180 - a - b;
    const ocek = Math.max(a, b, g) < 90 ? 'ostroúhlý' : Math.max(a, b, g) === 90 ? 'pravoúhlý' : 'tupoúhlý';
    assert.equal(p.odpoved.typ === 'volba' && p.odpoved.moznosti[p.odpoved.spravne], ocek, p.id);
    // obrázek odpovídá druhu
    const o = p.obrazekTrojuhelnik!;
    assert.equal(o.druh, 'trojuhelnik');
    if (o.druh === 'trojuhelnik') {
      assert.equal(druhUhluBodu(o.body, 1e-6), ocek, `${p.id}: obrázek`);
      const u = uhlyBodu(o.body);
      assert.ok(Math.abs(u[0] - a) < 1e-6 && Math.abs(u[1] - b) < 1e-6, `${p.id}: úhly obrázku ${u}`);
    }
  }
  for (let seed = 1; seed <= 300; seed++) {
    const p = generuj(3, seed, { typ: 'poloha' });
    const m = p.pokyn!.match(/je (\S+)\. Kde leží (.+)\?$/)!;
    const bod = ({ 'průsečík výšek (ortocentrum)': 'ortocentrum', 'střed kružnice opsané': 'opsana', 'střed kružnice vepsané': 'vepsana', těžiště: 'teziste' } as Record<string, VyznacnyBod>)[m[2]];
    assert.ok(bod, m[2]);
    if (p.odpoved.typ === 'volba') assert.equal(p.odpoved.moznosti[p.odpoved.spravne], polohaBodu(bod, m[1] as DruhUhlu));
    const o = p.obrazekTrojuhelnik!;
    if (o.druh === 'trojuhelnik') assert.equal(druhUhluBodu(o.body, 1e-6), m[1]);
  }
});

test('obrázky: trojúhelník je nedegenerovaný a popisky sedí', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 600; seed++) {
      const p = generuj(u, seed);
      const o = p.obrazekTrojuhelnik;
      if (/druhStran|tretiUhel|pojmy|druhUhlu|rovnoramenny|vnejsi|teziste|poloha/.test(p.id)) assert.ok(o, `${p.id}: chybí obrázek`);
      if (o?.druh !== 'trojuhelnik') continue;
      const u3 = uhlyBodu(o.body);
      assert.ok(Math.min(...u3) > 5, `${p.id}: příliš ostrý úhel ${u3}`);
      assert.ok(Math.abs(u3[0] + u3[1] + u3[2] - 180) < 1e-6);
    }
  }
  // obrázek ze stran má správné délky
  const B = bodyZeStran(4, 5, 6);
  assert.ok(Math.abs(Math.hypot(B[2][0] - B[1][0], B[2][1] - B[1][1]) - 4) < 1e-9);
});

test('všechny typy, slovní úlohy a tvrzení se objeví', () => {
  for (const [u, typy] of Object.entries(TYPY)) {
    const videno = new Set<string>();
    for (let seed = 1; seed <= 400; seed++) videno.add(generuj(Number(u) as Uroven, seed).id.split('-')[1]);
    for (const t of typy) assert.ok(videno.has(t), `úroveň ${u}: typ ${t} se neobjevil`);
  }
  const zacatky = new Set<string>();
  for (let seed = 1; seed <= 800; seed++) zacatky.add(generuj(3, seed, { typ: 'slovni' }).slovni!.split(' ').slice(0, 3).join(' '));
  assert.ok(zacatky.size >= POCET_SLOVNICH, `slovní úlohy: ${[...zacatky].join(' | ')}`);
  for (let i = 0; i < POCET_SLOVNICH; i++) for (let seed = 1; seed <= 300; seed++) overPostup(slovniUloha(i, seed));
  const tvrzeni = new Set<string>();
  for (let seed = 1; seed <= 800; seed++) tvrzeni.add(generuj(3, seed, { typ: 'tvrzeni' }).pokyn!);
  assert.equal(tvrzeni.size, POCET_TVRZENI);
});

test('tvrzení: výpočty v odůvodnění platí a odpověď sedí s počtem', () => {
  for (let seed = 1; seed <= 400; seed++) {
    const p = generuj(3, seed, { typ: 'tvrzeni' });
    overPostup(p);
    const m = p.pokyn!.match(/úhly \$(\d+)\^\\circ\$, \$(\d+)\^\\circ\$ a \$(\d+)\^\\circ\$/);
    if (m && p.odpoved.typ === 'anoNe') assert.equal(p.odpoved.ano, Number(m[1]) + Number(m[2]) + Number(m[3]) === 180);
    const s = p.pokyn!.match(/strany \$(\d+)\$ cm, \$(\d+)\$ cm a \$(\d+)\$ cm/);
    if (s && p.odpoved.typ === 'anoNe') {
      const [a, b, c] = [Number(s[1]), Number(s[2]), Number(s[3])].sort((x, y) => x - y);
      assert.equal(p.odpoved.ano, a + b > c);
    }
  }
});

test('kontrolní test: sada a typy existují', () => {
  const sada = SADY.trojuhelnik;
  for (const t of sada.test) assert.ok(TYPY[t.u].includes(t.typ!), `${t.typ} na úrovni ${t.u}`);
  for (let seed = 1; seed <= 30; seed++) for (const t of sada.test) assert.ok(sada.generuj(t.u, seed, { typ: t.typ }));
});
