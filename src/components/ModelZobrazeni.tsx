import { useState } from 'preact/hooks';
import ObrazekZobrazeni, { type Uchop } from './ObrazekZobrazeni';
import TextSMat from './TextSMat';
import { konstrukce, obraz, orientace, prvkyZobrazeni, rozpoznej, spojObrazky, type Bod, type ObrazekSit, type Osa, type UhelOtoceni, type Zobr } from '../lib/zobrazeni';

/**
 * Interaktivní model k tématům 2.29 a 2.30 (RVP ZV9-007): trojúhelník ve čtvercové síti, jehož
 * vrcholy žák posouvá (myší, prstem, šipkami), a jeho obraz v osové souměrnosti (svislá,
 * vodorovná nebo šikmá osa), ve středové souměrnosti, v posunutí, v otočení, nebo ve dvou
 * osových souměrnostech po sobě. Osu, střed i šipku jde také posouvat. Obrazy počítá knihovna
 * zobrazeni.ts.
 */

export type RezimModelu = 'osova' | 'stredova' | 'posunuti' | 'otoceni' | 'dveOsy';

const NAZVY: Record<RezimModelu, [string, string]> = {
  osova: ['Osová', 'Osová souměrnost'],
  stredova: ['Středová', 'Středová souměrnost'],
  posunuti: ['Posunutí', 'Posunutí'],
  otoceni: ['Otočení', 'Otočení'],
  dveOsy: ['Dvě osy', 'Dvě osové souměrnosti po sobě'],
};

const W = 14;
const H = 9;
const vSiti = (P: Bod) => P[0] >= 0 && P[1] >= 0 && P[0] <= W && P[1] <= H;

type SmerOsy = Osa['smer'];
const SMERY: [SmerOsy, string, string][] = [
  ['svisla', '│', 'svislá osa'],
  ['vodorovna', '─', 'vodorovná osa'],
  ['rostouci', '╱', 'šikmá osa (stoupá)'],
  ['klesajici', '╲', 'šikmá osa (klesá)'],
];

/** Hodnota k osy daného směru, která prochází bodem P. */
const kOsy = (smer: SmerOsy, P: Bod) => (smer === 'svisla' ? P[0] : smer === 'vodorovna' ? P[1] : smer === 'rostouci' ? P[1] - P[0] : P[0] + P[1]);
/** Bod osy pro úchop: na dolním (levém) konci, jméno osy je na horním. */
function bodOsy(o: Osa): Bod {
  switch (o.smer) {
    case 'svisla':
      return [o.k, 0];
    case 'vodorovna':
      return [0, o.k];
    case 'rostouci': {
      const x = Math.max(0, -o.k);
      return [x, x + o.k];
    }
    case 'klesajici': {
      const x = Math.min(W, o.k);
      return [x, o.k - x];
    }
  }
}
/** Rozumná výchozí poloha osy daného směru. */
const vychoziOsa = (smer: SmerOsy): Osa => ({ smer, k: smer === 'svisla' ? 7 : smer === 'vodorovna' ? 4 : smer === 'rostouci' ? -3 : 11 });

const NAZEV_ORIENTACE = (o: number) => (o > 0 ? 'proti směru hodinových ručiček' : 'po směru hodinových ručiček');

