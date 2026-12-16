import { useState } from 'preact/hooks';
import Postup from './Postup';
import TextSMat from './TextSMat';
import ObrazekObsah from './ObrazekObsah';
import { ChybaO, resO, type DruhSlozeneho, type Hledana, type ObrazekO, type ReseniO, type ZadaniO } from '../lib/obsahy';
import { ChybaJ } from '../lib/jednotky';

type Tema = '2.18' | '2.19' | '2.20';

interface Pole {
  klic: string;
  popisek: string;
  vychozi: string;
}

interface Rezim {
  id: string;
  nazev: string;
  pole: Pole[];
  /** volby (obsah/obvod, co hledám, druh útvaru) */
  volby?: { klic: string; popisek: string; moznosti: [string, string][] };
  napoveda: string;
  zadani: (h: Record<string, string>, j: string | undefined, volba: string) => ZadaniO;
}

const P = (klic: string, popisek: string, vychozi: string): Pole => ({ klic, popisek, vychozi });

const HLEDEJ_18: [Hledana, string][] = [
  ['stranaObdelniku', 'druhá strana obdélníku z obsahu'],
  ['stranaObdelnikuObvod', 'druhá strana obdélníku z obvodu'],
  ['stranaCtverce', 'strana čtverce z obsahu'],
  ['stranaCtverceObvod', 'strana čtverce z obvodu'],
];
const HLEDEJ_20: [Hledana, string][] = [
  ['vyskaRovnobezniku', 'výška rovnoběžníku'],
  ['vyskaLichobezniku', 'výška lichoběžníku'],
  ['zakladnaLichobezniku', 'druhá základna lichoběžníku'],
];

