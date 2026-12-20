import { useState } from 'preact/hooks';
import { Fragment } from 'preact';
import Postup from './Postup';
import TextSMat from './TextSMat';
import Diagram from './Diagram';
import {
  ChybaP,
  dveKostkyPostup,
  kontingencniPostup,
  kontingencniTabulka,
  opacnyPostup,
  tahyPostup,
  textJevuDvou,
  zakladPostup,
  type Barva,
  type JevDvou,
  type JevTahu,
  type KontDotaz,
  type ReseniP,
} from '../lib/pravdepodobnost';
import type { DiagramZadani } from '../lib/grafy';

type Rezim = 'jeden' | 'kostky' | 'tahy' | 'tabulka';
const REZIMY: [Rezim, string][] = [
  ['jeden', 'Jeden pokus'],
  ['kostky', 'Dvě kostky'],
  ['tahy', 'Dva tahy ze sáčku'],
  ['tabulka', 'Kontingenční tabulka'],
];
const POPISY: Record<Rezim, string> = {
  jeden: 'Napiš, kolik je všech stejně možných výsledků a kolik z nich je příznivých. Kalkulačka spočítá pravděpodobnost zlomkem, desetinným číslem i v procentech, zařadí ji na stupnici a spočítá i opačný jev.',
  kostky: 'Vyber jev při hodu dvěma kostkami. Kalkulačka nakreslí tabulku všech 36 výsledků a vyznačí příznivé.',
  tahy: 'Napiš počty kuliček každé barvy, vyber, jestli kuličku po prvním tahu vracíš, a jev. Kalkulačka nakreslí stromový diagram.',
  tabulka: 'Napiš čísla do tabulky 2 × 2 a vyber, na co se ptáš. Kalkulačka doplní součty a spočítá pravděpodobnost.',
};

const JEVY_KOSTEK: { text: string; k?: boolean; jev: (k: number) => JevDvou }[] = [
  { text: 'součet je', k: true, jev: (k) => ({ typ: 'soucet', k }) },
  { text: 'součet je aspoň', k: true, jev: (k) => ({ typ: 'soucetAspon', k }) },
  { text: 'součet je nejvýš', k: true, jev: (k) => ({ typ: 'soucetNejvys', k }) },
  { text: 'padne aspoň jednou číslo', k: true, jev: (k) => ({ typ: 'aspon', k }) },
  { text: 'nepadne ani jednou číslo', k: true, jev: (k) => ({ typ: 'zadna', k }) },
  { text: 'stejná čísla', jev: () => ({ typ: 'stejna' }) },
  { text: 'různá čísla', jev: () => ({ typ: 'ruzna' }) },
  { text: 'obě čísla sudá', jev: () => ({ typ: 'obeSuda' }) },
  { text: 'čísla se liší o', k: true, jev: (k) => ({ typ: 'rozdil', k }) },
];

const BARVY_K: Omit<Barva, 'pocet'>[] = [
  { nazev: 'červená', mn: 'červených', pismeno: 'Č' },
  { nazev: 'modrá', mn: 'modrých', pismeno: 'M' },
  { nazev: 'zelená', mn: 'zelených', pismeno: 'Z' },
];
const JEVY_TAHU: { text: string; barva?: boolean; jev: (b: number) => JevTahu }[] = [
  { text: 'obě stejné barvy', barva: true, jev: (b) => ({ typ: 'obe', b }) },
  { text: 'aspoň jedna barvy', barva: true, jev: (b) => ({ typ: 'aspon', b }) },
  { text: 'žádná barvy', barva: true, jev: (b) => ({ typ: 'zadna', b }) },
  { text: 'obě mají stejnou barvu', jev: () => ({ typ: 'stejne' }) },
  { text: 'každá má jinou barvu', jev: () => ({ typ: 'ruzne' }) },
];

const DOTAZY: { text: string; dotaz: (r: number, s: number) => KontDotaz }[] = [
  { text: 'řádek a zároveň sloupec (ze všech)', dotaz: (r, s) => ({ typ: 'bunka', r, s }) },
  { text: 'celý řádek (ze všech)', dotaz: (r) => ({ typ: 'radek', r }) },
  { text: 'celý sloupec (ze všech)', dotaz: (_r, s) => ({ typ: 'sloupec', s }) },
  { text: 'řádek nebo sloupec (ze všech)', dotaz: (r, s) => ({ typ: 'nebo', r, s }) },
  { text: 'sloupec, vybírám jen z řádku', dotaz: (r, s) => ({ typ: 'zRadku', r, s }) },
  { text: 'řádek, vybírám jen ze sloupce', dotaz: (r, s) => ({ typ: 'zeSloupce', r, s }) },
];

function cele(s: string, co: string, min = 0): number {
  const t = s.trim();
  if (!/^\d+$/.test(t)) throw new ChybaP(`${co}: napiš celé číslo${min ? `, aspoň ${min}` : ''}.`);
  const n = Number(t);
  if (n < min) throw new ChybaP(`${co}: napiš celé číslo, aspoň ${min}.`);
  if (n > 10000) throw new ChybaP(`${co}: napiš nejvýš 10 000.`);
  return n;
}

