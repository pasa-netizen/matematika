import { useState } from 'preact/hooks';
import KrokovaniKonstrukce from './KrokovaniKonstrukce';
import TextSMat from './TextSMat';
import Tex from './Tex';
import { ChybaS, jeZakladni, SADY_UDAJU, sestroj, type DruhC, type UhelKruzitkem, type VysledekK, type ZadaniKon } from '../lib/konstrukce';
import { ChybaU } from '../lib/uhly';

type Uloha = 'trojuhelnik' | 'osaUsecky' | 'osaUhlu' | 'uhel' | DruhC;

const ULOHY: [Uloha, string][] = [
  ['trojuhelnik', 'trojúhelník ABC'],
  ['rovnobeznik', 'rovnoběžník ABCD'],
  ['obdelnik', 'obdélník ABCD'],
  ['ctverec', 'čtverec ABCD'],
  ['kosoctverec', 'kosočtverec ABCD'],
  ['lichobeznik', 'lichoběžník ABCD (AB ∥ CD)'],
  ['obecny', 'obecný čtyřúhelník ABCD'],
  ['osaUsecky', 'osa úsečky'],
  ['osaUhlu', 'osa úhlu'],
  ['uhel', 'úhel bez úhloměru'],
];

/** klíč pole → popisek; u čtyřúhelníku jen údaje, které se u daného druhu dají použít */
const POLE_T: [string, string][] = [
  ['c', 'c = |AB|'],
  ['a', 'a = |BC|'],
  ['b', 'b = |AC|'],
  ['alfa', 'α (u A)'],
  ['beta', 'β (u B)'],
  ['gama', 'γ (u C)'],
  ['vc', 'výška z C'],
  ['tc', 'těžnice z C'],
];
const POLE_C: [string, string][] = [
  ['a', 'a = |AB|'],
  ['b', 'b = |BC|'],
  ['c', 'c = |CD|'],
  ['d', 'd = |DA|'],
  ['e', '|AC|'],
  ['f', '|BD|'],
  ['alfa', 'α (u A)'],
  ['beta', 'β (u B)'],
  ['v', 'výška v k AB'],
];

const PRIKLADY: Record<string, Record<string, string>> = {
  trojuhelnik: { c: '6,8', a: '5,4', alfa: '49' },
  rovnobeznik: { a: '6', b: '4,5', f: '7' },
  obdelnik: { a: '6', e: '7,5' },
  ctverec: { e: '7' },
  kosoctverec: { a: '5', alfa: '60' },
  lichobeznik: { a: '6', c: '3', d: '2,4', f: '4' },
  obecny: { a: '4', b: '5', c: '3,5', d: '4,5', e: '6' },
  osaUsecky: { delka: '7' },
  osaUhlu: { uhel: '70' },
  uhel: { u: '60' },
};

const popisUdaje: Record<string, string> = { ...Object.fromEntries(POLE_C.map(([k, t]) => [k, t.replace(/ .*/, '')])), v: 'v' };

/** Kalkulačka s postupem k tématu 2.33: konstrukce ze zadaných údajů, zápis, diskuse a zkouška. */
export default function KalkulackaKonstrukce() {
  const [uloha, setUloha] = useState<Uloha>('trojuhelnik');
  const [d, setD] = useState<Record<string, string>>(PRIKLADY.trojuhelnik);
  const [vysl, setVysl] = useState<{ v: VysledekK; zakladni: boolean; klic: number } | null>(null);
  const [chyba, setChyba] = useState('');

  const ctyr = uloha in SADY_UDAJU;
  const pole: [string, string][] =
    uloha === 'trojuhelnik' ? POLE_T : uloha === 'osaUsecky' ? [['delka', '|AB|'], ['polomer', 'poloměr (nepovinný)']] : uloha === 'osaUhlu' ? [['uhel', '|∢AVB|']] : ctyr ? POLE_C.filter(([k]) => SADY_UDAJU[uloha as DruhC].some((s) => s.includes(k))) : [];

  function zadani(): ZadaniKon {
    const x = (k: string) => (d[k]?.trim() ? d[k] : undefined);
    if (uloha === 'osaUsecky') return { typ: 'osaUsecky', delka: d.delka ?? '', polomer: x('polomer') };
    if (uloha === 'osaUhlu') return { typ: 'osaUhlu', uhel: d.uhel ?? '' };
    if (uloha === 'uhel') return { typ: 'uhel', uhel: Number(d.u) as UhelKruzitkem };
    if (uloha === 'trojuhelnik') return { typ: 'trojuhelnik', v: 'ABC', s: { AB: x('c'), BC: x('a'), AC: x('b') }, u: { A: x('alfa'), B: x('beta'), C: x('gama') }, vyska: { C: x('vc') }, teznice: { C: x('tc') } };
    return { typ: 'ctyruhelnik', druh: uloha, ...Object.fromEntries(pole.map(([k]) => [k, x(k)])) };
  }

  function spocitej() {
    setVysl(null);
    try {
      const z = zadani();
      setVysl({ v: sestroj(z), zakladni: jeZakladni(z), klic: Date.now() });
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaS || e instanceof ChybaU ? e.message : 'Tomuhle zadání nerozumím. Délky piš jako čísla (4,5), úhly ve stupních (65 nebo 65° 30\').');
    }
  }

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Konstrukce a zápis postupu</h3>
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
          <label for="kkn-uloha">Co sestrojuji</label>
          <select
            id="kkn-uloha"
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
        {uloha === 'uhel' && (
          <div class="kp-pole">
            <label for="kkn-u">Velikost úhlu</label>
            <select id="kkn-u" class="input" value={d.u} onChange={(e) => setD({ u: (e.target as HTMLSelectElement).value })}>
              {[30, 45, 60, 90, 120, 135].map((u) => (
                <option key={u} value={u}>
                  {u}°
                </option>
              ))}
            </select>
          </div>
        )}
        {pole.map(([k, t]) => (
          <div class="kp-pole" key={k}>
            <label for={`kkn-${k}`}>{t}</label>
            <input id={`kkn-${k}`} class="input" value={d[k] ?? ''} onInput={(e) => setD({ ...d, [k]: (e.target as HTMLInputElement).value })} autoComplete="off" spellcheck={false} />
          </div>
        ))}
        <button class="btn btn-primary kp-btn" type="submit">
          Sestrojit
        </button>
      </form>
      <p class="napoveda-vstupu">
        {uloha === 'trojuhelnik' && 'Vyplň právě tři údaje, ostatní pole nech prázdná. Délky jsou v centimetrech (4,5), úhly ve stupních (65). K výšce a těžnici z vrcholu C zadej i stranu AB.'}
        {ctyr && `Vyplň jednu z trojic či skupin údajů: ${SADY_UDAJU[uloha as DruhC].map((s) => s.map((k) => popisUdaje[k]).join(', ')).join('; ')}. Ostatní pole nech prázdná.`}
        {uloha === 'osaUsecky' && 'Délky jsou v centimetrech. Když poloměr nevyplníš, zvolí se vhodný. Zkus zadat i moc malý.'}
        {uloha === 'osaUhlu' && 'Úhel piš ve stupních (70) nebo ve stupních a minutách (70 30).'}
        {uloha === 'uhel' && 'Tyto úhly sestrojíš jen kružítkem a pravítkem.'}
      </p>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          <TextSMat text={chyba} />
        </div>
      )}
      {vysl && (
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
            <strong>{vysl.zakladni ? (vysl.v.pocet ? 'Proč to funguje' : 'Pozor') : 'Diskuse'}: </strong>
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
