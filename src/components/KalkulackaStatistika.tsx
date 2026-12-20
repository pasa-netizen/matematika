import { useState } from 'preact/hooks';
import Postup from './Postup';
import TextSMat from './TextSMat';
import Diagram from './Diagram';
import {
  ChybaS,
  chybejiciPostup,
  medianPostup,
  medianTabulkaPostup,
  modusPostup,
  prectiCisla,
  prumerPostup,
  rozpetiPostup,
  tabulkaHodnot,
  teckovy,
  vazenyPostup,
  type ReseniS,
} from '../lib/statistika';
import type { DiagramZadani } from '../lib/grafy';

type Rezim = 'data' | 'tabulka' | 'chybejici' | 'slova';

const REZIMY: Record<'prumer' | 'median', [Rezim, string][]> = {
  prumer: [
    ['data', 'Průměr čísel'],
    ['tabulka', 'Z tabulky četností'],
    ['chybejici', 'Chybějící hodnota'],
  ],
  median: [
    ['data', 'Seznam čísel'],
    ['tabulka', 'Z tabulky četností'],
    ['slova', 'Modus slov'],
  ],
};

const POPISY: Record<'prumer' | 'median', Record<Rezim, string>> = {
  prumer: {
    data: 'Napiš čísla oddělená středníkem nebo mezerou. Kalkulačka je sečte, vydělí jejich počtem a zkontroluje, že průměr leží mezi nejmenší a největší hodnotou.',
    tabulka: 'Napiš dvojice „hodnota četnost“ oddělené středníkem, třeba známky: „1 5; 2 8; 3 4“ znamená pět jedniček, osm dvojek a čtyři trojky.',
    chybejici: 'Napiš známé hodnoty, celkový počet hodnot a jaký má být průměr. Kalkulačka dopočítá chybějící hodnotu.',
    slova: '',
  },
  median: {
    data: 'Napiš čísla oddělená středníkem nebo mezerou. Kalkulačka spočítá průměr, medián, modus a rozpětí a nakreslí tečkový diagram.',
    tabulka: 'Napiš dvojice „hodnota četnost“ oddělené středníkem, třeba velikosti bot: „37 4; 38 6; 39 3“. Kalkulačka spočítá průměr, medián i modus.',
    chybejici: '',
    slova: 'Napiš odpovědi oddělené čárkou, třeba „modrá, zelená, modrá“. U slov jde spočítat jen modus.',
  },
};

/** Dvojice „hodnota četnost“ oddělené středníkem. */
function prectiTabulku(s: string): { hodnoty: number[]; cetnosti: number[] } {
  const casti = s.split(/[;\n]/).map((x) => x.trim()).filter(Boolean);
  if (!casti.length) throw new ChybaS('Napiš aspoň jednu dvojici „hodnota četnost“.');
  const hodnoty: number[] = [];
  const cetnosti: number[] = [];
  for (const c of casti) {
    const m = c.replace(/[−–]/g, '-').match(/^(-?\d+(?:[,.]\d+)?)\s*[:×x*]?\s+(\d+)$|^(-?\d+(?:[,.]\d+)?)\s*[:×x*]\s*(\d+)$/);
    if (!m) throw new ChybaS(`„${c}“: napiš hodnotu a za mezeru její četnost (celé číslo), třeba „2 8“.`);
    const h = Number((m[1] ?? m[3]).replace(',', '.'));
    if (hodnoty.includes(h)) throw new ChybaS(`Hodnota ${c.split(/\s/)[0]} je v tabulce dvakrát.`);
    hodnoty.push(h);
    cetnosti.push(Number(m[2] ?? m[4]));
  }
  const poradi = hodnoty.map((_, i) => i).sort((a, b) => hodnoty[a] - hodnoty[b]);
  return { hodnoty: poradi.map((i) => hodnoty[i]), cetnosti: poradi.map((i) => cetnosti[i]) };
}

