import { useState } from 'preact/hooks';
import Tex from './Tex';
import ObrazekTrojuhelnik, { Oblouk, type Meritko } from './ObrazekTrojuhelnik';
import {
  DRUHY_STRAN,
  DRUHY_UHLU,
  druhStranBodu,
  druhUhluBodu,
  nerovnostPostup,
  ortocentrum,
  polohaVTrojuhelniku,
  stredOpsane,
  stredVepsane,
  strany,
  teziste,
  uhlyBodu,
  type Bod,
  type Cara,
} from '../lib/trojuhelnik';

/**
 * Interaktivní model k tématu 2.28 (RVP ZV9-007): trojúhelník, jehož vrcholy žák posouvá
 * (myší, prstem, šipkami). Režimy: druhy podle stran a úhlů, součet úhlů 180° (rovnoběžka vrcholem
 * C a střídavé úhly), trojúhelníková nerovnost (kružítkem ze zbylých vrcholů) a výšky, těžnice,
 * osy stran a osy úhlů s průsečíky a kružnicemi. Geometrii počítá knihovna trojuhelnik.ts.
 */

type Rezim = 'druhy' | 'uhly' | 'nerovnost' | 'cary';

const REZIMY: [Rezim, string, string][] = [
  ['druhy', 'Druhy', 'Druhy trojúhelníků'],
  ['uhly', 'Součet úhlů', 'Součet vnitřních úhlů'],
  ['nerovnost', 'Nerovnost', 'Trojúhelníková nerovnost'],
  ['cary', 'Výšky a těžnice', 'Výšky, těžnice, osy a kružnice'],
];

/** Svět 0–12 × 0–8 (1 jednotka = 1 cm), obrázek 340 × 250. */
const MERITKO: Meritko = { x0: -0.55, y0: -0.75, m: 26, sirka: 340, vyska: 250 };
const MEZ: [number, number, number, number] = [0, 12.3, 0, 8.5];

const PRESETY: [string, Bod[]][] = [
  ['obecný', [[1, 1], [10, 1], [7, 6.5]]],
  ['rovnoramenný', [[2, 1], [10, 1], [6, 7]]],
  ['rovnostranný', [[2.5, 0.8], [9.5, 0.8], [6, 0.8 + 3.5 * Math.sqrt(3)]]],
  ['pravoúhlý', [[2, 1], [10, 1], [2, 6.5]]],
  ['tupoúhlý', [[1, 1], [11, 1], [3.5, 4]]],
];

const cz = (x: number, d = 1) => x.toFixed(d).replace('.', ',');
/** číslo do LaTeXu: 42{,}3 */
const czT = (x: number) => x.toFixed(1).replace('.', '{,}');

/** Zaokrouhlení tří úhlů na desetiny tak, aby jejich součet byl přesně 180,0 (metoda největšího zbytku). */
export function zaokrouhliUhly(u: number[]): number[] {
  const desetiny = u.map((x) => x * 10);
  const dolu = desetiny.map(Math.floor);
  let chybi = 1800 - dolu.reduce((a, b) => a + b, 0);
  const poradi = desetiny.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]);
  for (const [, i] of poradi) {
    if (chybi <= 0) break;
    dolu[i]++;
    chybi--;
  }
  return dolu.map((x) => x / 10);
}

function plocha(T: Bod[]) {
  return Math.abs((T[1][0] - T[0][0]) * (T[2][1] - T[0][1]) - (T[1][1] - T[0][1]) * (T[2][0] - T[0][0])) / 2;
}

/** Posouvání vrcholů po mřížce 0,5 cm v mezích obrázku; nedovolí splasknutí trojúhelníku. */
function useTrojuhelnik(vychozi: Bod[]) {
  const [T, setT] = useState<Bod[]>(vychozi);
  const tah = (i: number, p: Bod) => {
    const q: Bod = [Math.min(MEZ[1], Math.max(MEZ[0], Math.round(p[0] * 2) / 2)), Math.min(MEZ[3], Math.max(MEZ[2], Math.round(p[1] * 2) / 2))];
    if (q[0] === T[i][0] && q[1] === T[i][1]) return;
    const N = T.map((b, j) => (j === i ? q : b));
    if (plocha(N) < 1) return;
    setT(N);
  };
  return { T, setT, tah };
}

