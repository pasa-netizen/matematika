// Obrázky ke shodným zobrazením (témata 2.29 a 2.30): čtvercová síť s osami, středy, šipkou
// posunutí, směrem otočení, vzorem a obrazem útvaru a pomocnými čarami konstrukce; nebo samostatný
// útvar s osami souměrnosti a středem souměrnosti (osy počítá knihovna zobrazeni.ts).
// S osami souřadnic (téma 2.37) jsou body skutečné souřadnice, i záporné; od je levý dolní roh sítě.
// V síti jde klikat na body (odpověď v procvičování, kalkulačka) a posouvat úchopy (model).

import { useRef } from 'preact/hooks';
import type { JSX } from 'preact';
import { Oblouk } from './ObrazekTrojuhelnik';
import { cesta, jeStredove, osyUtvaru, stredUtvaru, utvar, type Bod, type DruhUtvaru, type ObrazekSit, type ObrazekUtvaru, type ObrazekZ, type Osa } from '../lib/zobrazeni';

const f = (x: number) => (Math.round(x * 10) / 10).toString();
const plus = (p: Bod, q: Bod): Bod => [p[0] + q[0], p[1] + q[1]];
const minus = (p: Bod, q: Bod): Bod => [p[0] - q[0], p[1] - q[1]];
const krat = (p: Bod, k: number): Bod => [p[0] * k, p[1] * k];
const jedn = (p: Bod): Bod => {
  const d = Math.hypot(p[0], p[1]) || 1;
  return [p[0] / d, p[1] / d];
};

/** Hrot šipky v bodě Q ve směru od P. */
function Hrot({ P, Q, cls, v = 9 }: { P: Bod; Q: Bod; cls: string; v?: number }) {
  const u = jedn(minus(Q, P));
  const n: Bod = [-u[1], u[0]];
  const a = plus(minus(Q, krat(u, v)), krat(n, v * 0.5));
  const b = minus(minus(Q, krat(u, v)), krat(n, v * 0.5));
  return <polygon points={`${f(Q[0])},${f(Q[1])} ${f(a[0])},${f(a[1])} ${f(b[0])},${f(b[1])}`} class={cls} />;
}

/** Jméno bodu s prvočárkami a indexem: A'', S_1. */
function Jmeno({ p, t, cls, smer = [0.7, -0.7], w, h }: { p: Bod; t: string; cls: string; smer?: Bod; w: number; h?: number }) {
  const u = jedn(smer);
  const q = plus(p, krat(u, 14));
  const [hlavni, index] = t.split('_');
  const sirka = (hlavni.length + (index?.length ?? 0) * 0.7) * 9;
  const anchor = u[0] > 0.4 ? 'start' : u[0] < -0.4 ? 'end' : 'middle';
  let x = q[0];
  const [l, r] = anchor === 'start' ? [x, x + sirka] : anchor === 'end' ? [x - sirka, x] : [x - sirka / 2, x + sirka / 2];
  if (r > w - 2) x -= r - (w - 2);
  else if (l < 2) x += 2 - l;
  // svisle dovnitř obrázku
  const y = h ? Math.min(h - 4, Math.max(14, q[1] + 5)) : q[1] + 5;
  return (
    <text x={f(x)} y={f(y)} text-anchor={anchor} class={cls}>
      {hlavni}
      {index && (
        <tspan dy="4" font-size="11">
          {index}
        </tspan>
      )}
    </text>
  );
}

const TRIDY: Record<DruhUtvaru, string> = { vzor: 'oz-vzor', obraz: 'oz-obraz', obraz2: 'oz-obraz2', navrh: 'oz-navrh' };

/** Úsečka osy oříznutá na obdélník sítě s levým dolním rohem od. */
export function osaVSiti(o: Osa, w: number, h: number, od: Bod = [0, 0]): [Bod, Bod] | null {
  if (od[0] || od[1]) {
    const k = o.smer === 'svisla' ? o.k - od[0] : o.smer === 'vodorovna' ? o.k - od[1] : o.smer === 'rostouci' ? o.k + od[0] - od[1] : o.k - od[0] - od[1];
    const u = osaVSiti({ smer: o.smer, k }, w, h);
    return u && [plus(u[0], od), plus(u[1], od)];
  }
  switch (o.smer) {
    case 'svisla':
      return o.k >= 0 && o.k <= w ? [[o.k, 0], [o.k, h]] : null;
    case 'vodorovna':
      return o.k >= 0 && o.k <= h ? [[0, o.k], [w, o.k]] : null;
    case 'rostouci': {
      const x1 = Math.max(0, -o.k);
      const x2 = Math.min(w, h - o.k);
      return x2 > x1 ? [[x1, x1 + o.k], [x2, x2 + o.k]] : null;
    }
    case 'klesajici': {
      const x1 = Math.max(0, o.k - h);
      const x2 = Math.min(w, o.k);
      return x2 > x1 ? [[x1, o.k - x1], [x2, o.k - x2]] : null;
    }
  }
}

