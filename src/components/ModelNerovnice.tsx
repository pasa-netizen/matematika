import { useState } from 'preact/hooks';
import Tex from './Tex';
import OsaNerovnice from './OsaNerovnice';
import { platiZn, prectiNerovnici, resNerovnici, TEX_ZN, texInterval, texNerovnice, type Nerovnice } from '../lib/nerovnice';
import { hodnotaV } from '../lib/vyrazy';
import { qZ, texCislo } from '../lib/rovnice';
import { zl, type Zlomek } from '../lib/zlomky';

type Rezim = 'pokus' | 'nasobeni';

const NAZVY: Record<Rezim, string> = {
  pokus: 'Pokus: která čísla nerovnici splní?',
  nasobeni: 'Proč se při násobení záporným číslem obrací znak',
};

const NEROVNICE = ['2x - 1 < 5', '3 - x >= 1', 'x/2 + 1 <= 3', '-2x + 4 > x - 5', '2(x + 1) >= 3x - 1'];

/** Dvojice čísel a < b pro násobení. */
const DVOJICE: [number, number][] = [
  [1, 3],
  [-2, 1],
  [-3, -1],
  [0, 2],
];

/**
 * Interaktivní model k tématu 2.54. Pokus: žák posouvá číslo x po ose, model dosadí do levé a pravé
 * strany a vyzkoušená čísla obarví (splní / nesplní); nakonec ukáže celé řešení (RVP ZV, Na cestě:
 * „Řeší lineární nerovnici a znázorní řešení na číselné ose.“, experimentem). Násobení: dvě čísla
 * a < b se vynásobí stejným číslem k; pro k < 0 se jejich pořadí na ose obrátí, a proto se obrací
 * i znak nerovnosti (FEL ČVUT, Wikipedie: −2x > −1 · (−1) → 2x < 1).
 */
export default function ModelNerovnice({ vychozi = 'pokus' }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi);
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{NAZVY[rezim]}</h3>
        </div>
        <div class="seg" role="group" aria-label="Model">
          <button type="button" aria-pressed={rezim === 'pokus'} onClick={() => setRezim('pokus')}>
            Pokus
          </button>
          <button type="button" aria-pressed={rezim === 'nasobeni'} onClick={() => setRezim('nasobeni')}>
            Násobení
          </button>
        </div>
      </div>
      {rezim === 'pokus' ? <Pokus /> : <Nasobeni />}
      <style>{`
        .mn-volby { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 4px 0 6px; }
        .mn-chip { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; min-width: 44px; }
        .mn-chip[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); font-weight: 700; }
        .mn-posuvnik { display: grid; grid-template-columns: auto 1fr auto; gap: 6px 10px; align-items: center; max-width: 440px; margin: 0 auto 8px; }
        .mn-posuvnik label { font-weight: 600; color: var(--ink-2); font-size: .9rem; }
        .mn-posuvnik input[type=range] { width: 100%; min-width: 0; }
        .mn-hodnota { font-weight: 700; font-variant-numeric: tabular-nums; min-width: 3.5em; text-align: right; }
        .mn-zapis { text-align: center; font-size: 1.05rem; margin: 6px 0; overflow-x: auto; overflow-y: hidden; }
        .mn-tlacitka { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 4px 0 8px; }
        .mn-tlacitka button { min-height: 40px; }
        .mn-komentar { margin: 8px 0 0; color: var(--ink-2); }
        .mn-ok { color: var(--ok); font-weight: 700; }
        .mn-ne { color: var(--bad); font-weight: 700; }
        .mn-osa-nadpis { text-align: center; margin: 8px 0 0; font-weight: 600; color: var(--ink-2); font-size: .9rem; }
      `}</style>
    </div>
  );
}

const hod = (N: Nerovnice, v: Zlomek) => {
  const h = { [N.x]: qZ(v) };
  return { L: hodnotaV(N.l, h), P: hodnotaV(N.p, h) };
};
const zDes = (v: number) => zl(Math.round(v * 2), 2);

