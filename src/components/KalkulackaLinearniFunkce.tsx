import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import TextSMat from './TextSMat';
import {
  dvaBodyPostup,
  hodnotaPostup,
  hodnotaXPostup,
  naGrafuPostup,
  nahledPredpis,
  prectiPredpis,
  prusecikDvouPostup,
  rozborPostup,
  tabulkaPostup,
  type MetodaDvou,
} from '../lib/linearni-funkce';
import { prectiDvojici } from '../lib/soustavy';
import { precti, type Zlomek } from '../lib/zlomky';
import { ChybaM } from '../lib/mnohocleny';
import { ChybaV } from '../lib/vyrazy';
import { ChybaP } from '../lib/poradi';
import type { ReseniZobrazeni } from '../lib/priklad';

type Rezim = 'rozbor' | 'tabulka' | 'body' | 'hodnota' | 'bod' | 'dve';

const REZIMY: [Rezim, string][] = [
  ['rozbor', 'Rozbor a graf'],
  ['tabulka', 'Tabulka'],
  ['body', 'Dva body'],
  ['hodnota', 'Hodnota'],
  ['bod', 'Bod na grafu'],
  ['dve', 'Dva grafy'],
];

const POPISY: Record<Rezim, string> = {
  rozbor: 'Zadej předpis. Kalkulačka ho upraví na tvar y = kx + q, určí směrnici a absolutní člen, rozhodne, jestli je funkce rostoucí, klesající, nebo konstantní a jestli je to přímá úměrnost, spočítá průsečíky s osami a nakreslí graf.',
  tabulka: 'Zadej předpis a čísla x oddělená středníkem. Kalkulačka dopočítá y, sestaví tabulku a nakreslí body grafu.',
  body: 'Zadej dva body, kterými graf prochází. Kalkulačka najde předpis lineární funkce, buď přes směrnici (změna y : změna x), nebo soustavou rovnic.',
  hodnota: 'Zadej předpis a číslo. Kalkulačka spočítá y pro dané x, nebo najde x, pro které má funkce danou hodnotu y.',
  bod: 'Zadej předpis a bod. Kalkulačka dosazením zjistí, jestli bod leží na grafu.',
  dve: 'Zadej dva předpisy. Kalkulačka najde průsečík jejich grafů: bod, ve kterém mají obě funkce stejnou hodnotu.',
};

const UKAZKY: Partial<Record<Rezim, string[]>> = {
  rozbor: ['y = 2x - 3', 'y = 3 - 2(x + 1)', 'y = -x/2 + 2', 'y = 1,8x + 32', 'y = 0,5x', 'y = 4'],
  tabulka: ['y = 2x - 3', 'y = 30x + 60', 'V = 6 + t/3'],
};

function cislo(s: string, co: string): Zlomek {
  const p = precti(s.trim().replace(/^[a-zA-Z]\s*=\s*/, ''));
  if (!p) throw new ChybaV(`${co}: čísla „${s}“ nerozumím. Piš třeba 3, -2, 2,5 nebo 2/3.`);
  return p.hodnota;
}

function bod(s: string, co: string): [Zlomek, Zlomek] {
  const r = prectiDvojici(s);
  if (!r) throw new ChybaV(`Napiš ${co}, třeba [2; 3].`);
  if ('chyba' in r || 'slovy' in r) throw new ChybaV(`${co}: piš souřadnice v hranatých závorkách oddělené středníkem, třeba [2; 3].`);
  return [r.x, r.y];
}

