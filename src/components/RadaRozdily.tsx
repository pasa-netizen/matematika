// Členy číselné řady vedle sebe, pod nimi obloučky s rozdíly a případně s rozdíly rozdílů (téma 2.60).

import type { RozdilyZadani } from '../lib/rady';

/** Popis pro čtečky obrazovky. */
function popis(o: RozdilyZadani): string {
  const q = (x: string) => (x === '?' ? 'chybí' : x);
  return [
    `Členy řady: ${o.cleny.map(q).join('; ')}.`,
    o.skoky ? `Rozdíly sousedních členů: ${o.skoky.map(q).join('; ')}.` : '',
    o.skoky2 ? `Rozdíly těchto rozdílů: ${o.skoky2.map(q).join('; ')}.` : '',
  ].join(' ').trim();
}

export default function RadaRozdily({ o }: { o: RozdilyZadani }) {
  const delka = (x: string[] = []) => Math.max(0, ...x.map((t) => t.length));
  const w = Math.max(33, delka(o.cleny) * 10 + 12, delka(o.skoky) * 8.5 + 6);
  const n = o.cleny.length;
  const W = n * w + 4;
  const x = (i: number) => 2 + (i + 0.5) * w;
  const H = 52 + (o.skoky ? 38 : 0) + (o.skoky2 ? 34 : 0);
  const nove = o.nove ?? Infinity;
  const zv = (i: number) => i >= nove || !!o.zvyraznit?.includes(i);
  const oblouk = (x1: number, x2: number, y: number, k: string, novy: boolean) => (
    <path key={k} d={`M ${x1 + 3} ${y} Q ${(x1 + x2) / 2} ${y + 22} ${x2 - 3} ${y}`} fill="none" stroke={novy ? 'var(--frac-b)' : 'var(--ink-3)'} stroke-width={1.6} />
  );
  return (
    <figure class="rada-rozdily">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={popis(o)} style={{ maxWidth: `${W * 1.15}px` }}>
        {o.cleny.map((c, i) => (
          <g key={`c${i}`}>
            <text x={x(i)} y={12} class="rr-poradi">
              {i + 1}.
            </text>
            <rect x={x(i) - w / 2 + 3} y={18} width={w - 6} height={28} rx={6} fill={zv(i) ? 'var(--frac-b-soft)' : 'var(--bg-sunk)'} stroke={zv(i) ? 'var(--frac-b)' : 'var(--line-strong)'} stroke-width={zv(i) ? 1.8 : 1} />
            <text x={x(i)} y={38} class="rr-clen">
              {c}
            </text>
          </g>
        ))}
        {o.skoky?.map((s, i) => (
          <g key={`s${i}`}>
            {oblouk(x(i), x(i + 1), 50, 'o', i + 1 >= nove)}
            <text x={(x(i) + x(i + 1)) / 2} y={77} class="rr-skok">
              {s}
            </text>
          </g>
        ))}
        {o.skoky2?.map((s, i) => (
          <g key={`d${i}`}>
            {oblouk((x(i) + x(i + 1)) / 2, (x(i + 1) + x(i + 2)) / 2, 84, 'o', false)}
            <text x={x(i + 1)} y={111} class="rr-skok rr-skok2">
              {s}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  );
}
