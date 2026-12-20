import { useState } from 'preact/hooks';
import Postup from './Postup';
import TextSMat from './TextSMat';
import ObrazekZobrazeni from './ObrazekZobrazeni';
import { ChybaZ, prvkyZobrazeni, resZ, spojObrazky, type Bod, type ObrazekZ, type Osa, type UhelOtoceni, type Zobr } from '../lib/zobrazeni';
import type { ReseniZobrazeni } from '../lib/priklad';

/**
 * Kalkulačka s postupem k tématům 2.29 a 2.30: žák klikáním do čtvercové sítě umístí body
 * (vrcholy) a osu, střed nebo šipku, vybere zobrazení a dostane obraz s postupem krok za krokem.
 * Postup i obrázek dává knihovna zobrazeni.ts (resZ), stejně jako řešené příklady.
 */

type Typ = Zobr['typ'];
type Nastroj = 'body' | 'osa' | 'stred' | 'X' | 'Y';

const W = 14;
const H = 9;

const NAZVY_TYPU: Record<Typ, string> = {
  osova: 'osová souměrnost',
  stredova: 'středová souměrnost',
  posunuti: 'posunutí',
  otoceni: 'otočení',
};

const kOsy = (smer: Osa['smer'], P: Bod) => (smer === 'svisla' ? P[0] : smer === 'vodorovna' ? P[1] : smer === 'rostouci' ? P[1] - P[0] : P[0] + P[1]);

