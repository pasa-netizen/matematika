import { useState } from 'preact/hooks';
import type { JSX } from 'preact';
import Tex from './Tex';
import ObrazekShodnost from './ObrazekShodnost';
import type { TrojObr, Trojice } from '../lib/shodnost';
import type { Bod } from '../lib/podobnost';

/**
 * Interaktivní model k tématu 2.38 (RVP ZV9-007). Režim „Zvětšení“: trojúhelník 3, 4, 5 cm a jeho
 * podobný obraz s poměrem k, tabulka ukazuje stejný poměr stran, stejné úhly, obvod krát k a obsah
 * krát k² (u k = 2 a 3 i rozdělení na 4 a 9 stejných dílů). Režim „Stín“: tyč a strom ve stejném
 * slunci, výška slunce nad obzorem se mění a poměr výšky a stínu zůstává u obou stejný. Režim
 * „Dělení úsečky“: rozdělení úsečky na n stejných dílů pomocí rovnoběžek, krok po kroku.
 */

type Rezim = 'zvetseni' | 'stin' | 'deleni';
const REZIMY: [Rezim, string, string][] = [
  ['zvetseni', 'Zvětšení', 'Co se změní a co zůstane'],
  ['stin', 'Stín', 'Jak změřit strom stínem'],
  ['deleni', 'Dělení úsečky', 'Úsečka na stejné díly'],
];

const cz = (x: number, m = 2) => String(Math.round(x * 10 ** m) / 10 ** m).replace('.', ',');
const rad = (d: number) => (d * Math.PI) / 180;
const f = (x: number) => x.toFixed(1);

function Posuvnik({ id, popis, text, hodnota, min, max, krok, onZmena }: { id: string; popis: string; text: string; hodnota: number; min: number; max: number; krok: number; onZmena: (x: number) => void }) {
  return (
    <div class="mpd-posuvnik">
      <label for={id}>
        {popis} <strong>{text}</strong>
      </label>
      <input id={id} type="range" min={min} max={max} step={krok} value={hodnota} onInput={(e) => onZmena(Number((e.target as HTMLInputElement).value))} />
    </div>
  );
}

