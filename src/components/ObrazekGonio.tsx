// Obrázky ke goniometrickým funkcím (téma 2.39): pravoúhlý trojúhelník s vyznačeným úhlem a popisky
// stran (v libovolné poloze) a trojúhelník rozdělený výškou na dva pravoúhlé. Hodně malé a hodně
// velké úhly se pro čitelnost kreslí mírnější, popisky ale vždy odpovídají zadání.

import type { ObrazekG, Role } from '../lib/goniometrie';

type P = [number, number];
const f = (x: number) => x.toFixed(1);
const bod = ([x, y]: P) => `${f(x)},${f(y)}`;
const sirka = (t: string, z = 14) => t.length * z * 0.56;
const rad = (d: number) => (d * Math.PI) / 180;
const VYSKA = 15;

interface Text {
  x: number;
  y: number;
  t: string;
  trida: string;
}

const trida = (t: string, zaklad = 'otr-popisek') => (t.includes('?') ? `${zaklad} otr-nezname` : zaklad);

/** Popisek kolmo od středu strany AB na stranu od bodu T. */
function kStrane(A: P, B: P, T: P, t: string, mezera = 6): Text {
  const [mx, my] = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  let [nx, ny] = [A[1] - B[1], B[0] - A[0]];
  const d = Math.hypot(nx, ny);
  [nx, ny] = [nx / d, ny / d];
  if ((T[0] - mx) * nx + (T[1] - my) * ny > 0) [nx, ny] = [-nx, -ny];
  // polovina rozměru textu ve směru normály
  const w = (Math.abs(nx) * sirka(t)) / 2 + (Math.abs(ny) * VYSKA) / 2;
  return { x: mx + nx * (w + mezera), y: my + ny * (w + mezera), t, trida: trida(t) };
}

/** Oblouk úhlu ve vrcholu V mezi směry k bodům A a B a místo popisku na ose úhlu. */
function uhel(V: P, A: P, B: P, t: string, r: number): { d: string; text: Text } {
  const sm = (Q: P): P => {
    const l = Math.hypot(Q[0] - V[0], Q[1] - V[1]);
    return [(Q[0] - V[0]) / l, (Q[1] - V[1]) / l];
  };
  const [a, b] = [sm(A), sm(B)];
  const o = [a[0] + b[0], a[1] + b[1]];
  const l = Math.hypot(o[0], o[1]);
  const [ox, oy] = [o[0] / l, o[1] / l];
  const pul = Math.acos(Math.max(-1, Math.min(1, a[0] * ox + a[1] * oy)));
  // rozměry popisku podél osy a napříč; popisek se musí vejít mezi ramena
  const [w, h] = [sirka(t, 13), 12];
  const podel = (Math.abs(ox) * w + Math.abs(oy) * h) / 2;
  const napric = (Math.abs(oy) * w + Math.abs(ox) * h) / 2;
  const vzd = Math.max(r + 3 + podel, (napric + 2) / Math.tan(pul) + podel * 0.6);
  const smer = a[0] * b[1] - a[1] * b[0] > 0 ? 1 : 0;
  return {
    d: `M ${f(V[0] + a[0] * r)} ${f(V[1] + a[1] * r)} A ${r} ${r} 0 0 ${smer} ${f(V[0] + b[0] * r)} ${f(V[1] + b[1] * r)}`,
    text: { x: V[0] + ox * vzd, y: V[1] + oy * vzd, t, trida: trida(t, 'og-popisek-uhlu') },
  };
}

/** Značka pravého úhlu ve vrcholu V. */
function pravy(V: P, A: P, B: P, r = 12): string {
  const k = (Q: P, m: number): P => {
    const l = Math.hypot(Q[0] - V[0], Q[1] - V[1]);
    return [((Q[0] - V[0]) / l) * m, ((Q[1] - V[1]) / l) * m];
  };
  const [a, b] = [k(A, r), k(B, r)];
  return `M ${f(V[0] + a[0])} ${f(V[1] + a[1])} L ${f(V[0] + a[0] + b[0])} ${f(V[1] + a[1] + b[1])} L ${f(V[0] + b[0])} ${f(V[1] + b[1])}`;
}

/** Jméno vrcholu V směrem od středu trojúhelníku. */
function kVrcholu(V: P, S: P, t: string): Text {
  const l = Math.hypot(V[0] - S[0], V[1] - S[1]);
  return { x: V[0] + ((V[0] - S[0]) / l) * 13, y: V[1] + ((V[1] - S[1]) / l) * 13, t, trida: 'otr-jmeno' };
}

