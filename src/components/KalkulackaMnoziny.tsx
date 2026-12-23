import { useState } from 'preact/hooks';
import KrokovaniKonstrukce from './KrokovaniKonstrukce';
import Postup from './Postup';
import TextSMat from './TextSMat';
import Tex from './Tex';
import type { VysledekK } from '../lib/konstrukce';
import type { ReseniZobrazeni } from '../lib/priklad';
import { ChybaU } from '../lib/uhly';
import { ChybaS, DRUHY_M, POPIS_M, resMB, sestrojMB, type DruhM, type Podminka, type ZadaniMB } from '../lib/mnoziny-bodu';

type Uloha = 'spolecne' | 'trojuhelnik' | 'mnozina' | 'uhel' | 'uhelZeStredu' | 'uhelZBodu' | 'dukaz';
const ULOHY: [Uloha, string][] = [
  ['spolecne', 'body se dvěma vlastnostmi'],
  ['trojuhelnik', 'pravoúhlý trojúhelník z přepony'],
  ['mnozina', 'množina bodů s jednou vlastností'],
  ['uhel', 'druhý ostrý úhel v Thaletově kružnici'],
  ['uhelZeStredu', 'úhly z úhlu ASC u středu'],
  ['uhelZBodu', 'pod jakým úhlem je úsečka vidět'],
  ['dukaz', 'proč je úhel ACB pravý'],
];
type Vl = 'A' | 'B' | 'stejne' | 'primka' | 'pravy';
const VLASTNOSTI: [Vl, string][] = [
  ['A', 'daná vzdálenost od A'],
  ['B', 'daná vzdálenost od B'],
  ['stejne', 'stejně daleko od A i B'],
  ['primka', 'daná vzdálenost od přímky AB'],
  ['pravy', 'úhel AXB je pravý'],
];
const PRIKLADY: Record<Uloha, Record<string, string>> = {
  spolecne: { ab: '6', p1: 'stejne', p2: 'pravy', d1: '5', d2: '4' },
  trojuhelnik: { c: '7', a: '4' },
  mnozina: { druh: 'thalet', delka: '6' },
  uhel: { alfa: '35' },
  uhelZeStredu: { asc: '100' },
  uhelZBodu: { ab: '8', xs: '5' },
  dukaz: { alfa: '40' },
};
const POLE: Partial<Record<Uloha, [string, string][]>> = {
  trojuhelnik: [
    ['c', 'přepona |AB|'],
    ['a', 'odvěsna |BC|'],
    ['b', 'odvěsna |AC|'],
    ['alfa', 'α (u A)'],
    ['beta', 'β (u B)'],
    ['vyska', 'výška na přeponu'],
  ],
  uhel: [['alfa', '|∢CAB|']],
  uhelZeStredu: [['asc', '|∢ASC|']],
  uhelZBodu: [
    ['ab', '|AB|'],
    ['xs', '|XS|'],
  ],
  dukaz: [['alfa', '|∢CAB|']],
};
const DELKY: Record<DruhM, string> = { kruznice: 'vzdálenost od S', osaUsecky: '|AB|', rovnobezky: 'vzdálenost od p', osaPasu: 'vzdálenost přímek p, q', osyUhlu: 'úhel přímek p, q', thalet: '|AB|' };

type Vysledek = { klic: number } & ({ v: VysledekK } | { r: ReseniZobrazeni });

