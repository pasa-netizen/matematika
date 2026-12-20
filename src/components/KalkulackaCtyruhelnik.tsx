import { useState } from 'preact/hooks';
import Postup from './Postup';
import TextSMat from './TextSMat';
import ObrazekCtyruhelnik from './ObrazekCtyruhelnik';
import { ChybaC, resC, type DruhL, type HledanyU, type ObrazekC, type ReseniC, type ZadaniC } from '../lib/ctyruhelniky';
import { ChybaU } from '../lib/uhly';

type Uloha = 'ctvrtyUhel' | 'rovnobeznik' | 'lichobeznik' | 'kosoctverec' | 'obdelnik' | 'druh' | 'obvod';

const ULOHY: [Uloha, string][] = [
  ['ctvrtyUhel', 'čtvrtý úhel (součet 360°)'],
  ['rovnobeznik', 'úhly rovnoběžníku'],
  ['lichobeznik', 'úhly lichoběžníku'],
  ['kosoctverec', 'kosočtverec: úhel úhlopříčky se stranou'],
  ['obdelnik', 'obdélník: úhel úhlopříček'],
  ['druh', 'druh čtyřúhelníku z vlastností'],
  ['obvod', 'obvod rovnoběžníku a kosočtverce'],
];

function Vyber<T extends string>({ id, popisek, hodnota, moznosti, onZmena, siroke }: { id: string; popisek: string; hodnota: T; moznosti: readonly (readonly [T, string])[]; onZmena: (x: T) => void; siroke?: boolean }) {
  return (
    <div class={`kp-pole${siroke ? ' kt-siroke' : ''}`}>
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

const ANO_NE = [
  ['ano', 'ano'],
  ['ne', 'ne'],
] as const;

/** Kalkulačka s postupem k tématu 2.31: úhly čtyřúhelníku, rovnoběžníku, lichoběžníku, úhlopříčky, druh, obvod. */
export default function KalkulackaCtyruhelnik() {
  const [uloha, setUloha] = useState<Uloha>('ctvrtyUhel');
  const [alfa, setAlfa] = useState("82° 35'");
  const [beta, setBeta] = useState('104°');
  const [gama, setGama] = useState("71° 50'");
  const [hledamR, setHledamR] = useState<HledanyU | 'vse'>('vse');
  const [druhL, setDruhL] = useState<DruhL>('obecny');
  const [hledamL, setHledamL] = useState<HledanyU>('gama');
  const [diag, setDiag] = useState<'AC' | 'BD'>('AC');
  const [dvojic, setDvojic] = useState<'0' | '1' | '2'>('2');
  const [pravy, setPravy] = useState<'ano' | 'ne'>('ne');
  const [shodne, setShodne] = useState<'ano' | 'ne'>('ano');
  const [obvodDruh, setObvodDruh] = useState<'rovnobeznik' | 'kosoctverec' | 'stranaKosoctverce'>('rovnobeznik');
  const [a, setA] = useState('4,5');
  const [b, setB] = useState('3');
  const [vysl, setVysl] = useState<{ r: ReseniC; o?: ObrazekC } | null>(null);
  const [chyba, setChyba] = useState('');

  function zadani(): ZadaniC {
    switch (uloha) {
      case 'ctvrtyUhel':
        return { typ: 'ctvrtyUhel', alfa, beta, gama };
      case 'rovnobeznik':
        return { typ: 'rovnobeznik', alfa, hledam: hledamR };
      case 'lichobeznik': {
        const hledam = druhL === 'pravouhly' ? 'gama' : hledamL;
        return { typ: 'lichobeznik', druh: druhL, x: druhL === 'pravouhly' ? beta : alfa, y: druhL === 'obecny' ? beta : undefined, hledam };
      }
      case 'kosoctverec':
        return { typ: 'kosoctverec', alfa, hledam: diag };
      case 'obdelnik':
        return { typ: 'obdelnik', phi: alfa };
      case 'druh': {
        const d = Number(dvojic) as 0 | 1 | 2;
        return { typ: 'druh', dvojic: d, pravy: pravy === 'ano', sousedni: d === 2 ? shodne === 'ano' : undefined, ramena: d === 1 ? shodne === 'ano' : undefined };
      }
      case 'obvod':
        return { typ: 'obvod', druh: obvodDruh, a, b: obvodDruh === 'rovnobeznik' ? b : undefined };
    }
  }

  function spocitej() {
    setVysl(null);
    try {
      const v = resC(zadani());
      setVysl({ r: v.r, o: v.obrazek });
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaC || e instanceof ChybaU ? e.message : "Tomuhle zadání nerozumím. Úhly piš třeba 47° 35' nebo 47 35, délky jako čísla (4,5).");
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
          <h3>Čtyřúhelníky</h3>
        </div>
      </div>
      <form
        class="kp-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <Vyber id="kc-uloha" popisek="Co počítám" hodnota={uloha} moznosti={ULOHY} onZmena={zmenUlohu} siroke />
        {uloha === 'ctvrtyUhel' && (
          <>
            <Pole id="kc-alfa" popisek="Úhel α" hodnota={alfa} onZmena={setAlfa} />
            <Pole id="kc-beta" popisek="Úhel β" hodnota={beta} onZmena={setBeta} />
            <Pole id="kc-gama" popisek="Úhel γ" hodnota={gama} onZmena={setGama} />
          </>
        )}
        {uloha === 'rovnobeznik' && (
          <>
            <Pole id="kc-ralfa" popisek="Úhel α" hodnota={alfa} onZmena={setAlfa} />
            <Vyber id="kc-rhl" popisek="Hledám" hodnota={hledamR} moznosti={[['vse', 'všechny úhly'], ['beta', 'β (sousední)'], ['gama', 'γ (protější)'], ['delta', 'δ (sousední)']] as const} onZmena={setHledamR} />
          </>
        )}
        {uloha === 'lichobeznik' && (
          <>
            <Vyber id="kc-ldruh" popisek="Lichoběžník" hodnota={druhL} moznosti={[['obecny', 'obecný'], ['rovnoramenny', 'rovnoramenný'], ['pravouhly', 'pravoúhlý (pravé úhly u A a D)']] as const} onZmena={setDruhL} siroke />
            {druhL !== 'pravouhly' && <Pole id="kc-lalfa" popisek="Úhel α" hodnota={alfa} onZmena={setAlfa} />}
            {druhL !== 'rovnoramenny' && <Pole id="kc-lbeta" popisek="Úhel β" hodnota={beta} onZmena={setBeta} />}
            {druhL !== 'pravouhly' && <Vyber id="kc-lhl" popisek="Hledám" hodnota={hledamL} moznosti={[['gama', 'γ (u ramene BC)'], ['delta', 'δ (u ramene AD)']] as const} onZmena={setHledamL} />}
          </>
        )}
        {uloha === 'kosoctverec' && (
          <>
            <Pole id="kc-kalfa" popisek="Úhel α" hodnota={alfa} onZmena={setAlfa} />
            <Vyber id="kc-kdiag" popisek="Úhlopříčka" hodnota={diag} moznosti={[['AC', 'AC (z vrcholu A)'], ['BD', 'BD (z vrcholu B)']] as const} onZmena={setDiag} />
          </>
        )}
        {uloha === 'obdelnik' && <Pole id="kc-phi" popisek="Úhel φ úhlopříčky AC se stranou AB" hodnota={alfa} onZmena={setAlfa} />}
        {uloha === 'druh' && (
          <>
            <Vyber id="kc-dv" popisek="Dvojic rovnoběžných stran" hodnota={dvojic} moznosti={[['2', '2'], ['1', '1'], ['0', '0']] as const} onZmena={setDvojic} />
            {dvojic !== '0' && <Vyber id="kc-pr" popisek="Má pravý úhel" hodnota={pravy} moznosti={ANO_NE} onZmena={setPravy} />}
            {dvojic !== '0' && <Vyber id="kc-sh" popisek={dvojic === '2' ? 'Sousední strany shodné' : 'Ramena shodná'} hodnota={shodne} moznosti={ANO_NE} onZmena={setShodne} />}
          </>
        )}
        {uloha === 'obvod' && (
          <>
            <Vyber id="kc-od" popisek="Útvar" hodnota={obvodDruh} moznosti={[['rovnobeznik', 'obvod rovnoběžníku'], ['kosoctverec', 'obvod kosočtverce'], ['stranaKosoctverce', 'strana kosočtverce z obvodu']] as const} onZmena={setObvodDruh} siroke />
            <Pole id="kc-oa" popisek={obvodDruh === 'stranaKosoctverce' ? 'Obvod o' : 'Strana a'} hodnota={a} onZmena={setA} />
            {obvodDruh === 'rovnobeznik' && <Pole id="kc-ob" popisek="Strana b" hodnota={b} onZmena={setB} />}
          </>
        )}
        <button class="btn btn-primary kp-btn" type="submit">
          Vypočítat
        </button>
      </form>
      <p class="napoveda-vstupu">Úhly piš 47° 35' nebo jen 47 35 (stupně, mezera, minuty). Délky piš jako čísla s desetinnou čárkou, třeba 4,5. Lichoběžník má základny AB a CD.</p>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          <TextSMat text={chyba} />
        </div>
      )}
      {vysl && (
        <div class="kalk-vysledek" aria-live="polite">
          {vysl.o && <ObrazekCtyruhelnik o={vysl.o} />}
          <Postup reseni={vysl.r} />
        </div>
      )}
      <style>{`
        .kp-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .kp-pole { flex: 1 1 120px; min-width: 0; }
        .kp-pole select { width: 100%; }
        .kt-siroke { flex: 1 1 260px; }
        .kp-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kp-btn { margin-top: 28px; }
        .kalk-vysledek { margin-top: 16px; }
        @media (max-width: 640px) {
          .kp-pole { flex-basis: 40%; }
          .kt-siroke { flex-basis: 100%; }
          .kp-btn { margin-top: 0; flex-basis: 100%; }
        }
      `}</style>
    </div>
  );
}
