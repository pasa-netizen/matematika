import { useState } from 'preact/hooks';
import ObrazekTeleso from './ObrazekTeleso';
import Postup from './Postup';
import { ChybaP, cislo, resPoh, type Bod, type JakRez, type Plan, type TelesoNacrt, type TelesoZ, type ZadaniPoh } from '../lib/pohledy';
import { sitKrychlePostup, slozSit, type ObrazekT } from '../lib/telesa';
import type { ReseniZobrazeni } from '../lib/priklad';

type Uloha = 'stavba' | 'nejvic' | 'sitKrychle' | 'pocty' | 'sitValce' | 'nacrt' | 'rez' | 'rezKrychle';
const ULOHY: Record<Uloha, string> = {
  stavba: 'pohledy na stavbu z krychliček',
  nejvic: 'nejvíc krychliček podle nárysu a bokorysu',
  sitKrychle: 'síť krychle a protější stěny',
  pocty: 'stěny, hrany, vrcholy a síť hranolu nebo jehlanu',
  sitValce: 'plášť v síti válce',
  nacrt: 'náčrt kvádru',
  rez: 'řez tělesa',
  rezKrychle: 'řez krychle body K, L, M',
};
const POLE: Partial<Record<Uloha, [string, string][]>> = {
  nejvic: [['n', 'výšky v nárysu zleva'], ['b', 'výšky v bokorysu odpředu']],
  pocty: [['strany', 'počet stran podstavy']],
  sitValce: [['r', 'poloměr podstavy (cm)'], ['v', 'výška (cm)']],
  nacrt: [['a', 'délka vpředu (cm)'], ['b', 'hrana dozadu (cm)'], ['c', 'výška (cm)']],
  rezKrychle: [['hrana', 'hrana krychle'], ['k', '|AK|'], ['l', '|BL|'], ['m', '|CM|']],
};
const TELESA: [string, TelesoZ][] = [
  ['krychle', { druh: 'krychle', a: 4 }],
  ['trojboký hranol', { druh: 'hranol', n: 3, r: 2.2, v: 5 }],
  ['šestiboký hranol', { druh: 'hranol', n: 6, r: 2.2, v: 5 }],
  ['čtyřboký jehlan', { druh: 'jehlan', n: 4, r: 2.83, v: 5 }],
  ['válec (r = 2 cm, v = 5 cm)', { druh: 'valec', r: 2, v: 5 }],
  ['kužel (r = 2 cm, v = 5 cm)', { druh: 'kuzel', r: 2, v: 5 }],
  ['koule', { druh: 'koule', r: 2 }],
];
const JAK: [JakRez, string][] = [['rovnobezny', 'rovnoběžně s podstavou'], ['osovy', 'svisle, středem podstavy'], ['svisly', 'svisle, mimo střed podstavy'], ['sikmy', 'šikmo, podstavy nezasáhne']];
const VYCHOZI = { plan: '3 1 0\n2 1 0\n0 0 1', n: '2 3 1', b: '1 3', strany: '5', druh: 'hranol', r: '3', v: '8', a: '6', c: '4', hrana: '4', k: '1', l: '2', m: '3', teleso: '4', jak: 'osovy' };
const VYCHOZI_B: Partial<Record<Uloha, string>> = { nacrt: '3', nejvic: '1 3' };

const vysky = (s: string, co: string): number[] => {
  const x = s.trim().split(/[\s,;]+/).map(Number);
  if (!s.trim() || x.length > 5 || x.some((n) => !Number.isInteger(n) || n < 1 || n > 5)) throw new ChybaP(`${co}: napiš nejvýš pět čísel od 1 do 5 oddělených mezerou, třeba 2 3 1.`);
  return x;
};
const cele = (s: string, co: string) => {
  if (!/^\d+$/.test(s.trim())) throw new ChybaP(`${co}: napiš celé číslo.`);
  return Number(s);
};

