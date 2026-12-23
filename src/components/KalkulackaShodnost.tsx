import { useState } from 'preact/hooks';
import Postup from './Postup';
import TextSMat from './TextSMat';
import ObrazekShodnost from './ObrazekShodnost';
import { ChybaS, PERMUTACE, resS, type ObrazekS, type ReseniS, type ZadaniS } from '../lib/shodnost';
import { ChybaU } from '../lib/uhly';

type Uloha = 'rozhodni' | 'dopocitej';

const ULOHY: [Uloha, string][] = [
  ['rozhodni', 'jsou trojúhelníky shodné? podle které věty?'],
  ['dopocitej', 'dopočítej stranu, úhel nebo obvod ze zápisu shodnosti'],
];

export interface Udaje {
  s1: string;
  s2: string;
  s3: string;
  u1: string;
  u2: string;
  u3: string;
}

/** Pole: strany AB, BC, AC a úhly u A, B, C (u KLM: KL, LM, KM a K, L, M). */
const POLE = (v: string[], recke: string[]): [keyof Udaje, string, string][] => [
  ['s1', `|${v[0]}${v[1]}|`, `${v[0]}${v[1]}`],
  ['s2', `|${v[1]}${v[2]}|`, `${v[1]}${v[2]}`],
  ['s3', `|${v[0]}${v[2]}|`, `${v[0]}${v[2]}`],
  ['u1', `${recke[0]} (u ${v[0]})`, v[0]],
  ['u2', `${recke[1]} (u ${v[1]})`, v[1]],
  ['u3', `${recke[2]} (u ${v[2]})`, v[2]],
];
export const P1 = POLE(['A', 'B', 'C'], ['α', 'β', 'γ']);
export const P2 = POLE(['K', 'L', 'M'], ['κ', 'λ', 'μ']);

export function naZadani(d: Udaje, pole: [keyof Udaje, string, string][], v: string) {
  const s: Record<string, string> = {};
  const u: Record<string, string> = {};
  for (const [k, , jm] of pole) {
    if (!d[k].trim()) continue;
    if (k[0] === 's') s[jm] = d[k];
    else u[jm] = d[k];
  }
  return { v, s, u };
}

export function Udaje({ nadpis, pole, d, setD, id }: { nadpis: string; pole: [keyof Udaje, string, string][]; d: Udaje; setD: (x: Udaje) => void; id: string }) {
  return (
    <fieldset class="ksh-sada">
      <legend>{nadpis}</legend>
      {pole.map(([k, popisek]) => (
        <div class="kp-pole" key={k}>
          <label for={`${id}-${k}`}>{popisek}</label>
          <input id={`${id}-${k}`} class="input" value={d[k]} onInput={(e) => setD({ ...d, [k]: (e.target as HTMLInputElement).value })} autoComplete="off" spellcheck={false} />
        </div>
      ))}
    </fieldset>
  );
}

export const PRAZDNE: Udaje = { s1: '', s2: '', s3: '', u1: '', u2: '', u3: '' };

/** Styly formuláře, sdílí je i kalkulačka k podobnosti (téma 2.38). */
export const STYLY = `
  .kp-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
  .kp-pole { flex: 1 1 120px; min-width: 0; }
  .kp-pole select { width: 100%; }
  .kt-siroke { flex: 1 1 100%; }
  .kp-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
  .ksh-sada { flex: 1 1 260px; min-width: 0; border: 1px solid var(--line); border-radius: 10px; padding: 8px 10px 10px; margin: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  .ksh-sada legend { font-weight: 700; padding: 0 4px; }
  .ksh-sada .input { width: 100%; }
  .kp-btn { margin-top: 0; flex-basis: 100%; }
  .kalk-vysledek { margin-top: 16px; }
  @media (max-width: 640px) {
    .kp-pole:not(.kt-siroke) { flex-basis: 40%; }
  }
`;