export default function ModelPodobnost({ vychozi }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi ?? 'zvetseni');
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{REZIMY.find(([k]) => k === rezim)![2]}</h3>
        </div>
        <div class="seg" role="group" aria-label="Model">
          {REZIMY.map(([k, t]) => (
            <button key={k} type="button" aria-pressed={rezim === k} onClick={() => setRezim(k)}>
              {t}
            </button>
          ))}
        </div>
      </div>
      {rezim === 'zvetseni' ? <Zvetseni /> : rezim === 'stin' ? <StinStromu /> : <Deleni />}
      <style>{`
        .mpd-posuvnik { max-width: 420px; margin: 4px auto 10px; }
        .mpd-posuvnik label { display: block; color: var(--ink-2); }
        .mpd-posuvnik input { width: 100%; accent-color: var(--accent); }
        .mpd-obrazek { max-width: 380px; margin: 0 auto; }
        .mpd-tab { width: 100%; max-width: 460px; margin: 8px auto 0; border-collapse: collapse; font-size: .95rem; display: table; }
        .mpd-tab th, .mpd-tab td { padding: 5px 6px; border-bottom: 1px solid var(--line); text-align: center; }
        .mpd-tab th, .mpd-tab td:not([colspan]) { white-space: nowrap; }
        .mpd-tab th:first-child { text-align: left; font-weight: 600; }
        .mpd-tab tr.mpd-zv td, .mpd-tab tr.mpd-zv th { background: var(--accent-soft); }
        .mpd-komentar { margin: 10px 0 0; text-align: center; color: var(--ink-2); }
        .mpd-tlacitka { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin: 8px 0; }
        .mpd-strom { fill: var(--frac-b-soft); stroke: var(--frac-b); stroke-width: 1.5; }
        .mpd-tex { text-align: center; margin: 8px 0 0; overflow-x: auto; overflow-y: hidden; }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Zvětšení a zmenšení

const [B0, C0]: [Bod, Bod] = [[4, 0], [0, 3]];

function Zvetseni() {
  const [k, setK] = useState(2);
  const T: Trojice<Bod> = [[0, 0], B0, C0];
  const V: Trojice<Bod> = [[0, 0], [4 * k, 0], [0, 3 * k]];
  const stejne = k === 1;
  const obraz: TrojObr = { body: V, v: ['', stejne ? '' : "B'", stejne ? '' : "C'"], uhly: [null, '', ''], oblouky: [0, 1, 2], barva: 'b' };
  const vzor: TrojObr = { body: T, v: ['A', 'B', 'C'], uhly: ['', '', ''], oblouky: [1, 1, 2], barva: 'a' };
  const radky: [string, number, number, string][] = [
    ['c = |AB|', 4, 4 * k, ' cm'],
    ['b = |AC|', 3, 3 * k, ' cm'],
    ['a = |BC|', 5, 5 * k, ' cm'],
    ['obvod', 12, 12 * k, ' cm'],
    ['obsah', 6, 6 * k * k, ' cm²'],
  ];
  const celek = k === 2 || k === 3;
  return (
    <>
      <Posuvnik id="mpd-k" popis="Poměr podobnosti k =" text={cz(k)} hodnota={k} min={0.5} max={3} krok={0.5} onZmena={setK} />
      <div class="mpd-obrazek">
        <ObrazekShodnost
          o={{ troj: k >= 1 ? [obraz, vzor] : [vzor, obraz], spolecne: true }}
          popis={`Trojúhelník ABC se stranami 3, 4 a 5 cm a podobný trojúhelník s poměrem ${cz(k)}. Odpovídající strany jsou rovnoběžné, úhly stejné.`}
          meritko={{ x0: -1.3, y0: -1.4, m: 19, sirka: 280, vyska: 228 }}
          pod={(S) => (celek ? <>{dilky(k).map(([p, q], i) => cara(S(p), S(q), i))}</> : null)}
        />
      </div>
      <table class="mpd-tab" aria-live="polite">
        <thead>
          <tr>
            <th></th>
            <th>ABC</th>
            <th>AB′C′</th>
            <th>kolikrát</th>
          </tr>
        </thead>
        <tbody>
          {radky.map(([n, a, b, j]) => (
            <tr key={n} class={n === 'obsah' ? 'mpd-zv' : undefined}>
              <th scope="row">{n}</th>
              <td>{cz(a)}{j}</td>
              <td>{cz(b)}{j}</td>
              <td>{cz(b / a)}</td>
            </tr>
          ))}
          <tr>
            <th scope="row">úhly</th>
            <td colSpan={3}>v obou trojúhelnících stejné</td>
          </tr>
        </tbody>
      </table>
      <p class="mpd-komentar">
        {stejne
          ? 'Pro k = 1 jsou trojúhelníky shodné. Shodnost je zvláštní případ podobnosti.'
          : k > 1
            ? `Všechny strany i obvod jsou ${cz(k)}krát delší, obsah je ${cz(k * k)}krát větší.${celek ? ` Velký trojúhelník se skládá z ${k * k} malých.` : ''}`
            : 'Pro k menší než 1 jde o zmenšení: strany jsou poloviční, obsah čtvrtinový.'}
      </p>
    </>
  );
}

/** Čáry, které rozdělí trojúhelník s poměrem k (celé číslo) na k² trojúhelníků shodných s ABC. */
function dilky(k: number): [Bod, Bod][] {
  const out: [Bod, Bod][] = [];
  for (let i = 1; i < k; i++) {
    out.push([[4 * i, 0], [4 * i, 3 * (k - i)]]);
    out.push([[0, 3 * i], [4 * (k - i), 3 * i]]);
    out.push([[4 * i, 0], [0, 3 * i]]);
  }
  return out;
}
const cara = (a: Bod, b: Bod, i: number): JSX.Element => <line key={i} x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} class="otr-znacka" />;

// ---------------------------------------------------------------------------
// Stín

const STROMY = [6, 4.5, 7.5];
const TYC = 2;

function StinStromu() {
  const [u, setU] = useState(45);
  const [i, setI] = useState(0);
  const [ukaz, setUkaz] = useState(false);
  const h = STROMY[i];
  const [sT, sS] = [TYC / Math.tan(rad(u)), h / Math.tan(rad(u))];
  const m = 13;
  const y = 7.5 * m + 14;
  const xT = 20;
  const xS = xT + 3.5 * m + 34;
  const paprsek = (x: number, v: number, s: number) => <line x1={f(x)} y1={f(y - v * m)} x2={f(x + s * m)} y2={f(y)} class="opd-paprsek" />;
  const stin = (x: number, s: number) => <line x1={f(x)} y1={f(y + 2)} x2={f(x + s * m)} y2={f(y + 2)} class="opd-stin" />;
  const oblouk = (x: number, s: number) => {
    const R = 16;
    return <path d={`M ${f(x + s * m - R)} ${f(y)} A ${R} ${R} 0 0 1 ${f(x + s * m - R * Math.cos(rad(u)))} ${f(y - R * Math.sin(rad(u)))}`} class="opd-uhel" />;
  };
  return (
    <>
      <Posuvnik id="mpd-slunce" popis="Paprsky svírají se zemí úhel" text={`${u}°`} hodnota={u} min={30} max={70} krok={1} onZmena={setU} />
      <div class="mpd-obrazek obrazek-trojuhelnik">
        <svg viewBox={`0 0 280 ${f(y + 26)}`} role="img" aria-label={`Tyč vysoká 2 m vrhá stín ${cz(sT)} m, strom vrhá stín ${cz(sS)} m. Paprsky svírají se zemí úhel ${u}°.`}>
          <line x1="4" y1={y} x2="276" y2={y} class="opd-zeme" />
          {stin(xT, sT)}
          {stin(xS, sS)}
          <rect x={xS - 3} y={f(y - h * m * 0.4)} width="6" height={f(h * m * 0.4)} class="mpd-strom" />
          <path d={`M ${xS} ${f(y - h * m)} L ${f(xS + 16)} ${f(y - h * m * 0.3)} H ${f(xS - 16)} Z`} class="mpd-strom" />
          {paprsek(xT, TYC, sT)}
          {paprsek(xS, h, sS)}
          {oblouk(xT, sT)}
          {oblouk(xS, sS)}
          <line x1={xT} y1={y} x2={xT} y2={f(y - TYC * m)} class="opd-predmet" />
          <text x={xT - 4} y={f(y - TYC * m - 8)} text-anchor="middle" class="otr-popisek">2 m</text>
          <text x={f(xT + (sT * m) / 2)} y={f(y + 20)} text-anchor="middle" class="otr-popisek">{cz(sT)} m</text>
          <text x={f(xS + (sS * m) / 2)} y={f(y + 20)} text-anchor="middle" class="otr-popisek">{cz(sS)} m</text>
          <text x={f(xS - 14)} y={f(y - h * m * 0.7)} text-anchor="end" class={`otr-popisek${ukaz ? '' : ' otr-nezname'}`}>{ukaz ? `${cz(h)} m` : '?'}</text>
        </svg>
      </div>
      <div class="mpd-tlacitka">
        <button type="button" class="btn" onClick={() => setUkaz(!ukaz)}>{ukaz ? 'Skrýt výšku' : 'Ukázat výšku stromu'}</button>
        <button type="button" class="btn" onClick={() => { setI((i + 1) % STROMY.length); setUkaz(false); }}>Jiný strom</button>
      </div>
      {ukaz && (
        <div class="mpd-tex" aria-live="polite">
          <Tex t={`x \\doteq \\frac{${texC(sS)}}{${texC(sT)}} \\cdot 2 \\doteq ${texC(h)}\\ \\text{m}`} />
        </div>
      )}
      <p class="mpd-komentar">
        {ukaz
          ? 'Kolikrát je stín stromu delší než stín tyče, tolikrát je strom vyšší než tyč. Zkus posunout slunce: stíny se změní, ale poměr zůstane.'
          : 'Znáš výšku tyče a oba stíny (v metrech, zaokrouhlené na setiny). Vypočítej výšku stromu a pak si ji nech ukázat.'}
      </p>
    </>
  );
}
const texC = (x: number) => cz(x).replace(',', '{,}');

// ---------------------------------------------------------------------------
// Dělení úsečky na n stejných dílů

const KROKY = (n: number) => [
  `Narýsuj úsečku AB. Chceš ji rozdělit na ${n} ${n < 5 ? 'stejné díly' : 'stejných dílů'}, ale její délka se pravítkem dělí špatně.`,
  'Z bodu A veď libovolnou polopřímku šikmo k úsečce.',
  `Na polopřímku nanes od bodu A kružítkem ${n} stejně dlouhých dílků. Na jejich délce nezáleží.`,
  'Poslední bod na polopřímce spoj s bodem B.',
  `Ostatními body veď rovnoběžky s touto spojnicí. Na úsečce AB vytnou ${n} ${n < 5 ? 'stejné díly' : 'stejných dílů'}.`,
];

function Deleni() {
  const [n, setN] = useState(5);
  const [krok, setKrok] = useState(4);
  const A: Bod = [24, 170];
  const B: Bod = [316, 170];
  const smer: Bod = [Math.cos(rad(32)), -Math.sin(rad(32))];
  const d = 262 / n;
  const P = (i: number): Bod => [A[0] + smer[0] * d * i, A[1] + smer[1] * d * i];
  const Q = (i: number): Bod => [A[0] + ((B[0] - A[0]) * i) / n, A[1]];
  const ix = Array.from({ length: n }, (_, i) => i + 1);
  const texty = KROKY(n);
  return (
    <>
      <Posuvnik id="mpd-n" popis="Počet dílů:" text={String(n)} hodnota={n} min={2} max={8} krok={1} onZmena={setN} />
      <div class="mpd-obrazek obrazek-trojuhelnik">
        <svg viewBox="0 0 340 200" role="img" aria-label={`Krok ${krok + 1} z 5. ${texty[krok]}`}>
          {krok >= 1 && <line x1={A[0]} y1={A[1]} x2={f(P(n)[0] + 26 * smer[0])} y2={f(P(n)[1] + 26 * smer[1])} class="otr-prodlouzeni-plne" />}
          {krok >= 4 && ix.slice(0, -1).map((i) => <line key={i} x1={f(P(i)[0])} y1={f(P(i)[1])} x2={f(Q(i)[0])} y2={f(Q(i)[1])} class="otr-cara otr-a" />)}
          {krok >= 3 && <line x1={f(P(n)[0])} y1={f(P(n)[1])} x2={B[0]} y2={B[1]} class="otr-cara otr-b" />}
          <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} class="otr-strana" />
          {krok >= 2 && ix.map((i) => <circle key={i} cx={f(P(i)[0])} cy={f(P(i)[1])} r="3.4" class="otr-vrchol" />)}
          {krok >= 4 && ix.slice(0, -1).map((i) => <circle key={i} cx={f(Q(i)[0])} cy={A[1]} r="4.2" class="otr-stred" />)}
          <circle cx={A[0]} cy={A[1]} r="3" class="otr-vrchol" />
          <circle cx={B[0]} cy={B[1]} r="3" class="otr-vrchol" />
          <text x={A[0] - 8} y={A[1] + 20} class="otr-jmeno">A</text>
          <text x={B[0] - 2} y={B[1] + 20} class="otr-jmeno">B</text>
        </svg>
      </div>
      <div class="mpd-tlacitka">
        <button type="button" class="btn" disabled={krok === 0} onClick={() => setKrok(krok - 1)}>← Zpět</button>
        <button type="button" class="btn" onClick={() => setKrok(krok === 4 ? 0 : krok + 1)}>{krok === 4 ? 'Od začátku' : 'Další krok →'}</button>
      </div>
      <p class="mpd-komentar" aria-live="polite">
        <strong>Krok {krok + 1} z 5.</strong> {texty[krok]}
        {krok === 4 && ' Všechny trojúhelníky s vrcholem A jsou podobné podle věty uu.'}
      </p>
    </>
  );
}