/** Kalkulačka s postupem k tématům 2.41 (průměr) a 2.42 (medián, modus, rozpětí). */
export default function KalkulackaStatistika({ tema = 'prumer' }: { tema?: 'prumer' | 'median' }) {
  const [rezim, setRezim] = useState<Rezim>('data');
  const [data, setData] = useState(tema === 'prumer' ? '15; 19; 20; 0; 36' : '3; 4; 4; 5; 104');
  const [tabulka, setTabulka] = useState(tema === 'prumer' ? '1 5; 2 8; 3 4; 4 2; 5 1' : '36 3; 37 5; 38 6; 39 4; 40 2');
  const [zname, setZname] = useState('2; 4; 1; 3');
  const [cil, setCil] = useState('3');
  const [pocet, setPocet] = useState('5');
  const [slova, setSlova] = useState('jablko, pomeranč, hruška, pomeranč, jablko, jablko, hruška');
  const [vysl, setVysl] = useState<{ nadpis: string; r: ReseniS; d?: DiagramZadani }[] | null>(null);
  const [chyba, setChyba] = useState('');

  function spocitej() {
    setVysl(null);
    try {
      if (rezim === 'data') {
        const d = prectiCisla(data);
        if (tema === 'prumer') setVysl([{ nadpis: '', r: prumerPostup(d) }]);
        else
          setVysl([
            { nadpis: 'Tečkový diagram', r: { kroky: [], zadaniTex: '', zaverTex: '' }, d: teckovy(d, { prumer: true, median: true }) },
            { nadpis: 'Aritmetický průměr', r: prumerPostup(d) },
            { nadpis: 'Medián', r: medianPostup(d) },
            { nadpis: 'Modus', r: modusPostup(d) },
            { nadpis: 'Rozpětí', r: rozpetiPostup(d) },
          ]);
      } else if (rezim === 'tabulka') {
        const t = prectiTabulku(tabulka);
        const d = tabulkaHodnot('hodnota', t.hodnoty, t.cetnosti);
        const vse = t.hodnoty.flatMap((h, i) => Array<number>(t.cetnosti[i]).fill(h));
        if (tema === 'prumer') setVysl([{ nadpis: '', r: vazenyPostup(t.hodnoty, t.cetnosti), d }]);
        else
          setVysl([
            { nadpis: 'Aritmetický průměr', r: vazenyPostup(t.hodnoty, t.cetnosti), d },
            { nadpis: 'Medián', r: medianTabulkaPostup(t.hodnoty, t.cetnosti) },
            { nadpis: 'Modus', r: modusPostup(vse) },
          ]);
      } else if (rezim === 'chybejici') {
        const z = prectiCisla(zname);
        const p = prectiCisla(cil);
        const n = prectiCisla(pocet);
        if (p.length !== 1 || n.length !== 1) throw new ChybaS('Průměr a počet hodnot jsou jedno číslo.');
        if (!Number.isInteger(n[0]) || n[0] < 2) throw new ChybaS('Počet všech hodnot musí být celé číslo, aspoň 2.');
        setVysl([{ nadpis: '', r: chybejiciPostup(z, p[0], n[0]) }]);
      } else {
        const sl = slova.split(/[,;\n]/).map((x) => x.trim()).filter(Boolean);
        if (!sl.length) throw new ChybaS('Napiš aspoň jedno slovo.');
        setVysl([{ nadpis: '', r: modusPostup(sl) }]);
      }
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaS ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }

  const pole = (id: string, popis: string, hodnota: string, nastav: (v: string) => void, male = false) => (
    <div class={`kst-pole${male ? ' kst-male' : ''}`}>
      <label for={id}>{popis}</label>
      <input id={id} class="input" value={hodnota} onInput={(e) => nastav((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} inputMode={male ? 'decimal' : undefined} />
    </div>
  );

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>{tema === 'prumer' ? 'Aritmetický průměr' : 'Průměr, medián, modus a rozpětí'}</h3>
        </div>
      </div>
      <div class="seg kst-seg" role="group" aria-label="Co počítat">
        {REZIMY[tema].map(([k, text]) => (
          <button
            key={k}
            type="button"
            aria-pressed={rezim === k}
            onClick={() => {
              setRezim(k);
              setVysl(null);
              setChyba('');
            }}
          >
            {text}
          </button>
        ))}
      </div>
      <p class="kst-popis">{POPISY[tema][rezim]}</p>
      <form
        class="kst-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        {rezim === 'data' && pole('kst-data', 'Čísla', data, setData)}
        {rezim === 'tabulka' && pole('kst-tab', 'Hodnoty a četnosti', tabulka, setTabulka)}
        {rezim === 'chybejici' && (
          <>
            {pole('kst-zname', 'Známé hodnoty', zname, setZname)}
            {pole('kst-pocet', 'Počet všech hodnot', pocet, setPocet, true)}
            {pole('kst-cil', 'Průměr', cil, setCil, true)}
          </>
        )}
        {rezim === 'slova' && pole('kst-slova', 'Odpovědi', slova, setSlova)}
        <button class="btn btn-primary" type="submit">
          Spočítat
        </button>
      </form>
      <p class="napoveda-vstupu">
        {rezim === 'slova' ? (
          <>
            Slova odděluj čárkou: <code>modrá, zelená, modrá</code>.
          </>
        ) : rezim === 'tabulka' ? (
          <>
            Dvojice odděluj středníkem, hodnotu a četnost mezerou: <code>1 5; 2 8; 3 4</code>.
          </>
        ) : (
          <>
            Čísla odděluj středníkem nebo mezerou, desetinnou čárku piš čárkou: <code>2,5; 3; 4,75</code>.
          </>
        )}
      </p>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          <TextSMat text={chyba} />
        </div>
      )}
      {vysl && (
        <div class="kalk-vysledek" aria-live="polite">
          {vysl.map((v, i) => (
            <div key={i} class="kst-cast">
              {v.nadpis && <p class="reseni-nadpis">{v.nadpis}</p>}
              {v.d && <Diagram d={v.d} />}
              {v.r.kroky.length > 0 && <Postup reseni={v.r} />}
            </div>
          ))}
        </div>
      )}
      <style>{`
        .kst-popis { margin: 10px 0; color: var(--ink-2); }
        .kst-form { display: flex; flex-wrap: wrap; gap: 10px 12px; align-items: flex-end; }
        .kst-pole { flex: 1 1 240px; min-width: 0; }
        .kst-male { flex: 1 1 120px; }
        .kst-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; overflow-wrap: anywhere; }
        .seg.kst-seg { max-width: 100%; }
        @media (max-width: 560px) { .seg.kst-seg { display: grid; grid-template-columns: 1fr; } }
        .kst-cast + .kst-cast { margin-top: 18px; padding-top: 12px; border-top: 1px solid var(--line); }
        .reseni-nadpis { font-weight: 600; margin-bottom: 6px; }
        .kalk-vysledek { margin-top: 16px; }
      `}</style>
    </div>
  );
}
