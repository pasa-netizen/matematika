import { useState } from 'preact/hooks';
import Postup from './Postup';
import TextSMat from './TextSMat';
import ObrazekUhel from './ObrazekUhel';
import { ChybaU, resU, type CilPrevodu, type ObrazekU, type OperaceU, type ReseniU, type Vztah, type ZadaniU } from '../lib/uhly';

type Uloha = 'vypocet' | 'prevod' | 'druh' | 'dvojice' | 'hodiny';

const ULOHY: [Uloha, string][] = [
  ['vypocet', 'počítání s úhly (+, −, ·, :)'],
  ['prevod', 'převod jednotek'],
  ['druh', 'druh úhlu'],
  ['dvojice', 'vedlejší, vrcholový, souhlasný, střídavý úhel'],
  ['hodiny', 'úhel hodinových ručiček'],
];

const OPERACE: [OperaceU, string][] = [
  ['+', '+ (sečíst)'],
  ['-', '− (odečíst)'],
  ['·', '· (násobit číslem)'],
  [':', ': (dělit číslem)'],
];

const CILE: [CilPrevodu, string][] = [
  ['stupne', 'na stupně a minuty'],
  ['minuty', 'na minuty'],
  ['desetinne', 'na desetinné stupně'],
  ['vteriny', 'na vteřiny'],
];

const VZTAHY: [Vztah, string][] = [
  ['vedlejsi', 'vedlejší úhel'],
  ['vrcholovy', 'vrcholový úhel'],
  ['souhlasny', 'souhlasný úhel'],
  ['stridavy', 'střídavý úhel'],
];

function Vyber<T extends string>({ id, popisek, hodnota, moznosti, onZmena, siroke }: { id: string; popisek: string; hodnota: T; moznosti: readonly (readonly [T, string])[]; onZmena: (x: T) => void; siroke?: boolean }) {
  return (
    <div class={`kp-pole${siroke ? ' ku-siroke' : ''}`}>
      <label for={id}>{popisek}</label>
      <select id={id} class="input" value={hodnota} onChange={(e) => onZmena((e.target as HTMLSelectElement).value as T)}>
        {moznosti.map(([k, t]) => (
          <option key={k} value={k}>
            {t}
          </option>
        ))}
      </select>
    </div>
  );
}

function Pole({ id, popisek, hodnota, onZmena }: { id: string; popisek: string; hodnota: string; onZmena: (x: string) => void }) {
  return (
    <div class="kp-pole">
      <label for={id}>{popisek}</label>
      <input id={id} class="input" value={hodnota} onInput={(e) => onZmena((e.target as HTMLInputElement).value)} autoComplete="off" spellcheck={false} />
    </div>
  );
}

/** Kalkulačka s postupem k tématu 2.27: výpočty se stupni, minutami a vteřinami, převody, druh úhlu, dvojice úhlů, hodiny. */
export default function KalkulackaUhly() {
  const [uloha, setUloha] = useState<Uloha>('vypocet');
  const [a, setA] = useState("72° 53'");
  const [op, setOp] = useState<OperaceU>('+');
  const [b, setB] = useState("29° 34'");
  const [k, setK] = useState('3');
  const [x, setX] = useState("130'");
  const [na, setNa] = useState<CilPrevodu>('stupne');
  const [alfa, setAlfa] = useState('137°');
  const [vztah, setVztah] = useState<Vztah>('vedlejsi');
  const [cas, setCas] = useState('17.30');
  const [vysl, setVysl] = useState<{ r: ReseniU; o?: ObrazekU } | null>(null);
  const [chyba, setChyba] = useState('');
  const sCislem = op === '·' || op === ':';

  function zadani(): ZadaniU {
    if (uloha === 'vypocet') return { typ: 'vypocet', a, op, b: sCislem ? k : b };
    if (uloha === 'prevod') return { typ: 'prevod', x, na };
    if (uloha === 'druh') return { typ: 'druh', x: alfa };
    if (uloha === 'dvojice') return { typ: 'dvojice', x: alfa, vztah };
    return { typ: 'hodiny', cas };
  }

  function spocitej() {
    setVysl(null);
    try {
      const v = resU(zadani());
      setVysl({ r: v.r, o: v.obrazek });
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaU ? e.message : "Tomuhle zápisu nerozumím. Úhel piš třeba 37° 25' nebo 37 25, čas 17.30.");
    }
  }

  const zmenUlohu = (u: Uloha) => {
    setUloha(u);
    setVysl(null);
    setChyba('');
  };

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Úhly</h3>
        </div>
      </div>
      <form
        class="kp-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <Vyber id="ku-uloha" popisek="Co počítám" hodnota={uloha} moznosti={ULOHY} onZmena={zmenUlohu} siroke />
        {uloha === 'vypocet' && (
          <>
            <Pole id="ku-a" popisek="První úhel" hodnota={a} onZmena={setA} />
            <Vyber id="ku-op" popisek="Operace" hodnota={op} moznosti={OPERACE} onZmena={setOp} />
            {sCislem ? <Pole id="ku-k" popisek="Číslo" hodnota={k} onZmena={setK} /> : <Pole id="ku-b" popisek="Druhý úhel" hodnota={b} onZmena={setB} />}
          </>
        )}
        {uloha === 'prevod' && (
          <>
            <Pole id="ku-x" popisek="Úhel" hodnota={x} onZmena={setX} />
            <Vyber id="ku-na" popisek="Převést" hodnota={na} moznosti={CILE} onZmena={setNa} />
          </>
        )}
        {(uloha === 'druh' || uloha === 'dvojice') && <Pole id="ku-alfa" popisek="Úhel α" hodnota={alfa} onZmena={setAlfa} />}
        {uloha === 'dvojice' && <Vyber id="ku-vztah" popisek="Počítám" hodnota={vztah} moznosti={VZTAHY} onZmena={setVztah} />}
        {uloha === 'hodiny' && <Pole id="ku-cas" popisek="Čas" hodnota={cas} onZmena={setCas} />}
        <button class="btn btn-primary kp-btn" type="submit">
          Vypočítat
        </button>
      </form>
      <p class="napoveda-vstupu">
        Úhel piš se značkami 37° 25' 10" nebo jen 37 25 (stupně, mezera, minuty). Samotné minuty 130', desetinné stupně s čárkou 23,5°. Čas piš 17.30 nebo 7:05.
      </p>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          <TextSMat text={chyba} />
        </div>
      )}
      {vysl && (
        <div class="kalk-vysledek" aria-live="polite">
          {vysl.o && <ObrazekUhel o={vysl.o} />}
          <Postup reseni={vysl.r} />
        </div>
      )}
      <style>{`
        .kp-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .kp-pole { flex: 1 1 120px; min-width: 0; }
        .kp-pole select { width: 100%; }
        .ku-siroke { flex: 1 1 260px; }
        .kp-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kp-btn { margin-top: 28px; }
        .kalk-vysledek { margin-top: 16px; }
        @media (max-width: 640px) {
          .kp-pole { flex-basis: 40%; }
          .ku-siroke { flex-basis: 100%; }
          .kp-btn { margin-top: 0; flex-basis: 100%; }
        }
      `}</style>
    </div>
  );
}