export interface Uchop {
  P: Bod;
  jmeno: string;
  tah: (P: Bod) => void;
  /** kreslit jako čtvereček (osa, střed), jinak kroužek */
  ctverec?: boolean;
}

interface Props {
  o: ObrazekZ;
  popis?: string;
  /** výběr bodu kliknutím (odpověď, kalkulačka): vybraný bod a jeho jméno */
  klik?: { vybrany: Bod | null; jmeno: string; onVyber: (P: Bod) => void; zakazano?: boolean };
  /** úchopy, které jde posouvat myší, prstem i šipkami (model) */
  uchopy?: Uchop[];
  /** pevná velikost čtverečku v obrázku */
  m?: number;
}

export default function ObrazekZobrazeni(props: Props) {
  if (props.o.druh === 'utvar') return <ObrazekUtvar o={props.o} popis={props.popis} />;
  return <Sit {...props} o={props.o} />;
}

function Sit({ o, popis, klik, uchopy, m: mm }: Props & { o: ObrazekSit }) {
  const svg = useRef<SVGSVGElement>(null);
  const m = mm ?? (o.sirka > 14 ? 22 : 26);
  const [x0, y0] = o.od ?? [0, 0];
  const [x1, y1] = [x0 + o.sirka, y0 + o.vyska];
  // u os je potřeba místo na šipku a jméno osy
  const okraj = o.souradnice ? 22 : 16;
  const w = o.sirka * m + 2 * okraj;
  const h = o.vyska * m + 2 * okraj;
  const S = (p: Bod): Bod => [okraj + (p[0] - x0) * m, h - okraj - (p[1] - y0) * m];
  const prvky: JSX.Element[] = [];
  const nad: JSX.Element[] = [];
  // čísla os jsou nad útvary, aby zůstala čitelná
  const cisla: JSX.Element[] = [];

  // síť
  const cara = (key: string, a: Bod, b: Bod, cls: string) => prvky.push(<line key={key} x1={f(S(a)[0])} y1={f(S(a)[1])} x2={f(S(b)[0])} y2={f(S(b)[1])} class={cls} />);
  for (let x = x0; x <= x1; x++) cara(`gx${x}`, [x, y0], [x, y1], 'oz-sit');
  for (let y = y0; y <= y1; y++) cara(`gy${y}`, [x0, y], [x1, y], 'oz-sit');

  // osy souřadnic s čísly
  if (o.souradnice) {
    const [px, py] = S([0, 0]);
    const vx = S([x1, 0])[0] + 14;
    const vy = S([0, y1])[1] - 14;
    prvky.push(<line key="ox" x1={f(S([x0, 0])[0] - 8)} y1={f(py)} x2={f(vx)} y2={f(py)} class="oz-sour" />);
    prvky.push(<line key="oy" x1={f(px)} y1={f(S([0, y0])[1] + 8)} x2={f(px)} y2={f(vy)} class="oz-sour" />);
    prvky.push(<Hrot key="oxh" P={[px, py]} Q={[vx, py]} cls="oz-sour-hrot" v={8} />);
    prvky.push(<Hrot key="oyh" P={[px, py]} Q={[px, vy]} cls="oz-sour-hrot" v={8} />);
    const cislo = (key: string, x: number, y: number, t: string, a: 'middle' | 'end', cls = 'oz-cislo') =>
      cisla.push(
        <text key={key} x={f(x)} y={f(y)} text-anchor={a} class={cls}>
          {t}
        </text>,
      );
    for (let x = x0; x <= x1; x++) {
      if (!x) continue;
      cara(`cx${x}`, [x, 3 / m], [x, -3 / m], 'oz-sour');
      cislo(`tx${x}`, S([x, 0])[0] - (x < 0 ? 2 : 0), py + 14, String(x).replace('-', '−'), 'middle');
    }
    for (let y = y0; y <= y1; y++) {
      if (!y) continue;
      cara(`cy${y}`, [-3 / m, y], [3 / m, y], 'oz-sour');
      cislo(`ty${y}`, px - 5, S([0, y])[1] + 4, String(y).replace('-', '−'), 'end');
    }
    cislo('t0', px - 4, py + 13, '0', 'end');
    cislo('jx', vx + 3, py - 7, 'x', 'end', 'oz-sour-jmeno');
    cislo('jy', px + 14, vy + 9, 'y', 'middle', 'oz-sour-jmeno');
  }

  // útvary (výplň pod vším ostatním)
  for (const [i, u] of (o.utvary ?? []).entries()) {
    const P = u.body.map(S);
    const cls = TRIDY[u.druh];
    if (u.zavreny && P.length >= 3) prvky.push(<polygon key={`uv${i}`} points={P.map((p) => `${f(p[0])},${f(p[1])}`).join(' ')} class={`${cls}-vypln`} />);
    const tvar = u.zavreny ? [...P, P[0]] : P;
    prvky.push(<polyline key={`uc${i}`} points={tvar.map((p) => `${f(p[0])},${f(p[1])}`).join(' ')} class={`${cls}-cara`} fill="none" />);
  }

  // osy
  for (const [i, x] of (o.osy ?? []).entries()) {
    const usek = osaVSiti(x.osa, o.sirka, o.vyska, [x0, y0]);
    if (!usek) continue;
    const [a, b] = usek.map(S);
    prvky.push(<line key={`o${i}`} x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} class={o.souradnice ? 'oz-osa oz-osa-s' : 'oz-osa'} />);
    if (x.jmeno) {
      // jméno u horního (nebo pravého) konce osy
      const konec = a[1] < b[1] || (a[1] === b[1] && a[0] > b[0]) ? a : b;
      const druhy = konec === a ? b : a;
      const u = jedn(minus(konec, druhy));
      const n: Bod = [-u[1], u[0]];
      const p = plus(minus(konec, krat(u, 14)), krat(n, n[0] >= 0 ? 12 : -12));
      nad.push(<Jmeno key={`oj${i}`} p={p} t={x.jmeno} cls="oz-osa-jmeno" smer={[0, 0.01]} w={w} h={h} />);
    }
  }

  // pomocné čáry konstrukce
  for (const [i, c] of (o.pomocne ?? []).entries()) {
    const a = S(c.od);
    const b = S(c.do);
    prvky.push(<line key={`p${i}`} x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} class={c.sipka ? 'oz-pomocna-plna' : 'oz-pomocna'} />);
    if (c.sipka) prvky.push(<Hrot key={`ph${i}`} P={a} Q={b} cls="oz-pomocna-hrot" v={8} />);
  }
  for (const [i, x] of (o.prave ?? []).entries()) prvky.push(<Oblouk key={`r${i}`} V={S(x.V)} P={S(x.P)} Q={S(x.Q)} R={11} cls="otr-znacka" pravy />);
  for (const [i, x] of (o.uhly ?? []).entries()) {
    prvky.push(<Oblouk key={`u${i}`} V={S(x.V)} P={S(x.P)} Q={S(x.Q)} R={22} cls="oz-uhel" />);
    if (x.popisek) {
      const V = S(x.V);
      const b = jedn(plus(jedn(minus(S(x.P), V)), jedn(minus(S(x.Q), V))));
      nad.push(<Jmeno key={`uj${i}`} p={plus(V, krat(b, 22))} t={x.popisek} cls="oz-popisek" smer={b} w={w} h={h} />);
    }
  }

  // šipky posunutí
  for (const [i, s] of (o.sipky ?? []).entries()) {
    const a = S(s.od);
    const b = S(s.do);
    prvky.push(<line key={`s${i}`} x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} class="oz-sipka" />);
    prvky.push(<Hrot key={`sh${i}`} P={a} Q={b} cls="oz-sipka-hrot" v={11} />);
    if (s.jmena) {
      const u = jedn(minus(b, a));
      const n: Bod = [u[1], -u[0]];
      const ven: Bod = n[1] < 0 || (n[1] === 0 && n[0] < 0) ? n : krat(n, -1);
      nad.push(<circle key={`sa${i}`} cx={f(a[0])} cy={f(a[1])} r="3" class="oz-sipka-bod" />);
      nad.push(<Jmeno key={`sj${i}a`} p={a} t={s.jmena[0]} cls="oz-sipka-jmeno" smer={plus(krat(u, -1), ven)} w={w} h={h} />);
      nad.push(<Jmeno key={`sj${i}b`} p={b} t={s.jmena[1]} cls="oz-sipka-jmeno" smer={plus(u, ven)} w={w} h={h} />);
    }
  }

  // směr otočení: oblouček se šipkou kolem středu
  for (const [i, x] of (o.otoceni ?? []).entries()) {
    const c = S(x.S);
    const R = 18;
    const kladny = x.uhel > 0;
    const a0 = (200 * Math.PI) / 180;
    const a1 = a0 + ((kladny ? 1 : -1) * (x.uhel === 180 ? 150 : 100) * Math.PI) / 180;
    // osa y v obrázku míří dolů: kladný smysl (proti směru hodinových ručiček) je v obrázku záporný úhel
    const bod = (t: number): Bod => [c[0] + R * Math.cos(t), c[1] - R * Math.sin(t)];
    const p0 = bod(a0);
    const p1 = bod(a1);
    prvky.push(<path key={`ot${i}`} d={`M ${f(p0[0])} ${f(p0[1])} A ${R} ${R} 0 0 ${kladny ? 0 : 1} ${f(p1[0])} ${f(p1[1])}`} class="oz-otoceni" fill="none" />);
    const tecna = bod(a1 + (kladny ? -0.25 : 0.25));
    prvky.push(<Hrot key={`oh${i}`} P={tecna} Q={p1} cls="oz-otoceni-hrot" v={8} />);
  }

  // středy
  for (const [i, x] of (o.stredy ?? []).entries()) {
    const c = S(x.S);
    nad.push(<circle key={`c${i}`} cx={f(c[0])} cy={f(c[1])} r="4" class="oz-stred" />);
    if (x.jmeno) nad.push(<Jmeno key={`cj${i}`} p={c} t={x.jmeno} cls="oz-stred-jmeno" smer={[0.75, 0.65]} w={w} h={h} />);
  }

  // vrcholy útvarů
  for (const [i, u] of (o.utvary ?? []).entries()) {
    const P = u.body.map(S);
    const G: Bod = [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
    P.forEach((p, j) => {
      nad.push(<circle key={`v${i}-${j}`} cx={f(p[0])} cy={f(p[1])} r="3" class={`${TRIDY[u.druh]}-bod`} />);
      const jm = u.jmena?.[j];
      if (jm) {
        // ven od těžiště útvaru, u úsečky kolmo
        let smer = minus(p, G);
        if (Math.hypot(...smer) < 1) smer = [0.7, -0.7];
        nad.push(<Jmeno key={`vj${i}-${j}`} p={p} t={jm} cls={`${TRIDY[u.druh]}-jmeno`} smer={smer} w={w} h={h} />);
      }
    });
  }

  // samostatné body
  for (const [i, b] of (o.body ?? []).entries()) {
    const p = S(b.P);
    const d = b.druh ?? 'vzor';
    nad.push(<circle key={`b${i}`} cx={f(p[0])} cy={f(p[1])} r="4" class={`${TRIDY[d]}-bod`} />);
    nad.push(<Jmeno key={`bj${i}`} p={p} t={b.jmeno} cls={`${TRIDY[d]}-jmeno`} smer={[-0.7, -0.75]} w={w} h={h} />);
  }

  // převod klepnutí na bod sítě
  const naSit = (e: PointerEvent): Bod | null => {
    const el = svg.current;
    const ctm = el?.getScreenCTM();
    if (!el || !ctm) return null;
    const pt = el.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const q = pt.matrixTransform(ctm.inverse());
    const x = x0 + Math.round((q.x - okraj) / m);
    const y = y0 + Math.round((h - okraj - q.y) / m);
    return [Math.min(x1, Math.max(x0, x)), Math.min(y1, Math.max(y0, y))];
  };

  if (klik?.vybrany) {
    const p = S(klik.vybrany);
    nad.push(<circle key="kv" cx={f(p[0])} cy={f(p[1])} r="7" class="oz-vybrany" />);
    nad.push(<circle key="kvb" cx={f(p[0])} cy={f(p[1])} r="3" class="oz-vybrany-bod" />);
    nad.push(<Jmeno key="kvj" p={p} t={klik.jmeno} cls="oz-vybrany-jmeno" smer={[0.7, -0.75]} w={w} h={h} />);
  }
  if (klik && !klik.zakazano) {
    nad.push(
      <rect
        key="kr"
        x="0"
        y="0"
        width={f(w)}
        height={f(h)}
        class="oz-klik"
        onPointerDown={(e) => {
          const q = naSit(e);
          if (q) klik.onVyber(q);
        }}
      />,
    );
  }

  for (const [i, u] of (uchopy ?? []).entries()) {
    const p = S(u.P);
    const spol: Record<string, unknown> = {
      class: 'oz-uchop',
      tabIndex: 0,
      role: 'slider',
      'aria-label': `${u.jmeno}: posuň myší, prstem nebo šipkami`,
      'aria-valuetext': u.jmeno,
      onPointerDown: (e: PointerEvent) => {
        (e.currentTarget as Element).setPointerCapture(e.pointerId);
        e.preventDefault();
      },
      onPointerMove: (e: PointerEvent) => {
        if (!(e.currentTarget as Element).hasPointerCapture(e.pointerId)) return;
        const q = naSit(e);
        if (q && (q[0] !== u.P[0] || q[1] !== u.P[1])) u.tah(q);
      },
      onKeyDown: (e: KeyboardEvent) => {
        const d: Record<string, Bod> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
        const v = d[e.key];
        if (!v) return;
        e.preventDefault();
        const q = plus(u.P, v);
        if (q[0] >= x0 && q[1] >= y0 && q[0] <= x1 && q[1] <= y1) u.tah(q);
      },
    };
    nad.push(u.ctverec ? <rect key={`h${i}`} x={f(p[0] - 11)} y={f(p[1] - 11)} width="22" height="22" rx="4" {...spol} /> : <circle key={`h${i}`} cx={f(p[0])} cy={f(p[1])} r="14" {...spol} />);
  }

  const aria = popis ?? popisSite(o);
  return (
    <div class={`obrazek-zobrazeni${klik && !klik.zakazano ? ' oz-klikaci' : ''}${uchopy ? ' oz-tahni' : ''}`} style={{ maxWidth: `${Math.round(w)}px` }}>
      <svg ref={svg} viewBox={`0 0 ${f(w)} ${f(h)}`} role="img" aria-label={aria}>
        {prvky}
        {cisla}
        {nad}
      </svg>
    </div>
  );
}

