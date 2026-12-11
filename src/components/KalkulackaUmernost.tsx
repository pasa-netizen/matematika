import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import TextSMat from './TextSMat';
import GrafUmernosti from './GrafUmernosti';
import {
  ChybaUm,
  doplnTabulkuPostup,
  prectiUdajUm,
  radekZVstupu,
  rozpoznejPostup,
  slozenaPostup,
  texUdaj,
  trojclenkaPostup,
  udajZVstupu,
  type Druh,
  type GrafZadani,
  type ReseniUm,
} from '../lib/umernost';
import { texR, type R } from '../lib/mocniny-deseti';

type Rezim = 'troj' | 'slozena' | 'tabulka';
type DruhTab = Druh | 'poznat';

const NAZVY: Record<Rezim, string> = {
  troj: 'Trojčlenka',
  slozena: 'Složená trojčlenka',
  tabulka: 'Tabulka úměrnosti',
};

const UKAZKY_TROJ: { druh: Druh; a1: string; b1: string; a2: string }[] = [
  { druh: 'prima', a1: '5 praček', b1: '260 kg', a2: '7 praček' },
  { druh: 'neprima', a1: '2 potůčky', b1: '3 dny', a2: '5 potůčků' },
  { druh: 'prima', a1: '3 h', b1: '240 km', a2: '7 h' },
  { druh: 'neprima', a1: '40 lidí', b1: '3 dny', a2: '120 lidí' },
];
const UKAZKY_SLOZENA: { r1: [string, string, string]; r2: [string, string]; druhy: [Druh, Druh] }[] = [
  { r1: ['2 kombajny', '4 h', '12 ha'], r2: ['3 kombajny', '7 h'], druhy: ['prima', 'prima'] },
  { r1: ['5 dělníků', '5 dní', '20000 Kč'], r2: ['8 dělníků', '8 dní'], druhy: ['prima', 'prima'] },
  { r1: ['6 dělníků', '8 h denně', '10 dní'], r2: ['4 dělníci', '6 h denně'], druhy: ['neprima', 'neprima'] },
];
const UKAZKY_TAB: { druh: DruhTab; x: string; y: string }[] = [
  { druh: 'prima', x: '0,5; 2; 3,5; 5; 10', y: '12; ?; ?; 120; ?' },
  { druh: 'neprima', x: '1; 2; 3; 4; 5', y: '?; 3; ?; ?; ?' },
  { druh: 'poznat', x: '1; 2; 3; 4; 6', y: '24; 12; 8; 6; 4' },
  { druh: 'poznat', x: '1; 2; 4', y: '90; 120; 180' },
];

const num = (x: R) => Number(x.c) / Number(x.j);
/** Pěkné maximum osy a krok mřížky (1, 2, 5 · 10ⁿ). */
function osa(max: number): { max: number; krok: number } {
  const hrube = max / 6;
  const rad = 10 ** Math.floor(Math.log10(hrube));
  const krok = [1, 2, 5, 10].map((m) => m * rad).find((k) => k >= hrube)!;
  return { max: Math.ceil(max / krok) * krok, krok };
}

