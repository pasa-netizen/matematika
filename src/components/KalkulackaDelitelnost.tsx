import { useState } from 'preact/hooks';
import Postup from './Postup';
import { delitelePostup, prvocisloPostup, rozkladPostup, znakPostup, type ReseniDel } from '../lib/delitelnost';

type Rezim = 'delitele' | 'znak' | 'prvocislo' | 'rozklad';

const REZIMY: { id: Rezim; nazev: string }[] = [
  { id: 'delitele', nazev: 'Dělitelé' },
  { id: 'znak', nazev: 'Je dělitelné?' },
  { id: 'prvocislo', nazev: 'Prvočíslo?' },
  { id: 'rozklad', nazev: 'Rozklad' },
];

const VYCHOZI: Record<Rezim, [string, string]> = {
  delitele: ['36', ''],
  znak: ['4572', '9'],
  prvocislo: ['91', ''],
  rozklad: ['360', ''],
};

const MAX = 100000;

/** Přirozené číslo ze vstupu (mezery mezi trojicemi číslic nevadí), jinak null. */
function prirozene(s: string): number | null {
  const t = s.replace(/[\s ]/g, '');
  if (!/^\d{1,9}$/.test(t)) return null;
  const n = Number(t);
  return n >= 1 ? n : null;
}

/** Kalkulačka dělitelnosti: dělitelé, znaky dělitelnosti, prvočíslo a rozklad, vždy s postupem. */
export default function KalkulackaDelitelnost() {
  const [rezim, setRezim] = useState<Rezim>('delitele');
  const [a, setA] = useState(VYCHOZI.delitele[0]);
  const [b, setB] = useState(VYCHOZI.delitele[1]);
  const [reseni, setReseni] = useState<ReseniDel | null>(null);
  const [chyba, setChyba] = useState('');

  function zmenRezim(r: Rezim) {
    setRezim(r);
    setA(VYCHOZI[r][0]);
    setB(VYCHOZI[r][1]);
    setReseni(null);
    setChyba('');
  }

  function spocitej() {
    setReseni(null);
    const n = prirozene(a);
    if (!n) return setChyba('Napiš přirozené číslo (1, 2, 3, …) bez desetinné čárky.');
    if (n > MAX) return setChyba(`Kalkulačka počítá s čísly do ${MAX.toLocaleString('cs-CZ')}.`);
    if (rezim === 'znak') {
      const d = prirozene(b);
      if (!d) return setChyba('Napiš i dělitele: přirozené číslo, nulou dělit nejde.');
      if (d > MAX) return setChyba(`Dělitel může být nejvýš ${MAX.toLocaleString('cs-CZ')}.`);
      setChyba('');
      return setReseni(znakPostup(n, d));
    }
    if (rezim === 'rozklad' && n < 2) return setChyba('Jednička se na prvočinitele nerozkládá: není prvočíslo ani číslo složené.');
    setChyba('');
    setReseni(rezim === 'delitele' ? delitelePostup(n) : rezim === 'prvocislo' ? prvocisloPostup(n) : rozkladPostup(n));
  }

  const popisA = rezim === 'znak' ? 'Číslo' : rezim === 'delitele' ? 'Dělitele čísla' : rezim === 'prvocislo' ? 'Je prvočíslo číslo' : 'Rozlož číslo';

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Dělitelnost</h3>
        </div>
        <div class="seg kd-rezim" role="group" aria-label="Co chceš spočítat">
          {REZIMY.map((r) => (
            <button key={r.id} type="button" aria-pressed={rezim === r.id} onClick={() => zmenRezim(r.id)}>
              {r.nazev}
            </button>
          ))}
        </div>
      </div>
      <form
        class="kd-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <div class="kd-pole">
          <label for="kd-a">{popisA}</label>
          <input id="kd-a" class="input" inputMode="numeric" value={a} onInput={(e) => setA((e.target as HTMLInputElement).value)} autoComplete="off" />
        </div>
        {rezim === 'znak' && (
          <div class="kd-pole">
            <label for="kd-b">je dělitelné číslem</label>
            <input id="kd-b" class="input" inputMode="numeric" value={b} onInput={(e) => setB((e.target as HTMLInputElement).value)} autoComplete="off" />
          </div>
        )}
        <button class="btn btn-primary kd-btn" type="submit">
          Vypočítat
        </button>
      </form>
      <p class="napoveda-vstupu">
        {rezim === 'znak'
          ? 'Pro dělitele 2, 3, 4, 5, 6, 8, 9, 10, 25 a 100 kalkulačka použije znak dělitelnosti, pro ostatní vydělí.'
          : `Přirozené číslo do ${MAX.toLocaleString('cs-CZ')}.`}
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
        .kd-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .kd-pole { flex: 1 1 160px; min-width: 0; }
        .kd-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kd-btn { margin-top: 28px; }
        .kalk-vysledek { margin-top: 16px; }
        @media (max-width: 640px) {
          .kd-rezim { grid-auto-flow: row; grid-template-columns: 1fr 1fr; }
          .kd-pole { flex-basis: 100%; }
          .kd-btn { margin-top: 0; }
        }
      `}</style>
    </div>
  );
}
