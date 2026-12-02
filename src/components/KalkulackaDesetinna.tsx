import { useState } from 'preact/hooks';
import Postup from './Postup';
import TextSMat from './TextSMat';
import {
  MAX_MIST,
  RADY,
  naRad,
  odecti,
  porovnej,
  porovnejPostup,
  prectiDes,
  prectiVyraz,
  rozborPostup,
  scitaniPostup,
  secti,
  texD,
  zaokrouhliPostup,
  type ReseniDes,
} from '../lib/desetinna';

type Rezim = 'pocty' | 'porovnani' | 'zaokrouhleni' | 'rozbor';

const REZIMY: { id: Rezim; nazev: string }[] = [
  { id: 'pocty', nazev: 'Sčítání a odčítání' },
  { id: 'porovnani', nazev: 'Porovnání' },
  { id: 'zaokrouhleni', nazev: 'Zaokrouhlení' },
  { id: 'rozbor', nazev: 'Co číslo znamená' },
];

const VYCHOZI: Record<Rezim, string> = { pocty: '12,5 + 3,75', porovnani: '8,7; 8,65', zaokrouhleni: '15,96', rozbor: '3,25' };

const RADY_VOLBA = [2, 1, 0, -1, -2] as const;

const MAX_CISLO = 1_000_000;