/** Kalkulačka k tématu 2.46: trojčlenka, složená trojčlenka, doplnění a rozpoznání tabulky. */
export default function KalkulackaUmernost() {
  const [rezim, setRezim] = useState<Rezim>('troj');
  const [druh, setDruh] = useState<Druh>('prima');
  const [a1, setA1] = useState('5 praček');
  const [b1, setB1] = useState('260 kg');
  const [a2, setA2] = useState('7 praček');
  const [r1, setR1] = useState<[string, string, string]>(['2 kombajny', '4 h', '12 ha']);
  const [r2, setR2] = useState<[string, string]>(['3 kombajny', '7 h']);
  const [druhy, setDruhy] = useState<[Druh, Druh]>(['prima', 'prima']);
  const [druhTab, setDruhTab] = useState<DruhTab>('prima');
  const [tx, setTx] = useState('0,5; 2; 3,5; 5; 10');
  const [ty, setTy] = useState('12; ?; ?; 120; ?');
  const [vysl, setVysl] = useState<ReseniUm | null>(null);
  const [graf, setGraf] = useState<GrafZadani | null>(null);
  const [chyba, setChyba] = useState('');

  type Stav = { rezim: Rezim; druh: Druh; a1: string; b1: string; a2: string; r1: [string, string, string]; r2: [string, string]; druhy: [Druh, Druh]; druhTab: DruhTab; tx: string; ty: string };
  function spocitej(s: Partial<Stav> = {}) {
    const v: Stav = { rezim, druh, a1, b1, a2, r1, r2, druhy, druhTab, tx, ty, ...s };
    setVysl(null);
    setGraf(null);
    try {
      if (v.rezim === 'troj') {
        setVysl(trojclenkaPostup({ druh: v.druh, a1: udajZVstupu(v.a1), b1: udajZVstupu(v.b1), a2: udajZVstupu(v.a2) }));
      } else if (v.rezim === 'slozena') {
        const [x1, y1, z1] = v.r1.map((t) => udajZVstupu(t));
        const [x2, y2] = v.r2.map((t) => udajZVstupu(t));
        setVysl(slozenaPostup({ a1: x1, b1: y1, c1: z1, a2: x2, b2: y2, druhy: v.druhy }));
      } else {
        const xs = radekZVstupu(v.tx);
        const ys = radekZVstupu(v.ty);
        let res: ReseniUm;
        if (v.druhTab === 'poznat') {
          if ([...xs, ...ys].some((x) => !x)) throw new ChybaUm('Když chceš úměrnost poznat, vyplň celou tabulku. Když má tabulka mezery, vyber, jestli je úměrnost přímá, nebo nepřímá.');
          res = rozpoznejPostup(xs as R[], ys as R[]);
        } else res = doplnTabulkuPostup(xs, ys, v.druhTab);
        setVysl(res);
        if (res.tabulka && res.koef && res.druh && res.druh !== 'zadna' && res.tabulka.xs.length <= 12) {
          const X = osa(Math.max(...res.tabulka.xs.map(num)));
          const Y = osa(Math.max(...res.tabulka.ys.map(num)));
          setGraf({ druh: res.druh, k: num(res.koef), xMax: X.max, yMax: Y.max, krokX: X.krok, krokY: Y.krok, body: res.tabulka.xs.map((x, i) => [num(x), num(res.tabulka!.ys[i])]), cara: true });
        }
      }
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaUm ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }

  const spatne = <span class="spatny-zapis">?</span>;
  const nahledUdaje = (t: string) => {
    if (!t.trim()) return null;
    const u = prectiUdajUm(t);
    return u ? <Tex t={texUdaj(u)} /> : spatne;
  };
  const nahledRadku = (t: string) => {
    if (!t.trim()) return null;
    try {
      return <Tex t={radekZVstupu(t).map((x) => (x ? texR(x) : '?')).join(';\\; ')} />;
    } catch {
      return spatne;
    }
  };

  const pole = (id: string, label: string, hodnota: string, set: (v: string) => void, nahled: (t: string) => unknown) => (
    <div class="ku-pole">
      <label for={id}>{label}</label>
      <input id={id} class="input" value={hodnota} onInput={(e) => set((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
      <div class="nahled">{nahled(hodnota) as never}</div>
    </div>
  );

  const volbaDruhu = (stitek: string, hodnota: string, nastav: (d: Druh) => void, sPoznat = false) => (
    <div class="ku-volba" role="group" aria-label={stitek}>
      <span class="ku-stitek">{stitek}</span>
      {(sPoznat ? (['prima', 'neprima', 'poznat'] as const) : (['prima', 'neprima'] as const)).map((d) => (
        <button key={d} type="button" class="chip ku-chip" aria-pressed={hodnota === d} onClick={() => nastav(d as Druh)}>
          {{ prima: 'přímá', neprima: 'nepřímá', poznat: 'rozpoznej' }[d]}
        </button>
      ))}
    </div>
  );

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>{NAZVY[rezim]}</h3>
        </div>
        <div class="seg" role="group" aria-label="Co počítat">
          {(['troj', 'slozena', 'tabulka'] as Rezim[]).map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={rezim === r}
              onClick={() => {
                setRezim(r);
                setVysl(null);
                setGraf(null);
                setChyba('');
              }}
            >
              {{ troj: 'Trojčlenka', slozena: 'Složená', tabulka: 'Tabulka' }[r]}
            </button>
          ))}
        </div>
      </div>
      <form
        class="ku-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        {rezim === 'troj' && (
          <>
            {volbaDruhu('úměrnost', druh, setDruh)}
            <div class="ku-radek">
              {pole('ku-a1', '1. řádek vlevo', a1, setA1, nahledUdaje)}
              {pole('ku-b1', '1. řádek vpravo', b1, setB1, nahledUdaje)}
            </div>
            <div class="ku-radek">
              {pole('ku-a2', '2. řádek vlevo', a2, setA2, nahledUdaje)}
              <div class="ku-pole ku-x">
                <span class="ku-label">2. řádek vpravo</span>
                <div class="ku-hledam">x (hledám)</div>
              </div>
            </div>
          </>
        )}
        {rezim === 'slozena' && (
          <>
            <div class="ku-radek">
              {pole('ku-s11', '1. veličina', r1[0], (v) => setR1([v, r1[1], r1[2]]), nahledUdaje)}
              {pole('ku-s12', '2. veličina', r1[1], (v) => setR1([r1[0], v, r1[2]]), nahledUdaje)}
              {pole('ku-s13', 'hledaná veličina', r1[2], (v) => setR1([r1[0], r1[1], v]), nahledUdaje)}
            </div>
            <div class="ku-radek">
              {pole('ku-s21', '1. veličina potom', r2[0], (v) => setR2([v, r2[1]]), nahledUdaje)}
              {pole('ku-s22', '2. veličina potom', r2[1], (v) => setR2([r2[0], v]), nahledUdaje)}
              <div class="ku-pole ku-x">
                <span class="ku-label">hledaná potom</span>
                <div class="ku-hledam">x (hledám)</div>
              </div>
            </div>
            {volbaDruhu('hledaná a 1. veličina', druhy[0], (d) => setDruhy([d, druhy[1]]))}
            {volbaDruhu('hledaná a 2. veličina', druhy[1], (d) => setDruhy([druhy[0], d]))}
          </>
        )}
        {rezim === 'tabulka' && (
          <>
            {volbaDruhu('úměrnost', druhTab, (d) => setDruhTab(d), true)}
            {pole('ku-tx', 'Řádek x', tx, setTx, nahledRadku)}
            {pole('ku-ty', 'Řádek y', ty, setTy, nahledRadku)}
          </>
        )}
        <button class="btn btn-primary ku-btn" type="submit">
          Spočítat
        </button>
      </form>
      <p class="napoveda-vstupu">
        {rezim === 'troj' && (
          <>
            Do políčka napiš číslo a za něj jednotku nebo slovo: <code>5 praček</code>, <code>260 kg</code>, <code>2,5 h</code>. Vlevo jsou údaje, které znáš v obou řádcích, vpravo nahoře známý údaj, vpravo dole se hledá x.
          </>
        )}
        {rezim === 'slozena' && <>Ve druhém řádku vyplň obě veličiny, které se změnily (nebo zůstaly stejné). Pak vyber, jestli hledaná veličina závisí na každé z nich přímo, nebo nepřímo.</>}
        {rezim === 'tabulka' && (
          <>
            Hodnoty odděl středníkem: <code>1; 2; ?; 4</code>. Chybějící hodnotu označ otazníkem. Úplnou tabulku kalkulačka umí i rozpoznat.
          </>
        )}
      </p>
      <div class="ku-ukazky" role="group" aria-label="Ukázkové příklady">
        {rezim === 'troj' &&
          UKAZKY_TROJ.map((u) => (
            <button
              key={u.a1 + u.b1}
              type="button"
              class="chip ku-ukazka"
              onClick={() => {
                setDruh(u.druh);
                setA1(u.a1);
                setB1(u.b1);
                setA2(u.a2);
                spocitej({ druh: u.druh, a1: u.a1, b1: u.b1, a2: u.a2 });
              }}
            >
              {u.a1} … {u.b1}, {u.a2} … ?
            </button>
          ))}
        {rezim === 'slozena' &&
          UKAZKY_SLOZENA.map((u) => (
            <button
              key={u.r1.join()}
              type="button"
              class="chip ku-ukazka"
              onClick={() => {
                setR1(u.r1);
                setR2(u.r2);
                setDruhy(u.druhy);
                spocitej({ r1: u.r1, r2: u.r2, druhy: u.druhy });
              }}
            >
              {u.r1.join(', ')} → {u.r2.join(', ')}, ?
            </button>
          ))}
        {rezim === 'tabulka' &&
          UKAZKY_TAB.map((u) => (
            <button
              key={u.x + u.y}
              type="button"
              class="chip ku-ukazka"
              onClick={() => {
                setDruhTab(u.druh);
                setTx(u.x);
                setTy(u.y);
                spocitej({ druhTab: u.druh, tx: u.x, ty: u.y });
              }}
            >
              x: {u.x} | y: {u.y}
            </button>
          ))}
      </div>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          <TextSMat text={chyba} />
        </div>
      )}
      {vysl && (
        <div class="kalk-vysledek" aria-live="polite">
          {graf && <GrafUmernosti g={graf} />}
          <Postup reseni={vysl} />
        </div>
      )}
      <style>{`
        .ku-form { display: flex; flex-direction: column; gap: 8px; }
        .ku-radek { display: flex; flex-wrap: wrap; gap: 12px; }
        .ku-pole { flex: 1 1 140px; min-width: 0; }
        .ku-pole label, .ku-label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .ku-hledam { min-height: 44px; display: flex; align-items: center; padding: 0 12px; border: 1px dashed var(--line-strong); border-radius: var(--radius-sm); color: var(--ink-3); font-style: italic; }
        .ku-volba { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
        .ku-stitek { font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-right: 4px; }
        .ku-chip, .ku-ukazka { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; min-width: 44px; }
        .ku-chip[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); font-weight: 700; }
        .ku-btn { align-self: flex-start; }
        .ku-ukazky { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
        .ku-ukazka { max-width: 100%; white-space: normal; text-align: left; }
        .kalk-vysledek { margin-top: 16px; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
        @media (max-width: 640px) {
          .ku-pole { flex-basis: 100%; }
        }
      `}</style>
    </div>
  );
}
