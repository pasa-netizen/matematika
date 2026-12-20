import { useState } from 'preact/hooks';
import Postup from './Postup';
import TextSMat from './TextSMat';
import ObrazekTrojuhelnik from './ObrazekTrojuhelnik';
import { ChybaT, resT, type ObrazekTr, type ReseniT, type ZadaniT } from '../lib/trojuhelnik';
import { ChybaU } from '../lib/uhly';

type Uloha = 'nerovnost' | 'druhStran' | 'tretiStrana' | 'tretiUhel' | 'druhUhlu' | 'rovnoramenny' | 'vnejsi' | 'teziste' | 'thalet' | 'rovnostranny';

const ULOHY: [Uloha, string][] = [
  ['nerovnost', 'lze sestrojit trojúhelník? (nerovnost)'],
  ['druhStran', 'druh podle stran'],
  ['tretiStrana', 'meze pro třetí stranu'],
  ['tretiUhel', 'třetí úhel (součet 180°)'],
  ['druhUhlu', 'druh podle úhlů'],
  ['rovnoramenny', 'úhly rovnoramenného trojúhelníku'],
  ['vnejsi', 'vnější úhel'],
  ['teziste', 'těžiště a těžnice (2 : 1)'],
  ['thalet', 'kružnice opsaná pravoúhlému trojúhelníku'],
  ['rovnostranny', 'kružnice rovnostranného trojúhelníku'],
];

