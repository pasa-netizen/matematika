import { useState } from 'preact/hooks';
import Postup from './Postup';
import TextSMat from './TextSMat';
import ObrazekTeleso from './ObrazekTeleso';
import { ChybaT, type ObrazekT, type ReseniT } from '../lib/telesa';
import { resH, type DruhPodstavy, type PodstavaZ, type ZadaniH } from '../lib/hranoly';
import { ChybaJ } from '../lib/jednotky';

type Pole = [klic: keyof PodstavaZ, popisek: string, vychozi: string];

/** Údaje podstavy podle druhu; „k povrchu“ jsou údaje potřebné jen k obvodu. */
const PODSTAVY: { id: DruhPodstavy; nazev: string; pole: Pole[] }[] = [
  { id: 'pravouhly', nazev: 'pravoúhlý trojúhelník', pole: [['a', 'Odvěsna a', '3'], ['b', 'Odvěsna b', '4'], ['c', 'Přepona c (k povrchu)', '5']] },
  { id: 'trojuhelnik', nazev: 'trojúhelník', pole: [['a', 'Strana a', '8'], ['va', 'Výška vₐ ke straně a', '3'], ['b', 'Strana b (k povrchu)', '5'], ['c', 'Strana c (k povrchu)', '5']] },
  { id: 'ctverec', nazev: 'čtverec', pole: [['a', 'Strana a', '5']] },
  { id: 'obdelnik', nazev: 'obdélník', pole: [['a', 'Strana a', '4'], ['b', 'Strana b', '3']] },
  { id: 'kosoctverec', nazev: 'kosočtverec', pole: [['a', 'Strana a', '5'], ['va', 'Výška vₐ', '4']] },
  { id: 'rovnobeznik', nazev: 'rovnoběžník', pole: [['a', 'Strana a', '10'], ['va', 'Výška vₐ ke straně a', '4'], ['b', 'Strana b (k povrchu)', '5']] },
  { id: 'lichobeznik', nazev: 'lichoběžník', pole: [['a', 'Základna a', '9'], ['c', 'Základna c', '6'], ['vl', 'Výška lichoběžníku vₗ', '4'], ['b', 'Rameno b (k povrchu)', '5'], ['d', 'Rameno d (k povrchu)', '4']] },
  { id: 'sestiuhelnik', nazev: 'pravidelný šestiúhelník', pole: [['a', 'Strana a', '4'], ['va', 'Výška trojúhelníku vₐ', '3,46']] },
  { id: 'zadana', nazev: 'znám obsah a obvod podstavy', pole: [['Sp', 'Obsah podstavy Sₚ', '36'], ['o', 'Obvod podstavy o (k povrchu)', '24']] },
];

const CO: [string, string][] = [
  ['objem', 'objem'],
  ['povrch', 'povrch'],
  ['plast', 'obsah pláště'],
  ['bezVika', 'povrch bez jedné podstavy (nádoba bez víka)'],
  ['vyska', 'výšku hranolu z objemu'],
];

