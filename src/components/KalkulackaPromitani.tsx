import { useState } from 'preact/hooks';
import ObrazekTeleso from './ObrazekTeleso';
import Postup from './Postup';
import TextSMat from './TextSMat';
import { ChybaT, resPT, type VysledekPT, type ZadaniPT } from '../lib/promitani';

type Pole = [string, string];
type D = Record<string, string>;
interface Moznost {
  popis: string;
  /** druhý výběr (těleso, druh řezu) */
  vyber?: { k: string; popis: string; m: Pole[] }[];
  pole: (d: D) => Pole[];
  vychozi: D;
  rada?: string;
  z: (d: D) => ZadaniPT;
}
const A: Pole = ['a', 'hrana a'];
const ABC: Pole[] = [['a', 'šířka a'], ['b', 'hloubka b'], ['c', 'výška c']];
const RV: Pole[] = [['r', 'poloměr r'], ['v', 'výška v']];
const AV: Pole[] = [['a', 'podstavná hrana a'], ['v', 'výška v']];

const POLE_VRP: Record<string, Pole[]> = { krychle: [A], kvadr: ABC, jehlan: AV, hranol3: AV, valec: RV, kuzel: RV };
const POLE_SITE: Record<string, Pole[]> = { krychle: [A], kvadr: ABC, hranol: [['n', 'počet stran podstavy'], ...AV], jehlan: [['a', 'podstavná hrana a'], ['vs', 'stěnová výška']], valec: RV, kuzel: [['r', 'poloměr r'], ['s', 'strana s']] };
const POLE_REZU: Record<string, Pole[]> = { krychle: [A], kvadr: ABC, jehlan: AV, valec: RV, kuzel: RV, koule: [['r', 'poloměr r'], ['x', 'vzdálenost od středu']] };
const DRUHY_REZU: Record<string, Pole[]> = {
  krychle: [['podstava', 'rovnoběžně s podstavou'], ['uhlopricka', 'svisle úhlopříčkou podstavy'], ['roh', 'třemi vrcholy'], ['sest', 'středy šesti hran']],
  kvadr: [['podstava', 'rovnoběžně s podstavou'], ['uhlopricka', 'svisle úhlopříčkou podstavy']],
  jehlan: [['podstava', 'v polovině výšky'], ['osa', 'svisle vrcholem'], ['uhlopricka', 'vrcholem a úhlopříčkou podstavy'], ['vedle', 'svisle mimo vrchol']],
  valec: [['podstava', 'rovnoběžně s podstavou'], ['osa', 'svisle osou'], ['sikma', 'šikmo pláštěm']],
  kuzel: [['podstava', 'v polovině výšky'], ['osa', 'svisle osou'], ['sikma', 'šikmo pláštěm']],
  koule: [['vedle', 'rovinou v dané vzdálenosti od středu']],
};
const HODNOTY: D = { a: '6', b: '4', c: '5', v: '8', r: '3', s: '9', n: '6', vs: '5', x: '2' };
const TELESO: Record<string, string> = { krychle: 'krychle', kvadr: 'kvádr', hranol: 'pravidelný hranol', hranol3: 'pravidelný trojboký hranol', jehlan: 'pravidelný čtyřboký jehlan', valec: 'válec', kuzel: 'kužel', koule: 'koule' };
const telesa = (p: Record<string, Pole[]>): Pole[] => Object.keys(p).map((k) => [k, TELESO[k]]);