/** Kalkulačka k tématu 2.58: rozbor lineární funkce, tabulka, předpis ze dvou bodů, hodnota, bod na grafu, průsečík dvou grafů. */
export default function KalkulackaLinearniFunkce() {
  const [rezim, setRezim] = useState<Rezim>('rozbor');
  const [predpis, setPredpis] = useState('y = 2x - 3');
  const [predpis2, setPredpis2] = useState('y = x + 5');
  const [xs, setXs] = useState('-2; -1; 0; 1; 2');
  const [bA, setBA] = useState('[2; 3]');
  const [bB, setBB] = useState('[-1; 6]');
  const [metoda, setMetoda] = useState<MetodaDvou>('rozdil');
  const [kde, setKde] = useState<'x' | 'y'>('x');
  const [cisloH, setCisloH] = useState('4');
  const [bodT, setBodT] = useState('[3; 3]');
  const [vysl, setVysl] = useState<ReseniZobrazeni | null>(null);
  const [chyba, setChyba] = useState('');

  function spocitej(rz = rezim, pr = predpis, m = metoda, kd = kde) {
    setVysl(null);
    try {
      if (rz === 'body') {
        setVysl(dvaBodyPostup(bod(bA, 'První bod'), bod(bB, 'Druhý bod'), { metoda: m }));
      } else {
        if (!pr.trim()) throw new ChybaV('Napiš předpis funkce, třeba y = 2x - 3.');
        const f = prectiPredpis(pr);
        if (rz === 'rozbor') setVysl(rozborPostup(f));
        else if (rz === 'tabulka') {
          const cisla = xs.split(';').map((t) => t.trim()).filter(Boolean);
          if (!cisla.length) throw new ChybaV(`Napiš čísla ${f.x} oddělená středníkem, třeba -2; 0; 2.`);
          if (cisla.length > 8) throw new ChybaV('Napiš nejvýš 8 čísel.');
          setVysl(tabulkaPostup(f, cisla.map((c) => cislo(c, 'Tabulka')), { graf: true }));
        } else if (rz === 'hodnota') {
          const c = cislo(cisloH, 'Hodnota');
          setVysl(kd === 'x' ? hodnotaPostup(f, c) : hodnotaXPostup(f, c));
        } else if (rz === 'bod') {
          const [x, y] = bod(bodT, 'Bod');
          setVysl(naGrafuPostup(f, x, y));
        } else {
          if (!predpis2.trim()) throw new ChybaV('Napiš i druhý předpis, třeba y = x + 5.');
          const g = prectiPredpis(predpis2, { y: f.y });
          if (g.x !== f.x && /[a-z]/.test(predpis2.replace(/^.*=/, ''))) throw new ChybaV(`Oba předpisy mají mít stejnou proměnnou ${f.x}.`);
          setVysl(prusecikDvouPostup(f, { ...g, x: f.x }));
        }
      }
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaV || e instanceof ChybaM || e instanceof ChybaP ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }

  const nahled = rezim !== 'body' && predpis.trim() ? nahledPredpis(predpis) : null;
  const pole = (id: string, popis: string, hodnota: string, nastav: (v: string) => void, male = false) => (
    <div class={`klf-pole${male ? ' klf-male' : ''}`}>
      <label for={id}>{popis}</label>
      <input id={id} class="input" value={hodnota} onInput={(e) => nastav((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
    </div>
  );

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Lineární funkce</h3>
        </div>
      </div>
      <div class="seg klf-seg" role="group" aria-label="Co počítat">
        {REZIMY.map(([k, text]) => (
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
      <p class="klf-popis">{POPISY[rezim]}</p>
      <form
        class="klf-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        {rezim === 'body' ? (
          <>
            {pole('klf-a', 'První bod', bA, setBA, true)}
            {pole('klf-b', 'Druhý bod', bB, setBB, true)}
            <div class="klf-volba">
              <span>Metoda:</span>
              <div class="seg" role="group" aria-label="Metoda">
                {(
                  [
                    ['rozdil', 'Přes směrnici'],
                    ['soustava', 'Soustavou rovnic'],
                  ] as [MetodaDvou, string][]
                ).map(([m, text]) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={metoda === m}
                    onClick={() => {
                      setMetoda(m);
                      if (vysl) spocitej(rezim, predpis, m);
                    }}
                  >
                    {text}
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            {pole('klf-p', rezim === 'dve' ? 'První předpis' : 'Předpis funkce', predpis, setPredpis)}
            {rezim === 'dve' && pole('klf-p2', 'Druhý předpis', predpis2, setPredpis2)}
            {rezim === 'tabulka' && pole('klf-xs', 'Čísla x (oddělená středníkem)', xs, setXs)}
            {rezim === 'bod' && pole('klf-bod', 'Bod', bodT, setBodT, true)}
            {rezim === 'hodnota' && (
              <>
                <div class="klf-volba">
                  <span>Známé je:</span>
                  <div class="seg" role="group" aria-label="Známé číslo">
                    {(['x', 'y'] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        aria-pressed={kde === v}
                        onClick={() => {
                          setKde(v);
                          if (vysl) spocitej(rezim, predpis, metoda, v);
                        }}
                      >
                        {v === 'x' ? 'x (hledám y)' : 'y (hledám x)'}
                      </button>
                    ))}
                  </div>
                </div>
                {pole('klf-c', kde === 'x' ? 'x =' : 'y =', cisloH, setCisloH, true)}
              </>
            )}
            <div class="nahled klf-nahled">{predpis.trim() ? nahled ? <Tex t={nahled} /> : <span class="spatny-zapis">?</span> : null}</div>
          </>
        )}
        <button class="btn btn-primary" type="submit">
          Spočítat
        </button>
      </form>
      <p class="napoveda-vstupu">
        Předpis piš jako <code>y = 2x - 3</code>, zlomek lomítkem (<code>y = x/2 + 1</code>), desetinnou čárku čárkou nebo tečkou. Bod piš <code>[2; 3]</code>: nejdřív x, pak y.
      </p>
      {UKAZKY[rezim] && (
        <div class="klf-ukazky" role="group" aria-label="Ukázky">
          {UKAZKY[rezim]!.map((u) => (
            <button
              key={u}
              type="button"
              class="chip klf-ukazka"
              onClick={() => {
                setPredpis(u);
                if (rezim === 'tabulka' && u.startsWith('V')) setXs('0; 3; 30; 102');
                spocitej(rezim, u);
              }}
            >
              <Tex t={nahledPredpis(u) ?? u} />
            </button>
          ))}
        </div>
      )}
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          <TextSMat text={chyba} />
        </div>
      )}
      {vysl && (
        <div class="kalk-vysledek" aria-live="polite">
          <Postup reseni={vysl} />
        </div>
      )}
      <style>{`
        .klf-popis { margin: 10px 0; color: var(--ink-2); }
        .klf-form { display: flex; flex-wrap: wrap; gap: 10px 12px; align-items: flex-end; }
        .klf-pole { flex: 1 1 200px; min-width: 0; }
        .klf-male { flex: 1 1 110px; }
        .klf-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .klf-nahled { flex-basis: 100%; overflow-x: auto; }
        .klf-volba { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; flex-basis: 100%; min-width: 0; }
        .klf-volba > span { font-weight: 600; font-size: .9rem; color: var(--ink-2); }
        .klf-volba .seg { max-width: 100%; min-width: 0; }
        .seg.klf-seg { max-width: 100%; }
        @media (max-width: 640px) {
          .seg.klf-seg { display: grid; grid-auto-flow: row; grid-template-columns: repeat(2, 1fr); }
          .klf-volba > span { flex-basis: 100%; }
        }
        .klf-ukazky { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
        .klf-ukazka { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; max-width: 100%; overflow-x: auto; }
        .kalk-vysledek { margin-top: 16px; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
      `}</style>
    </div>
  );
}
