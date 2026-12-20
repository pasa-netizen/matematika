import { useState } from 'preact/hooks';
import Tex from './Tex';
import ObrazekCtyruhelnik, { type MeritkoC } from './ObrazekCtyruhelnik';
import { analyza, DRUHY, SKUPINY, type Bod, type Ctverice, type Druh } from '../lib/ctyruhelniky';

/**
 * Interaktivní model k tématu 2.31 (RVP ZV9-007): čtyřúhelník, jehož vrcholy žák posouvá (myší,
 * prstem, šipkami). Režimy: třídění (skupina podle rovnoběžných stran a druh, značky rovnoběžných
 * a shodných stran a pravých úhlů), součet úhlů 360° (úhlopříčka rozdělí čtyřúhelník na dva
 * trojúhelníky, i nekonvexní) a úhlopříčky a souměrnost (půlí se, stejně dlouhé, kolmé, osy a střed
 * souměrnosti). Třídění a geometrii počítá knihovna ctyruhelniky.ts.
 */

type Rezim = 'trideni' | 'uhly' | 'uhlopricky';

const REZIMY: [Rezim, string, string][] = [
  ['trideni', 'Třídění', 'Druhy čtyřúhelníků'],
  ['uhly', 'Součet úhlů', 'Součet vnitřních úhlů'],
  ['uhlopricky', 'Úhlopříčky', 'Úhlopříčky a souměrnost'],
];

/** Svět 0–12 × 0–8 (1 jednotka = 1 cm), obrázek 340 × 250. */
const MERITKO: MeritkoC = { x0: -0.55, y0: -0.75, m: 26, sirka: 340, vyska: 250 };
const MEZ: [number, number, number, number] = [0, 12.3, 0, 8.5];

const PRESETY: [string, Ctverice][] = [
  ['čtverec', [[3.5, 1], [8.5, 1], [8.5, 6], [3.5, 6]]],
  ['obdélník', [[2, 1.5], [10, 1.5], [10, 6], [2, 6]]],
  ['kosočtverec', [[1.5, 1], [6.5, 1], [9.5, 5], [4.5, 5]]],
  ['kosodélník', [[1, 1], [8, 1], [10, 5.5], [3, 5.5]]],
  ['lichoběžník', [[1, 1], [11, 1], [7, 5.5], [2.5, 5.5]]],
  ['rovnoramenný lichoběžník', [[1.5, 1], [10.5, 1], [8, 5.5], [4, 5.5]]],
  ['pravoúhlý lichoběžník', [[2, 1], [10.5, 1], [6.5, 6], [2, 6]]],
  ['deltoid', [[6, 0.5], [9, 4], [6, 7.5], [3, 4]]],
  ['různoběžník', [[1, 1], [10, 2], [8.5, 6.5], [2.5, 5]]],
];

const cz = (x: number, d = 1) => x.toFixed(d).replace('.', ',');
const czT = (x: number) => x.toFixed(1).replace('.', '{,}');

/** Zaokrouhlení úhlů na desetiny tak, aby jejich součet byl přesně 360,0 (metoda největšího zbytku). */
export function zaokrouhliUhly(u: number[], soucet = 360): number[] {
  const desetiny = u.map((x) => x * 10);
  const dolu = desetiny.map(Math.floor);
  let chybi = soucet * 10 - dolu.reduce((a, b) => a + b, 0);
  const poradi = desetiny.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]);
  for (const [, i] of poradi) {
    if (chybi <= 0) break;
    dolu[i]++;
    chybi--;
  }
  return dolu.map((x) => x / 10);
}

function useCtyruhelnik(vychozi: Ctverice) {
  const [T, setT] = useState<Ctverice>(vychozi);
  const tah = (i: number, p: Bod) => {
    const q: Bod = [Math.min(MEZ[1], Math.max(MEZ[0], Math.round(p[0] * 2) / 2)), Math.min(MEZ[3], Math.max(MEZ[2], Math.round(p[1] * 2) / 2))];
    if (q[0] === T[i][0] && q[1] === T[i][1]) return;
    const N = T.map((b, j) => (j === i ? q : b)) as Ctverice;
    // zkřížený čtyřúhelník nebo tři vrcholy na přímce nepustíme
    if (!analyza(N).platny) return;
    setT(N);
  };
  return { T, setT, tah };
}

const NAPOVEDA_TAHU = 'Vrcholy A, B, C, D posouvej myší nebo prstem. Na klávesnici: Tab vybere vrchol, šipky ho posunou.';

