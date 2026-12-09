import { useState } from 'preact/hooks';
import Tex from './Tex';
import Stepper from './Stepper';
import ObrazekPyth from './ObrazekPyth';
import { zaokrouhlenaOdmocnina } from '../lib/pythagoras';
import { r, texR } from '../lib/mocniny-deseti';

type Rezim = 'ctverce' | 'dukaz' | 'obracena';

const NAZVY: Record<Rezim, string> = {
  ctverce: 'Čtverce nad stranami trojúhelníku',
  dukaz: 'Proč věta platí: přeskládání',
  obracena: 'Obrácená věta: je trojúhelník pravoúhlý?',
};

type Bod = [number, number];
const f = (x: number) => x.toFixed(1);
const body = (b: Bod[]) => b.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');

/**
 * Interaktivní model k tématu 2.24 (RVP ZV9-005: „Využívá Pythagorovu větu.“). Čtverce nad stranami
 * pravoúhlého trojúhelníku se čtverečky, důkaz přeskládáním čtyř trojúhelníků ve čtverci o straně
 * a + b a trojúhelník ze tří délek, u kterého se porovná c² s a² + b².
 */
export default function ModelPythagoras({ vychozi = 'ctverce' }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi);
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{NAZVY[rezim]}</h3>
        </div>
        <div class="seg" role="group" aria-label="Model">
          <button type="button" aria-pressed={rezim === 'ctverce'} onClick={() => setRezim('ctverce')}>
            Čtverce
          </button>
          <button type="button" aria-pressed={rezim === 'dukaz'} onClick={() => setRezim('dukaz')}>
            Důkaz
          </button>
          <button type="button" aria-pressed={rezim === 'obracena'} onClick={() => setRezim('obracena')}>
            Je pravoúhlý?
          </button>
        </div>
      </div>
      {rezim === 'ctverce' ? <Ctverce /> : rezim === 'dukaz' ? <Dukaz /> : <Obracena />}
      <style>{`
        .mp-volby { display: flex; flex-wrap: wrap; gap: 12px 20px; align-items: center; justify-content: center; margin-bottom: 12px; }
        .mp-volba { display: flex; align-items: center; gap: 8px; font-weight: 600; color: var(--ink-2); }
        .mp-svg { display: block; width: 100%; max-width: 360px; height: auto; margin: 0 auto; }
        .mp-svg text { font-family: var(--font); fill: var(--ink); font-size: 15px; font-weight: 600; }
        .mp-rovnice { font-size: 1.1rem; text-align: center; overflow-x: auto; overflow-y: hidden; margin-top: 8px; }
        .mp-komentar { margin: 8px 0 0; color: var(--ink-2); }
        .mp-seg { display: flex; justify-content: center; margin: 4px 0 10px; }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------

/** Mřížka uvnitř čtverce p0 p1 p2 p3 s n dílky na straně. */
function mrizka(q: Bod[], n: number, klic: string) {
  const out = [];
  const lerp = (p: Bod, s: Bod, t: number): Bod => [p[0] + (s[0] - p[0]) * t, p[1] + (s[1] - p[1]) * t];
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const [x1, y1] = lerp(q[0], q[1], t);
    const [x2, y2] = lerp(q[3], q[2], t);
    const [x3, y3] = lerp(q[0], q[3], t);
    const [x4, y4] = lerp(q[1], q[2], t);
    out.push(<line key={`${klic}a${i}`} x1={f(x1)} y1={f(y1)} x2={f(x2)} y2={f(y2)} />);
    out.push(<line key={`${klic}b${i}`} x1={f(x3)} y1={f(y3)} x2={f(x4)} y2={f(y4)} />);
  }
  return out;
}

function Ctverce() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(4);
  const c2 = a * a + b * b;
  const c = Math.sqrt(c2);
  const cele = Number.isInteger(c);
  // C = [0, 0], B = [a, 0], A = [0, b] (y nahoru); čtverce ven z trojúhelníku
  const Sa: Bod[] = [[0, 0], [a, 0], [a, -a], [0, -a]];
  const Sb: Bod[] = [[0, b], [0, 0], [-b, 0], [-b, b]];
  const Sc: Bod[] = [[0, b], [a, 0], [a + b, a], [b, a + b]];
  const vse = [...Sa, ...Sb, ...Sc];
  const x0 = Math.min(...vse.map((p) => p[0]));
  const y1 = Math.max(...vse.map((p) => p[1]));
  const sir = Math.max(...vse.map((p) => p[0])) - x0;
  const vys = y1 - Math.min(...vse.map((p) => p[1]));
  const k = 300 / Math.max(sir, vys);
  const m = 10;
  const P = (p: Bod): Bod => [m + (p[0] - x0) * k, m + (y1 - p[1]) * k];
  const W = sir * k + 2 * m;
  const H = vys * k + 2 * m;
  const st = (q: Bod[]) => P([(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2]);
  const [ma, mb, mc] = [st(Sa), st(Sb), st(Sc)];
  const cT = cele ? String(c) : texR(zaokrouhlenaOdmocnina(r(c2), 2));
  return (
    <>
      <div class="mp-volby">
        <label class="mp-volba">
          Odvěsna a <Stepper hodnota={a} min={1} max={8} onZmena={setA} popis="Odvěsna a" />
        </label>
        <label class="mp-volba">
          Odvěsna b <Stepper hodnota={b} min={1} max={8} onZmena={setB} popis="Odvěsna b" />
        </label>
      </div>
      <svg class="mp-svg" viewBox={`0 0 ${f(W)} ${f(H)}`} role="img" aria-label={`Pravoúhlý trojúhelník s odvěsnami ${a} a ${b}. Čtverec nad odvěsnou a má ${a * a} čtverečků, nad odvěsnou b ${b * b}, čtverec nad přeponou má obsah ${c2}.`}>
        <polygon points={body(Sa.map(P))} fill="var(--frac-a-soft)" stroke="var(--frac-a)" stroke-width="2" />
        <polygon points={body(Sb.map(P))} fill="var(--frac-b-soft)" stroke="var(--frac-b)" stroke-width="2" />
        <polygon points={body(Sc.map(P))} fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2" />
        <g stroke="var(--frac-a)" stroke-width="0.8" opacity="0.7">{mrizka(Sa.map(P), a, 'a')}</g>
        <g stroke="var(--frac-b)" stroke-width="0.8" opacity="0.7">{mrizka(Sb.map(P), b, 'b')}</g>
        {cele && <g stroke="var(--accent)" stroke-width="0.8" opacity="0.7">{mrizka(Sc.map(P), c, 'c')}</g>}
        <polygon points={body([P([0, 0]), P([a, 0]), P([0, b])])} fill="var(--bg-elev)" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round" />
        <text x={f(ma[0])} y={f(ma[1] + 5)} text-anchor="middle">{a * a}</text>
        <text x={f(mb[0])} y={f(mb[1] + 5)} text-anchor="middle">{b * b}</text>
        <text x={f(mc[0])} y={f(mc[1] + 5)} text-anchor="middle">{c2}</text>
      </svg>
      <div class="mp-rovnice">
        <Tex t={cele ? `${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c2} = ${c}^2` : `${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c2} \\qquad c = \\sqrt{${c2}} \\doteq ${cT}`} />
      </div>
      <p class="mp-komentar">
        Čtverec nad odvěsnou a má {a * a} čtverečků, nad odvěsnou b {b * b}. Čtverec nad přeponou má obsah přesně {c2}, tedy jejich součet.{' '}
        {cele
          ? `Přepona je dlouhá ${c}, protože ${c} · ${c} = ${c2}. Zkus odvěsny 3 a 4, 6 a 8 nebo 5 a 12.`
          : `Přepona je √${c2}, přibližně ${cT.replace('{,}', ',')}. Čtverečky v ní nejdou spočítat, ale obsah platí pořád. Zkus odvěsny 3 a 4: přepona vyjde cele číslo.`}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------

function Dukaz() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(3);
  const [slozeni, setSlozeni] = useState<1 | 2>(1);
  const s = a + b;
  const k = 260 / s;
  const m = 20;
  const P = ([x, y]: Bod): Bod => [m + x * k, m + (s - y) * k];
  // čtyři shodné trojúhelníky s odvěsnami a, b
  const troj: Bod[][] =
    slozeni === 1
      ? [
          [[0, 0], [a, 0], [0, b]],
          [[a, 0], [a, b], [0, b]],
          [[a, b], [s, b], [s, s]],
          [[a, b], [s, s], [a, s]],
        ]
      : [
          [[0, 0], [a, 0], [0, b]],
          [[a, 0], [s, 0], [s, a]],
          [[s, a], [s, s], [b, s]],
          [[b, s], [0, s], [0, b]],
        ];
  const barvy = ['var(--frac-a-soft)', 'var(--frac-b-soft)', 'var(--frac-a-soft)', 'var(--frac-b-soft)'];
  const W = s * k + 2 * m;
  const t = (x: number, y: number, txt: string) => {
    const [px, py] = P([x, y]);
    return (
      <text x={f(px)} y={f(py + 5)} text-anchor="middle">
        {txt}
      </text>
    );
  };
  return (
    <>
      <div class="mp-volby">
        <label class="mp-volba">
          a <Stepper hodnota={a} min={1} max={6} onZmena={setA} popis="Odvěsna a" />
        </label>
        <label class="mp-volba">
          b <Stepper hodnota={b} min={1} max={6} onZmena={setB} popis="Odvěsna b" />
        </label>
      </div>
      <div class="mp-seg">
        <div class="seg" role="group" aria-label="Složení">
          <button type="button" aria-pressed={slozeni === 1} onClick={() => setSlozeni(1)}>
            Složení 1
          </button>
          <button type="button" aria-pressed={slozeni === 2} onClick={() => setSlozeni(2)}>
            Složení 2
          </button>
        </div>
      </div>
      <svg class="mp-svg" viewBox={`0 0 ${f(W)} ${f(W)}`} role="img" aria-label={slozeni === 1 ? `Čtverec o straně a + b: čtyři trojúhelníky a dva čtverce o obsazích a² = ${a * a} a b² = ${b * b}.` : `Čtverec o straně a + b: čtyři trojúhelníky v rozích a uprostřed šikmý čtverec o obsahu c² = ${a * a + b * b}.`}>
        {slozeni === 1 ? (
          <>
            <polygon points={body([[0, b], [a, b], [a, s], [0, s]].map((p) => P(p as Bod)))} fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2" />
            <polygon points={body([[a, 0], [s, 0], [s, b], [a, b]].map((p) => P(p as Bod)))} fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2" />
            {t(a / 2, b + a / 2, 'a²')}
            {t(a + b / 2, b / 2, 'b²')}
          </>
        ) : (
          <>
            <polygon points={body([[a, 0], [s, a], [b, s], [0, b]].map((p) => P(p as Bod)))} fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2" />
            {t(s / 2, s / 2, 'c²')}
          </>
        )}
        {troj.map((q, i) => (
          <polygon key={i} points={body(q.map(P))} fill={barvy[i]} stroke="var(--ink-2)" stroke-width="1.5" stroke-linejoin="round" />
        ))}
        <rect x={f(m)} y={f(m)} width={f(s * k)} height={f(s * k)} fill="none" stroke="var(--ink)" stroke-width="2.5" />
      </svg>
      <div class="mp-rovnice">
        <Tex t={slozeni === 1 ? `(a + b)^2 = 4 \\cdot \\triangle + a^2 + b^2` : `(a + b)^2 = 4 \\cdot \\triangle + c^2`} />
      </div>
      <p class="mp-komentar">
        Oba velké čtverce mají stranu a + b, a proto mají stejný obsah. V obou jsou stejné čtyři pravoúhlé trojúhelníky. Když je z obou čtverců odebereš, zbude v prvním složení a² + b², ve druhém c². Proto se musí rovnat: <strong>a² + b² = c²</strong>. Přepínej mezi složeními a sleduj, že se trojúhelníky jen posunou.
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------

function Obracena() {
  const [s, setS] = useState<[number, number, number]>([6, 8, 10]);
  const nastav = (i: number) => (v: number) => setS((x) => x.map((y, j) => (j === i ? v : y)) as [number, number, number]);
  const ser = [...s].sort((x, y) => x - y);
  const [a, b, c] = ser;
  const trojuhelnik = a + b > c;
  const C2 = c * c;
  const S = a * a + b * b;
  const znak = C2 === S ? '=' : C2 > S ? '>' : '<';
  return (
    <>
      <div class="mp-volby">
        {['1. strana', '2. strana', '3. strana'].map((n, i) => (
          <label class="mp-volba" key={n}>
            {n} <Stepper hodnota={s[i]} min={1} max={20} onZmena={nastav(i)} popis={n} />
          </label>
        ))}
      </div>
      {trojuhelnik ? (
        <>
          <ObrazekPyth o={{ typ: 'strany', s, popisky: s.map(String) as [string, string, string] }} />
          <div class="mp-rovnice">
            <Tex t={`${c}^2 = ${C2} \\qquad ${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${S} \\qquad ${c}^2 ${znak === '=' ? '=' : znak} ${a}^2 + ${b}^2`} />
          </div>
          <p class="mp-komentar">
            {znak === '='
              ? `Druhá mocnina nejdelší strany se rovná součtu druhých mocnin dvou kratších stran. Podle obrácené Pythagorovy věty je trojúhelník pravoúhlý, pravý úhel leží proti straně ${c}.`
              : znak === '>'
                ? `Druhá mocnina nejdelší strany je větší než součet ${S}. Trojúhelník není pravoúhlý: úhel proti nejdelší straně je tupý (větší než 90°). Zkus nejdelší stranu zkrátit.`
                : `Druhá mocnina nejdelší strany je menší než součet ${S}. Trojúhelník není pravoúhlý: všechny úhly jsou ostré. Zkus nejdelší stranu prodloužit.`}
          </p>
        </>
      ) : (
        <p class="mp-komentar">
          Z délek {s.join(', ')} trojúhelník nesestrojíš: dvě kratší strany dohromady ({a} + {b} = {a + b}) nejsou delší než nejdelší strana {c}. Prodluž některou kratší stranu.
        </p>
      )}
    </>
  );
}