/** Dotýkají se dva popisky? */
const prekryv = (a: Text, b: Text) => Math.abs(a.x - b.x) < (sirka(a.t, 15) + sirka(b.t, 15)) / 2 + 3 && Math.abs(a.y - b.y) < VYSKA;

function Texty({ t }: { t: Text[] }) {
  return (
    <>
      {t.filter((x) => x.t).map((x, i) => (
        <text key={i} x={f(x.x)} y={f(x.y)} text-anchor="middle" dominant-baseline="central" class={x.trida}>
          {x.t}
        </text>
      ))}
    </>
  );
}

/** Rozměry výřezu tak, aby se vešly body i popisky. */
function vyrez(body: P[], texty: Text[]) {
  const xs = [...body.map((b) => [b[0] - 3, b[0] + 3]), ...texty.map((t) => [t.x - sirka(t.t, 15) / 2 - 2, t.x + sirka(t.t, 15) / 2 + 2])];
  const ys = [...body.map((b) => [b[1] - 3, b[1] + 3]), ...texty.map((t) => [t.y - 10, t.y + 10])];
  const [x0, x1] = [Math.min(...xs.map((x) => x[0])), Math.max(...xs.map((x) => x[1]))];
  const [y0, y1] = [Math.min(...ys.map((y) => y[0])), Math.max(...ys.map((y) => y[1]))];
  return { viewBox: `${f(x0)} ${f(y0)} ${f(x1 - x0)} ${f(y1 - y0)}`, w: x1 - x0 };
}

const NAZVY: Record<Role, string> = { prot: 'protilehlá odvěsna', pril: 'přilehlá odvěsna', prep: 'přepona' };

export default function ObrazekGonio({ o }: { o: ObrazekG }) {
  return o.druh === 'troj' ? <Troj o={o} /> : <Vyska o={o} />;
}

function Troj({ o }: { o: Extract<ObrazekG, { druh: 'troj' }> }) {
  const al = rad(Math.max(16, Math.min(74, o.alfa)));
  // přepona nejvýš 230, odvěsny nejvýš 200 a 165
  const c = Math.min(230, 200 / Math.cos(al), 165 / Math.sin(al));
  // V: vrchol s úhlem, Q: druhý ostrý úhel, C: pravý úhel
  let body: P[] = [
    [0, 0],
    [c * Math.cos(al), -c * Math.sin(al)],
    [c * Math.cos(al), 0],
  ];
  const ot = rad(o.otoceni ?? 0);
  body = body.map(([x, y]) => [o.zrcadlo ? -x : x, y] as P).map(([x, y]) => [x * Math.cos(ot) + y * Math.sin(ot), -x * Math.sin(ot) + y * Math.cos(ot)] as P);
  const [V, Q, C] = body;
  const S: P = [(V[0] + Q[0] + C[0]) / 3, (V[1] + Q[1] + C[1]) / 3];
  const strany: [Role, P, P, P][] = [
    ['prot', C, Q, V],
    ['pril', V, C, Q],
    ['prep', V, Q, C],
  ];
  const [u1, u2] = o.uhly ?? [];
  const A = uhel(V, C, Q, u1 ?? '', o.vrcholy && !u1 ? 0 : 30);
  const B = u2 ? uhel(Q, C, V, u2, 26) : null;
  const texty = [A.text, ...(B ? [B.text] : [])];
  const jmena = o.vrcholy ? [V, Q, C].map((b, i) => kVrcholu(b, S, o.vrcholy![i])) : [];
  for (const [k, a, b, t] of strany) {
    if (!o.strany[k]) continue;
    // u krátké strany by popisek narazil do jména vrcholu, odsune se dál od strany
    let mezera = 6;
    while (mezera < 26 && jmena.some((j) => prekryv(j, kStrane(a, b, t, o.strany[k]!, mezera)))) mezera += 4;
    texty.push(kStrane(a, b, t, o.strany[k]!, mezera));
  }
  texty.push(...jmena);
  const extra: P[] = [];
  // výška očí pod trojúhelníkem (jen v základní poloze)
  const zem = o.oci ? 34 : 0;
  if (o.oci) {
    // popisek vodorovné vzdálenosti zůstává nad čarou země, výška očí vlevo od pozorovatele
    texty.push({ x: -sirka(o.oci) / 2 - 10, y: zem / 2, t: o.oci, trida: 'otr-popisek' });
    extra.push([-16, zem], [C[0] + 16, zem]);
  }
  // hloubkový úhel: vodorovný směr z vrcholu Q a úhel pod ním
  const H: P = [Q[0] - Math.min(150, c * Math.cos(al)), Q[1]];
  const hl = o.hloubkovy ? uhel(Q, H, V, o.hloubkovy, 34) : null;
  if (hl) {
    texty.push(hl.text);
    extra.push(H);
  }
  const { viewBox, w } = vyrez([...body, ...extra], texty);
  const popis = `Pravoúhlý trojúhelník${u1 ? `, vyznačený ostrý úhel ${u1}` : ''}. ${ROLE_PORADI.filter((k) => o.strany[k]).map((k) => (o.vrcholy && !o.barvy ? `Strana ${o.strany[k]}` : `${NAZVY[k]}: ${o.strany[k]}`)).join(', ')}.`;
  return (
    <div class="obrazek-trojuhelnik obrazek-gonio" style={{ maxWidth: `${Math.round(w)}px` }}>
      <svg viewBox={viewBox} role="img" aria-label={popis}>
        <polygon points={body.map(bod).join(' ')} class="og-plocha" />
        {o.oci && (
          <>
            <line x1="-16" y1={zem} x2={f(C[0] + 16)} y2={zem} class="opd-zeme" />
            <line x1="0" y1="0" x2="0" y2={zem} class="og-pomocna" />
            <line x1={f(C[0])} y1="0" x2={f(C[0])} y2={zem} class="og-strana" />
          </>
        )}
        {(u1 || !o.vrcholy) && !hl && <path d={A.d} class="og-uhel" />}
        {B && <path d={B.d} class="og-uhel" />}
        {hl && (
          <>
            <line x1={f(Q[0])} y1={f(Q[1])} x2={f(H[0])} y2={f(H[1])} class="og-pomocna" />
            <path d={hl.d} class="og-uhel" />
          </>
        )}
        <path d={pravy(C, V, Q)} class="og-pravy" />
        {strany.map(([k, a, b]) => (
          <line key={k} x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} class={`og-strana ${o.barvy ? `og-${k}` : ''}`} />
        ))}
        <Texty t={texty} />
      </svg>
    </div>
  );
}
const ROLE_PORADI: Role[] = ['prot', 'pril', 'prep'];

