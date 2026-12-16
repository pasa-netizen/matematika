// Graf lineární funkce (téma 2.58): soustava souřadnic se čtvercovou mřížkou (krok mřížky může být
// i 5, 10, 50 … u slovních úloh), přímky nebo úsečky (po částech lineární funkce) v různých barvách
// s písmenem u přímky, body se jménem (A, P_x …) a schod, který ukazuje směrnici: o 1 doprava
// a o k nahoru nebo dolů. Pod grafem je legenda s předpisy (KaTeX).
// Téma 2.57 přidává lomené čáry a křivky zadané body (graf závislosti, nelineární funkce, útvar, který
// není grafem funkce), čárkované pomocné úsečky (cesta od osy ke grafu při čtení z grafu, svislá
// přímka) a prázdné kroužky (krajní bod, který ke grafu nepatří).

import { useId } from 'preact/hooks';
import Tex from './Tex';
import type { CaraG, GrafFunkceZadani, KrivkaG } from '../lib/linearni-funkce';

const W = 300;
const BARVY = ['var(--frac-a)', 'var(--frac-b)', 'var(--frac-c)'];

const cislo = (x: number) => String(Math.round(x * 1000) / 1000).replace('.', ',').replace('-', '−');

/** Úsek přímky uvnitř obdélníku [x0, x1] × [y0, y1], nebo null. */
function orizni(c: CaraG, x0: number, x1: number, y0: number, y1: number): [number, number, number, number] | null {
  let a = Math.max(x0, c.od ?? -Infinity);
  let b = Math.min(x1, c.do ?? Infinity);
  if (a > b) return null;
  if (c.k !== 0) {
    const xa = (y0 - c.q) / c.k;
    const xb = (y1 - c.q) / c.k;
    a = Math.max(a, Math.min(xa, xb));
    b = Math.min(b, Math.max(xa, xb));
    if (a > b + 1e-9) return null;
  } else if (c.q < y0 - 1e-9 || c.q > y1 + 1e-9) return null;
  return [a, c.k * a + c.q, b, c.k * b + c.q];
}

/** Jméno bodu s dolním indexem: „P_x“ → P a malé x níž. */
function JmenoBodu({ t, x, y, anchor = 'start' }: { t: string; x: number; y: number; anchor?: string }) {
  const [hl, idx] = t.split('_');
  return (
    <text x={x} y={y} text-anchor={anchor} font-size="13" font-weight="700" fill="var(--ink)" style="paint-order: stroke; stroke: var(--bg-elev); stroke-width: 4px;">
      {hl}
      {idx && (
        <tspan font-size="10" dy="3" font-style="italic">
          {idx}
        </tspan>
      )}
    </text>
  );
}

/** Popis grafu pro čtečku obrazovky. */
export function popisGrafuFunkce(g: GrafFunkceZadani): string {
  const prepis = (t: string) => t.replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1/$2').replace(/\{,\}/g, ',').replace(/-/g, 'minus ').replace(/\\[a-z]+/g, '');
  const cary = g.cary
    .map((c, i) => {
      const jm = c.jmeno ? `${c.jmeno}: ` : '';
      const co = c.tex ? prepis(c.tex) : `přímka se směrnicí ${cislo(c.k)} a absolutním členem ${cislo(c.q)}`;
      const usek = c.od !== undefined && c.do !== undefined ? ` od x = ${cislo(c.od)} do x = ${cislo(c.do)}` : '';
      return `${i + 1}. ${jm}${co}${usek}`;
    })
    .join('; ');
  const krivky = (g.krivky ?? []).map((k, i) => `${g.cary.length + i + 1}. ${k.jmeno ? `${k.jmeno}: ` : ''}${k.popis ?? (k.tex ? prepis(k.tex) : k.body.length <= 16 ? `lomená čára přes body ${k.body.map((b) => `[${cislo(b[0])}; ${cislo(b[1])}]`).join(', ')}` : 'křivka')}`);
  let t = `Soustava souřadnic, osa ${g.popisX ?? 'x'} od ${cislo(g.x[0])} do ${cislo(g.x[1])}, osa ${g.popisY ?? 'y'} od ${cislo(g.y[0])} do ${cislo(g.y[1])}${g.krokX && g.krokX !== 1 ? `, mřížka po ${cislo(g.krokX)} vodorovně a po ${cislo(g.krokY ?? 1)} svisle` : ''}.${cary || krivky.length ? ` Nakreslené: ${[cary, ...krivky].filter(Boolean).join('; ')}.` : ''}`;
  if (g.body?.length) t += ` Body: ${g.body.map((b) => `${b.jmeno ? `${b.jmeno.replace('_', ' ')} ` : ''}[${cislo(b.x)}; ${cislo(b.y)}]${b.prazdny ? ' (prázdný kroužek, ke grafu nepatří)' : ''}`).join(', ')}.`;
  return t;
}

