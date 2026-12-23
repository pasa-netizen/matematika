import { useState } from 'preact/hooks';
import Diagram from './Diagram';
import RadaRozdily from './RadaRozdily';
import Tex from './Tex';
import { ObrazecJeden } from './ObrazekObrazce';
import { osaOdNuly } from '../lib/grafy';
import { r, textR } from '../lib/mocniny-deseti';
import { coObrazce, OBRAZCE, pocetObrazce, pravidloSlovy, najdiPravidlo, vyrazPravidla, type DruhObrazce } from '../lib/rady';
import { prectiVyraz, texV } from '../lib/vyrazy';

/**
 * Interaktivní model k tématu 2.60. Režim „Obrázky“: rostoucí obrazec, kolik je v n-tém obrázku a co
 * v něm přibylo. Režim „Stavím řadu“: žák volí první člen, první rozdíl a změnu rozdílu a vidí, kdy je
 * řada lineární a kdy je v ní druhá mocnina.
 */
type Rezim = 'obrazky' | 'stavim';
const REZIMY: [Rezim, string, string][] = [
  ['obrazky', 'Obrázky', 'Kolik je v n-tém obrázku?'],
  ['stavim', 'Stavím řadu', 'Co udělá změna rozdílu'],
];

function Posuvnik({ id, popis, text, hodnota, min, max, onZmena }: { id: string; popis: string; text: string; hodnota: number; min: number; max: number; onZmena: (x: number) => void }) {
  return (
    <div class="mra-posuvnik">
      <label for={id}>
        {popis} <strong>{text}</strong>
      </label>
      <input id={id} type="range" min={min} max={max} step={1} value={hodnota} aria-valuetext={text} onInput={(e) => onZmena(Number((e.target as HTMLInputElement).value))} />
    </div>
  );
}

export default function ModelRady({ vychozi }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi ?? 'obrazky');
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{REZIMY.find(([k]) => k === rezim)![2]}</h3>
        </div>
        <div class="seg" role="group" aria-label="Model">
          {REZIMY.map(([k, t]) => (
            <button key={k} type="button" aria-pressed={rezim === k} onClick={() => setRezim(k)}>
              {t}
            </button>
          ))}
        </div>
      </div>
      {rezim === 'obrazky' ? <Obrazky /> : <Stavim />}
      <style>{`
        .mra-posuvnik { max-width: 420px; margin: 4px auto 10px; }
        .mra-posuvnik label { display: block; color: var(--ink-2); }
        .mra-posuvnik input { width: 100%; accent-color: var(--accent); }
        .mra-tlacitka { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 6px 0 10px; }
        .mra-chip { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; min-width: 44px; }
        .mra-chip[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); font-weight: 700; }
        .mra-tab { width: 100%; max-width: 420px; margin: 8px auto 0; border-collapse: collapse; display: table; }
        .mra-tab th, .mra-tab td { padding: 6px; border-bottom: 1px solid var(--line); text-align: left; }
        .mra-tab td:last-child { text-align: right; font-variant-numeric: tabular-nums; font-weight: 700; }
        .mra-komentar { margin: 10px auto 0; max-width: 520px; text-align: center; color: var(--ink-2); }
      `}</style>
    </div>
  );
}

const JMENA: [DruhObrazce, string][] = [
  ['ctverce', 'čtverce'],
  ['obdelniky', 'obdélníky'],
  ['trojuhelniky', 'trojúhelníky'],
  ['schody', 'dvojité schody'],
  ['ramecek', 'rámeček'],
  ['jablone', 'sad'],
];

