import { useState } from 'preact/hooks';
import Tex from './Tex';
import Stepper from './Stepper';
import GrafFunkce from './GrafFunkce';
import { dosazeni, grafNK, hodnota, nk, texZakladNK, type NK } from '../lib/neprima-kvadraticka';
import { prectiFunkci } from '../lib/funkce';
import { tc, texTabulky, type BodG } from '../lib/linearni-funkce';
import { zl, type Zlomek } from '../lib/zlomky';

type Druh = 'neprima' | 'kvadraticka';

/** Koeficienty, které jde nastavit: k u hyperboly (dělitelé, aby body padly do mřížky), a u paraboly. */
const K = [-12, -8, -6, -4, -3, -2, -1, 1, 2, 3, 4, 6, 8, 12];
const A: Zlomek[] = [zl(-3), zl(-2), zl(-1), zl(-1, 2), zl(-1, 4), zl(1, 4), zl(1, 2), zl(1), zl(2), zl(3)];
const C_MAX = 4;
const R = 6;

interface Ukol {
  text: string;
  body: [number, number][];
  splneno: (d: Druh, a: number, c: number) => boolean;
  proc: string;
}

/** Úkoly k pokusu: hyperbola bodem, kvadranty, parabola bodem, šířka paraboly, vrchol, průsečíky s osou x. */
const UKOLY: Ukol[] = [
  { text: 'Nastav nepřímou úměrnost, jejíž graf prochází bodem [2; 3].', body: [[2, 3]], splneno: (d, a) => d === 'neprima' && a === 6, proc: 'U nepřímé úměrnosti je součin x · y pro všechny body stejný: k = 2 · 3 = 6.' },
  { text: 'Nastav nepřímou úměrnost, jejíž graf prochází bodem [−2; 4].', body: [[-2, 4]], splneno: (d, a) => d === 'neprima' && a === -8, proc: 'k = x · y = (−2) · 4 = −8. Záporné k: větve leží ve II. a IV. kvadrantu.' },
  { text: 'Nastav parabolu s vrcholem v počátku, která prochází bodem [1; −2].', body: [[1, -2]], splneno: (d, a, c) => d === 'kvadraticka' && a === -2 && c === 0, proc: 'Pro x = 1 je y = a · 1² = a, a tak a = −2. Záporné a: parabola je otevřená dolů.' },
  { text: 'Nastav parabolu s vrcholem v počátku, která prochází bodem [2; 2].', body: [[2, 2]], splneno: (d, a, c) => d === 'kvadraticka' && a === 0.5 && c === 0, proc: '2 = a · 2², a tak a = 2 : 4 = 0,5. Parabola je širší než graf y = x², protože a je menší než 1.' },
  { text: 'Nastav parabolu s vrcholem [0; −3], která prochází bodem [1; −1].', body: [[0, -3], [1, -1]], splneno: (d, a, c) => d === 'kvadraticka' && a === 2 && c === -3, proc: 'Vrchol [0; −3] dává c = −3. Pak −1 = a · 1² − 3, a tak a = 2.' },
  { text: 'Nastav parabolu otevřenou dolů, která protíná osu x v bodech [−2; 0] a [2; 0] a osu y v bodě [0; 4].', body: [[-2, 0], [2, 0], [0, 4]], splneno: (d, a, c) => d === 'kvadraticka' && a === -1 && c === 4, proc: 'Vrchol [0; 4] dává c = 4. Z bodu [2; 0]: 0 = a · 4 + 4, a tak a = −1.' },
];

const cislo = (n: number) => String(n).replace('-', '−').replace('.', ',');

/**
 * Interaktivní model k tématu 2.59. Žák přepíná mezi nepřímou úměrností y = k/x a kvadratickou funkcí
 * y = ax² + c, mění koeficienty a sleduje graf (hyperbola, parabola), tabulku a bod na grafu, který
 * posouvá po ose x. U hyperboly se ukazuje, že součin x · y je stálý a že kladné k dává větve
 * v I. a III. kvadrantu (Wikipedie, LF UK HK); u paraboly vrchol [0; c], otevření podle znaménka a,
 * šířka podle velikosti a ve srovnání s y = x² (čárkovaně) a souměrnost podle osy y.
 * RVP ZV, Splněno: „Přiřadí funkci (lineární, nepřímá úměrnost a ryze kvadratická) vyjádřenou
 * předpisem k příslušnému grafu nebo tabulce a naopak.“
 */
