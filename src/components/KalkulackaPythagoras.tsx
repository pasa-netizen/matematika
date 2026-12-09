import { useState } from 'preact/hooks';
import Postup from './Postup';
import TextSMat from './TextSMat';
import ObrazekPyth from './ObrazekPyth';
import { ChybaP, resPy, type ObrazekP, type ReseniP, type ZadaniPy } from '../lib/pythagoras';
import { ChybaJ } from '../lib/jednotky';

type Rezim = 'prepona' | 'odvesna' | 'pravouhly' | 'vyska';

const JEDNOTKY = [
  ['', 'bez jednotky'],
  ['mm', 'mm'],
  ['cm', 'cm'],
  ['dm', 'dm'],
  ['m', 'm'],
  ['km', 'km'],
] as const;

/** výchozí čísla po přepnutí režimu */
const UKAZKA: Record<Rezim, [string, string, string?]> = {
  prepona: ['5,2', '7,8'],
  odvesna: ['10', '6'],
  pravouhly: ['60', '11', '61'],
  vyska: ['10', '13'],
};

/** Kalkulačka k tématu 2.24: přepona, odvěsna, obrácená věta a výška rovnoramenného trojúhelníku s postupem. */
export default function KalkulackaPythagoras() {
  const [rezim, setRezim] = useState<Rezim>('prepona');
  const [x, setX] = useState('5,2');
  const [y, setY] = useState('7,8');
  const [z, setZ] = useState('61');
  const [j, setJ] = useState('cm');
  const [zaokr, setZaokr] = useState(1);
  const [vysl, setVysl] = useState<{ r: ReseniP; o: ObrazekP } | null>(null);
  const [chyba, setChyba] = useState('');

  const prepni = (r: Rezim) => {
    setRezim(r);
    setVysl(null);
    setChyba('');
    const [px, py, pz] = UKAZKA[r];
    setX(px);
    setY(py);
    if (pz) setZ(pz);
  };

  function spocitej() {
    setVysl(null);
    const jednotka = j || undefined;
    let zadani: ZadaniPy;
    if (rezim === 'prepona') zadani = { typ: 'prepona', a: x, b: y, jednotka, zaokrouhlit: zaokr };
    else if (rezim === 'odvesna') zadani = { typ: 'odvesna', c: x, b: y, jednotka, zaokrouhlit: zaokr };
    else if (rezim === 'vyska') zadani = x.trim() === y.trim() ? { typ: 'vyskaRovnostranny', a: x, jednotka, zaokrouhlit: zaokr } : { typ: 'vyska', zaklad: x, rameno: y, jednotka, zaokrouhlit: zaokr };
    else zadani = { typ: 'pravouhly', strany: [x, y, z], jednotka };
    try {
      const v = resPy(zadani);
      setVysl({ r: v.r, o: v.obrazek });
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaP || e instanceof ChybaJ ? e.message : 'Tomuhle zápisu nerozumím. Piš čísla jako 12 nebo 2,5.');
    }
  }

  const popisky: Record<Rezim, [string, string, string?]> = {
    prepona: ['Odvěsna a', 'Odvěsna b'],
    odvesna: ['Přepona c', 'Známá odvěsna b'],
    pravouhly: ['1. strana', '2. strana', '3. strana'],
    vyska: ['Základna z', 'Rameno r'],
  };
  const hodnoty = [x, y, z];
  const settery = [setX, setY, setZ];

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Pythagorova věta</h3>
        </div>
        <div class="seg kp-seg" role="group" aria-label="Co počítat">
          <button type="button" aria-pressed={rezim === 'prepona'} onClick={() => prepni('prepona')}>
            Přepona
          </button>
          <button type="button" aria-pressed={rezim === 'odvesna'} onClick={() => prepni('odvesna')}>
            Odvěsna
          </button>
          <button type="button" aria-pressed={rezim === 'pravouhly'} onClick={() => prepni('pravouhly')}>
            Je pravoúhlý?
          </button>
          <button type="button" aria-pressed={rezim === 'vyska'} onClick={() => prepni('vyska')}>
            Výška
          </button>
        </div>
      </div>
      <form
        class="kp-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        {popisky[rezim].map((p, i) =>
          p ? (
            <div class="kp-pole" key={`${rezim}${i}`}>
              <label for={`kp-${i}`}>{p}</label>
              <input id={`kp-${i}`} class="input" value={hodnoty[i]} inputMode="decimal" onInput={(e) => settery[i]((e.target as HTMLInputElement).value)} autoComplete="off" spellcheck={false} />
            </div>
          ) : null,
        )}
        <div class="kp-pole kp-uzke">
          <label for="kp-j">Jednotka</label>
          <select id="kp-j" class="input" value={j} onChange={(e) => setJ((e.target as HTMLSelectElement).value)}>
            {JEDNOTKY.map(([id, t]) => (
              <option key={id} value={id}>
                {t}
              </option>
            ))}
          </select>
        </div>
        {rezim !== 'pravouhly' && (
          <div class="kp-pole kp-uzke">
            <label for="kp-z">Když nevyjde přesně</label>
            <select id="kp-z" class="input" value={zaokr} onChange={(e) => setZaokr(Number((e.target as HTMLSelectElement).value))}>
              <option value={0}>zaokrouhlit na celé</option>
              <option value={1}>na desetiny</option>
              <option value={2}>na setiny</option>
            </select>
          </div>
        )}
        <button class="btn btn-primary kp-btn" type="submit">
          Vypočítat
        </button>
      </form>
      <p class="napoveda-vstupu">
        {rezim === 'pravouhly' ? (
          <>
            Strany můžeš zadat i v různých jednotkách, třeba <code>60 cm</code>, <code>110 mm</code>, <code>6,1 dm</code>. Kalkulačka je nejdřív převede.
          </>
        ) : rezim === 'vyska' ? (
          <>Výška rovnoramenného trojúhelníku na základnu. Když zadáš základnu stejnou jako rameno, spočítá výšku rovnostranného trojúhelníku.</>
        ) : (
          <>
            Desetinné číslo piš s čárkou: <code>5,2</code>. Všechny délky musí být ve stejné jednotce.
          </>
        )}
      </p>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          <TextSMat text={chyba} />
        </div>
      )}
      {vysl && (
        <div class="kalk-vysledek" aria-live="polite">
          <ObrazekPyth o={vysl.o} />
          <Postup reseni={vysl.r} />
        </div>
      )}
      <style>{`
        .kp-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .kp-pole { flex: 1 1 120px; min-width: 0; }
        .kp-uzke { flex: 0 1 auto; }
        .kp-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kp-btn { margin-top: 28px; }
        .kalk-vysledek { margin-top: 16px; }
        @media (max-width: 420px) {
          .kp-seg { grid-auto-flow: row; grid-template-columns: 1fr 1fr; }
        }
        @media (max-width: 640px) {
          .kp-pole { flex-basis: 40%; }
          .kp-btn { margin-top: 0; flex-basis: 100%; }
        }
      `}</style>
    </div>
  );
}