const CASTI: ['teznice' | 'kVrcholu' | 'keStrane', string][] = [
  ['teznice', 'celá těžnice'],
  ['kVrcholu', 'úsek od vrcholu k těžišti'],
  ['keStrane', 'úsek od těžiště ke straně'],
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

/** Kalkulačka s postupem k tématu 2.28: nerovnost, druhy, úhly, vnější úhel, těžiště, kružnice. */
export default function KalkulackaTrojuhelnik() {
  const [uloha, setUloha] = useState<Uloha>('nerovnost');
  const [a, setA] = useState('5');
  const [b, setB] = useState('4');
  const [c, setC] = useState('7');
  const [alfa, setAlfa] = useState("47° 35'");
  const [beta, setBeta] = useState("68° 50'");
  const [dano, setDano] = useState<'zakladna' | 'vrchol'>('zakladna');
  const [vnejsiZ, setVnejsiZ] = useState<'dva' | 'jeden'>('dva');
  const [x, setX] = useState('9');
  const [cast, setCast] = useState<'teznice' | 'kVrcholu' | 'keStrane'>('teznice');
  const [hledam, setHledam] = useState<'teznice' | 'kVrcholu' | 'keStrane'>('kVrcholu');
  const [kruz, setKruz] = useState<'opsana' | 'vepsana'>('opsana');
  const [vysl, setVysl] = useState<{ r: ReseniT; o?: ObrazekTr } | null>(null);
  const [chyba, setChyba] = useState('');

  function zadani(): ZadaniT {
    switch (uloha) {
      case 'nerovnost':
      case 'druhStran':
        return { typ: uloha, a, b, c };
      case 'tretiStrana':
        return { typ: 'tretiStrana', a, b };
      case 'tretiUhel':
      case 'druhUhlu':
        return { typ: uloha, alfa, beta };
      case 'rovnoramenny':
        return { typ: 'rovnoramenny', x: alfa, dano };
      case 'vnejsi':
        return vnejsiZ === 'dva' ? { typ: 'vnejsi', alfa, beta } : { typ: 'vnejsi', alfa };
      case 'teziste':
        return { typ: 'teziste', x, dano: cast, hledam };
      case 'thalet':
        return { typ: 'thalet', c: x };
      case 'rovnostranny':
        return { typ: 'rovnostranny', v: x, hledam: kruz };
    }
  }

  function spocitej() {
    setVysl(null);
    try {
      const v = resT(zadani());
      setVysl({ r: v.r, o: v.obrazek });
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaT || e instanceof ChybaU ? e.message : "Tomuhle zadání nerozumím. Délky piš jako čísla (4,5), úhly třeba 47° 35' nebo 47 35.");
    }
  }

  const zmenUlohu = (u: Uloha) => {
    setUloha(u);
    setVysl(null);
    setChyba('');
  };

  const stranyPole = uloha === 'nerovnost' || uloha === 'druhStran' || uloha === 'tretiStrana';
  const uhlyPole = uloha === 'tretiUhel' || uloha === 'druhUhlu';

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Trojúhelník</h3>
        </div>
      </div>
      <form
        class="kp-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <Vyber id="kt-uloha" popisek="Co počítám" hodnota={uloha} moznosti={ULOHY} onZmena={zmenUlohu} siroke />
        {stranyPole && (
          <>
            <Pole id="kt-a" popisek="Strana a" hodnota={a} onZmena={setA} />
            <Pole id="kt-b" popisek="Strana b" hodnota={b} onZmena={setB} />
            {uloha !== 'tretiStrana' && <Pole id="kt-c" popisek="Strana c" hodnota={c} onZmena={setC} />}
          </>
        )}
        {uhlyPole && (
          <>
            <Pole id="kt-alfa" popisek="Úhel α" hodnota={alfa} onZmena={setAlfa} />
            <Pole id="kt-beta" popisek="Úhel β" hodnota={beta} onZmena={setBeta} />
          </>
        )}
        {uloha === 'rovnoramenny' && (
          <>
            <Vyber id="kt-dano" popisek="Znám úhel" hodnota={dano} moznosti={[['zakladna', 'při základně'], ['vrchol', 'při hlavním vrcholu']] as const} onZmena={setDano} />
            <Pole id="kt-uhel" popisek="Velikost" hodnota={alfa} onZmena={setAlfa} />
          </>
        )}
        {uloha === 'vnejsi' && (
          <>
            <Vyber id="kt-vz" popisek="Znám" hodnota={vnejsiZ} moznosti={[['dva', 'α a β (vnitřní u zbylých vrcholů)'], ['jeden', 'γ (vnitřní u téhož vrcholu)']] as const} onZmena={setVnejsiZ} siroke />
            <Pole id="kt-valfa" popisek={vnejsiZ === 'dva' ? 'Úhel α' : 'Úhel γ'} hodnota={alfa} onZmena={setAlfa} />
            {vnejsiZ === 'dva' && <Pole id="kt-vbeta" popisek="Úhel β" hodnota={beta} onZmena={setBeta} />}
          </>
        )}
        {uloha === 'teziste' && (
          <>
            <Vyber
              id="kt-cast"
              popisek="Znám"
              hodnota={cast}
              moznosti={CASTI}
              onZmena={(k) => {
                setCast(k);
                if (hledam === k) setHledam(CASTI.find(([j]) => j !== k)![0]);
              }}
            />
            <Pole id="kt-x" popisek="Délka" hodnota={x} onZmena={setX} />
            <Vyber id="kt-hledam" popisek="Hledám" hodnota={hledam} moznosti={CASTI.filter(([k]) => k !== cast)} onZmena={setHledam} />
          </>
        )}
        {uloha === 'thalet' && <Pole id="kt-prepona" popisek="Přepona c" hodnota={x} onZmena={setX} />}
        {uloha === 'rovnostranny' && (
          <>
            <Pole id="kt-v" popisek="Výška v" hodnota={x} onZmena={setX} />
            <Vyber id="kt-kruz" popisek="Poloměr kružnice" hodnota={kruz} moznosti={[['opsana', 'opsané'], ['vepsana', 'vepsané']] as const} onZmena={setKruz} />
          </>
        )}
        <button class="btn btn-primary kp-btn" type="submit">
          Vypočítat
        </button>
      </form>
      <p class="napoveda-vstupu">Délky piš jako čísla s desetinnou čárkou, třeba 4,5 (všechny ve stejné jednotce). Úhly piš 47° 35' nebo jen 47 35 (stupně, mezera, minuty).</p>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          <TextSMat text={chyba} />
        </div>
      )}
      {vysl && (
        <div class="kalk-vysledek" aria-live="polite">
          {vysl.o && <ObrazekTrojuhelnik o={vysl.o} />}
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