/** Kalkulačka s postupem k tématu 2.44. */
export default function KalkulackaPravdepodobnost() {
  const [rezim, setRezim] = useState<Rezim>('jeden');
  const [vse, setVse] = useState('6');
  const [priz, setPriz] = useState('1');
  const [jevText, setJevText] = useState('padne šestka');
  const [jk, setJk] = useState(0);
  const [k, setK] = useState('7');
  const [pocty, setPocty] = useState(['3', '2', '0']);
  const [vraceni, setVraceni] = useState(false);
  const [jt, setJt] = useState(0);
  const [bt, setBt] = useState(1);
  const [tab, setTab] = useState(['43', '9', '44', '4']);
  const [nazvy, setNazvy] = useState(['muži', 'ženy', 'praváci', 'leváci']);
  const [dt, setDt] = useState(0);
  const [rr, setRr] = useState(0);
  const [ss, setSs] = useState(1);
  const [vysl, setVysl] = useState<{ nadpis: string; r: ReseniP; d?: DiagramZadani }[] | null>(null);
  const [chyba, setChyba] = useState('');

  function spocitej() {
    setVysl(null);
    try {
      if (rezim === 'jeden') {
        const n = cele(vse, 'Všechny výsledky', 1);
        const m = cele(priz, 'Příznivé výsledky');
        if (m > n) throw new ChybaP('Příznivých výsledků nemůže být víc než všech.');
        const jev = jevText.trim() || 'jev nastane';
        const r = zakladPostup({ m, n, jev, vsechny: '', priznive: '', des: true, stupnice: true });
        setVysl([
          { nadpis: '', r },
          { nadpis: 'Opačný jev', r: opacnyPostup(r.p, jev, `není pravda, že ${jev}`) },
        ]);
      } else if (rezim === 'kostky') {
        const J = JEVY_KOSTEK[jk];
        let kk = 0;
        if (J.k) {
          kk = cele(k, 'Číslo');
          if (J.jev(0).typ.startsWith('soucet') && (kk < 2 || kk > 12)) throw new ChybaP('Součet dvou kostek je od 2 do 12.');
          if ((J.jev(0).typ === 'aspon' || J.jev(0).typ === 'zadna') && (kk < 1 || kk > 6)) throw new ChybaP('Na kostce jsou čísla 1 až 6.');
          if (J.jev(0).typ === 'rozdil' && kk > 5) throw new ChybaP('Čísla na kostkách se liší nejvýš o 5.');
        }
        setVysl([{ nadpis: textJevuDvou(J.jev(kk)), r: dveKostkyPostup(J.jev(kk)) }]);
      } else if (rezim === 'tahy') {
        const p = pocty.map((x, i) => cele(x || '0', `Počet ${BARVY_K[i].mn}`));
        const barvy = BARVY_K.map((b, i) => ({ ...b, pocet: p[i] })).filter((b) => b.pocet > 0);
        if (barvy.length < 2) throw new ChybaP('V sáčku musí být kuličky aspoň dvou barev.');
        const J = JEVY_TAHU[jt];
        const b = J.barva ? barvy.findIndex((x) => x.nazev === BARVY_K[bt].nazev) : 0;
        if (b < 0) throw new ChybaP(`V sáčku nejsou žádné kuličky barvy ${BARVY_K[bt].nazev}. Vyber jinou barvu.`);
        if (p.reduce((a, x) => a + x, 0) > 40) throw new ChybaP('Napiš nejvýš 40 kuliček, ať se strom vejde.');
        setVysl([{ nadpis: '', r: tahyPostup(barvy, vraceni, J.jev(b)) }]);
      } else {
        const h = tab.map((x, i) => cele(x, `Buňka ${i + 1}`));
        const t = { radky: [nazvy[0] || 'řádek 1', nazvy[1] || 'řádek 2'], sloupce: [nazvy[2] || 'sloupec 1', nazvy[3] || 'sloupec 2'], h: [h.slice(0, 2), h.slice(2, 4)] };
        setVysl([{ nadpis: '', r: kontingencniPostup(t, DOTAZY[dt].dotaz(rr, ss)), d: kontingencniTabulka(t) }]);
      }
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaP ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }

  const pole = (id: string, popis: string, hodnota: string, nastav: (v: string) => void, cislo = true) => (
    <div class={`kpst-pole${cislo ? ' kpst-male' : ''}`}>
      <label for={id}>{popis}</label>
      <input id={id} class="input" value={hodnota} onInput={(e) => nastav((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} inputMode={cislo ? 'numeric' : undefined} />
    </div>
  );
  const vyber = (id: string, popis: string, hodnota: number, moznosti: string[], nastav: (v: number) => void) => (
    <div class="kpst-pole">
      <label for={id}>{popis}</label>
      <select id={id} class="input" value={hodnota} onChange={(e) => nastav(Number((e.target as HTMLSelectElement).value))}>
        {moznosti.map((m, i) => (
          <option key={i} value={i}>
            {m}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Pravděpodobnost</h3>
        </div>
      </div>
      <div class="seg kpst-seg" role="group" aria-label="Co počítat">
        {REZIMY.map(([r, text]) => (
          <button
            key={r}
            type="button"
            aria-pressed={rezim === r}
            onClick={() => {
              setRezim(r);
              setVysl(null);
              setChyba('');
            }}
          >
            {text}
          </button>
        ))}
      </div>
      <p class="kpst-popis">{POPISY[rezim]}</p>
      <form
        class="kpst-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        {rezim === 'jeden' && (
          <>
            {pole('kpst-vse', 'Všechny výsledky', vse, setVse)}
            {pole('kpst-priz', 'Příznivé výsledky', priz, setPriz)}
            {pole('kpst-jev', 'Jev slovy', jevText, setJevText, false)}
          </>
        )}
        {rezim === 'kostky' && (
          <>
            {vyber('kpst-jk', 'Jev', jk, JEVY_KOSTEK.map((j) => j.text), setJk)}
            {JEVY_KOSTEK[jk].k && pole('kpst-k', 'Číslo', k, setK)}
          </>
        )}
        {rezim === 'tahy' && (
          <>
            {BARVY_K.map((b, i) => pole(`kpst-b${i}`, `${b.mn.replace(/ých$/, 'é')} (${b.pismeno})`, pocty[i], (v) => setPocty(pocty.map((x, j) => (j === i ? v : x)))))}
            <div class="kpst-pole">
              <span class="kpst-stitek">Kuličku po 1. tahu</span>
              <div class="seg" role="group" aria-label="Vracení">
                <button type="button" aria-pressed={!vraceni} onClick={() => setVraceni(false)}>
                  nevracím
                </button>
                <button type="button" aria-pressed={vraceni} onClick={() => setVraceni(true)}>
                  vracím
                </button>
              </div>
            </div>
            {vyber('kpst-jt', 'Jev', jt, JEVY_TAHU.map((j) => j.text), setJt)}
            {JEVY_TAHU[jt].barva && vyber('kpst-bt', 'Barva', bt, BARVY_K.map((b) => b.nazev), setBt)}
          </>
        )}
        {rezim === 'tabulka' && (
          <>
            <div class="kpst-tabulka">
              <span />
              {[2, 3].map((i) => (
                <input key={i} class="input" aria-label={`Název sloupce ${i - 1}`} value={nazvy[i]} onInput={(e) => setNazvy(nazvy.map((x, j) => (j === i ? (e.target as HTMLInputElement).value : x)))} />
              ))}
              {[0, 1].map((r) => (
                <Fragment key={r}>
                  <input key={`n${r}`} class="input" aria-label={`Název řádku ${r + 1}`} value={nazvy[r]} onInput={(e) => setNazvy(nazvy.map((x, j) => (j === r ? (e.target as HTMLInputElement).value : x)))} />
                  {[0, 1].map((s) => (
                    <input key={`${r}${s}`} class="input" inputMode="numeric" aria-label={`Počet: ${nazvy[r]}, ${nazvy[2 + s]}`} value={tab[r * 2 + s]} onInput={(e) => setTab(tab.map((x, j) => (j === r * 2 + s ? (e.target as HTMLInputElement).value : x)))} />
                  ))}
                </Fragment>
              ))}
            </div>
            {vyber('kpst-dt', 'Na co se ptáš', dt, DOTAZY.map((d) => d.text), setDt)}
            {vyber('kpst-rr', 'Řádek', rr, [nazvy[0] || 'řádek 1', nazvy[1] || 'řádek 2'], setRr)}
            {vyber('kpst-ss', 'Sloupec', ss, [nazvy[2] || 'sloupec 1', nazvy[3] || 'sloupec 2'], setSs)}
          </>
        )}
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
          {vysl.map((v, i) => (
            <div key={i} class="kpst-cast">
              {v.nadpis && <p class="reseni-nadpis">{v.nadpis}</p>}
              {v.d && <Diagram d={v.d} />}
              <Postup reseni={v.r} />
            </div>
          ))}
        </div>
      )}
      <style>{`
        .kpst-popis { margin: 10px 0; color: var(--ink-2); }
        .kpst-form { display: flex; flex-wrap: wrap; gap: 10px 12px; align-items: flex-end; }
        .kpst-pole { flex: 1 1 200px; min-width: 0; }
        .kpst-male { flex: 1 1 110px; }
        .kpst-pole label, .kpst-stitek { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; overflow-wrap: anywhere; }
        .kpst-pole select { width: 100%; }
        .seg.kpst-seg { max-width: 100%; }
        @media (max-width: 560px) { .seg.kpst-seg { display: grid; grid-auto-flow: row; grid-template-columns: 1fr 1fr; } }
        .kpst-tabulka { flex: 1 1 100%; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; max-width: 420px; }
        .kpst-tabulka .input { min-width: 0; width: 100%; }
        .kpst-cast + .kpst-cast { margin-top: 18px; padding-top: 12px; border-top: 1px solid var(--line); }
        .reseni-nadpis { font-weight: 600; margin-bottom: 6px; }
        .kalk-vysledek { margin-top: 16px; }
      `}</style>
    </div>
  );
}
