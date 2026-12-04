// Číselná osa s celými čísly: čárky po daném kroku, popisky, body, vzdálenosti (závorky pod osou).
// Používá ji zadání v procvičování, interaktivní model i kalkulačka k tématu 2.10.

export interface BodC {
  hodnota: number;
  barva: string;
  /** text nad bodem; výchozí je hodnota */
  popisek?: string;
}

export interface UsekC {
  od: number;
  do: number;
  barva: string;
  text?: string;
}

interface Props {
  od: number;
  do: number;
  /** hodnota jednoho dílku */
  krok?: number;
  /** které hodnoty popsat: výčet, každou čárku, nebo každou druhou */
  popsane?: number[] | 'vse' | 'sude';
  body?: BodC[];
  /** vzdálenosti nakreslené jako závorky pod osou */
  useky?: UsekC[];
  popis: string;
  /** kliknutí na osu vrátí nejbližší hodnotu na čárce */
  onKlik?: (hodnota: number) => void;
  /** popisek „záporná čísla / kladná čísla“ pod osou */
  popisStran?: boolean;
}

const W = 360;
const OKRAJ = 20;
export const textCislo = (n: number) => (n < 0 ? `−${-n}` : String(n));

/** Číselná osa jako SVG; škáluje se na šířku rodiče. */
export default function OsaCelych({ od, do: doo, krok = 1, popsane = 'vse', body = [], useky = [], popis, onKlik, popisStran }: Props) {
  const Y = body.length ? 58 : 30;
  const yUseky = Y + 44;
  const H = yUseky + useky.length * 30 + (popisStran ? 26 : 0) + 4;
  const x = (v: number) => OKRAJ + ((v - od) / (doo - od)) * (W - 2 * OKRAJ);
  const pocet = Math.round((doo - od) / krok);
  const hodnoty = Array.from({ length: pocet + 1 }, (_, i) => od + i * krok);
  const jePopsana = (v: number) =>
    popsane === 'vse' ? true : popsane === 'sude' ? (v / krok) % 2 === 0 : popsane.includes(v);

  function klik(e: MouseEvent) {
    if (!onKlik) return;
    const svg = e.currentTarget as SVGSVGElement;
    const r = svg.getBoundingClientRect();
    const vx = ((e.clientX - r.left) / r.width) * W;
    const i = Math.round(((vx - OKRAJ) / (W - 2 * OKRAJ)) * pocet);
    onKlik(od + Math.max(0, Math.min(pocet, i)) * krok);
  }

  return (
    <svg
      class={`osa-celych${onKlik ? ' osa-klik' : ''}`}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={popis}
      onClick={onKlik ? klik : undefined}
    >
      {onKlik && <rect x="0" y="0" width={W} height={Y + 30} fill="transparent" />}
      <line x1={OKRAJ - 14} x2={W - OKRAJ + 14} y1={Y} y2={Y} stroke="var(--ink)" stroke-width="2" />
      <path d={`M ${W - OKRAJ + 14} ${Y} l -8 -5 l 0 10 z`} fill="var(--ink)" />
      {hodnoty.map((v, i) => {
        const nula = v === 0;
        const pop = jePopsana(v);
        return (
          <g key={`t${v}`}>
            <line
              x1={x(v)}
              x2={x(v)}
              y1={Y - (nula ? 12 : pop ? 8 : 6)}
              y2={Y + (nula ? 12 : pop ? 8 : 6)}
              stroke="var(--ink)"
              stroke-width={nula ? 3 : 1.6}
            />
            {pop && (
              <text x={x(v)} y={Y + 26} text-anchor="middle" font-size={pocet > 16 ? 13 : 14} font-weight={nula ? 800 : 600} fill={v < 0 ? 'var(--ink-2)' : 'var(--ink)'}>
                {textCislo(v)}
              </text>
            )}
          </g>
        );
      })}
      {useky.map((u, i) => {
        const y = yUseky + i * 30;
        const [a, b] = [x(Math.min(u.od, u.do)), x(Math.max(u.od, u.do))];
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
      {body.map((b, i) => (
        <g key={`b${i}`}>
          <circle cx={x(b.hodnota)} cy={Y} r="7" fill={b.barva} stroke="var(--bg-elev)" stroke-width="2" />
          <text x={x(b.hodnota)} y={Y - 16} text-anchor="middle" font-size="15" font-weight="800" fill={b.barva}>
            {b.popisek ?? textCislo(b.hodnota)}
          </text>
        </g>
      ))}
      {popisStran && od < 0 && doo > 0 && (
        <g font-size="12" fill="var(--ink-3)" text-anchor="middle">
          <text x={(x(od) + x(0)) / 2} y={H - 8}>
            ← záporná čísla
          </text>
          <text x={(x(0) + x(doo)) / 2} y={H - 8}>
            kladná čísla →
          </text>
        </g>
      )}
    </svg>
  );
}
