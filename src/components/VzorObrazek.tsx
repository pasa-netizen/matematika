// Rostoucí vzory k tématu 2.49: čtverce a trojúhelníky ze sirek, stoly v řadě se židlemi,
// písmeno T ze čtverečků. Jeden obrázek pro dané n, nebo první tři obrázky vedle sebe.

import { pocetVzoru, tvarCo, VZORY, type DruhVzoru } from '../lib/vyrazy';

const S = 24; // délka sirky / strana čtverečku

/** Prvky jednoho obrázku v souřadnicích od (0, 0); vrací i šířku a výšku. */
function prvky(druh: DruhVzoru, n: number, zvyrazni?: boolean): { el: preact.JSX.Element[]; w: number; h: number } {
  const el: preact.JSX.Element[] = [];
  const sirka = (x1: number, y1: number, x2: number, y2: number, k: string, nova = false) => (
    <g key={k}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={nova ? 'var(--frac-b)' : 'var(--frac-a)'} stroke-width={4} stroke-linecap="round" />
      <circle cx={x2} cy={y2} r={2.6} fill="var(--bad)" />
    </g>
  );
  if (druh === 'ctverce') {
    el.push(sirka(0, S, 0, 0, 'l'));
    for (let i = 0; i < n; i++) {
      const x = i * S;
      const nova = !!zvyrazni && i === n - 1 && n > 1;
      el.push(sirka(x, 0, x + S, 0, `t${i}`, nova), sirka(x, S, x + S, S, `b${i}`, nova), sirka(x + S, S, x + S, 0, `r${i}`, nova));
    }
    return { el, w: n * S, h: S };
  }
  if (druh === 'trojuhelniky') {
    // pás trojúhelníků: střídavě špičkou nahoru a dolů
    const H = S * 0.866;
    const pt = (k: number) => (k % 2 === 0 ? { x: (k / 2) * S, y: H } : { x: ((k - 1) / 2) * S + S / 2, y: 0 });
    el.push(sirka(pt(0).x, pt(0).y, pt(1).x, pt(1).y, 's0'));
    for (let i = 1; i <= n; i++) {
      const nova = !!zvyrazni && i === n && n > 1;
      const a = pt(i - 1);
      const b = pt(i + 1);
      const c = pt(i);
      el.push(sirka(a.x, a.y, b.x, b.y, `v${i}`, nova), sirka(c.x, c.y, b.x, b.y, `s${i}`, nova));
    }
    return { el, w: ((n + 1) / 2) * S, h: H };
  }
  if (druh === 'stoly') {
    const z = 9; // židle
    for (let i = 0; i < n; i++) {
      const x = 14 + i * S * 1.3;
      const nova = !!zvyrazni && i === n - 1 && n > 1;
      el.push(<rect key={`st${i}`} x={x} y={14} width={S * 1.3} height={S * 1.3} fill="var(--bg-sunk)" stroke="var(--ink-2)" stroke-width={1.5} />);
      const cx = x + (S * 1.3) / 2;
      el.push(<circle key={`zn${i}`} cx={cx} cy={7} r={z / 2 + 1} fill={nova ? 'var(--frac-b)' : 'var(--frac-a)'} />);
      el.push(<circle key={`zd${i}`} cx={cx} cy={14 + S * 1.3 + 7} r={z / 2 + 1} fill={nova ? 'var(--frac-b)' : 'var(--frac-a)'} />);
    }
    const cy = 14 + (S * 1.3) / 2;
    el.push(<circle key="zl" cx={7} cy={cy} r={z / 2 + 1} fill="var(--frac-c)" />);
    el.push(<circle key="zp" cx={14 + n * S * 1.3 + 7} cy={cy} r={z / 2 + 1} fill="var(--frac-c)" />);
    return { el, w: 28 + n * S * 1.3, h: 28 + S * 1.3 };
  }
  // písmeno T: vodorovný řádek 2n − 1 čtverečků, pod prostředním sloupec n − 1 čtverečků
  const sir = 2 * n - 1;
  const k = S * 0.8;
  for (let i = 0; i < sir; i++) {
    const rameno = i !== n - 1;
    const nova = !!zvyrazni && n > 1 && (i === 0 || i === sir - 1);
    el.push(<rect key={`h${i}`} x={i * k} y={0} width={k} height={k} fill={nova ? 'var(--frac-b-soft)' : rameno ? 'var(--frac-a-soft)' : 'var(--frac-c-soft)'} stroke="var(--ink-2)" stroke-width={1} />);
  }
  for (let j = 1; j < n; j++) {
    const nova = !!zvyrazni && n > 1 && j === n - 1;
    el.push(<rect key={`v${j}`} x={(n - 1) * k} y={j * k} width={k} height={k} fill={nova ? 'var(--frac-b-soft)' : 'var(--frac-c-soft)'} stroke="var(--ink-2)" stroke-width={1} />);
  }
  return { el, w: sir * k, h: n * k };
}

const popisVzoru = (druh: DruhVzoru, n: number) => `${n}. obrázek vzoru ${VZORY[druh].nazev}: ${pocetVzoru(druh, n)} ${tvarCo(druh, pocetVzoru(druh, n))}.`;

/** Jeden obrázek vzoru pro dané n (v modelu: nový díl zvýrazněný oranžově). */
export function VzorJeden({ druh, n, zvyrazni }: { druh: DruhVzoru; n: number; zvyrazni?: boolean }) {
  const p = prvky(druh, n, zvyrazni);
  const m = 8;
  return (
    <figure class="vzor-obr vzor-jeden">
      <svg viewBox={`${-m} ${-m} ${p.w + 2 * m} ${p.h + 2 * m}`} role="img" aria-label={popisVzoru(druh, n)} style={{ maxWidth: `${Math.max(120, (p.w + 2 * m) * 1.6)}px` }}>
        {p.el}
      </svg>
    </figure>
  );
}

/** První tři obrázky vzoru vedle sebe s popisky (u zadání příkladu). */
export default function VzorObrazek({ druh, pocet = 3 }: { druh: DruhVzoru; pocet?: number }) {
  return (
    <div class="vzor-obr vzor-rada">
      {Array.from({ length: pocet }, (_, i) => {
        const p = prvky(druh, i + 1);
        const m = 8;
        return (
          <figure key={i}>
            <svg viewBox={`${-m} ${-m} ${p.w + 2 * m} ${p.h + 2 * m}`} role="img" aria-label={popisVzoru(druh, i + 1)} style={{ width: `${(p.w + 2 * m) * 1.25}px` }}>
              {p.el}
            </svg>
            <figcaption>{i + 1}. obrázek</figcaption>
          </figure>
        );
      })}
    </div>
  );
}
