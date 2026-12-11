// Graf přímé nebo nepřímé úměrnosti v 1. kvadrantu (téma 2.46): mřížka, osy s čísly,
// přímka procházející počátkem, nebo větev hyperboly, a vyznačené body s pomocnými čarami k osám.

import type { GrafZadani } from '../lib/umernost';

const W = 340;
const H = 260;
const L = 40;
const R = 14;
const T = 24;
const B = 34;

const cislo = (x: number) => String(Math.round(x * 1000) / 1000).replace('.', ',');

/** Čísla na ose: každý krok, nebo každý druhý, když by jich bylo moc. */
function znacky(max: number, krok: number) {
  const out: number[] = [];
  for (let v = 0; v <= max + 1e-9; v += krok) out.push(Math.round(v * 1000) / 1000);
  const kazdy = out.length > 13 ? 2 : 1;
  return out.map((v, i) => ({ v, popis: i % kazdy === 0 }));
}

export default function GrafUmernosti({ g, aktivni }: { g: GrafZadani; /** bod, který se má zvýraznit víc a jen u něj kreslit pomocné čáry k osám (model) */ aktivni?: [number, number] }) {
  const kx = g.krokX ?? 1;
  const ky = g.krokY ?? 1;
  const sx = (x: number) => L + (x / g.xMax) * (W - L - R);
  const sy = (y: number) => H - B - (y / g.yMax) * (H - T - B);
  const gx = znacky(g.xMax, kx);
  const gy = znacky(g.yMax, ky);
  let cara = '';
  if (g.cara !== false) {
    if (g.druh === 'prima') {
      const x1 = Math.min(g.xMax, g.yMax / g.k);
      cara = `M ${sx(0)} ${sy(0)} L ${sx(x1)} ${sy(g.k * x1)}`;
    } else {
      const od = g.k / g.yMax;
      const body: string[] = [];
      for (let i = 0; i <= 120; i++) {
        const x = od + ((g.xMax - od) * i) / 120;
        body.push(`${i ? 'L' : 'M'} ${sx(x).toFixed(1)} ${sy(g.k / x).toFixed(1)}`);
      }
      cara = body.join(' ');
    }
  }
  const pts = g.body ?? [];
  const popis = `Graf ${g.druh === 'prima' ? 'přímé úměrnosti: přímka procházející počátkem' : 'nepřímé úměrnosti: větev hyperboly'}. Osa x do ${cislo(g.xMax)}, osa y do ${cislo(g.yMax)}.${pts.length ? ` Vyznačené body: ${pts.map(([x, y]) => `[${cislo(x)}; ${cislo(y)}]`).join(', ')}.` : ''}`;
  return (
    <figure class="graf-um">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={popis}>
        {gx.map(({ v }) => (
          <line key={`gx${v}`} x1={sx(v)} x2={sx(v)} y1={sy(0)} y2={sy(g.yMax)} stroke="var(--line)" stroke-width={1} />
        ))}
        {gy.map(({ v }) => (
          <line key={`gy${v}`} x1={sx(0)} x2={sx(g.xMax)} y1={sy(v)} y2={sy(v)} stroke="var(--line)" stroke-width={1} />
        ))}
        <line x1={sx(0)} x2={sx(g.xMax) + 8} y1={sy(0)} y2={sy(0)} stroke="var(--ink)" stroke-width={1.6} />
        <line x1={sx(0)} x2={sx(0)} y1={sy(0)} y2={sy(g.yMax) - 8} stroke="var(--ink)" stroke-width={1.6} />
        <path d={`M ${sx(g.xMax) + 8} ${sy(0)} l -7 -4 v 8 z`} fill="var(--ink)" />
        <path d={`M ${sx(0)} ${sy(g.yMax) - 8} l -4 7 h 8 z`} fill="var(--ink)" />
        {gx.map(({ v, popis: p }) =>
          p ? (
            <text key={`tx${v}`} x={sx(v)} y={sy(0) + 15} text-anchor="middle" font-size="11" fill="var(--ink-2)">
              {cislo(v)}
            </text>
          ) : null,
        )}
        {gy.map(({ v, popis: p }) =>
          p && v > 0 ? (
            <text key={`ty${v}`} x={sx(0) - 5} y={sy(v) + 4} text-anchor="end" font-size="11" fill="var(--ink-2)">
              {cislo(v)}
            </text>
          ) : null,
        )}
        <text x={sx(g.xMax)} y={H - 4} text-anchor="end" font-size="12" font-weight="700" fill="var(--ink)">
          {g.popisX ?? 'x'}
        </text>
        <text x={6} y={T - 4} font-size="12" font-weight="700" fill="var(--ink)">
          {g.popisY ?? 'y'}
        </text>
        {cara && <path d={cara} fill="none" stroke="var(--accent)" stroke-width={2.5} stroke-linecap="round" />}
        {pts.map(([x, y], i) => {
          const akt = !!aktivni && aktivni[0] === x && aktivni[1] === y;
          const voditka = !aktivni || akt;
          return (
          <g key={`b${i}`}>
            {voditka && <line x1={sx(x)} x2={sx(x)} y1={sy(0)} y2={sy(y)} stroke="var(--frac-b)" stroke-width={1.4} stroke-dasharray="4 3" />}
            {voditka && <line x1={sx(0)} x2={sx(x)} y1={sy(y)} y2={sy(y)} stroke="var(--frac-b)" stroke-width={1.4} stroke-dasharray="4 3" />}
            <circle cx={sx(x)} cy={sy(y)} r={akt ? 6.5 : 4.5} fill="var(--frac-b)" stroke="var(--bg-elev)" stroke-width={1.5} />
          </g>
          );
        })}
      </svg>
    </figure>
  );
}
