// Čtvercová síť s vybarvenými políčky (téma 2.47): stovková síť, kde je každé políčko 1 %,
// a menší sítě (20, 25, 50 políček), kde je políčko 5 %, 4 % nebo 2 %.

import type { SitZadani } from '../lib/procenta';

export default function SitProcent({ s, maly }: { s: SitZadani; /** menší obrázek (v modelu vedle textu) */ maly?: boolean }) {
  const N = s.radky * s.sloupce;
  // čtvercový celek: políčka jsou obdélníky, aby měly všechny sítě stejný tvar celku
  const W = 200;
  const H = 200;
  const w = W / s.sloupce;
  const h = H / s.radky;
  const bunky = [];
  for (let i = 0; i < N; i++) {
    const x = (i % s.sloupce) * w;
    const y = Math.floor(i / s.sloupce) * h;
    bunky.push(<rect key={i} x={x} y={y} width={w} height={h} fill={i < s.vybarveno ? 'var(--frac-a)' : 'var(--bg-elev)'} stroke="var(--line-strong)" stroke-width={1} />);
  }
  return (
    <figure class={`sit-proc${maly ? ' sit-proc-maly' : ''}`}>
      <svg viewBox={`-2 -2 ${W + 4} ${H + 4}`} role="img" aria-label={`Čtverec rozdělený na ${N} stejných políček (${s.radky} řad po ${s.sloupce}), vybarveno je ${s.vybarveno} políček.`}>
        {bunky}
        <rect x={0} y={0} width={W} height={H} fill="none" stroke="var(--ink)" stroke-width={2} />
      </svg>
    </figure>
  );
}
