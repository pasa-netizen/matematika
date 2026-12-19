import { useState } from 'preact/hooks';
import Postup from './Postup';
import TextSMat from './TextSMat';
import ObrazekTeleso from './ObrazekTeleso';
import { ChybaJK, resJKK, type CoJ, type CoKoule, type CoKuzel, type DanoJ, type ZadaniJKK } from '../lib/jehlan-kuzel-koule';
import type { Pi } from '../lib/kruh';
import type { ObrazekT, ReseniT } from '../lib/telesa';
import { ChybaJ } from '../lib/jednotky';

type Uloha = 'jehlan' | 'jehlanZpet' | 'kuzel' | 'kuzelZpet' | 'koule' | 'kouleZpet';

const ULOHY: [Uloha, string][] = [
  ['jehlan', 'jehlan: povrch, plášť, objem, stěnová výška'],
  ['jehlanZpet', 'jehlan zpátky: z objemu nebo povrchu'],
  ['kuzel', 'kužel: povrch, plášť, objem, strana'],
  ['kuzelZpet', 'kužel zpátky: z objemu'],
  ['koule', 'koule a polokoule: objem, povrch'],
  ['kouleZpet', 'koule zpátky: poloměr z objemu nebo povrchu'],
];

const CO_J: [CoJ, string][] = [
  ['S', 'povrch S'],
  ['Spl', 'obsah pláště'],
  ['V', 'objem V'],
  ['Sp', 'obsah podstavy'],
  ['vs', 'stěnovou výšku'],
  ['v', 'výšku'],
  ['h', 'boční hranu'],
];
const DANO_J: [DanoJ, string][] = [
  ['v', 'výška v'],
  ['vs', 'stěnová výška'],
  ['h', 'boční hrana h'],
];
const CO_K: [CoKuzel, string][] = [
  ['S', 'povrch S'],
  ['Spl', 'obsah pláště'],
  ['V', 'objem V'],
  ['Sp', 'obsah podstavy'],
  ['s', 'stranu s'],
  ['v', 'výšku v'],
  ['r', 'poloměr r'],
];
type DvojiceK = 'rv' | 'rs' | 'dv' | 'ds' | 'vs';
const DVOJICE_K: [DvojiceK, string][] = [
  ['rv', 'poloměr a výška'],
  ['dv', 'průměr a výška'],
  ['rs', 'poloměr a strana'],
  ['ds', 'průměr a strana'],
  ['vs', 'výška a strana'],
];
const CO_KO: [CoKoule, string][] = [
  ['V', 'objem koule'],
  ['S', 'povrch koule'],
  ['Vpol', 'objem polokoule'],
  ['Skop', 'kopule (polovina kulové plochy)'],
  ['Spol', 'povrch polokoule i s podstavou'],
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
    <div class={`kp-pole${siroke ? ' kj-siroke' : ''}`}>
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

/** Kalkulačka s postupem k tématu 2.26: jehlan, kužel a koule, i výpočty zpátky. */
export default function KalkulackaJehlan() {
  const [uloha, setUloha] = useState<Uloha>('jehlan');
  const [coJ, setCoJ] = useState<CoJ>('S');
  const [danoJ, setDanoJ] = useState<DanoJ>('v');
  const [a, setA] = useState('12');
  const [x, setX] = useState('5');
  const [zJ, setZJ] = useState<'V' | 'S'>('V');
  const [danoZJ, setDanoZJ] = useState<'a' | 'v'>('a');
  const [hledamZJ, setHledamZJ] = useState<'v' | 'a' | 'vs'>('v');
  const [U, setU] = useState('240');
  const [dvojice, setDvojice] = useState<DvojiceK>('dv');
  const [k1, setK1] = useState('20');
  const [k2, setK2] = useState('12');
  const [coK, setCoK] = useState<CoKuzel>('V');
  const [danoZK, setDanoZK] = useState<'r' | 'd' | 'v'>('r');
  const [hledamZK, setHledamZK] = useState<'v' | 'r' | 'd'>('v');
  const [danoKo, setDanoKo] = useState<'r' | 'd'>('r');
  const [coKo, setCoKo] = useState<CoKoule>('V');
  const [zKo, setZKo] = useState<'V' | 'S'>('V');
  const [hledamKo, setHledamKo] = useState<'r' | 'd'>('r');
  const [pi, setPi] = useState<Pi>('3,14');
  const [mist, setMist] = useState('2');
  const [j, setJ] = useState('cm');
  const [na, setNa] = useState('');
  const [vysl, setVysl] = useState<{ r: ReseniT; o?: ObrazekT } | null>(null);
  const [chyba, setChyba] = useState('');

  // platné kombinace výběrů
  const coJPlatne: CoJ = coJ === danoJ ? 'S' : coJ;
  const hledamZJPlatne = zJ === 'S' ? (hledamZJ === 'a' ? 'vs' : hledamZJ) : danoZJ === 'a' ? 'v' : 'a';
  const danoZJPlatne = zJ === 'S' ? 'a' : danoZJ;
  const coKPlatne: CoKuzel = (coK === 'r' && dvojice !== 'vs') || (coK === 'v' && dvojice.endsWith('v')) || (coK === 's' && dvojice.endsWith('s')) ? 'V' : coK;
  const hledamZKPlatne = danoZK === 'v' ? (hledamZK === 'v' ? 'r' : hledamZK) : 'v';

  const druh: 'delka' | 'obsah' | 'objem' =
    uloha === 'jehlan' ? (coJPlatne === 'V' ? 'objem' : ['S', 'Spl', 'Sp'].includes(coJPlatne) ? 'obsah' : 'delka') : uloha === 'kuzel' ? (coKPlatne === 'V' ? 'objem' : ['S', 'Spl', 'Sp'].includes(coKPlatne) ? 'obsah' : 'delka') : uloha === 'koule' ? (coKo.startsWith('V') ? 'objem' : 'obsah') : 'delka';
  const jednotkyVysledku = druh === 'objem' ? OBJEM : druh === 'obsah' ? OBSAH : DELKA;
  const naPlatne = jednotkyVysledku.some(([id]) => id === na) ? na : '';
  const sPi = uloha !== 'jehlan' && uloha !== 'jehlanZpet';

  function zadani(): ZadaniJKK {
    const s = { pi, jednotka: j || undefined, na: naPlatne || undefined, mist: Number(mist) };
    if (uloha === 'jehlan') return { typ: 'jehlan', a, dano: danoJ, x, co: coJPlatne, ...s };
    if (uloha === 'jehlanZpet') return { typ: 'jehlanZpet', z: zJ, U, dano: danoZJPlatne, x, hledam: hledamZJPlatne, ...s };
    if (uloha === 'kuzel') {
      const [p1, p2] = [dvojice[0], dvojice[1]] as ['r' | 'd' | 'v', 'v' | 's'];
      return { typ: 'kuzel', [p1]: k1, [p2]: k2, co: coKPlatne, ...s } as ZadaniJKK;
    }
    if (uloha === 'kuzelZpet') return { typ: 'kuzelZpet', V: U, dano: danoZK, x, hledam: hledamZKPlatne, ...s };
    if (uloha === 'koule') return { typ: 'koule', dano: danoKo, x, co: coKo, ...s };
    return { typ: 'kouleZpet', z: zKo, U, hledam: hledamKo, ...s };
  }

  function spocitej() {
    setVysl(null);
    try {
      const z = resJKK(zadani());
      setVysl({ r: z.r, o: z.obrazek });
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaJK || e instanceof ChybaJ ? e.message : 'Tomuhle zápisu nerozumím. Piš čísla jako 12 nebo 2,5, případně s jednotkou: 3 dm, 2 l.');
    }
  }

  const zmenUlohu = (u: Uloha) => {
    setUloha(u);
    setVysl(null);
    setChyba('');
    if (u === 'jehlanZpet') {
      setU('240');
      setX('12');
    }
    if (u === 'kuzelZpet') setU('462');
    if (u === 'kouleZpet') setU('113,04');
    if (u === 'koule' || u === 'kuzelZpet') setX(u === 'koule' ? '6' : '7');
    if (u === 'jehlan') setX('5');
  };

  const nazev = (k: string) => ({ r: 'Poloměr r', d: 'Průměr d', v: 'Výška v', s: 'Strana s' })[k] ?? k;

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Jehlan, kužel, koule</h3>
        </div>
      </div>
      <form
        class="kp-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <Vyber id="kj-uloha" popisek="Úloha" hodnota={uloha} moznosti={ULOHY} onZmena={zmenUlohu} siroke />
        {uloha === 'jehlan' && (
          <>
            <Vyber id="kj-coj" popisek="Počítám" hodnota={coJPlatne} moznosti={CO_J.filter(([k]) => k !== danoJ)} onZmena={setCoJ} />
            <Pole id="kj-a" popisek="Podstavná hrana a" hodnota={a} onZmena={setA} />
            <Vyber id="kj-danoj" popisek="Znám" hodnota={danoJ} moznosti={DANO_J} onZmena={setDanoJ} />
            <Pole id="kj-x" popisek={danoJ === 'v' ? 'Výška v' : danoJ === 'vs' ? 'Stěnová výška' : 'Boční hrana h'} hodnota={x} onZmena={setX} />
          </>
        )}
        {uloha === 'jehlanZpet' && (
          <>
            <Vyber id="kj-zj" popisek="Znám" hodnota={zJ} moznosti={[['V', 'objem'], ['S', 'povrch']] as const} onZmena={setZJ} />
            <Pole id="kj-U" popisek={zJ === 'V' ? 'Objem V' : 'Povrch S'} hodnota={U} onZmena={setU} />
            {zJ === 'V' && <Vyber id="kj-dzj" popisek="A ještě" hodnota={danoZJPlatne} moznosti={[['a', 'podstavnou hranu a'], ['v', 'výšku v']] as const} onZmena={setDanoZJ} />}
            <Pole id="kj-x2" popisek={danoZJPlatne === 'a' ? 'Podstavná hrana a' : 'Výška v'} hodnota={x} onZmena={setX} />
            {zJ === 'S' && <Vyber id="kj-hzj" popisek="Hledám" hodnota={hledamZJPlatne as 'v' | 'vs'} moznosti={[['vs', 'stěnovou výšku'], ['v', 'výšku']] as const} onZmena={setHledamZJ} />}
          </>
        )}
        {uloha === 'kuzel' && (
          <>
            <Vyber id="kj-cok" popisek="Počítám" hodnota={coKPlatne} moznosti={CO_K.filter(([k]) => !((k === 'r' && dvojice !== 'vs') || (k === 'v' && dvojice.endsWith('v')) || (k === 's' && dvojice.endsWith('s'))))} onZmena={setCoK} />
            <Vyber id="kj-dv" popisek="Znám" hodnota={dvojice} moznosti={DVOJICE_K} onZmena={setDvojice} />
            <Pole id="kj-k1" popisek={nazev(dvojice[0])} hodnota={k1} onZmena={setK1} />
            <Pole id="kj-k2" popisek={nazev(dvojice[1])} hodnota={k2} onZmena={setK2} />
          </>
        )}
        {uloha === 'kuzelZpet' && (
          <>
            <Pole id="kj-V" popisek="Objem V" hodnota={U} onZmena={setU} />
            <Vyber id="kj-dzk" popisek="A ještě" hodnota={danoZK} moznosti={[['r', 'poloměr r'], ['d', 'průměr d'], ['v', 'výšku v']] as const} onZmena={setDanoZK} />
            <Pole id="kj-x3" popisek={nazev(danoZK)} hodnota={x} onZmena={setX} />
            {danoZK === 'v' && <Vyber id="kj-hzk" popisek="Hledám" hodnota={hledamZKPlatne as 'r' | 'd'} moznosti={[['r', 'poloměr r'], ['d', 'průměr d']] as const} onZmena={setHledamZK} />}
          </>
        )}
        {uloha === 'koule' && (
          <>
            <Vyber id="kj-coko" popisek="Počítám" hodnota={coKo} moznosti={CO_KO} onZmena={setCoKo} />
            <Vyber id="kj-dko" popisek="Znám" hodnota={danoKo} moznosti={[['r', 'poloměr r'], ['d', 'průměr d']] as const} onZmena={setDanoKo} />
            <Pole id="kj-x4" popisek={nazev(danoKo)} hodnota={x} onZmena={setX} />
          </>
        )}
        {uloha === 'kouleZpet' && (
          <>
            <Vyber id="kj-zko" popisek="Znám" hodnota={zKo} moznosti={[['V', 'objem'], ['S', 'povrch']] as const} onZmena={setZKo} />
            <Pole id="kj-U2" popisek={zKo === 'V' ? 'Objem V' : 'Povrch S'} hodnota={U} onZmena={setU} />
            <Vyber id="kj-hko" popisek="Hledám" hodnota={hledamKo} moznosti={[['r', 'poloměr r'], ['d', 'průměr d']] as const} onZmena={setHledamKo} />
          </>
        )}
        {sPi && <Vyber id="kj-pi" popisek="Číslo π" hodnota={pi} moznosti={PI} onZmena={setPi} />}
        <Vyber id="kj-mist" popisek="Zaokrouhlit" hodnota={mist} moznosti={MIST} onZmena={setMist} />
        <Vyber id="kj-j" popisek="Jednotka" hodnota={j} moznosti={JEDNOTKY} onZmena={setJ} />
        <Vyber id="kj-na" popisek="Výsledek v" hodnota={naPlatne} moznosti={jednotkyVysledku} onZmena={setNa} />
        <button class="btn btn-primary kp-btn" type="submit">
          Vypočítat
        </button>
      </form>
      <p class="napoveda-vstupu">
        Desetinné číslo piš s čárkou: 2,5. Jednotka se použije u čísel, u kterých žádnou nenapíšeš. Objem můžeš zadat i v litrech (2 l, 500 ml), obsah s jednotkou (300 cm2). Když odmocnina nevyjde přesně, kalkulačka počítá s nezaokrouhlenou a zaokrouhlí až výsledek.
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
        .kj-siroke { flex: 1 1 240px; }
        .kp-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kp-btn { margin-top: 28px; }
        .kalk-vysledek { margin-top: 16px; }
        @media (max-width: 640px) {
          .kp-pole { flex-basis: 40%; }
          .kj-siroke { flex-basis: 100%; }
          .kp-btn { margin-top: 0; flex-basis: 100%; }
        }
      `}</style>
    </div>
  );
}
