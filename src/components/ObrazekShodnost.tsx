// Obrázky ke shodnosti trojúhelníků (téma 2.32): dva (nebo více) trojúhelníků vedle sebe ve stejném
// měřítku, nebo jako části jednoho útvaru (rovnoběžník s úhlopříčkou, rovnoramenný trojúhelník
// s těžnicí…). Shodné strany označují čárky (1–3), shodné úhly oblouky (1–3, pravý úhel s tečkou),
// u stran a úhlů mohou být popisky, odpovídající prvky jde zvýraznit (model). Model (ModelShodnost)
// kreslí do společného obrázku s pevným měřítkem i konstrukční čáry (kružnice, polopřímky).

import type { JSX } from 'preact';
import type { Bod, ObrazekS, TrojObr, Trojice } from '../lib/shodnost';

const f = (x: number) => x.toFixed(1);
const plus = (p: Bod, q: Bod): Bod => [p[0] + q[0], p[1] + q[1]];
const minus = (p: Bod, q: Bod): Bod => [p[0] - q[0], p[1] - q[1]];
const krat = (p: Bod, k: number): Bod => [p[0] * k, p[1] * k];
const delka = (p: Bod) => Math.hypot(p[0], p[1]);
const jedn = (p: Bod): Bod => {
  const d = delka(p) || 1;
  return [p[0] / d, p[1] / d];
};
const stred = (p: Bod, q: Bod): Bod => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const tez = (T: Bod[]): Bod => [(T[0][0] + T[1][0] + T[2][0]) / 3, (T[0][1] + T[1][1] + T[2][1]) / 3];
const jmeno = (v: string) => v.replace(/'/g, '′');

/** Pevné měřítko: svět [x0; x0 + sirka/m] × [y0; y0 + vyska/m] → obrázek sirka × vyska. */
export interface MeritkoS {
  x0: number;
  y0: number;
  m: number;
  sirka: number;
  vyska: number;
}

/** Úhel ve stupních ve vrcholu V (souřadnice obrázku). */
function uhelVe(V: Bod, P: Bod, Q: Bod) {
  const a = jedn(minus(P, V));
  const b = jedn(minus(Q, V));
  return (Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1]))) * 180) / Math.PI;
}

function Oblouky({ V, P, Q, n, pravy, zvyr, vypln }: { V: Bod; P: Bod; Q: Bod; n: number; pravy: boolean; zvyr: boolean; vypln?: string }) {
  const u1 = jedn(minus(P, V));
  const u2 = jedn(minus(Q, V));
  const kratsi = Math.min(delka(minus(P, V)), delka(minus(Q, V)));
  const R0 = Math.max(12, Math.min(22, kratsi * 0.28));
  const sweep = u1[0] * u2[1] - u1[1] * u2[0] > 0 ? 1 : 0;
  const out: JSX.Element[] = [];
  const oblouk = (R: number) => {
    const p1 = plus(V, krat(u1, R));
    const p2 = plus(V, krat(u2, R));
    return `M ${f(p1[0])} ${f(p1[1])} A ${R} ${R} 0 0 ${sweep} ${f(p2[0])} ${f(p2[1])}`;
  };
  if (vypln) {
    const p1 = plus(V, krat(u1, R0));
    out.push(<path key="v" d={`M ${f(V[0])} ${f(V[1])} L ${f(p1[0])} ${f(p1[1])} ${oblouk(R0).replace(/^M [^A]+/, '')} Z`} class={vypln} />);
  }
  for (let i = 0; i < Math.max(1, n); i++) out.push(<path key={i} d={oblouk(R0 + i * 4)} class={`osh-oblouk${zvyr ? ' osh-zvyr-oblouk' : ''}`} fill="none" />);
  if (pravy) {
    const t = plus(V, krat(jedn(plus(u1, u2)), R0 * 0.45));
    out.push(<circle key="t" cx={f(t[0])} cy={f(t[1])} r="2.2" class="otr-tecka" />);
  }
  return <>{out}</>;
}

