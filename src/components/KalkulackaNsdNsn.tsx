import { useState } from 'preact/hooks';
import Postup from './Postup';
import {
  euklidPostup,
  nsdRozkladPostup,
  nsdVypisPostup,
  nsnRozkladPostup,
  nsnVypisMozny,
  nsnVypisPostup,
  prectiCisla,
  soudelnaPostup,
  type ReseniDel,
} from '../lib/nsd-nsn';

type Rezim = 'nsd' | 'nsn' | 'soudelna';
type Metoda = 'rozklad' | 'vypis' | 'euklid';

const REZIMY: { id: Rezim; nazev: string }[] = [
  { id: 'nsd', nazev: 'NSD' },
  { id: 'nsn', nazev: 'NSN' },
  { id: 'soudelna', nazev: 'Soudělná?' },
];

const METODY: Record<Rezim, { id: Metoda; nazev: string }[]> = {
  nsd: [
    { id: 'rozklad', nazev: 'Rozkladem' },
    { id: 'vypis', nazev: 'Výpisem dělitelů' },
    { id: 'euklid', nazev: 'Eukleidův algoritmus' },
  ],
  nsn: [
    { id: 'rozklad', nazev: 'Rozkladem' },
    { id: 'vypis', nazev: 'Výpisem násobků' },
  ],
  soudelna: [],
};

const VYCHOZI: Record<Rezim, string> = { nsd: '120, 126', nsn: '72, 168', soudelna: '21, 35' };

const MAX = 100000;
const MAX_VYPIS_DELITELU = 2000;

/** Kalkulačka NSD, NSN a soudělnosti, vždy s postupem. */
export default function KalkulackaNsdNsn() {
  const [rezim, setRezim] = useState<Rezim>('nsd');
  const [metoda, setMetoda] = useState<Metoda>('rozklad');
  const [vstup, setVstup] = useState(VYCHOZI.nsd);
  const [reseni, setReseni] = useState<ReseniDel | null>(null);
  const [chyba, setChyba] = useState('');

  function zmenRezim(r: Rezim) {
    setRezim(r);
    setMetoda('rozklad');
    setVstup(VYCHOZI[r]);
    setReseni(null);
    setChyba('');
  }

  function spocitej() {
    setReseni(null);
    const c = prectiCisla(vstup);
    const chyb = (t: string) => setChyba(t);
    if (!c) return chyb('Napiš přirozená čísla oddělená čárkou, třeba 12, 18.');
    if (c.some((x) => x < 1)) return chyb('Čísla musí být přirozená (1, 2, 3, …). S nulou NSD ani NSN nepočítáme.');
    if (c.some((x) => x > MAX)) return chyb(`Kalkulačka počítá s čísly do ${MAX.toLocaleString('cs-CZ')}.`);
    if (rezim === 'soudelna') {
      if (c.length !== 2) return chyb('U soudělnosti zadej právě dvě čísla.');
      setChyba('');
      return setReseni(soudelnaPostup(c[0], c[1]));
    }
    if (c.length < 2 || c.length > 4) return chyb('Zadej dvě až čtyři čísla.');
    if (metoda === 'rozklad' && c.includes(1)) {
      return chyb('Jednička se na prvočinitele nerozkládá. Zvol výpis, nebo si pamatuj: NSD s jedničkou je vždy 1 a jednička NSN nemění.');
    }
    if (metoda === 'euklid' && c.length !== 2) return chyb('Eukleidův algoritmus tu počítá se dvěma čísly.');
    if (metoda === 'vypis' && rezim === 'nsd' && c.some((x) => x > MAX_VYPIS_DELITELU)) {
      return chyb(`Výpis dělitelů má smysl pro čísla do ${MAX_VYPIS_DELITELU.toLocaleString('cs-CZ')}. U větších čísel použij rozklad.`);
    }
    if (metoda === 'vypis' && rezim === 'nsn' && !nsnVypisMozny(c)) {
      return chyb('Násobků by bylo moc. Použij rozklad na prvočinitele.');
    }
    setChyba('');
    if (rezim === 'nsd') setReseni(metoda === 'vypis' ? nsdVypisPostup(c) : metoda === 'euklid' ? euklidPostup(c[0], c[1]) : nsdRozkladPostup(c));
    else setReseni(metoda === 'vypis' ? nsnVypisPostup(c) : nsnRozkladPostup(c));
  }

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>NSD, NSN a soudělnost</h3>
        </div>
        <div class="seg" role="group" aria-label="Co chceš spočítat">
          {REZIMY.map((r) => (
            <button key={r.id} type="button" aria-pressed={rezim === r.id} onClick={() => zmenRezim(r.id)}>
              {r.nazev}
            </button>
          ))}
        </div>
      </div>
      {METODY[rezim].length > 0 && (
        <div class="seg kn-metoda" role="group" aria-label="Postup">
          {METODY[rezim].map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={metoda === m.id}
              onClick={() => {
                setMetoda(m.id);
                setReseni(null);
                setChyba('');
              }}
            >
              {m.nazev}
            </button>
          ))}
        </div>
      )}
      <form
        class="kn-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <div class="kn-pole">
          <label for="kn-vstup">{rezim === 'soudelna' ? 'Dvě čísla' : 'Čísla'}</label>
          <input id="kn-vstup" class="input" inputMode="text" value={vstup} onInput={(e) => setVstup((e.target as HTMLInputElement).value)} autoComplete="off" />
        </div>
        <button class="btn btn-primary kn-btn" type="submit">
          Vypočítat
        </button>
      </form>
      <p class="napoveda-vstupu">
        {rezim === 'soudelna'
          ? 'Dvě přirozená čísla oddělená čárkou, třeba 21, 35.'
          : `Dvě až čtyři přirozená čísla do ${MAX.toLocaleString('cs-CZ')} oddělená čárkou, třeba 12, 18, 30.`}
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
        .kn-metoda { margin-bottom: 12px; }
        .kn-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .kn-pole { flex: 1 1 200px; min-width: 0; }
        .kn-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kn-btn { margin-top: 28px; }
        .kalk-vysledek { margin-top: 16px; }
        @media (max-width: 640px) {
          .kn-pole { flex-basis: 100%; }
          .kn-btn { margin-top: 0; }
        }
      `}</style>
    </div>
  );
}
