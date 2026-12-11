import { useState } from 'preact/hooks';
import Tex from './Tex';
import GrafUmernosti from './GrafUmernosti';
import { delR, kratR, r, rozvoj, texR } from '../lib/mocniny-deseti';

type Rezim = 'prima' | 'neprima';

const NAZVY: Record<Rezim, string> = {
  prima: 'Přímá úměrnost: nákup',
  neprima: 'Nepřímá úměrnost: obdélník se stálým obsahem',
};

/** desetinné číslo ze zápisu „1.5“ */
const d = (s: string) => {
  const [c, des = ''] = s.split('.');
  return r(BigInt(c + des), 10n ** BigInt(des.length));
};
const DELKY = ['1', '1.5', '2', '2.5', '3', '4', '5', '6', '8', '10', '12'];

/**
 * Interaktivní model k tématu 2.46 (podle příkladů R. Blažkové: jogurty za stejnou cenu, obdélník
 * s obsahem 24 cm²). Přímá úměrnost: cena kusu a počet kusů, graf jsou body na přímce procházející
 * počátkem, podíl y : x je stále stejný. Nepřímá úměrnost: obdélník s pevným obsahem, délka
 * a šířka se mění v převrácených poměrech, součin je stále stejný, body leží na hyperbole.
 */
export default function ModelUmernost({ vychozi = 'prima' }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi);
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{NAZVY[rezim]}</h3>
        </div>
        <div class="seg" role="group" aria-label="Model">
          <button type="button" aria-pressed={rezim === 'prima'} onClick={() => setRezim('prima')}>
            Přímá
          </button>
          <button type="button" aria-pressed={rezim === 'neprima'} onClick={() => setRezim('neprima')}>
            Nepřímá
          </button>
        </div>
      </div>
      {rezim === 'prima' ? <ModelPrima /> : <ModelNeprima />}
      <style>{`
        .mu-posuvniky { display: grid; grid-template-columns: auto 1fr auto; gap: 6px 10px; align-items: center; max-width: 480px; margin: 0 auto 8px; }
        .mu-posuvniky label { font-weight: 600; color: var(--ink-2); font-size: .9rem; }
        .mu-posuvniky input[type=range] { width: 100%; min-width: 0; }
        .mu-hodnota { font-weight: 700; font-variant-numeric: tabular-nums; min-width: 4.5em; text-align: right; }
        .mu-radek { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: center; margin: 6px 0; }
        .mu-chip { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; }
        .mu-chip[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); font-weight: 700; }
        .mu-vypocet { text-align: center; font-size: 1.05rem; margin: 6px 0; overflow-x: auto; overflow-y: hidden; }
        .mu-komentar { margin: 8px 0 0; color: var(--ink-2); }
        .mu-tabulka { overflow-x: auto; margin: 6px auto; max-width: 520px; }
        .mu-tabulka table { border-collapse: collapse; margin: 0 auto; font-variant-numeric: tabular-nums; }
        .mu-tabulka th, .mu-tabulka td { border: 1px solid var(--line); padding: 4px 8px; text-align: center; }
        .mu-tabulka th { background: var(--bg-sunk); font-weight: 600; text-align: left; }
        .mu-tabulka td.mu-aktivni { background: var(--frac-b-soft); font-weight: 700; }
        .mu-obdelnik { display: block; width: 100%; max-width: 300px; height: auto; margin: 4px auto; }
        .mu-obdelnik text { font-family: var(--font); }
      `}</style>
    </div>
  );
}

