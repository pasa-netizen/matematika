// Obrázky k obvodům a obsahům (témata 2.18–2.20): obdélník, čtverec, trojúhelník s výškou,
// rovnoběžník, kosočtverec s úhlopříčkami, lichoběžník, složené útvary (dělicí čáry, doplnění
// na obdélník, otvory) a útvary ve čtvercové síti. Geometrii počítá knihovna obsahy.ts,
// tady se jen kreslí. Používají ho zadání v procvičování, řešené příklady i kalkulačka.

import type { Bod, ObrazekO } from '../lib/obsahy';
import { bunky } from '../lib/obsahy';

const f = (x: number) => x.toFixed(1);
const body = (b: Bod[]) => b.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
/** přibližná šířka popisku v px (písmo 14 px) */
const sirkaTextu = (t: string) => t.replace(/_/g, '').length * 7.6;

/** Popisek; „v_c = 4 cm“ vykreslí s dolním indexem, „?“ zvýrazní. */
export function Popisek({ x, y, t, anchor = 'middle' }: { x: number; y: number; t: string; anchor?: string }) {
  const m = t.match(/^([a-zA-Z])_([a-z0-9])(.*)$/);
  const nezname = t.includes('?');
  return (
    <text x={f(x)} y={f(y)} text-anchor={anchor} class={nezname ? 'op-nezname' : undefined}>
      {m ? (
        <>
          {m[1]}
          <tspan font-size="70%" dy="4">
            {m[2]}
          </tspan>
          <tspan dy="-4">{m[3]}</tspan>
        </>
      ) : (
        t
      )}
    </text>
  );
}

/** Značka pravého úhlu ve vrcholu v mezi směry k bodům p a q. */
function PravyUhel({ v, p, q, s = 10 }: { v: Bod; p: Bod; q: Bod; s?: number }) {
  const u = (b: Bod): Bod => {
    const d = Math.hypot(b[0] - v[0], b[1] - v[1]) || 1;
    return [((b[0] - v[0]) / d) * s, ((b[1] - v[1]) / d) * s];
  };
  const a = u(p);
  const b = u(q);
  return <polyline points={body([[v[0] + a[0], v[1] + a[1]], [v[0] + a[0] + b[0], v[1] + a[1] + b[1]], [v[0] + b[0], v[1] + b[1]]])} fill="none" stroke="var(--ink-2)" stroke-width="1.3" />;
}

/** Popisek u úsečky pq na straně odvrácené od bodu uvnitr. */
function uUsecky(p: Bod, q: Bod, uvnitr: Bod, t: string, odstup = 14) {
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
  const anchor = nx > 0.35 ? 'start' : nx < -0.35 ? 'end' : 'middle';
  return <Popisek x={m[0] + nx * odstup} y={m[1] + ny * odstup + 4} t={t} anchor={anchor} />;
}

