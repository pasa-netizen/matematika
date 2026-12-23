import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, POCET_SLOVNICH, REZY, slovniUloha, TVRZENI, tvarRezu, TYPY } from './generator-promitani.ts';
import { json, overPriklad } from './overeni-prikladu.ts';
import { nejmensi, nejvetsi, orizni, pocetKrychli, pohledStavby, prectiMriz, stejne, vyskyBokorysu, vyskyNarysu } from './pohledy.ts';
import type { Uroven } from './priklad.ts';
import { SADY } from './sady.ts';

test('postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[])
    for (let seed = 1; seed <= 1200; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      overPriklad(p);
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

test('nabídka pohledů: správný je právě jeden', () => {
  for (let seed = 1; seed <= 400; seed++) {
    const p = generuj(1, seed, { typ: 'ktery' });
    const { stavba, nabidka } = p.obrazekTeleso!;
    const o = p.odpoved;
    if (o.typ !== 'volba') throw new Error();
    const s = /nárys/.test(p.pokyn!) ? 'narys' : /půdorys/.test(p.pokyn!) ? 'pudorys' : 'bokorys';
    const m = pohledStavby(stavba!.plan, s);
    assert.deepEqual(nabidka!.map((x) => stejne(x.pohledy![s]!, m)), [0, 1, 2, 3].map((i) => i === o.spravne), p.id);
  }
});

test('kreslení pohledu: vzor odpovídá stavbě', () => {
  for (let seed = 1; seed <= 400; seed++) {
    const p = generuj(2, seed, { typ: 'nakresli' });
    const o = p.odpoved;
    if (o.typ !== 'mrizka') throw new Error();
    const plan = p.obrazekTeleso!.plan ?? p.obrazekTeleso!.stavba!.plan;
    assert.ok(stejne(prectiMriz(o.vzor)!, pohledStavby(plan, o.smer)));
    // vzor nemá prázdný okraj (jinak by žák neviděl, kolik sloupců stavba má)
    assert.equal(orizni(prectiMriz(o.vzor)!).length, o.vzor.split('/').length, p.id);
  }
});

test('nejmenší a největší stavba podle pohledů na obrázku', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const p = generuj(3, seed, { typ: 'minmax' });
    const { narys, bokorys, pudorys } = p.obrazekTeleso!.pohledy!;
    const v = (m: number[][]) => m[0].map((_, j) => m.reduce((a, x) => a + x[j], 0));
    const f = /nejméně/.test(p.pokyn!) ? nejmensi : nejvetsi;
    const s = f(v(narys!), v(bokorys!), pudorys)!;
    assert.deepEqual([vyskyNarysu(s), vyskyBokorysu(s)], [v(narys!), v(bokorys!)]);
    if (p.odpoved.typ !== 'cislo') throw new Error();
    assert.equal(p.odpoved.hodnota, pocetKrychli(s), p.id);
  }
});

test('tvary řezů v tabulce souhlasí s geometrií', () => {
  for (const [x, d, , tvar] of REZY) assert.ok(tvarRezu(x, d).endsWith(tvar), `${x} ${d}: ${tvarRezu(x, d)} ≠ ${tvar}`);
});

test('tvrzení a slovní úlohy', () => {
  assert.ok(TVRZENI.filter(([, a]) => a).length >= 6 && TVRZENI.filter(([, a]) => !a).length >= 6);
  for (let i = 0; i < POCET_SLOVNICH; i++) for (let seed = 1; seed <= 120; seed++) overPriklad(slovniUloha(i, seed));
  // protipříklad v tvrzení o stavbách
  const [a, b] = [[[2, 2], [2, 2]], [[2, 1], [1, 2]]];
  for (const s of ['narys', 'pudorys', 'bokorys'] as const) assert.ok(stejne(pohledStavby(a, s), pohledStavby(b, s)));
  assert.deepEqual([pocetKrychli(a), pocetKrychli(b)], [8, 6]);
});

test('sada a kontrolní test', () => {
  for (const t of SADY.promitani.test) assert.ok(TYPY[t.u as Uroven].includes(t.typ), t.typ);
});
