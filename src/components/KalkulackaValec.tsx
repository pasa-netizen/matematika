import { useState } from 'preact/hooks';
import Postup from './Postup';
import TextSMat from './TextSMat';
import ObrazekTeleso from './ObrazekTeleso';
import { ChybaV, resVal, type CoV, type ZadaniVal } from '../lib/valec';
import type { Pi } from '../lib/kruh';
import type { ObrazekT, ReseniT } from '../lib/telesa';
import { ChybaJ } from '../lib/jednotky';

type Uloha = 'valec' | 'vyska' | 'polomer' | 'trubka' | 'rovnostranny';

const ULOHY: [Uloha, string][] = [
  ['valec', 'objem, povrch, plášť z r (d) a v'],
  ['vyska', 'výška z objemu, pláště nebo povrchu'],
  ['polomer', 'poloměr z objemu nebo pláště'],
  ['trubka', 'trubka (dutý válec): objem'],
  ['rovnostranny', 'rovnostranný válec z povrchu'],
];

const CO: [CoV, string][] = [
  ['V', 'objem V'],
  ['S', 'povrch S'],
  ['Spl', 'obsah pláště'],
  ['bezVika', 'povrch bez víka'],
  ['Sp', 'obsah podstavy'],
];

const PI: [Pi, string][] = [
  ['3,14', 'π ≐ 3,14'],
  ['22/7', 'π ≐ 22/7'],
  ['kalkulacka', 'π z kalkulačky'],
];

const MIST: [string, string][] = [
  ['0', 'na celé'],
  ['1', 'na desetiny'],
  ['2', 'na setiny'],
  ['3', 'na tisíciny'],
];

const DELKA: [string, string][] = [
  ['', 'jako zadání'],
  ['mm', 'mm'],
  ['cm', 'cm'],
  ['dm', 'dm'],
  ['m', 'm'],
];
const OBSAH: [string, string][] = [
  ['', 'jako zadání'],
  ['mm2', 'mm²'],
  ['cm2', 'cm²'],
  ['dm2', 'dm²'],
  ['m2', 'm²'],
];
const OBJEM: [string, string][] = [
  ['', 'jako zadání'],
  ['cm3', 'cm³'],
  ['dm3', 'dm³'],
  ['m3', 'm³'],
  ['ml', 'mililitry'],
  ['l', 'litry'],
  ['hl', 'hektolitry'],
];
const JEDNOTKY = [
  ['', 'bez jednotky'],
  ['mm', 'mm'],
  ['cm', 'cm'],
  ['dm', 'dm'],
  ['m', 'm'],
] as const;