/** Čárky přes úsečku v bodě M (shodné strany). */
function Carky({ M, smer, n }: { M: Bod; smer: Bod; n: number }) {
  const u = jedn(smer);
  const k: Bod = [-u[1], u[0]];
  const out = [];
  for (let i = 0; i < n; i++) {
    const c = plus(M, krat(u, (i - (n - 1) / 2) * 4.5));
    const a = plus(c, krat(k, 6));
    const b = minus(c, krat(k, 6));
    out.push(<line key={i} x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} class="otr-carka" />);
  }
  return <>{out}</>;
}

function Text({ p, t, cls, w }: { p: Bod; t: string; cls: string; w: number }) {
  const sirka = t.length * 8;
  let x = p[0];
  if (x + sirka / 2 > w - 2) x = w - 2 - sirka / 2;
  if (x - sirka / 2 < 2) x = 2 + sirka / 2;
  return (
    <text x={f(x)} y={f(p[1] + 5)} text-anchor="middle" class={cls}>
      {t}
    </text>
  );
}

const VYPLN: Record<string, string> = { a: 'osh-vypln-a', b: 'osh-vypln-b', c: 'osh-vypln-c' };

/** Prvky jednoho trojúhelníku (v souřadnicích obrázku). */
function kresli(t: TrojObr, P: Trojice<Bod>, w: number, klic: string, legenda: string[], uz: Set<string>, smery?: Map<string, Bod>) {
  const prvky: JSX.Element[] = [];
  const nad: JSX.Element[] = [];
  const G = tez(P);
  prvky.push(<polygon key={`${klic}p`} points={P.map((p) => `${f(p[0])},${f(p[1])}`).join(' ')} class={VYPLN[t.barva ?? 'a']} />);
  const zvS = t.zvyrazni?.strany ?? [];
  const zvU = t.zvyrazni?.uhly ?? [];
  for (let i = 0; i < 3; i++) {
    const X = P[(i + 1) % 3];
    const Y = P[(i + 2) % 3];
    prvky.push(<line key={`${klic}s${i}`} x1={f(X[0])} y1={f(X[1])} x2={f(Y[0])} y2={f(Y[1])} class={zvS.includes(i) ? 'otr-strana osh-zvyr' : 'otr-strana'} />);
    const n = t.carky?.[i] ?? 0;
    if (n) nad.push(<Carky key={`${klic}c${i}`} M={stred(X, Y)} smer={minus(Y, X)} n={n} />);
    const pop = t.strany?.[i];
    if (pop) {
      const M = stred(X, Y);
      let nn: Bod = jedn([-(Y[1] - X[1]), Y[0] - X[0]]);
      if (nn[0] * (M[0] - G[0]) + nn[1] * (M[1] - G[1]) < 0) nn = krat(nn, -1);
      // u svislých stran posuň popisek o půl šířky textu, aby nešel přes čáru
      const pos = plus(M, krat(nn, (n ? 17 : 13) + Math.abs(nn[0]) * Math.max(0, pop.length * 4 - 8)));
      nad.push(<Text key={`${klic}st${i}`} p={pos} t={pop} cls={pop.includes('?') ? 'otr-popisek otr-nezname' : 'otr-popisek'} w={w} />);
    }
  }
  for (let i = 0; i < 3; i++) {
    const V = P[i];
    const X = P[(i + 1) % 3];
    const Y = P[(i + 2) % 3];
    const n = t.oblouky?.[i] ?? 0;
    const pop = t.uhly?.[i];
    const zvyr = zvU.includes(i);
    if (n || pop != null || zvyr) {
      const pravy = Math.abs(uhelVe(V, X, Y) - 90) < 0.01;
      nad.push(<Oblouky key={`${klic}u${i}`} V={V} P={X} Q={Y} n={n} pravy={pravy} zvyr={zvyr} vypln={zvyr ? 'osh-zvyr-vypln' : undefined} />);
    }
    if (pop) {
      const m = pop.match(/^(.+?) = (.+)$/);
      let kratky = pop;
      if (m) {
        if (!m[2].includes('?')) legenda.push(pop);
        kratky = m[2].includes('?') ? `${m[1]} = ?` : m[1];
      }
      const b = jedn(plus(jedn(minus(X, V)), jedn(minus(Y, V))));
      nad.push(<Text key={`${klic}ut${i}`} p={plus(V, krat(b, Math.min(kratky.length > 3 ? 40 : 32, Math.max(20, 0.42 * Math.min(delka(minus(X, V)), delka(minus(Y, V)))))))} t={kratky} cls={kratky.includes('?') ? 'otr-popisek otr-nezname' : 'otr-jmeno-uhlu'} w={w} />);
    }
  }
  for (let i = 0; i < 3; i++) {
    {
      if (!t.v[i]) continue;
      const k = `${t.v[i]}@${f(P[i][0])},${f(P[i][1])}`;
      if (uz.has(k)) continue;
      uz.add(k);
      const smer = smery?.get(k) ?? jedn(minus(P[i], G));
      nad.push(<circle key={`${klic}b${i}`} cx={f(P[i][0])} cy={f(P[i][1])} r="2.6" class="otr-vrchol" />);
      nad.push(<Text key={`${klic}j${i}`} p={plus(P[i], krat(smer, 14))} t={jmeno(t.v[i])} cls="otr-jmeno" w={w} />);
    }
  }
  return { prvky, nad };
}