function Presety({ setT }: { setT: (T: Ctverice) => void }) {
  return (
    <div class="mt-volby mc-presety" role="group" aria-label="Ukázkové čtyřúhelníky">
      {PRESETY.map(([n, T]) => (
        <button key={n} type="button" class="btn btn-ghost" onClick={() => setT(T)}>
          {n}
        </button>
      ))}
    </div>
  );
}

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

export default function ModelCtyruhelnik({ vychozi }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi ?? 'trideni');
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
      {rezim === 'trideni' && <Trideni />}
      {rezim === 'uhly' && <Uhly />}
      {rezim === 'uhlopricky' && <Uhlopricky />}
      <style>{`
        .mt-hlseg { max-width: 100%; flex-wrap: wrap; }
        @media (max-width: 640px) { .mt-hlseg { grid-auto-flow: row; grid-template-columns: 1fr 1fr 1fr; } }
        .mt-volby { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-bottom: 10px; }
        .mc-presety .btn { padding: 6px 10px; font-size: .9rem; }
        .mt-obrazek { max-width: 420px; margin: 0 auto; }
        .mt-obrazek .obrazek-trojuhelnik { margin: 0 auto; }
        .mt-druhy { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 6px 0; padding: 0; list-style: none; }
        .mt-druhy li { padding: 3px 10px; border-radius: 999px; border: 1px solid var(--line); color: var(--ink-3); font-size: .9rem; }
        .mt-druhy li.mt-ted { background: var(--accent-soft); border-color: var(--accent); color: var(--ink); font-weight: 700; }
        .mt-radek { display: flex; flex-wrap: wrap; gap: 4px 10px; justify-content: center; align-items: center; margin: 4px 0; }
        .mt-radek-popis { color: var(--ink-2); font-size: .9rem; font-weight: 600; }
        .mt-rovnice { font-size: 1.05rem; text-align: center; overflow-x: auto; overflow-y: hidden; margin-top: 6px; }
        .mt-rovnice > * { display: block; margin: 4px 0; white-space: nowrap; }
        .mt-komentar { margin: 8px 0 0; color: var(--ink-2); text-align: center; }
        .mt-napoveda { margin: 4px 0 8px; color: var(--ink-3); font-size: .88rem; text-align: center; }
        .mc-vlastnosti { list-style: none; padding: 0; margin: 8px auto 0; max-width: 460px; display: grid; gap: 4px; }
        .mc-vlastnosti li { display: flex; justify-content: space-between; gap: 10px; border-bottom: 1px solid var(--line); padding: 3px 2px; }
        .mc-ano { color: var(--ok); font-weight: 700; }
        .mc-ne { color: var(--ink-3); font-weight: 600; }
      `}</style>
    </div>
  );
}

const JM_STRAN = ['AB', 'BC', 'CD', 'DA'];
const JM_VRCH = ['A', 'B', 'C', 'D'];

function Trideni() {
  const { T, setT, tah } = useCtyruhelnik(PRESETY[3][1]);
  const a = analyza(T);
  const druhy = DRUHY.filter((d) => d !== 'deltoid' || a.druh === 'deltoid');
  const rovn = a.rovnobezne.map((x, k) => (x ? (k ? 'BC ∥ DA' : 'AB ∥ CD') : '')).filter(Boolean);
  const komentar: Record<Druh, string> = {
    čtverec: 'Rovnoběžník s pravými úhly a se všemi stranami shodnými.',
    obdélník: 'Rovnoběžník s pravými úhly, sousední strany jsou různě dlouhé.',
    kosočtverec: 'Rovnoběžník se všemi stranami shodnými, bez pravých úhlů.',
    kosodélník: 'Rovnoběžník bez pravých úhlů, sousední strany jsou různě dlouhé.',
    'obecný lichoběžník': 'Jedna dvojice rovnoběžných stran (základny), ramena jsou různá.',
    'rovnoramenný lichoběžník': 'Jedna dvojice rovnoběžných stran a shodná ramena.',
    'pravoúhlý lichoběžník': 'Jedna dvojice rovnoběžných stran a rameno kolmé k základnám.',
    deltoid: 'Žádné rovnoběžné strany, ale dvě dvojice shodných sousedních stran. Zvláštní různoběžník.',
    různoběžník: 'Žádné dvě strany nejsou rovnoběžné.',
  };
  return (
    <>
      <Presety setT={setT} />
      <p class="mt-napoveda">{NAPOVEDA_TAHU}</p>
      <div class="mt-obrazek">
        <ObrazekCtyruhelnik o={{ body: T, znacky: true, sit: true }} meritko={MERITKO} tah={tah} />
      </div>
      <Stitky popis="Podle rovnoběžných stran:" vse={SKUPINY} ted={a.skupina} />
      <Stitky popis="Druh:" vse={druhy} ted={a.druh} />
      <p class="mt-komentar" aria-live="polite">
        {a.konvexni ? komentar[a.druh] : 'Nekonvexní čtyřúhelník: jeden vrchol je „vmáčknutý“ dovnitř.'}
        <br />
        Rovnoběžné strany: {rovn.length ? rovn.join(', ') : 'žádné'} · Pravé úhly: {a.prave.length ? a.prave.map((i) => JM_VRCH[i]).join(', ') : 'žádné'} · Shodné strany:{' '}
        {a.shodneStrany.length ? a.shodneStrany.map((g) => g.map((i) => JM_STRAN[i]).join(' = ')).join('; ') : 'žádné'}
      </p>
    </>
  );
}