export default function KalkulackaZobrazeni({ typy = ['osova'] }: { typy?: Typ[] }) {
  const [typ, setTyp] = useState<Typ>(typy[0]);
  const [body, setBody] = useState<Bod[]>([[2, 2], [5, 1], [3, 5]]);
  const [osa, setOsa] = useState<Osa>({ smer: 'svisla', k: 7 });
  const [S, setS] = useState<Bod>([8, 4]);
  const [X, setX] = useState<Bod>([8, 7]);
  const [Y, setY] = useState<Bod>([12, 8]);
  const [uhel, setUhel] = useState<UhelOtoceni>(90);
  const [nastroj, setNastroj] = useState<Nastroj>('body');
  const [vysl, setVysl] = useState<{ r: ReseniZobrazeni; o?: ObrazekZ } | null>(null);
  const [chyba, setChyba] = useState('');

  const z = (): Zobr =>
    typ === 'osova' ? { typ, osa } : typ === 'stredova' ? { typ, S } : typ === 'posunuti' ? { typ, v: [Y[0] - X[0], Y[1] - X[1]], od: X, jmena: ['X', 'Y'] } : { typ, S, uhel };

  const zmena = () => {
    setVysl(null);
    setChyba('');
  };

  const klik = (P: Bod) => {
    zmena();
    if (nastroj === 'body') {
      // klik na existující bod ho odebere, jinak se přidá (nejvýš tři)
      const i = body.findIndex((b) => b[0] === P[0] && b[1] === P[1]);
      if (i >= 0) setBody(body.filter((_, j) => j !== i));
      else setBody(body.length >= 3 ? [...body.slice(1), P] : [...body, P]);
    } else if (nastroj === 'osa') setOsa({ ...osa, k: kOsy(osa.smer, P) });
    else if (nastroj === 'stred') setS(P);
    else if (nastroj === 'X') setX(P);
    else setY(P);
  };

  function spocitej() {
    setVysl(null);
    try {
      if (body.length === 0) throw new ChybaZ('Klikni do sítě a umísti aspoň jeden bod.');
      if (typ === 'posunuti' && X[0] === Y[0] && X[1] === Y[1]) throw new ChybaZ('Šipka posunutí má nulovou délku. Posuň její konec Y.');
      const zz = z();
      const v = body.length === 1 ? resZ({ typ: 'bod', z: zz, A: body[0], sit: [W, H] }) : resZ({ typ: 'utvar', z: zz, body, sit: [W, H], jmena: body.length === 2 ? ['A', 'B'] : undefined });
      setVysl({ r: v.r, o: v.obrazek });
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaZ ? e.message : 'Tomuhle zadání nerozumím.');
    }
  }

  const nastroje: [Nastroj, string][] = [['body', 'body A, B, C'], ...(typ === 'osova' ? [['osa', 'osa o']] : typ === 'posunuti' ? [['X', 'začátek šipky X'], ['Y', 'konec šipky Y']] : [['stred', 'střed S']])] as [Nastroj, string][];
  const zadani = spojObrazky({ druh: 'sit', sirka: W, vyska: H }, prvkyZobrazeni(z()), {
    utvary: body.length >= 2 ? [{ body, druh: 'vzor', jmena: body.map((_, i) => 'ABC'[i]), zavreny: body.length === 3 }] : [],
    body: body.length === 1 ? [{ P: body[0], jmeno: 'A', druh: 'vzor' }] : [],
  });

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>{typy.length === 1 ? NAZVY_TYPU[typ][0].toUpperCase() + NAZVY_TYPU[typ].slice(1) : 'Shodná zobrazení'}</h3>
        </div>
      </div>
      <div class="kz-ovladani">
        {typy.length > 1 && (
          <div class="kp-pole">
            <label for="kz-typ">Zobrazení</label>
            <select
              id="kz-typ"
              class="input"
              value={typ}
              onChange={(e) => {
                setTyp((e.target as HTMLSelectElement).value as Typ);
                setNastroj('body');
                zmena();
              }}
            >
              {typy.map((t) => (
                <option key={t} value={t}>
                  {NAZVY_TYPU[t]}
                </option>
              ))}
            </select>
          </div>
        )}
        {typ === 'osova' && (
          <div class="kp-pole">
            <label for="kz-smer">Osa</label>
            <select
              id="kz-smer"
              class="input"
              value={osa.smer}
              onChange={(e) => {
                const smer = (e.target as HTMLSelectElement).value as Osa['smer'];
                setOsa({ smer, k: smer === 'svisla' ? 7 : smer === 'vodorovna' ? 4 : smer === 'rostouci' ? -3 : 11 });
                zmena();
              }}
            >
              <option value="svisla">svislá</option>
              <option value="vodorovna">vodorovná</option>
              <option value="rostouci">šikmá, stoupá ╱</option>
              <option value="klesajici">šikmá, klesá ╲</option>
            </select>
          </div>
        )}
        {typ === 'otoceni' && (
          <div class="kp-pole">
            <label for="kz-uhel">Úhel otočení</label>
            <select
              id="kz-uhel"
              class="input"
              value={String(uhel)}
              onChange={(e) => {
                setUhel(Number((e.target as HTMLSelectElement).value) as UhelOtoceni);
                zmena();
              }}
            >
              <option value="90">90° proti směru hodinových ručiček</option>
              <option value="-90">90° po směru hodinových ručiček</option>
              <option value="180">180°</option>
            </select>
          </div>
        )}
      </div>
      <div class="kz-nastroje">
        <span class="kz-popisek">Klikáním do sítě umísťuješ:</span>
        <div class="seg" role="group" aria-label="Co umísťuješ kliknutím">
          {nastroje.map(([n, t]) => (
            <button key={n} type="button" aria-pressed={nastroj === n} onClick={() => setNastroj(n)}>
              {t}
            </button>
          ))}
        </div>
      </div>
      <ObrazekZobrazeni o={zadani} klik={{ vybrany: null, jmeno: '', onVyber: klik }} m={24} />
      <p class="napoveda-vstupu">{nastroj === 'body' ? 'Klikni na bod sítě: přidáš vrchol (nejvýš tři). Klik na existující vrchol ho odebere.' : nastroj === 'osa' ? 'Klikni na bod sítě, kterým má osa procházet.' : 'Klikni na bod sítě, kam ho chceš umístit.'}</p>
      <div class="kz-akce">
        <button class="btn btn-primary" type="button" onClick={spocitej}>
          Sestrojit obraz
        </button>
      </div>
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
        .kz-ovladani { display: flex; flex-wrap: wrap; gap: 12px; }
        .kz-ovladani .kp-pole { flex: 1 1 200px; min-width: 0; }
        .kz-ovladani select { width: 100%; }
        .kz-ovladani label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kz-nastroje { display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: center; justify-content: center; margin: 12px 0 4px; }
        .kz-popisek { color: var(--ink-2); font-weight: 600; font-size: .9rem; }
        .kz-nastroje .seg { flex-wrap: wrap; max-width: 100%; }
        .kz-akce { display: flex; justify-content: center; margin: 8px 0; }
        .kalk-vysledek { margin-top: 16px; }
      `}</style>
    </div>
  );
}
