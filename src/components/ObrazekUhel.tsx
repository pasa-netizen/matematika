// Obrázky k úhlům (téma 2.27): úhel s obloučkem (pravý úhel s tečkou), úhloměr se dvěma
// stupnicemi proti sobě, dvě různoběžky (nebo přímka s polopřímkou: vedlejší úhly), dvě
// rovnoběžky protnuté příčkou a ciferník s ručičkami. Popisky a druh obrázku dává knihovna uhly.ts.

import type { ObrazekU } from '../lib/uhly';

const f = (x: number) => x.toFixed(1);
type Bod = [number, number];
/** bod ve vzdálenosti R od středu pod úhlem u (ve stupních, proti směru hodinových ručiček) */
const bod = (c: Bod, R: number, u: number): Bod => [c[0] + R * Math.cos((u * Math.PI) / 180), c[1] - R * Math.sin((u * Math.PI) / 180)];

/** Oblouček úhlu od směru u1 proti směru hodin o velikost a; výseč s výplní, pravý úhel s tečkou. */
function Oblouk({ c, u1, a, R, cls, vypln }: { c: Bod; u1: number; a: number; R: number; cls: string; vypln?: string }) {
  if (a <= 0) return null;
  if (a >= 360) {
    return (
      <>
        {vypln && <circle cx={f(c[0])} cy={f(c[1])} r={R} class={vypln} />}
        <circle cx={f(c[0])} cy={f(c[1])} r={R} class={cls} fill="none" />
      </>
    );
  }
  const p1 = bod(c, R, u1);
  const p2 = bod(c, R, u1 + a);
  const velky = a > 180 ? 1 : 0;
  const d = `M ${f(p1[0])} ${f(p1[1])} A ${R} ${R} 0 ${velky} 0 ${f(p2[0])} ${f(p2[1])}`;
  const t = bod(c, R * 0.45, u1 + a / 2);
  return (
    <>
      {vypln && <path d={`M ${f(c[0])} ${f(c[1])} L ${f(p1[0])} ${f(p1[1])} A ${R} ${R} 0 ${velky} 0 ${f(p2[0])} ${f(p2[1])} Z`} class={vypln} />}
      <path d={d} class={cls} fill="none" />
      {Math.abs(a - 90) < 1e-9 && <circle cx={f(t[0])} cy={f(t[1])} r="2.4" class="ou-tecka" />}
    </>
  );
}

/** šířka obrázku, do které se popisky vejdou (nastaví ObrazekUhel před kreslením) */
let SIRKA = 340;

function Text({ p, t, cls = 'ou-popisek', anchor = 'middle' }: { p: Bod; t: string; cls?: string; anchor?: string }) {
  // odhad šířky textu (14px písmo): popisek posuneme dovnitř obrázku
  const w = t.length * 7.8;
  let x = p[0];
  const [l, r] = anchor === 'start' ? [x, x + w] : anchor === 'end' ? [x - w, x] : [x - w / 2, x + w / 2];
  if (r > SIRKA - 3) x -= r - (SIRKA - 3);
  else if (l < 3) x += 3 - l;
  return (
    <text x={f(x)} y={f(p[1] + 5)} text-anchor={anchor} class={cls}>
      {t}
    </text>
  );
}

/** Popisek ve směru u od bodu c: zarovnání podle strany, aby nepřekrýval čáry. */
function TextVeSmeru({ c, R, u, t, cls }: { c: Bod; R: number; u: number; t: string; cls?: string }) {
  const p = bod(c, R, u);
  const cos = Math.cos((u * Math.PI) / 180);
  const anchor = cos > 0.5 ? 'start' : cos < -0.5 ? 'end' : 'middle';
  return <Text p={p} t={t} cls={cls ?? (t.includes('?') ? 'ou-popisek ou-nezname' : 'ou-popisek')} anchor={anchor} />;
}

const BARVY = ['ou-a', 'ou-b'];
const VYPLNE = ['ou-a-vypln', 'ou-b-vypln'];

/** Směry ramen čtyř úhlů na křižovatce: úhel v poloze k začíná ve směru zacatek[k] a má velikost vel[k]. */
function ctyriUhly(phi: number) {
  return {
    zacatek: [0, phi, 180, 180 + phi],
    vel: [phi, 180 - phi, phi, 180 - phi],
  };
}

