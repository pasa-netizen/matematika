// Algebraické dlaždice k tématu 2.50 (Konrádová 2020, Kuchaříková 2022): velký čtverec x²,
// obdélník x, malý čtverec 1. Kladné jsou zelené, záporné červené a šrafované (aby se daly rozlišit
// i bez barev). Délka x není násobkem jednotky, aby nesváděla k domněnce, že x je určité číslo.
// Dva druhy obrázku: mnohočleny vedle sebe (sčítání a odčítání) a obdélník, jehož strany jsou
// násobené mnohočleny (násobení a dělení).

import { Fragment } from 'preact';
import Tex from './Tex';
import { dvojclenZapis, trojclenZapis, type DlazdiceZadani, type Dvojclen, type Trojclen } from '../lib/mnohocleny';

/** Zvětšení obrázku oproti souřadnicím (na úzkém displeji se zmenší přes max-width). */
const SKALA = 1.35;

export const U = 13;
export const X = 42;
const M = 4;

/** Šrafy záporné dlaždice: úsečky se sklonem 45° oříznuté obdélníkem. */
function srafy(x: number, y: number, w: number, h: number, key: string) {
  const out: preact.JSX.Element[] = [];
  for (let c = -w + 5; c < h; c += 7) {
    const x1 = Math.max(0, -c);
    const x2 = Math.min(w, h - c);
    if (x2 - x1 < 1) continue;
    out.push(<line key={`${key}s${c}`} x1={x + x1} y1={y + x1 + c} x2={x + x2} y2={y + x2 + c} stroke="var(--dl-minus)" stroke-width={1} opacity={0.7} />);
  }
  return out;
}

export interface DlazdiceProps {
  x: number;
  y: number;
  w: number;
  h: number;
  zn: number;
  k: string;
  /** vynulovaná dlaždice (nulový pár): jen přerušovaný obrys */
  nula?: boolean;
  /** zvýrazněná (právě otočená nebo přidaná) */
  nova?: boolean;
}

/** Jedna dlaždice. */
export function Dlazdice1({ x, y, w, h, zn, k, nula, nova }: DlazdiceProps) {
  if (nula) {
    return <rect key={k} x={x + 0.5} y={y + 0.5} width={w - 1} height={h - 1} rx={2} fill="none" stroke="var(--ink-3)" stroke-width={1} stroke-dasharray="3 3" />;
  }
  const kladna = zn > 0;
  return (
    <g key={k}>
      <rect x={x + 0.5} y={y + 0.5} width={w - 1} height={h - 1} rx={2} fill={kladna ? 'var(--dl-plus-soft)' : 'var(--dl-minus-soft)'} stroke={kladna ? 'var(--dl-plus)' : 'var(--dl-minus)'} stroke-width={nova ? 2.5 : 1.5} />
      {!kladna && srafy(x + 1, y + 1, w - 2, h - 2, k)}
    </g>
  );
}

/** Rozmístění dlaždic jednoho mnohočlenu ax² + bx + c: čtverce, obdélníky, sloupce jednotek po třech. */
export function rozlozTrojclen(t: Trojclen, nuly: Trojclen = { a: 0, b: 0, c: 0 }): { dl: DlazdiceProps[]; w: number; h: number } {
  const dl: DlazdiceProps[] = [];
  let x = 0;
  const pridej = (n: number, nul: number, w: number, h: number, jm: string, sloupec = 1) => {
    const celkem = Math.abs(n) + nul;
    for (let i = 0; i < celkem; i++) {
      const s = Math.floor(i / sloupec);
      const r = i % sloupec;
      dl.push({ x: x + s * (w + M), y: r * (h + M), w, h, zn: i < Math.abs(n) ? Math.sign(n) : 1, k: `${jm}${i}`, nula: i >= Math.abs(n) });
    }
    if (celkem) x += Math.ceil(celkem / sloupec) * (w + M) + M;
  };
  pridej(t.a, nuly.a, X, X, 'a');
  pridej(t.b, nuly.b, U, X, 'b');
  pridej(t.c, nuly.c, U, U, 'c', 3);
  return { dl, w: Math.max(x - M, U), h: X };
}

const pocetSlovy = (t: Trojclen) => {
  const casti: string[] = [];
  const co = (n: number, jm: [string, string, string]) => {
    if (!n) return;
    const a = Math.abs(n);
    casti.push(`${a} ${n > 0 ? (a === 1 ? 'kladný' : a < 5 ? 'kladné' : 'kladných') : a === 1 ? 'záporný' : a < 5 ? 'záporné' : 'záporných'} ${a === 1 ? jm[0] : a < 5 ? jm[1] : jm[2]}`);
  };
  co(t.a, ['velký čtverec', 'velké čtverce', 'velkých čtverců']);
  co(t.b, ['obdélník', 'obdélníky', 'obdélníků']);
  co(t.c, ['malý čtverec', 'malé čtverce', 'malých čtverců']);
  return casti.join(', ') || 'žádná dlaždice';
};

/** Jeden mnohočlen z dlaždic. */
export function SkupinaDlazdic({ t, popisek, nuly }: { t: Trojclen; popisek?: boolean; nuly?: Trojclen }) {
  const r = rozlozTrojclen(t, nuly);
  return (
    <figure class="dl-skupina">
      <svg viewBox={`-2 -2 ${r.w + 4} ${r.h + 4}`} width={(r.w + 4) * SKALA} height={(r.h + 4) * SKALA} role="img" aria-label={`Dlaždice: ${pocetSlovy(t)}.`}>
        {r.dl.map((d) => (
          <Dlazdice1 key={d.k} {...d} />
        ))}
      </svg>
      {popisek && (
        <figcaption>
          <Tex t={trojclenZapis(t)} />
        </figcaption>
      )}
    </figure>
  );
}