function Obrazky() {
  const [d, setD] = useState<DruhObrazce>('ctverce');
  const [n, setN] = useState(4);
  const O = OBRAZCE[d];
  const x = Array.from({ length: n }, (_, i) => pocetObrazce(d, i + 1));
  const p = x[n - 1];
  const prir = x.map((y, i) => (i ? y - x[i - 1] : y));
  const linearni = d === 'ramecek';
  return (
    <>
      <div class="mra-tlacitka" role="group" aria-label="Obrázek">
        {JMENA.map(([k, t]) => (
          <button key={k} type="button" class="chip mra-chip" aria-pressed={d === k} onClick={() => setD(k)}>
            {t}
          </button>
        ))}
      </div>
      <Posuvnik id="mra-n" popis="Pořadí obrázku n =" text={String(n)} hodnota={n} min={1} max={10} onZmena={setN} />
      <ObrazecJeden druh={d} n={n} />
      <table class="mra-tab">
        <tbody>
          <tr>
            <th scope="row">V {n}. obrázku je</th>
            <td>
              {p} {coObrazce(d, p)}
            </td>
          </tr>
          <tr>
            <th scope="row">Proti předchozímu přibylo</th>
            <td>{n === 1 ? '–' : prir[n - 1]}</td>
          </tr>
          <tr>
            <th scope="row">V n-tém obrázku</th>
            <td>
              <Tex t={texV(prectiVyraz(O.vyraz))} />
            </td>
          </tr>
          {O.druha && (
            <tr>
              <th scope="row">{O.druha.co[2]} v n-tém obrázku</th>
              <td>
                {pocetObrazce(d, n, true)}, obecně <Tex t={texV(prectiVyraz(O.druha.vyraz))} />
              </td>
            </tr>
          )}
        </tbody>
      </table>
      <p class="mra-komentar">
        {linearni
          ? 'S každým obrázkem přibudou 4 tmavé dlaždice, na každé straně jedna. Rozdíl je stálý, řada je lineární. Světlých ale přibývá čím dál víc.'
          : `${d === 'jablone' ? 'Nové jabloně jsou' : 'Co přibylo, je'} oranžově. ${n === 1 ? 'Posuň n a sleduj, kolik přibude.' : `Sečti postupně přírůstky: ${prir.join(' + ')} = ${p}.`} Přibývá pokaždé víc, řada není lineární.`}
      </p>
    </>
  );
}

function Stavim() {
  const [a, setA] = useState(1);
  const [d, setD] = useState(3);
  const [z, setZ] = useState(2);
  const x = [a];
  for (let i = 0; i < 5; i++) x.push(x[i] + d + z * i);
  const sk = x.slice(1).map((y, i) => y - x[i]);
  const p = najdiPravidlo(x.map((y) => r(y)))!;
  const v = vyrazPravidla(p, r(a));
  const zn = (y: number) => `+${y}`;
  return (
    <>
      <Posuvnik id="mra-a" popis="První člen" text={String(a)} hodnota={a} min={0} max={12} onZmena={setA} />
      <Posuvnik id="mra-d" popis="První rozdíl" text={zn(d)} hodnota={d} min={0} max={10} onZmena={setD} />
      <Posuvnik id="mra-z" popis="Každý další rozdíl se zvětší o" text={String(z)} hodnota={z} min={0} max={4} onZmena={setZ} />
      <RadaRozdily o={{ cleny: x.map(String), skoky: sk.map(zn), skoky2: Array(4).fill(zn(z)) }} />
      <Diagram d={{ druh: 'sloupcovy', kategorie: x.map((_, i) => String(i + 1)), rady: [{ nazev: 'hodnota členu', hodnoty: x }], osa: osaOdNuly([Math.max(5, ...x)], 5), popisY: 'hodnota členu', popisX: 'pořadí členu' }} />
      <p class="mra-komentar">
        <strong>{p.typ === 'plus' ? 'Lineární řada' : 'Nelineární řada s druhou mocninou'}</strong>: {pravidloSlovy(p)}.
        {v && (
          <>
            {' '}
            Výraz pro n-tý člen: <Tex t={texV(prectiVyraz(v))} />
          </>
        )}
      </p>
      <p class="mra-komentar">
        {z === 0 ? 'Rozdíl se nemění, a tak vrcholy sloupců leží na přímce. Zvětšuj teď rozdíly a sleduj, jak se to pokazí.' : `Rozdíly rostou, vrcholy sloupců stoupají čím dál strměji. Číslo před druhou mocninou je polovina změny rozdílu: ${z} : 2 = ${textR(r(z, 2))}.${a === 1 && d === 3 && z === 2 ? ' Zkus změnit jen první člen: ke druhým mocninám se pokaždé něco přičte.' : ' Zkus první člen 1, první rozdíl 3 a změnu 2.'}`}
      </p>
    </>
  );
}
