import { useState } from 'preact/hooks';
import ObrazekZobrazeni, { type Uchop } from './ObrazekZobrazeni';
import TextSMat from './TextSMat';
import { analyza, type Ctverice } from '../lib/ctyruhelniky';
import { POCATEK, delkaRovne, kOsam, obrazS, obsah, pevna, poloha, posunText, prvkyS, stredB, texC, texB, texJ, utvar, type Bod, type ZobrS } from '../lib/souradnice';
import { orientace, spojObrazky, stejne, type ObrazekSit } from '../lib/zobrazeni';

/**
 * Interaktivní model k tématu 2.37 (RVP ZV9-010). Tři režimy:
 *   bod: posouvá se bod, ukazují se jeho průměty na osy, souřadnice a kvadrant;
 *   utvar: posouvají se vrcholy čtyřúhelníku, čtou se souřadnice, délky, obsah a druh útvaru;
 *   zobrazeni: trojúhelník a jeho obraz v souměrnosti, posunutí, otočení a zvětšení se souřadnicemi.
 * Výpočty dávají knihovny souradnice.ts a ctyruhelniky.ts.
 */

export type RezimS = 'bod' | 'utvar' | 'zobrazeni';
const NAZVY: Record<RezimS, [string, string]> = {
  bod: ['Bod', 'Souřadnice bodu'],
  utvar: ['Útvar', 'Útvar v soustavě souřadnic'],
  zobrazeni: ['Zobrazení', 'Zobrazení v soustavě souřadnic'],
};

type Volba = 'x' | 'y' | 'O' | 'posun' | 'r90' | 'r-90' | 'krat2';
const VOLBY: [Volba, string][] = [
  ['x', 'podle osy x'],
  ['y', 'podle osy y'],
  ['O', 'podle počátku'],
  ['posun', 'posunutí'],
  ['r90', 'otočení 90° ↺'],
  ['r-90', 'otočení 90° ↻'],
  ['krat2', 'zvětšení 2×'],
];
const PRAVIDLO: Record<Exclude<Volba, 'posun'>, string> = {
  x: 'Osová souměrnost podle osy $x$: první souřadnice zůstává, druhá mění znaménko.',
  y: 'Osová souměrnost podle osy $y$: druhá souřadnice zůstává, první mění znaménko.',
  O: 'Středová souměrnost podle počátku: obě souřadnice mění znaménko.',
  r90: 'Otočení o $90^\\circ$ kolem počátku proti směru hodinových ručiček: souřadnice si vymění místo a nová první změní znaménko.',
  'r-90': 'Otočení o $90^\\circ$ kolem počátku po směru hodinových ručiček: souřadnice si vymění místo a nová druhá změní znaménko.',
  krat2: 'Zvětšení od počátku: obě souřadnice se násobí dvěma. Obraz má stejný tvar, je podobný, ale strany má dvakrát delší.',
};

/** „3 dílky“ */
const dilky = (n: number) => `${Math.abs(n)} ${Math.abs(n) === 1 ? 'dílek' : Math.abs(n) <= 4 ? 'dílky' : 'dílků'}`;