const REZIMY: Record<Tema, Rezim[]> = {
  '2.18': [
    {
      id: 'obdelnik',
      nazev: 'Obdélník',
      pole: [P('a', 'Strana a', '3 dm'), P('b', 'Strana b', '25 cm')],
      volby: { klic: 'co', popisek: 'Počítám', moznosti: [['obsah', 'obsah'], ['obvod', 'obvod']] },
      napoveda: 'Strany můžeš zadat i s různými jednotkami, třeba 3 dm a 25 cm. Kalkulačka je nejdřív převede.',
      zadani: (h, j, v) => ({ typ: 'obdelnik', a: h.a, b: h.b, co: v as 'obsah' | 'obvod', jednotka: j }),
    },
    {
      id: 'ctverec',
      nazev: 'Čtverec',
      pole: [P('a', 'Strana a', '7')],
      volby: { klic: 'co', popisek: 'Počítám', moznosti: [['obsah', 'obsah'], ['obvod', 'obvod']] },
      napoveda: 'Desetinné číslo piš s čárkou: 2,5.',
      zadani: (h, j, v) => ({ typ: 'ctverec', a: h.a, co: v as 'obsah' | 'obvod', jednotka: j }),
    },
    {
      id: 'mnohouhelnik',
      nazev: 'Obvod mnohoúhelníku',
      pole: [P('s', 'Délky stran oddělené středníkem', '3; 4,5; 5; 2,5')],
      napoveda: 'Napiš délky všech stran oddělené středníkem, třeba 3; 4,5; 5. Jednotku můžeš napsat u každé strany.',
      zadani: (h, j) => ({ typ: 'mnohouhelnik', strany: h.s.split(';'), jednotka: j }),
    },
    {
      id: 'hledej',
      nazev: 'Neznámá strana',
      pole: [P('S', 'Obsah S nebo obvod o', '24'), P('a', 'Známá strana a', '6')],
      volby: { klic: 'h', popisek: 'Hledám', moznosti: HLEDEJ_18 },
      napoveda: 'U strany čtverce stačí obsah nebo obvod, druhé pole se nepoužije.',
      zadani: (h, j, v) => {
        const hl = v as Hledana;
        return hl === 'stranaObdelnikuObvod' || hl === 'stranaCtverceObvod' ? { typ: 'hledej', hledam: hl, o: h.S, a: h.a, jednotka: j } : { typ: 'hledej', hledam: hl, S: h.S, a: h.a, jednotka: j };
      },
    },
  ],
  '2.19': [
    {
      id: 'trojuhelnik',
      nazev: 'Trojúhelník',
      pole: [P('a', 'Strana', '6'), P('v', 'Výška k této straně', '4')],
      napoveda: 'Výška musí patřit k zadané straně: je na ni kolmá a vede z protějšího vrcholu.',
      zadani: (h, j) => ({ typ: 'trojuhelnik', strana: h.a, vyska: h.v, jednotka: j }),
    },
    {
      id: 'pravouhly',
      nazev: 'Pravoúhlý',
      pole: [P('a', 'Odvěsna a', '5'), P('b', 'Odvěsna b', '4')],
      napoveda: 'Odvěsny jsou strany, které svírají pravý úhel.',
      zadani: (h, j) => ({ typ: 'pravouhly', a: h.a, b: h.b, jednotka: j }),
    },
    {
      id: 'hledej',
      nazev: 'Výška nebo strana',
      pole: [P('S', 'Obsah S', '20'), P('a', 'Známá strana (nebo výška)', '8')],
      volby: { klic: 'h', popisek: 'Hledám', moznosti: [['vyskaTrojuhelniku', 'výšku ke straně'], ['stranaTrojuhelniku', 'stranu k výšce']] },
      napoveda: 'Výšku dostaneš, když dvojnásobek obsahu vydělíš stranou (a naopak).',
      zadani: (h, j, v) => (v === 'vyskaTrojuhelniku' ? { typ: 'hledej', hledam: 'vyskaTrojuhelniku', S: h.S, a: h.a, jednotka: j } : { typ: 'hledej', hledam: 'stranaTrojuhelniku', S: h.S, v: h.a, jednotka: j }),
    },
    {
      id: 'slozeny',
      nazev: 'Složený útvar',
      pole: [P('a', 'a', '7'), P('b', 'b', '5'), P('c', 'c (nebo výška v)', '3'), P('d', 'd', '2')],
      volby: {
        klic: 'druh',
        popisek: 'Útvar',
        moznosti: [
          ['seriznuty-rozklad', 'obdélník a × b bez trojúhelníku c × d, rozkladem'],
          ['seriznuty-doplneni', 'obdélník a × b bez trojúhelníku c × d, doplněním'],
          ['L-rozklad', 'tvar L (bez rohu c × d), rozkladem'],
          ['L-doplneni', 'tvar L (bez rohu c × d), doplněním'],
          ['domek-rozklad', 'domek: obdélník a × b, trojúhelník s výškou v'],
          ['otvor-doplneni', 'obdélník a × b s otvorem c × d'],
        ],
      },
      napoveda: 'Rozměry a, b jsou rozměry obdélníku. U domku napiš do třetího pole výšku trojúhelníku, čtvrté pole se nepoužije.',
      zadani: (h, j, v) => {
        const [druh, metoda] = v.split('-') as [DruhSlozeneho, 'rozklad' | 'doplneni'];
        return druh === 'domek' ? { typ: 'slozeny', druh, a: h.a, b: h.b, v: h.c, jednotka: j, metoda } : { typ: 'slozeny', druh, a: h.a, b: h.b, c: h.c, d: h.d, jednotka: j, metoda };
      },
    },
  ],
  '2.20': [
    {
      id: 'rovnobeznik',
      nazev: 'Rovnoběžník',
      pole: [P('a', 'Strana a', '7'), P('v', 'Výška v_a', '4')],
      napoveda: 'Násob stranu a výšku, která k ní patří (je na ni kolmá). Druhá strana do výpočtu nepatří.',
      zadani: (h, j) => ({ typ: 'rovnobeznik', a: h.a, v: h.v, jednotka: j }),
    },
    {
      id: 'kosoctverec',
      nazev: 'Kosočtverec',
      pole: [P('u1', 'Úhlopříčka u₁', '10'), P('u2', 'Úhlopříčka u₂', '7')],
      napoveda: 'Kosočtverec ze stran a výšky spočítáš jako rovnoběžník. Tady z úhlopříček.',
      zadani: (h, j) => ({ typ: 'kosoctverec', u1: h.u1, u2: h.u2, jednotka: j }),
    },
    {
      id: 'lichobeznik',
      nazev: 'Lichoběžník',
      pole: [P('a', 'Základna a', '10'), P('c', 'Základna c', '6'), P('v', 'Výška v', '5')],
      napoveda: 'Základny jsou rovnoběžné strany, výška je jejich vzdálenost.',
      zadani: (h, j) => ({ typ: 'lichobeznik', a: h.a, c: h.c, v: h.v, jednotka: j }),
    },
    {
      id: 'hledej',
      nazev: 'Výška nebo základna',
      pole: [P('S', 'Obsah S', '45'), P('a', 'Strana (základna) a', '12'), P('c', 'Základna c nebo výška v', '8')],
      volby: { klic: 'h', popisek: 'Hledám', moznosti: HLEDEJ_20 },
      napoveda: 'U výšky rovnoběžníku se třetí pole nepoužije. U druhé základny napiš do třetího pole výšku.',
      zadani: (h, j, v) => {
        const hl = v as Hledana;
        if (hl === 'vyskaRovnobezniku') return { typ: 'hledej', hledam: hl, S: h.S, a: h.a, jednotka: j };
        if (hl === 'vyskaLichobezniku') return { typ: 'hledej', hledam: hl, S: h.S, a: h.a, c: h.c, jednotka: j };
        return { typ: 'hledej', hledam: hl, S: h.S, a: h.a, v: h.c, jednotka: j };
      },
    },
  ],
};