/** Popis obrázku pro čtečky obrazovky. */
function popisSite(o: ObrazekSit): string {
  const [x0, y0] = o.od ?? [0, 0];
  const cislo = (x: number) => String(x).replace('-', 'minus ').replace('.', ',');
  // v soustavě souřadnic polohu bodu popíše cesta od počátku
  const kde = (P: Bod | undefined) => (o.souradnice && P ? (P[0] || P[1] ? ` (od počátku ${cesta(P).replace('.', ',')})` : ' (v počátku)') : '');
  const casti = [o.souradnice ? `Soustava souřadnic, osa x od ${cislo(x0)} do ${cislo(x0 + o.sirka)}, osa y od ${cislo(y0)} do ${cislo(y0 + o.vyska)}` : `Čtvercová síť ${o.sirka} × ${o.vyska} čtverečků`];
  for (const x of o.osy ?? []) casti.push(`osa ${x.jmeno ?? ''} ${x.osa.smer === 'svisla' ? 'svislá' : x.osa.smer === 'vodorovna' ? 'vodorovná' : 'šikmá'}`);
  for (const x of o.stredy ?? []) casti.push(`bod ${x.jmeno ?? 'S'}${kde(x.S)}`);
  for (const x of o.sipky ?? []) casti.push(`šipka posunutí${x.jmena ? ` ${x.jmena.join('')}` : ''} o ${Math.abs(x.do[0] - x.od[0])} čtverečků ${x.do[0] >= x.od[0] ? 'doprava' : 'doleva'} a ${Math.abs(x.do[1] - x.od[1])} ${x.do[1] >= x.od[1] ? 'nahoru' : 'dolů'}`);
  for (const x of o.otoceni ?? []) casti.push(`otočení o ${Math.abs(x.uhel)}° ${x.uhel === 180 ? '' : x.uhel > 0 ? 'proti směru hodinových ručiček' : 'po směru hodinových ručiček'}`);
  for (const u of o.utvary ?? []) if (u.jmena) casti.push(`${u.druh === 'vzor' ? 'útvar' : 'obraz'} ${o.souradnice ? u.body.map((P, i) => `${u.jmena![i] ?? 'vrchol'}${kde(P)}`).join(', ') : u.jmena.filter(Boolean).join('')}`);
  for (const b of o.body ?? []) casti.push(`bod ${b.jmeno}${kde(b.P)}`);
  return `${casti.join(', ')}.`;
}