export default function ObrazekObsah({ o, popis, sirka }: { o: ObrazekO; popis?: string; sirka?: number }) {
  // všechny body, které musí být vidět
  const vse: Bod[] = [...o.body, ...(o.doplneni ?? []), ...(o.vysky ?? []).flatMap((v) => [v.z, v.pata, ...(v.prodlouzeni ? [v.prodlouzeni] : [])])];
  const xs = vse.map((b) => b[0]);
  const ys = vse.map((b) => b[1]);
  let [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const popisky = [...(o.strany ?? []).map((s) => s.t), ...(o.vysky ?? []).map((v) => v.t), ...(o.texty ?? []).map((t) => t.t), ...(o.uhlopricky ?? []).map((u) => u.t ?? '')];
  let k: number;
  let ky = 1;
  let OX: number;
  let OY: number;
  if (o.sit) {
    x0 -= 1;
    y0 -= 1;
    x1 += 1;
    y1 += 1;
    k = Math.min(28, (sirka ?? 320) / Math.max(x1 - x0, 1), 260 / Math.max(y1 - y0, 1));
    OX = 2;
    OY = 2;
  } else {
    const W = x1 - x0 || 1;
    const H = y1 - y0 || 1;
    // příliš ploché útvary zvedneme, aby šly přečíst (popisky zůstávají skutečné)
    if (W / H > 3.2) ky = W / H / 3.2;
    if (H / W > 2.2) ky = 1 / (H / W / 2.2);
    k = Math.min((sirka ?? 250) / W, 160 / (H * ky));
    OX = Math.max(20, 16 + Math.max(0, ...popisky.map(sirkaTextu)));
    OY = 26;
  }
  const P = ([x, y]: Bod): Bod => [OX + (x - x0) * k, OY + (y1 - y) * k * ky];
  const w = (x1 - x0) * k + 2 * OX;
  const h = (y1 - y0) * k * ky + 2 * OY;
  const B = o.body.map(P);
  const T: Bod = [B.reduce((s, p) => s + p[0], 0) / B.length, B.reduce((s, p) => s + p[1], 0) / B.length];
  const prvky = [];

  if (o.sit) {
    const car = [];
    for (let i = Math.ceil(x0); i <= x1; i++) car.push(<line key={`v${i}`} x1={f(P([i, y0])[0])} y1={f(P([i, y0])[1])} x2={f(P([i, y1])[0])} y2={f(P([i, y1])[1])} />);
    for (let j = Math.ceil(y0); j <= y1; j++) car.push(<line key={`h${j}`} x1={f(P([x0, j])[0])} y1={f(P([x0, j])[1])} x2={f(P([x1, j])[0])} y2={f(P([x1, j])[1])} />);
    prvky.push(
      <g key="sit" class="oo-sit">
        {car}
      </g>,
    );
  }
  if (o.doplneni) prvky.push(<polygon key="dopl" points={body(o.doplneni.map(P))} class="oo-doplneni" />);
  prvky.push(<polygon key="utvar" points={body(B)} class="op-plocha" />);
  if (o.sit) {
    // čáry sítě prosvítají útvarem
    prvky.push(
      <polygon key="obrys" points={body(B)} fill="none" class="op-tvar" />,
    );
  }
  (o.odecist ?? []).forEach((q, i) => prvky.push(<polygon key={`od${i}`} points={body(q.map(P))} class="oo-odecist" />));
  (o.otvory ?? []).forEach((q, i) => prvky.push(<polygon key={`ot${i}`} points={body(q.map(P))} class="oo-otvor" />));
  (o.deleni ?? []).forEach(([p, q], i) => {
    const [a, b] = [P(p), P(q)];
    prvky.push(<line key={`de${i}`} x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} class="oo-deleni" />);
  });
  (o.uhlopricky ?? []).forEach((u, i) => {
    const [a, b] = [P(u.p), P(u.q)];
    prvky.push(<line key={`uh${i}`} x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} class="op-zvyrazneni" />);
  });
  if (o.uhlopricky?.length === 2) {
    // průsečík kolmých úhlopříček
    const [u1, u2] = o.uhlopricky;
    const S = P([(u2.p[0] + u2.q[0]) / 2, (u1.p[1] + u1.q[1]) / 2]);
    prvky.push(<PravyUhel key="uhpu" v={S} p={P(u1.q)} q={P(u2.q)} s={9} />);
    if (u1.t) prvky.push(<Popisek key="ut1" x={(P(u1.p)[0] + S[0]) / 2} y={S[1] - 7} t={u1.t} />);
    if (u2.t) prvky.push(<Popisek key="ut2" x={S[0] + 6} y={(P(u2.q)[1] + S[1]) / 2 + 5} t={u2.t} anchor="start" />);
  }
  (o.vysky ?? []).forEach((v, i) => {
    const [a, b] = [P(v.z), P(v.pata)];
    if (v.prodlouzeni) {
      const c = P(v.prodlouzeni);
      prvky.push(<line key={`pr${i}`} x1={f(b[0])} y1={f(b[1])} x2={f(c[0])} y2={f(c[1])} class="oo-prodlouzeni" />);
    }
    prvky.push(<line key={`vy${i}`} x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} class="op-vyska" />);
    // pravý úhel u paty: mezi výškou a směrem ke straně (k prodloužení, nebo dovnitř útvaru)
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 12) {
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      let kolmo: Bod = [-(a[1] - b[1]) / d, (a[0] - b[0]) / d];
      const cil = v.prodlouzeni ? P(v.prodlouzeni) : T;
      if (kolmo[0] * (cil[0] - b[0]) + kolmo[1] * (cil[1] - b[1]) < 0) kolmo = [-kolmo[0], -kolmo[1]];
      prvky.push(<PravyUhel key={`pu${i}`} v={b} p={a} q={[b[0] + kolmo[0] * 20, b[1] + kolmo[1] * 20]} s={9} />);
    }
    if (v.t) {
      const vpravo = a[0] >= T[0] - 1;
      prvky.push(<Popisek key={`vt${i}`} x={a[0] + (vpravo ? 6 : -6)} y={(a[1] + b[1]) / 2 + 5} t={v.t} anchor={vpravo ? 'start' : 'end'} />);
    }
  });
  (o.pravyUhel ?? []).forEach((i) => {
    const n = B.length;
    prvky.push(<PravyUhel key={`r${i}`} v={B[i]} p={B[(i + n - 1) % n]} q={B[(i + 1) % n]} />);
  });
  (o.strany ?? []).forEach((s, i) => {
    if (!s.t) return;
    const p = B[s.i % B.length];
    const q = B[(s.i + 1) % B.length];
    prvky.push(<g key={`st${i}`}>{uUsecky(p, q, T, s.t)}</g>);
  });
  (o.texty ?? []).forEach((t, i) => {
    if (!t.t) return;
    const p = P(t.p);
    const vpravo = p[0] > T[0] + 2;
    const nahore = p[1] < T[1] - 2;
    prvky.push(<Popisek key={`tx${i}`} x={p[0] + (vpravo ? 6 : 0)} y={p[1] + (nahore ? -7 : 5)} t={t.t} anchor={vpravo ? 'start' : 'middle'} />);
  });
  (o.vrcholy ?? []).forEach((t, i) => {
    const p = B[i];
    if (!p) return;
    const dx = p[0] - T[0];
    const dy = p[1] - T[1];
    const d = Math.hypot(dx, dy) || 1;
    prvky.push(<text key={`vr${i}`} x={f(p[0] + (dx / d) * 13)} y={f(p[1] + (dy / d) * 13 + 5)} text-anchor="middle" class="oo-vrchol">{t}</text>);
  });
  if (o.sit && o.bunky) {
    const bb = bunky(o.body);
    let n = 0;
    [...bb.cele].sort((a, b) => b[1] - a[1] || a[0] - b[0]).forEach(([x, y]) => {
      n++;
      const p = P([x + 0.5, y + 0.5]);
      prvky.push(
        <text key={`c${x},${y}`} x={f(p[0])} y={f(p[1] + 4)} text-anchor="middle" class="oo-cislo">
          {n}
        </text>,
      );
    });
    bb.pulky.forEach(({ t }, i) => {
      const p = P(t);
      prvky.push(
        <text key={`p${i}`} x={f(p[0])} y={f(p[1] + 4)} text-anchor="middle" class="oo-pulka">
          ½
        </text>,
      );
    });
  }
  if (o.jmeno) {
    const p = P(o.jmeno.p);
    prvky.push(<text key="jm" x={f(p[0])} y={f(p[1] + 5)} text-anchor="middle" class="oo-jmeno">{o.jmeno.t}</text>);
  }

  const aria =
    popis ??
    (o.sit
      ? `Útvar ve čtvercové síti s ${o.body.length} vrcholy.`
      : `Útvar s ${o.body.length} vrcholy. ${[...(o.strany ?? []).map((s) => `strana ${s.t}`), ...(o.vysky ?? []).map((v) => `výška ${v.t.replace('_', '')}`), ...(o.uhlopricky ?? []).map((u) => `úhlopříčka ${u.t ?? ''}`)].join(', ')}.`);
  return (
    <figure class="obrazek-pyth obrazek-obsah">
      <svg viewBox={`0 0 ${f(w)} ${f(h)}`} style={{ maxWidth: `${Math.round(w)}px` }} role="img" aria-label={aria}>
        {prvky}
      </svg>
    </figure>
  );
}