/** Díly strany obdélníku: dx + c → |d| dílů délky x, |c| dílů délky 1, se znaménky. */
export const dilyStrany = (d: Dvojclen) => [...Array.from({ length: Math.abs(d.x) }, () => ({ l: X, zn: Math.sign(d.x), x: true })), ...Array.from({ length: Math.abs(d.c) }, () => ({ l: U, zn: Math.sign(d.c), x: false }))];

/** Obdélník z dlaždic: svislá strana (radek) krát vodorovná strana (sloupec). */
export function ObdelnikDlazdic({ radek, sloupec, skryj, popisky }: { radek: Dvojclen; sloupec: Dvojclen; skryj?: boolean | 'obe'; popisky?: boolean }) {
  const R = dilyStrany(radek);
  const S = dilyStrany(sloupec);
  const G = 2;
  const okraj = U + 6;
  const sirka = S.reduce((s, d) => s + d.l + G, 0) - G;
  const vyska = R.reduce((s, d) => s + d.l + G, 0) - G;
  const el: preact.JSX.Element[] = [];
  // strany
  let x = okraj;
  S.forEach((d, i) => {
    el.push(skryj ? <rect key={`hs${i}`} x={x + 0.5} y={0.5} width={d.l - 1} height={U - 1} rx={2} fill="none" stroke="var(--ink-3)" stroke-dasharray="3 3" /> : <Dlazdice1 key={`hs${i}`} x={x} y={0} w={d.l} h={U} zn={d.zn} k={`hs${i}`} />);
    x += d.l + G;
  });
  let y = okraj;
  R.forEach((d, i) => {
    el.push(skryj === 'obe' ? <rect key={`vs${i}`} x={0.5} y={y + 0.5} width={U - 1} height={d.l - 1} rx={2} fill="none" stroke="var(--ink-3)" stroke-dasharray="3 3" /> : <Dlazdice1 key={`vs${i}`} x={0} y={y} w={U} h={d.l} zn={d.zn} k={`vs${i}`} />);
    y += d.l + G;
  });
  // vnitřek: každý díl svislé strany krát každý díl vodorovné
  y = okraj;
  const vyskyt = { kladne: 0, zaporne: 0 };
  R.forEach((r, i) => {
    let xx = okraj;
    S.forEach((s, j) => {
      const zn = r.zn * s.zn;
      if (zn > 0) vyskyt.kladne++;
      else vyskyt.zaporne++;
      el.push(<Dlazdice1 key={`in${i}-${j}`} x={xx} y={y} w={s.l} h={r.l} zn={zn} k={`in${i}-${j}`} />);
      xx += s.l + G;
    });
    y += r.l + G;
  });
  const W = okraj + sirka;
  const H = okraj + vyska;
  const popis = `Obdélník z dlaždic. Svislá strana ${skryj === 'obe' ? 'neznámá' : dvojclenZapis(radek).replace(/\^\{2\}/g, '²')}, vodorovná strana ${skryj ? 'neznámá' : dvojclenZapis(sloupec).replace(/\^\{2\}/g, '²')}. Uvnitř je ${vyskyt.kladne} kladných a ${vyskyt.zaporne} záporných dlaždic.`;
  return (
    <figure class="dl-obdelnik">
      {popisky && (
        <figcaption>
          svislá strana {skryj === 'obe' ? '?' : <Tex t={dvojclenZapis(radek)} />}, vodorovná strana {skryj ? '?' : <Tex t={dvojclenZapis(sloupec)} />}
        </figcaption>
      )}
      <svg viewBox={`-2 -2 ${W + 4} ${H + 4}`} width={(W + 4) * SKALA} height={(H + 4) * SKALA} role="img" aria-label={popis}>
        {el}
      </svg>
    </figure>
  );
}

/** Obrázek u zadání nebo v řešeném příkladu. */
export default function DlazdiceObrazek({ d }: { d: DlazdiceZadani }) {
  if (d.typ === 'obdelnik') {
    return (
      <div class="dl-obr">
        <ObdelnikDlazdic radek={d.radek} sloupec={d.sloupec} skryj={d.skryj} popisky={d.popisky} />
        <Legenda />
      </div>
    );
  }
  return (
    <div class="dl-obr">
      <div class="dl-rada">
        {d.skupiny.map((t, i) => (
          <Fragment key={i}>
            {i > 0 && (
              <span class="dl-op" aria-label={d.op === '-' ? 'minus' : 'plus'}>
                {d.op === '-' ? '−' : '+'}
              </span>
            )}
            <SkupinaDlazdic t={t} popisek={d.popisky} />
          </Fragment>
        ))}
      </div>
      <Legenda />
    </div>
  );
}

/** Vysvětlivky: tvary a barvy. */
export function Legenda() {
  return (
    <p class="dl-legenda">
      <span class="dl-leg">
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
          <Dlazdice1 x={1} y={1} w={18} h={18} zn={1} k="l1" />
        </svg>
        kladná
      </span>
      <span class="dl-leg">
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
          <Dlazdice1 x={1} y={1} w={18} h={18} zn={-1} k="l2" />
        </svg>
        záporná
      </span>
      <span class="dl-leg-text">
        velký čtverec <Tex t="x^2" />, obdélník <Tex t="x" />, malý čtverec <Tex t="1" />
      </span>
    </p>
  );
}
