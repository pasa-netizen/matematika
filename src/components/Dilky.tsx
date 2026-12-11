// Celek rozdělený na stejné dílky podle poměru (téma 2.45): každá část má svou barvu.

import type { DilkyZadani } from '../lib/pomer';

export const BARVY_CASTI = ['var(--frac-a)', 'var(--frac-b)', 'var(--frac-c)', 'var(--o-geometrie)'];

const tvarDilku = (n: number) => (n === 1 ? 'dílek' : n <= 4 ? 'dílky' : 'dílků');

export default function Dilky({ d, ukazDilek = false }: { d: DilkyZadani; ukazDilek?: boolean }) {
  const celkem = d.cleny.reduce((a, b) => a + b, 0);
  const W = 600;
  const H = 40;
  const w = W / celkem;
  const bunky = [];
  let i = 0;
  d.cleny.forEach((c, cast) => {
    for (let k = 0; k < c; k++, i++) {
      bunky.push(<rect key={`b${i}`} x={i * w} y={0} width={w} height={H} fill={BARVY_CASTI[cast % BARVY_CASTI.length]} opacity={0.85} />);
    }
  });
  const cary = [];
  let hranice = 0;
  const hranice_ = new Set<number>();
  for (const c of d.cleny) hranice_.add((hranice += c));
  for (let k = 1; k < celkem; k++) {
    const silna = hranice_.has(k);
    cary.push(<line key={`c${k}`} x1={k * w} x2={k * w} y1={0} y2={H} stroke="var(--ink)" stroke-width={silna ? 3 : 1.2} stroke-opacity={silna ? 0.9 : 0.55} />);
  }
  const popisky = d.cleny.map((c, j) => d.popisky?.[j] ?? `${j + 1}. část`);
  const popis = `Celek${d.celek ? ` ${d.celek}` : ''} rozdělený na ${celkem} stejných dílků: ${d.cleny.map((c, j) => `${popisky[j]} ${c} ${tvarDilku(c)}`).join(', ')}.`;
  return (
    <figure class="dilky">
      <div class="dilky-celek">
        Celek{d.celek ? <strong> {d.celek}</strong> : null} = {celkem} {tvarDilku(celkem)}
        {ukazDilek && d.dilek ? <> (1 dílek = {d.dilek})</> : null}
      </div>
      <svg viewBox={`-2 -2 ${W + 4} ${H + 4}`} preserveAspectRatio="none" role="img" aria-label={popis}>
        <rect x={0} y={0} width={W} height={H} fill="var(--bg-sunk)" />
        {bunky}
        {cary}
        <rect x={0} y={0} width={W} height={H} fill="none" stroke="var(--ink)" stroke-width={2} rx={3} />
      </svg>
      <ul class="dilky-legenda" aria-hidden="true">
        {d.cleny.map((c, j) => (
          <li key={j}>
            <span class="dilky-barva" style={{ background: BARVY_CASTI[j % BARVY_CASTI.length] }} />
            <span>
              {popisky[j]}: {c} {tvarDilku(c)}
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