export default function ModelTrojuhelnik({ vychozi, cara }: { vychozi?: Rezim; cara?: Cara }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi ?? 'druhy');
  const nadpis = REZIMY.find((x) => x[0] === rezim)![2];
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{nadpis}</h3>
        </div>
        <div class="seg mt-hlseg" role="group" aria-label="Model">
          {REZIMY.map(([id, kratce]) => (
            <button key={id} type="button" aria-pressed={rezim === id} onClick={() => setRezim(id)}>
              {kratce}
            </button>
          ))}
        </div>
      </div>
      {rezim === 'druhy' && <Druhy />}
      {rezim === 'uhly' && <Uhly />}
      {rezim === 'nerovnost' && <Nerovnost />}
      {rezim === 'cary' && <Cary vychozi={cara} />}
      <style>{`
        .mt-hlseg { max-width: 100%; flex-wrap: wrap; }
        @media (max-width: 640px) { .mt-hlseg { grid-auto-flow: row; grid-template-columns: 1fr 1fr; } .mt-volby.seg { display: grid; grid-auto-flow: row; grid-template-columns: 1fr 1fr; } }
        .mt-volby { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-bottom: 10px; }
        .mt-obrazek { max-width: 420px; margin: 0 auto; }
        .mt-obrazek .obrazek-trojuhelnik { margin: 0 auto; }
        .mt-posuvnik { display: grid; grid-template-columns: auto 1fr auto; gap: 6px 10px; align-items: center; max-width: 440px; margin: 0 auto 8px; }
        .mt-posuvnik label { font-weight: 600; color: var(--ink-2); font-size: .9rem; }
        .mt-posuvnik input[type=range] { width: 100%; min-width: 0; }
        .mt-hodnota { font-weight: 700; font-variant-numeric: tabular-nums; min-width: 4.2em; text-align: right; }
        .mt-druhy { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 6px 0; padding: 0; list-style: none; }
        .mt-druhy li { padding: 3px 10px; border-radius: 999px; border: 1px solid var(--line); color: var(--ink-3); font-size: .9rem; }
        .mt-druhy li.mt-ted { background: var(--accent-soft); border-color: var(--accent); color: var(--ink); font-weight: 700; }
        .mt-radek { display: flex; flex-wrap: wrap; gap: 4px 10px; justify-content: center; align-items: center; margin: 4px 0; }
        .mt-radek-popis { color: var(--ink-2); font-size: .9rem; font-weight: 600; }
        .mt-rovnice { font-size: 1.05rem; text-align: center; overflow-x: auto; overflow-y: hidden; margin-top: 6px; }
        .mt-rovnice > * { display: block; margin: 4px 0; white-space: nowrap; }
        .mt-komentar { margin: 8px 0 0; color: var(--ink-2); text-align: center; }
        .mt-napoveda { margin: 4px 0 8px; color: var(--ink-3); font-size: .88rem; text-align: center; }
      `}</style>
    </div>
  );
}

function Presety({ setT }: { setT: (T: Bod[]) => void }) {
  return (
    <div class="mt-volby" role="group" aria-label="Ukázkové trojúhelníky">
      {PRESETY.map(([n, T]) => (
        <button key={n} type="button" class="btn btn-ghost" onClick={() => setT(T)}>
          {n}
        </button>
      ))}
    </div>
  );
}

const NAPOVEDA_TAHU = 'Vrcholy A, B, C posouvej myší nebo prstem. Na klávesnici: Tab vybere vrchol, šipky ho posunou.';