export default function ModelSouradnice({ rezimy = ['bod'] }: { rezimy?: RezimS[] }) {
  const [rezim, setRezim] = useState<RezimS>(rezimy[0]);
  const [A, setA] = useState<Bod>([4, 3]);
  const [C, setC] = useState<Bod[]>([[-4, -2], [3, -2], [3, 2], [-4, 2]]);
  const [T, setT] = useState<Bod[]>([[1, 1], [3, 1], [2, 3]]);
  const [v, setV] = useState<Bod>([-5, 2]);
  const [volba, setVolba] = useState<Volba>('x');

  const uchopy: Uchop[] = [];
  let obr: ObrazekSit;
  let vystup;

  if (rezim === 'bod') {
    obr = spojObrazky(pevna([-6, 6], [-5, 5]), kOsam(A), utvar([A]));
    uchopy.push({ P: A, jmeno: 'Bod A', tah: setA });
    const p = poloha(A);
    const x = A[0] === 0 ? 'První souřadnice je $0$: bod není vpravo ani vlevo od počátku.' : `První souřadnice $${texC(A[0])}$: od počátku ${dilky(A[0])} ${A[0] > 0 ? 'doprava' : 'doleva'}.`;
    const y = A[1] === 0 ? 'Druhá souřadnice je $0$: bod není nahoře ani dole.' : `Druhá souřadnice $${texC(A[1])}$: ${dilky(A[1])} ${A[1] > 0 ? 'nahoru' : 'dolů'}.`;
    vystup = (
      <>
        <p class="ms-hlavni">
          <TextSMat text={`$${texJ('A', A)}$`} />
        </p>
        <p class="mz-komentar">
          <TextSMat text={`${x} ${y} ${p === 'počátek' ? 'Je to počátek.' : p.startsWith('osa') ? `Bod leží na ose $${p.slice(-1)}$, do žádného kvadrantu nepatří.` : `Bod je v kvadrantu ${p.split('.')[0]}.`}`} />
        </p>
      </>
    );
  } else if (rezim === 'utvar') {
    obr = spojObrazky(pevna([-6, 6], [-5, 5]), utvar(C));
    C.forEach((P, i) =>
      uchopy.push({
        P,
        jmeno: `Vrchol ${'ABCD'[i]}`,
        tah: (Q) => setC(C.map((b, j) => (j === i ? Q : b))),
      }),
    );
    const a = analyza(C as Ctverice);
    const strany = ([[0, 1], [1, 2], [2, 3], [3, 0]] as const).map(([i, j]) => {
      const d = delkaRovne(C[i], C[j]);
      return d ? `$|${'ABCD'[i]}${'ABCD'[j]}| = ${texC(d)}$` : null;
    });
    const rovne = strany.filter(Boolean);
    const rovnobeznik = a.platny && a.skupina === 'rovnoběžník';
    vystup = (
      <>
        <p class="ms-hlavni ms-body">
          {C.map((P, i) => (
            <span key={i}>
              <TextSMat text={`$${texJ('ABCD'[i], P)}$`} />
            </span>
          ))}
        </p>
        <p class="mz-komentar">
          <TextSMat
            text={
              a.platny
                ? `Útvar: ${a.druh}. Obsah: $${texC(obsah(C))}$ (počet čtverečků). ${rovne.length ? `Strany rovnoběžné s osami: ${rovne.join(', ')}.` : 'Žádná strana není rovnoběžná s osou.'}${rovnobeznik ? ` Úhlopříčky se protínají v bodě $${texB(stredB(C[0], C[2]))}$.` : ''}`
                : 'Tři vrcholy leží na jedné přímce, nebo se strany kříží. Posuň některý vrchol.'
            }
          />
        </p>
      </>
    );
  } else {
    const z: ZobrS =
      volba === 'x'
        ? { typ: 'osova', osa: { smer: 'vodorovna', k: 0 } }
        : volba === 'y'
          ? { typ: 'osova', osa: { smer: 'svisla', k: 0 } }
          : volba === 'O'
            ? { typ: 'stredova', S: POCATEK }
            : volba === 'posun'
              ? { typ: 'posunuti', v, od: POCATEK, jmena: ['', ''] }
              : volba === 'krat2'
                ? { typ: 'zvetseni', k: 2 }
                : { typ: 'otoceni', S: POCATEK, uhel: volba === 'r90' ? 90 : -90 };
    const Q = T.map((P) => obrazS(z, P));
    const ciary = ["A'", "B'", "C'"];
    // pomocné čáry jen k bodu A, ať je obrázek přehledný
    obr = spojObrazky(pevna([-6, 6], [-6, 6]), prvkyS(z, volba === 'krat2' ? T : [T[0]]), utvar(T), utvar(Q, 'obraz', ciary));
    if (volba === 'posun') uchopy.push({ P: v, jmeno: 'Konec šipky posunutí', ctverec: true, tah: (P) => !stejne(P, POCATEK) && setV(P) });
    T.forEach((P, i) =>
      uchopy.push({
        P,
        jmeno: `Vrchol ${'ABC'[i]}`,
        tah: (N) => {
          const M = T.map((b, j) => (j === i ? N : b));
          if (orientace(M) !== 0) setT(M);
        },
      }),
    );
    const vejde = Q.every((P) => Math.abs(P[0]) <= 6 && Math.abs(P[1]) <= 6);
    const posun = `Posunutí ${posunText(v)}: ke každé první souřadnici se přičte $${texC(v[0])}$, ke každé druhé $${texC(v[1])}$. Směr a délku změníš za čtvereček na konci šipky.`;
    vystup = (
      <>
        {!vejde && <p class="mz-varovani">Obraz se do obrázku celý nevejde. Posuň trojúhelník blíž k počátku.</p>}
        <div class="tabulka-obal ms-tabulka">
          <table>
            <thead>
              <tr>
                <th scope="col">vzor</th>
                <th scope="col">obraz</th>
              </tr>
            </thead>
            <tbody>
              {T.map((P, i) => (
                <tr key={i}>
                  <td>
                    <TextSMat text={`$${texJ('ABC'[i], P)}$`} />
                  </td>
                  <td>
                    <TextSMat text={`$${texJ(ciary[i], Q[i])}$`} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p class="mz-komentar">
          <TextSMat text={volba === 'posun' ? posun : PRAVIDLO[volba]} />
        </p>
      </>
    );
  }

  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{NAZVY[rezim][1]}</h3>
        </div>
        {rezimy.length > 1 && (
          <div class="seg" role="group" aria-label="Co model ukazuje">
            {rezimy.map((r) => (
              <button key={r} type="button" aria-pressed={rezim === r} onClick={() => setRezim(r)}>
                {NAZVY[r][0]}
              </button>
            ))}
          </div>
        )}
      </div>
      <p class="mz-napoveda">{rezim === 'bod' ? 'Bod A posouvej' : 'Vrcholy posouvej'} myší nebo prstem. Na klávesnici: Tab vybere bod, šipky ho posunou.</p>
      {rezim === 'zobrazeni' && (
        <div class="seg ms-volby" role="group" aria-label="Zobrazení">
          {VOLBY.map(([k, t]) => (
            <button key={k} type="button" aria-pressed={volba === k} onClick={() => setVolba(k)}>
              {t}
            </button>
          ))}
        </div>
      )}
      <div class="ms-obrazek">
        <ObrazekZobrazeni o={obr} uchopy={uchopy} m={28} />
      </div>
      <div aria-live="polite">{vystup}</div>
      <style>{`
        .ms-obrazek { max-width: 400px; margin: 0 auto; }
        .ms-volby { display: flex; flex-wrap: wrap; justify-content: center; margin: 0 auto 8px; width: fit-content; max-width: 100%; }
        @media (max-width: 640px) { .ms-volby { display: grid; grid-auto-flow: row; grid-template-columns: 1fr 1fr; width: auto; } }
        .ms-hlavni { text-align: center; font-size: 1.25rem; margin: 8px 0 2px; }
        .ms-body { display: flex; flex-wrap: wrap; justify-content: center; gap: 2px 14px; font-size: 1.05rem; }
        .ms-tabulka table { width: auto; margin: 6px auto; }
        .mz-napoveda { margin: 4px 0 8px; color: var(--ink-3); font-size: .88rem; text-align: center; }
        .mz-komentar { margin: 6px 0; color: var(--ink-2); text-align: center; }
        .mz-varovani { margin: 4px 0; color: var(--warn); text-align: center; font-weight: 600; }
      `}</style>
    </div>
  );
}
