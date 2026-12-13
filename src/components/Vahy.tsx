// Rovnoramenné váhy k tématu 2.52 (Nováková 2013: model vah pro ekvivalentní úpravy rovnic).
// Na miskách jsou neznámá závaží (modré krabičky s písmenem) a závaží 1 kg (oranžové čtverečky).
// Když váhy nejsou v rovnováze, rameno se nakloní na stranu těžší misky.

import type { Miska, VahyZadani } from '../lib/rovnice';

const W = 400;
const H = 222;
const STRED = W / 2;
const OSA_Y = 46;
const RAMENO = 118;
const ZAVES = 112;
const MISKA = 160;
const XW = 24;
const XH = 30;
const J = 16;
const MEZERA = 3;

function polozky(m: Miska, cx: number, dno: number, napis: string, k: string) {
  const out: preact.JSX.Element[] = [];
  // závaží 1 kg v řadách po osmi odspodu, neznámá závaží nahoře
  const rad = Math.ceil(m.c / 8);
  for (let i = 0; i < m.c; i++) {
    const r = Math.floor(i / 8);
    const vRade = r < rad - 1 ? 8 : m.c - 8 * r;
    const s = i - 8 * r;
    const x = cx - (vRade * (J + MEZERA) - MEZERA) / 2 + s * (J + MEZERA);
    const y = dno - (r + 1) * (J + MEZERA);
    out.push(
      <g key={`${k}c${i}`}>
        <rect x={x} y={y} width={J} height={J} rx={2} fill="var(--frac-b-soft)" stroke="var(--frac-b)" stroke-width={1.5} />
        <text x={x + J / 2} y={y + J / 2 + 4} text-anchor="middle" font-size={10} font-weight={700} fill="var(--ink)">
          1
        </text>
      </g>,
    );
  }
  const yx = dno - rad * (J + MEZERA) - XH - (rad ? 1 : MEZERA);
  for (let i = 0; i < m.x; i++) {
    const x = cx - (m.x * (XW + MEZERA) - MEZERA) / 2 + i * (XW + MEZERA);
    out.push(
      <g key={`${k}x${i}`}>
        <rect x={x} y={yx} width={XW} height={XH} rx={3} fill="var(--frac-a-soft)" stroke="var(--frac-a)" stroke-width={1.5} />
        <text x={x + XW / 2} y={yx + XH / 2 + 5} text-anchor="middle" font-size={napis.length > 1 ? 11 : 14} font-weight={700} font-style={/^[a-z]$/.test(napis) ? 'italic' : 'normal'} fill="var(--ink)">
          {napis}
        </text>
      </g>,
    );
  }
  return out;
}

export interface VahyProps {
  v: VahyZadani;
  /** náklon v rozsahu −1 (vlevo dolů) až 1 (vpravo dolů); výchozí 0 = rovnováha */
  naklon?: number;
  /** co je napsané na neznámém závaží (výchozí písmeno neznámé) */
  napis?: string;
  popis?: string;
}

const pocet = (n: number, t: [string, string, string]) => `${n} ${n === 1 ? t[0] : n < 5 ? t[1] : t[2]}`;
export function popisVah(v: VahyZadani): string {
  const m = (s: Miska) => [s.x ? pocet(s.x, ['neznámé závaží', 'neznámá závaží', 'neznámých závaží']) : '', s.c ? pocet(s.c, ['závaží 1 kg', 'závaží po 1 kg', 'závaží po 1 kg']) : ''].filter(Boolean).join(' a ') || 'nic';
  return `Rovnoramenné váhy. Na levé misce: ${m(v.l)}. Na pravé misce: ${m(v.p)}.`;
}

/** Obrázek vah. Neznámá závaží váží všechna stejně. */
export default function Vahy({ v, naklon = 0, napis, popis }: VahyProps) {
  const uhel = Math.max(-1, Math.min(1, naklon)) * 0.16;
  const dx = RAMENO * Math.cos(uhel);
  const dy = RAMENO * Math.sin(uhel);
  const L = { x: STRED - dx, y: OSA_Y - dy };
  const P = { x: STRED + dx, y: OSA_Y + dy };
  const nap = napis ?? v.x ?? 'x';
  const misky = [
    { k: 'l', m: v.l, b: L },
    { k: 'p', m: v.p, b: P },
  ];
  return (
    <figure class="vahy">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={popis ?? popisVah(v)}>
        {/* stojan */}
        <path d={`M ${STRED} ${OSA_Y} L ${STRED - 34} ${H - 6} L ${STRED + 34} ${H - 6} Z`} fill="var(--bg-sunk)" stroke="var(--line-strong)" stroke-width={2} stroke-linejoin="round" />
        {misky.map(({ k, m, b }) => {
          const dno = b.y + ZAVES;
          return (
            <g key={k}>
              <line x1={b.x} y1={b.y} x2={b.x - MISKA / 2 + 4} y2={dno} stroke="var(--ink-3)" stroke-width={1.2} />
              <line x1={b.x} y1={b.y} x2={b.x + MISKA / 2 - 4} y2={dno} stroke="var(--ink-3)" stroke-width={1.2} />
              {polozky(m, b.x, dno - 1, nap, k)}
              <path d={`M ${b.x - MISKA / 2} ${dno} L ${b.x + MISKA / 2} ${dno} L ${b.x + MISKA / 2 - 12} ${dno + 8} L ${b.x - MISKA / 2 + 12} ${dno + 8} Z`} fill="var(--line-strong)" stroke="var(--ink-3)" stroke-width={1.5} stroke-linejoin="round" />
            </g>
          );
        })}
        {/* rameno a čep */}
        <line x1={L.x} y1={L.y} x2={P.x} y2={P.y} stroke="var(--ink-2)" stroke-width={5} stroke-linecap="round" />
        <circle cx={STRED} cy={OSA_Y} r={6} fill="var(--bg-elev)" stroke="var(--ink-2)" stroke-width={2} />
      </svg>
      <style>{`
        .vahy { margin: 8px auto; max-width: 420px; }
        .vahy svg { display: block; width: 100%; height: auto; }
      `}</style>
    </figure>
  );
}
