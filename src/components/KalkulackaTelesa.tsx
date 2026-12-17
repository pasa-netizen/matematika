import { useState } from 'preact/hooks';
import Postup from './Postup';
import TextSMat from './TextSMat';
import ObrazekTeleso from './ObrazekTeleso';
import { ChybaT, resT, type HledanaT, type ObrazekT, type ReseniT, type ZadaniT } from '../lib/telesa';
import { ChybaJ } from '../lib/jednotky';

interface Pole {
  klic: string;
  popisek: string;
  vychozi: string;
}

interface Rezim {
  id: string;
  nazev: string;
  pole: Pole[];
  volby: { popisek: string; moznosti: [string, string][] };
  /** jednotky výsledku podle volby */
  na: (volba: string) => [string, string][];
  napoveda: string;
  zadani: (h: Record<string, string>, j: string | undefined, volba: string, na: string | undefined) => ZadaniT;
}

const P = (klic: string, popisek: string, vychozi: string): Pole => ({ klic, popisek, vychozi });

const OBJEM: [string, string][] = [
  ['', 'jako hrany'],
  ['mm3', 'mm³'],
  ['cm3', 'cm³'],
  ['dm3', 'dm³'],
  ['m3', 'm³'],
  ['ml', 'ml'],
  ['l', 'litry'],
  ['hl', 'hektolitry'],
];
const OBSAH: [string, string][] = [
  ['', 'jako hrany'],
  ['mm2', 'mm²'],
  ['cm2', 'cm²'],
  ['dm2', 'dm²'],
  ['m2', 'm²'],
];
const DELKA: [string, string][] = [
  ['', 'jako zadání'],
  ['mm', 'mm'],
  ['cm', 'cm'],
  ['dm', 'dm'],
  ['m', 'm'],
];

const REZIMY: Rezim[] = [
  {
    id: 'kvadr',
    nazev: 'Kvádr',
    pole: [P('a', 'Délka a', '50'), P('b', 'Šířka b', '30'), P('c', 'Výška c', '40')],
    volby: { popisek: 'Počítám', moznosti: [['objem', 'objem'], ['povrch', 'povrch'], ['bezVika', 'povrch bez víka']] },
    na: (v) => (v === 'objem' ? OBJEM : OBSAH),
    napoveda: 'Hrany můžeš zadat i s různými jednotkami, třeba 3 dm a 25 cm. Kalkulačka je nejdřív převede. U nádoby bez víka jsou a a b rozměry dna.',
    zadani: (h, j, v, na) => ({ typ: 'kvadr', a: h.a, b: h.b, c: h.c, co: v as 'objem' | 'povrch' | 'bezVika', jednotka: j, na }),
  },
  {
    id: 'krychle',
    nazev: 'Krychle',
    pole: [P('a', 'Hrana a', '4')],
    volby: { popisek: 'Počítám', moznosti: [['objem', 'objem'], ['povrch', 'povrch']] },
    na: (v) => (v === 'objem' ? OBJEM : OBSAH),
    napoveda: 'Desetinné číslo piš s čárkou: 2,5.',
    zadani: (h, j, v, na) => ({ typ: 'krychle', a: h.a, co: v as 'objem' | 'povrch', jednotka: j, na }),
  },
  {
    id: 'hledej',
    nazev: 'Neznámá hrana',
    pole: [P('U', 'Objem V nebo povrch S', '120'), P('a', 'Délka a', '6'), P('b', 'Šířka b', '4')],
    volby: {
      popisek: 'Hledám',
      moznosti: [
        ['vyskaKvadru', 'výšku kvádru z objemu a dna'],
        ['hranaKrychleObjem', 'hranu krychle z objemu'],
        ['hranaKrychlePovrch', 'hranu krychle z povrchu'],
      ],
    },
    na: () => DELKA,
    napoveda: 'U krychle stačí objem nebo povrch, pole a a b se nepoužijí. Objem můžeš zadat i v litrech: 60 l.',
    zadani: (h, j, v, na) => {
      const hl = v as HledanaT;
      return hl === 'hranaKrychlePovrch' ? { typ: 'hledej', hledam: hl, S: h.U, jednotka: j, na } : { typ: 'hledej', hledam: hl, V: h.U, a: h.a, b: h.b, jednotka: j, na };
    },
  },
];

const JEDNOTKY = [
  ['', 'bez jednotky'],
  ['mm', 'mm'],
  ['cm', 'cm'],
  ['dm', 'dm'],
  ['m', 'm'],
] as const;

