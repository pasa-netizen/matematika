// Obrázky k trojúhelníku (téma 2.28): trojúhelník s popisky vrcholů, stran a úhlů (pravý úhel
// obloučkem s tečkou), shodné strany čárkami, vnější úhel, výšky s patami (i na prodloužení strany)
// a ortocentrem, těžnice s těžištěm, osy stran a osy úhlů, kružnice opsaná a vepsaná se středem.
// Druhý druh obrázku ukazuje trojúhelníkovou nerovnost: strana c a kružnicové oblouky s poloměry
// a, b ze zbylých vrcholů. Geometrii počítá knihovna trojuhelnik.ts. Model (ModelTrojuhelnik)
// používá komponentu s pevným měřítkem a s vrcholy, které jde posouvat myší, prstem i šipkami.

import { useRef } from 'preact/hooks';
import type { JSX } from 'preact';
import { ortocentrum, parametrPaty, pata, polomerOpsane, polomerVepsane, stred, stredOpsane, stredVepsane, strany, teziste, uhlyBodu, type Bod, type ObrazekTr } from '../lib/trojuhelnik';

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
export interface Meritko {
  x0: number;
  y0: number;
  m: number;
  sirka: number;
  vyska: number;
}

interface Props {
  o: ObrazekTr;
  popis?: string;
  /** pevné měřítko místo automatického přizpůsobení */
  meritko?: Meritko;
  /** posouvání vrcholů: index vrcholu a nová poloha ve světových souřadnicích */
  tah?: (i: number, p: Bod) => void;
  /** krok posunu šipkou (ve světových jednotkách) */
  krokSipky?: number;
  /** další prvky nakreslené nad trojúhelník (dostanou převod svět → obrázek) */
  navic?: (S: (p: Bod) => Bod) => JSX.Element | null;
}

/** Popisek s odhadem šířky: posune se dovnitř obrázku. */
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

const kotva = (smer: Bod) => (smer[0] > 0.45 ? 'start' : smer[0] < -0.45 ? 'end' : 'middle');

/** Oblouček úhlu ve vrcholu V mezi směry k bodům P a Q (v obrázku), pravý úhel s tečkou. */
export function Oblouk({ V, P, Q, R, cls, vypln, pravy }: { V: Bod; P: Bod; Q: Bod; R: number; cls: string; vypln?: string; pravy?: boolean }) {
  const u1 = jedn(minus(P, V));
  const u2 = jedn(minus(Q, V));
  const p1 = plus(V, krat(u1, R));
  const p2 = plus(V, krat(u2, R));
  const z = u1[0] * u2[1] - u1[1] * u2[0];
  const sweep = z > 0 ? 1 : 0;
  const b = jedn(plus(u1, u2));
  const t = plus(V, krat(b, R * 0.45));
  return (
    <>
      {vypln && <path d={`M ${f(V[0])} ${f(V[1])} L ${f(p1[0])} ${f(p1[1])} A ${R} ${R} 0 0 ${sweep} ${f(p2[0])} ${f(p2[1])} Z`} class={vypln} />}
      <path d={`M ${f(p1[0])} ${f(p1[1])} A ${R} ${R} 0 0 ${sweep} ${f(p2[0])} ${f(p2[1])}`} class={cls} fill="none" />
      {pravy && <circle cx={f(t[0])} cy={f(t[1])} r="2.2" class="otr-tecka" />}
    </>
  );
}

/** Značka pravého úhlu u paty kolmice: oblouček s tečkou mezi směry k P a Q. */
const PravyUhel = ({ V, P, Q }: { V: Bod; P: Bod; Q: Bod }) => <Oblouk V={V} P={P} Q={Q} R={11} cls="otr-znacka" pravy />;

/** Čárka přes úsečku v bodě M (shodné úseky). */
function Carka({ M, smer, n = 1 }: { M: Bod; smer: Bod; n?: number }) {
  const u = jedn(smer);
  const k: Bod = [-u[1], u[0]];
  const out = [];
  for (let i = 0; i < n; i++) {
    const c = plus(M, krat(u, (i - (n - 1) / 2) * 4));
    const a = plus(c, krat(k, 6));
    const b = minus(c, krat(k, 6));
    out.push(<line key={i} x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} class="otr-carka" />);
  }
  return <>{out}</>;
}