const OKRAJ = 34;
/** Rámeček jednoho trojúhelníku u podobných trojúhelníků: vejde se na šířku telefonu bez zmenšení. */
const [PEVNA_S, PEVNA_V] = [236, 210];
/** Okraj vlevo a vpravo u nich: vejde se tam popisek svislé strany. */
const OKRAJ_X = 46;

/** Měřítko, aby se body vešly do rámečku sirka × vyska. */
function prizpusob(body: Bod[], maxS: number, maxV: number, okrajX = OKRAJ) {
  const xs = body.map((p) => p[0]);
  const ys = body.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const m = Math.min((maxS - 2 * okrajX) / Math.max(x1 - x0, 1e-9), (maxV - 2 * OKRAJ) / Math.max(y1 - y0, 1e-9));
  return { x0, x1, y0, y1, m };
}

/** Ze směrů nahoru, vlevo, vpravo, dolů ten, který je nejdál od všech ramen (směrů stran) ve vrcholu. */
function volnySmer(ramena: Bod[]): Bod {
  const blizko = (d: Bod) => Math.max(...ramena.map((u) => u[0] * d[0] + u[1] * d[1]));
  const smery: Bod[] = [[0, -1], [-1, 0], [1, 0], [0, 1]];
  return smery.reduce((a, b) => (blizko(b) < blizko(a) - 0.05 ? b : a));
}

interface Props {
  o: ObrazekS;
  popis?: string;
  /** pevné měřítko (jen společný obrázek) */
  meritko?: MeritkoS;
  /** konstrukční čáry pod trojúhelníky (dostanou převod svět → obrázek a měřítko) */
  pod?: (S: (p: Bod) => Bod, m: number) => JSX.Element | null;
}

const aria = (o: ObrazekS) =>
  o.popis ??
  `${o.troj.length === 2 ? 'Dva trojúhelníky' : 'Trojúhelníky'} ${o.troj.map((t) => t.v.map(jmeno).join('')).join(' a ')}${
    o.troj.some((t) => t.carky?.some(Boolean) || t.oblouky?.some(Boolean)) ? ', stejný počet čárek označuje shodné strany, stejný počet oblouků shodné úhly' : ''
  }${o.troj.some((t) => t.strany?.some(Boolean)) ? `. Strany: ${o.troj.map((t) => `${t.v.map(jmeno).join('')} ${(t.strany ?? []).filter(Boolean).join(', ') || 'bez popisků'}`).join('; ')}` : ''}.`;

