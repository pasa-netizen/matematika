// Číselná osa se zlomky: celá čísla s popisky, jemné dělení podle jmenovatelů a body.

export interface BodOsy {
  /** hodnota bodu */
  c: number;
  j: number;
  /** popisek: zlomek se nakreslí pod sebe (čitatel, čára, jmenovatel); výchozí je hodnota bodu */
  popisek?: { c: number; j: number };
  barva: string;
  /** popisek nad osou (true) nebo pod ní */
  nahore?: boolean;
  /** písmeno místo hodnoty (bod A v zadání) */
  jmeno?: string;
}

interface Props {
  od: number;
  do: number;
  /** jmenovatelé, podle kterých se nakreslí jemné dílky (každý svou barvou) */
  deleni: { j: number; barva: string; nahore?: boolean }[];
  body: BodOsy[];
  popis: string;
}

const W = 360;
const OKRAJ = 20;

/** Číselná osa jako SVG; škáluje se na šířku rodiče a text se nedeformuje. */
export default function CiselnaOsa({ od, do: doo, deleni, body, popis }: Props) {
  const maDole = body.some((b) => b.nahore === false);
  const Y = 62;
  const H = maDole ? 150 : 100;
  const x = (v: number) => OKRAJ + ((v - od) / (doo - od)) * (W - 2 * OKRAJ);
  const cele = [];
  for (let n = od; n <= doo; n++) cele.push(n);
  return (
    <svg class="ciselna-osa" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={popis}>
      {deleni.map((d, i) =>
        Array.from({ length: (doo - od) * d.j + 1 }, (_, k) => {
          const v = od + k / d.j;
          const yy = d.nahore === false ? [Y, Y + 9] : [Y - 9, Y];
          return <line key={`d${i}-${k}`} x1={x(v)} x2={x(v)} y1={yy[0]} y2={yy[1]} stroke={d.barva} stroke-width="2" stroke-opacity="0.7" />;
        }),
      )}
      <line x1={OKRAJ - 12} x2={W - OKRAJ + 14} y1={Y} y2={Y} stroke="var(--ink)" stroke-width="2" />
      <path d={`M ${W - OKRAJ + 14} ${Y} l -8 -5 l 0 10 z`} fill="var(--ink)" />
      {cele.map((n) => (
        <g key={`c${n}`}>
          <line x1={x(n)} x2={x(n)} y1={Y - 13} y2={Y + 13} stroke="var(--ink)" stroke-width="2.5" />
          <text x={x(n)} y={Y + 30} text-anchor="middle" font-size="16" font-weight="700" fill="var(--ink)">
            {n < 0 ? `−${-n}` : n}
          </text>
        </g>
      ))}
      {body.map((b, i) => {
        const bx = x(b.c / b.j);
        const nahore = b.nahore !== false;
        return (
          <g key={`b${i}`}>
            <circle cx={bx} cy={Y} r="7" fill={b.barva} stroke="var(--bg-elev)" stroke-width="2" />
            {b.jmeno ? (
              <text x={bx} y={nahore ? Y - 18 : Y + 64} text-anchor="middle" font-size="17" font-weight="800" fill={b.barva}>
                {b.jmeno}
              </text>
            ) : (
              <ZlomekSvg x={bx} y={nahore ? Y - 52 : Y + 46} z={b.popisek ?? b} barva={b.barva} />
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** Zlomek nakreslený v SVG pod sebe; y je horní okraj čitatele. */
function ZlomekSvg({ x, y, z, barva }: { x: number; y: number; z: { c: number; j: number }; barva: string }) {
  const znam = z.c < 0 ? '−' : '';
  const c = Math.abs(z.c);
  if (z.j === 1) {
    return (
      <text x={x} y={y + 28} text-anchor="middle" font-size="17" font-weight="700" fill={barva}>
        {znam}
        {c}
      </text>
    );
  }
  const sirka = Math.max(String(c).length, String(z.j).length) * 10 + 6;
  return (
    <g fill={barva} font-size="16" font-weight="700" text-anchor="middle">
      {znam && (
        <text x={x - sirka / 2 - 8} y={y + 22}>
          −
        </text>
      )}
      <text x={x} y={y + 14}>{c}</text>
      <line x1={x - sirka / 2} x2={x + sirka / 2} y1={y + 18} y2={y + 18} stroke={barva} stroke-width="2" />
      <text x={x} y={y + 34}>{z.j}</text>
    </g>
  );
}