function Bodik({ p, jmeno, w, smer = [0.7, -0.7] }: { p: Bod; jmeno: string; w: number; smer?: Bod }) {
  const u = jedn(smer);
  const q = plus(p, krat(u, 13));
  const [hlavni, index] = jmeno.split('_');
  const sirka = (hlavni.length + (index?.length ?? 0) * 0.7) * 9;
  const anchor = kotva(u);
  let x = q[0];
  const [l, r] = anchor === 'start' ? [x, x + sirka] : anchor === 'end' ? [x - sirka, x] : [x - sirka / 2, x + sirka / 2];
  if (r > w - 2) x -= r - (w - 2);
  else if (l < 2) x += 2 - l;
  return (
    <>
      <circle cx={f(p[0])} cy={f(p[1])} r="3.6" class="otr-stred" />
      <text x={f(x)} y={f(q[1] + 5)} text-anchor={anchor} class="otr-bod-jmeno">
        {hlavni}
        {index && (
          <tspan dy="4" font-size="11">
            {index}
          </tspan>
        )}
      </text>
    </>
  );
}

export default function ObrazekTrojuhelnik({ o, popis, meritko, tah, krokSipky = 0.5, navic }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  if (o.druh === 'nerovnost') return <Nerovnost o={o} popis={popis} />;

  const T = o.body;
  const cary = o.cary ?? [];
  const kruz = o.kruznice ?? [];
  const [sa, sb, sc] = strany(T);
  const nejdelsi = Math.max(sa, sb, sc);

  // body, které se musí vejít do obrázku
  const svet: Bod[] = [...T];
  const O = stredOpsane(T);
  const H = ortocentrum(T);
  if (kruz.includes('opsana')) {
    const R = polomerOpsane(T);
    svet.push([O[0] - R, O[1] - R], [O[0] + R, O[1] + R]);
  }
  if (cary.includes('vysky')) {
    for (let i = 0; i < 3; i++) if (o.jen === undefined || o.jen === i) svet.push(pata(T[i], T[(i + 1) % 3], T[(i + 2) % 3]));
    if (o.jen === undefined) svet.push(H);
  }
  if (cary.includes('osyStran') && o.jen === undefined) svet.push(O);
  if (o.vnejsi) {
    const V = T[o.vnejsi.vrchol];
    const pred = T[(o.vnejsi.vrchol + 2) % 3];
    svet.push(plus(V, krat(jedn(minus(V, pred)), nejdelsi * 0.42)));
  }

  let M: Meritko;
  if (meritko) M = meritko;
  else {
    const xs = svet.map((p) => p[0]);
    const ys = svet.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const okraj = 34;
    const m = Math.min((340 - 2 * okraj) / Math.max(x1 - x0, 1e-9), (230 - 2 * okraj) / Math.max(y1 - y0, 1e-9));
    const sirka = Math.max(220, (x1 - x0) * m + 2 * okraj);
    const vyska = (y1 - y0) * m + 2 * okraj;
    M = { x0: x0 - (sirka - (x1 - x0) * m) / 2 / m, y0: y0 - okraj / m, m, sirka, vyska };
  }
  const w = M.sirka;
  const h = M.vyska;
  const S = (p: Bod): Bod => [(p[0] - M.x0) * M.m, h - (p[1] - M.y0) * M.m];
  const P = T.map(S) as [Bod, Bod, Bod];
  const G = S(teziste(T));
  const uhly = uhlyBodu(T);
  const jmena = o.vrcholy ?? ['A', 'B', 'C'];
  const prvky: JSX.Element[] = [];
  /** popisky „α = 47° 35′“: u oblouku jen jméno, celý popisek pod obrázkem */
  const legenda: string[] = [];
  const legendaVnejsi: string[] = [];
  const kratce = (t: string, vnejsi = false) => {
    const m = t.match(/^(.+?) = (.+)$/);
    if (!m) return t;
    (vnejsi ? legendaVnejsi : legenda).push(t);
    return m[2].includes('?') ? `${m[1]} = ?` : m[1];
  };
  const nad: JSX.Element[] = [];
  const line = (key: string, a: Bod, b: Bod, cls: string) => <line key={key} x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} class={cls} />;
  const vsechny = o.jen === undefined;
  const ktere = (i: number) => vsechny || o.jen === i;

  // výplň trojúhelníku
  prvky.push(<polygon key="tr" points={P.map((p) => `${f(p[0])},${f(p[1])}`).join(' ')} class="otr-trojuhelnik" />);

  // kružnice
  if (kruz.includes('opsana')) {
    const c = S(O);
    prvky.push(<circle key="ko" cx={f(c[0])} cy={f(c[1])} r={f(polomerOpsane(T) * M.m)} class="otr-kruznice" />);
  }
  if (kruz.includes('vepsana')) {
    const c = S(stredVepsane(T));
    prvky.push(<circle key="kv" cx={f(c[0])} cy={f(c[1])} r={f(polomerVepsane(T) * M.m)} class="otr-kruznice" />);
  }

  // výšky
  if (cary.includes('vysky')) {
    for (let i = 0; i < 3; i++) {
      if (!ktere(i)) continue;
      const X = T[(i + 1) % 3];
      const Y = T[(i + 2) % 3];
      const Pa = S(pata(T[i], X, Y));
      const t = parametrPaty(T[i], X, Y);
      if (t < 0 || t > 1) {
        // prodloužení strany k patě
        const kraj = t < 0 ? S(X) : S(Y);
        prvky.push(line(`pr${i}`, kraj, Pa, 'otr-prodlouzeni'));
      }
      prvky.push(line(`v${i}`, P[i], Pa, 'otr-cara otr-vyska'));
      const smerStrany = t < 0.5 ? S(Y) : S(X);
      nad.push(<PravyUhel key={`pu${i}`} V={Pa} P={P[i]} Q={smerStrany} />);
      // u tupoúhlého: prodloužení výšky k ortocentru
      if (vsechny) {
        const Hs = S(H);
        const k = parametrPaty(H, T[i], pata(T[i], X, Y));
        if (k > 1 + 1e-9) prvky.push(line(`vh${i}`, Pa, Hs, 'otr-prodlouzeni'));
        if (k < -1e-9) prvky.push(line(`vh${i}`, P[i], Hs, 'otr-prodlouzeni'));
      }
    }
    if (vsechny) nad.push(<Bodik key="H" p={S(H)} jmeno="V" w={w} smer={minus(S(H), G).every((x) => Math.abs(x) < 1) ? [0.7, -0.7] : minus(S(H), G)} />);
  }

  // těžnice
  if (cary.includes('teznice')) {
    for (let i = 0; i < 3; i++) {
      if (!ktere(i)) continue;
      const X = P[(i + 1) % 3];
      const Y = P[(i + 2) % 3];
      const Sx = stred(X, Y);
      prvky.push(line(`t${i}`, P[i], Sx, 'otr-cara otr-teznice'));
      nad.push(<Carka key={`ct1${i}`} M={stred(X, Sx)} smer={minus(Y, X)} n={vsechny ? i + 1 : 1} />);
      nad.push(<Carka key={`ct2${i}`} M={stred(Sx, Y)} smer={minus(Y, X)} n={vsechny ? i + 1 : 1} />);
      if (!vsechny && !o.bezBodu) {
        const Tt = plus(P[i], krat(minus(Sx, P[i]), 2 / 3));
        const kolmo: Bod = jedn([-(Sx[1] - P[i][1]), Sx[0] - P[i][0]]);
        nad.push(<Bodik key="Tj" p={Tt} jmeno="T" w={w} smer={kolmo} />);
        nad.push(<Bodik key="Sj" p={Sx} jmeno={`S_${'abc'[i]}`} w={w} smer={minus(Sx, G)} />);
      }
    }
    if (vsechny) nad.push(<Bodik key="T" p={G} jmeno="T" w={w} smer={[0.5, -0.86]} />);
  }

  // osy stran
  if (cary.includes('osyStran')) {
    const L = Math.max(w, h);
    for (let i = 0; i < 3; i++) {
      if (!ktere(i)) continue;
      const X = P[(i + 1) % 3];
      const Y = P[(i + 2) % 3];
      const Sx = stred(X, Y);
      const n: Bod = jedn([-(Y[1] - X[1]), Y[0] - X[0]]);
      prvky.push(line(`o${i}`, plus(Sx, krat(n, L)), minus(Sx, krat(n, L)), 'otr-cara otr-osa'));
      nad.push(<PravyUhel key={`po${i}`} V={Sx} P={plus(Sx, krat(n, minus(G, Sx)[0] * n[0] + minus(G, Sx)[1] * n[1] >= 0 ? 10 : -10))} Q={Y} />);
      nad.push(<Carka key={`co1${i}`} M={stred(X, Sx)} smer={minus(Y, X)} n={vsechny ? i + 1 : 1} />);
      nad.push(<Carka key={`co2${i}`} M={stred(Sx, Y)} smer={minus(Y, X)} n={vsechny ? i + 1 : 1} />);
    }
    if (vsechny) nad.push(<Bodik key="O" p={S(O)} jmeno="S" w={w} smer={minus(S(O), G).every((x) => Math.abs(x) < 1) ? [0.7, -0.7] : minus(S(O), G)} />);
  }

  // osy úhlů
  if (cary.includes('osyUhlu')) {
    const d = [sa, sb, sc];
    for (let i = 0; i < 3; i++) {
      if (!ktere(i)) continue;
      const X = T[(i + 1) % 3];
      const Y = T[(i + 2) % 3];
      // průsečík osy se stranou XY dělí stranu v poměru přilehlých stran
      const dx = d[(i + 2) % 3];
      const dy = d[(i + 1) % 3];
      const D = plus(X, krat(minus(Y, X), dx / (dx + dy)));
      prvky.push(line(`u${i}`, P[i], S(D), 'otr-cara otr-osa-uhlu'));
      const R = Math.min(30, 0.3 * Math.min(delka(minus(P[(i + 1) % 3], P[i])), delka(minus(P[(i + 2) % 3], P[i]))));
      nad.push(<Oblouk key={`ou1${i}`} V={P[i]} P={P[(i + 1) % 3]} Q={S(D)} R={R} cls="otr-znacka" />);
      nad.push(<Oblouk key={`ou2${i}`} V={P[i]} P={S(D)} Q={P[(i + 2) % 3]} R={R + 4} cls="otr-znacka" />);
    }
    if (vsechny) nad.push(<Bodik key="I" p={S(stredVepsane(T))} jmeno="S" w={w} smer={[0.5, -0.86]} />);
  }
  const stredUz = vsechny && ((kruz.includes('opsana') && cary.includes('osyStran')) || (kruz.includes('vepsana') && cary.includes('osyUhlu')));
  if (kruz.length && !stredUz) {
    const c = kruz.includes('opsana') ? S(O) : S(stredVepsane(T));
    nad.push(<Bodik key="Sk" p={c} jmeno="S" w={w} smer={[0.6, -0.8]} />);
  }

  // strany trojúhelníku
  for (let i = 0; i < 3; i++) prvky.push(line(`s${i}`, P[(i + 1) % 3], P[(i + 2) % 3], 'otr-strana'));

  // vnější úhel
  if (o.vnejsi) {
    const k = o.vnejsi.vrchol;
    const V = P[k];
    const pred = P[(k + 2) % 3];
    const za = plus(V, krat(jedn(minus(V, pred)), nejdelsi * 0.42 * M.m));
    prvky.push(line('vn', V, za, 'otr-prodlouzeni-plne'));
    const R = 26;
    nad.push(<Oblouk key="vno" V={V} P={za} Q={P[(k + 1) % 3]} R={R} cls="otr-oblouk otr-b" vypln="otr-b-vypln" />);
    const b = jedn(plus(jedn(minus(za, V)), jedn(minus(P[(k + 1) % 3], V))));
    const tv = kratce(o.vnejsi.popisek, true);
    nad.push(<Text key="vnt" p={plus(V, krat(b, R + 14))} t={tv} cls={tv.includes('?') ? 'otr-popisek otr-nezname' : 'otr-jmeno-uhlu'} anchor={kotva(b)} w={w} />);
  }

  // úhly
  const popUhlu = o.uhly ?? [];
  for (let i = 0; i < 3; i++) {
    if (popUhlu[i] == null) continue;
    const t = kratce(popUhlu[i]!);
    const V = P[i];
    const X = P[(i + 1) % 3];
    const Y = P[(i + 2) % 3];
    const kratsi = Math.min(delka(minus(X, V)), delka(minus(Y, V)));
    const R = Math.max(14, Math.min(26, kratsi * 0.32));
    const pravy = Math.abs(uhly[i] - 90) < 1e-6;
    const barva = o.barevne ? 'abc'[i] : 'a';
    nad.push(<Oblouk key={`a${i}`} V={V} P={X} Q={Y} R={R} cls={`otr-oblouk otr-${barva}`} vypln={`otr-${barva}-vypln`} pravy={pravy} />);
    const b = jedn(plus(jedn(minus(X, V)), jedn(minus(Y, V))));
    const dlouhy = t.length > 3 && !/^\S+ = \?$/.test(t);
    const vzd = dlouhy ? R + 12 : R + 10;
    nad.push(<Text key={`at${i}`} p={plus(V, krat(b, vzd))} t={t} cls={t.includes('?') ? 'otr-popisek otr-nezname' : dlouhy ? 'otr-popisek' : 'otr-jmeno-uhlu'} anchor={dlouhy ? kotva(b) : 'middle'} w={w} />);
  }

  // shodné strany
  for (const i of o.shodne ?? []) {
    const X = P[(i + 1) % 3];
    const Y = P[(i + 2) % 3];
    nad.push(<Carka key={`sh${i}`} M={stred(X, Y)} smer={minus(Y, X)} />);
  }

  // popisky stran
  const popStran = o.strany ?? [];
  for (let i = 0; i < 3; i++) {
    const t = popStran[i];
    if (t == null) continue;
    const X = P[(i + 1) % 3];
    const Y = P[(i + 2) % 3];
    const Mx = stred(X, Y);
    let n: Bod = jedn([-(Y[1] - X[1]), Y[0] - X[0]]);
    if (n[0] * (Mx[0] - G[0]) + n[1] * (Mx[1] - G[1]) < 0) n = krat(n, -1);
    const p = plus(Mx, krat(n, n[1] > 0.5 ? 16 : 12));
    nad.push(<Text key={`st${i}`} p={p} t={t} cls={t.includes('?') ? 'otr-popisek otr-nezname' : 'otr-popisek'} anchor={kotva(n)} w={w} />);
  }

  // vrcholy
  for (let i = 0; i < 3; i++) {
    const smer = jedn(minus(P[i], G));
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
    for (let i = 0; i < 3; i++) {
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
    `Trojúhelník ${jmena.join('')}${popUhlu.some((x) => x) ? `, úhly: ${popUhlu.filter(Boolean).join(', ')}` : ''}${popStran.some((x) => x) ? `, strany: ${popStran.filter(Boolean).join(', ')}` : ''}${cary.length ? `, zvýrazněno: ${cary.map((c) => ({ vysky: 'výška', teznice: 'těžnice', osyStran: 'osa strany', osyUhlu: 'osa úhlu' })[c]).join(', ')}` : ''}${kruz.length ? `, kružnice ${kruz.map((k) => (k === 'opsana' ? 'opsaná' : 'vepsaná')).join(' a ')}` : ''}.`;

  return (
    <div class={`obrazek-trojuhelnik${tah ? ' otr-tahni' : ''}`} style={meritko ? undefined : { maxWidth: `${Math.round(w)}px` }}>
      <svg ref={svg} viewBox={`0 0 ${f(w)} ${f(h)}`} role="img" aria-label={aria}>
        {prvky}
        {navic?.(S)}
        {nad}
      </svg>
      {legenda.length + legendaVnejsi.length > 0 && (
        <p class="otr-legenda">
          {[...legenda, ...legendaVnejsi].map((t, i) => (
            <span key={i} class={t.includes('?') ? 'otr-nezname-text' : undefined}>
              {t}
            </span>
          ))}
        </p>
      )}
    </div>
  );
}

/** Trojúhelníková nerovnost: strana c dole, z A oblouk s poloměrem b, z B oblouk s poloměrem a. */
function Nerovnost({ o, popis }: { o: { a: number; b: number; c: number }; popis?: string }) {
  const { a, b, c } = o;
  const w = 340;
  const okraj = 30;
  // oba oblouky (půlkružnice z A a z B) se musí vejít
  const vlevo = Math.min(-b, c - a);
  const vpravo = Math.max(b, c + a);
  const m = (w - 2 * okraj) / (vpravo - vlevo);
  const h = Math.max(a, b) * m + 2 * okraj + 8;
  const yz = h - okraj;
  const x0 = okraj - vlevo * m;
  const A: Bod = [x0, yz];
  const B: Bod = [x0 + c * m, yz];
  // průsečík kružnic
  const x = (b * b - a * a + c * c) / (2 * c);
  const y2 = b * b - x * x;
  const prvky: JSX.Element[] = [];
  const oblouk = (st: Bod, R: number, key: string) => {
    const r = R * m;
    return <path key={key} d={`M ${f(st[0] - r)} ${f(yz)} A ${f(r)} ${f(r)} 0 0 1 ${f(st[0] + r)} ${f(yz)}`} class="otr-kruzitko" fill="none" />;
  };
  prvky.push(oblouk(A, b, 'ob'));
  prvky.push(oblouk(B, a, 'oa'));
  prvky.push(<line key="c" x1={f(A[0])} y1={f(A[1])} x2={f(B[0])} y2={f(B[1])} class="otr-strana" />);
  const txt = (p: Bod, t: string, k: string, anchor = 'middle', cls = 'otr-popisek') => (
    <text key={k} x={f(p[0])} y={f(p[1])} text-anchor={anchor} class={cls}>
      {t}
    </text>
  );
  const cz = (x: number) => String(Math.round(x * 100) / 100).replace('.', ',');
  prvky.push(txt([(A[0] + B[0]) / 2, yz + 20], `c = ${cz(c)}`, 'tc'));
  let zprava: string;
  if (y2 > 1e-9) {
    const C: Bod = [A[0] + x * m, yz - Math.sqrt(y2) * m];
    prvky.push(<polygon key="tr" points={[A, B, C].map((p) => `${f(p[0])},${f(p[1])}`).join(' ')} class="otr-trojuhelnik" />);
    prvky.push(<line key="b" x1={f(A[0])} y1={f(A[1])} x2={f(C[0])} y2={f(C[1])} class="otr-strana otr-b-cara" />);
    prvky.push(<line key="a" x1={f(B[0])} y1={f(B[1])} x2={f(C[0])} y2={f(C[1])} class="otr-strana otr-a-cara" />);
    prvky.push(<circle key="C" cx={f(C[0])} cy={f(C[1])} r="3.2" class="otr-vrchol" />);
    prvky.push(txt([C[0], C[1] - 10], 'C', 'jC', 'middle', 'otr-jmeno'));
    prvky.push(txt([(A[0] + C[0]) / 2 - 8, (A[1] + C[1]) / 2], `b = ${cz(b)}`, 'tb', 'end'));
    prvky.push(txt([(B[0] + C[0]) / 2 + 8, (B[1] + C[1]) / 2], `a = ${cz(a)}`, 'ta', 'start'));
    zprava = 'Oblouky se protnou, vznikne vrchol C.';
  } else {
    // strany sklopené na základnu: nedosáhnou na sebe (nebo se jen dotknou)
    const Kb: Bod = [A[0] + Math.min(b, c + 2) * m, yz];
    const Ka: Bod = [B[0] - Math.min(a, c + 2) * m, yz];
    prvky.push(<line key="b" x1={f(A[0])} y1={f(yz - 5)} x2={f(Kb[0])} y2={f(yz - 5)} class="otr-strana otr-b-cara" />);
    prvky.push(<line key="a" x1={f(B[0])} y1={f(yz - 10)} x2={f(Ka[0])} y2={f(yz - 10)} class="otr-strana otr-a-cara" />);
    prvky.push(txt([(A[0] + Kb[0]) / 2, yz - 14], `b = ${cz(b)}`, 'tb'));
    prvky.push(txt([(B[0] + Ka[0]) / 2, yz - 28], `a = ${cz(a)}`, 'ta'));
    zprava = Math.abs(y2) <= 1e-9 ? 'Oblouky se jen dotknou na straně c. Trojúhelník nevznikne.' : 'Oblouky se nepotkají. Trojúhelník nevznikne.';
  }
  prvky.push(<circle key="A" cx={f(A[0])} cy={f(A[1])} r="3.2" class="otr-vrchol" />);
  prvky.push(<circle key="B" cx={f(B[0])} cy={f(B[1])} r="3.2" class="otr-vrchol" />);
  prvky.push(txt([A[0] - 8, yz + 5], 'A', 'jA', 'end', 'otr-jmeno'));
  prvky.push(txt([B[0] + 8, yz + 5], 'B', 'jB', 'start', 'otr-jmeno'));
  return (
    <div class="obrazek-trojuhelnik" style={{ maxWidth: `${w}px` }}>
      <svg viewBox={`0 0 ${w} ${f(h)}`} role="img" aria-label={popis ?? `Strana c = ${cz(c)}, z bodu A oblouk s poloměrem b = ${cz(b)}, z bodu B oblouk s poloměrem a = ${cz(a)}. ${zprava}`}>
        {prvky}
      </svg>
    </div>
  );
}
