import { useState } from 'preact/hooks';
import Postup from './Postup';
import TextSMat from './TextSMat';
import ObrazekZobrazeni from './ObrazekZobrazeni';
import { ChybaSou, prectiBody, prectiSouradnici, resSou, type Bod, type ZobrS } from '../lib/souradnice';
import type { ObrazekSit } from '../lib/zobrazeni';
import type { ReseniZobrazeni } from '../lib/priklad';

/**
 * Kalkulačka s postupem k tématu 2.37: poloha bodu, obraz bodu nebo útvaru v zobrazení, střed
 * a vzdálenost dvou bodů a čtvrtý vrchol rovnoběžníku. Body se píšou stejně jako v sešitě:
 * [1; 2], [4; -1]. Postup dává knihovna souradnice.ts (resSou), stejně jako řešené příklady.
 */

type Uloha = 'zobrazeni' | 'poloha' | 'stred' | 'vzdalenost' | 'vrchol' | 'obsah';
const ULOHY: Record<Uloha, { nazev: string; popisek: string; vzor: string; pocet: [number, number] }> = {
  zobrazeni: { nazev: 'obraz bodu nebo útvaru v zobrazení', popisek: 'Body (jeden až šest)', vzor: '[1; 2], [4; 1], [2; 5]', pocet: [1, 6] },
  poloha: { nazev: 'kde bod leží (kvadrant nebo osa)', popisek: 'Bod', vzor: '[-3; 2]', pocet: [1, 1] },
  stred: { nazev: 'střed úsečky', popisek: 'Krajní body A, B', vzor: '[-3; 2], [5; -4]', pocet: [2, 2] },
  vzdalenost: { nazev: 'vzdálenost dvou bodů', popisek: 'Body A, B', vzor: '[-1; 1], [3; 4]', pocet: [2, 2] },
  vrchol: { nazev: 'čtvrtý vrchol rovnoběžníku ABCD', popisek: 'Vrcholy A, B, C', vzor: '[0; 0], [4; 1], [5; 4]', pocet: [3, 3] },
  obsah: { nazev: 'obsah trojúhelníku, strana AB rovnoběžná s osou', popisek: 'Vrcholy A, B, C', vzor: '[-3; -2], [4; -2], [2; 3]', pocet: [3, 3] },
};

type TypZ = 'osaX' | 'osaY' | 'stredova' | 'posunuti' | 'otoceni90' | 'otoceni-90' | 'zvetseni';
const TYPY_Z: [TypZ, string][] = [
  ['osaX', 'osová souměrnost podle osy x'],
  ['osaY', 'osová souměrnost podle osy y'],
  ['stredova', 'středová souměrnost'],
  ['posunuti', 'posunutí'],
  ['otoceni90', 'otočení o 90° proti směru hod. ručiček'],
  ['otoceni-90', 'otočení o 90° po směru hod. ručiček'],
  ['zvetseni', 'zvětšení (zmenšení) od počátku'],
];
const POCTY = ['', 'jeden bod', 'dva body', 'tři body'];

