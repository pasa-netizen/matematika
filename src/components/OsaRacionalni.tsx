// Číselná osa pro racionální čísla (téma 2.12): celá čísla popsaná, každý celek rozdělený na díly,
// body se zlomkem nad osou, vzdálenost od nuly (absolutní hodnota) jako závorka pod osou.
import type { Zlomek } from '../lib/zlomky';

export interface BodQ {
  h: Zlomek;
  barva: string;
  /** popisek nad bodem: zlomek (výchozí), nebo vlastní text */
  text?: string;
  /** řádek popisku (0 těsně nad osou), aby se popisky blízkých bodů nepřekrývaly */
  radek?: number;
}

export interface UsekQ {
  od: Zlomek;
  do: Zlomek;
  barva: string;
  text?: string;
}

interface Props {
  od: number;
  do: number;
  /** na kolik dílů je rozdělený každý celek */
  dily: number;
  body?: BodQ[];
  useky?: UsekQ[];
  popis: string;
  /** kliknutí vrátí čitatele nejbližšího dílku (hodnota je čitatel / dily) */
  onKlik?: (citatel: number) => void;
}

const W = 360;
const OKRAJ = 22;
const hodnota = (z: Zlomek) => z.c / z.j;
export const textCisla = (n: number) => (n < 0 ? `−${-n}` : String(n));

/** Zlomek v SVG: čitatel nad čarou, jmenovatel pod ní, minus vlevo. */
export function SvgZlomek({ x, y, z, barva, velikost = 14 }: { x: number; y: number; z: Zlomek; barva: string; velikost?: number }) {
  const a = Math.abs(z.c);
  if (z.j === 1) {
    return (
      <text x={x} y={y} text-anchor="middle" font-size={velikost + 1} font-weight="800" fill={barva}>
        {textCisla(z.c)}
      </text>
    );
  }
  const sirka = Math.max(String(a).length, String(z.j).length) * velikost * 0.62 + 4;
  const posun = z.c < 0 ? 5 : 0;
  return (
    <g fill={barva} font-weight="800" font-size={velikost} text-anchor="middle">
      {z.c < 0 && (
        <text x={x - sirka / 2 - 2} y={y - velikost * 0.45 + 4}>
          −
        </text>
      )}
      <text x={x + posun} y={y - velikost * 0.9}>
        {a}
      </text>
      <line x1={x + posun - sirka / 2} x2={x + posun + sirka / 2} y1={y - velikost * 0.65} y2={y - velikost * 0.65} stroke={barva} stroke-width="1.6" />
      <text x={x + posun} y={y + velikost * 0.3}>
        {z.j}
      </text>
    </g>
  );
}

export default function OsaRacionalni({ od, do: doo, dily, body = [], useky = [], popis, onKlik }: Props) {
  const radky = body.length ? Math.max(...body.map((b) => b.radek ?? 0)) + 1 : 0;
  const Y = 22 + radky * 40;
  const yUseky = Y + 46;
  const H = yUseky + useky.length * 30 + 4;
  const x = (v: number) => OKRAJ + ((v - od) / (doo - od)) * (W - 2 * OKRAJ);
  const pocet = (doo - od) * dily;
  const carky = Array.from({ length: pocet + 1 }, (_, i) => i);

  function klik(e: MouseEvent) {
    if (!onKlik) return;
    const svg = e.currentTarget as SVGSVGElement;
    const r = svg.getBoundingClientRect();
    const vx = ((e.clientX - r.left) / r.width) * W;
    const i = Math.round(((vx - OKRAJ) / (W - 2 * OKRAJ)) * pocet);
    onKlik(od * dily + Math.max(0, Math.min(pocet, i)));
  }

  return (
    <svg class={`osa-celych${onKlik ? ' osa-klik' : ''}`} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={popis} onClick={onKlik ? klik : undefined}>
      {onKlik && <rect x="0" y="0" width={W} height={Y + 30} fill="transparent" />}
      <line x1={OKRAJ - 14} x2={W - OKRAJ + 14} y1={Y} y2={Y} stroke="var(--ink)" stroke-width="2" />
      <path d={`M ${W - OKRAJ + 14} ${Y} l -8 -5 l 0 10 z`} fill="var(--ink)" />
      {carky.map((i) => {
        const v = od + i / dily;
        const cele = i % dily === 0;
        const nula = cele && v === 0;
        return (
          <g key={`t${i}`}>
            <line
              x1={x(v)}
              x2={x(v)}
              y1={Y - (nula ? 12 : cele ? 9 : 5)}
              y2={Y + (nula ? 12 : cele ? 9 : 5)}
              stroke={cele ? 'var(--ink)' : 'var(--ink-3)'}
              stroke-width={nula ? 3 : cele ? 1.8 : 1.1}
            />
            {cele && (
              <text x={x(v)} y={Y + 27} text-anchor="middle" font-size="14" font-weight={nula ? 800 : 600} fill={v < 0 ? 'var(--ink-2)' : 'var(--ink)'}>
                {textCisla(Math.round(v))}
              </text>
            )}
          </g>
        );
      })}
      {useky.map((u, i) => {
        const y = yUseky + i * 30;
        const [a, b] = [x(Math.min(hodnota(u.od), hodnota(u.do))), x(Math.max(hodnota(u.od), hodnota(u.do)))];
        return (
          <g key={`u${i}`} stroke={u.barva} fill={u.barva}>
            <line x1={a} x2={a} y1={y - 8} y2={y + 2} stroke-width="2" />
            <line x1={b} x2={b} y1={y - 8} y2={y + 2} stroke-width="2" />
            <line x1={a} x2={b} y1={y} y2={y} stroke-width="2.5" />
            {u.text && (
              <text x={(a + b) / 2} y={y + 16} text-anchor="middle" font-size="13" font-weight="700" stroke="none">
                {u.text}
              </text>
            )}
          </g>
        );
      })}
      {body.map((b, i) => {
        const r = b.radek ?? 0;
        const yPop = Y - 18 - r * 40;
        return (
          <g key={`b${i}`}>
            {r > 0 && <line x1={x(hodnota(b.h))} x2={x(hodnota(b.h))} y1={yPop + 8} y2={Y - 8} stroke={b.barva} stroke-width="1" stroke-dasharray="2 3" />}
            <circle cx={x(hodnota(b.h))} cy={Y} r="7" fill={b.barva} stroke="var(--bg-elev)" stroke-width="2" />
            {b.text ? (
              <text x={x(hodnota(b.h))} y={yPop} text-anchor="middle" font-size="15" font-weight="800" fill={b.barva}>
                {b.text}
              </text>
            ) : (
              <SvgZlomek x={x(hodnota(b.h))} y={yPop} z={b.h} barva={b.barva} />
            )}
          </g>
        );
      })}
    </svg>
  );
}
