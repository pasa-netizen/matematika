import { useState } from 'preact/hooks';
import Postup from './Postup';
import TextSMat from './TextSMat';
import { ChybaRad, ChybaV, resRad, type ReseniRad, type ZadaniRad } from '../lib/rady';

type Rezim = 'dalsi' | 'chybi' | 'vetrelec' | 'vyraz' | 'podle' | 'clen' | 'patri' | 'opakovani' | 'cislice';
type Hodnoty = Record<string, string>;
interface Pole {
  id: string;
  popis: string | ((h: Hodnoty) => string);
  /** pole se ukáže jen při téhle volbě */
  kdyz?: (h: Hodnoty) => boolean;
}
interface Volba {
  id: string;
  popis: string;
  moznosti: [string, string][];
}
interface Nastaveni {
  nazev: string;
  volby?: Volba[];
  pole: Pole[];
  zadani: (h: Hodnoty) => ZadaniRad;
  /** ukázky: popisek a vyplněné hodnoty */
  ukazky: [string, Hodnoty][];
}

/** Přirozené číslo z políčka. */
function cele(s: string, co: string): number {
  const t = (s ?? '').replace(/[\s\u00a0]/g, '').replace(/\.$/, '');
  if (!/^\d{1,9}$/.test(t) || Number(t) === 0) throw new ChybaRad(`${co} napiš jako přirozené číslo, třeba 10.`);
  return Number(t);
}
const RADA: Pole = { id: 'x', popis: 'Členy řady (odděl je čárkou nebo středníkem)' };
const VYRAZ: Pole = { id: 'v', popis: 'Výraz pro n-tý člen' };

