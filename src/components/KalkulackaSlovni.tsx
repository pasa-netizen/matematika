import { useState } from 'preact/hooks';
import Postup from './Postup';
import TextSMat from './TextSMat';
import PohybObrazek from './PohybObrazek';
import { ChybaSl, resSlovni, type ReseniSl, type ZadaniSl } from '../lib/slovni-rovnice';
import { ChybaV } from '../lib/vyrazy';

type Rezim = 'proti' | 'dohnani' | 'prace' | 'smes' | 'roztok' | 'teplota';
type Hodnoty = Record<string, string>;

interface Pole {
  k: string;
  popis: string;
  vychozi: string;
  nepovinne?: boolean;
}

const cislo = (h: Hodnoty, k: string, popis: string): number => {
  const s = (h[k] ?? '').trim().replace(',', '.');
  const n = Number(s);
  if (!s || !Number.isFinite(n)) throw new ChybaV(`Do pole „${popis}“ napiš číslo.`);
  return n;
};

const REZIMY: Record<Rezim, { nazev: string; popis: string; pole: Pole[]; zadani: (h: Hodnoty, p: Pole[]) => ZadaniSl }> = {
  proti: {
    nazev: 'Proti sobě',
    popis: 'Dva vyjedou z různých míst proti sobě. Kdy a kde se potkají? Když druhý vyjede později, napiš o kolik minut.',
    pole: [
      { k: 's', popis: 'Vzdálenost míst (km)', vychozi: '90' },
      { k: 'v1', popis: 'Rychlost prvního (km/h)', vychozi: '70' },
      { k: 'v2', popis: 'Rychlost druhého (km/h)', vychozi: '50' },
      { k: 'z', popis: 'Druhý vyjede později o (min)', vychozi: '0', nepovinne: true },
    ],
    zadani: (h, p) => ({ typ: 'protiSobe', s: cislo(h, 's', p[0].popis), v: [cislo(h, 'v1', p[1].popis), cislo(h, 'v2', p[2].popis)], zpozdeni: h.z?.trim() ? cislo(h, 'z', p[3].popis) || undefined : undefined }),
  },
  dohnani: {
    nazev: 'Dohánění',
    popis: 'Druhý vyjede ze stejného místa stejným směrem později a rychleji. Kdy a kde prvního dohoní?',
    pole: [
      { k: 'v1', popis: 'Rychlost prvního (km/h)', vychozi: '20' },
      { k: 'v2', popis: 'Rychlost druhého (km/h)', vychozi: '60' },
      { k: 'z', popis: 'Druhý vyjede později o (min)', vychozi: '30' },
    ],
    zadani: (h, p) => ({ typ: 'zaSebou', v: [cislo(h, 'v1', p[0].popis), cislo(h, 'v2', p[1].popis)], zpozdeni: cislo(h, 'z', p[2].popis) }),
  },
  prace: {
    nazev: 'Společná práce',
    popis: 'Napiš, za kolik hodin by práci udělal každý sám (dva nebo tři pracovníci, přítoky). Kalkulačka spočítá, za jak dlouho to zvládnou spolu.',
    pole: [
      { k: 'a', popis: 'První sám (h)', vychozi: '4' },
      { k: 'b', popis: 'Druhý sám (h)', vychozi: '6' },
      { k: 'c', popis: 'Třetí sám (h)', vychozi: '', nepovinne: true },
    ],
    zadani: (h, p) => ({ typ: 'prace', doby: [cislo(h, 'a', p[0].popis), cislo(h, 'b', p[1].popis), ...(h.c?.trim() ? [cislo(h, 'c', p[2].popis)] : [])], kontext: h.c?.trim() ? 'bazen' : 'lide' }),
  },
  smes: {
    nazev: 'Směs',
    popis: 'Dva druhy zboží za různé ceny se smíchají. Kolik kilogramů kterého druhu je potřeba na směs dané ceny?',
    pole: [
      { k: 'c1', popis: 'Dražší druh (Kč/kg)', vychozi: '21' },
      { k: 'c2', popis: 'Levnější druh (Kč/kg)', vychozi: '13' },
      { k: 'c', popis: 'Cena směsi (Kč/kg)', vychozi: '17,8' },
      { k: 'm', popis: 'Množství směsi (kg)', vychozi: '50' },
    ],
    zadani: (h, p) => ({ typ: 'smesCena', ceny: [cislo(h, 'c1', p[0].popis), cislo(h, 'c2', p[1].popis)], cena: cislo(h, 'c', p[2].popis), celkem: cislo(h, 'm', p[3].popis), zbozi: 'jablka' }),
  },
  roztok: {
    nazev: 'Roztoky',
    popis: 'Smíchání dvou roztoků na roztok daného procenta. Když chceš jen ředit vodou, napiš u slabšího roztoku 0.',
    pole: [
      { k: 'p1', popis: 'Silnější roztok (%)', vychozi: '68' },
      { k: 'p2', popis: 'Slabší roztok (%)', vychozi: '20' },
      { k: 'p', popis: 'Výsledný roztok (%)', vychozi: '50' },
      { k: 'm', popis: 'Množství směsi (l)', vychozi: '4' },
    ],
    zadani: (h, p) => ({ typ: 'roztok', procenta: [cislo(h, 'p1', p[0].popis), cislo(h, 'p2', p[1].popis)], procento: cislo(h, 'p', p[2].popis), celkem: cislo(h, 'm', p[3].popis) }),
  },
  teplota: {
    nazev: 'Teplota',
    popis: 'Smícháme teplou a studenou vodu. Jakou teplotu bude mít směs? Teplo do okolí neuniká.',
    pole: [
      { k: 'm1', popis: 'Teplá voda (l)', vychozi: '8' },
      { k: 't1', popis: 'Její teplota (°C)', vychozi: '100' },
      { k: 'm2', popis: 'Studená voda (l)', vychozi: '28' },
      { k: 't2', popis: 'Její teplota (°C)', vychozi: '10' },
    ],
    zadani: (h, p) => ({ typ: 'teplota', m: [cislo(h, 'm1', p[0].popis), cislo(h, 'm2', p[2].popis)], t: [cislo(h, 't1', p[1].popis), cislo(h, 't2', p[3].popis)] }),
  },
};

