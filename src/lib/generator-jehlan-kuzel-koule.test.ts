import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, POCET_SLOVNICH, slovniUloha, TYPY } from './generator-jehlan-kuzel-koule.ts';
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
      if (!p.slovni?.includes('jaký tvar tělesa má') && !/^Kolik (stěn|hran|vrcholů).* má (troj|pěti|šesti)/.test(p.slovni ?? '')) assert.ok(p.obrazekTeleso, `${p.id}: chybí obrázek`);
    }
  }
});

test('pokyn říká, s jakým π počítat, o zaokrouhlení a o mezivýsledcích', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 800; seed++) {
      const p = generuj(u, seed);
      if (p.odpoved.typ !== 'velicina') continue;
      const t = (p.pokyn ?? '') + (p.slovni ?? '');
      const kroky = p.reseni.flatMap((c) => c.reseni.kroky);
      const sPi = kroky.some((k) => /3\{,\}14|\\frac\{22\}\{7\}/.test(k.latex ?? '') || /^[A-Za-z_{}]+ = [^≐]*\\pi/.test(k.latex ?? ''));
      if (sPi) assert.ok(/\\pi \\doteq|π z kalkulačky/.test(t), `${p.id}: chybí π v zadání: ${t}`);
      const zaokrouhleno = kroky.some((k) => /\\doteq [\d{},\\]+(\s*\\end\{aligned\})?$/.test(k.latex ?? '') && !/= [\d{},\\]+(\s*\\end\{aligned\})?$/.test(k.latex ?? ''));
      if (zaokrouhleno) assert.ok(/zaokrouhli/.test(t), `${p.id}: chybí pokyn k zaokrouhlení: ${t}`);
    }
  }
});

test('nezávislý přepočet ze zadání: jehlan, kužel, koule', () => {
  let n = 0;
  const f: Record<string, number> = { mm: 0.001, cm: 0.01, dm: 0.1, m: 1 };
  const prevod: Record<string, number> = { mm3: 1e-9, cm3: 1e-6, dm3: 1e-3, m3: 1, ml: 1e-6, l: 1e-3, mm2: 1e-6, cm2: 1e-4, dm2: 1e-2, m2: 1, mm: 1e-3, cm: 1e-2, dm: 0.1, m: 1 };
  const cislo = (t: string) => Number(t.replace(/\\,/g, '').replace('{,}', '.'));
  const UD = String.raw`([\d{},\\]+)\\ \\text\{(mm|cm|dm|m)\}`;
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1000; seed++) {
      const p = generuj(u, seed);
      if (!p.zobrazeniTex || p.odpoved.typ !== 'velicina' || !p.pokyn) continue;
      const pi = /22\}\{7/.test(p.pokyn) ? 22 / 7 : 3.14;
      let ocek: number | null = null;
      const mj = p.zobrazeniTex.match(new RegExp(`^a = ${UD},\\\\quad (v|v_s|h) = ${UD},\\\\quad (V|S|S_\\{pl\\}|v_s|v|h) = \\\\;\\?$`));
      const mk = p.zobrazeniTex.match(new RegExp(`^(r|d) = ${UD},\\\\quad (v|s) = ${UD},\\\\quad (V|S|S_\\{pl\\}) = \\\\;\\?$`));
      const mo = p.zobrazeniTex.match(new RegExp(`^(r|d) = ${UD},\\\\quad (V|S) = \\\\;\\?$`));
      if (mj) {
        const a = cislo(mj[1]) * f[mj[2]];
        const x = cislo(mj[4]) * f[mj[5]];
        const vs = mj[3] === 'v_s' ? x : mj[3] === 'v' ? Math.hypot(x, a / 2) : Math.sqrt(x * x - a * a / 4);
        const v = mj[3] === 'v' ? x : Math.sqrt(vs * vs - a * a / 4);
        ocek = { V: (a * a * v) / 3, S: a * a + 2 * a * vs, 'S_{pl}': 2 * a * vs, v_s: vs, v, h: Math.hypot(vs, a / 2) }[mj[6]]!;
      } else if (mk) {
        const x = cislo(mk[2]) * f[mk[3]];
        const rr = mk[1] === 'r' ? x : x / 2;
        const y = cislo(mk[5]) * f[mk[6]];
        const v = mk[4] === 'v' ? y : Math.sqrt(y * y - rr * rr);
        const s = mk[4] === 's' ? y : Math.hypot(rr, v);
        ocek = { V: (pi * rr * rr * v) / 3, S: pi * rr * (rr + s), 'S_{pl}': pi * rr * s }[mk[7]]!;
      } else if (mo) {
        const x = cislo(mo[2]) * f[mo[3]];
        const rr = mo[1] === 'r' ? x : x / 2;
        ocek = mo[4] === 'V' ? (4 / 3) * pi * rr ** 3 : 4 * pi * rr * rr;
      } else continue;
      const k = prevod[p.odpoved.jednotka];
      const ma = Number(p.odpoved.hodnota) * k;
      const mist = /na celé/.test(p.pokyn) ? 0 : /na desetiny/.test(p.pokyn) ? 1 : 2;
      const tol = /zaokrouhli/.test(p.pokyn) ? 0.51 * 10 ** -mist * k : 1e-9 * Math.max(1, ocek);
      assert.ok(Math.abs(ma - ocek) <= tol, `${p.id}: ${p.zobrazeniTex} → ${p.odpoved.hodnota} ${p.odpoved.jednotka}, čekám ${ocek / k}`);
      n++;
    }
  }
  assert.ok(n > 800, `přepočteno jen ${n}`);
});

