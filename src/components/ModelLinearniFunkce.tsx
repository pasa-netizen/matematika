import { useState } from 'preact/hooks';
import Tex from './Tex';
import Stepper from './Stepper';
import GrafFunkce from './GrafFunkce';
import { lf, pruseciky, tc, texBod, texLF, type BodG, type GrafFunkceZadani } from '../lib/linearni-funkce';
import { zl, type Zlomek } from '../lib/zlomky';

/** Směrnice, které jde nastavit: celé a poloviny, aby graf šel po mřížce. */
const K: Zlomek[] = [zl(-3), zl(-2), zl(-3, 2), zl(-1), zl(-1, 2), zl(0), zl(1, 2), zl(1), zl(3, 2), zl(2), zl(3)];
const Q_MAX = 5;
const R = 6;

interface Ukol {
  text: string;
  /** body, které se mají ukázat v grafu */
  body: [number, number][];
  splneno: (k: number, q: number) => boolean;
  proc: string;
}

/** Úkoly k pokusu (graf přímé úměrnosti, posunutí, průsečíky, konstantní funkce). */
const UKOLY: Ukol[] = [
  { text: 'Nastav přímou úměrnost, jejíž graf prochází bodem [2; 4].', body: [[2, 4]], splneno: (k, q) => q === 0 && k === 2, proc: 'Přímá úměrnost má q = 0 a graf prochází počátkem. Z [0; 0] do [2; 4] stoupne o 4 na 2 dílky, a tak k = 4 : 2 = 2.' },
  { text: 'Nastav klesající funkci, jejíž graf protíná osu y v bodě [0; 3].', body: [[0, 3]], splneno: (k, q) => q === 3 && k < 0, proc: 'Průsečík s osou y určuje q = 3. Klesající funkce má k < 0, a tak vyhovuje každé záporné k.' },
  { text: 'Nastav funkci, jejíž graf prochází body [0; −2] a [2; 1].', body: [[0, -2], [2, 1]], splneno: (k, q) => q === -2 && k === 1.5, proc: 'Bod [0; −2] leží na ose y, a tak q = −2. Z něj do [2; 1] stoupne graf o 3 na 2 dílky: k = 3 : 2 = 1,5.' },
  { text: 'Nastav funkci, jejíž graf protíná osu x v bodě [4; 0] a osu y v bodě [0; 2].', body: [[4, 0], [0, 2]], splneno: (k, q) => q === 2 && k === -0.5, proc: 'Z průsečíku s osou y je q = 2. Z bodu [0; 2] do [4; 0] klesne graf o 2 na 4 dílky: k = −2 : 4 = −0,5.' },
  { text: 'Nastav funkci, jejíž graf je rovnoběžný s osou x a prochází bodem [3; −1].', body: [[3, -1]], splneno: (k, q) => k === 0 && q === -1, proc: 'Přímka rovnoběžná s osou x je graf konstantní funkce, k = 0. Všechny její body mají y = −1, a tak q = −1.' },
  { text: 'Nastav funkci, jejíž graf je rovnoběžný s grafem přímé úměrnosti y = −2x a protíná osu y v bodě [0; 4].', body: [[0, 4]], splneno: (k, q) => k === -2 && q === 4, proc: 'Rovnoběžné přímky mají stejnou směrnici k = −2. Posunutí na osu y v bodě [0; 4] dává q = 4.' },
];

/**
 * Interaktivní model k tématu 2.58. Žák nastavuje směrnici k a absolutní člen q a sleduje graf,
 * tabulku, schod (o 1 doprava, o k nahoru nebo dolů) a průsečíky s osami. Čárkovaně je vidět
 * přímá úměrnost y = kx se stejnou směrnicí: graf y = kx + q je její posunutí o q podél osy y (ČVUT,
 * LF UK, MFF UK; ČŠI: „zkoumání vztahu mezi koeficientem lineárního členu a růstem (resp. klesáním)
 * funkce, zkoumání významu absolutního členu“). RVP ZV, Na cestě: „Zobrazí lineární funkci graficky
 * a určí průsečíky grafu s osou x a y.“
 */
