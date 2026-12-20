// Obrázky ke čtyřúhelníkům (téma 2.31): čtyřúhelník ABCD s popisky vrcholů, stran a úhlů (i úhel
// větší než 180° u nekonvexního), značky rovnoběžných stran (šipky), shodných stran (čárky)
// a pravých úhlů (oblouček s tečkou), úhlopříčky s průsečíkem S, další oblouky úhlů, osy
// souměrnosti, čtvercová síť a rozdělení úhlopříčkou na dva trojúhelníky. Třídění a geometrii
// počítá knihovna ctyruhelniky.ts. Model (ModelCtyruhelnik) používá komponentu s pevným měřítkem
// a s vrcholy, které jde posouvat myší, prstem i šipkami.

import { useRef } from 'preact/hooks';
import type { JSX } from 'preact';
import { Oblouk } from './ObrazekTrojuhelnik';
import { analyza, stred, uhlyBodu, type Bod, type ObrazekC } from '../lib/ctyruhelniky';

const f = (x: number) => x.toFixed(1);
const plus = (p: Bod, q: Bod): Bod => [p[0] + q[0], p[1] + q[1]];
const minus = (p: Bod, q: Bod): Bod => [p[0] - q[0], p[1] - q[1]];
const krat = (p: Bod, k: number): Bod => [p[0] * k, p[1] * k];
const delka = (p: Bod) => Math.hypot(p[0], p[1]);
const jedn = (p: Bod): Bod => {
  const d = delka(p) || 1;
  return [p[0] / d, p[1] / d];
};

/** Pevné měřítko (model): svět [x0; x0 + sirka/m] × [y0; y0 + vyska/m] → obrázek sirka × vyska. */
export interface MeritkoC {
  x0: number;
  y0: number;
  m: number;
  sirka: number;
  vyska: number;
}

interface Props {
  o: ObrazekC;
  popis?: string;
  meritko?: MeritkoC;
  /** posouvání vrcholů: index vrcholu a nová poloha ve světových souřadnicích */
  tah?: (i: number, p: Bod) => void;
  krokSipky?: number;
}

function Text({ p, t, cls, anchor = 'middle', w }: { p: Bod; t: string; cls: string; anchor?: string; w: number }) {
  const sirka = t.length * 8.2;
  let x = p[0];
  const [l, r] = anchor === 'start' ? [x, x + sirka] : anchor === 'end' ? [x - sirka, x] : [x - sirka / 2, x + sirka / 2];
  if (r > w - 2) x -= r - (w - 2);
  else if (l < 2) x += 2 - l;
  return (
    <text x={f(x)} y={f(p[1] + 5)} text-anchor={anchor} class={cls}>
      {t}
    </text>
  );
}

/** Směr strany natočený vždy doprava (svislá strana nahoru): rovnoběžné strany dostanou stejný směr. */
const kanon = (p: Bod, q: Bod): Bod => {
  const u = jedn(minus(q, p));
  return u[0] < -1e-9 || (Math.abs(u[0]) <= 1e-9 && u[1] > 0) ? krat(u, -1) : u;
};

const kotva = (smer: Bod) => (smer[0] > 0.45 ? 'start' : smer[0] < -0.45 ? 'end' : 'middle');

/** Čárky přes úsečku v bodě M (shodné strany). */
function carky(key: string, M: Bod, smer: Bod, n: number) {
  const u = jedn(smer);
  const k: Bod = [-u[1], u[0]];
  const out: JSX.Element[] = [];
  for (let i = 0; i < n; i++) {
    const c = plus(M, krat(u, (i - (n - 1) / 2) * 4.5));
    const a = plus(c, krat(k, 6));
    const b = minus(c, krat(k, 6));
    out.push(<line key={`${key}-${i}`} x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} class="otr-carka" />);
  }
  return out;
}