export default function GrafFunkce({ g, popis }: { g: GrafFunkceZadani; popis?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [x0, x1] = g.x;
  const [y0, y1] = g.y;
  const kx = g.krokX ?? 1;
  const ky = g.krokY ?? 1;
  const nx = Math.round((x1 - x0) / kx);
  const ny = Math.round((y1 - y0) / ky);
  const delkaPopisu = Math.max(...[y0, y1].map((v) => cislo(v).length));
  const ML = 14 + delkaPopisu * 6;
  const MR = 22;
  const MT = 22;
  const MB = 24;
  let s = (W - ML - MR) / nx;
  if (s * ny > 400) s = 400 / ny;
  const Wc = ML + MR + s * nx;
  const H = MT + MB + s * ny;
  const sx = (x: number) => ML + ((x - x0) / kx) * s;
  const sy = (y: number) => MT + ((y1 - y) / ky) * s;
  const xs = Array.from({ length: nx + 1 }, (_, i) => x0 + i * kx);
  const ys = Array.from({ length: ny + 1 }, (_, i) => y0 + i * ky);
  // popisky čísel jen tak husté, aby se nepřekrývaly (číslice mají ve velikosti 10 asi 5,6 jednotky)
  const sirkaPopisu = (x: number) => cislo(x).length * 5.6;
  const nejsirsi = Math.max(...xs.map(sirkaPopisu));
  const krokPopisuX = [1, 2, 5, 10].find((k) => s * k >= nejsirsi + 5 && (nx <= 13 || k > 1) && (nx <= 24 || k >= 5)) ?? 10;
  const krokPopisuY = [1, 2, 5, 10].find((k) => s * k >= 12 && (ny <= 13 || k > 1) && (ny <= 24 || k >= 5)) ?? 10;
  // popisek čísla nesmí narazit do názvu osy x vpravo
  const zacatekNazvuX = sx(x1) + 10 - (g.popisX ?? 'x').length * 7;
  const osaX = y0 <= 0 && y1 >= 0 ? 0 : y0;
  const osaY = x0 <= 0 && x1 >= 0 ? 0 : x0;
  // popisek 0 u počátku: popisky hned vedle něj (při husté mřížce) se vynechají, aby se nesrazily („−10“)
  const nulaVPocatku = osaX === 0 && osaY === 0;
  const krivky: KrivkaG[] = g.krivky ?? [];
  const barvaK = (k: KrivkaG, i: number) => BARVY[(k.barva ?? g.cary.length + i) % BARVY.length];
  const legenda = (g.legenda ?? true) && (g.cary.some((c) => c.tex) || krivky.some((k) => k.tex));
  return (
    <figure class="graf-funkce">
      <svg viewBox={`0 0 ${Wc.toFixed(1)} ${H.toFixed(1)}`} style={{ maxWidth: `${Math.round(Wc + 40)}px` }} role="img" aria-label={popis ?? popisGrafuFunkce(g)}>
        <defs>
          <clipPath id={`gf${id}`}>
            <rect x={sx(x0) - 2} y={sy(y1) - 2} width={sx(x1) - sx(x0) + 4} height={sy(y0) - sy(y1) + 4} />
          </clipPath>
        </defs>
        {xs.map((x) => (
          <line key={`gx${x}`} x1={sx(x)} x2={sx(x)} y1={sy(y0)} y2={sy(y1)} stroke="var(--line)" stroke-width={1} />
        ))}
        {ys.map((y) => (
          <line key={`gy${y}`} x1={sx(x0)} x2={sx(x1)} y1={sy(y)} y2={sy(y)} stroke="var(--line)" stroke-width={1} />
        ))}
        {/* osy */}
        <line x1={sx(x0)} x2={sx(x1) + 10} y1={sy(osaX)} y2={sy(osaX)} stroke="var(--ink)" stroke-width={1.5} />
        <line x1={sx(osaY)} x2={sx(osaY)} y1={sy(y0)} y2={sy(y1) - 10} stroke="var(--ink)" stroke-width={1.5} />
        <path d={`M ${sx(x1) + 10} ${sy(osaX)} l -7 -4 v 8 z`} fill="var(--ink)" />
        <path d={`M ${sx(osaY)} ${sy(y1) - 10} l -4 7 h 8 z`} fill="var(--ink)" />
        <text x={sx(x1) + 10} y={sy(osaX) + 17} text-anchor="end" font-size="12" font-weight="700" fill="var(--ink)" font-style="italic">
          {g.popisX ?? 'x'}
        </text>
        <text x={sx(osaY) + 8} y={sy(y1) - 4} font-size="12" font-weight="700" fill="var(--ink)" font-style="italic">
          {g.popisY ?? 'y'}
        </text>
        {xs.map((x, i) =>
          !(x === 0 && osaY === 0 && osaX === 0) && i % krokPopisuX === 0 && i !== nx && sx(x) + sirkaPopisu(x) / 2 < zacatekNazvuX - 3 && !(nulaVPocatku && x < 0 && sx(x) + sirkaPopisu(x) / 2 > sx(0) - 12) ? (
            <text key={`tx${x}`} x={sx(x)} y={sy(osaX) + 13} text-anchor="middle" font-size="10" fill="var(--ink-2)">
              {cislo(x)}
            </text>
          ) : null,
        )}
        {ys.map((y, i) =>
          !(y === 0 && osaY === 0 && osaX === 0) && i % krokPopisuY === 0 && i !== ny && !(nulaVPocatku && y < 0 && sy(y) - sy(0) < 16) ? (
            <text key={`ty${y}`} x={sx(osaY) - 4} y={sy(y) + 3.5} text-anchor="end" font-size="10" fill="var(--ink-2)">
              {cislo(y)}
            </text>
          ) : null,
        )}
        {osaX === 0 && osaY === 0 && (
          <text x={sx(0) - 4} y={sy(0) + 13} text-anchor="end" font-size="10" fill="var(--ink-2)">
            0
          </text>
        )}
        {/* schod se směrnicí */}
        {g.schod && (
          <g>
            <line x1={sx(g.schod.x)} y1={sy(g.schod.y)} x2={sx(g.schod.x + g.schod.dx)} y2={sy(g.schod.y)} stroke="var(--accent)" stroke-width={2} stroke-dasharray="5 4" />
            <line x1={sx(g.schod.x + g.schod.dx)} y1={sy(g.schod.y)} x2={sx(g.schod.x + g.schod.dx)} y2={sy(g.schod.y + g.schod.dy)} stroke="var(--accent)" stroke-width={2} stroke-dasharray="5 4" />
            <text x={(sx(g.schod.x) + sx(g.schod.x + g.schod.dx)) / 2} y={sy(g.schod.y) + (g.schod.dy >= 0 ? 14 : -6)} text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent)" style="paint-order: stroke; stroke: var(--bg-elev); stroke-width: 3px;">
              {`+${cislo(g.schod.dx)}`}
            </text>
            {g.schod.dy !== 0 && (
              <text x={sx(g.schod.x + g.schod.dx) + 5} y={(sy(g.schod.y) + sy(g.schod.y + g.schod.dy)) / 2 + 4} font-size="11" font-weight="700" fill="var(--accent)" style="paint-order: stroke; stroke: var(--bg-elev); stroke-width: 3px;">
                {g.schod.dy > 0 ? `+${cislo(g.schod.dy)}` : cislo(g.schod.dy)}
              </text>
            )}
          </g>
        )}
        {/* pomocné čárkované úsečky (čtení z grafu, svislá přímka) */}
        {(g.pomocne ?? []).map(([ax, ay, bx, by], i) => (
          <line key={`p${i}`} x1={sx(ax)} y1={sy(ay)} x2={sx(bx)} y2={sy(by)} stroke="var(--accent)" stroke-width={1.8} stroke-dasharray="5 4" />
        ))}
        {/* lomené čáry a křivky */}
        <g clip-path={`url(#gf${id})`}>
          {krivky.map((k, i) => (
            <polyline
              key={`k${i}`}
              points={k.body.map(([x, y]) => `${sx(x).toFixed(2)},${sy(y).toFixed(2)}`).join(' ')}
              fill="none"
              stroke={barvaK(k, i)}
              stroke-width={2.6}
              stroke-linejoin="round"
              stroke-linecap="round"
              stroke-dasharray={k.carkovana ? '8 6' : undefined}
            />
          ))}
        </g>
        {krivky.map((k, i) => {
          if (!k.jmeno) return null;
          const uvnitr = k.body.filter(([x, y]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
          if (!uvnitr.length) return null;
          const [px, py] = uvnitr[Math.min(uvnitr.length - 1, Math.round((uvnitr.length - 1) * 0.85))];
          return (
            <text key={`kj${i}`} x={sx(px) - 6} y={sy(py) - 8} text-anchor="end" font-size="14" font-weight="700" font-style="italic" fill={barvaK(k, i)} style="paint-order: stroke; stroke: var(--bg-elev); stroke-width: 4px;">
              {k.jmeno}
            </text>
          );
        })}
        {/* přímky a úsečky */}
        <g clip-path={`url(#gf${id})`}>
          {g.cary.map((c, i) => {
            const u = orizni(c, c.od !== undefined ? c.od : x0 - kx, c.do !== undefined ? c.do : x1 + kx, y0 - ky, y1 + ky);
            if (!u) return null;
            return <line key={`c${i}`} x1={sx(u[0])} y1={sy(u[1])} x2={sx(u[2])} y2={sy(u[3])} stroke={BARVY[(c.barva ?? i) % BARVY.length]} stroke-width={2.6} stroke-linecap="round" stroke-dasharray={c.carkovana ? '8 6' : undefined} />;
          })}
        </g>
        {g.cary.map((c, i) => {
          if (!c.jmeno) return null;
          const u = orizni(c, x0, x1, y0, y1);
          if (!u) return null;
          const t = 0.82;
          const px = sx(u[0] + (u[2] - u[0]) * t);
          const py = sy(u[1] + (u[3] - u[1]) * t);
          const nad = c.k >= 0 ? -8 : 14;
          return (
            <text key={`j${i}`} x={px - 6} y={py + nad} text-anchor="end" font-size="14" font-weight="700" font-style="italic" fill={BARVY[(c.barva ?? i) % BARVY.length]} style="paint-order: stroke; stroke: var(--bg-elev); stroke-width: 4px;">
              {c.jmeno}
            </text>
          );
        })}
        {(g.body ?? []).map((b, k) => {
          const strana = b.popisek ?? (sx(b.x) < ML + (Wc - ML - MR) * 0.8 ? 'vpravo' : 'vlevo');
          const vpravo = strana === 'vpravo' || strana === 'vpravoDole';
          const dole = strana === 'vlevoDole' || strana === 'vpravoDole';
          return (
            <g key={`b${k}`}>
              {b.duty ? (
                <circle cx={sx(b.x)} cy={sy(b.y)} r={6} fill="none" stroke="var(--accent)" stroke-width={2.5} />
              ) : b.prazdny ? (
                <circle cx={sx(b.x)} cy={sy(b.y)} r={4.5} fill="var(--bg-elev)" stroke={BARVY[(b.barva ?? 0) % BARVY.length]} stroke-width={2.2} />
              ) : (
                <circle cx={sx(b.x)} cy={sy(b.y)} r={4.5} fill={BARVY[(b.barva ?? 0) % BARVY.length]} stroke="var(--bg-elev)" stroke-width={1.5} />
              )}
              {b.jmeno && <JmenoBodu t={b.jmeno} x={sx(b.x) + (vpravo ? 8 : -8)} y={sy(b.y) + (dole ? 18 : -8)} anchor={vpravo ? 'start' : 'end'} />}
            </g>
          );
        })}
      </svg>
      {legenda && (
        <figcaption class="gs-legenda">
          {g.cary.map((c, i) =>
            c.tex ? (
              <span key={i} class="gs-polozka">
                <span class="gs-vzorek" style={{ background: BARVY[(c.barva ?? i) % BARVY.length] }} aria-hidden="true" />
                <Tex t={c.jmeno ? `${c.jmeno}\\colon\\ ${c.tex}` : c.tex} />
              </span>
            ) : null,
          )}
          {krivky.map((k, i) =>
            k.tex ? (
              <span key={`k${i}`} class="gs-polozka">
                <span class="gs-vzorek" style={{ background: barvaK(k, i) }} aria-hidden="true" />
                <Tex t={k.jmeno ? `${k.jmeno}\\colon\\ ${k.tex}` : k.tex} />
              </span>
            ) : null,
          )}
        </figcaption>
      )}
    </figure>
  );
}
