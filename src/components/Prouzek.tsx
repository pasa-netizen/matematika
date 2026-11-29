// Proužek rozdělený na stejné dílky; část dílků je obarvená.

const SIRKA = 600;
const VYSKA = 46;

interface ProuzekProps {
  /** počet dílků proužku */
  dilu: number;
  /** kolik dílků je obarveno a jakou barvou: [počet, barva, světlá barva, šrafovat?] */
  useky: { pocet: number; barva: string; svetla: string; odebrano?: boolean }[];
  /** původní (hrubé) dělení – nakreslí se silnými čarami, ostatní dělicí čáry budou tenké */
  hrube?: number;
  popis: string;
}

export default function Prouzek({ dilu, useky, hrube, popis }: ProuzekProps) {
  const w = SIRKA / dilu;
  const bunky = [];
  let i = 0;
  for (const u of useky) {
    for (let k = 0; k < u.pocet && i < dilu; k++, i++) {
      bunky.push(
        <rect
          key={`f${i}`}
          x={i * w}
          y={0}
          width={w}
          height={VYSKA}
          fill={u.odebrano ? 'url(#srafy)' : u.barva}
          opacity={u.odebrano ? 1 : 0.92}
        />,
      );
    }
  }
  const cary = [];
  for (let k = 1; k < dilu; k++) {
    const silna = hrube === undefined || (k * hrube) % dilu === 0;
    cary.push(
      <line
        key={`d${k}`}
        x1={k * w}
        x2={k * w}
        y1={0}
        y2={VYSKA}
        stroke="var(--ink)"
        stroke-opacity={silna ? 0.75 : 0.35}
        stroke-width={silna ? 2 : 1}
        stroke-dasharray={silna ? undefined : '4 3'}
      />,
    );
  }
  return (
    <svg class="prouzek" viewBox={`-2 -2 ${SIRKA + 4} ${VYSKA + 4}`} role="img" aria-label={popis} preserveAspectRatio="none">
      <rect x={0} y={0} width={SIRKA} height={VYSKA} fill="var(--bg-sunk)" />
      {bunky}
      {cary}
      <rect x={0} y={0} width={SIRKA} height={VYSKA} fill="none" stroke="var(--ink)" stroke-width="2" rx="3" />
    </svg>
  );
}

