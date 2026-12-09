// Obrázky k Pythagorově větě (téma 2.24): pravoúhlý trojúhelník, obdélník s úhlopříčkou,
// rovnoramenný trojúhelník s výškou, úsečka ve čtvercové síti, čtverce nad stranami a trojúhelník
// daný třemi stranami. Používá je zadání v procvičování, řešené příklady, kalkulačka i výklad.

import type { ObrazekP } from '../lib/pythagoras';

type Bod = [number, number];

/** svislý okraj pro popisky; vodorovný se řídí délkou nejdelšího popisku (vlevo i vpravo od stran) */
const OY = 30;
/** přibližná šířka popisku v px (písmo 14 px) */
const sirkaTextu = (t: string) => t.length * 7.6;
const f = (x: number) => x.toFixed(1);
const body = (b: Bod[]) => b.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');

/** Popisek u strany: kousek od středu úsečky směrem od bodu „uvnitř“. */
function uStrany(p: Bod, q: Bod, uvnitr: Bod, t: string, odstup = 14) {
  const m: Bod = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  let nx = -(q[1] - p[1]);
  let ny = q[0] - p[0];
  const d = Math.hypot(nx, ny) || 1;
  nx /= d;
  ny /= d;
  if (nx * (uvnitr[0] - m[0]) + ny * (uvnitr[1] - m[1]) > 0) {
    nx = -nx;
    ny = -ny;
  }
  const x = m[0] + nx * odstup;
  const y = m[1] + ny * odstup + 4;
  const anchor = nx > 0.35 ? 'start' : nx < -0.35 ? 'end' : 'middle';
  return <Popisek x={x} y={y} t={t} anchor={anchor} />;
}

function Popisek({ x, y, t, anchor = 'middle' }: { x: number; y: number; t: string; anchor?: string }) {
  const nezname = t.includes('?');
  return (
    <text x={f(x)} y={f(y)} text-anchor={anchor} class={nezname ? 'op-nezname' : undefined}>
      {t}
    </text>
  );
}

/** Značka pravého úhlu ve vrcholu v mezi směry k bodům p a q. */
function PravyUhel({ v, p, q, s = 12 }: { v: Bod; p: Bod; q: Bod; s?: number }) {
  const u = (b: Bod): Bod => {
    const d = Math.hypot(b[0] - v[0], b[1] - v[1]) || 1;
    return [((b[0] - v[0]) / d) * s, ((b[1] - v[1]) / d) * s];
  };
  const a = u(p);
  const b = u(q);
  return <polyline points={body([[v[0] + a[0], v[1] + a[1]], [v[0] + a[0] + b[0], v[1] + a[1] + b[1]], [v[0] + b[0], v[1] + b[1]]])} fill="none" stroke="var(--ink-2)" stroke-width="1.3" />;
}

