// Obrázky ke kruhu a kružnici (téma 2.23): kruh, kružnice se středem, poloměr, průměr, tětiva,
// zvýrazněná kružnice (délka), půlkruh, čtvrtkruh, mezikruží, kolo s paprsky, kruh vepsaný do
// čtverce a dráha (obdélník s půlkruhy). Popisky a druh útvaru dává knihovna kruh.ts.

import type { ObrazekKruhu } from '../lib/kruh';
import { Popisek } from './ObrazekObsah';

const f = (x: number) => x.toFixed(1);
/** bod na kružnici se středem (cx, cy) a poloměrem R pod úhlem u (ve stupních, proti směru hodin) */
const bod = (cx: number, cy: number, R: number, u: number): [number, number] => [cx + R * Math.cos((u * Math.PI) / 180), cy - R * Math.sin((u * Math.PI) / 180)];

function Usecka({ a, b, cls = 'ok-usecka' }: { a: [number, number]; b: [number, number]; cls?: string }) {
  return <line x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} class={cls} />;
}

function Stred({ x, y, popis = true }: { x: number; y: number; popis?: boolean }) {
  return (
    <>
      <circle cx={f(x)} cy={f(y)} r="3" class="ok-stred" />
      {popis && (
        <text x={f(x - 7)} y={f(y + 16)} text-anchor="end" class="ok-jmeno">
          S
        </text>
      )}
    </>
  );
}