function Vyber<T extends string>({ id, popisek, hodnota, moznosti, onZmena, siroke }: { id: string; popisek: string; hodnota: T; moznosti: readonly (readonly [T, string])[]; onZmena: (x: T) => void; siroke?: boolean }) {
  return (
    <div class={`kp-pole${siroke ? ' kv-siroke' : ''}`}>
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

/** Kalkulačka s postupem k tématu 2.25: objem, povrch a plášť válce, výška a poloměr zpátky, trubka, rovnostranný válec. */
export default function KalkulackaValec() {
  const [uloha, setUloha] = useState<Uloha>('valec');
  const [co, setCo] = useState<CoV>('V');
  const [dano, setDano] = useState<'r' | 'd'>('r');
  const [x, setX] = useState('5');
  const [v, setV] = useState('10');
  const [zV, setZV] = useState<'V' | 'Spl' | 'S'>('V');
  const [U, setU] = useState('1 l');
  const [hledam, setHledam] = useState<'r' | 'd'>('r');
  const [R, setR] = useState('6');
  const [r2, setR2] = useState('5');
  const [prumery, setPrumery] = useState(false);
  const [hledamRov, setHledamRov] = useState<'r' | 'v' | 'V'>('r');
  const [pi, setPi] = useState<Pi>('3,14');
  const [mist, setMist] = useState('2');
  const [j, setJ] = useState('cm');
  const [na, setNa] = useState('');
  const [vysl, setVysl] = useState<{ r: ReseniT; o?: ObrazekT } | null>(null);
  const [chyba, setChyba] = useState('');

  const zPlatne = uloha === 'polomer' && zV === 'S' ? 'V' : zV;
  const druhVysledku = uloha === 'valec' ? (co === 'V' ? 'objem' : 'obsah') : uloha === 'trubka' || (uloha === 'rovnostranny' && hledamRov === 'V') ? 'objem' : 'delka';
  const jednotkyVysledku = druhVysledku === 'objem' ? OBJEM : druhVysledku === 'obsah' ? OBSAH : DELKA;
  const naPlatne = jednotkyVysledku.some(([id]) => id === na) ? na : '';

  function zadani(): ZadaniVal {
    const s = { pi, jednotka: j || undefined, na: naPlatne || undefined, mist: Number(mist) };
    if (uloha === 'valec') return { typ: 'valec', dano, x, v, co, ...s };
    if (uloha === 'vyska') return { typ: 'vyska', z: zPlatne, U, dano, x, ...s };
    if (uloha === 'polomer') return { typ: 'polomer', z: zPlatne as 'V' | 'Spl', U, v, hledam, ...s };
    if (uloha === 'trubka') return { typ: 'trubka', R, r: r2, v, prumery, ...s };
    return { typ: 'rovnostranny', S: U, hledam: hledamRov, ...s };
  }

  function spocitej() {
    setVysl(null);
    try {
      const z = resVal(zadani());
      setVysl({ r: z.r, o: z.obrazek });
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaV || e instanceof ChybaJ ? e.message : 'Tomuhle zápisu nerozumím. Piš čísla jako 12 nebo 2,5, případně s jednotkou: 3 dm, 2 l.');
    }
  }

  const zmenUlohu = (u: Uloha) => {
    setUloha(u);
    setVysl(null);
    setChyba('');
    if (u === 'rovnostranny') setU('650');
    if (u === 'vyska' || u === 'polomer') setU('1 l');
  };

  const popisU = uloha === 'rovnostranny' ? 'Povrch S' : zPlatne === 'V' ? 'Objem V' : zPlatne === 'S' ? 'Povrch S' : 'Obsah pláště';

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Válec</h3>
        </div>
      </div>
      <form
        class="kp-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <Vyber id="kv-uloha" popisek="Úloha" hodnota={uloha} moznosti={ULOHY} onZmena={zmenUlohu} siroke />
        {uloha === 'valec' && <Vyber id="kv-co" popisek="Počítám" hodnota={co} moznosti={CO} onZmena={setCo} />}
        {(uloha === 'vyska' || uloha === 'polomer') && (
          <Vyber id="kv-z" popisek="Znám" hodnota={zPlatne} moznosti={uloha === 'vyska' ? ([['V', 'objem'], ['Spl', 'obsah pláště'], ['S', 'povrch']] as const) : ([['V', 'objem'], ['Spl', 'obsah pláště']] as const)} onZmena={setZV} />
        )}
        {(uloha === 'vyska' || uloha === 'polomer' || uloha === 'rovnostranny') && <Pole id="kv-U" popisek={popisU} hodnota={U} onZmena={setU} />}
        {(uloha === 'valec' || uloha === 'vyska') && (
          <>
            <Vyber id="kv-dano" popisek="Podstava" hodnota={dano} moznosti={[['r', 'poloměr r'], ['d', 'průměr d']] as const} onZmena={setDano} />
            <Pole id="kv-x" popisek={dano === 'r' ? 'Poloměr r' : 'Průměr d'} hodnota={x} onZmena={setX} />
          </>
        )}
        {uloha === 'polomer' && <Vyber id="kv-h" popisek="Hledám" hodnota={hledam} moznosti={[['r', 'poloměr r'], ['d', 'průměr d']] as const} onZmena={setHledam} />}
        {uloha === 'rovnostranny' && <Vyber id="kv-hr" popisek="Hledám" hodnota={hledamRov} moznosti={[['r', 'poloměr r'], ['v', 'výšku v'], ['V', 'objem V']] as const} onZmena={setHledamRov} />}
        {uloha === 'trubka' && (
          <>
            <Pole id="kv-R" popisek={prumery ? 'Vnější průměr D' : 'Vnější poloměr R'} hodnota={R} onZmena={setR} />
            <Pole id="kv-r" popisek={prumery ? 'Vnitřní průměr d' : 'Vnitřní poloměr r'} hodnota={r2} onZmena={setR2} />
            <div class="kp-pole kp-uzke">
              <label for="kv-pr">Zadávám</label>
              <label class="kv-check">
                <input id="kv-pr" type="checkbox" checked={prumery} onChange={(e) => setPrumery((e.target as HTMLInputElement).checked)} /> průměry
              </label>
            </div>
          </>
        )}
        {(uloha === 'valec' || uloha === 'polomer' || uloha === 'trubka') && <Pole id="kv-v" popisek={uloha === 'trubka' ? 'Délka v' : 'Výška v'} hodnota={v} onZmena={setV} />}
        <Vyber id="kv-pi" popisek="Číslo π" hodnota={pi} moznosti={PI} onZmena={setPi} />
        <Vyber id="kv-mist" popisek="Zaokrouhlit" hodnota={mist} moznosti={MIST} onZmena={setMist} />
        <Vyber id="kv-j" popisek="Jednotka" hodnota={j} moznosti={JEDNOTKY} onZmena={setJ} />
        <Vyber id="kv-na" popisek="Výsledek v" hodnota={naPlatne} moznosti={jednotkyVysledku} onZmena={setNa} />
        <button class="btn btn-primary kp-btn" type="submit">
          Vypočítat
        </button>
      </form>
      <p class="napoveda-vstupu">
        Desetinné číslo piš s čárkou: 2,5. Jednotka se použije u čísel, u kterých žádnou nenapíšeš. Objem můžeš zadat i v litrech (2 l, 500 ml), obsah s jednotkou (300 cm2). S π ≐ 3,14 nebo 22/7 vyjde výsledek přibližný, proto je ve výsledku znak ≐.
      </p>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          <TextSMat text={chyba} />
        </div>
      )}
      {vysl && (
        <div class="kalk-vysledek" aria-live="polite">
          {vysl.o && <ObrazekTeleso o={vysl.o} />}
          <Postup reseni={vysl.r} />
        </div>
      )}
      <style>{`
        .kp-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .kp-pole { flex: 1 1 110px; min-width: 0; }
        .kp-pole select { width: 100%; }
        .kp-uzke { flex: 0 1 auto; }
        .kv-siroke { flex: 1 1 220px; }
        .kp-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kp-pole .kv-check { display: flex; gap: 6px; align-items: center; font-weight: 500; color: var(--ink); min-height: 40px; }
        .kp-btn { margin-top: 28px; }
        .kalk-vysledek { margin-top: 16px; }
        @media (max-width: 640px) {
          .kp-pole { flex-basis: 40%; }
          .kv-siroke { flex-basis: 100%; }
          .kp-btn { margin-top: 0; flex-basis: 100%; }
        }
      `}</style>
    </div>
  );
}