/** Samostatný útvar (písmeno, mnohoúhelník, kruh) s osami souměrnosti a středem. */
function ObrazekUtvar({ o, popis }: { o: ObrazekUtvaru; popis?: string }) {
  const u = utvar(o.id);
  const body = u.kruh ? [plus(u.kruh.S, [-u.kruh.r, -u.kruh.r]), plus(u.kruh.S, [u.kruh.r, u.kruh.r])] : u.cary.flat();
  const xs = body.map((b) => b[0]);
  const ys = body.map((b) => b[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const okraj = o.osy ? 34 : 18;
  const m = Math.min(150 / Math.max(x1 - x0, 0.01), 120 / Math.max(y1 - y0, 0.01), 40);
  const w = Math.max((x1 - x0) * m + 2 * okraj, 120);
  const h = (y1 - y0) * m + 2 * okraj;
  const dx = (w - (x1 - x0) * m) / 2;
  const S = (p: Bod): Bod => [dx + (p[0] - x0) * m, h - okraj - (p[1] - y0) * m];
  const prvky: JSX.Element[] = [];
  const G = S(stredUtvaru(u));
  const R = Math.hypot(w, h);
  if (o.osy) {
    const osy = osyUtvaru(u);
    const uhly = osy === 'nekonecne' ? [0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4] : osy;
    uhly.forEach((t, i) => {
      const d: Bod = [Math.cos(t), -Math.sin(t)];
      // délka osy: kousek přes útvar
      const r = Math.max((x1 - x0) * m, (y1 - y0) * m) / 2 + 16;
      const a = minus(G, krat(d, Math.min(r, R)));
      const b = plus(G, krat(d, Math.min(r, R)));
      prvky.push(<line key={`o${i}`} x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} class="oz-osa" />);
    });
  }
  if (u.kruh) {
    const c = S(u.kruh.S);
    prvky.push(<circle key="k" cx={f(c[0])} cy={f(c[1])} r={f(u.kruh.r * m)} class="oz-utvar-vypln" />);
  }
  u.cary.forEach((c, i) => {
    const P = c.map(S);
    const zavrena = c.length > 2 && c[0][0] === c[c.length - 1][0] && c[0][1] === c[c.length - 1][1];
    if (zavrena) prvky.push(<polygon key={`v${i}`} points={P.map((p) => `${f(p[0])},${f(p[1])}`).join(' ')} class="oz-utvar-vypln" />);
    prvky.push(<polyline key={`c${i}`} points={P.map((p) => `${f(p[0])},${f(p[1])}`).join(' ')} class={zavrena ? 'oz-utvar-cara' : 'oz-pismeno'} fill="none" />);
  });
  if (o.stred && jeStredove(u)) {
    prvky.push(<circle key="s" cx={f(G[0])} cy={f(G[1])} r="4" class="oz-stred" />);
    prvky.push(<Jmeno key="sj" p={G} t="S" cls="oz-stred-jmeno" smer={[0.8, 0.6]} w={w} />);
  }
  const osy = osyUtvaru(u);
  const pocet = osy === 'nekonecne' ? 'nekonečně mnoho' : String(osy.length);
  const aria = popis ?? `${u.nazev[0].toUpperCase()}${u.nazev.slice(1)}${o.osy ? `, nakreslené osy souměrnosti: ${osy === 'nekonecne' ? 'každá přímka středem' : pocet}` : ''}${o.stred && jeStredove(u) ? ', vyznačený střed souměrnosti S' : ''}.`;
  return (
    <div class="obrazek-zobrazeni oz-utvar" style={{ maxWidth: `${Math.round(w)}px` }}>
      <svg viewBox={`0 0 ${f(w)} ${f(h)}`} role="img" aria-label={aria}>
        {prvky}
      </svg>
    </div>
  );
}
