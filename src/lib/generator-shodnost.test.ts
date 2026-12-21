import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, POCET_SLOVNICH, SITUACE, slovniUloha, TVRZENI, TYPY } from './generator-shodnost.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { rozloz, STUPEN } from './uhly.ts';
import { shodneNum, zBodu, type Bod } from './shodnost.ts';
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
      if (/uhel|obvod/.test(p.id)) assert.ok(n >= 1, `${p.id}: nic se neověřilo`);
      const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
      assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
      if (p.odpoved.typ === 'uhel') {
        assert.ok(p.odpoved.s > 0 && p.odpoved.s < 180 * STUPEN, p.id);
        for (const rd of p.odpoved.rady ?? []) {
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
        assert.ok(p.odpoved.moznosti.length >= 3, p.id);
        // KaTeX v \text{} nezná řecká písmena
        assert.ok(!/[α-ω]/.test(p.odpoved.moznosti.join('')), `${p.id}: řecké písmeno v možnosti`);
      }
      const text = p.zadaniTex + (p.slovni ?? '') + (p.zobrazeniTex ?? '') + (p.pokyn ?? '') + json(p.obrazekShodnost ?? {});
      assert.ok(!/NaN|undefined|Infinity|null°/.test(text), `${p.id}: ${text}`);
      assert.equal(((p.pokyn ?? '') + (p.slovni ?? '')).split('$').length % 2, 1, `${p.id}: lichý počet $`);
      assert.ok(texSpravne(p).length > 0);
    }
  }
});

test('všechny typy se generují a jsou deterministické', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    const videne = new Set<string>();
    for (let seed = 1; seed <= 600; seed++) videne.add(generuj(u, seed).id.split('-')[1]);
    assert.deepEqual([...videne].sort(), [...TYPY[u]].sort(), `úroveň ${u}`);
    for (const t of TYPY[u]) assert.equal(json(generuj(u, 42, { typ: t })), json(generuj(u, 42, { typ: t })));
  }
});

test('rozhodování: verdikty jsou pestré a odpovídají obrázkům', () => {
  const pocty: Record<string, number> = {};
  for (let seed = 1; seed <= 800; seed++) {
    for (const u of [2, 3] as Uroven[]) {
      const p = generuj(u, seed, { typ: 'rozhodni' });
      if (p.odpoved.typ !== 'volba') throw new Error();
      const v = p.odpoved.moznosti[p.odpoved.spravne];
      pocty[`${u}:${v}`] = (pocty[`${u}:${v}`] ?? 0) + 1;
    }
  }
  for (const v of ['sss', 'sus', 'usu', 'nejsou shodné']) assert.ok(pocty[`2:${v}`] > 30, `2:${v} ${pocty[`2:${v}`]}`);
  for (const v of ['usu', 'Ssu', 'nelze rozhodnout', 'nejsou shodné']) assert.ok(pocty[`3:${v}`] > 30, `3:${v} ${pocty[`3:${v}`]}`);
});

test('značky: shodné trojúhelníky ze souřadnic, u tří úhlů různě velké', () => {
  for (let seed = 1; seed <= 400; seed++) {
    const p = generuj(1, seed, { typ: 'znacky' });
    const [a, b] = p.obrazekShodnost!.troj;
    const na = zBodu(a.body);
    const nb = zBodu(b.body);
    const o = p.odpoved;
    if (o.typ !== 'volba') throw new Error();
    const spravne = o.moznosti[o.spravne];
    assert.equal(shodneNum(na, nb), spravne !== 'nelze rozhodnout', p.id);
    // shodné značky jsou na stranách a úhlech, které jsou opravdu stejné
    for (let i = 0; i < 3; i++)
      for (let k = 0; k < 3; k++) {
        if (a.carky![i] && a.carky![i] === b.carky![k]) assert.ok(Math.abs(na.s[i] - nb.s[k]) < 1e-9, p.id);
        if (a.oblouky![i] && a.oblouky![i] === b.oblouky![k]) assert.ok(Math.abs(na.u[i] - nb.u[k]) < 1e-9, p.id);
      }
  }
});

test('situace: značky odpovídají souřadnicím a zápis shodnosti platí', () => {
  for (const s of SITUACE) {
    const [a, b] = s.obrazek;
    const na = zBodu(a.body);
    const nb = zBodu(b.body);
    // zápis △XYZ ≅ △UVW: vrcholy v pořadí obrázku
    assert.ok(s.zapis.includes(a.v.join('')) && s.zapis.includes(b.v.join('')), s.zapis);
    assert.ok(shodneNum(na, nb), s.text);
    for (let i = 0; i < 3; i++) {
      assert.ok(Math.abs(na.s[i] - nb.s[i]) < 1e-9, `${s.text}: strana ${i}`);
      assert.ok(Math.abs(na.u[i] - nb.u[i]) < 1e-9, `${s.text}: úhel ${i}`);
      if (a.carky?.[i]) assert.equal(a.carky[i], b.carky![i]);
      if (a.oblouky?.[i] && a.uhly?.[i] === '' && Math.abs(na.u[i] - 90) < 1e-9) assert.ok(true);
    }
    const pocet = (a.carky ?? []).filter(Boolean).length + (a.oblouky ?? []).filter(Boolean).length;
    assert.equal(pocet, 3, `${s.text}: tři dvojice značek`);
    // věta odpovídá značkám
    const st = (a.carky ?? [0, 0, 0]).map((x) => x > 0);
    const uh = (a.oblouky ?? [0, 0, 0]).map((x) => x > 0);
    const veta = st.every(Boolean) ? 'sss' : st.filter(Boolean).length === 2 && uh[st.indexOf(false)] ? 'sus' : st.filter(Boolean).length === 1 && uh.filter(Boolean).length === 2 && !uh[st.indexOf(true)] ? 'usu' : '?';
    assert.equal(veta, s.veta, s.text);
  }
  // řeka: S, P, C na přímce
  const reka = SITUACE.find((s) => s.text.includes('řeky'))!;
  const [S, P, C] = [reka.obrazek[0].body[2], reka.obrazek[0].body[1], reka.obrazek[1].body[2]] as Bod[];
  assert.ok(Math.abs((P[0] - S[0]) * (C[1] - S[1]) - (P[1] - S[1]) * (C[0] - S[0])) < 1e-9);
});

test('tvrzení a slovní úlohy', () => {
  assert.ok(TVRZENI.filter(([, a]) => a).length >= 5 && TVRZENI.filter(([, a]) => !a).length >= 5);
  for (let i = 0; i < POCET_SLOVNICH; i++)
    for (let seed = 1; seed <= 60; seed++) {
      const p = slovniUloha(i, seed);
      assert.ok(postupSediSOdpovedi(p), p.id);
      assert.equal(zkontrolujOdpoved(p.odpoved, napisOdpoved(p)).stav, 'spravne', p.id);
    }
});

test('sada a kontrolní test', () => {
  const s = SADY['shodnost-trojuhelniku'];
  for (const t of s.test) assert.ok(TYPY[t.u].includes(t.typ), t.typ);
});