const REZIMY: Record<Rezim, Nastaveni> = {
  dalsi: {
    nazev: 'Další členy',
    volby: [{ id: 'k', popis: 'kolik členů', moznosti: [['1', '1'], ['2', '2'], ['3', '3']] }],
    pole: [RADA],
    zadani: (h) => ({ typ: 'dalsi', rada: h.x, pocet: Number(h.k) }),
    ukazky: [
      ['1, 4, 9, 16', { x: '1, 4, 9, 16', k: '2' }],
      ['4, 7, 10, 13', { x: '4, 7, 10, 13', k: '2' }],
      ['3, 6, 12, 24', { x: '3, 6, 12, 24', k: '2' }],
      ['2, 5, 14, 41', { x: '2, 5, 14, 41', k: '2' }],
      ['1, 1, 2, 3, 5, 8', { x: '1, 1, 2, 3, 5, 8', k: '3' }],
    ],
  },
  chybi: {
    nazev: 'Chybějící číslo',
    pole: [{ id: 'x', popis: 'Členy řady, místo chybějícího otazník' }],
    zadani: (h) => ({ typ: 'chybi', rada: h.x }),
    ukazky: [
      ['1, 4, ?, 16, 25', { x: '1, 4, ?, 16, 25' }],
      ['3, ?, 11, ?, 19', { x: '3, ?, 11, ?, 19' }],
      ['?, 6, 18, 54', { x: '?, 6, 18, 54' }],
    ],
  },
  vetrelec: {
    nazev: 'Vetřelec',
    pole: [{ id: 'x', popis: 'Řada, ve které je jedno číslo špatně' }],
    zadani: (h) => ({ typ: 'vetrelec', rada: h.x }),
    ukazky: [
      ['5, 8, 10, 14, 17', { x: '5, 8, 10, 14, 17' }],
      ['2, 6, 18, 60, 162', { x: '2, 6, 18, 60, 162' }],
      ['1, 4, 9, 15, 25, 36', { x: '1, 4, 9, 15, 25, 36' }],
    ],
  },
  vyraz: {
    nazev: 'Výraz pro n-tý člen',
    pole: [RADA, { id: 'n', popis: 'Kolikátý člen spočítat (nepovinné)' }],
    zadani: (h) => (h.n?.trim() ? { typ: 'daleky', rada: h.x, n: cele(h.n, 'Pořadí členu') } : { typ: 'vyraz', rada: h.x }),
    ukazky: [
      ['3, 6, 11, 18, 27', { x: '3, 6, 11, 18, 27', n: '' }],
      ['4, 7, 10, 13', { x: '4, 7, 10, 13', n: '50' }],
      ['1, 3, 6, 10, 15', { x: '1, 3, 6, 10, 15', n: '50' }],
      ['3, 13, 27, 45, 67', { x: '3, 13, 27, 45, 67', n: '' }],
    ],
  },
  podle: {
    nazev: 'Řada podle pravidla',
    pole: [{ id: 'a', popis: 'První člen' }, { id: 'q', popis: 'Vynásob číslem (nepovinné)' }, { id: 'd', popis: 'Přičti číslo, odečítání jako −1 (nepovinné)' }, { id: 'k', popis: 'Počet členů' }],
    zadani: (h) => ({ typ: 'pravidlo', prvni: h.a, krat: h.q, plus: h.d, pocet: cele(h.k, 'Počet členů') }),
    ukazky: [
      ['od 2, krát 3 minus 1', { a: '2', q: '3', d: '-1', k: '5' }],
      ['od 50, vždy o 7 méně', { a: '50', q: '', d: '-7', k: '6' }],
      ['od 5, vždy krát 2', { a: '5', q: '2', d: '', k: '6' }],
    ],
  },
  clen: {
    nazev: 'Členy z výrazu',
    volby: [{ id: 'co', popis: 'hledám', moznosti: [['prvni', 'prvních pět členů'], ['jeden', 'jeden člen']] }],
    pole: [VYRAZ, { id: 'n', popis: 'Kolikátý člen', kdyz: (h) => h.co === 'jeden' }],
    zadani: (h) => (h.co === 'jeden' ? { typ: 'clen', vyraz: h.v, n: cele(h.n, 'Pořadí členu') } : { typ: 'cleny', vyraz: h.v }),
    ukazky: [
      ['n² + 1', { v: 'n^2 + 1', co: 'prvni', n: '20' }],
      ['20. člen řady 2n² − 3', { v: '2n^2 - 3', co: 'jeden', n: '20' }],
      ['5n − 2', { v: '5n - 2', co: 'prvni', n: '50' }],
    ],
  },
  patri: {
    nazev: 'Patří číslo do řady?',
    pole: [VYRAZ, { id: 'c', popis: 'Číslo' }],
    zadani: (h) => ({ typ: 'patri', vyraz: h.v, cislo: h.c }),
    ukazky: [
      ['123 a n² + 2', { v: 'n^2 + 2', c: '123' }],
      ['200 a 3n + 1', { v: '3n + 1', c: '200' }],
      ['90 a n(n + 1)', { v: 'n(n + 1)', c: '90' }],
    ],
  },
  opakovani: {
    nazev: 'Opakující se vzor',
    pole: [{ id: 'x', popis: 'Skupina, která se opakuje' }, { id: 'n', popis: 'Kolikáté místo' }],
    zadani: (h) => ({ typ: 'opakovani', vzor: h.x.split(/[,;]/).map((t) => t.trim()).filter(Boolean), n: cele(h.n, 'Místo') }),
    ukazky: [
      ['50. korálek', { x: 'modrý, bílý, bílý, červený', n: '50' }],
      ['100. den od pondělí', { x: 'pondělí, úterý, středa, čtvrtek, pátek, sobota, neděle', n: '100' }],
    ],
  },
  cislice: {
    nazev: 'Poslední číslice mocniny',
    pole: [{ id: 'z', popis: 'Základ' }, { id: 'n', popis: 'Mocnitel' }],
    zadani: (h) => ({ typ: 'cislice', zaklad: cele(h.z, 'Základ'), n: cele(h.n, 'Mocnitel') }),
    ukazky: [
      ['2 na 83.', { z: '2', n: '83' }],
      ['7 na 84.', { z: '7', n: '84' }],
      ['13 na 50.', { z: '13', n: '50' }],
    ],
  },
};