/** Kalkulačka desetinných čísel, vždy s postupem. */
export default function KalkulackaDesetinna() {
  const [rezim, setRezim] = useState<Rezim>('pocty');
  const [vstup, setVstup] = useState(VYCHOZI.pocty);
  const [rad, setRad] = useState<number>(1);
  const [casti, setCasti] = useState<{ nadpis?: string; reseni: ReseniDes }[] | null>(null);
  const [chyba, setChyba] = useState('');
  const [celkem, setCelkem] = useState('');

  function zmenRezim(r: Rezim) {
    setRezim(r);
    setVstup(VYCHOZI[r]);
    setCasti(null);
    setChyba('');
  }

  function spocitej() {
    setCasti(null);
    setCelkem('');
    const chyb = (t: string) => setChyba(t);
    const prilisVelke = (x: { n: number; d: number }) => x.d > MAX_MIST || Math.abs(x.n) / 10 ** x.d >= MAX_CISLO;
    try {
      if (rezim === 'pocty') {
        const v = prectiVyraz(vstup);
        if (!v) return chyb('Napiš výpočet s plusem nebo minusem, třeba 12,5 + 3,75 nebo 20 − 4,35 − 1,2.');
        if (v.cisla.length > 5) return chyb('Zadej nejvýš pět čísel.');
        if (v.cisla.some(prilisVelke)) return chyb(`Kalkulačka počítá s čísly do milionu a nejvýš s ${MAX_MIST} desetinnými místy.`);
        const vysledky: { nadpis?: string; reseni: ReseniDes }[] = [];
        let mezi = v.cisla[0];
        for (let i = 0; i < v.ops.length; i++) {
          const op = v.ops[i];
          const b = v.cisla[i + 1];
          if (op === '-' && porovnej(mezi, b) < 0) {
            return chyb('Výsledek by byl záporný. Se zápornými čísly se počítá až v tématu celá čísla.');
          }
          const r = scitaniPostup(mezi, op, b);
          vysledky.push({ nadpis: v.ops.length > 1 ? `${i + 1}. krok: $${r.zadaniTex}$` : undefined, reseni: r });
          mezi = op === '+' ? secti(mezi, b) : odecti(mezi, b);
        }
        setChyba('');
        setCelkem(v.ops.length > 1 ? v.cisla.map((c, i) => (i ? ` ${v.ops[i - 1]} ` : '') + texD(c)).join('') + ` = ${texD(mezi)}` : '');
        return setCasti(vysledky);
      }
      if (rezim === 'porovnani') {
        const c = vstup.split(/\s*;\s*|\s+a\s+|\s+/).filter(Boolean).map(prectiDes);
        if (c.length !== 2 || c.some((x) => !x)) return chyb('Napiš dvě desetinná čísla oddělená středníkem, třeba 8,7; 8,65.');
        const [a, b] = c as { n: number; d: number }[];
        if (a.n < 0 || b.n < 0) return chyb('Porovnávat tu umíme kladná čísla.');
        if (prilisVelke(a) || prilisVelke(b)) return chyb(`Kalkulačka počítá s čísly do milionu a nejvýš s ${MAX_MIST} desetinnými místy.`);
        setChyba('');
        return setCasti([{ reseni: porovnejPostup(a, b) }]);
      }
      const x = prectiDes(vstup);
      if (!x) return chyb('Napiš jedno desetinné číslo s čárkou, třeba 15,96.');
      if (x.n < 0) return chyb('Zadej kladné číslo.');
      if (prilisVelke(x)) return chyb(`Kalkulačka počítá s čísly do milionu a nejvýš s ${MAX_MIST} desetinnými místy.`);
      if (rezim === 'zaokrouhleni') {
        if (rad < 0 && x.n < 10 ** (x.d - rad)) return chyb(`Číslo je menší než jedna ${rad === -1 ? 'desítka' : 'stovka'}, ${naRad(rad)} by vyšla nula. Zvol nižší řád.`);
        setChyba('');
        return setCasti([{ reseni: zaokrouhliPostup(x, rad) }]);
      }
      if (x.d < 1 || x.d > 3) return chyb('Zadej číslo s jedním až třemi desetinnými místy, třeba 3,25.');
      setChyba('');
      return setCasti([{ reseni: rozborPostup(x) }]);
    } catch (e) {
      chyb((e as Error).message);
    }
  }

  const napoveda: Record<Rezim, string> = {
    pocty: 'Čísla s čárkou spojená znaménky + a −, třeba 12,5 + 3,75 nebo 20 − 4,35 − 1,2.',
    porovnani: 'Dvě čísla oddělená středníkem, třeba 8,7; 8,65.',
    zaokrouhleni: 'Jedno kladné číslo, třeba 15,96, a řád, na který zaokrouhlit.',
    rozbor: 'Jedno číslo s jedním až třemi desetinnými místy, třeba 3,25 nebo 0,007.',
  };

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Desetinná čísla</h3>
        </div>
        <div class="seg kd-rezimy" role="group" aria-label="Co chceš spočítat">
          {REZIMY.map((r) => (
            <button key={r.id} type="button" aria-pressed={rezim === r.id} onClick={() => zmenRezim(r.id)}>
              {r.nazev}
            </button>
          ))}
        </div>
      </div>
      {rezim === 'zaokrouhleni' && (
        <>
        <p class="kd-rad-popis">Zaokrouhlit na:</p>
        <div class="seg kd-rad" role="group" aria-label="Na který řád zaokrouhlit">
          {RADY_VOLBA.map((q) => (
            <button
              key={q}
              type="button"
              aria-pressed={rad === q}
              onClick={() => {
                setRad(q);
                setCasti(null);
                setChyba('');
              }}
            >
              {RADY[q].nom}
            </button>
          ))}
        </div>
        </>
      )}
      <form
        class="kd-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <div class="kd-pole">
          <label for="kd-vstup">{rezim === 'pocty' ? 'Výpočet' : rezim === 'porovnani' ? 'Dvě čísla' : 'Číslo'}</label>
          <input id="kd-vstup" class="input" inputMode="text" value={vstup} onInput={(e) => setVstup((e.target as HTMLInputElement).value)} autoComplete="off" />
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
      {casti && (
        <div class="kalk-vysledek" aria-live="polite">
          {casti.map((c, i) => (
            <div key={i} class="kd-cast">
              {c.nadpis && (
                <p class="reseni-nadpis">
                  <TextSMat text={c.nadpis} />
                </p>
              )}
              <Postup reseni={c.reseni} />
            </div>
          ))}
          {celkem && (
            <p class="kd-celkem">
              <TextSMat text={`Celkem: $${celkem}$`} />
            </p>
          )}
        </div>
      )}
      <style>{`
        .kd-rad { margin-bottom: 12px; }
        .kd-rad-popis { font-weight: 600; font-size: .9rem; color: var(--ink-2); margin: 0 0 4px; }
        @media (max-width: 520px) {
          .kd-rezimy { grid-auto-flow: row; grid-template-columns: 1fr 1fr; }
          .kd-rad { grid-auto-flow: row; grid-template-columns: repeat(3, 1fr); }
        }
        .kd-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .kd-pole { flex: 1 1 200px; min-width: 0; }
        .kd-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kd-btn { margin-top: 28px; }
        .kalk-vysledek { margin-top: 16px; }
        .kd-cast + .kd-cast { margin-top: 16px; }
        .reseni-nadpis { font-weight: 600; margin-bottom: 8px; }
        .kd-celkem { margin-top: 8px; padding: 10px 14px; border-radius: 10px; background: var(--ok-soft); overflow-x: auto; }
        @media (max-width: 640px) {
          .kd-pole { flex-basis: 100%; }
          .kd-btn { margin-top: 0; }
        }
      `}</style>
    </div>
  );
}