function ModelPrima() {
  const [cena, setCena] = useState(8);
  const [kusy, setKusy] = useState(4);
  const xs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const krokY = cena * 10 <= 60 ? 10 : 20;
  const yMax = Math.ceil((cena * 10) / krokY) * krokY;
  const y = cena * kusy;
  return (
    <>
      <div class="mu-posuvniky">
        <label for="mu-cena">cena 1 kusu</label>
        <input id="mu-cena" type="range" min={2} max={20} value={cena} onInput={(e) => setCena(Number((e.target as HTMLInputElement).value))} />
        <span class="mu-hodnota">{cena} Kč</span>
        <label for="mu-kusy">počet kusů x</label>
        <input id="mu-kusy" type="range" min={1} max={10} value={kusy} onInput={(e) => setKusy(Number((e.target as HTMLInputElement).value))} />
        <span class="mu-hodnota">{kusy} ks</span>
      </div>
      <p class="mu-vypocet">
        <Tex t={`y = ${cena} \\cdot x = ${cena} \\cdot ${kusy} = ${y}\\ \\text{Kč}`} />
      </p>
      <div class="mu-tabulka">
        <table>
          <tbody>
            <tr>
              <th scope="row">x (ks)</th>
              {xs.slice(0, 5).map((x) => (
                <td key={x} class={x === kusy ? 'mu-aktivni' : ''}>
                  {x}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">y (Kč)</th>
              {xs.slice(0, 5).map((x) => (
                <td key={x} class={x === kusy ? 'mu-aktivni' : ''}>
                  {cena * x}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <GrafUmernosti g={{ druh: 'prima', k: cena, xMax: 10, yMax, krokX: 1, krokY, body: xs.map((x) => [x, cena * x] as [number, number]), cara: false, popisX: 'x (ks)', popisY: 'y (Kč)' }} aktivni={[kusy, y]} />
      <p class="mu-komentar">
        Kolikrát víc kusů koupíš, tolikrát víc zaplatíš: podíl <Tex t={`y : x = ${y} : ${kusy} = ${cena}`} /> je pro každý počet stejný. To je <strong>koeficient</strong> přímé úměrnosti, cena jednoho kusu. Body grafu leží na přímce, která prochází počátkem. Kupuješ jen celé kusy, a tak graf tvoří jednotlivé body, ne souvislá čára.
      </p>
    </>
  );
}

function ModelNeprima() {
  const [obsah, setObsah] = useState(24);
  const povolene = DELKY.map(d).filter((x) => {
    const y = delR(r(obsah), x);
    const des = rozvoj(y)?.des.length ?? 99;
    return des <= 2 && Number(y.c) / Number(y.j) <= 12;
  });
  const [index, setIndex] = useState(3);
  const i = Math.min(index, povolene.length - 1);
  const x = povolene[i];
  const y = delR(r(obsah), x);
  const xn = Number(x.c) / Number(x.j);
  const yn = Number(y.c) / Number(y.j);
  // obdélník ve čtvercové síti 1 cm, nejvýš 12 × 12
  const C = 22;
  const P = 6;
  const sit = [];
  for (let k = 0; k <= 12; k++) {
    sit.push(<line key={`v${k}`} x1={P + k * C} x2={P + k * C} y1={P} y2={P + 12 * C} stroke="var(--line)" stroke-width={1} />);
    sit.push(<line key={`h${k}`} x1={P} x2={P + 12 * C} y1={P + k * C} y2={P + k * C} stroke="var(--line)" stroke-width={1} />);
  }
  return (
    <>
      <div class="mu-radek" role="group" aria-label="Obsah obdélníku">
        <span>obsah</span>
        {[12, 24, 36].map((s) => (
          <button key={s} type="button" class="chip mu-chip" aria-pressed={obsah === s} onClick={() => setObsah(s)}>
            {s} cm²
          </button>
        ))}
      </div>
      <div class="mu-posuvniky">
        <label for="mu-delka">délka x</label>
        <input id="mu-delka" type="range" min={0} max={povolene.length - 1} value={i} onInput={(e) => setIndex(Number((e.target as HTMLInputElement).value))} />
        <span class="mu-hodnota">{texR(x).replace('{,}', ',')} cm</span>
      </div>
      <svg class="mu-obdelnik" viewBox={`0 0 ${12 * C + 2 * P} ${12 * C + 2 * P}`} role="img" aria-label={`Obdélník ${String(xn).replace('.', ',')} cm krát ${String(yn).replace('.', ',')} cm ve čtvercové síti, obsah ${obsah} cm².`}>
        {sit}
        <rect x={P} y={P + (12 - yn) * C} width={xn * C} height={yn * C} fill="var(--frac-a-soft)" stroke="var(--frac-a)" stroke-width={2.5} />
        <text x={P + (xn * C) / 2} y={P + 12 * C - 6} text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">
          x
        </text>
        <text x={P + xn * C + 6} y={P + (12 - yn / 2) * C + 4} font-size="13" font-weight="700" fill="var(--ink)">
          y
        </text>
      </svg>
      <p class="mu-vypocet">
        <Tex t={`y = \\frac{${obsah}}{x} = \\frac{${obsah}}{${texR(x)}} = ${texR(y)}\\ \\text{cm}`} />
      </p>
      <p class="mu-vypocet">
        <Tex t={`x \\cdot y = ${texR(x)} \\cdot ${texR(y)} = ${texR(kratR(x, y))}`} />
      </p>
      <GrafUmernosti
        g={{ druh: 'neprima', k: obsah, xMax: 12, yMax: 12, krokX: 1, krokY: 1, body: povolene.map((p) => [Number(p.c) / Number(p.j), obsah / (Number(p.c) / Number(p.j))] as [number, number]), cara: true, popisX: 'x (cm)', popisY: 'y (cm)' }}
        aktivni={[xn, yn]}
      />
      <p class="mu-komentar">
        Kolikrát se délka zvětší, tolikrát se šířka zmenší, protože obsah musí zůstat {obsah} cm². Součin <Tex t="x \cdot y" /> je pořád stejný, to je <strong>koeficient</strong> nepřímé úměrnosti. Body leží na křivce, které se říká <strong>hyperbola</strong>. Graf nikdy neprotne osy: obdélník s nulovou délkou by neměl žádný obsah.
      </p>
    </>
  );
}
