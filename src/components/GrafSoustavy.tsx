// Graf soustavy dvou lineárních rovnic (téma 2.55): soustava souřadnic se čtvercovou mřížkou,
// obě přímky v různých barvách, body z tabulek, průsečík a případně zkoušený bod (model).
// Pod grafem je legenda s rovnicemi přímek (KaTeX).

import { useId } from 'preact/hooks';
import Tex from './Tex';
import type { GrafSoustavyZadani } from '../lib/soustavy';

const W = 340;
const M = 22;
const BARVY = ['var(--frac-a)', 'var(--frac-b)'];
const JMENA = ['p', 'q'];

const cislo = (x: number) => String(Math.round(x * 100) / 100).replace('.', ',').replace('-', '−');

/** Popis grafu pro čtečku obrazovky. */
export function popisGrafu(g: GrafSoustavyZadani): string {
  const pr = g.primky.map((p, i) => `přímka ${JMENA[i]}: ${p.tex.replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1/$2').replace(/-/g, 'minus ')}`).join(', ');
  let t = `Soustava souřadnic, osa x od ${g.x[0]} do ${g.x[1]}, osa y od ${g.y[0]} do ${g.y[1]}. Nakreslené jsou dvě přímky, ${pr}.`;
  if (g.prusecik) t += ` Průsečík je bod [${cislo(g.prusecik[0])}; ${cislo(g.prusecik[1])}].`;
  if (g.bod) t += ` Zkoušený bod je [${cislo(g.bod[0])}; ${cislo(g.bod[1])}].`;
  return t;
}