const JEDNOTKY = [
  ['', 'bez jednotky'],
  ['mm', 'mm'],
  ['cm', 'cm'],
  ['dm', 'dm'],
  ['m', 'm'],
  ['km', 'km'],
] as const;

const NAZVY: Record<Tema, string> = {
  '2.18': 'Obvod a obsah čtverce, obdélníku a mnohoúhelníku',
  '2.19': 'Obsah trojúhelníku a složeného útvaru',
  '2.20': 'Obsah rovnoběžníku a lichoběžníku',
};

const vychozi = (r: Rezim) => Object.fromEntries(r.pole.map((p) => [p.klic, p.vychozi]));

/** Kalkulačka s postupem k tématům 2.18, 2.19 a 2.20. */
export default function KalkulackaObsahy({ tema }: { tema: Tema }) {
  const rezimy = REZIMY[tema];
  const [rid, setRid] = useState(rezimy[0].id);
  const rezim = rezimy.find((r) => r.id === rid)!;
  const [hodnoty, setHodnoty] = useState<Record<string, string>>(vychozi(rezimy[0]));
  const [volba, setVolba] = useState(rezimy[0].volby?.moznosti[0][0] ?? '');
  const [j, setJ] = useState('cm');
  const [vysl, setVysl] = useState<{ r: ReseniO; o?: ObrazekO } | null>(null);
  const [chyba, setChyba] = useState('');

  const prepni = (r: Rezim) => {
    setRid(r.id);
    setHodnoty(vychozi(r));
    setVolba(r.volby?.moznosti[0][0] ?? '');
    setVysl(null);
    setChyba('');
  };

  function spocitej() {
    setVysl(null);
    try {
      const x = resO(rezim.zadani(hodnoty, j || undefined, volba));
      setVysl({ r: x.r, o: x.obrazek });
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaO || e instanceof ChybaJ ? e.message : 'Tomuhle zápisu nerozumím. Piš čísla jako 12 nebo 2,5, případně s jednotkou: 3 dm.');
    }
  }

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>{NAZVY[tema]}</h3>
        </div>
        <div class="seg ko-seg" role="group" aria-label="Co počítat">
          {rezimy.map((r) => (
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
        {rezim.volby && (
          <div class="kp-pole ko-volba">
            <label for={`ko-${tema}-volba`}>{rezim.volby.popisek}</label>
            <select id={`ko-${tema}-volba`} class="input" value={volba} onChange={(e) => setVolba((e.target as HTMLSelectElement).value)}>
              {rezim.volby.moznosti.map(([id, t]) => (
                <option key={id} value={id}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        )}
        {rezim.pole.map((p) => (
          <div class={`kp-pole${p.klic === 's' ? ' ko-siroke' : ''}`} key={`${rid}-${p.klic}`}>
            <label for={`ko-${tema}-${p.klic}`}>{p.popisek}</label>
            <input
              id={`ko-${tema}-${p.klic}`}
              class="input"
              value={hodnoty[p.klic]}
              onInput={(e) => setHodnoty((h) => ({ ...h, [p.klic]: (e.target as HTMLInputElement).value }))}
              autoComplete="off"
              spellcheck={false}
            />
          </div>
        ))}
        <div class="kp-pole kp-uzke">
          <label for={`ko-${tema}-j`}>Jednotka</label>
          <select id={`ko-${tema}-j`} class="input" value={j} onChange={(e) => setJ((e.target as HTMLSelectElement).value)}>
            {JEDNOTKY.map(([id, t]) => (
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
          {vysl.o && <ObrazekObsah o={vysl.o} />}
          <Postup reseni={vysl.r} />
        </div>
      )}
      <style>{`
        .kp-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .kp-pole { flex: 1 1 110px; min-width: 0; }
        .kp-uzke { flex: 0 1 auto; }
        .ko-volba, .ko-siroke { flex-basis: 100%; }
        .ko-volba select { width: 100%; }
        .kp-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kp-btn { margin-top: 28px; }
        .kalk-vysledek { margin-top: 16px; }
        .ko-seg { flex-wrap: wrap; max-width: 100%; }
        @media (max-width: 480px) {
          .ko-seg { grid-auto-flow: row; grid-template-columns: 1fr 1fr; }
        }
        @media (max-width: 640px) {
          .kp-pole { flex-basis: 40%; }
          .ko-volba, .ko-siroke { flex-basis: 100%; }
          .kp-btn { margin-top: 0; flex-basis: 100%; }
        }
      `}</style>
    </div>
  );
}