function Stitky({ popis, vse, ted }: { popis: string; vse: string[]; ted: string }) {
  return (
    <div class="mt-radek">
      <span class="mt-radek-popis">{popis}</span>
      <ul class="mt-druhy" aria-label={popis}>
        {vse.map((d) => (
          <li key={d} class={d === ted ? 'mt-ted' : undefined}>
            {d}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Druhy trojúhelníků

function Druhy() {
  const { T, setT, tah } = useTrojuhelnik(PRESETY[0][1]);
  const [a, b, c] = strany(T);
  const u = zaokrouhliUhly(uhlyBodu(T));
  const ds = druhStranBodu(T, 1e-9);
  const du = druhUhluBodu(T, 1e-9);
  return (
    <>
      <p class="mt-napoveda">{NAPOVEDA_TAHU}</p>
      <div class="mt-obrazek">
        <ObrazekTrojuhelnik
          o={{ druh: 'trojuhelnik', body: T as [Bod, Bod, Bod], strany: [`a = ${cz(a)}`, `b = ${cz(b)}`, `c = ${cz(c)}`], uhly: [`${cz(u[0])}°`, `${cz(u[1])}°`, `${cz(u[2])}°`], shodne: ds === 'různostranný' ? [] : [0, 1, 2].filter((i) => [a, b, c].some((x, j) => j !== i && Math.abs(x - [a, b, c][i]) < 1e-9 * Math.max(a, b, c))) }}
          meritko={MERITKO}
          tah={tah}
        />
      </div>
      <Stitky popis="Podle stran:" vse={DRUHY_STRAN} ted={ds} />
      <Stitky popis="Podle úhlů:" vse={DRUHY_UHLU} ted={du} />
      <p class="mt-komentar">
        {ds === 'rovnostranný' && 'Všechny strany jsou shodné a všechny úhly mají 60°. '}
        {ds === 'rovnoramenný' && 'Dvě strany jsou shodné (ramena), úhly při třetí straně (základně) jsou také shodné. '}
        {ds === 'různostranný' && 'Žádné dvě strany nejsou shodné. '}
        {du === 'pravoúhlý' && 'Jeden úhel je pravý. Strany u něj jsou odvěsny, protější strana je přepona.'}
        {du === 'tupoúhlý' && 'Jeden úhel je tupý, zbylé dva jsou ostré.'}
        {du === 'ostroúhlý' && 'Všechny tři úhly jsou ostré.'}
      </p>
      <Presety setT={setT} />
    </>
  );
}

// ---------------------------------------------------------------------------
// Součet úhlů

function Uhly() {
  const { T, setT, tah } = useTrojuhelnik([[1, 1], [10, 1], [6.5, 6]]);
  const u = zaokrouhliUhly(uhlyBodu(T));
  const [A, B, C] = T;
  const d: Bod = [B[0] - A[0], B[1] - A[1]];
  return (
    <>
      <p class="mt-napoveda">{NAPOVEDA_TAHU}</p>
      <div class="mt-obrazek">
        <ObrazekTrojuhelnik
          o={{ druh: 'trojuhelnik', body: T as [Bod, Bod, Bod], uhly: ['α', 'β', 'γ'], barevne: true }}
          meritko={MERITKO}
          tah={tah}
          navic={(S) => {
            // rovnoběžka se stranou AB vedená vrcholem C
            const k = 20;
            const P1 = S([C[0] - d[0] * k, C[1] - d[1] * k]);
            const P2 = S([C[0] + d[0] * k, C[1] + d[1] * k]);
            const Cs = S(C);
            const vlevo = S([C[0] - d[0], C[1] - d[1]]);
            const vpravo = S([C[0] + d[0], C[1] + d[1]]);
            return (
              <g>
                <line x1={P1[0]} y1={P1[1]} x2={P2[0]} y2={P2[1]} class="otr-prodlouzeni" />
                <Oblouk V={Cs} P={vlevo} Q={S(A)} R={22} cls="otr-oblouk otr-a" vypln="otr-a-vypln" />
                <Oblouk V={Cs} P={S(B)} Q={vpravo} R={22} cls="otr-oblouk otr-b" vypln="otr-b-vypln" />
              </g>
            );
          }}
        />
      </div>
      <div class="mt-rovnice">
        <Tex t={`\\alpha + \\beta + \\gamma = 180^\\circ`} />
        <Tex t={`${czT(u[0])}^\\circ + ${czT(u[1])}^\\circ + ${czT(u[2])}^\\circ = 180^\\circ`} />
      </div>
      <p class="mt-komentar">
        Vrcholem C vede přímka rovnoběžná se stranou AB. Úhly α a β se u vrcholu C objeví znovu jako <strong>střídavé úhly</strong> (téma 2.27). Spolu s úhlem γ tvoří přímý úhel, proto α + β + γ = 180° v každém trojúhelníku. Velikosti úhlů jsou zaokrouhlené na desetiny stupně.
      </p>
      <Presety setT={setT} />
    </>
  );
}

// ---------------------------------------------------------------------------
// Trojúhelníková nerovnost

function Posuvnik({ id, popis, hodnota, onZmena }: { id: string; popis: string; hodnota: number; onZmena: (x: number) => void }) {
  return (
    <div class="mt-posuvnik">
      <label for={id}>{popis}</label>
      <input id={id} type="range" min={1} max={12} step={0.5} value={hodnota} onInput={(e) => onZmena(Number((e.target as HTMLInputElement).value))} />
      <span class="mt-hodnota">{cz(hodnota, hodnota % 1 ? 1 : 0)} cm</span>
    </div>
  );
}

function Nerovnost() {
  const [a, setA] = useState(5);
  const [b, setB] = useState(4);
  const [c, setC] = useState(7);
  const t = (x: number) => String(x).replace('.', ',');
  const res = nerovnostPostup(t(a), t(b), t(c));
  return (
    <>
      <Posuvnik id="mt-c" popis="Strana c" hodnota={c} onZmena={setC} />
      <Posuvnik id="mt-b" popis="Strana b" hodnota={b} onZmena={setB} />
      <Posuvnik id="mt-a" popis="Strana a" hodnota={a} onZmena={setA} />
      <div class="mt-obrazek">
        <ObrazekTrojuhelnik o={{ druh: 'nerovnost', a, b, c }} />
      </div>
      <div class="mt-rovnice">
        <Tex t={res.kroky[1].latex!} />
      </div>
      <p class="mt-komentar">
        {res.ano ? (
          <>
            <strong>Trojúhelník existuje.</strong> Kružnice z bodu A s poloměrem b a z bodu B s poloměrem a se protnou ve vrcholu C.
          </>
        ) : (
          <>
            <strong>Trojúhelník nevznikne.</strong> Součet dvou kratších stran musí být <em>větší</em> než nejdelší strana. Když se jí jen rovná, kratší strany leží přímo na nejdelší straně.
          </>
        )}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// Výšky, těžnice, osy

const CARY: [Cara, string][] = [
  ['vysky', 'Výšky'],
  ['teznice', 'Těžnice'],
  ['osyStran', 'Osy stran'],
  ['osyUhlu', 'Osy úhlů'],
];

const POPIS_CAR: Record<Cara, [string, string, string]> = {
  vysky: ['Průsečík výšek V (ortocentrum)', 'Výška vede z vrcholu kolmo na protější stranu nebo její prodloužení.', 'V'],
  teznice: ['Těžiště T', 'Těžnice spojuje vrchol se středem protější strany. Těžiště ji dělí v poměru 2 : 1.', 'T'],
  osyStran: ['Střed kružnice opsané S', 'Osa strany prochází jejím středem kolmo. Průsečík os stran je střed kružnice, která prochází všemi vrcholy.', 'S'],
  osyUhlu: ['Střed kružnice vepsané S', 'Osa úhlu ho dělí na dvě shodné poloviny. Průsečík os úhlů je střed kružnice, která se dotýká všech stran.', 'S'],
};

function Cary({ vychozi }: { vychozi?: Cara }) {
  const { T, setT, tah } = useTrojuhelnik([[1, 1], [10, 1], [3.5, 6]]);
  const [cara, setCara] = useState<Cara>(vychozi ?? 'vysky');
  const bod = cara === 'vysky' ? ortocentrum(T) : cara === 'teznice' ? teziste(T) : cara === 'osyStran' ? stredOpsane(T) : stredVepsane(T);
  const pol = polohaVTrojuhelniku(bod, T, 1e-9);
  const du = druhUhluBodu(T, 1e-9);
  const [jmeno, vysvetleni] = POPIS_CAR[cara];
  let kde = pol === 1 ? 'leží uvnitř trojúhelníku' : pol === -1 ? 'leží vně trojúhelníku' : 'leží na obvodu trojúhelníku';
  if (pol === 0 && cara === 'vysky') kde = 'leží ve vrcholu pravého úhlu';
  if (pol === 0 && cara === 'osyStran') kde = 'leží ve středu přepony';
  return (
    <>
      <div class="mt-volby seg" role="group" aria-label="Čáry v trojúhelníku">
        {CARY.map(([k, n]) => (
          <button key={k} type="button" aria-pressed={cara === k} onClick={() => setCara(k)}>
            {n}
          </button>
        ))}
      </div>
      <p class="mt-napoveda">{NAPOVEDA_TAHU}</p>
      <div class="mt-obrazek">
        <ObrazekTrojuhelnik
          o={{ druh: 'trojuhelnik', body: T as [Bod, Bod, Bod], cary: [cara], kruznice: cara === 'osyStran' ? ['opsana'] : cara === 'osyUhlu' ? ['vepsana'] : [] }}
          meritko={MERITKO}
          tah={tah}
        />
      </div>
      <p class="mt-komentar">
        {vysvetleni} Trojúhelník je <strong>{du}</strong>. {jmeno} <strong>{kde}</strong>.
      </p>
      <Presety setT={setT} />
    </>
  );
}