export default function ObrazekKruh({ o, popis }: { o: ObrazekKruhu; popis?: string }) {
  const R = 78;
  const pad = 84;
  let w = 2 * R + 2 * pad;
  let h = 2 * R + 64;
  let cx = w / 2;
  let cy = R + 34;
  const prvky = [];
  const popisky = [];
  const druh = o.druh;

  if (druh === 'pulkruh') {
    h = R + 70;
    cy = R + 30;
    const [a, b] = [bod(cx, cy, R, 180), bod(cx, cy, R, 0)];
    prvky.push(<path key="pk" d={`M ${f(a[0])} ${f(a[1])} A ${R} ${R} 0 0 1 ${f(b[0])} ${f(b[1])} Z`} class="op-plocha" />);
    if (o.o) prvky.push(<path key="pko" d={`M ${f(a[0])} ${f(a[1])} A ${R} ${R} 0 0 1 ${f(b[0])} ${f(b[1])} Z`} class="ok-hranice" />);
    prvky.push(<Stred key="s" x={cx} y={cy} popis={false} />);
    if (o.r) {
      const k = bod(cx, cy, R, 60);
      prvky.push(<Usecka key="r" a={[cx, cy]} b={k} cls="op-zvyrazneni" />);
      popisky.push(<Popisek key="rt" x={(cx + k[0]) / 2 + 8} y={(cy + k[1]) / 2 + 2} t={o.r} anchor="start" />);
    }
    if (o.d) {
      prvky.push(<Usecka key="d" a={a} b={b} cls="op-zvyrazneni" />);
      popisky.push(<Popisek key="dt" x={cx} y={cy + 20} t={o.d} />);
    }
    if (o.S) popisky.push(<Popisek key="St" x={cx - 4} y={cy - R * 0.32} t={o.S} anchor="end" />);
    if (o.o) popisky.push(<Popisek key="ot" x={cx} y={cy - R - 8} t={o.o} />);
  } else if (druh === 'ctvrtkruh') {
    w = R * 1.6 + 2 * pad;
    h = R * 1.6 + 64;
    const Rq = R * 1.6;
    cx = pad;
    cy = Rq + 30;
    const [a, b] = [bod(cx, cy, Rq, 0), bod(cx, cy, Rq, 90)];
    const d = `M ${f(cx)} ${f(cy)} L ${f(a[0])} ${f(a[1])} A ${Rq} ${Rq} 0 0 0 ${f(b[0])} ${f(b[1])} Z`;
    prvky.push(<path key="ck" d={d} class="op-plocha" />);
    if (o.o) prvky.push(<path key="cko" d={d} class="ok-hranice" />);
    prvky.push(<Stred key="s" x={cx} y={cy} popis={false} />);
    prvky.push(<path key="pu" d={`M ${f(cx + 11)} ${f(cy)} L ${f(cx + 11)} ${f(cy - 11)} L ${f(cx)} ${f(cy - 11)}`} fill="none" stroke="var(--ink-2)" stroke-width="1.3" />);
    if (o.r) {
      prvky.push(<Usecka key="r" a={[cx, cy]} b={a} cls="op-zvyrazneni" />);
      popisky.push(<Popisek key="rt" x={cx + Rq / 2} y={cy + 20} t={o.r} />);
    }
    if (o.S) popisky.push(<Popisek key="St" x={cx + Rq * 0.38} y={cy - Rq * 0.3} t={o.S} />);
    if (o.o) popisky.push(<Popisek key="ot" x={bod(cx, cy, Rq, 45)[0] + 8} y={bod(cx, cy, Rq, 45)[1] - 6} t={o.o} anchor="start" />);
  } else if (druh === 'ctverec') {
    const a = 2 * R;
    const x0 = cx - R;
    const y0 = cy - R;
    prvky.push(<rect key="ct" x={f(x0)} y={f(y0)} width={f(a)} height={f(a)} class="op-plocha" />);
    prvky.push(<circle key="kr" cx={f(cx)} cy={f(cy)} r={f(R)} class="ok-vystrizeny" />);
    prvky.push(<Stred key="s" x={cx} y={cy} popis={false} />);
    prvky.push(<Usecka key="r" a={[cx, cy]} b={[cx + R, cy]} cls="op-vyska" />);
    if (o.a) popisky.push(<Popisek key="at" x={cx} y={y0 + a + 20} t={o.a} />);
  } else if (druh === 'draha') {
    const L = Math.min(Math.max((o.delka ?? 1.4) * 2 * (R * 0.7), 60), 170);
    const Rd = R * 0.7;
    w = L + 2 * Rd + 2 * 46;
    h = 2 * Rd + 64;
    const x1 = 46 + Rd;
    const x2 = x1 + L;
    cy = Rd + 30;
    const d = `M ${f(x1)} ${f(cy - Rd)} L ${f(x2)} ${f(cy - Rd)} A ${Rd} ${Rd} 0 0 1 ${f(x2)} ${f(cy + Rd)} L ${f(x1)} ${f(cy + Rd)} A ${Rd} ${Rd} 0 0 1 ${f(x1)} ${f(cy - Rd)} Z`;
    prvky.push(<path key="dr" d={d} class="op-plocha" />);
    prvky.push(<path key="dro" d={d} class="ok-hranice" />);
    prvky.push(<Usecka key="l1" a={[x1, cy - Rd]} b={[x1, cy + Rd]} cls="op-vyska" />);
    prvky.push(<Usecka key="l2" a={[x2, cy - Rd]} b={[x2, cy + Rd]} cls="op-vyska" />);
    if (o.d) popisky.push(<Popisek key="dt" x={x2 - 8} y={cy + 5} t={o.d} anchor="end" />);
    if (o.a) popisky.push(<Popisek key="at" x={(x1 + x2) / 2} y={cy - Rd - 9} t={o.a} />);
  } else if (druh === 'mezikruzi') {
    const ri = R * (o.pomer ?? 0.5);
    prvky.push(<path key="mk" d={`M ${f(cx - R)} ${f(cy)} a ${R} ${R} 0 1 0 ${f(2 * R)} 0 a ${R} ${R} 0 1 0 ${f(-2 * R)} 0 Z M ${f(cx - ri)} ${f(cy)} a ${ri} ${ri} 0 1 1 ${f(2 * ri)} 0 a ${ri} ${ri} 0 1 1 ${f(-2 * ri)} 0 Z`} class="op-plocha" fill-rule="evenodd" />);
    prvky.push(<Stred key="s" x={cx} y={cy} popis={false} />);
    const kR = bod(cx, cy, R, 35);
    const kr = bod(cx, cy, ri, 215);
    prvky.push(<Usecka key="R" a={[cx, cy]} b={kR} cls="op-zvyrazneni" />);
    prvky.push(<Usecka key="r" a={[cx, cy]} b={kr} cls="ok-usecka-2" />);
    if (o.R) popisky.push(<Popisek key="Rt" x={kR[0] + 6} y={kR[1] - 4} t={o.R} anchor="start" />);
    if (o.r) popisky.push(<Popisek key="rt" x={cx - R - 6} y={cy + R * 0.62} t={o.r} anchor="end" />);
    if (o.r) prvky.push(<Usecka key="rv" a={kr} b={[cx - R - 2, cy + R * 0.62 - 5]} cls="ok-vodici" />);
    if (o.S) popisky.push(<Popisek key="St" x={cx} y={cy + R + 22} t={o.S} />);
  } else {
    // kruh, kružnice, kolo
    const plny = druh === 'kruh';
    prvky.push(<circle key="k" cx={f(cx)} cy={f(cy)} r={f(R)} class={plny ? 'op-plocha' : 'ok-kruznice'} />);
    if (o.o) prvky.push(<circle key="ko" cx={f(cx)} cy={f(cy)} r={f(R)} class="ok-hranice" />);
    if (druh === 'kolo') {
      for (let i = 0; i < 12; i++) prvky.push(<Usecka key={`p${i}`} a={bod(cx, cy, 9, i * 30)} b={bod(cx, cy, R - 7, i * 30)} cls="ok-paprsek" />);
      prvky.push(<circle key="ob" cx={f(cx)} cy={f(cy)} r={f(R - 7)} class="ok-kruznice" />);
      prvky.push(<circle key="na" cx={f(cx)} cy={f(cy)} r="9" class="ok-kruznice" />);
    }
    prvky.push(<Stred key="s" x={cx} y={cy} popis={o.stred !== false && druh !== 'kolo'} />);
    const sR = !!o.d;
    if (o.d) {
      prvky.push(<Usecka key="d" a={[cx - R, cy]} b={[cx + R, cy]} cls="op-zvyrazneni" />);
      // u kola pod kolo, jinak pod průměr do pravé půlky
      if (druh === 'kolo') popisky.push(<Popisek key="dt" x={cx} y={cy + R + 22} t={o.d} />);
      else popisky.push(<Popisek key="dt" x={cx + 8} y={cy + 20} t={o.d} anchor="start" />);
    }
    if (o.r) {
      const k = bod(cx, cy, R, sR ? 55 : 35);
      prvky.push(<Usecka key="r" a={[cx, cy]} b={k} cls={sR ? 'ok-usecka-2' : 'op-zvyrazneni'} />);
      // popisek za koncem poloměru, vně kruhu
      popisky.push(<Popisek key="rt" x={k[0] + 6} y={k[1] - 4} t={o.r} anchor="start" />);
    }
    if (o.tetiva) {
      const [a, b] = [bod(cx, cy, R, 200), bod(cx, cy, R, 300)];
      prvky.push(<Usecka key="t" a={a} b={b} cls="op-zvyrazneni" />);
      popisky.push(<Popisek key="tt" x={(a[0] + b[0]) / 2 - 4} y={(a[1] + b[1]) / 2 + 20} t={o.tetiva} anchor="end" />);
    }
    if (o.S) popisky.push(<Popisek key="St" x={cx} y={sR ? cy - R * 0.4 : cy + R * 0.5} t={o.S} />);
    if (o.o) popisky.push(<Popisek key="ot" x={cx} y={cy - R - 10} t={o.o} />);
  }

  const aria =
    popis ??
    `${{ kruh: 'Kruh', kruznice: 'Kružnice', pulkruh: 'Půlkruh', ctvrtkruh: 'Čtvrtkruh', mezikruzi: 'Mezikruží', kolo: 'Kolo', ctverec: 'Kruh vystřižený ze čtverce', draha: 'Dráha z obdélníku a dvou půlkruhů' }[druh]}${o.stred ? ' se středem S' : ''}. ${[o.r && `poloměr ${o.r}`, o.R && `vnější poloměr ${o.R}`, o.d && `průměr ${o.d}`, o.o && `délka kružnice ${o.o}`, o.S && `obsah ${o.S}`, o.tetiva && `tětiva ${o.tetiva}`, o.a && `strana ${o.a}`].filter(Boolean).join(', ')}`;
  return (
    <figure class="obrazek-pyth obrazek-obsah obrazek-kruh">
      <svg viewBox={`0 0 ${f(w)} ${f(h)}`} style={{ maxWidth: `${Math.round(w)}px` }} role="img" aria-label={aria}>
        {prvky}
        {popisky}
      </svg>
    </figure>
  );
}