function Pokus() {
  const [i, setI] = useState(0);
  const [x, setX] = useState(0);
  const [zkousene, setZkousene] = useState<number[]>([]);
  const [ukaz, setUkaz] = useState(false);
  const N = prectiNerovnice(NEROVNICE[i]);
  const v = zDes(x);
  const { L, P } = hod(N, v);
  const ok = platiZn(L, N.znak, P);
  const r = resNerovnici(N);
  const vyber = (k: number) => {
    setI(k);
    setX(0);
    setZkousene([]);
    setUkaz(false);
  };
  const zkus = (nove: number) => {
    setX(nove);
    setZkousene((z) => (z.includes(nove) ? z : [...z, nove]));
  };
  const body = zkousene.map((t) => {
    const h = hod(N, zDes(t));
    return { v: t, barva: platiZn(h.L, N.znak, h.P) ? 'var(--ok)' : 'var(--bad)' };
  });
  return (
    <>
      <div class="mn-volby" role="group" aria-label="Nerovnice">
        {NEROVNICE.map((z, k) => (
          <button key={z} type="button" class="chip mn-chip" aria-pressed={i === k} onClick={() => vyber(k)}>
            <Tex t={texNerovnice(prectiNerovnice(z))} />
          </button>
        ))}
      </div>
      <div class="mn-posuvnik">
        <label for="mn-x">
          <Tex t={`${N.x} =`} />
        </label>
        <input id="mn-x" type="range" min={-8} max={8} step={0.5} value={x} onInput={(e) => zkus(Number((e.target as HTMLInputElement).value))} />
        <span class="mn-hodnota">{String(x).replace('.', ',').replace('-', '−')}</span>
      </div>
      <OsaNerovnice
        od={-8}
        do={8}
        m={ukaz ? r.mnozina : undefined}
        body={[...body, { v: x, barva: 'var(--ink)', text: `x` }]}
        popis={`Číselná osa od −8 do 8. Zkoušené číslo je ${x}. Zeleně čísla, která nerovnici splní, červeně ta, která ne.${ukaz ? ' Vyznačené je celé řešení.' : ''}`}
      />
      <div class="mn-zapis" aria-live="polite">
        <Tex t={`L = ${texCislo(L, true)},\\quad P = ${texCislo(P, true)}`} />{' '}
        {ok ? (
          <span class="mn-ok">
            ✓ <Tex t={`${texCislo(L, true)} ${TEX_ZN[N.znak]} ${texCislo(P, true)}`} /> platí
          </span>
        ) : (
          <span class="mn-ne">
            ✗ <Tex t={`${texCislo(L, true)} ${TEX_ZN[N.znak]} ${texCislo(P, true)}`} /> neplatí
          </span>
        )}
      </div>
      <div class="mn-tlacitka">
        <button type="button" class="btn btn-ghost" onClick={() => setUkaz(!ukaz)} aria-expanded={ukaz}>
          {ukaz ? 'Skrýt řešení' : 'Ukázat celé řešení'}
        </button>
      </div>
      <p class="mn-komentar">
        {ukaz ? (
          <>
            Řešením jsou všechna čísla <Tex t={r.zaverTex.split(',\\quad')[0]} />, intervalem <Tex t={texInterval(r.mnozina)} />. Hraniční číslo najdeš tam, kde se levá a pravá strana rovnají. {N.znak === '<' || N.znak === '>' ? 'Nerovnost je ostrá, a tak hranice do řešení nepatří: kolečko je prázdné.' : 'Nerovnost připouští rovnost, a tak hranice do řešení patří: kolečko je plné.'}
          </>
        ) : (
          'Posouvej x a sleduj, kdy nerovnost platí. Zelené body nerovnici splní, červené ne. Kde je přechod mezi zelenou a červenou?'
        )}
      </p>
    </>
  );
}

const prectiNerovnice = (z: string) => prectiNerovnici(z);

function Nasobeni() {
  const [d, setD] = useState(0);
  const [k, setK] = useState(-2);
  const [a, b] = DVOJICE[d];
  const ka = a * k;
  const kb = b * k;
  const vztah = ka < kb ? '<' : ka > kb ? '>' : '=';
  const t = (n: number) => (n < 0 ? `−${-n}` : String(n));
  const kTex = k < 0 ? `(${k})` : String(k);
  return (
    <>
      <div class="mn-volby" role="group" aria-label="Čísla">
        {DVOJICE.map(([p, q], i) => (
          <button key={i} type="button" class="chip mn-chip" aria-pressed={d === i} onClick={() => setD(i)}>
            <Tex t={`${p} < ${q}`} />
          </button>
        ))}
      </div>
      <div class="mn-posuvnik">
        <label for="mn-k">násob číslem</label>
        <input id="mn-k" type="range" min={-3} max={3} step={1} value={k} onInput={(e) => setK(Number((e.target as HTMLInputElement).value))} />
        <span class="mn-hodnota">{t(k)}</span>
      </div>
      <p class="mn-osa-nadpis">Původní čísla</p>
      <OsaNerovnice
        od={-9}
        do={9}
        body={[
          { v: a, barva: 'var(--frac-a)', text: t(a) },
          { v: b, barva: 'var(--frac-b)', text: t(b) },
        ]}
        popis={`Číselná osa, čísla ${a} a ${b}. Číslo ${a} je vlevo, je menší.`}
      />
      <p class="mn-osa-nadpis">Po vynásobení číslem {t(k)}</p>
      <OsaNerovnice
        od={-9}
        do={9}
        body={[
          { v: ka, barva: 'var(--frac-a)', text: t(ka) },
          { v: kb, barva: 'var(--frac-b)', text: t(kb) },
        ]}
        popis={`Číselná osa po vynásobení číslem ${k}: čísla ${ka} a ${kb}.`}
      />
      <div class="mn-zapis" aria-live="polite">
        <Tex t={`\\begin{aligned} ${a} &< ${b} \\quad \\big|\\; \\cdot ${kTex} \\\\ ${ka} &${vztah} ${kb} \\end{aligned}`} />
      </div>
      <p class="mn-komentar">
        {k > 0
          ? 'Kladné číslo jen natáhne vzdálenosti od nuly. Pořadí čísel zůstane: menší je pořád vlevo, a tak znak nerovnosti zůstane.'
          : k < 0
            ? 'Záporné číslo převrátí čísla na druhou stranu od nuly jako v zrcadle. Co bylo vlevo, je teď vpravo: pořadí se obrátí, a proto se obrátí i znak nerovnosti.'
            : `Nulou násobit nesmíš: obě strany by se změnily na nulu. Z pravdivé nerovnosti ${t(a)} < ${t(b)} by vzniklo 0 < 0, a to neplatí. Proto se nerovnice násobí jen nenulovým číslem.`}
      </p>
    </>
  );
}