const vychozi = (r: Rezim): Hodnoty => Object.fromEntries(REZIMY[r].pole.map((p) => [p.k, p.vychozi]));

/** Kalkulačka k tématu 2.53: ze zadaných čísel sestaví úlohu, rovnici a celý postup s kontrolou smyslu. */
export default function KalkulackaSlovni() {
  const [rezim, setRezim] = useState<Rezim>('proti');
  const [h, setH] = useState<Hodnoty>(vychozi('proti'));
  const [vysl, setVysl] = useState<ReseniSl | null>(null);
  const [chyba, setChyba] = useState('');
  const def = REZIMY[rezim];

  function spocitej() {
    setVysl(null);
    try {
      setVysl(resSlovni(def.zadani(h, def.pole)));
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaSl || e instanceof ChybaV ? e.message : 'S těmito čísly úlohu neumím vyřešit. Zkontroluj zadání.');
    }
  }

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Slovní úlohy: {def.nazev.toLowerCase()}</h3>
        </div>
      </div>
      <div class="seg ksl-rezimy" role="group" aria-label="Druh úlohy">
        {(Object.keys(REZIMY) as Rezim[]).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={rezim === k}
            onClick={() => {
              setRezim(k);
              setH(vychozi(k));
              setVysl(null);
              setChyba('');
            }}
          >
            {REZIMY[k].nazev}
          </button>
        ))}
      </div>
      <p class="ksl-popis">{def.popis}</p>
      <form
        class="ksl-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        {def.pole.map((p) => (
          <div class="ksl-pole" key={`${rezim}-${p.k}`}>
            <label for={`ksl-${p.k}`}>
              {p.popis}
              {p.nepovinne ? ' (nepovinné)' : ''}
            </label>
            <input id={`ksl-${p.k}`} class="input" inputMode="decimal" value={h[p.k] ?? ''} onInput={(e) => setH({ ...h, [p.k]: (e.target as HTMLInputElement).value })} autoComplete="off" />
          </div>
        ))}
        <button class="btn btn-primary ksl-btn" type="submit">
          Vyřešit
        </button>
      </form>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          <TextSMat text={chyba} />
        </div>
      )}
      {vysl && (
        <div class="kalk-vysledek" aria-live="polite">
          <p>
            <strong>Úloha: </strong>
            <TextSMat text={vysl.uloha} />
          </p>
          {vysl.obrazek && <PohybObrazek o={vysl.obrazek} />}
          <Postup reseni={vysl} />
          <p class="reseny-odpoved">
            <strong>Odpověď: </strong>
            <TextSMat text={vysl.odpoved} />
          </p>
        </div>
      )}
      <style>{`
        .ksl-rezimy { display: flex; flex-wrap: wrap; max-width: 100%; margin: 0 0 8px; }
        .ksl-rezimy button { padding: 8px 10px; }
        .ksl-popis { margin: 0 0 10px; color: var(--ink-2); }
        .ksl-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px 12px; align-items: end; }
        .ksl-pole { min-width: 0; }
        .ksl-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .ksl-pole .input { width: 100%; }
        .kalk-vysledek { margin-top: 16px; }
      `}</style>
    </div>
  );
}