export default function ObrazekShodnost({ o, popis, meritko, pod }: Props) {
  const legenda: string[] = [];
  if (o.spolecne || meritko) {
    const vse = o.troj.flatMap((t) => t.body);
    let M: MeritkoS;
    if (meritko) M = meritko;
    else {
      const z = prizpusob(vse, 340, 250);
      const sirka = Math.max(220, (z.x1 - z.x0) * z.m + 2 * OKRAJ);
      const vyska = (z.y1 - z.y0) * z.m + 2 * OKRAJ;
      M = { x0: z.x0 - (sirka - (z.x1 - z.x0) * z.m) / 2 / z.m, y0: z.y0 - OKRAJ / z.m, m: z.m, sirka, vyska };
    }
    const S = (p: Bod): Bod => [(p[0] - M.x0) * M.m, M.vyska - (p[1] - M.y0) * M.m];
    const uz = new Set<string>();
    const prvky: JSX.Element[] = [];
    const nad: JSX.Element[] = [];
    // společný vrchol více trojúhelníků: popisek směrem od všech, u vrcholu uprostřed do nejvolnějšího směru
    const soucty = new Map<string, Bod>();
    const ramena = new Map<string, Bod[]>();
    for (const t of o.troj) {
      const P = t.body.map(S);
      const G = tez(P);
      P.forEach((p, i) => {
        const k = `${t.v[i]}@${f(p[0])},${f(p[1])}`;
        soucty.set(k, plus(soucty.get(k) ?? [0, 0], jedn(minus(p, G))));
        ramena.set(k, [...(ramena.get(k) ?? []), ...P.filter((_, j) => j !== i).map((q) => jedn(minus(q, p)))]);
      });
    }
    const smery = new Map<string, Bod>([...soucty].map(([k, v]) => [k, delka(v) < 0.5 ? volnySmer(ramena.get(k)!) : jedn(v)]));
    o.troj.forEach((t, k) => {
      const x = kresli(t, t.body.map(S) as Trojice<Bod>, M.sirka, `t${k}`, legenda, uz, smery);
      prvky.push(...x.prvky);
      nad.push(...x.nad);
    });
    return (
      <div class="obrazek-trojuhelnik obrazek-shodnost" style={meritko ? undefined : { maxWidth: `${Math.round(M.sirka)}px` }}>
        <svg viewBox={`0 0 ${f(M.sirka)} ${f(M.vyska)}`} role="img" aria-label={popis ?? aria(o)}>
          {pod?.(S, M.m)}
          {prvky}
          {nad}
        </svg>
        <Legenda l={legenda} />
        {o.poznamka && <p class="obrazek-poznamka">{o.poznamka}</p>}
      </div>
    );
  }
  // vedle sebe, každý ve svém obrázku, ale ve stejném měřítku
  const [maxS, maxV] = o.stejneMeritko ? [PEVNA_S, PEVNA_V] : [290, 210];
  const ox = o.stejneMeritko ? OKRAJ_X : OKRAJ;
  const m = Math.min(...o.troj.map((t) => prizpusob(t.body, maxS, maxV, ox).m));
  const rada = (
    <div class={`obrazek-shodnost-rada${o.stejneMeritko ? ' obrazek-rada-pevna' : ''}`} role="img" aria-label={popis ?? aria(o)}>
      {o.troj.map((t, k) => {
        const z = prizpusob(t.body, maxS, maxV, ox);
        const sirka = (z.x1 - z.x0) * m + 2 * ox;
        const vyska = (z.y1 - z.y0) * m + 2 * OKRAJ;
        const S = (p: Bod): Bod => [(p[0] - z.x0) * m + ox, vyska - ((p[1] - z.y0) * m + OKRAJ)];
        const l: string[] = [];
        const x = kresli(t, t.body.map(S) as Trojice<Bod>, sirka, `t${k}`, l, new Set());
        return (
          <figure key={k} class="obrazek-trojuhelnik obrazek-shodnost" style={o.stejneMeritko ? { width: `${Math.round(sirka)}px` } : { maxWidth: `${Math.round(sirka)}px` }}>
            <svg viewBox={`0 0 ${f(sirka)} ${f(vyska)}`} aria-hidden="true">
              {x.prvky}
              {x.nad}
            </svg>
            <Legenda l={l} />
            {t.titulek && <figcaption>{t.titulek}</figcaption>}
          </figure>
        );
      })}
    </div>
  );
  if (!o.poznamka) return rada;
  return (
    <>
      {rada}
      <p class="obrazek-poznamka">{o.poznamka}</p>
    </>
  );
}

function Legenda({ l }: { l: string[] }) {
  if (!l.length) return null;
  return (
    <p class="otr-legenda">
      {l.map((t, i) => (
        <span key={i}>{t}</span>
      ))}
    </p>
  );
}