export default function ModelZobrazeni({ rezimy = ['osova'], vychozi }: { rezimy?: RezimModelu[]; vychozi?: RezimModelu }) {
  const [rezim, setRezim] = useState<RezimModelu>(vychozi ?? rezimy[0]);
  const [T, setT] = useState<Bod[]>([[2, 2], [5, 1], [3, 6]]);
  const [osa, setOsa] = useState<Osa>(vychoziOsa('svisla'));
  const [S, setS] = useState<Bod>([8, 4]);
  const [X, setX] = useState<Bod>([8, 7]);
  const [Y, setY] = useState<Bod>([12, 8]);
  const [uhel, setUhel] = useState<UhelOtoceni>(90);
  const [osa2Smer, setOsa2Smer] = useState<SmerOsy>('svisla');
  const [osa1, setOsa1] = useState<Osa>({ smer: 'svisla', k: 7 });
  const [osa2, setOsa2] = useState<Osa>({ smer: 'svisla', k: 10 });
  const [konstr, setKonstr] = useState(true);

  const tahVrcholu = (i: number) => (P: Bod) => {
    const N = T.map((b, j) => (j === i ? P : b));
    if (orientace(N) === 0) return;
    setT(N);
  };

  let z1: Zobr;
  let z2: Zobr | null = null;
  const uchopy: Uchop[] = [];
  switch (rezim) {
    case 'osova':
      z1 = { typ: 'osova', osa };
      uchopy.push({ P: bodOsy(osa), jmeno: 'Osa o', ctverec: true, tah: (P) => setOsa({ ...osa, k: kOsy(osa.smer, P) }) });
      break;
    case 'stredova':
      z1 = { typ: 'stredova', S };
      uchopy.push({ P: S, jmeno: 'Střed S', ctverec: true, tah: setS });
      break;
    case 'posunuti':
      z1 = { typ: 'posunuti', v: [Y[0] - X[0], Y[1] - X[1]], od: X, jmena: ['X', 'Y'] };
      uchopy.push({ P: X, jmeno: 'Začátek šipky X', ctverec: true, tah: setX }, { P: Y, jmeno: 'Konec šipky Y', ctverec: true, tah: setY });
      break;
    case 'otoceni':
      z1 = { typ: 'otoceni', S, uhel };
      uchopy.push({ P: S, jmeno: 'Střed otočení S', ctverec: true, tah: setS });
      break;
    case 'dveOsy':
      z1 = { typ: 'osova', osa: osa1, jmeno: 'o_1' };
      z2 = { typ: 'osova', osa: osa2, jmeno: 'o_2' };
      uchopy.push({ P: bodOsy(osa1), jmeno: 'Osa o1', ctverec: true, tah: (P) => setOsa1({ ...osa1, k: kOsy(osa1.smer, P) }) });
      uchopy.push({ P: bodOsy(osa2), jmeno: 'Osa o2', ctverec: true, tah: (P) => setOsa2({ ...osa2, k: kOsy(osa2.smer, P) }) });
      break;
  }
  T.forEach((P, i) => uchopy.push({ P, jmeno: `Vrchol ${'ABC'[i]}`, tah: tahVrcholu(i) }));

  const T1 = T.map((P) => obraz(z1, P));
  const T2 = z2 ? T1.map((P) => obraz(z2!, P)) : null;
  const vejde = T1.every(vSiti) && (!T2 || T2.every(vSiti));
  const casti: Partial<ObrazekSit>[] = [prvkyZobrazeni(z1)];
  if (z2) casti.push(prvkyZobrazeni(z2));
  if (konstr) {
    T.forEach((P, i) => casti.push(konstrukce(z1, P, T1[i])));
    if (z2 && T2) T1.forEach((P, i) => casti.push(konstrukce(z2!, P, T2[i])));
  }
  casti.push({
    utvary: [
      { body: T, druh: 'vzor', jmena: ['A', 'B', 'C'], zavreny: true },
      { body: T1, druh: 'obraz', jmena: ["A'", "B'", "C'"], zavreny: true },
      ...(T2 ? [{ body: T2, druh: 'obraz2' as const, jmena: ["A''", "B''", "C''"], zavreny: true }] : []),
    ],
  });
  const obr = spojObrazky({ druh: 'sit', sirka: W, vyska: H }, ...casti);

  const o0 = orientace(T);
  const o1 = orientace(T1);
  let komentar: string;
  if (rezim === 'osova') komentar = `Každý vrchol a jeho obraz leží na kolmici k ose, stejně daleko od osy. Vrcholy $A$, $B$, $C$ jdou ${NAZEV_ORIENTACE(o0)}, obrazy $A'$, $B'$, $C'$ ${NAZEV_ORIENTACE(o1)}: obraz je překlopený.`;
  else if (rezim === 'stredova') komentar = "Střed $S$ půlí úsečky $AA'$, $BB'$, $CC'$. Obraz je otočený o $180^\\circ$: strany obrazu jsou rovnoběžné se stranami vzoru, jen míří opačně. Orientace se nemění.";
  else if (rezim === 'posunuti') komentar = `Všechny vrcholy se posunuly stejně jako šipka $XY$: ${posunText([Y[0] - X[0], Y[1] - X[1]])}. Strany obrazu jsou rovnoběžné se stranami vzoru a míří stejně.`;
  else if (rezim === 'otoceni') komentar = uhel === 180 ? 'Otočení o $180^\\circ$ je středová souměrnost se středem $S$.' : `Každý vrchol je od středu $S$ stejně daleko jako jeho obraz a úsečky $SA$ a $SA'$ svírají pravý úhel. Vrcholy obrazu jdou kolem dokola stejným směrem jako u vzoru.`;
  else {
    const typ = rozpoznej(T, T2!);
    komentar =
      typ === 'identita'
        ? 'Osy splývají: druhé překlopení vrátí trojúhelník zpět. Výsledek je totožný se vzorem.'
        : typ === 'posunuti'
          ? `Osy jsou rovnoběžné. Trojúhelník $A''B''C''$ je posunutý o dvojnásobek vzdálenosti os: ${posunText([T2![0][0] - T[0][0], T2![0][1] - T[0][1]])}.`
          : typ === 'stredova'
            ? 'Osy jsou kolmé. Trojúhelník $A\'\'B\'\'C\'\'$ je otočený o $2 \\cdot 90^\\circ = 180^\\circ$ kolem průsečíku os: je to středová souměrnost.'
            : "Osy svírají $45^\\circ$. Trojúhelník $A''B''C''$ je otočený o $2 \\cdot 45^\\circ = 90^\\circ$ kolem průsečíku os.";
  }

  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{NAZVY[rezim][1]}</h3>
        </div>
        {rezimy.length > 1 && (
          <div class="seg mz-hlseg" role="group" aria-label="Zobrazení">
            {rezimy.map((id) => (
              <button key={id} type="button" aria-pressed={rezim === id} onClick={() => setRezim(id)}>
                {NAZVY[id][0]}
              </button>
            ))}
          </div>
        )}
      </div>
      <p class="mz-napoveda">Vrcholy A, B, C posouvej myší nebo prstem. {rezim === 'posunuti' ? 'Posouvat jde i začátek a konec šipky.' : rezim === 'osova' || rezim === 'dveOsy' ? 'Osu posuneš za čtvereček na jejím konci.' : 'Střed S jde také posunout.'} Na klávesnici: Tab vybere bod, šipky ho posunou.</p>
      {rezim === 'osova' && (
        <div class="seg mz-volby" role="group" aria-label="Směr osy">
          {SMERY.map(([s, znak, popis]) => (
            <button key={s} type="button" aria-pressed={osa.smer === s} aria-label={popis} title={popis} onClick={() => setOsa(vychoziOsa(s))}>
              {znak} {popis.split(' ')[0]}
            </button>
          ))}
        </div>
      )}
      {rezim === 'otoceni' && (
        <div class="seg mz-volby" role="group" aria-label="Úhel otočení">
          <button type="button" aria-pressed={uhel === 90} onClick={() => setUhel(90)}>
            90° ↺ proti
          </button>
          <button type="button" aria-pressed={uhel === -90} onClick={() => setUhel(-90)}>
            90° ↻ po směru
          </button>
          <button type="button" aria-pressed={uhel === 180} onClick={() => setUhel(180)}>
            180°
          </button>
        </div>
      )}
      {rezim === 'dveOsy' && (
        <div class="seg mz-volby" role="group" aria-label="Druhá osa">
          {(
            [
              ['svisla', 'rovnoběžné'],
              ['vodorovna', 'kolmé'],
              ['rostouci', 'pod úhlem 45°'],
            ] as [SmerOsy, string][]
          ).map(([s, t]) => (
            <button
              key={s}
              type="button"
              aria-pressed={osa2Smer === s}
              onClick={() => {
                setOsa2Smer(s);
                setOsa1({ smer: 'svisla', k: 7 });
                setOsa2(s === 'svisla' ? { smer: 'svisla', k: 10 } : s === 'vodorovna' ? { smer: 'vodorovna', k: 5 } : { smer: 'rostouci', k: -3 });
              }}
            >
              {t}
            </button>
          ))}
        </div>
      )}
      <div class="mz-obrazek">
        <ObrazekZobrazeni o={obr} uchopy={uchopy} m={24} />
      </div>
      {!vejde && <p class="mz-varovani">Obraz se do sítě celý nevejde. Posuň trojúhelník, {rezim === 'posunuti' ? 'nebo zkrať šipku' : rezim === 'osova' || rezim === 'dveOsy' ? 'nebo osu' : 'nebo střed'}.</p>}
      <p class="mz-komentar">
        <TextSMat text={komentar} />
      </p>
      <label class="mz-prepinac">
        <input type="checkbox" checked={konstr} onChange={(e) => setKonstr((e.target as HTMLInputElement).checked)} /> ukázat konstrukci (pomocné čáry)
      </label>
      <style>{`
        .mz-hlseg { max-width: 100%; flex-wrap: wrap; }
        .mz-volby { display: flex; flex-wrap: wrap; justify-content: center; margin: 0 auto 8px; width: fit-content; max-width: 100%; }
        @media (max-width: 640px) { .mz-hlseg, .mz-volby { display: grid; grid-auto-flow: row; grid-template-columns: 1fr 1fr; width: auto; } }
        .mz-obrazek { max-width: 420px; margin: 0 auto; }
        .mz-napoveda { margin: 4px 0 8px; color: var(--ink-3); font-size: .88rem; text-align: center; }
        .mz-komentar { margin: 6px 0; color: var(--ink-2); text-align: center; }
        .mz-varovani { margin: 4px 0; color: var(--warn); text-align: center; font-weight: 600; }
        .mz-prepinac { display: block; text-align: center; color: var(--ink-2); font-size: .92rem; }
      `}</style>
    </div>
  );
}

function posunText([dx, dy]: Bod): string {
  const c = (n: number) => `${Math.abs(n)} ${Math.abs(n) === 1 ? 'čtvereček' : Math.abs(n) <= 4 ? 'čtverečky' : 'čtverečků'}`;
  const casti: string[] = [];
  if (dx) casti.push(`${c(dx)} ${dx > 0 ? 'doprava' : 'doleva'}`);
  if (dy) casti.push(`${c(dy)} ${dy > 0 ? 'nahoru' : 'dolů'}`);
  return casti.length ? `o ${casti.join(' a ')}` : 'nikam';
}