const vychozi = (r: Rezim) => Object.fromEntries(r.pole.map((p) => [p.klic, p.vychozi]));

/** Kalkulačka s postupem k tématu 2.21: objem a povrch kvádru a krychle, neznámá hrana. */
export default function KalkulackaTelesa() {
  const [rid, setRid] = useState(REZIMY[0].id);
  const rezim = REZIMY.find((r) => r.id === rid)!;
  const [hodnoty, setHodnoty] = useState<Record<string, string>>(vychozi(REZIMY[0]));
  const [volba, setVolba] = useState(REZIMY[0].volby.moznosti[0][0]);
  const [j, setJ] = useState('cm');
  const [na, setNa] = useState('');
  const [vysl, setVysl] = useState<{ r: ReseniT; o?: ObrazekT } | null>(null);
  const [chyba, setChyba] = useState('');
  const jednotkyVysledku = rezim.na(volba);
  const naPlatne = jednotkyVysledku.some(([id]) => id === na) ? na : '';

  const prepni = (r: Rezim) => {
    setRid(r.id);
    setHodnoty(vychozi(r));
    setVolba(r.volby.moznosti[0][0]);
    setNa('');
    setVysl(null);
    setChyba('');
  };

  function spocitej() {
    setVysl(null);
    try {
      const x = resT(rezim.zadani(hodnoty, j || undefined, volba, naPlatne || undefined));
      setVysl({ r: x.r, o: x.obrazek });
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaT || e instanceof ChybaJ ? e.message : 'Tomuhle zápisu nerozumím. Piš čísla jako 12 nebo 2,5, případně s jednotkou: 3 dm.');
    }
  }

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Povrch a objem krychle a kvádru</h3>
        </div>
        <div class="seg kt-seg" role="group" aria-label="Co počítat">
          {REZIMY.map((r) => (
            <button key={r.id} type="button" aria-pressed={rid === r.id} onClick={() => prepni(r)}>
              {r.nazev}
            </button>
          ))}
        </div>
      </div>
      <form
        class="kp-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <div class="kp-pole kt-volba">
          <label for="kt-volba">{rezim.volby.popisek}</label>
          <select id="kt-volba" class="input" value={volba} onChange={(e) => setVolba((e.target as HTMLSelectElement).value)}>
            {rezim.volby.moznosti.map(([id, t]) => (
              <option key={id} value={id}>
                {t}
              </option>
            ))}
          </select>
        </div>
        {rezim.pole.map((p) => (
          <div class="kp-pole" key={`${rid}-${p.klic}`}>
            <label for={`kt-${p.klic}`}>{p.popisek}</label>
            <input
              id={`kt-${p.klic}`}
              class="input"
              value={hodnoty[p.klic]}
              onInput={(e) => setHodnoty((h) => ({ ...h, [p.klic]: (e.target as HTMLInputElement).value }))}
              autoComplete="off"
              spellcheck={false}
            />
          </div>
        ))}
        <div class="kp-pole kp-uzke">
          <label for="kt-j">Jednotka</label>
          <select id="kt-j" class="input" value={j} onChange={(e) => setJ((e.target as HTMLSelectElement).value)}>
            {JEDNOTKY.map(([id, t]) => (
              <option key={id} value={id}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div class="kp-pole">
          <label for="kt-na">Výsledek v</label>
          <select id="kt-na" class="input" value={naPlatne} onChange={(e) => setNa((e.target as HTMLSelectElement).value)}>
            {jednotkyVysledku.map(([id, t]) => (
              <option key={id} value={id}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <button class="btn btn-primary kp-btn" type="submit">
          Vypočítat
        </button>
      </form>
      <p class="napoveda-vstupu">{rezim.napoveda} Jednotka se použije u čísel, u kterých žádnou nenapíšeš.</p>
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
        .kp-uzke { flex: 0 1 auto; }
        .kt-volba { flex-basis: 100%; }
        .kt-volba select { width: 100%; }
        .kp-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kp-btn { margin-top: 28px; }
        .kalk-vysledek { margin-top: 16px; }
        .kt-seg { flex-wrap: wrap; max-width: 100%; }
        @media (max-width: 480px) {
          .kt-seg { grid-auto-flow: row; grid-template-columns: 1fr 1fr; }
        }
        @media (max-width: 640px) {
          .kp-pole { flex-basis: 40%; }
          .kt-volba { flex-basis: 100%; }
          .kp-btn { margin-top: 0; flex-basis: 100%; }
        }
      `}</style>
    </div>
  );
}