export default function ModelLinearniFunkce() {
  const [ki, setKi] = useState(7);
  const [q, setQ] = useState(1);
  const [ui, setUi] = useState(0);
  const [ukazUkol, setUkazUkol] = useState(false);
  const k = K[ki];
  const kn = k.c / k.j;
  const f = lf(k, q, { des: k.j !== 1 });
  const p = pruseciky(f);
  const body: BodG[] = [{ x: 0, y: q, jmeno: 'P_y', barva: 0, popisek: 'vlevo' }];
  if (p.px !== null && p.px !== 'osa' && p.px.c !== 0 && Math.abs(p.px.c / p.px.j) <= R) body.push({ x: p.px.c / p.px.j, y: 0, jmeno: 'P_x', barva: 1, popisek: kn > 0 ? 'vlevo' : 'vpravo' });
  const ukol = UKOLY[ui];
  if (ukazUkol) for (const [x, y] of ukol.body) body.push({ x, y, duty: true });
  const prima = lf(k, 0, { des: k.j !== 1 });
  const g: GrafFunkceZadani = {
    x: [-R, R],
    y: [-R, R],
    cary: [{ k: kn, q, tex: texLF(f), barva: 0 }, ...(q !== 0 && kn !== 0 ? [{ k: kn, q: 0, tex: `${texLF(prima)}\\ \\text{(přímá úměrnost)}`, barva: 2, carkovana: true }] : [])],
    body,
    schod: kn !== 0 ? { x: 0, y: q, dx: 1, dy: kn } : undefined,
  };
  const t = (n: number) => String(n).replace('-', '−');
  const tk = (i: number) => tc(K[i], true).replace('{,}', ',').replace('-', '−');
  const xs = [-2, -1, 0, 1, 2];
  const druh = kn === 0 ? 'konstantní: graf je rovnoběžný s osou x' : kn > 0 ? 'rostoucí: graf zleva doprava stoupá' : 'klesající: graf zleva doprava klesá';
  const splneno = ukol.splneno(kn, q);
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>Pokus: co dělají čísla k a q</h3>
        </div>
      </div>
      <div class="mlf-ovladani">
        <div class="mlf-cislo">
          <Tex t="k =" />
          <Stepper hodnota={ki} min={0} max={K.length - 1} onZmena={setKi} popis="Směrnice k" format={tk} />
        </div>
        <div class="mlf-cislo">
          <Tex t="q =" />
          <Stepper hodnota={q} min={-Q_MAX} max={Q_MAX} onZmena={setQ} popis="Absolutní člen q" format={t} />
        </div>
      </div>
      <p class="mlf-predpis" aria-live="polite">
        <Tex t={texLF(f)} />
      </p>
      <GrafFunkce g={g} />
      <div class="tabulka-obal mlf-tab">
        <Tex t={`\\begin{array}{c|${xs.map(() => 'c').join('|')}} x & ${xs.join(' & ')} \\\\ \\hline y & ${xs.map((x) => tc(zl(k.c * x + q * k.j, k.j), true)).join(' & ')} \\end{array}`} blok />
      </div>
      <ul class="mlf-vlastnosti" aria-live="polite">
        <li>
          <strong>Směrnice</strong> <Tex t={`k = ${tc(k, true)}`} />: funkce je {druh}.{kn !== 0 && <> Schod: o 1 doprava a o <Tex t={tc(zl(Math.abs(k.c), k.j), true)} /> {kn > 0 ? 'nahoru' : 'dolů'}.</>}
        </li>
        <li>
          <strong>Absolutní člen</strong> <Tex t={`q = ${q}`} />: graf protíná osu y v bodě <Tex t={`P_y${texBod(zl(0), zl(q))}`} />.
        </li>
        <li>
          <strong>Průsečík s osou x:</strong>{' '}
          {p.px === null ? 'žádný, přímka je rovnoběžná s osou x.' : p.px === 'osa' ? 'graf leží na ose x.' : <Tex t={`P_x${texBod(p.px, zl(0), true)}`} />}
        </li>
        <li>
          {q === 0 && kn !== 0 ? (
            <>
              <strong>Přímá úměrnost:</strong> <Tex t="q = 0" />, graf prochází počátkem <Tex t="[0;\ 0]" />.
            </>
          ) : kn === 0 ? (
            <>
              <strong>Konstantní funkce</strong>, přímá úměrnost to není.
            </>
          ) : (
            <>
              <strong>Není přímá úměrnost:</strong> čárkovaná přímka <Tex t={texLF(prima)} /> je přímá úměrnost se stejnou směrnicí. Graf <Tex t={texLF(f)} /> je stejná přímka posunutá o <Tex t={t(Math.abs(q)).replace('−', '')} /> {q > 0 ? 'nahoru' : 'dolů'}.
            </>
          )}
        </li>
      </ul>
      <div class="mlf-ukol">
        <p>
          <strong>
            Úkol {ui + 1} z {UKOLY.length}:
          </strong>{' '}
          {ukol.text}
        </p>
        {splneno ? (
          <p class="mlf-ok">✓ Splněno. {ukol.proc}</p>
        ) : (
          <p class="mlf-ne">Zatím ne. Měň k a q a sleduj graf.</p>
        )}
        <div class="mlf-tlacitka">
          <button type="button" class="btn btn-ghost" onClick={() => setUkazUkol(!ukazUkol)} aria-pressed={ukazUkol}>
            {ukazUkol ? 'Skrýt body z úkolu' : 'Ukázat body z úkolu v grafu'}
          </button>
          <button type="button" class="btn btn-ghost" onClick={() => setUi((ui + 1) % UKOLY.length)}>
            Další úkol
          </button>
        </div>
      </div>
      <style>{`
        .mlf-ovladani { display: flex; flex-wrap: wrap; gap: 8px 24px; justify-content: center; align-items: center; }
        .mlf-cislo { display: flex; align-items: center; gap: 8px; }
        .mlf-predpis { text-align: center; font-size: 1.2rem; margin: 8px 0 0; }
        .mlf-tab { display: flex; justify-content: center; }
        .mlf-vlastnosti { margin: 8px 0; padding-left: 1.2em; color: var(--ink-2); }
        .mlf-vlastnosti li { margin: 4px 0; }
        .mlf-ukol { border-top: 1px solid var(--line); margin-top: 10px; padding-top: 8px; }
        .mlf-ukol p { margin: 4px 0; }
        .mlf-ok { color: var(--ok); font-weight: 600; }
        .mlf-ne { color: var(--ink-3); }
        .mlf-tlacitka { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 6px; }
        .mlf-tlacitka button { min-height: 40px; }
      `}</style>
    </div>
  );
}