/** Kalkulačka s postupem k tématu 2.32: rozhodnutí o shodnosti podle vět, dopočítání ze zápisu. */
export default function KalkulackaShodnost() {
  const [uloha, setUloha] = useState<Uloha>('rozhodni');
  const [d1, setD1] = useState<Udaje>({ ...PRAZDNE, s1: '6', u1: '40', u3: '65' });
  const [d2, setD2] = useState<Udaje>({ ...PRAZDNE, s2: '6', u2: '40', u3: '75' });
  const [zapis, setZapis] = useState('MKL');
  const [hledam, setHledam] = useState('KL');
  const [dd, setDd] = useState<Udaje>({ ...PRAZDNE, s1: '5', s2: '7', s3: '6,5' });
  const [vysl, setVysl] = useState<{ r: ReseniS; o?: ObrazekS } | null>(null);
  const [chyba, setChyba] = useState('');

  function zadani(): ZadaniS {
    if (uloha === 'rozhodni') return { typ: 'rozhodni', t1: naZadani(d1, P1, 'ABC'), t2: naZadani(d2, P2, 'KLM'), otoceni: 160, zrcadlo: true };
    return { typ: 'dopocitej', zapis: ['ABC', zapis], t1: naZadani(dd, P1, 'ABC'), hledam, otoceni: 200 };
  }

  function spocitej() {
    setVysl(null);
    try {
      const v = resS(zadani());
      setVysl({ r: v.r, o: v.obrazek });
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
          <h3>Shodnost trojúhelníků</h3>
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
          <label for="ksh-uloha">Co počítám</label>
          <select
            id="ksh-uloha"
            class="input"
            value={uloha}
            onChange={(e) => {
              setUloha((e.target as HTMLSelectElement).value as Uloha);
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
        {uloha === 'rozhodni' && (
          <>
            <Udaje nadpis="Trojúhelník ABC" pole={P1} d={d1} setD={setD1} id="ksh1" />
            <Udaje nadpis="Trojúhelník KLM" pole={P2} d={d2} setD={setD2} id="ksh2" />
          </>
        )}
        {uloha === 'dopocitej' && (
          <>
            <div class="kp-pole">
              <label for="ksh-zapis">Zápis shodnosti</label>
              <select id="ksh-zapis" class="input" value={zapis} onChange={(e) => setZapis((e.target as HTMLSelectElement).value)}>
                {PERMUTACE.map((p) => {
                  const z = p.map((k) => 'KLM'[k]).join('');
                  return (
                    <option key={z} value={z}>
                      △ABC ≅ △{z}
                    </option>
                  );
                })}
              </select>
            </div>
            <div class="kp-pole">
              <label for="ksh-hledam">Hledám</label>
              <select id="ksh-hledam" class="input" value={hledam} onChange={(e) => setHledam((e.target as HTMLSelectElement).value)}>
                {[
                  ['KL', 'stranu KL'],
                  ['LM', 'stranu LM'],
                  ['KM', 'stranu KM'],
                  ['K', 'úhel κ (u K)'],
                  ['L', 'úhel λ (u L)'],
                  ['M', 'úhel μ (u M)'],
                  ['obvod', 'obvod KLM'],
                ].map(([k, t]) => (
                  <option key={k} value={k}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <Udaje nadpis="Známé údaje trojúhelníku ABC" pole={P1} d={dd} setD={setDd} id="ksh3" />
          </>
        )}
        <button class="btn btn-primary kp-btn" type="submit">
          Vypočítat
        </button>
      </form>
      <p class="napoveda-vstupu">Vyplň jen to, co znáš, ostatní pole nech prázdná. Délky piš jako čísla s desetinnou čárkou (4,5), úhly ve stupních (65) nebo stupních a minutách (65° 30' nebo 65 30). Ke shodnosti stačí tři vhodné údaje v každém trojúhelníku.</p>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          <TextSMat text={chyba} />
        </div>
      )}
      {vysl && (
        <div class="kalk-vysledek" aria-live="polite">
          {vysl.o && <ObrazekShodnost o={vysl.o} />}
          <Postup reseni={vysl.r} />
        </div>
      )}
      <style>{STYLY}</style>
    </div>
  );
}