test('typické chyby dostanou radu', () => {
  // povrch jehlanu: výška místo stěnové výšky
  let videno = 0;
  for (let seed = 1; seed <= 300; seed++) {
    const p = generuj(2, seed, { typ: 'povrchJehlanu' });
    if (p.odpoved.typ !== 'velicina' || !/S = \\;\?$/.test(p.zobrazeniTex ?? '')) continue;
    const m = p.zobrazeniTex!.match(/^a = ([\d{},]+)\\ \\text\{\w+\},\\quad v = ([\d{},]+)/)!;
    const [a, v] = [Number(m[1].replace('{,}', '.')), Number(m[2].replace('{,}', '.'))];
    const spatne = Math.round((a * a + 2 * a * v) * 10000) / 10000;
    const h = zkontrolujOdpoved(p.odpoved, String(spatne).replace('.', ','));
    assert.equal(h.stav, 'spatne');
    assert.match(h.zprava, /stěnová výška/, p.id);
    videno++;
  }
  assert.ok(videno > 20);
  // objem kužele bez třetiny
  videno = 0;
  for (let seed = 1; seed <= 300; seed++) {
    const p = generuj(2, seed, { typ: 'objemKuzele' });
    if (p.odpoved.typ !== 'velicina' || !/^r = /.test(p.zobrazeniTex ?? '') || !/3\{,\}14/.test(p.pokyn ?? '')) continue;
    const m = p.zobrazeniTex!.match(/^r = ([\d{},]+)\\ \\text\{\w+\},\\quad v = ([\d{},]+)/)!;
    const [rr, v] = [Number(m[1].replace('{,}', '.')), Number(m[2].replace('{,}', '.'))];
    const spatne = Math.round(3.14 * rr * rr * v * 10000) / 10000;
    assert.match(zkontrolujOdpoved(p.odpoved, String(spatne).replace('.', ',')).zprava, /třetina/, p.id);
    videno++;
  }
  assert.ok(videno > 20);
  // koule: průměr místo poloměru
  videno = 0;
  for (let seed = 1; seed <= 300; seed++) {
    const p = generuj(2, seed, { typ: 'koule' });
    if (p.odpoved.typ !== 'velicina' || !/^d = .*V = /.test(p.zobrazeniTex ?? '')) continue;
    const d = Number(p.zobrazeniTex!.match(/^d = ([\d{},]+)/)![1].replace('{,}', '.'));
    const spatne = Math.round(((4 * 3.14 * d ** 3) / 3) * 10000) / 10000;
    assert.match(zkontrolujOdpoved(p.odpoved, String(spatne).replace('.', ',')).zprava, /poloměr, ne průměr/, p.id);
    videno++;
  }
  assert.ok(videno > 10);
});

test('všechny typy a slovní úlohy se objeví', () => {
  for (const [u, typy] of Object.entries(TYPY)) {
    const videno = new Set<string>();
    for (let seed = 1; seed <= 400; seed++) videno.add(generuj(Number(u) as Uroven, seed).id.split('-')[1]);
    for (const t of typy) assert.ok(videno.has(t), `úroveň ${u}: typ ${t} se neobjevil`);
  }
  for (let i = 0; i < POCET_SLOVNICH; i++) {
    for (let seed = 1; seed <= 200; seed++) {
      const p = slovniUloha(i, seed);
      overPostup(p);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí`);
      assert.equal(zkontrolujOdpoved(p.odpoved, napisOdpoved(p)).stav, 'spravne', p.id);
    }
  }
});

test('kontrolní test: sada a typy existují', () => {
  const sada = SADY.jehlan;
  for (const t of sada.test) assert.ok(TYPY[t.u].includes(t.typ!), `${t.typ} na úrovni ${t.u}`);
  for (let seed = 1; seed <= 30; seed++) for (const t of sada.test) assert.ok(sada.generuj(t.u, seed, { typ: t.typ }));
});