export default function KalkulackaSouradnice() {
  const [uloha, setUloha] = useState<Uloha>('zobrazeni');
  const [body, setBody] = useState(ULOHY.zobrazeni.vzor);
  const [typ, setTyp] = useState<TypZ>('osaX');
  const [S, setS] = useState('[0; 0]');
  const [dx, setDx] = useState('4');
  const [dy, setDy] = useState('-3');
  const [k, setK] = useState('2');
  const [vysl, setVysl] = useState<{ r: ReseniZobrazeni; o?: ObrazekSit } | null>(null);
  const [chyba, setChyba] = useState('');

  const zmena = () => {
    setVysl(null);
    setChyba('');
  };

  function zobrazeni(): ZobrS {
    if (typ === 'osaX') return { typ: 'osova', osa: { smer: 'vodorovna', k: 0 } };
    if (typ === 'osaY') return { typ: 'osova', osa: { smer: 'svisla', k: 0 } };
    if (typ === 'posunuti') {
      const v: Bod = [prectiSouradnici(dx, 'Posun vodorovně'), prectiSouradnici(dy, 'Posun svisle')];
      if (!v[0] && !v[1]) throw new ChybaSou('Posunutí o nulu nic neposune. Zadej aspoň jeden nenulový posun.');
      return { typ: 'posunuti', v };
    }
    if (typ === 'zvetseni') {
      const n = prectiSouradnici(k, 'Kolikrát');
      if (n <= 0) throw new ChybaSou('Kolikrát: zadej kladné číslo, třeba 2 nebo 0,5.');
      return { typ: 'zvetseni', k: n };
    }
    const st = prectiBody(S);
    if (st.length !== 1) throw new ChybaSou('Střed je jeden bod, třeba [0; 0].');
    return typ === 'stredova' ? { typ, S: st[0] } : { typ: 'otoceni', S: st[0], uhel: typ === 'otoceni90' ? 90 : -90 };
  }

  function spocitej() {
    zmena();
    try {
      const T = prectiBody(body);
      const [min, max] = ULOHY[uloha].pocet;
      if (T.length < min || T.length > max) throw new ChybaSou(min === max ? `Tady jsou potřeba přesně ${POCTY[min]}, zadáno: ${T.length}.`.replace('jsou potřeba přesně jeden', 'je potřeba přesně jeden') : 'Zadej jeden až šest bodů.');
      const v =
        uloha === 'zobrazeni'
          ? resSou({ typ: 'zobrazeni', z: zobrazeni(), body: T })
          : uloha === 'poloha'
            ? resSou({ typ: 'poloha', A: T[0] })
            : uloha === 'vrchol'
              ? resSou({ typ: 'vrchol', A: T[0], B: T[1], C: T[2] })
              : uloha === 'obsah'
                ? resSou({ typ: 'trojuhelnik', body: T })
                : resSou({ typ: uloha, A: T[0], B: T[1] });
      setVysl({ r: v.r, o: v.obrazek });
    } catch (e) {
      setChyba(e instanceof ChybaSou ? e.message : 'Tomuhle zadání nerozumím. Body piš v hranatých závorkách: [1; 2], [4; -1].');
    }
  }

  const pole = (id: string, popisek: string, hodnota: string, set: (v: string) => void) => (
    <div class="kp-pole">
      <label for={id}>{popisek}</label>
      <input
        id={id}
        class="input"
        type="text"
        autocomplete="off"
        value={hodnota}
        onInput={(e) => {
          set((e.target as HTMLInputElement).value);
          zmena();
        }}
      />
    </div>
  );

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Soustava souřadnic</h3>
        </div>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <div class="ks-ovladani">
          <div class="kp-pole ks-cele">
            <label for="ks-uloha">Co chceš zjistit</label>
            <select
              id="ks-uloha"
              class="input"
              value={uloha}
              onChange={(e) => {
                const u = (e.target as HTMLSelectElement).value as Uloha;
                setUloha(u);
                setBody(ULOHY[u].vzor);
                zmena();
              }}
            >
              {(Object.keys(ULOHY) as Uloha[]).map((u) => (
                <option key={u} value={u}>
                  {ULOHY[u].nazev}
                </option>
              ))}
            </select>
          </div>
          {uloha === 'zobrazeni' && (
            <div class="kp-pole ks-cele">
              <label for="ks-typ">Zobrazení</label>
              <select
                id="ks-typ"
                class="input"
                value={typ}
                onChange={(e) => {
                  setTyp((e.target as HTMLSelectElement).value as TypZ);
                  zmena();
                }}
              >
                {TYPY_Z.map(([t, n]) => (
                  <option key={t} value={t}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div class="ks-cele">{pole('ks-body', ULOHY[uloha].popisek, body, setBody)}</div>
          {uloha === 'zobrazeni' && (typ === 'stredova' || typ.startsWith('otoceni')) && pole('ks-s', 'Střed S', S, setS)}
          {uloha === 'zobrazeni' && typ === 'posunuti' && (
            <>
              {pole('ks-dx', 'Vodorovně (+ doprava, − doleva)', dx, setDx)}
              {pole('ks-dy', 'Svisle (+ nahoru, − dolů)', dy, setDy)}
            </>
          )}
          {uloha === 'zobrazeni' && typ === 'zvetseni' && pole('ks-k', 'Kolikrát', k, setK)}
        </div>
        <p class="napoveda-vstupu">Bod napiš do hranatých závorek a souřadnice odděl středníkem: [2; -3]. Desetinná čísla piš s čárkou: [1,5; 0].</p>
        <button class="btn btn-primary" type="submit">
          Spočítat
        </button>
      </form>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          <TextSMat text={chyba} />
        </div>
      )}
      {vysl && (
        <div class="kalk-vysledek" aria-live="polite">
          {vysl.o && <ObrazekZobrazeni o={vysl.o} m={24} />}
          <Postup reseni={vysl.r} />
        </div>
      )}
      <style>{`
        .ks-ovladani { display: flex; flex-wrap: wrap; gap: 12px; }
        .ks-ovladani .kp-pole { flex: 1 1 200px; min-width: 0; }
        .ks-ovladani .ks-cele { flex-basis: 100%; }
        .ks-ovladani input, .ks-ovladani select { width: 100%; }
        .ks-ovladani label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kalk-vysledek { margin-top: 16px; }
      `}</style>
    </div>
  );
}
