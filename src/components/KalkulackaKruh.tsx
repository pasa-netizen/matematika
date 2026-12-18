import { useState } from 'preact/hooks';
import Postup from './Postup';
import TextSMat from './TextSMat';
import ObrazekKruh from './ObrazekKruh';
import { ChybaK, resK, type ObrazekKruhu, type Pi, type Velicina, type ZadaniK } from '../lib/kruh';
import type { ReseniT } from '../lib/telesa';
import { ChybaJ } from '../lib/jednotky';

type Utvar = 'kruh' | 'pulkruh' | 'ctvrtkruh' | 'mezikruzi' | 'kolo';

const UTVARY: [Utvar, string][] = [
  ['kruh', 'kruh a kružnice'],
  ['pulkruh', 'půlkruh'],
  ['ctvrtkruh', 'čtvrtkruh'],
  ['mezikruzi', 'mezikruží'],
  ['kolo', 'kolo: otáčky a dráha'],
];

const VELICINY: [Velicina, string][] = [
  ['r', 'poloměr r'],
  ['d', 'průměr d'],
  ['o', 'délku kružnice o'],
  ['S', 'obsah kruhu S'],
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
  ['km', 'km'],
];
const OBSAH: [string, string][] = [
  ['', 'jako zadání'],
  ['mm2', 'mm²'],
  ['cm2', 'cm²'],
  ['dm2', 'dm²'],
  ['m2', 'm²'],
  ['a', 'ary'],
  ['ha', 'hektary'],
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
    <div class={`kp-pole${siroke ? ' kk-siroke' : ''}`}>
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

/** Kalkulačka s postupem k tématu 2.23: délka kružnice, obsah kruhu a naopak, půlkruh, čtvrtkruh, mezikruží, kolo. */
export default function KalkulackaKruh() {
  const [utvar, setUtvar] = useState<Utvar>('kruh');
  const [dano, setDano] = useState<Velicina>('r');
  const [hledam, setHledam] = useState<Velicina>('S');
  const [x, setX] = useState('5');
  const [R, setR] = useState('6');
  const [r2, setR2] = useState('4');
  const [prumery, setPrumery] = useState(false);
  const [castCo, setCastCo] = useState<'o' | 'S'>('S');
  const [castDano, setCastDano] = useState<'r' | 'd'>('r');
  const [koloCo, setKoloCo] = useState<'draha' | 'otacky'>('draha');
  const [draha, setDraha] = useState('1 km');
  const [otacky, setOtacky] = useState('100');
  const [pi, setPi] = useState<Pi>('3,14');
  const [mist, setMist] = useState('2');
  const [j, setJ] = useState('cm');
  const [na, setNa] = useState('');
  const [vysl, setVysl] = useState<{ r: ReseniT; o?: ObrazekKruhu } | null>(null);
  const [chyba, setChyba] = useState('');

  const hledamPlatne = hledam === dano ? VELICINY.find(([k]) => k !== dano)![0] : hledam;
  const vysledekObsah = (utvar === 'kruh' && hledamPlatne === 'S') || ((utvar === 'pulkruh' || utvar === 'ctvrtkruh') && castCo === 'S') || utvar === 'mezikruzi';
  const jednotkyVysledku = utvar === 'kolo' && koloCo === 'draha' ? [['', 'počet otáček']] as [string, string][] : vysledekObsah ? OBSAH : DELKA;
  const naPlatne = jednotkyVysledku.some(([id]) => id === na) ? na : '';

  function zadani(): ZadaniK {
    const spolecne = { pi, jednotka: j || undefined, na: naPlatne || undefined, mist: Number(mist) };
    if (utvar === 'kruh') return { typ: 'kruh', dano, x, hledam: hledamPlatne, ...spolecne };
    if (utvar === 'pulkruh' || utvar === 'ctvrtkruh') return { typ: 'cast', dil: utvar === 'pulkruh' ? 2 : 4, dano: castDano, x, hledam: castCo, ...spolecne };
    if (utvar === 'mezikruzi') return { typ: 'mezikruzi', R, r: r2, prumery, ...spolecne };
    return koloCo === 'draha' ? { typ: 'kolo', dano: castDano, x, draha, ...spolecne } : { typ: 'kolo', dano: castDano, x, otacky, ...spolecne };
  }

  function spocitej() {
    setVysl(null);
    try {
      const v = resK(zadani());
      setVysl({ r: v.r, o: v.obrazek });
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaK || e instanceof ChybaJ ? e.message : 'Tomuhle zápisu nerozumím. Piš čísla jako 12 nebo 2,5, případně s jednotkou: 3 dm.');
    }
  }

  const zmenUtvar = (u: Utvar) => {
    setUtvar(u);
    setVysl(null);
    setChyba('');
  };

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Kruh a kružnice</h3>
        </div>
      </div>
      <form
        class="kp-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <Vyber id="kk-utvar" popisek="Útvar" hodnota={utvar} moznosti={UTVARY} onZmena={zmenUtvar} siroke />
        {utvar === 'kruh' && (
          <>
            <Vyber id="kk-dano" popisek="Znám" hodnota={dano} moznosti={VELICINY} onZmena={setDano} />
            <Pole id="kk-x" popisek="Hodnota" hodnota={x} onZmena={setX} />
            <Vyber id="kk-hledam" popisek="Počítám" hodnota={hledamPlatne} moznosti={VELICINY.filter(([k]) => k !== dano)} onZmena={setHledam} />
          </>
        )}
        {(utvar === 'pulkruh' || utvar === 'ctvrtkruh' || utvar === 'kolo') && (
          <>
            <Vyber id="kk-cdano" popisek="Znám" hodnota={castDano} moznosti={[['r', 'poloměr r'], ['d', 'průměr d']] as const} onZmena={setCastDano} />
            <Pole id="kk-cx" popisek={castDano === 'r' ? 'Poloměr r' : 'Průměr d'} hodnota={x} onZmena={setX} />
          </>
        )}
        {(utvar === 'pulkruh' || utvar === 'ctvrtkruh') && <Vyber id="kk-cco" popisek="Počítám" hodnota={castCo} moznosti={[['S', 'obsah'], ['o', 'obvod']] as const} onZmena={setCastCo} />}
        {utvar === 'mezikruzi' && (
          <>
            <Pole id="kk-R" popisek={prumery ? 'Vnější průměr D' : 'Vnější poloměr R'} hodnota={R} onZmena={setR} />
            <Pole id="kk-r" popisek={prumery ? 'Vnitřní průměr d' : 'Vnitřní poloměr r'} hodnota={r2} onZmena={setR2} />
            <div class="kp-pole kp-uzke">
              <label for="kk-pr">Zadávám</label>
              <label class="kk-check">
                <input id="kk-pr" type="checkbox" checked={prumery} onChange={(e) => setPrumery((e.target as HTMLInputElement).checked)} /> průměry
              </label>
            </div>
          </>
        )}
        {utvar === 'kolo' && (
          <>
            <Vyber id="kk-kco" popisek="Znám" hodnota={koloCo} moznosti={[['draha', 'dráhu (hledám otáčky)'], ['otacky', 'počet otáček (hledám dráhu)']] as const} onZmena={setKoloCo} siroke />
            {koloCo === 'draha' ? <Pole id="kk-s" popisek="Dráha s" hodnota={draha} onZmena={setDraha} /> : <Pole id="kk-n" popisek="Počet otáček n" hodnota={otacky} onZmena={setOtacky} />}
          </>
        )}
        <Vyber id="kk-pi" popisek="Číslo π" hodnota={pi} moznosti={PI} onZmena={setPi} />
        <Vyber id="kk-mist" popisek="Zaokrouhlit" hodnota={mist} moznosti={MIST} onZmena={setMist} />
        <Vyber id="kk-j" popisek="Jednotka" hodnota={j} moznosti={JEDNOTKY} onZmena={setJ} />
        <Vyber id="kk-na" popisek="Výsledek v" hodnota={naPlatne} moznosti={jednotkyVysledku} onZmena={setNa} />
        <button class="btn btn-primary kp-btn" type="submit">
          Vypočítat
        </button>
      </form>
      <p class="napoveda-vstupu">
        Desetinné číslo piš s čárkou: 2,5. Jednotka se použije u čísel, u kterých žádnou nenapíšeš. Obsah můžeš zadat i s jednotkou (20 m2), dráhu kola třeba v kilometrech (3 km). S π ≐ 3,14 nebo 22/7 vyjde výsledek přibližný, proto je ve výsledku znak ≐.
      </p>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          <TextSMat text={chyba} />
        </div>
      )}
      {vysl && (
        <div class="kalk-vysledek" aria-live="polite">
          {vysl.o && <ObrazekKruh o={vysl.o} />}
          <Postup reseni={vysl.r} />
        </div>
      )}
      <style>{`
        .kp-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .kp-pole { flex: 1 1 110px; min-width: 0; }
        .kp-pole select { width: 100%; }
        .kp-uzke { flex: 0 1 auto; }
        .kk-siroke { flex: 1 1 220px; }
        .kp-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kp-pole .kk-check { display: flex; gap: 6px; align-items: center; font-weight: 500; color: var(--ink); min-height: 40px; }
        .kp-btn { margin-top: 28px; }
        .kalk-vysledek { margin-top: 16px; }
        @media (max-width: 640px) {
          .kp-pole { flex-basis: 40%; }
          .kk-siroke { flex-basis: 100%; }
          .kp-btn { margin-top: 0; flex-basis: 100%; }
        }
      `}</style>
    </div>
  );
}
