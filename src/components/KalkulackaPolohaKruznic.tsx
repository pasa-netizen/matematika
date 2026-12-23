import { useState } from 'preact/hooks';
import KrokovaniKonstrukce from './KrokovaniKonstrukce';
import Postup from './Postup';
import TextSMat from './TextSMat';
import Tex from './Tex';
import type { VysledekK } from '../lib/konstrukce';
import type { ReseniZobrazeni } from '../lib/priklad';
import { ChybaU } from '../lib/uhly';
import { ChybaS, resKP, sestrojKP, type ZadaniKP } from '../lib/kruznice-poloha';

type Uloha = 'primka' | 'dve' | 'dotyk' | 'polomer' | 'tetiva' | 'delkaTecny' | 'smt' | 'tecny' | 'tecnaVBode' | 'tecnyZBodu' | 'tecnyRovnobezne';

const U: Record<Uloha, { popis: string; pole: [string, string][]; priklad: Record<string, string>; rada?: string; z: (d: Record<string, string>) => ZadaniKP }> = {
  primka: { popis: 'poloha kružnice a přímky', pole: [['r', 'poloměr r'], ['v', 'vzdálenost přímky od středu']], priklad: { r: '5', v: '3' }, z: (d) => ({ typ: 'primka', r: d.r, v: d.v }) },
  dve: { popis: 'poloha dvou kružnic', pole: [['r1', 'poloměr r₁'], ['r2', 'poloměr r₂'], ['s', 'středná s']], priklad: { r1: '4', r2: '2,5', s: '5' }, z: (d) => ({ typ: 'dve', r1: d.r1, r2: d.r2, s: d.s }) },
  dotyk: { popis: 'středná při dotyku', pole: [['r1', 'poloměr r₁'], ['r2', 'poloměr r₂']], priklad: { r1: '5', r2: '3' }, z: (d) => ({ typ: 'dotyk', r1: d.r1, r2: d.r2 }) },
  polomer: { popis: 'druhý poloměr při dotyku', pole: [['r1', 'poloměr r₁'], ['s', 'středná s']], priklad: { r1: '5', s: '8', dotyk: 'vnější' }, z: (d) => ({ typ: 'dotyk', r1: d.r1, s: d.s, dotyk: d.dotyk as 'vnější' | 'vnitřní' }) },
  tetiva: { popis: 'tětiva, její vzdálenost od středu a poloměr', pole: [['r', 'poloměr r'], ['v', 'vzdálenost od středu v'], ['t', 'délka tětivy |AB|']], priklad: { r: '10', v: '6' }, rada: 'Vyplň právě dva údaje, třetí se dopočítá.', z: (d) => ({ typ: 'tetiva', r: d.r, v: d.v, t: d.t }) },
  delkaTecny: { popis: 'délka tečny z bodu M', pole: [['r', 'poloměr r'], ['d', 'vzdálenost |SM|'], ['t', 'délka tečny |MT|']], priklad: { r: '5', d: '13' }, rada: 'Vyplň právě dva údaje, třetí se dopočítá.', z: (d) => ({ typ: 'delkaTecny', r: d.r, d: d.d, t: d.t }) },
  smt: { popis: 'úhel mezi tečnou a spojnicí se středem', pole: [['u', '|∢SMT|']], priklad: { u: '35' }, z: (d) => ({ typ: 'uhly', smt: d.u }) },
  tecny: { popis: 'úhel dvou tečen', pole: [['u', '|∢T₁MT₂|']], priklad: { u: '50' }, z: (d) => ({ typ: 'uhly', tecny: d.u }) },
  tecnaVBode: { popis: 'sestrojit tečnu v bodě kružnice', pole: [['r', 'poloměr r']], priklad: { r: '3' }, z: (d) => ({ typ: 'tecnaVBode', r: d.r }) },
  tecnyZBodu: { popis: 'sestrojit tečny z bodu M', pole: [['r', 'poloměr r'], ['d', 'vzdálenost |SM|']], priklad: { r: '2,5', d: '6' }, z: (d) => ({ typ: 'tecnyZBodu', r: d.r, d: d.d }) },
  tecnyRovnobezne: { popis: 'sestrojit tečny rovnoběžné s přímkou', pole: [['r', 'poloměr r'], ['v', 'vzdálenost přímky od středu']], priklad: { r: '2,5', v: '4' }, z: (d) => ({ typ: 'tecnyRovnobezne', r: d.r, v: d.v }) },
};

type Vysledek = { klic: number } & ({ v: VysledekK } | { r: ReseniZobrazeni });

/** Kalkulačka s postupem k tématu 2.35. */
export default function KalkulackaPolohaKruznic() {
  const [uloha, setUloha] = useState<Uloha>('primka');
  const [d, setD] = useState<Record<string, string>>(U.primka.priklad);
  const [vysl, setVysl] = useState<Vysledek | null>(null);
  const [chyba, setChyba] = useState('');
  const w = U[uloha];

  function spocitej() {
    setVysl(null);
    try {
      const prazdne = w.pole.filter(([k]) => !d[k]?.trim());
      if (!w.rada && prazdne.length) throw new ChybaS(`Doplň údaj: ${prazdne.map(([, t]) => t).join(', ')}.`);
      const z = w.z(Object.fromEntries([...w.pole.map(([k]) => [k, d[k] ?? '']), ['dotyk', d.dotyk]]));
      const klic = Date.now();
      setVysl(z.typ === 'tecnaVBode' || z.typ === 'tecnyZBodu' || z.typ === 'tecnyRovnobezne' ? { klic, v: sestrojKP(z) } : { klic, r: resKP(z).r });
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
          <h3>Kružnice, přímky a tečny</h3>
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
          <label for="kpk-uloha">Co hledám</label>
          <select
            id="kpk-uloha"
            class="input"
            value={uloha}
            onChange={(e) => {
              const u = (e.target as HTMLSelectElement).value as Uloha;
              setUloha(u);
              setD(U[u].priklad);
              setVysl(null);
              setChyba('');
            }}
          >
            {(Object.keys(U) as Uloha[]).map((k) => (
              <option key={k} value={k}>
                {U[k].popis}
              </option>
            ))}
          </select>
        </div>
        {uloha === 'polomer' && (
          <div class="kp-pole kt-siroke">
            <label for="kpk-dotyk">Druh dotyku</label>
            <select id="kpk-dotyk" class="input" value={d.dotyk} onChange={(e) => setD({ ...d, dotyk: (e.target as HTMLSelectElement).value })}>
              <option value="vnější">vnější dotyk</option>
              <option value="vnitřní">vnitřní dotyk</option>
            </select>
          </div>
        )}
        {w.pole.map(([k, t]) => (
          <div class="kp-pole" key={k}>
            <label for={`kpk-${k}`}>{t}</label>
            <input id={`kpk-${k}`} class="input" value={d[k] ?? ''} onInput={(e) => setD({ ...d, [k]: (e.target as HTMLInputElement).value })} autoComplete="off" spellcheck={false} />
          </div>
        ))}
        <button class="btn btn-primary kp-btn" type="submit">
          Ukázat postup
        </button>
      </form>
      <p class="napoveda-vstupu">{w.rada ? `${w.rada} ` : ''}Délky jsou v centimetrech (4,5), úhly ve stupních (65). Když znáš průměr, nejdřív ho vyděl dvěma.</p>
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
            <strong>Diskuse: </strong>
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