export default function ObrazekUhel({ o, popis }: { o: ObrazekU; popis?: string }) {
  let w = 340;
  SIRKA = 340;
  let h = 220;
  const prvky = [];
  let aria = popis ?? '';

  if (o.druh === 'uhel') {
    const L = 120;
    const u1 = o.natoceni ?? (o.velikost > 200 ? 20 : 0);
    const a = o.velikost;
    // vrchol tak, aby se úhel vešel
    const body: Bod[] = [[0, 0], bod([0, 0], L, u1), bod([0, 0], L, u1 + a)];
    if (a > 0) for (let u = u1; u <= u1 + a; u += 5) body.push(bod([0, 0], 40, u));
    if (a >= 180) body.push(bod([0, 0], 40, u1 + 180), bod([0, 0], 40, u1 + 270));
    const xs = body.map((b) => b[0]);
    const ys = body.map((b) => b[1]);
    const pad = 30;
    w = Math.max(220, Math.max(...xs) - Math.min(...xs) + 2 * pad);
    h = Math.max(120, Math.max(...ys) - Math.min(...ys) + 2 * pad);
    SIRKA = w;
    const V: Bod = [(w - (Math.max(...xs) - Math.min(...xs))) / 2 - Math.min(...xs), (h - (Math.max(...ys) - Math.min(...ys))) / 2 - Math.min(...ys)];
    const A = bod(V, L, u1);
    const B = bod(V, L, u1 + a);
    prvky.push(<Oblouk key="o" c={V} u1={u1} a={a} R={a >= 180 ? 22 : 30} cls="ou-oblouk ou-a" vypln="ou-a-vypln" />);
    prvky.push(<line key="r1" x1={f(V[0])} y1={f(V[1])} x2={f(A[0])} y2={f(A[1])} class="ou-rameno" />);
    prvky.push(<line key="r2" x1={f(V[0])} y1={f(V[1])} x2={f(B[0])} y2={f(B[1])} class="ou-rameno" />);
    prvky.push(<circle key="v" cx={f(V[0])} cy={f(V[1])} r="3" class="ou-bod" />);
    if (o.jmeno && a > 0) prvky.push(<Text key="j" p={bod(V, a >= 180 ? 40 : 48, u1 + a / 2)} t={o.jmeno} cls="ou-jmeno" />);
    if (o.body) {
      prvky.push(<TextVeSmeru key="bA" c={A} R={10} u={u1} t={o.body[0]} cls="ou-vrchol" />);
      prvky.push(<TextVeSmeru key="bV" c={V} R={14} u={u1 + a / 2 + 180} t={o.body[1]} cls="ou-vrchol" />);
      prvky.push(<TextVeSmeru key="bB" c={B} R={10} u={u1 + a} t={o.body[2]} cls="ou-vrchol" />);
    }
    if (o.popisek) {
      h += 26;
      prvky.push(<Text key="p" p={[w / 2, h - 18]} t={o.popisek} />);
    }
    aria ||= `Úhel${o.jmeno ? ` ${o.jmeno}` : ''}${o.popisek ? `, ${o.popisek}` : ''}.`;
  } else if (o.druh === 'uhlomer') {
    w = 340;
    h = 190;
    const C: Bod = [170, 176];
    const R = 150;
    prvky.push(<path key="u" d={`M ${C[0] - R} ${C[1]} A ${R} ${R} 0 0 1 ${C[0] + R} ${C[1]} Z`} class="ou-uhlomer" />);
    for (let i = 0; i <= 180; i++) {
      const L = i % 10 === 0 ? 16 : i % 5 === 0 ? 11 : 6;
      const [x1, y1] = bod(C, R, i);
      const [x2, y2] = bod(C, R - L, i);
      prvky.push(<line key={`c${i}`} x1={f(x1)} y1={f(y1)} x2={f(x2)} y2={f(y2)} class={i % 10 === 0 ? 'ou-carka ou-carka-d' : 'ou-carka'} />);
      if (i % 10 === 0) {
        // vnější stupnice: nula vlevo; vnitřní: nula vpravo
        const pv = bod(C, R - 26, i);
        const pn = bod(C, R - 45, i);
        prvky.push(
          <text key={`v${i}`} x={f(pv[0])} y={f(pv[1] + 4)} text-anchor="middle" class="ou-stupnice-v">
            {180 - i}
          </text>,
        );
        if (i > 0 && i < 180)
          prvky.push(
            <text key={`n${i}`} x={f(pn[0])} y={f(pn[1] + 4)} text-anchor="middle" class="ou-stupnice-n">
              {i}
            </text>,
          );
      }
    }
    prvky.push(
      <text key="n0" x={f(C[0] + R - 45)} y={f(C[1] - 4)} text-anchor="middle" class="ou-stupnice-n">
        0
      </text>,
      <text key="n180" x={f(C[0] - R + 45)} y={f(C[1] - 4)} text-anchor="middle" class="ou-stupnice-n">
        180
      </text>,
    );
    const odLeva = !!o.odLeva;
    const smer1 = odLeva ? 180 : 0;
    const smer2 = odLeva ? 180 - o.velikost : o.velikost;
    const K1 = bod(C, R + 8, smer1);
    const K2 = bod(C, R + 8, smer2);
    prvky.push(<Oblouk key="o" c={C} u1={Math.min(smer1, smer2)} a={o.velikost} R={24} cls="ou-oblouk ou-b" />);
    prvky.push(<line key="r1" x1={f(C[0])} y1={f(C[1])} x2={f(K1[0])} y2={f(K1[1])} class="ou-rameno" />);
    prvky.push(<line key="r2" x1={f(C[0])} y1={f(C[1])} x2={f(K2[0])} y2={f(K2[1])} class="ou-rameno ou-rameno-b" />);
    prvky.push(<circle key="s" cx={f(C[0])} cy={f(C[1])} r="3.5" class="ou-bod" />);
    aria ||= `Úhloměr se dvěma stupnicemi. Vrchol úhlu je ve středu úhloměru, jedno rameno vede k nule na ${odLeva ? 'levém' : 'pravém'} konci.`;
  } else if (o.druh === 'primky') {
    w = 340;
    h = o.vedlejsi ? 150 : 220;
    const V: Bod = [170, o.vedlejsi ? 124 : 110];
    const { zacatek, vel } = ctyriUhly(o.phi);
    const L = 150;
    // šikmá přímka nesmí vyjet z obrázku nahoře ani dole
    const L2 = Math.min(L, (o.vedlejsi ? 104 : 96) / Math.max(0.35, Math.sin((o.phi * Math.PI) / 180)));
    const E1 = bod(V, L2, o.phi);
    const E2 = o.vedlejsi ? V : bod(V, L2, o.phi + 180);
    const n = o.vedlejsi ? 2 : 4;
    for (let i = 0; i < n; i++) {
      const zv = o.zvyraznit?.indexOf(i) ?? -1;
      if (!o.popisky[i] && zv < 0) continue;
      prvky.push(<Oblouk key={`o${i}`} c={V} u1={zacatek[i]} a={vel[i]} R={26 + (i % 2) * 6} cls={`ou-oblouk ${zv >= 0 ? BARVY[zv % 2] : 'ou-sedy'}`} vypln={zv >= 0 ? VYPLNE[zv % 2] : undefined} />);
    }
    prvky.push(<line key="p" x1={f(V[0] - L)} y1={f(V[1])} x2={f(V[0] + L)} y2={f(V[1])} class="ou-primka" />);
    prvky.push(<line key="q" x1={f(E2[0])} y1={f(E2[1])} x2={f(E1[0])} y2={f(E1[1])} class="ou-primka" />);
    for (let i = 0; i < n; i++) {
      const t = o.popisky[i];
      if (t) prvky.push(<TextVeSmeru key={`t${i}`} c={V} R={vel[i] < 50 ? 64 : 46} u={zacatek[i] + vel[i] / 2} t={t} />);
    }
    prvky.push(<circle key="v" cx={f(V[0])} cy={f(V[1])} r="3" class="ou-bod" />);
    aria ||= o.vedlejsi ? 'Přímka a polopřímka z jejího bodu tvoří dva vedlejší úhly.' : 'Dvě různoběžky se protínají v jednom bodě a tvoří čtyři úhly.';
  } else if (o.druh === 'rovnobezky') {
    w = 340;
    h = 250;
    const yp = 80;
    const yq = 180;
    const t = Math.tan((o.phi * Math.PI) / 180);
    const dx = (yq - yp) / 2 / t;
    const P: Bod = [170 + dx, yp];
    const Q: Bod = [170 - dx, yq];
    const sinp = Math.sin((o.phi * Math.PI) / 180);
    const cosp = Math.cos((o.phi * Math.PI) / 180);
    // příčka přesahuje rovnoběžky, ale nesmí vyjet z obrázku (popisek r potřebuje místo)
    let ext = 60 / Math.max(0.4, sinp);
    if (Math.abs(cosp) > 1e-6) ext = Math.min(ext, cosp > 0 ? (316 - P[0]) / cosp : (P[0] - 24) / -cosp);
    const R1 = bod(P, ext, o.phi);
    const R2 = bod(Q, ext, o.phi + 180);
    const oblouky = [];
    const popisky = [];
    const { zacatek, vel } = ctyriUhly(o.phi);
    for (let i = 0; i < 8; i++) {
      const c = i < 4 ? P : Q;
      const k = i % 4;
      const tx = o.popisky[i];
      const zv = o.zvyraznit?.indexOf(i) ?? -1;
      if (!tx && zv < 0) continue;
      oblouky.push(<Oblouk key={`o${i}`} c={c} u1={zacatek[k]} a={vel[k]} R={20 + (k % 2) * 5} cls={`ou-oblouk ${zv >= 0 ? BARVY[zv % 2] : 'ou-sedy'}`} vypln={zv >= 0 ? VYPLNE[zv % 2] : undefined} />);
      if (tx) popisky.push(<TextVeSmeru key={`t${i}`} c={c} R={vel[k] < 50 ? 52 : 36} u={zacatek[k] + vel[k] / 2} t={tx} />);
    }
    prvky.push(...oblouky);
    prvky.push(<line key="p" x1="12" y1={yp} x2="328" y2={yp} class="ou-primka" />);
    prvky.push(<line key="q" x1="12" y1={yq} x2="328" y2={yq} class="ou-primka" />);
    prvky.push(<line key="r" x1={f(R2[0])} y1={f(R2[1])} x2={f(R1[0])} y2={f(R1[1])} class="ou-primka ou-pricka" />);
    prvky.push(<Text key="np" p={[20, yp - 14]} t="p" cls="ou-jmeno-primky" />);
    prvky.push(<Text key="nq" p={[20, yq - 14]} t="q" cls="ou-jmeno-primky" />);
    prvky.push(<TextVeSmeru key="nr" c={R1} R={10} u={o.phi} t="r" cls="ou-jmeno-primky" />);
    prvky.push(<circle key="P" cx={f(P[0])} cy={f(P[1])} r="2.6" class="ou-bod" />);
    prvky.push(<circle key="Q" cx={f(Q[0])} cy={f(Q[1])} r="2.6" class="ou-bod" />);
    prvky.push(...popisky);
    aria ||= 'Dvě rovnoběžky p a q protíná příčka r. U každého průsečíku vznikají čtyři úhly.';
  } else {
    w = 240;
    h = 240;
    SIRKA = 240;
    const C: Bod = [120, 120];
    const R = 104;
    prvky.push(<circle key="c" cx={C[0]} cy={C[1]} r={R} class="ou-cifernik" />);
    for (let i = 0; i < 60; i++) {
      const u = 90 - i * 6;
      const [x1, y1] = bod(C, R, u);
      const [x2, y2] = bod(C, R - (i % 5 === 0 ? 10 : 5), u);
      prvky.push(<line key={`m${i}`} x1={f(x1)} y1={f(y1)} x2={f(x2)} y2={f(y2)} class={i % 5 === 0 ? 'ou-carka ou-carka-d' : 'ou-carka'} />);
    }
    for (let i = 1; i <= 12; i++) {
      const p = bod(C, R - 24, 90 - i * 30);
      prvky.push(
        <text key={`h${i}`} x={f(p[0])} y={f(p[1] + 5)} text-anchor="middle" class="ou-cislo">
          {i}
        </text>,
      );
    }
    const uh = 90 - ((o.h % 12) * 30 + o.m * 0.5);
    const um = 90 - o.m * 6;
    if (o.uhel) {
      // menší z úhlů mezi ručičkami
      let a = ((uh - um) % 360 + 360) % 360;
      let od = um;
      if (a > 180) {
        a = 360 - a;
        od = uh;
      }
      if (a > 0) prvky.push(<Oblouk key="o" c={C} u1={od} a={a} R={30} cls="ou-oblouk ou-b" vypln="ou-b-vypln" />);
    }
    const H = bod(C, 52, uh);
    const M = bod(C, 80, um);
    prvky.push(<line key="hh" x1={C[0]} y1={C[1]} x2={f(H[0])} y2={f(H[1])} class="ou-rucicka-h" />);
    prvky.push(<line key="mm" x1={C[0]} y1={C[1]} x2={f(M[0])} y2={f(M[1])} class="ou-rucicka-m" />);
    prvky.push(<circle key="s" cx={C[0]} cy={C[1]} r="4" class="ou-bod" />);
    aria ||= `Hodiny ukazují ${o.h}.${String(o.m).padStart(2, '0')}.`;
  }

  return (
    <figure class="obrazek-uhel">
      <svg viewBox={`0 0 ${f(w)} ${f(h)}`} role="img" aria-label={aria} style={{ maxWidth: `${Math.round(w * 1.15)}px` }}>
        {prvky}
      </svg>
    </figure>
  );
}
