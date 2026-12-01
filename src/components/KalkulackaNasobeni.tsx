import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import { nacistOperand, texOperand } from '../lib/zlomky';
import { nasobDelPostup, prevracenePostup, slozenyPostup, type ReseniND } from '../lib/zlomky-nasobeni';

type Rezim = '·' | ':' | 'slozeny' | 'prevracene';

const REZIMY: { id: Rezim; nazev: string; popis: string }[] = [
  { id: '·', nazev: '·', popis: 'Násobit' },
  { id: ':', nazev: ':', popis: 'Dělit' },
  { id: 'slozeny', nazev: 'Složený zlomek', popis: 'Složený zlomek' },
  { id: 'prevracene', nazev: 'Převrácené číslo', popis: 'Převrácené číslo' },
];

const VYCHOZI: Record<Rezim, [string, string]> = {
  '·': ['3/4', '8/9'],
  ':': ['2 1/2', '3/4'],
  slozeny: ['3/4', '9/10'],
  prevracene: ['2 1/3', ''],
};

/** Kalkulačka: násobení, dělení, složený zlomek a převrácené číslo, vždy s postupem. */
export default function KalkulackaNasobeni() {
  const [rezim, setRezim] = useState<Rezim>('·');
  const [a, setA] = useState(VYCHOZI['·'][0]);
  const [b, setB] = useState(VYCHOZI['·'][1]);
  const [reseni, setReseni] = useState<ReseniND | null>(null);
  const [chyba, setChyba] = useState('');

  const A = a.trim() ? nacistOperand(a) : null;
  const B = b.trim() ? nacistOperand(b) : null;
  const dve = rezim !== 'prevracene';

  function zmenRezim(r: Rezim) {
    setRezim(r);
    setA(VYCHOZI[r][0]);
    setB(VYCHOZI[r][1]);
    setReseni(null);
    setChyba('');
  }

  function spocitej() {
    setReseni(null);
    if (!A || (dve && !B)) {
      return setChyba('Zkontroluj zápis. Zlomek piš jako 3/4, smíšené číslo jako 2 1/3 (s mezerou), celé číslo jako 5.');
    }
    if (rezim === 'prevracene') {
      const r = prevracenePostup(A);
      if (!r) return setChyba('Nula nemá převrácené číslo: žádné číslo vynásobené nulou nedá 1.');
      setChyba('');
      return setReseni(r);
    }
    if (B!.hodnota.c === 0 && rezim !== '·') {
      return setChyba('Nulou dělit nejde. Ve jmenovateli složeného zlomku ani v děliteli nesmí být nula.');
    }
    setChyba('');
    setReseni(rezim === 'slozeny' ? slozenyPostup(A, B!) : nasobDelPostup(A, rezim, B!));
  }

  const nahled = (o: ReturnType<typeof nacistOperand>, raw: string) =>
    raw.trim() ? o ? <Tex t={texOperand(o)} /> : <span class="spatny-zapis">?</span> : null;

  const stitky =
    rezim === 'slozeny' ? ['Nad hlavní zlomkovou čarou', 'Pod hlavní zlomkovou čarou'] : rezim === 'prevracene' ? ['Číslo', ''] : ['1. číslo', '2. číslo'];

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Násobení a dělení zlomků</h3>
        </div>
        <div class="seg kn-rezim" role="group" aria-label="Co chceš spočítat">
          {REZIMY.map((r) => (
            <button key={r.id} type="button" aria-pressed={rezim === r.id} onClick={() => zmenRezim(r.id)} aria-label={r.popis}>
              {r.nazev}
            </button>
          ))}
        </div>
      </div>
      <form
        class="kn-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <div class="kn-pole">
          <label for="kn-a">{stitky[0]}</label>
          <input id="kn-a" class="input" value={a} onInput={(e) => setA((e.target as HTMLInputElement).value)} autoComplete="off" />
          <div class="nahled">{nahled(A, a)}</div>
        </div>
        {dve && (
          <>
            {(rezim === '·' || rezim === ':') && (
              <div class="kn-znak" aria-hidden="true">
                <Tex t={rezim === '·' ? '\\cdot' : ':'} />
              </div>
            )}
            <div class="kn-pole">
              <label for="kn-b">{stitky[1]}</label>
              <input id="kn-b" class="input" value={b} onInput={(e) => setB((e.target as HTMLInputElement).value)} autoComplete="off" />
              <div class="nahled">{nahled(B, b)}</div>
            </div>
          </>
        )}
        <button class="btn btn-primary kn-btn" type="submit">
          Vypočítat
        </button>
      </form>
      <p class="napoveda-vstupu">
        Zlomek piš jako <code>3/4</code>, smíšené číslo jako <code>2 1/3</code> (s mezerou), celé číslo jako <code>5</code>.
      </p>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          {chyba}
        </div>
      )}
      {reseni && (
        <div class="kalk-vysledek" aria-live="polite">
          <Postup reseni={reseni} />
        </div>
      )}
      <style>{`
        .kn-rezim button:nth-child(-n+2) { font-size: 1.2rem; min-width: 44px; }
        .kn-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .kn-pole { flex: 1 1 160px; min-width: 0; }
        .kn-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kn-znak { margin-top: 34px; font-size: 1.3rem; }
        .kn-btn { margin-top: 28px; }
        .kalk-vysledek { margin-top: 16px; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
        @media (max-width: 640px) {
          .kn-pole { flex-basis: 100%; }
          .kn-znak { margin-top: 0; }
          .kn-btn { margin-top: 0; }
        }
      `}</style>
    </div>
  );
}
