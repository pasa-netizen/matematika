import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import { precti, tex, type Zlomek } from '../lib/zlomky';
import { porovnejPostup, rozsirNaPostup, rozsirPostup, zkratPostup, type ReseniZaver } from '../lib/zlomky-zaklady';

type Rezim = 'zkratit' | 'rozsirit' | 'porovnat';

const REZIMY: { id: Rezim; nazev: string }[] = [
  { id: 'zkratit', nazev: 'Zkrátit' },
  { id: 'rozsirit', nazev: 'Rozšířit' },
  { id: 'porovnat', nazev: 'Porovnat' },
];

/** Přečte zlomek nebo celé číslo (smíšené číslo převede na nepravý zlomek). */
function nactiZlomek(s: string): Zlomek | null {
  const p = precti(s);
  if (!p || p.zapis === 'desetinne') return null;
  return p.hodnota;
}

/** Kalkulačka: zkrátí zlomek na základní tvar, rozšíří ho, nebo porovná dva zlomky, vždy s postupem. */
export default function KalkulackaZaklady() {
  const [rezim, setRezim] = useState<Rezim>('zkratit');
  const [a, setA] = useState('36/48');
  const [b, setB] = useState('5/7');
  const [k, setK] = useState('5');
  const [podle, setPodle] = useState<'cislem' | 'na'>('cislem');
  const [reseni, setReseni] = useState<ReseniZaver | null>(null);
  const [chyba, setChyba] = useState('');

  const A = a.trim() ? nactiZlomek(a) : null;
  const B = b.trim() ? nactiZlomek(b) : null;

  function zmenRezim(r: Rezim) {
    setRezim(r);
    setReseni(null);
    setChyba('');
    if (r === 'zkratit') setA('36/48');
    if (r === 'rozsirit') setA('3/4');
    if (r === 'porovnat') setA('3/4');
  }

  function spocitej() {
    setReseni(null);
    if (!A) return setChyba('Zkontroluj zápis zlomku. Piš ho jako 3/4, celé číslo jako 5.');
    if (A.c < 0 && rezim !== 'porovnat') return setChyba('Kalkulačka krátí a rozšiřuje jen kladné zlomky.');
    if (rezim === 'zkratit') {
      setChyba('');
      return setReseni(zkratPostup(A));
    }
    if (rezim === 'rozsirit') {
      const n = Number(k.trim());
      if (!Number.isInteger(n) || n < 1 || n > 10000) return setChyba('Napiš přirozené číslo, třeba 5.');
      if (podle === 'cislem') {
        setChyba('');
        return setReseni(rozsirPostup(A, n));
      }
      const r = rozsirNaPostup(A, n);
      if (!r) {
        return setChyba(
          `Zlomek se jmenovatelem ${A.j} nejde rozšířit na jmenovatele ${n}, protože ${n} není násobkem čísla ${A.j}. Zkus zlomek nejdřív zkrátit, nebo zvol jiného jmenovatele.`,
        );
      }
      setChyba('');
      return setReseni(r);
    }
    if (!B) return setChyba('Zkontroluj zápis druhého zlomku.');
    setChyba('');
    setReseni(porovnejPostup(A, B));
  }

  const nahled = (z: Zlomek | null, raw: string) => (raw.trim() ? z ? <Tex t={tex(z)} /> : <span class="spatny-zapis">?</span> : null);

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Krácení, rozšiřování a porovnávání</h3>
        </div>
        <div class="seg" role="group" aria-label="Co chceš spočítat">
          {REZIMY.map((r) => (
            <button key={r.id} type="button" aria-pressed={rezim === r.id} onClick={() => zmenRezim(r.id)}>
              {r.nazev}
            </button>
          ))}
        </div>
      </div>
      <form
        class="kz-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <div class="kz-pole">
          <label for="kz-a">{rezim === 'porovnat' ? '1. zlomek' : 'Zlomek'}</label>
          <input id="kz-a" class="input" value={a} onInput={(e) => setA((e.target as HTMLInputElement).value)} autoComplete="off" />
          <div class="nahled">{nahled(A, a)}</div>
        </div>
        {rezim === 'rozsirit' && (
          <div class="kz-pole">
            <div class="seg kz-podle" role="group" aria-label="Jak rozšířit">
              <button type="button" aria-pressed={podle === 'cislem'} onClick={() => setPodle('cislem')}>
                číslem
              </button>
              <button type="button" aria-pressed={podle === 'na'} onClick={() => setPodle('na')}>
                na jmenovatele
              </button>
            </div>
            <label for="kz-k" class="visually-hidden">
              {podle === 'cislem' ? 'Číslo, kterým rozšiřuješ' : 'Nový jmenovatel'}
            </label>
            <input id="kz-k" class="input" inputMode="numeric" value={k} onInput={(e) => setK((e.target as HTMLInputElement).value)} autoComplete="off" />
          </div>
        )}
        {rezim === 'porovnat' && (
          <div class="kz-pole">
            <label for="kz-b">2. zlomek</label>
            <input id="kz-b" class="input" value={b} onInput={(e) => setB((e.target as HTMLInputElement).value)} autoComplete="off" />
            <div class="nahled">{nahled(B, b)}</div>
          </div>
        )}
        <button class="btn btn-primary kz-btn" type="submit">
          {rezim === 'zkratit' ? 'Zkrátit' : rezim === 'rozsirit' ? 'Rozšířit' : 'Porovnat'}
        </button>
      </form>
      <p class="napoveda-vstupu">
        Zlomek piš jako <code>3/4</code>, celé číslo jako <code>5</code>.{rezim === 'porovnat' && <> Smíšené číslo piš s mezerou: <code>1 1/2</code>.</>}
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
        .kz-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .kz-pole { flex: 1 1 180px; min-width: 0; }
        .kz-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kz-podle { margin-bottom: 4px; }
        .kz-podle button { min-height: 32px; padding: 4px 10px; font-size: .85rem; }
        .kz-btn { margin-top: 28px; }
        .kalk-vysledek { margin-top: 16px; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
        @media (max-width: 640px) {
          .kz-pole { flex-basis: 100%; }
          .kz-btn { margin-top: 0; }
        }
      `}</style>
    </div>
  );
}