function Uhly() {
  const { T, setT, tah } = useCtyruhelnik([[1, 1], [10, 2], [8.5, 6.5], [2.5, 5]]);
  const a = analyza(T);
  const u = zaokrouhliUhly(a.uhly);
  const jm = ['α', 'β', 'γ', 'δ'];
  const nekonvexni = !a.konvexni;
  return (
    <>
      <Presety setT={setT} />
      <p class="mt-napoveda">{NAPOVEDA_TAHU} Zkus vrchol „vmáčknout“ dovnitř.</p>
      <div class="mt-obrazek">
        <ObrazekCtyruhelnik o={{ body: T, uhly: u.map((x, i) => `${jm[i]} = ${cz(x)}°`), znacky: false, dvaTrojuhelniky: true }} meritko={MERITKO} tah={tah} />
      </div>
      <div class="mt-rovnice" aria-live="polite">
        <Tex t={`${u.map(czT).map((x) => `${x}^\\circ`).join(' + ')} = 360^\\circ`} blok />
      </div>
      <p class="mt-komentar">
        Úhlopříčka rozdělí čtyřúhelník na dva trojúhelníky (modrý a zelený). Každý má součet úhlů <Tex t="180^\circ" />, dohromady {nekonvexni ? 'i tady ' : ''}
        <Tex t="2 \cdot 180^\circ = 360^\circ" />.{nekonvexni ? ' U nekonvexního čtyřúhelníku leží uvnitř jen úhlopříčka z „vmáčknutého“ vrcholu, úhel u něj je větší než 180°.' : ''}
      </p>
    </>
  );
}

function Uhlopricky() {
  const { T, setT, tah } = useCtyruhelnik(PRESETY[2][1]);
  const a = analyza(T);
  const [e, f] = a.uhlopricky;
  const radky: [string, boolean, string?][] = [
    ['úhlopříčky se navzájem půlí', a.pulíSe],
    ['úhlopříčky jsou stejně dlouhé', a.shodneUhlopricky, `|AC| = ${cz(e, 2)}, |BD| = ${cz(f, 2)}`],
    ['úhlopříčky jsou navzájem kolmé', a.kolmeUhlopricky],
    ['střed souměrnosti', a.stredove],
  ];
  return (
    <>
      <Presety setT={setT} />
      <p class="mt-napoveda">{NAPOVEDA_TAHU} Čárkovaně jsou osy souměrnosti.</p>
      <div class="mt-obrazek">
        <ObrazekCtyruhelnik o={{ body: T, uhlopricky: true, stredS: a.konvexni, osy: true, znacky: false }} meritko={MERITKO} tah={tah} />
      </div>
      <p class="mt-komentar" aria-live="polite">
        <strong>{a.konvexni ? a.druh : 'nekonvexní čtyřúhelník'}</strong> · osy souměrnosti: {a.osy.length}
      </p>
      <ul class="mc-vlastnosti">
        {radky.map(([t, ano, pozn]) => (
          <li key={t}>
            <span>
              {t}
              {pozn && <span class="mc-ne"> ({pozn})</span>}
            </span>
            <span class={ano ? 'mc-ano' : 'mc-ne'}>{ano ? 'ano' : 'ne'}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