/** Kalkulačka s postupem k tématu 2.34. */
export default function KalkulackaMnoziny() {
  const [uloha, setUloha] = useState<Uloha>('spolecne');
  const [d, setD] = useState<Record<string, string>>(PRIKLADY.spolecne);
  const [vysl, setVysl] = useState<Vysledek | null>(null);
  const [chyba, setChyba] = useState('');

  const pole = (k: string, t: string) => (
    <div class="kp-pole" key={k}>
      <label for={`kmb-${k}`}>{t}</label>
      <input id={`kmb-${k}`} class="input" value={d[k] ?? ''} onInput={(e) => setD({ ...d, [k]: (e.target as HTMLInputElement).value })} autoComplete="off" spellcheck={false} />
    </div>
  );
  const vyber = (k: string, t: string, m: [string, string][]) => (
    <div class="kp-pole kt-siroke" key={k}>
      <label for={`kmb-${k}`}>{t}</label>
      <select id={`kmb-${k}`} class="input" value={d[k]} onChange={(e) => setD({ ...d, [k]: (e.target as HTMLSelectElement).value })}>
        {m.map(([h, x]) => (
          <option key={h} value={h}>
            {x}
          </option>
        ))}
      </select>
    </div>
  );
  const sDelkou = (x: string) => x === 'A' || x === 'B' || x === 'primka';

  function podminka(v: string, x: string): Podminka {
    if (v === 'A' || v === 'B') return { od: v, d: x };
    return v === 'primka' ? { primka: x } : v === 'pravy' ? { pravy: true } : { stejne: true };
  }
  function zadani(): ZadaniMB {
    const x = (k: string) => (d[k]?.trim() ? d[k] : undefined);
    switch (uloha) {
      case 'spolecne':
        if (d.p1 === d.p2) throw new ChybaS('Vyber dvě různé vlastnosti.');
        return { typ: 'spolecne', ab: d.ab ?? '', podminky: [podminka(d.p1, d.d1 ?? ''), podminka(d.p2, d.d2 ?? '')] };
      case 'trojuhelnik':
        return { typ: 'trojuhelnik', c: d.c ?? '', a: x('a'), b: x('b'), alfa: x('alfa'), beta: x('beta'), vyska: x('vyska') };
      case 'mnozina':
        return d.druh === 'osyUhlu' ? { typ: 'mnozina', druh: 'osyUhlu', uhel: d.delka ?? '' } : { typ: 'mnozina', druh: d.druh as Exclude<DruhM, 'osyUhlu'>, delka: d.delka ?? '' };
      case 'uhel':
      case 'dukaz':
        return { typ: uloha, alfa: d.alfa ?? '' };
      case 'uhelZeStredu':
        return { typ: 'uhelZeStredu', asc: d.asc ?? '' };
      default:
        return { typ: 'uhelZBodu', ab: d.ab ?? '', xs: d.xs ?? '' };
    }
  }
  function spocitej() {
    setVysl(null);
    try {
      const z = zadani();
      const klic = Date.now();
      setVysl(z.typ === 'mnozina' || z.typ === 'spolecne' || z.typ === 'trojuhelnik' ? { klic, v: sestrojMB(z) } : { klic, r: resMB(z).r });
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaS || e instanceof ChybaU ? e.message : 'Tomuhle zadání nerozumím. Délky piš jako čísla (4,5), úhly ve stupních (65).');
    }
  }

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Množiny bodů a Thaletova kružnice</h3>
        </div>
      </div>
      <form
        class="kp-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <div class="kp-pole kt-siroke">
          <label for="kmb-uloha">Co hledám</label>
          <select
            id="kmb-uloha"
            class="input"
            value={uloha}
            onChange={(e) => {
              const u = (e.target as HTMLSelectElement).value as Uloha;
              setUloha(u);
              setD(PRIKLADY[u]);
              setVysl(null);
              setChyba('');
            }}
          >
            {ULOHY.map(([k, t]) => (
              <option key={k} value={k}>
                {t}
              </option>
            ))}
          </select>
        </div>
        {uloha === 'spolecne' && (
          <>
            {pole('ab', '|AB|')}
            {vyber('p1', '1. vlastnost bodu X', VLASTNOSTI)}
            {sDelkou(d.p1) && pole('d1', '1. vzdálenost')}
            {vyber('p2', '2. vlastnost bodu X', VLASTNOSTI)}
            {sDelkou(d.p2) && pole('d2', '2. vzdálenost')}
          </>
        )}
        {uloha === 'mnozina' && (
          <>
            {vyber('druh', 'Vlastnost: body, které…', DRUHY_M.map((k): [string, string] => [k, POPIS_M[k].vlastnost.replace(/^je z nich/, 'mají vlastnost, že je z nich')]))}
            {pole('delka', DELKY[d.druh as DruhM])}
          </>
        )}
        {POLE[uloha]?.map(([k, t]) => pole(k, t))}
        <button class="btn btn-primary kp-btn" type="submit">
          Ukázat postup
        </button>
      </form>
      <p class="napoveda-vstupu">
        {uloha === 'trojuhelnik' ? 'Vyplň přeponu a právě jeden další údaj, ostatní pole nech prázdná. ' : ''}
        Délky jsou v centimetrech (4,5), úhly ve stupních (65).
      </p>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          <TextSMat text={chyba} />
        </div>
      )}
      {vysl && 'r' in vysl && (
        <div class="kalk-vysledek">
          <Postup reseni={vysl.r} />
        </div>
      )}
      {vysl && 'v' in vysl && (
        <div class="kalk-vysledek">
          <p>
            <strong>Zadání: </strong>
            {vysl.v.nazev}, <Tex t={vysl.v.zadaniTex} />
          </p>
          <p>
            <strong>Rozbor: </strong>
            <TextSMat text={vysl.v.rozbor.join(' ')} />
          </p>
          <KrokovaniKonstrukce key={vysl.klic} v={vysl.v} hotova />
          <p>
            <strong>{uloha === 'mnozina' ? 'Proč to platí' : 'Diskuse'}: </strong>
            <TextSMat text={vysl.v.diskuse} />
          </p>
          {vysl.v.kontrola && (
            <p>
              <strong>Zkouška: </strong>
              <TextSMat text={vysl.v.kontrola} />
            </p>
          )}
        </div>
      )}
      <style>{`
        .kp-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-end; }
        .kp-pole { flex: 1 1 120px; min-width: 0; }
        .kp-pole select, .kp-pole .input { width: 100%; }
        .kt-siroke { flex: 1 1 100%; }
        .kp-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kp-btn { margin-top: 0; flex-basis: 100%; }
        .kalk-vysledek { margin-top: 16px; }
        @media (max-width: 640px) {
          .kp-pole { flex-basis: 40%; }
          .kt-siroke { flex-basis: 100%; }
        }
      `}</style>
    </div>
  );
}