/** Přepočet bodů (y nahoru) do obrázku se šířkou nejvýš W a výškou nejvýš H. */
function prizpusob(pts: Bod[], W: number, H: number, OX: number): { p: (b: Bod) => Bod; w: number; h: number; k: number } {
  const xs = pts.map((b) => b[0]);
  const ys = pts.map((b) => b[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = Math.min(W / Math.max(x1 - x0, 1e-9), H / Math.max(y1 - y0, 1e-9));
  return { p: ([x, y]) => [OX + (x - x0) * k, OY + (y1 - y) * k], w: (x1 - x0) * k + 2 * OX, h: (y1 - y0) * k + 2 * OY, k };
}

/** Rozměry na obrázku: příliš ploché tvary trochu zvedneme, aby šly přečíst (popisky zůstávají skutečné). */
function viditelne(a: number, b: number, pomer = 3): [number, number] {
  if (a / b > pomer) return [a, a / pomer];
  if (b / a > pomer) return [b / pomer, b];
  return [a, b];
}

export default function ObrazekPyth({ o, popis }: { o: ObrazekP; popis?: string }) {
  let obsah;
  let w: number;
  let h: number;
  let aria = popis;
  const ox = 'popisky' in o ? Math.max(40, 22 + Math.max(...o.popisky.map(sirkaTextu))) : 40;

  if (o.typ === 'trojuhelnik') {
    const [a, b] = viditelne(o.a, o.b);
    const t = prizpusob([[0, 0], [a, 0], [0, b]], 260, 170, ox);
    const C = t.p([0, 0]);
    const B = t.p([a, 0]);
    const A = t.p([0, b]);
    const T: Bod = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
    [w, h] = [t.w, t.h];
    aria ??= `Pravoúhlý trojúhelník: odvěsny ${o.popisky[0]} a ${o.popisky[1]}, přepona ${o.popisky[2]}.`;
    obsah = (
      <>
        <polygon points={body([A, B, C])} class="op-plocha" />
        <PravyUhel v={C} p={A} q={B} />
        {o.vrcholy && (
          <>
            <Popisek x={C[0] - 8} y={C[1] + 16} t="C" anchor="end" />
            <Popisek x={B[0] + 8} y={B[1] + 16} t="B" anchor="start" />
            <Popisek x={A[0] - 8} y={A[1] - 4} t="A" anchor="end" />
          </>
        )}
        {uStrany(C, B, T, o.popisky[0])}
        {uStrany(C, A, T, o.popisky[1])}
        {uStrany(A, B, T, o.popisky[2])}
      </>
    );
  } else if (o.typ === 'obdelnik') {
    const [a, b] = viditelne(o.a, o.b);
    const t = prizpusob([[0, 0], [a, b]], 240, 150, ox);
    const P = [t.p([0, 0]), t.p([a, 0]), t.p([a, b]), t.p([0, b])];
    [w, h] = [t.w, t.h];
    aria ??= `Obdélník se stranami ${o.popisky[0]} a ${o.popisky[1]} a s úhlopříčkou ${o.popisky[2]}.`;
    obsah = (
      <>
        <polygon points={body([P[0], P[1], P[2]])} class="op-plocha" />
        <polygon points={body(P)} fill="none" class="op-tvar" />
        <line x1={f(P[0][0])} y1={f(P[0][1])} x2={f(P[2][0])} y2={f(P[2][1])} class="op-zvyrazneni" />
        <PravyUhel v={P[1]} p={P[0]} q={P[2]} />
        {uStrany(P[0], P[1], P[2], o.popisky[0])}
        {uStrany(P[1], P[2], P[0], o.popisky[1])}
        {uStrany(P[0], P[2], P[1], o.popisky[2], 12)}
      </>
    );
  } else if (o.typ === 'rovnoramenny') {
    const [z, v] = viditelne(o.z, o.v, 2.5);
    const t = prizpusob([[0, 0], [z, 0], [z / 2, v]], 240, 160, ox);
    const A = t.p([0, 0]);
    const B = t.p([z, 0]);
    const C = t.p([z / 2, v]);
    const S = t.p([z / 2, 0]);
    [w, h] = [t.w, t.h];
    aria ??= `Rovnoramenný trojúhelník se základnou ${o.popisky[0]}, rameny ${o.popisky[1]} a výškou ${o.popisky[2]}.`;
    obsah = (
      <>
        <polygon points={body([A, S, C])} class="op-plocha" />
        <polygon points={body([A, B, C])} fill="none" class="op-tvar" />
        <line x1={f(C[0])} y1={f(C[1])} x2={f(S[0])} y2={f(S[1])} class="op-vyska" />
        <PravyUhel v={S} p={B} q={C} s={10} />
        {uStrany(A, B, C, o.popisky[0])}
        {uStrany(A, C, B, o.popisky[1])}
        {uStrany(B, C, A, o.popisky[1])}
        <Popisek x={S[0] - 5} y={S[1] - (S[1] - C[1]) * 0.3} t={o.popisky[2]} anchor="end" />
      </>
    );
  } else if (o.typ === 'mrizka') {
    const nx = o.dx + 2;
    const ny = o.dy + 2;
    const u = Math.min(24, 280 / nx, 240 / ny);
    const x0 = 12;
    const y0 = 12;
    const car = [];
    for (let i = 0; i <= nx; i++) car.push(<line key={`v${i}`} x1={f(x0 + i * u)} y1={f(y0)} x2={f(x0 + i * u)} y2={f(y0 + ny * u)} />);
    for (let i = 0; i <= ny; i++) car.push(<line key={`h${i}`} x1={f(x0)} y1={f(y0 + i * u)} x2={f(x0 + nx * u)} y2={f(y0 + i * u)} />);
    const A: Bod = [x0 + u, y0 + (ny - 1) * u];
    const B: Bod = [x0 + (nx - 1) * u, y0 + u];
    const C: Bod = [B[0], A[1]];
    [w, h] = [nx * u + 2 * x0, ny * u + 2 * y0];
    aria ??= `Čtvercová síť s úsečkou AB. Bod B je o ${o.dx} čtverečků vpravo a o ${o.dy} čtverečků výš než bod A.`;
    obsah = (
      <>
        <g stroke="var(--line)" stroke-width="1">{car}</g>
        <polyline points={body([A, C, B])} fill="none" class="op-vyska" />
        <line x1={f(A[0])} y1={f(A[1])} x2={f(B[0])} y2={f(B[1])} class="op-zvyrazneni" />
        <circle cx={f(A[0])} cy={f(A[1])} r="3.5" fill="var(--accent)" />
        <circle cx={f(B[0])} cy={f(B[1])} r="3.5" fill="var(--accent)" />
        <Popisek x={A[0] - 6} y={A[1] + 16} t="A" anchor="end" />
        <Popisek x={B[0] + 6} y={B[1] - 6} t="B" anchor="start" />
      </>
    );
  } else if (o.typ === 'ctverce') {
    const a = o.a;
    const b = o.b;
    // C = [0, 0], B = [a, 0], A = [0, b]; čtverce ven z trojúhelníku
    const Sa: Bod[] = [[0, 0], [a, 0], [a, -a], [0, -a]];
    const Sb: Bod[] = [[0, 0], [0, b], [-b, b], [-b, 0]];
    const Sc: Bod[] = [[0, b], [a, 0], [a + b, a], [b, a + b]];
    const t = prizpusob([...Sa, ...Sb, ...Sc], 260, 260, 14);
    const stred = (q: Bod[]) => t.p([(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2]);
    const C = t.p([0, 0]);
    [w, h] = [t.w, t.h];
    aria ??= `Pravoúhlý trojúhelník se čtverci nad stranami. Obsahy čtverců nad odvěsnami: ${o.popisky[0]} a ${o.popisky[1]}, nad přeponou: ${o.popisky[2]}.`;
    const [ma, mb, mc] = [stred(Sa), stred(Sb), stred(Sc)];
    obsah = (
      <>
        <polygon points={body(Sa.map(t.p))} fill="var(--frac-a-soft)" stroke="var(--frac-a)" stroke-width="1.5" />
        <polygon points={body(Sb.map(t.p))} fill="var(--frac-b-soft)" stroke="var(--frac-b)" stroke-width="1.5" />
        <polygon points={body(Sc.map(t.p))} fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.5" />
        <polygon points={body([t.p([0, 0]), t.p([a, 0]), t.p([0, b])])} fill="var(--bg-elev)" class="op-tvar" />
        <PravyUhel v={C} p={t.p([a, 0])} q={t.p([0, b])} s={9} />
        <Popisek x={ma[0]} y={ma[1] + 4} t={o.popisky[0]} />
        <Popisek x={mb[0]} y={mb[1] + 4} t={o.popisky[1]} />
        <Popisek x={mc[0]} y={mc[1] + 4} t={o.popisky[2]} />
      </>
    );
  } else {
    // trojúhelník daný třemi stranami: nejdelší dole
    const idx = [0, 1, 2].sort((i, j) => o.s[i] - o.s[j]);
    const [ia, ib, ic] = idx;
    const [a, b, c] = [o.s[ia], o.s[ib], o.s[ic]];
    const x = (c * c + b * b - a * a) / (2 * c);
    const y = Math.sqrt(Math.max(0, b * b - x * x));
    const t = prizpusob([[0, 0], [c, 0], [x, y]], 260, 150, ox);
    const A = t.p([0, 0]);
    const B = t.p([c, 0]);
    const C = t.p([x, y]);
    const T: Bod = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
    [w, h] = [t.w, t.h];
    const pravy = Math.abs(a * a + b * b - c * c) < 1e-9 * c * c;
    aria ??= `Trojúhelník se stranami ${o.popisky.join(', ')}.`;
    obsah = (
      <>
        <polygon points={body([A, B, C])} class="op-plocha" />
        {pravy && <PravyUhel v={C} p={A} q={B} s={10} />}
        {uStrany(A, B, T, o.popisky[ic])}
        {uStrany(A, C, T, o.popisky[ib])}
        {uStrany(B, C, T, o.popisky[ia])}
      </>
    );
  }

  return (
    <figure class="obrazek-pyth">
      <svg viewBox={`0 0 ${f(w)} ${f(h)}`} style={{ maxWidth: `${Math.round(w)}px` }} role="img" aria-label={aria}>
        {obsah}
      </svg>
    </figure>
  );
}