/** Trojúhelník s výškou na vodorovnou stranu c. */
function Vyska({ o }: { o: Extract<ObrazekG, { druh: 'vyska' }> }) {
  const al = rad(Math.max(16, Math.min(76, o.alfa)));
  const [b0, c0] = o.alfa === (al * 180) / Math.PI ? [o.b, o.c] : [o.c / 2 / Math.cos(al), o.c];
  const m = Math.min(230 / c0, 165 / (b0 * Math.sin(al)));
  const [b, c] = [b0 * m, c0 * m];
  const A: P = [0, 0];
  const B: P = [c, 0];
  const C: P = [b * Math.cos(al), -b * Math.sin(al)];
  const D: P = [C[0], 0];
  const p = o.popisky;
  const U = uhel(A, B, C, p.uhel ?? '', 28);
  const texty: Text[] = [U.text];
  if (p.b) texty.push(kStrane(A, C, B, p.b));
  if (p.a) texty.push(kStrane(B, C, A, p.a));
  if (p.c) texty.push(kStrane(A, B, C, p.c));
  if (p.v) texty.push({ x: C[0] + 5 + sirka(p.v) / 2, y: C[1] * 0.38, t: p.v, trida: trida(p.v) });
  const { viewBox, w } = vyrez([A, B, C], texty);
  return (
    <div class="obrazek-trojuhelnik obrazek-gonio" style={{ maxWidth: `${Math.round(w)}px` }}>
      <svg viewBox={viewBox} role="img" aria-label={`Trojúhelník rozdělený výškou ${p.v ?? ''} na dva pravoúhlé trojúhelníky. Vodorovná strana ${p.c ?? ''}, levá strana ${p.b ?? ''}${p.a ? `, pravá strana ${p.a}` : ''}, úhel vlevo dole ${p.uhel ?? ''}.`}>
        <polygon points={[D, B, C].map(bod).join(' ')} class="og-plocha" />
        <polygon points={[A, D, C].map(bod).join(' ')} class="og-zvyrazneni" />
        <polygon points={[A, B, C].map(bod).join(' ')} class="og-obrys" />
        <path d={U.d} class="og-uhel" />
        <path d={pravy(D, B, C, 10)} class="og-pravy" />
        <line x1={f(D[0])} y1="0" x2={f(C[0])} y2={f(C[1])} class="og-pomocna" />
        <Texty t={texty} />
      </svg>
    </div>
  );
}