/** Šipky (lomené čárky) na rovnoběžné straně ve směru u. */
function sipky(key: string, M: Bod, u: Bod, n: number) {
  const k: Bod = [-u[1], u[0]];
  const out: JSX.Element[] = [];
  for (let i = 0; i < n; i++) {
    const tip = plus(M, krat(u, 4 + (i - (n - 1) / 2) * 7));
    const z = minus(tip, krat(u, 6));
    const a = plus(z, krat(k, 4.5));
    const b = minus(z, krat(k, 4.5));
    out.push(<path key={`${key}-${i}`} d={`M ${f(a[0])} ${f(a[1])} L ${f(tip[0])} ${f(tip[1])} L ${f(b[0])} ${f(b[1])}`} class="oct-sipka" fill="none" />);
  }
  return out;
}

export default function ObrazekCtyruhelnik({ o, popis, meritko, tah, krokSipky = 0.5 }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const T = o.body;
  const a = analyza(T);
  const znacky = o.znacky ?? true;

  let M: MeritkoC;
  if (meritko) M = meritko;
  else {
    const xs = T.map((p) => p[0]);
    const ys = T.map((p) => p[1]);
    let [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    if (o.sit) [x0, x1, y0, y1] = [Math.floor(x0) - 1, Math.ceil(x1) + 1, Math.floor(y0) - 1, Math.ceil(y1) + 1];
    const okraj = o.sit ? 6 : 34;
    const m = Math.min((340 - 2 * okraj) / Math.max(x1 - x0, 1e-9), (230 - 2 * okraj) / Math.max(y1 - y0, 1e-9), o.sit ? 34 : Infinity);
    const sirka = Math.max(220, (x1 - x0) * m + 2 * okraj);
    const vyska = (y1 - y0) * m + 2 * okraj;
    M = { x0: x0 - (sirka - (x1 - x0) * m) / 2 / m, y0: y0 - okraj / m, m, sirka, vyska };
  }
  const w = M.sirka;
  const h = M.vyska;
  const S = (p: Bod): Bod => [(p[0] - M.x0) * M.m, h - (p[1] - M.y0) * M.m];
  const P = T.map(S) as [Bod, Bod, Bod, Bod];
  const G = S([(T[0][0] + T[1][0] + T[2][0] + T[3][0]) / 4, (T[0][1] + T[1][1] + T[2][1] + T[3][1]) / 4]);
  const Sd = S(stred(T[0], T[2]));
  const Sbd = S(stred(T[1], T[3]));
  // průsečík úhlopříček (u nekonvexního nemusí existovat uvnitř; kreslí se jen u konvexního)
  const prusecik = (): Bod => {
    const [A, B, C, D] = P;
    const r = minus(C, A);
    const s = minus(D, B);
    const d = r[0] * s[1] - r[1] * s[0];
    if (Math.abs(d) < 1e-9) return Sd;
    const t = ((B[0] - A[0]) * s[1] - (B[1] - A[1]) * s[0]) / d;
    return plus(A, krat(r, t));
  };
  const X = a.konvexni ? prusecik() : stred(Sd, Sbd);
  const body5 = [...P, X];
  const uhly = uhlyBodu(T);
  const orient = (() => {
    let s = 0;
    for (let i = 0; i < 4; i++) s += T[i][0] * T[(i + 1) % 4][1] - T[(i + 1) % 4][0] * T[i][1];
    return s >= 0 ? 1 : -1;
  })();
  const jmena = o.vrcholy ?? ['A', 'B', 'C', 'D'];
  const prvky: JSX.Element[] = [];
  const nad: JSX.Element[] = [];
  const legenda: string[] = [];
  const kratce = (t: string) => {
    const m = t.match(/^(.+?) = (.+)$/);
    if (!m) return t;
    legenda.push(t);
    return m[2].includes('?') ? `${m[1]} = ?` : m[1];
  };
  const line = (key: string, p: Bod, q: Bod, cls: string) => <line key={key} x1={f(p[0])} y1={f(p[1])} x2={f(q[0])} y2={f(q[1])} class={cls} />;

  // čtvercová síť
  if (o.sit) {
    const sx0 = Math.ceil(M.x0);
    const sx1 = Math.floor(M.x0 + w / M.m);
    const sy0 = Math.ceil(M.y0);
    const sy1 = Math.floor(M.y0 + h / M.m);
    for (let x = sx0; x <= sx1; x++) prvky.push(line(`gx${x}`, S([x, M.y0]), S([x, M.y0 + h / M.m]), 'oct-sit'));
    for (let y = sy0; y <= sy1; y++) prvky.push(line(`gy${y}`, S([M.x0, y]), S([M.x0 + w / M.m, y]), 'oct-sit'));
  }

  // výplň, případně dva trojúhelníky podle úhlopříčky
  if (o.dvaTrojuhelniky) {
    // úhlopříčka, která leží uvnitř: u nekonvexního ta z vrcholu s úhlem nad 180°
    const k = a.konvexni ? 0 : uhly.findIndex((x) => x > 180) % 2;
    const [i, j] = k === 0 ? [0, 2] : [1, 3];
    const t1 = [P[i], P[(i + 1) % 4], P[j]];
    const t2 = [P[j], P[(j + 1) % 4], P[i]];
    prvky.push(<polygon key="t1" points={t1.map((p) => `${f(p[0])},${f(p[1])}`).join(' ')} class="oct-troj-a" />);
    prvky.push(<polygon key="t2" points={t2.map((p) => `${f(p[0])},${f(p[1])}`).join(' ')} class="oct-troj-b" />);
    prvky.push(line('dg', P[i], P[j], 'oct-uhlopricka'));
  } else prvky.push(<polygon key="ct" points={P.map((p) => `${f(p[0])},${f(p[1])}`).join(' ')} class="otr-trojuhelnik" />);

  // osy souměrnosti
  if (o.osy) {
    const L = Math.max(w, h) * 2;
    a.osy.forEach(([X1, Y1], i) => {
      const p = S(X1);
      const u = jedn(minus(S(Y1), p));
      prvky.push(line(`osa${i}`, plus(p, krat(u, -L)), plus(p, krat(u, L)), 'otr-cara otr-osa'));
    });
  }

  // úhlopříčky
  const dg = o.uhlopricky;
  if (dg === true || dg === 'AC') prvky.push(line('ac', P[0], P[2], 'oct-uhlopricka'));
  if (dg === true || dg === 'BD') prvky.push(line('bd', P[1], P[3], 'oct-uhlopricka'));

  // strany
  for (let i = 0; i < 4; i++) prvky.push(line(`s${i}`, P[i], P[(i + 1) % 4], 'otr-strana'));

  // značky: rovnoběžné strany, shodné strany, pravé úhly
  if (znacky && a.platny) {
    a.rovnobezne.forEach((je, k) => {
      if (!je) return;
      // šipky kousek před středem strany, čárky shodných stran kousek za ním
      for (const i of [k, k + 2]) {
        const u = kanon(P[i], P[(i + 1) % 4]);
        nad.push(...sipky(`r${i}`, plus(stred(P[i], P[(i + 1) % 4]), krat(u, -12)), u, k + 1));
      }
    });
    a.shodneStrany.forEach((g, n) => {
      for (const i of g) {
        const Mx = stred(P[i], P[(i + 1) % 4]);
        const smer = kanon(P[i], P[(i + 1) % 4]);
        nad.push(...carky(`c${i}`, plus(Mx, krat(smer, 10)), smer, n + 1));
      }
    });
  }

  // úhly
  const popUhlu = o.uhly ?? [];
  const pravyZnacka = (i: number) => znacky && a.prave.includes(i);
  for (let i = 0; i < 4; i++) {
    const popisek = popUhlu[i];
    const pravy = Math.abs(uhly[i] - 90) < 1e-6;
    if (popisek == null && !pravyZnacka(i)) continue;
    const V = P[i];
    const Q = P[(i + 1) % 4];
    const Pp = P[(i + 3) % 4];
    const kratsi = Math.min(delka(minus(Q, V)), delka(minus(Pp, V)));
    const R = Math.max(13, Math.min(24, kratsi * 0.3));
    const th = uhly[i];
    if (th < 180) nad.push(<Oblouk key={`a${i}`} V={V} P={Q} Q={Pp} R={R} cls="otr-oblouk otr-a" vypln={popisek != null ? 'otr-a-vypln' : undefined} pravy={pravy} />);
    else {
      // úhel větší než 180°: oblouk po vnitřní straně
      const a0 = Math.atan2(-(Q[1] - V[1]), Q[0] - V[0]);
      const a1 = a0 + (orient * th * Math.PI) / 180;
      const p1: Bod = plus(V, [R * Math.cos(a0), -R * Math.sin(a0)]);
      const p2: Bod = plus(V, [R * Math.cos(a1), -R * Math.sin(a1)]);
      const sweep = orient > 0 ? 0 : 1;
      nad.push(<path key={`a${i}v`} d={`M ${f(V[0])} ${f(V[1])} L ${f(p1[0])} ${f(p1[1])} A ${R} ${R} 0 1 ${sweep} ${f(p2[0])} ${f(p2[1])} Z`} class="otr-a-vypln" />);
      nad.push(<path key={`a${i}`} d={`M ${f(p1[0])} ${f(p1[1])} A ${R} ${R} 0 1 ${sweep} ${f(p2[0])} ${f(p2[1])}`} class="otr-oblouk otr-a" fill="none" />);
    }
    if (popisek) {
      const t = kratce(popisek);
      // osa úhlu: u konvexního úhlu součet jednotkových směrů, u většího než 180° opačně
      let b = jedn(plus(jedn(minus(Q, V)), jedn(minus(Pp, V))));
      if (th > 180) b = krat(b, -1);
      const dlouhy = t.length > 3 && !/^\S+ = \?$/.test(t);
      nad.push(<Text key={`at${i}`} p={plus(V, krat(b, R + (dlouhy ? 13 : 11)))} t={t} cls={t.includes('?') ? 'otr-popisek otr-nezname' : dlouhy ? 'otr-popisek' : 'otr-jmeno-uhlu'} anchor={dlouhy ? kotva(b) : 'middle'} w={w} />);
    }
  }

  // další oblouky (úhly s úhlopříčkami)
  (o.oblouky ?? []).forEach((ob, k) => {
    const V = body5[ob.v];
    const Q1 = body5[ob.p];
    const Q2 = body5[ob.q];
    const R = ob.v === 4 ? 18 : 42;
    const pravy = Math.abs(Math.abs(Math.atan2(minus(Q1, V)[1], minus(Q1, V)[0]) - Math.atan2(minus(Q2, V)[1], minus(Q2, V)[0])) - Math.PI / 2) < 1e-6;
    nad.push(<Oblouk key={`ob${k}`} V={V} P={Q1} Q={Q2} R={R} cls="otr-oblouk otr-b" vypln="otr-b-vypln" pravy={pravy} />);
    const t = kratce(ob.popisek);
    const b = jedn(plus(jedn(minus(Q1, V)), jedn(minus(Q2, V))));
    nad.push(<Text key={`obt${k}`} p={plus(V, krat(b, R + 12))} t={t} cls={t.includes('?') ? 'otr-popisek otr-nezname' : 'otr-popisek'} anchor={t.length > 3 ? kotva(b) : 'middle'} w={w} />);
  });

  if (o.stredS && dg) {
    nad.push(<circle key="S" cx={f(X[0])} cy={f(X[1])} r="3.4" class="otr-stred" />);
    nad.push(<Text key="Sj" p={plus(X, [0, -16])} t="S" cls="otr-bod-jmeno" w={w} />);
  }

  // popisky stran
  const popStran = o.strany ?? [];
  for (let i = 0; i < 4; i++) {
    const t = popStran[i];
    if (t == null) continue;
    const X1 = P[i];
    const Y1 = P[(i + 1) % 4];
    const Mx = stred(X1, Y1);
    let n: Bod = jedn([-(Y1[1] - X1[1]), Y1[0] - X1[0]]);
    if (n[0] * (Mx[0] - G[0]) + n[1] * (Mx[1] - G[1]) < 0) n = krat(n, -1);
    nad.push(<Text key={`st${i}`} p={plus(Mx, krat(n, n[1] > 0.5 ? 16 : 13))} t={t} cls={t.includes('?') ? 'otr-popisek otr-nezname' : 'otr-popisek'} anchor={kotva(n)} w={w} />);
  }

  // vrcholy
  for (let i = 0; i < 4; i++) {
    // směr ven: osa vnějšího úhlu (proti součtu směrů ke dvěma sousedům)
    let smer = jedn(krat(plus(jedn(minus(P[(i + 1) % 4], P[i])), jedn(minus(P[(i + 3) % 4], P[i]))), -1));
    if (uhly[i] > 180) smer = krat(smer, -1);
    if (delka(smer) < 0.5) smer = jedn(minus(P[i], G));
    nad.push(<circle key={`b${i}`} cx={f(P[i][0])} cy={f(P[i][1])} r="2.8" class="otr-vrchol" />);
    nad.push(<Text key={`j${i}`} p={plus(P[i], krat(smer, tah ? 24 : 15))} t={jmena[i]} cls="otr-jmeno" anchor="middle" w={w} />);
  }

  // posouvání vrcholů
  const naSvet = (e: PointerEvent): Bod | null => {
    const el = svg.current;
    const ctm = el?.getScreenCTM();
    if (!el || !ctm) return null;
    const pt = el.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const q = pt.matrixTransform(ctm.inverse());
    return [q.x / M.m + M.x0, (h - q.y) / M.m + M.y0];
  };
  if (tah) {
    for (let i = 0; i < 4; i++) {
      nad.push(
        <circle
          key={`h${i}`}
          cx={f(P[i][0])}
          cy={f(P[i][1])}
          r="16"
          class="otr-uchop"
          tabIndex={0}
          role="slider"
          aria-label={`Vrchol ${jmena[i]}: posuň myší, prstem nebo šipkami`}
          aria-valuetext={`${jmena[i]} [${T[i][0].toFixed(1).replace('.', ',')}; ${T[i][1].toFixed(1).replace('.', ',')}]`}
          onPointerDown={(e) => {
            (e.currentTarget as Element).setPointerCapture(e.pointerId);
            e.preventDefault();
          }}
          onPointerMove={(e) => {
            if (!(e.currentTarget as Element).hasPointerCapture(e.pointerId)) return;
            const q = naSvet(e);
            if (q) tah(i, q);
          }}
          onKeyDown={(e) => {
            const d: Record<string, Bod> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
            const v = d[e.key];
            if (!v) return;
            e.preventDefault();
            tah(i, plus(T[i], krat(v, krokSipky)));
          }}
        />,
      );
    }
  }

  const aria =
    popis ??
    `Čtyřúhelník ${jmena.join('')}${o.sit ? ' ve čtvercové síti' : ''}${znacky && a.dvojic ? `, šipkami označené rovnoběžné strany: ${a.rovnobezne.map((x, k) => (x ? (k ? 'BC a DA' : 'AB a CD') : '')).filter(Boolean).join(', ')}` : ''}${znacky && a.shodneStrany.length ? `, čárkami označené shodné strany: ${a.shodneStrany.map((g) => g.map((i) => ['AB', 'BC', 'CD', 'DA'][i]).join(' = ')).join('; ')}` : ''}${znacky && a.prave.length ? `, pravé úhly u vrcholů ${a.prave.map((i) => jmena[i]).join(', ')}` : ''}${popUhlu.some((x) => x) ? `, úhly: ${popUhlu.filter(Boolean).join(', ')}` : ''}${popStran.some((x) => x) ? `, strany: ${popStran.filter(Boolean).join(', ')}` : ''}${dg ? `, úhlopříčk${dg === true ? 'y AC a BD' : `a ${dg}`}` : ''}${o.osy ? `, osy souměrnosti: ${a.osy.length}` : ''}.`;

  return (
    <div class={`obrazek-trojuhelnik obrazek-ctyruhelnik${tah ? ' otr-tahni' : ''}`} style={meritko ? undefined : { maxWidth: `${Math.round(w)}px` }}>
      <svg ref={svg} viewBox={`0 0 ${f(w)} ${f(h)}`} role="img" aria-label={aria}>
        {prvky}
        {nad}
      </svg>
      {legenda.length > 0 && (
        <p class="otr-legenda">
          {legenda.map((t, i) => (
            <span key={i} class={t.includes('?') ? 'otr-nezname-text' : undefined}>
              {t}
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