/** Kalkulačka s postupem k tématu 2.36. */
export default function KalkulackaPohledy() {
  const [uloha, setUloha] = useState<Uloha>('stavba');
  const [d, setD] = useState<Record<string, string>>(VYCHOZI);
  const [sit, setSit] = useState<string[]>(['1,3', '0,2', '1,2', '2,2', '1,1', '1,0']);
  const [vysl, setVysl] = useState<{ r: ReseniZobrazeni; o?: ObrazekT; dalsi?: ReseniZobrazeni } | null>(null);
  const [chyba, setChyba] = useState('');
  const nastav = (k: string, v: string) => setD({ ...d, [k]: v });

  function zadani(): ZadaniPoh {
    switch (uloha) {
      case 'stavba':
        return { typ: 'stavba', plan: d.plan.trim().split(/\n+/).map((r) => r.trim().split(/[\s,;]+/).map(Number)) as Plan };
      case 'nejvic':
        return { typ: 'nejvic', narys: vysky(d.n, 'Nárys'), bokorys: vysky(d.b, 'Bokorys') };
      case 'pocty':
        return { typ: 'pocty', druh: d.druh as 'hranol' | 'jehlan', n: cele(d.strany, 'Počet stran podstavy') };
      case 'sitValce':
        return { typ: 'sitValce', r: d.r, v: d.v };
      case 'nacrt': {
        const [a, b, c] = [cislo(d.a, 'Délka vpředu'), cislo(d.b, 'Hrana dozadu'), cislo(d.c, 'Výška')];
        if (Math.max(a, b, c) > 8 * Math.min(a, b, c)) throw new ChybaP('Hrany se moc liší, náčrt by nebyl čitelný. Nejdelší může být nejvýš osmkrát delší než nejkratší.');
        return { typ: 'nacrt', z: { druh: 'kvadr', a, b, c } as TelesoNacrt };
      }
      case 'rezKrychle':
        return { typ: 'rezKrychle', a: cislo(d.hrana, 'Hrana'), k: cislo(d.k, '|AK|'), l: cislo(d.l, '|BL|'), m: cislo(d.m, '|CM|') };
      default:
        return { typ: 'rez', z: TELESA[Number(d.teleso)][1], jak: d.jak as JakRez };
    }
  }
  function spocitej() {
    setVysl(null);
    try {
      if (uloha === 'sitKrychle') {
        if (sit.length !== 6) throw new ChybaP(`Síť krychle má šest čtverců, vybral/a jsi jich ${sit.length}.`);
        // číslování zleva doprava shora dolů
        const b = sit.map((s) => s.split(',').map(Number) as Bod).sort((p, q) => q[1] - p[1] || p[0] - q[0]);
        const s = slozSit(b);
        if (s.poradi.length !== 6) throw new ChybaP('Čtverce musí být spojené celou stranou.');
        const o: ObrazekT = { sitKrychle: { bunky: b, popisky: ['1', '2', '3', '4', '5', '6'] } };
        setVysl({ r: sitKrychlePostup(b), o, dalsi: s.jeSit ? resPoh({ typ: 'protejsi', bunky: b }).r : undefined });
      } else {
        const x = resPoh(zadani());
        setVysl({ r: x.r, o: x.obrazek });
      }
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaP ? e.message : 'Tomuhle zadání nerozumím. Zkontroluj zapsaná čísla.');
    }
  }
  const prepni = (b: string) => {
    setVysl(null);
    setSit(sit.includes(b) ? sit.filter((x) => x !== b) : [...sit, b]);
  };

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Sítě, pohledy, náčrty a řezy</h3>
        </div>
      </div>
      <form class="kph-form" onSubmit={(e) => { e.preventDefault(); spocitej(); }}>
        <div class="kph-pole kph-siroke">
          <label for="kph-uloha">Co chci zjistit</label>
          <select id="kph-uloha" class="input" value={uloha} onChange={(e) => { const u = (e.target as HTMLSelectElement).value as Uloha; setUloha(u); if (VYCHOZI_B[u]) nastav('b', VYCHOZI_B[u]!); setVysl(null); setChyba(''); }}>
            {(Object.keys(ULOHY) as Uloha[]).map((k) => (
              <option key={k} value={k}>
                {ULOHY[k]}
              </option>
            ))}
          </select>
        </div>
        {uloha === 'stavba' && (
          <div class="kph-pole kph-siroke">
            <label for="kph-plan">Plán stavby: horní řádek je vzadu, dolní vpředu</label>
            <textarea id="kph-plan" class="input" rows={4} value={d.plan} onInput={(e) => nastav('plan', (e.target as HTMLTextAreaElement).value)} spellcheck={false} />
          </div>
        )}
        {uloha === 'sitKrychle' && (
          <div class="kph-pole kph-siroke">
            <label>Vyber šest čtverců ({sit.length} z 6)</label>
            <div class="kph-sit" role="group" aria-label="Čtverce sítě">
              {[4, 3, 2, 1, 0].flatMap((y) =>
                [0, 1, 2, 3, 4].map((x) => {
                  const b = `${x},${y}`;
                  return <button key={b} type="button" aria-pressed={sit.includes(b)} aria-label={`řádek ${5 - y}, sloupec ${x + 1}`} onClick={() => prepni(b)} />;
                }),
              )}
            </div>
          </div>
        )}
        {uloha === 'pocty' && (
          <div class="kph-pole">
            <label for="kph-druh">Těleso</label>
            <select id="kph-druh" class="input" value={d.druh} onChange={(e) => nastav('druh', (e.target as HTMLSelectElement).value)}>
              <option value="hranol">hranol</option>
              <option value="jehlan">jehlan</option>
            </select>
          </div>
        )}
        {uloha === 'rez' && (
          <>
            <div class="kph-pole">
              <label for="kph-teleso">Těleso</label>
              <select id="kph-teleso" class="input" value={d.teleso} onChange={(e) => nastav('teleso', (e.target as HTMLSelectElement).value)}>
                {TELESA.map(([t], i) => (
                  <option key={i} value={i}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div class="kph-pole">
              <label for="kph-jak">Jak vede rovina</label>
              <select id="kph-jak" class="input" value={d.jak} onChange={(e) => nastav('jak', (e.target as HTMLSelectElement).value)}>
                {JAK.map(([k, t]) => (
                  <option key={k} value={k}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}
        {POLE[uloha]?.map(([k, t]) => (
          <div class="kph-pole" key={k}>
            <label for={`kph-${k}`}>{t}</label>
            <input id={`kph-${k}`} class="input" value={d[k]} onInput={(e) => nastav(k, (e.target as HTMLInputElement).value)} autoComplete="off" spellcheck={false} />
          </div>
        ))}
        <button class="btn btn-primary kph-btn" type="submit">
          Ukázat postup
        </button>
      </form>
      {uloha === 'stavba' && <p class="napoveda-vstupu">Čísla v řádku odděl mezerou. Každé číslo říká, kolik krychliček stojí na políčku (0 až 5).</p>}
      {uloha === 'rezKrychle' && <p class="napoveda-vstupu">Bod K leží na hraně AE, bod L na BF a bod M na CG. Zadej jejich výšku nad podstavou.</p>}
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          {chyba}
        </div>
      )}
      {vysl && (
        <div class="kalk-vysledek">
          {vysl.o && <ObrazekTeleso o={vysl.o} />}
          <Postup reseni={vysl.r} />
          {vysl.dalsi && (
            <>
              <p class="kph-dalsi">Které stěny budou proti sobě</p>
              <Postup reseni={vysl.dalsi} />
            </>
          )}
        </div>
      )}
      <style>{`
        @media (max-width: 480px) { .kph-pole:has(select) { grid-column: 1 / -1; flex-basis: 100%; } }
        .kph-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-end; }
        .kph-pole { flex: 1 1 130px; min-width: 0; }
        .kph-pole .input { width: 100%; }
        .kph-pole textarea { font-family: var(--mono); font-size: 1.1rem; letter-spacing: .1em; resize: vertical; }
        .kph-siroke { flex: 1 1 100%; }
        .kph-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kph-btn { margin-top: 0; flex-basis: 100%; }
        .kph-sit { display: grid; grid-template-columns: repeat(5, 44px); gap: 2px; }
        .kph-sit button { height: 44px; border: 1px solid var(--line-strong); background: var(--bg-sunk); border-radius: 4px; cursor: pointer; }
        .kph-sit button[aria-pressed='true'] { background: var(--frac-c-soft); border: 2px solid var(--ink); }
        .kph-dalsi { font-weight: 700; margin: 16px 0 8px; }
        .kalk-vysledek { margin-top: 16px; }
        @media (max-width: 640px) { .kph-pole { flex-basis: 40%; } .kph-siroke { flex-basis: 100%; } }
      `}</style>
    </div>
  );
}