const OBJEM: [string, string][] = [
  ['', 'jako délky'],
  ['mm3', 'mm³'],
  ['cm3', 'cm³'],
  ['dm3', 'dm³'],
  ['m3', 'm³'],
  ['ml', 'ml'],
  ['l', 'litry'],
  ['hl', 'hektolitry'],
];
const OBSAH: [string, string][] = [
  ['', 'jako délky'],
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
const JEDNOTKY = [
  ['', 'bez jednotky'],
  ['mm', 'mm'],
  ['cm', 'cm'],
  ['dm', 'dm'],
  ['m', 'm'],
] as const;

const vychozi = (id: DruhPodstavy) => Object.fromEntries(PODSTAVY.find((p) => p.id === id)!.pole.map(([k, , v]) => [k, v]));

/** Kalkulačka s postupem k tématu 2.22: objem, povrch a plášť hranolu, výška z objemu. */
export default function KalkulackaHranoly() {
  const [druh, setDruh] = useState<DruhPodstavy>('pravouhly');
  const [hodnoty, setHodnoty] = useState<Record<string, string>>(vychozi('pravouhly'));
  const [co, setCo] = useState('objem');
  const [v, setV] = useState('10');
  const [V, setVV] = useState('60');
  const [j, setJ] = useState('cm');
  const [na, setNa] = useState('');
  const [vysl, setVysl] = useState<{ r: ReseniT; o?: ObrazekT } | null>(null);
  const [chyba, setChyba] = useState('');
  const def = PODSTAVY.find((p) => p.id === druh)!;
  const jednotkyVysledku = co === 'objem' ? OBJEM : co === 'vyska' ? DELKA : OBSAH;
  const naPlatne = jednotkyVysledku.some(([id]) => id === na) ? na : '';
  const pole = co === 'objem' || co === 'vyska' ? def.pole.filter(([, p]) => !p.includes('(k povrchu)')) : def.pole;

  function zadani(): ZadaniH {
    const podstava: PodstavaZ = { druh };
    for (const [k] of pole) (podstava as unknown as Record<string, string>)[k] = hodnoty[k] ?? '';
    const jj = j || undefined;
    const nn = naPlatne || undefined;
    if (co === 'vyska') return { typ: 'hledej', hledam: 'vyska', podstava, V, jednotka: jj, na: nn };
    if (co === 'bezVika') return { typ: 'hranol', podstava, v, co: 'povrch', otevreno: 'podstava', jednotka: jj, na: nn };
    return { typ: 'hranol', podstava, v, co: co as 'objem' | 'povrch' | 'plast', jednotka: jj, na: nn };
  }

  function spocitej() {
    setVysl(null);
    try {
      const x = resH(zadani());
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
          <h3>Povrch a objem hranolu</h3>
        </div>
      </div>
      <form
        class="kp-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <div class="kp-pole kh-siroke">
          <label for="kh-co">Počítám</label>
          <select id="kh-co" class="input" value={co} onChange={(e) => setCo((e.target as HTMLSelectElement).value)}>
            {CO.map(([id, t]) => (
              <option key={id} value={id}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div class="kp-pole kh-siroke">
          <label for="kh-druh">Podstava</label>
          <select
            id="kh-druh"
            class="input"
            value={druh}
            onChange={(e) => {
              const d = (e.target as HTMLSelectElement).value as DruhPodstavy;
              setDruh(d);
              setHodnoty(vychozi(d));
              setVysl(null);
              setChyba('');
            }}
          >
            {PODSTAVY.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nazev}
              </option>
            ))}
          </select>
        </div>
        {pole.map(([k, popisek]) => (
          <div class="kp-pole" key={`${druh}-${k}`}>
            <label for={`kh-${k}`}>{popisek}</label>
            <input
              id={`kh-${k}`}
              class="input"
              value={hodnoty[k] ?? ''}
              onInput={(e) => setHodnoty((h) => ({ ...h, [k]: (e.target as HTMLInputElement).value }))}
              autoComplete="off"
              spellcheck={false}
            />
          </div>
        ))}
        {co === 'vyska' ? (
          <div class="kp-pole">
            <label for="kh-VV">Objem V</label>
            <input id="kh-VV" class="input" value={V} onInput={(e) => setVV((e.target as HTMLInputElement).value)} autoComplete="off" spellcheck={false} />
          </div>
        ) : (
          <div class="kp-pole">
            <label for="kh-v">Výška hranolu v</label>
            <input id="kh-v" class="input" value={v} onInput={(e) => setV((e.target as HTMLInputElement).value)} autoComplete="off" spellcheck={false} />
          </div>
        )}
        <div class="kp-pole kp-uzke">
          <label for="kh-j">Jednotka</label>
          <select id="kh-j" class="input" value={j} onChange={(e) => setJ((e.target as HTMLSelectElement).value)}>
            {JEDNOTKY.map(([id, t]) => (
              <option key={id} value={id}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div class="kp-pole">
          <label for="kh-na">Výsledek v</label>
          <select id="kh-na" class="input" value={naPlatne} onChange={(e) => setNa((e.target as HTMLSelectElement).value)}>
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
      <p class="napoveda-vstupu">
        Údaje označené „k povrchu“ jsou potřeba jen k obvodu podstavy. Délky můžeš zadat i s různými jednotkami, třeba 3 dm a 25 cm, objem i v litrech (60 l). Jednotka se použije u čísel, u kterých žádnou nenapíšeš. Desetinné číslo piš s čárkou: 2,5.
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
        .kp-uzke { flex: 0 1 auto; }
        .kh-siroke { flex: 1 1 220px; }
        .kh-siroke select { width: 100%; }
        .kp-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kp-btn { margin-top: 28px; }
        .kalk-vysledek { margin-top: 16px; }
        @media (max-width: 640px) {
          .kp-pole { flex-basis: 40%; }
          .kh-siroke { flex-basis: 100%; }
          .kp-btn { margin-top: 0; flex-basis: 100%; }
        }
      `}</style>
    </div>
  );
}