/** Kalkulačka k tématu 2.60: další a chybějící členy, vetřelec, výraz pro n-tý člen a pravidelnosti s postupem. */
export default function KalkulackaRady() {
  const [rezim, setRezim] = useState<Rezim>('dalsi');
  const [h, setH] = useState<Hodnoty>(REZIMY.dalsi.ukazky[0][1]);
  const [vysl, setVysl] = useState<ReseniRad | null>(null);
  const [chyba, setChyba] = useState('');
  const n = REZIMY[rezim];

  function spocitej(rz: Rezim, x: Hodnoty) {
    setVysl(null);
    try {
      setVysl(resRad(REZIMY[rz].zadani(x)).r);
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaRad || e instanceof ChybaV ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }
  const ukaz = (rz: Rezim, x: Hodnoty) => {
    setH(x);
    spocitej(rz, x);
  };

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>{n.nazev}</h3>
        </div>
      </div>
      <div class="kra-rezimy" role="group" aria-label="Co počítat">
        {(Object.keys(REZIMY) as Rezim[]).map((rz) => (
          <button
            key={rz}
            type="button"
            class="chip kra-chip"
            aria-pressed={rezim === rz}
            onClick={() => {
              setRezim(rz);
              ukaz(rz, REZIMY[rz].ukazky[0][1]);
            }}
          >
            {REZIMY[rz].nazev}
          </button>
        ))}
      </div>
      <form
        class="kra-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej(rezim, h);
        }}
      >
        {n.volby?.map((v) => (
          <div key={v.id} class="kra-volba" role="group" aria-label={v.popis}>
            <span class="kra-stitek">{v.popis}</span>
            {v.moznosti.map(([m, t]) => (
              <button
                key={m}
                type="button"
                class="chip kra-chip"
                aria-pressed={h[v.id] === m}
                onClick={() => {
                  setH({ ...h, [v.id]: m });
                  setVysl(null);
                  setChyba('');
                }}
              >
                {t}
              </button>
            ))}
          </div>
        ))}
        <div class="kra-radek">
          {n.pole
            .filter((p) => !p.kdyz || p.kdyz(h))
            .map((p) => (
              <div key={`${rezim}-${p.id}`} class="kra-pole">
                <label for={`kra-${p.id}`}>{typeof p.popis === 'string' ? p.popis : p.popis(h)}</label>
                <input id={`kra-${p.id}`} class="input" value={h[p.id] ?? ''} onInput={(e) => setH({ ...h, [p.id]: (e.target as HTMLInputElement).value })} autoComplete="off" autoCapitalize="off" spellcheck={false} />
              </div>
            ))}
        </div>
        <button class="btn btn-primary kra-btn" type="submit">
          Spočítat
        </button>
      </form>
      <p class="napoveda-vstupu">
        Druhou mocninu napiš n² nebo n^2, zlomek 1/3. Když jsou v řadě desetinná čísla, odděl členy středníkem: 0,5; 1; 1,5.
      </p>
      <div class="kra-ukazky" role="group" aria-label="Ukázkové příklady">
        {n.ukazky.map(([t, x]) => (
          <button key={t} type="button" class="chip kra-chip kra-ukazka" onClick={() => ukaz(rezim, x)}>
            {t}
          </button>
        ))}
      </div>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          <TextSMat text={chyba} />
        </div>
      )}
      {vysl && (
        <div class="kalk-vysledek" aria-live="polite">
          <Postup reseni={vysl} />
        </div>
      )}
      <style>{`
        .kra-rezimy { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
        .kra-form { display: flex; flex-direction: column; gap: 8px; }
        .kra-radek { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px; }
        .kra-pole { flex: 1 1 180px; min-width: 0; }
        .kra-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kra-volba { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
        .kra-stitek { font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-right: 4px; }
        .kra-chip { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; min-width: 44px; }
        .kra-chip[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); font-weight: 700; }
        .kra-btn { align-self: flex-start; }
        .kra-ukazky { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
        .kra-ukazka { max-width: 100%; white-space: normal; text-align: left; }
        .kalk-vysledek { margin-top: 16px; }
        @media (max-width: 640px) { .kra-pole { flex-basis: 100%; } }
      `}</style>
    </div>
  );
}
