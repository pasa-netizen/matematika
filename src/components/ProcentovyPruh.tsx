// Procentový pruh (úsečkový model, téma 2.47): celý pruh je základ, 100 %, vybarvená část je
// procentová část. Nahoře je počet procent, dole odpovídající hodnoty. Když je procent víc než
// 100, pruh pokračuje za základ.

import type { PruhZadani } from '../lib/procenta';

const W = 320;
const L = 14;
const R = 14;

const cislo = (x: number) => String(Math.round(x * 100) / 100).replace('.', ',');

export default function ProcentovyPruh({ p: z }: { p: PruhZadani }) {
  const sto = z.promile ? 1000 : 100;
  const zn = z.promile ? '‰' : '%';
  const max = Math.max(sto, z.p);
  const sx = (v: number) => L + (v / max) * (W - L - R);
  const x0 = sx(0);
  const xp = sx(z.p);
  const x100 = sx(sto);
  /** popisek posunutý dovnitř obrázku */
  const kotva = (x: number): 'start' | 'middle' | 'end' => (x < 45 ? 'start' : x > W - 45 ? 'end' : 'middle');
  const popisP = z.popisP ?? `${cislo(z.p)} ${zn}`;
  const stejne = Math.abs(z.p - sto) < 1e-9;
  // deset dílků po 10 % (u promile po 100 ‰) pro odhad
  const dilky = Array.from({ length: 9 }, (_, i) => sx(((i + 1) * sto) / 10));
  const popis = `Procentový pruh: celý základ ${z.zaklad} je ${sto} ${zn}, vyznačená část ${z.cast} je ${popisP}.`;
  return (
    <figure class="pruh-proc">
      <svg viewBox={`0 0 ${W} 124`} role="img" aria-label={popis}>
        {/* základ (100 %) */}
        <rect x={x0} y={46} width={x100 - x0} height={26} fill="var(--bg-elev)" stroke="var(--ink)" stroke-width={1.6} />
        {/* vyznačená část */}
        <rect x={x0} y={46} width={xp - x0} height={26} fill="var(--frac-a-soft)" stroke="var(--frac-a)" stroke-width={1.6} />
        {dilky.map((x, i) => (
          <line key={i} x1={x} x2={x} y1={46} y2={72} stroke="var(--line-strong)" stroke-width={1} stroke-dasharray="3 3" />
        ))}
        {z.p > sto && <rect x={x100} y={46} width={xp - x100} height={26} fill="var(--frac-b-soft)" stroke="var(--frac-b)" stroke-width={1.6} />}
        {/* značky */}
        <line x1={x0} x2={x0} y1={22} y2={78} stroke="var(--ink)" stroke-width={1.4} />
        <line x1={x100} x2={x100} y1={22} y2={100} stroke="var(--ink)" stroke-width={1.4} />
        {!stejne && <line x1={xp} x2={xp} y1={42} y2={78} stroke="var(--frac-a)" stroke-width={2} />}
        {/* nahoře procenta, dole hodnoty */}
        <text x={x0 + 4} y={18} text-anchor="start" font-size={16} fill="var(--ink-2)">
          0 {zn}
        </text>
        <text x={x100} y={18} text-anchor={kotva(x100)} font-size={18} font-weight={700} fill="var(--ink)">
          {sto} {zn}
        </text>
        {!stejne && (
          <text x={xp} y={39} text-anchor={kotva(xp)} font-size={18} font-weight={700} fill="var(--frac-a)">
            {popisP}
          </text>
        )}
        {xp - x0 > 50 && (
          <text x={x0 + 4} y={95} text-anchor="start" font-size={16} fill="var(--ink-2)">
            0
          </text>
        )}
        {!stejne && (
          <text x={xp} y={95} text-anchor={kotva(xp)} font-size={18} font-weight={700} fill="var(--frac-a)">
            {z.cast}
          </text>
        )}
        <text x={x100} y={117} text-anchor={kotva(x100)} font-size={18} font-weight={700} fill="var(--ink)">
          {stejne ? `${z.cast} = ${z.zaklad}` : z.zaklad}
        </text>
      </svg>
    </figure>
  );
}