export default function GrafSoustavy({ g, popis }: { g: GrafSoustavyZadani; popis?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [x0, x1] = g.x;
  const [y0, y1] = g.y;
  const s = (W - 2 * M) / (x1 - x0);
  const H = s * (y1 - y0) + 2 * M;
  const sx = (x: number) => M + (x - x0) * s;
  const sy = (y: number) => H - M - (y - y0) * s;
  const rozsah = Math.max(x1 - x0, y1 - y0);
  const krokPopisu = rozsah > 24 ? 5 : rozsah > 13 ? 2 : 1;
  const xs = Array.from({ length: x1 - x0 + 1 }, (_, i) => x0 + i);
  const ys = Array.from({ length: y1 - y0 + 1 }, (_, i) => y0 + i);
  const osaX = y0 <= 0 && y1 >= 0 ? 0 : y0;
  const osaY = x0 <= 0 && x1 >= 0 ? 0 : x0;
  const cara = (a: number, b: number, c: number) => {
    if (b !== 0) {
      const xa = x0 - 1;
      const xb = x1 + 1;
      return [sx(xa), sy((c - a * xa) / b), sx(xb), sy((c - a * xb) / b)];
    }
    const x = c / a;
    return [sx(x), sy(y0 - 1), sx(x), sy(y1 + 1)];
  };
  return (
    <figure class="graf-soustavy">
      <svg viewBox={`0 0 ${W} ${H.toFixed(1)}`} role="img" aria-label={popis ?? popisGrafu(g)}>
        <defs>
          <clipPath id={`gs${id}`}>
            <rect x={sx(x0)} y={sy(y1)} width={sx(x1) - sx(x0)} height={sy(y0) - sy(y1)} />
          </clipPath>
        </defs>
        {xs.map((x) => (
          <line key={`gx${x}`} x1={sx(x)} x2={sx(x)} y1={sy(y0)} y2={sy(y1)} stroke="var(--line)" stroke-width={1} />
        ))}
        {ys.map((y) => (
          <line key={`gy${y}`} x1={sx(x0)} x2={sx(x1)} y1={sy(y)} y2={sy(y)} stroke="var(--line)" stroke-width={1} />
        ))}
        {/* osy */}
        <line x1={sx(x0)} x2={sx(x1) + 8} y1={sy(osaX)} y2={sy(osaX)} stroke="var(--ink)" stroke-width={1.5} />
        <line x1={sx(osaY)} x2={sx(osaY)} y1={sy(y0)} y2={sy(y1) - 8} stroke="var(--ink)" stroke-width={1.5} />
        <path d={`M ${sx(x1) + 8} ${sy(osaX)} l -7 -4 v 8 z`} fill="var(--ink)" />
        <path d={`M ${sx(osaY)} ${sy(y1) - 8} l -4 7 h 8 z`} fill="var(--ink)" />
        <text x={sx(x1) + 6} y={sy(osaX) + 16} text-anchor="end" font-size="12" font-weight="700" fill="var(--ink)" font-style="italic">
          {g.nez?.[0] ?? 'x'}
        </text>
        <text x={sx(osaY) + 8} y={sy(y1) - 2} font-size="12" font-weight="700" fill="var(--ink)" font-style="italic">
          {g.nez?.[1] ?? 'y'}
        </text>
        {xs.map((x) =>
          x !== osaY && x % krokPopisu === 0 && x !== x1 ? (
            <text key={`tx${x}`} x={sx(x)} y={sy(osaX) + 13} text-anchor="middle" font-size="10" fill="var(--ink-2)">
              {cislo(x)}
            </text>
          ) : null,
        )}
        {ys.map((y) =>
          y !== osaX && y % krokPopisu === 0 && y !== y1 ? (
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
        {/* přímky */}
        <g clip-path={`url(#gs${id})`}>
          {g.primky.map((p, i) => {
            const [a, b, c, d] = cara(p.a, p.b, p.c);
            return <line key={`p${i}`} x1={a} y1={b} x2={c} y2={d} stroke={BARVY[i]} stroke-width={2.6} stroke-linecap="round" stroke-dasharray={i === 1 && g.primky.length === 2 && splyvaji(g) ? '8 6' : undefined} />;
          })}
        </g>
        {(g.body ?? []).map(([x, y, i], k) => (
          <circle key={`b${k}`} cx={sx(x)} cy={sy(y)} r={4} fill={BARVY[i]} stroke="var(--bg-elev)" stroke-width={1.5} />
        ))}
        {g.prusecik && (
          <g>
            <circle cx={sx(g.prusecik[0])} cy={sy(g.prusecik[1])} r={6.5} fill="var(--ink)" stroke="var(--bg-elev)" stroke-width={2} />
            <text x={sx(g.prusecik[0]) + 9} y={sy(g.prusecik[1]) - 8} font-size="13" font-weight="700" fill="var(--ink)" style="paint-order: stroke; stroke: var(--bg-elev); stroke-width: 4px;">
              P
            </text>
          </g>
        )}
        {g.bod && (
          <g>
            <circle cx={sx(g.bod[0])} cy={sy(g.bod[1])} r={7} fill="none" stroke="var(--accent)" stroke-width={3} />
            <circle cx={sx(g.bod[0])} cy={sy(g.bod[1])} r={2.5} fill="var(--accent)" />
          </g>
        )}
      </svg>
      <figcaption class="gs-legenda">
        {g.primky.map((p, i) => (
          <span key={i} class="gs-polozka">
            <span class="gs-vzorek" style={{ background: BARVY[i] }} aria-hidden="true" />
            <Tex t={`${JMENA[i]}\\colon\\ ${p.tex}`} />
          </span>
        ))}
        {g.prusecik && (
          <span class="gs-polozka">
            <span class="gs-bod" aria-hidden="true" />
            <Tex t={`P[${cislo(g.prusecik[0]).replace('−', '-').replace(',', '{,}')};\\ ${cislo(g.prusecik[1]).replace('−', '-').replace(',', '{,}')}]`} />
          </span>
        )}
      </figcaption>
    </figure>
  );
}

/** Splývají přímky? Druhou pak kreslíme čárkovaně, aby byla vidět i první. */
function splyvaji(g: GrafSoustavyZadani): boolean {
  const [p, q] = g.primky;
  const det = p.a * q.b - q.a * p.b;
  if (Math.abs(det) > 1e-9) return false;
  return Math.abs(p.a * q.c - q.a * p.c) < 1e-9 && Math.abs(p.b * q.c - q.b * p.c) < 1e-9;
}