export default function ModelNeprimaKvadraticka() {
  const [druh, setDruh] = useState<Druh>('neprima');
  const [ki, setKi] = useState(K.indexOf(6));
  const [ai, setAi] = useState(A.findIndex((a) => a.c === 1 && a.j === 1));
  const [c, setC] = useState(0);
  const [x0, setX0] = useState(2);
  const [ui, setUi] = useState(0);
  const [ukazUkol, setUkazUkol] = useState(false);

  const f: NK = druh === 'neprima' ? nk('neprima', K[ki], 0, { des: true }) : nk('kvadraticka', A[ai], c, { des: true });
  const an = f.a.c / f.a.j;
  const x = druh === 'neprima' && x0 === 0 ? 1 : x0;
  const y = hodnota(f, zl(x))!;
  const yn = y.c / y.j;
  const body: BodG[] = [];
  if (Math.abs(yn) <= R) body.push({ x, y: yn, jmeno: 'P', barva: 2 });
  if (druh === 'kvadraticka') body.push({ x: 0, y: c, jmeno: 'V', barva: 1, popisek: 'vpravoDole' });
  const ukol = UKOLY[ui];
  if (ukazUkol) for (const [bx, by] of ukol.body) body.push({ x: bx, y: by, duty: true });
  const srovnani = druh === 'kvadraticka' ? prectiFunkci('y = x^2') : null;
  const g = grafNK(srovnani && !(an === 1 && c === 0) ? [f.f, srovnani] : [f.f], body, { x: [-R, R], y: [-R, R], barvy: [0, 2], carkovane: [false, true], legenda: true });
  if (Math.abs(yn) <= R) g.pomocne = [[x, 0, x, yn], [x, yn, 0, yn]];
  const xs = druh === 'neprima' ? [-4, -2, -1, 1, 2, 4] : [-3, -2, -1, 0, 1, 2, 3];
  const ys = xs.map((v) => tc(hodnota(f, zl(v))!, true));
  const d = dosazeni(f, zl(x))!;
  const splneno = ukol.splneno(druh, an, druh === 'kvadraticka' ? c : 0);
  const tk = (i: number) => cislo(K[i]);
  const ta = (i: number) => tc(A[i], true).replace('{,}', ',').replace('-', '−').replace(/\\frac\{(\d+)\}\{(\d+)\}/, '$1/$2');
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>Pokus: hyperbola a parabola</h3>
        </div>
      </div>
      <div class="seg mnk-seg" role="group" aria-label="Druh funkce">
        {(
          [
            ['neprima', 'Nepřímá úměrnost'],
            ['kvadraticka', 'Kvadratická funkce'],
          ] as [Druh, string][]
        ).map(([k, t]) => (
          <button key={k} type="button" aria-pressed={druh === k} onClick={() => setDruh(k)}>
            {t}
          </button>
        ))}
      </div>
      <div class="mnk-ovladani">
        {druh === 'neprima' ? (
          <div class="mnk-cislo">
            <Tex t="k =" />
            <Stepper hodnota={ki} min={0} max={K.length - 1} onZmena={setKi} popis="Koeficient k" format={tk} />
          </div>
        ) : (
          <>
            <div class="mnk-cislo">
              <Tex t="a =" />
              <Stepper hodnota={ai} min={0} max={A.length - 1} onZmena={setAi} popis="Koeficient a" format={ta} />
            </div>
            <div class="mnk-cislo">
              <Tex t="c =" />
              <Stepper hodnota={c} min={-C_MAX} max={C_MAX} onZmena={setC} popis="Posunutí c" format={cislo} />
            </div>
          </>
        )}
        <div class="mnk-cislo">
          <span>bod P:</span>
          <Tex t="x =" />
          <Stepper hodnota={x0} min={-6} max={6} onZmena={(v) => setX0(druh === 'neprima' && v === 0 ? (v > x0 ? 1 : -1) : v)} popis="x bodu P" format={cislo} />
        </div>
      </div>
      <p class="mnk-predpis" aria-live="polite">
        <Tex t={texZakladNK(f)} />
      </p>
      <GrafFunkce g={g} />
      <div class="tabulka-obal mnk-tab">
        <Tex t={texTabulky('x', 'y', xs.map((v) => tc(zl(v))), ys)} blok />
      </div>
      <ul class="mnk-vlastnosti" aria-live="polite">
        <li>
          <strong>Bod P:</strong> <Tex t={`${d.tex}`} />
          {druh === 'neprima' && (
            <>
              , součin <Tex t={`x \\cdot y = ${tc(zl(x), true)} \\cdot ${y.c < 0 ? `(${tc(y, true)})` : tc(y, true)} = ${K[ki]}`} /> je pořád <Tex t="k" />.
            </>
          )}
          {druh === 'kvadraticka' && x !== 0 && (
            <>
              . Bod <Tex t={`[${-x};\\ ${tc(y, true)}]`} /> má stejné <Tex t="y" />: parabola je souměrná podle osy <Tex t="y" />.
            </>
          )}
          {Math.abs(yn) > R && ' (bod je mimo obrázek)'}
        </li>
        {druh === 'neprima' ? (
          <>
            <li>
              <strong>Hyperbola</strong> {an > 0 ? 've I. a III. kvadrantu (k > 0)' : 've II. a IV. kvadrantu (k < 0)'}. Osy neprotíná, jen se k nim blíží: <Tex t="x \neq 0" /> a <Tex t="y \neq 0" />.
            </li>
            <li>
              Na každé větvi zvlášť je funkce <strong>{an > 0 ? 'klesající' : 'rostoucí'}</strong>. Čím větší je <Tex t="|k|" />, tím dál od počátku větve jsou.
            </li>
          </>
        ) : (
          <>
            <li>
              <strong>Parabola</strong> s vrcholem <Tex t={`V[0;\\ ${c}]`} />, otevřená {an > 0 ? 'nahoru (a > 0): vrchol je nejnižší bod' : 'dolů (a < 0): vrchol je nejvyšší bod'}.
            </li>
            <li>
              {Math.abs(an) === 1 ? (
                <>Stejně široká jako graf <Tex t="y = x^2" /></>
              ) : Math.abs(an) > 1 ? (
                <>
                  <Tex t={`|a| > 1`} />: užší než graf <Tex t="y = x^2" /> (čárkovaně)
                </>
              ) : (
                <>
                  <Tex t={`|a| < 1`} />: širší než graf <Tex t="y = x^2" /> (čárkovaně)
                </>
              )}
              {c !== 0 && <>, posunutá o {Math.abs(c)} {c > 0 ? 'nahoru' : 'dolů'}</>}.
            </li>
          </>
        )}
      </ul>
      <div class="mnk-ukol">
        <p>
          <strong>
            Úkol {ui + 1} z {UKOLY.length}:
          </strong>{' '}
          {ukol.text}
        </p>
        {splneno ? <p class="mnk-ok">✓ Splněno. {ukol.proc}</p> : <p class="mnk-ne">Zatím ne. Přepni druh funkce, měň čísla a sleduj graf.</p>}
        <div class="mnk-tlacitka">
          <button type="button" class="btn btn-ghost" onClick={() => setUkazUkol(!ukazUkol)} aria-pressed={ukazUkol}>
            {ukazUkol ? 'Skrýt body z úkolu' : 'Ukázat body z úkolu v grafu'}
          </button>
          <button type="button" class="btn btn-ghost" onClick={() => setUi((ui + 1) % UKOLY.length)}>
            Další úkol
          </button>
        </div>
      </div>
      <style>{`
        .seg.mnk-seg { max-width: 100%; margin: 0 auto 8px; }
        .mnk-ovladani { display: flex; flex-wrap: wrap; gap: 8px 20px; justify-content: center; align-items: center; }
        .mnk-cislo { display: flex; align-items: center; gap: 8px; }
        .mnk-predpis { text-align: center; font-size: 1.2rem; margin: 8px 0 0; }
        .mnk-tab { display: flex; justify-content: center; }
        .mnk-vlastnosti { margin: 8px 0; padding-left: 1.2em; color: var(--ink-2); }
        .mnk-vlastnosti li { margin: 4px 0; }
        .mnk-ukol { border-top: 1px solid var(--line); margin-top: 10px; padding-top: 8px; }
        .mnk-ukol p { margin: 4px 0; }
        .mnk-ok { color: var(--ok); font-weight: 600; }
        .mnk-ne { color: var(--ink-3); }
        .mnk-tlacitka { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 6px; }
        .mnk-tlacitka button { min-height: 40px; }
      `}</style>
    </div>
  );
}