const U: Record<string, Moznost> = {
  pohledy: { popis: 'nárys, půdorys a bokorys stavby z krychlí', pole: () => [['plan', 'plán stavby po řadách odzadu']], vychozi: { plan: '210/110' }, rada: 'Řady plánu piš odzadu dopředu a odděluj lomítkem. 210/110: v zadní řadě jsou sloupce vysoké 2, 1 a 0, v přední 1, 1 a 0.', z: (d) => ({ typ: 'pohledy', plan: d.plan }) },
  minmax: { popis: 'nejméně a nejvíc krychlí podle pohledů', pole: () => [['narys', 'nárys: výšky zleva'], ['bokorys', 'bokorys zprava: výšky zleva']], vychozi: { narys: '312', bokorys: '23' }, rada: 'Výšky sloupců piš jako číslice bez mezer, třeba 312.', z: (d) => ({ typ: 'minmax', narys: d.narys, bokorys: d.bokorys }) },
  vrp: { popis: 'volné rovnoběžné promítání po krocích', vyber: [{ k: 't', popis: 'Těleso', m: telesa(POLE_VRP) }], pole: (d) => POLE_VRP[d.t], vychozi: { ...HODNOTY, t: 'kvadr' }, z: (d) => ({ typ: 'vrp', teleso: d.t, a: d.a, b: d.b, c: d.c, v: d.v, r: d.r }) as ZadaniPT },
  sit: { popis: 'síť tělesa', vyber: [{ k: 't', popis: 'Těleso', m: telesa(POLE_SITE) }], pole: (d) => POLE_SITE[d.t], vychozi: { ...HODNOTY, t: 'valec' }, z: (d) => ({ typ: 'sit', teleso: d.t, n: Number(d.n), a: d.a, b: d.b, c: d.c, v: d.v, vs: d.vs, r: d.r, s: d.s }) as ZadaniPT },
  rez: { popis: 'řez tělesa rovinou', vyber: [{ k: 't', popis: 'Těleso', m: telesa(POLE_REZU) }, { k: 'rez', popis: 'Jak rovina řeže', m: [] }], pole: (d) => POLE_REZU[d.t], vychozi: { ...HODNOTY, t: 'valec', rez: 'osa' }, z: (d) => ({ typ: 'rez', teleso: d.t, rez: d.rez, a: d.a, b: d.b, c: d.c, v: d.v, r: d.r, x: d.x }) as ZadaniPT },
  pocty: { popis: 'počet stěn, hran a vrcholů', vyber: [{ k: 't', popis: 'Těleso', m: [['hranol', 'hranol'], ['jehlan', 'jehlan']] }], pole: () => [['n', 'počet stran podstavy']], vychozi: { t: 'hranol', n: '5' }, z: (d) => ({ typ: 'pocty', teleso: d.t as 'hranol' | 'jehlan', n: Number(d.n) }) },
};

/** Kalkulačka s postupem k tématu 2.36. */
export default function KalkulackaPromitani() {
  const [uloha, setUloha] = useState('pohledy');
  const [d, setD] = useState<D>(U.pohledy.vychozi);
  const [vysl, setVysl] = useState<VysledekPT | null>(null);
  const [chyba, setChyba] = useState('');
  const w = U[uloha];
  const zmen = (x: D) => {
    setD(x);
    setVysl(null);
    setChyba('');
  };
  const spocitej = () => {
    setVysl(null);
    try {
      setVysl(resPT(w.z(d)));
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaT ? e.message : 'Tomuhle zadání nerozumím. Délky piš jako čísla, třeba 6 nebo 4,5.');
    }
  };
  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Pohledy, promítání, sítě a řezy</h3>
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
          <label for="kpr-uloha">Co chci</label>
          <select
            id="kpr-uloha"
            class="input"
            value={uloha}
            onChange={(e) => {
              const u = (e.target as HTMLSelectElement).value;
              setUloha(u);
              zmen(U[u].vychozi);
            }}
          >
            {Object.keys(U).map((k) => (
              <option key={k} value={k}>
                {U[k].popis}
              </option>
            ))}
          </select>
        </div>
        {w.vyber?.map((v) => {
          const m = v.k === 'rez' ? DRUHY_REZU[d.t] : v.m;
          return (
            <div class="kp-pole kt-siroke" key={v.k}>
              <label for={`kpr-${v.k}`}>{v.popis}</label>
              <select
                id={`kpr-${v.k}`}
                class="input"
                value={d[v.k]}
                onChange={(e) => {
                  const x = (e.target as HTMLSelectElement).value;
                  zmen({ ...d, [v.k]: x, ...(uloha === 'rez' && v.k === 't' ? { rez: DRUHY_REZU[x][0][0] } : {}) });
                }}
              >
                {m.map(([k, t]) => (
                  <option key={k} value={k}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          );
        })}
        {w.pole(d).map(([k, t]) => (
          <div class="kp-pole" key={`${uloha}-${k}`}>
            <label for={`kpr-p-${k}`}>{t}</label>
            <input id={`kpr-p-${k}`} class="input" value={d[k] ?? ''} onInput={(e) => setD({ ...d, [k]: (e.target as HTMLInputElement).value })} autoComplete="off" spellcheck={false} />
          </div>
        ))}
        <button class="btn btn-primary kp-btn" type="submit">
          Ukázat postup
        </button>
      </form>
      <p class="napoveda-vstupu">{w.rada ?? (uloha === 'pocty' ? 'Podstava může mít 3 až 10 stran, nebo 12.' : 'Délky jsou v centimetrech, třeba 6 nebo 4,5.')}</p>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          <TextSMat text={chyba} />
        </div>
      )}
      {vysl && (
        <div class="kalk-vysledek">
          {vysl.obrazek && <ObrazekTeleso o={vysl.obrazek} />}
          <Postup reseni={vysl.r} />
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
