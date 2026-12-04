import { useState } from 'preact/hooks';
import Postup from './Postup';
import { jeNepravy, precti, operand, type Zlomek } from '../lib/zlomky';
import { MAX_MIST, prectiDes, type Des } from '../lib/desetinna';
import {
  naDesetinnePostup,
  naNepravyPostup,
  naSmisenePostup,
  naZlomekPostup,
  porovnejCislaPostup,
  type Cislo,
  type ReseniPrevodu,
} from '../lib/prevody';

type Rezim = 'naDes' | 'naZlomek' | 'smisene' | 'porovnani';

const REZIMY: { id: Rezim; nazev: string }[] = [
  { id: 'naDes', nazev: 'Zlomek → desetinné' },
  { id: 'naZlomek', nazev: 'Desetinné → zlomek' },
  { id: 'smisene', nazev: 'Smíšené číslo' },
  { id: 'porovnani', nazev: 'Porovnání' },
];

const VYCHOZI: Record<Rezim, string> = { naDes: '3/8', naZlomek: '6,35', smisene: '38/8', porovnani: '2/3; 0,67' };

const MAX_JMENOVATEL = 1000;
const MAX_CITATEL = 100_000;

/** Kalkulačka převodů mezi zlomky, smíšenými a desetinnými čísly, vždy s postupem. */
export default function KalkulackaPrevody() {
  const [rezim, setRezim] = useState<Rezim>('naDes');
  const [vstup, setVstup] = useState(VYCHOZI.naDes);
  const [metoda, setMetoda] = useState<'rozsireni' | 'deleni'>('rozsireni');
  const [mist, setMist] = useState<number>(-1);
  const [reseni, setReseni] = useState<ReseniPrevodu | null>(null);
  const [chyba, setChyba] = useState('');

  function zmenRezim(r: Rezim) {
    setRezim(r);
    setVstup(VYCHOZI[r]);
    setReseni(null);
    setChyba('');
  }

  /** zlomek, smíšené nebo celé číslo ze vstupu, nebo text chyby */
  function zlomekZe(s: string): { z: Zlomek; zapis: 'zlomek' | 'smisene' | 'cele' } | string {
    const p = precti(s);
    if (!p || p.zapis === 'desetinne') return 'Napiš zlomek (3/8), smíšené číslo s mezerou (2 3/4) nebo celé číslo.';
    if (p.hodnota.c < 0) return 'Zadej kladné číslo. Se zápornými čísly se počítá v tématu celá a racionální čísla.';
    if (p.hodnota.j > MAX_JMENOVATEL || Math.abs(p.hodnota.c) > MAX_CITATEL) return `Kalkulačka počítá se jmenovatelem do ${MAX_JMENOVATEL} a čitatelem do ${MAX_CITATEL.toLocaleString('cs-CZ')}.`;
    return { z: p.hodnota, zapis: p.zapis };
  }

  function desZe(s: string): Des | string {
    const x = prectiDes(s);
    if (!x) return 'Napiš desetinné číslo s čárkou, třeba 6,35.';
    if (x.n < 0) return 'Zadej kladné číslo.';
    if (x.d > MAX_MIST || x.n / 10 ** x.d >= 1_000_000) return `Kalkulačka počítá s čísly do milionu a nejvýš s ${MAX_MIST} desetinnými místy.`;
    return x;
  }

  function spocitej() {
    setReseni(null);
    const chyb = (t: string) => setChyba(t);
    try {
      if (rezim === 'naDes') {
        const v = zlomekZe(vstup);
        if (typeof v === 'string') return chyb(v);
        setChyba('');
        return setReseni(naDesetinnePostup(operand(v.z, v.zapis), { metoda, mist: mist >= 0 ? mist : undefined }));
      }
      if (rezim === 'naZlomek') {
        const x = desZe(vstup);
        if (typeof x === 'string') return chyb(x);
        setChyba('');
        return setReseni(naZlomekPostup(x));
      }
      if (rezim === 'smisene') {
        const v = zlomekZe(vstup);
        if (typeof v === 'string') return chyb(v);
        if (v.zapis === 'smisene') {
          const zc = precti(vstup)?.zlomkovaCast;
          if (!zc || zc.c === 0 || zc.c >= zc.j) return chyb('Zlomek ve smíšeném čísle musí být větší než 0 a menší než 1, třeba 2 3/4.');
          setChyba('');
          return setReseni(naNepravyPostup({ cele: Math.floor(v.z.c / v.z.j), c: zc.c, j: zc.j }));
        }
        if (v.zapis === 'cele') return chyb('To je celé číslo. Zadej nepravý zlomek (11/4), nebo smíšené číslo (2 3/4).');
        if (!jeNepravy(v.z)) return chyb('Tohle je pravý zlomek, je menší než 1. Celou část nemá, smíšeným číslem ho zapsat nejde.');
        setChyba('');
        return setReseni(naSmisenePostup(v.z));
      }
      const casti = vstup.split(/\s*;\s*/).filter(Boolean);
      if (casti.length !== 2) return chyb('Napiš dvě čísla oddělená středníkem, třeba 2/3; 0,67.');
      const cisla: Cislo[] = [];
      for (const c of casti) {
        if (/[,.]/.test(c)) {
          const x = desZe(c);
          if (typeof x === 'string') return chyb(x);
          cisla.push({ typ: 'des', x });
        } else {
          const v = zlomekZe(c);
          if (typeof v === 'string') return chyb(v);
          if (v.z.j > 100) return chyb('U porovnání zadej zlomek se jmenovatelem do 100.');
          cisla.push({ typ: 'zlomek', o: operand(v.z, v.zapis) });
        }
      }
      setChyba('');
      return setReseni(porovnejCislaPostup(cisla[0], cisla[1]));
    } catch (e) {
      chyb((e as Error).message);
    }
  }

  const napoveda: Record<Rezim, string> = {
    naDes: 'Zlomek (3/8), nepravý zlomek (11/4) nebo smíšené číslo s mezerou (2 3/4).',
    naZlomek: 'Desetinné číslo s čárkou, třeba 0,375 nebo 6,35.',
    smisene: 'Nepravý zlomek (38/8) převede na smíšené číslo, smíšené číslo (2 3/4) na nepravý zlomek.',
    porovnani: 'Dvě čísla oddělená středníkem: zlomek a desetinné číslo, třeba 2/3; 0,67 nebo 2 3/5; 2,7.',
  };

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Převody zlomků a desetinných čísel</h3>
        </div>
        <div class="seg kp-rezimy" role="group" aria-label="Co chceš spočítat">
          {REZIMY.map((r) => (
            <button key={r.id} type="button" aria-pressed={rezim === r.id} onClick={() => zmenRezim(r.id)}>
              {r.nazev}
            </button>
          ))}
        </div>
      </div>
      {rezim === 'naDes' && (
        <div class="kp-volby">
          <div>
            <p class="kp-popis">Postup:</p>
            <div class="seg" role="group" aria-label="Postup převodu">
              {(
                [
                  ['rozsireni', 'rozšířením'],
                  ['deleni', 'dělením'],
                ] as const
              ).map(([id, n]) => (
                <button key={id} type="button" aria-pressed={metoda === id} onClick={() => (setMetoda(id), setReseni(null))}>
                  {n}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p class="kp-popis">Zaokrouhlit:</p>
            <div class="seg" role="group" aria-label="Zaokrouhlit výsledek">
              {(
                [
                  [-1, 'ne'],
                  [1, 'desetiny'],
                  [2, 'setiny'],
                  [3, 'tisíciny'],
                ] as const
              ).map(([m, n]) => (
                <button key={m} type="button" aria-pressed={mist === m} onClick={() => (setMist(m), setReseni(null))}>
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      <form
        class="kd-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <div class="kd-pole">
          <label for="kp-vstup">{rezim === 'porovnani' ? 'Dvě čísla' : 'Číslo'}</label>
          <input id="kp-vstup" class="input" inputMode="text" value={vstup} onInput={(e) => setVstup((e.target as HTMLInputElement).value)} autoComplete="off" />
        </div>
        <button class="btn btn-primary kd-btn" type="submit">
          Vypočítat
        </button>
      </form>
      <p class="napoveda-vstupu">{napoveda[rezim]}</p>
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
        .kp-volby { display: flex; flex-wrap: wrap; gap: 8px 20px; margin-bottom: 12px; }
        .kp-popis { font-weight: 600; font-size: .9rem; color: var(--ink-2); margin: 0 0 4px; }
        @media (max-width: 520px) {
          .kp-rezimy { grid-auto-flow: row; grid-template-columns: 1fr 1fr; }
        }
        .kd-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .kd-pole { flex: 1 1 200px; min-width: 0; }
        .kd-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kd-btn { margin-top: 28px; }
        .kalk-vysledek { margin-top: 16px; }
        @media (max-width: 640px) {
          .kd-pole { flex-basis: 100%; }
          .kd-btn { margin-top: 0; }
        }
      `}</style>
    </div>
  );
}
