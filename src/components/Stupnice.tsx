// Stupnice měřidla jako SVG (téma 2.16): pravítko s proužkem, teploměr, odměrný válec, váha,
// úhloměr a obecná stupnice se šipkou. Používá ji zadání v procvičování, řešené příklady i model.

import { popsaneHodnoty, NASTROJE, type StupniceZadani } from '../lib/jednotky';
import { textR } from '../lib/mocniny-deseti';

interface Props {
  s: StupniceZadani;
  /** popis pro čtečky obrazovky; výchozí neprozradí hodnotu */
  popis?: string;
}

/** Délka čárky: popsaná dlouhá, prostřední (polovina mezi popsanými) střední, ostatní krátká. */
function delkaCarky(i: number, popis: number, dlouha: number): number {
  if (i % popis === 0) return dlouha;
  if (popis % 2 === 0 && i % (popis / 2) === 0) return dlouha * 0.68;
  return dlouha * 0.42;
}

export default function Stupnice({ s, popis }: Props) {
  const od = Number(s.od);
  const dil = Number(s.dilek);
  const rozsah = dil * s.dilku;
  const t = (Number(s.hodnota) - od) / rozsah;
  const popisky = popsaneHodnoty(s).map(textR);
  const aria = popis ?? `${NASTROJE[s.nastroj][0].toUpperCase()}${NASTROJE[s.nastroj].slice(1)}: popsané hodnoty ${popisky.join(', ')} ${s.jednotka}.`;
  const carky = Array.from({ length: s.dilku + 1 }, (_, i) => i);
  let obsah;

  if (s.nastroj === 'uhlomer') {
    const cx = 170;
    const cy = 172;
    const R = 150;
    const bod = (deg: number, rr: number) => [cx + rr * Math.cos((deg * Math.PI) / 180), cy - rr * Math.sin((deg * Math.PI) / 180)];
    const h = Number(s.hodnota);
    const [rx, ry] = bod(h, R + 8);
    obsah = (
      <svg viewBox="0 0 340 186" class="stupnice-svg stupnice-uhlomer" role="img" aria-label={aria}>
        <path d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy} Z`} fill="var(--bg-elev)" stroke="var(--line-strong)" stroke-width="1.5" />
        {carky.map((i) => {
          const L = delkaCarky(i, 10, 16);
          const [x1, y1] = bod(i, R);
          const [x2, y2] = bod(i, R - L);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--ink-2)" stroke-width={i % 10 === 0 ? 1.4 : 0.8} />;
        })}
        {carky
          .filter((i) => i % 10 === 0)
          .map((i) => {
            const [x, y] = bod(i, R - 30);
            return (
              <text key={i} x={x} y={y + 4} text-anchor="middle" font-size="11" fill="var(--ink-2)">
                {i}
              </text>
            );
          })}
        <line x1={cx} y1={cy} x2={cx + R + 8} y2={cy} stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round" />
        <line x1={cx} y1={cy} x2={rx} y2={ry} stroke="var(--frac-b)" stroke-width="2.5" stroke-linecap="round" />
        <circle cx={cx} cy={cy} r="4" fill="var(--ink)" />
      </svg>
    );
  } else if (s.nastroj === 'teplomer' || s.nastroj === 'valec') {
    const Y0 = 318;
    const Y1 = 26;
    const y = (u: number) => Y0 - u * (Y0 - Y1);
    const yH = y(t);
    const teplomer = s.nastroj === 'teplomer';
    // teploměr: trubička, čárky vpravo; válec: čárky na levém okraji, popisky vlevo
    const xC = teplomer ? 104 : 92;
    obsah = (
      <svg viewBox="0 0 220 352" class="stupnice-svg stupnice-svisla" role="img" aria-label={aria}>
        {teplomer ? (
          <>
            <rect x="82" y="12" width="20" height="318" rx="10" fill="var(--bg-elev)" stroke="var(--line-strong)" stroke-width="1.5" />
            <circle cx="92" cy="332" r="15" fill="var(--bad)" stroke="var(--line-strong)" stroke-width="1.5" />
            <rect x="87" y={yH} width="10" height={334 - yH} fill="var(--bad)" />
          </>
        ) : (
          <>
            <path d={`M 90 10 L 90 ${Y0 + 8} Q 90 ${Y0 + 14} 96 ${Y0 + 14} L 164 ${Y0 + 14} Q 170 ${Y0 + 14} 170 ${Y0 + 8} L 170 10`} fill="var(--bg-elev)" stroke="var(--line-strong)" stroke-width="1.5" />
            <rect x="91" y={yH} width="78" height={Y0 + 13 - yH} fill="var(--frac-a-soft)" />
            <line x1="91" y1={yH} x2="169" y2={yH} stroke="var(--frac-a)" stroke-width="2" />
            <rect x="74" y={Y0 + 14} width="112" height="8" rx="3" fill="var(--line-strong)" />
          </>
        )}
        {carky.map((i) => {
          const L = delkaCarky(i, s.popis, 22);
          const yy = y(i / s.dilku);
          return <line key={i} x1={xC} y1={yy} x2={xC + L} y2={yy} stroke="var(--ink)" stroke-width={i % s.popis === 0 ? 1.4 : 0.8} />;
        })}
        {popisky.map((p, j) => (
          <text key={j} x={teplomer ? xC + 28 : 84} y={y((j * s.popis) / s.dilku) + 4} text-anchor={teplomer ? 'start' : 'end'} font-size="12" fill="var(--ink-2)">
            {p}
          </text>
        ))}
        <text x={teplomer ? 196 : 200} y="18" text-anchor="end" font-size="12" font-weight="700" fill="var(--ink-2)">
          {s.jednotka}
        </text>
      </svg>
    );
  } else {
    const X0 = 20;
    const X1 = 320;
    const x = (u: number) => X0 + u * (X1 - X0);
    const xH = x(t);
    const pravitko = s.nastroj === 'pravitko';
    const yB = pravitko ? 34 : 56;
    obsah = (
      <svg viewBox={`0 0 340 ${pravitko ? 88 : 90}`} class="stupnice-svg" role="img" aria-label={aria}>
        {pravitko ? (
          <>
            <rect x={x(0)} y="6" width={Math.max(0, xH - x(0))} height="20" fill="var(--frac-b-soft)" stroke="var(--frac-b)" stroke-width="1.5" />
            <rect x="8" y={yB} width="324" height="48" rx="4" fill="var(--bg-elev)" stroke="var(--line-strong)" stroke-width="1.5" />
          </>
        ) : (
          <>
            {s.nastroj === 'vaha' && <rect x="6" y="20" width="328" height="66" rx="10" fill="var(--bg-elev)" stroke="var(--line-strong)" stroke-width="1.5" />}
            <line x1={x(0)} y1={yB} x2={x(1)} y2={yB} stroke="var(--ink)" stroke-width="1.4" />
          </>
        )}
        {carky.map((i) => {
          const L = delkaCarky(i, s.popis, pravitko ? 16 : 18);
          const xx = x(i / s.dilku);
          return <line key={i} x1={xx} y1={yB} x2={xx} y2={pravitko ? yB + L : yB - L} stroke="var(--ink)" stroke-width={i % s.popis === 0 ? 1.4 : 0.8} />;
        })}
        {popisky.map((p, j) => (
          <text key={j} x={x((j * s.popis) / s.dilku)} y={pravitko ? yB + 32 : yB + 18} text-anchor="middle" font-size="12" fill="var(--ink-2)">
            {p}
          </text>
        ))}
        <text x={pravitko ? 326 : 334} y={pravitko ? yB + 44 : 16} text-anchor="end" font-size="11" font-weight="700" fill="var(--ink-2)">
          {s.jednotka}
        </text>
        {!pravitko && (
          <>
            <line x1={xH} y1={yB - 30} x2={xH} y2={yB} stroke="var(--frac-b)" stroke-width="2.5" />
            <path d={`M ${xH - 7} ${yB - 40} L ${xH + 7} ${yB - 40} L ${xH} ${yB - 28} Z`} fill="var(--frac-b)" />
          </>
        )}
      </svg>
    );
  }
  return (
    <figure class="stupnice">
      {obsah}
      <style>{`
        .stupnice { margin: 8px auto 12px; text-align: center; }
        .stupnice-svg { display: block; width: 100%; max-width: 420px; height: auto; margin: 0 auto; }
        .stupnice-svisla { max-width: 200px; }
        .stupnice-uhlomer { max-width: 380px; }
      `}</style>
    </figure>
  );
}
