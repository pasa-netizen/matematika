import { useState } from 'preact/hooks';
import Tex from './Tex';
import { secti, tex, zl, zkrat } from '../lib/zlomky';
import { textBezTex } from '../lib/priklad';

type Rezim = 'pohyb' | 'prace' | 'smes';
type Smer = 'proti' | 'zaSebou';

const NAZVY: Record<Rezim, string> = {
  pohyb: 'Pohyb: kdy se potkají?',
  prace: 'Společná práce: kdy budou hotovi?',
  smes: 'Směs: kolik kterého roztoku?',
};

/** Číslo v LaTeXu s desetinnou čárkou (hodnoty modelu jsou vždy konečná desetinná čísla). */
const d = (n: number) => String(Number(n.toFixed(4))).replace('.', '{,}');
const dt = (n: number) => String(Number(n.toFixed(4))).replace('.', ',');

/**
 * Interaktivní model k tématu 2.53. Žák mění neznámou (dobu, množství) posuvníkem a sleduje, kdy platí
 * rovnost, ze které se sestaví rovnice: dráhy dají dohromady celou vzdálenost (proti sobě), dráhy se
 * rovnají (dohánění), části práce dají dohromady 1, čisté látky je ve směsi tolik, kolik má být.
 * Úvaha „zkus a uprav“ (RVP ZV, Na cestě: „úvahou, experimentem“) vede k rovnici. Úlohy jsou ze zdrojů:
 * Kuneš 2024 (90 km, 70 a 50 km/h; 4 h a 6 h; 68% a 20% roztok), Hejdrychová 2018 (20 a 60 km/h, 30 min).
 */
export default function ModelSlovni({ vychozi = 'pohyb' }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi);
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{NAZVY[rezim]}</h3>
        </div>
        <div class="seg" role="group" aria-label="Druh úlohy">
          <button type="button" aria-pressed={rezim === 'pohyb'} onClick={() => setRezim('pohyb')}>
            Pohyb
          </button>
          <button type="button" aria-pressed={rezim === 'prace'} onClick={() => setRezim('prace')}>
            Práce
          </button>
          <button type="button" aria-pressed={rezim === 'smes'} onClick={() => setRezim('smes')}>
            Směs
          </button>
        </div>
      </div>
      {rezim === 'pohyb' ? <Pohyb /> : rezim === 'prace' ? <Prace /> : <Smes />}
      <style>{`
        .ms-volby { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 4px 0 8px; }
        .ms-posuvnik { display: grid; grid-template-columns: auto 1fr auto; gap: 6px 10px; align-items: center; max-width: 460px; margin: 6px auto 8px; }
        .ms-posuvnik label { font-weight: 600; color: var(--ink-2); font-size: .9rem; }
        .ms-posuvnik input[type=range] { width: 100%; min-width: 0; }
        .ms-hodnota { font-weight: 700; font-variant-numeric: tabular-nums; min-width: 4.5em; text-align: right; }
        .ms-svg { display: block; width: 100%; max-width: 460px; height: auto; margin: 0 auto; }
        .ms-zapis { text-align: center; margin: 4px 0; overflow-x: auto; overflow-y: hidden; }
        .ms-komentar { margin: 8px 0 0; color: var(--ink-2); }
        .ms-komentar strong { color: var(--ink); }
      `}</style>
    </div>
  );
}

function Posuvnik({ id, popis, min, max, krok, hodnota, onZmena, text }: { id: string; popis: string; min: number; max: number; krok: number; hodnota: number; onZmena: (v: number) => void; text: string }) {
  return (
    <div class="ms-posuvnik">
      <label for={id}>{popis}</label>
      <input id={id} type="range" min={min} max={max} step={krok} value={hodnota} onInput={(e) => onZmena(Number((e.target as HTMLInputElement).value))} aria-valuetext={text} />
      <span class="ms-hodnota" aria-hidden="true">
        {text}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------

function Pohyb() {
  const [smer, setSmer] = useState<Smer>('proti');
  const [t, setT] = useState(0);
  const proti = smer === 'proti';
  // proti sobě: 90 km, 70 a 50 km/h; dohánění: 20 km/h, o 30 min později 60 km/h
  const S = proti ? 90 : 20;
  const v1 = proti ? 70 : 20;
  const v2 = proti ? 50 : 60;
  const max = proti ? 75 : 27;
  const h = t / 60;
  const t1 = proti ? h : h + 0.5;
  const s1 = v1 * t1;
  const s2 = v2 * h;
  const W = 440;
  const L = 20;
  const P = W - 20;
  const k = (P - L) / S;
  const x1 = L + s1 * k;
  const x2 = proti ? P - s2 * k : L + s2 * k;
  const reseni = proti ? 45 : 15;
  const potkali = t === reseni;
  const za = t > reseni;
  const komentar = proti
    ? potkali
      ? 'Potkali se: dráhy dají dohromady celou vzdálenost 90 km. Rovnice 70x + 50x = 90 má kořen x = 0,75 h = 45 min.'
      : za
        ? 'Součet drah je větší než 90 km: už se minuli. Setkání bylo dřív.'
        : `Dohromady ujeli ${dt(s1 + s2)} km, do 90 km chybí ${dt(90 - s1 - s2)} km. Posuň čas dál.`
    : potkali
      ? 'Dohonilo ho: obě auta ujela stejnou dráhu 15 km. Rovnice 20(x + 0,5) = 60x má kořen x = 0,25 h = 15 min.'
      : za
        ? 'Osobní auto už je vpředu: setkání bylo dřív.'
        : `Nákladní auto je pořád ${dt(s1 - s2)} km před osobním. Posuň čas dál.`;
  return (
    <>
      <div class="seg ms-volby" role="group" aria-label="Směr">
        <button
          type="button"
          aria-pressed={proti}
          onClick={() => {
            setSmer('proti');
            setT(0);
          }}
        >
          Proti sobě
        </button>
        <button
          type="button"
          aria-pressed={!proti}
          onClick={() => {
            setSmer('zaSebou');
            setT(0);
          }}
        >
          Dohánění
        </button>
      </div>
      <p class="ms-komentar">
        {proti
          ? 'Z A do B je 90 km. Z A vyjede auto 70 km/h, ve stejnou chvíli z B proti němu druhé 50 km/h.'
          : 'Nákladní auto vyjede 20 km/h. Za 30 min vyjede ze stejného místa osobní auto 60 km/h. Čas měříme od vyjetí osobního auta.'}
      </p>
      <svg class="ms-svg" viewBox={`0 0 ${W} 110`} role="img" aria-label={`Trasa: první ujel ${dt(s1)} km, druhý ${dt(s2)} km.`}>
        <line x1={L} y1={55} x2={P} y2={55} stroke="var(--line-strong)" stroke-width={6} stroke-linecap="round" />
        <line x1={L} y1={55} x2={Math.min(x1, P)} y2={55} stroke="var(--frac-a)" stroke-width={6} stroke-linecap="round" />
        {proti ? <line x1={P} y1={55} x2={Math.max(x2, L)} y2={55} stroke="var(--frac-b)" stroke-width={6} stroke-linecap="round" /> : <line x1={L} y1={67} x2={Math.min(x2, P)} y2={67} stroke="var(--frac-b)" stroke-width={6} stroke-linecap="round" />}
        <text x={L} y={100} font-size={18} font-weight={700} fill="var(--ink)">
          {proti ? 'A' : 'start'}
        </text>
        {proti && (
          <text x={P} y={100} font-size={18} font-weight={700} fill="var(--ink)" text-anchor="end">
            B
          </text>
        )}
        <circle cx={Math.min(x1, P)} cy={55} r={9} fill="var(--frac-a)" />
        <text x={Math.min(Math.max(x1, L + 30), P - 30)} y={34} font-size={17} fill="var(--ink)" text-anchor="middle">
          {dt(s1)} km
        </text>
        <circle cx={Math.max(Math.min(x2, P), L)} cy={proti ? 55 : 67} r={9} fill="var(--frac-b)" />
        <text x={Math.min(Math.max(x2, L + 30), P - 30)} y={proti ? 84 : 90} font-size={17} fill="var(--ink)" text-anchor="middle">
          {dt(s2)} km
        </text>
      </svg>
      <Posuvnik id="ms-t" popis={proti ? 'Čas jízdy' : 'Čas osobního auta'} min={0} max={max} krok={3} hodnota={t} onZmena={setT} text={`${t} min`} />
      <div class="ms-zapis" aria-live="polite">
        <Tex
          blok
          t={
            proti
              ? `\\begin{gathered} s_1 = 70 \\cdot ${d(h)} = ${d(s1)}\\ \\text{km} \\\\ s_2 = 50 \\cdot ${d(h)} = ${d(s2)}\\ \\text{km} \\\\ s_1 + s_2 = ${d(s1 + s2)}\\ \\text{km} ${potkali ? '=' : s1 + s2 < 90 ? '<' : '>'} 90\\ \\text{km} \\end{gathered}`
              : `\\begin{gathered} s_1 = 20 \\cdot ${d(t1)} = ${d(s1)}\\ \\text{km} \\\\ s_2 = 60 \\cdot ${d(h)} = ${d(s2)}\\ \\text{km} \\\\ s_1 ${potkali ? '=' : s1 > s2 ? '>' : '<'} s_2 \\end{gathered}`
          }
        />
      </div>
      <p class="ms-komentar" aria-live="polite">
        {potkali ? <strong>{komentar}</strong> : komentar}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------

function Prace() {
  // táta 4 h, syn 6 h (Kuneš 2024); čas po 12 min
  const [m, setM] = useState(0);
  const c1 = zkrat(zl(m, 240));
  const c2 = zkrat(zl(m, 360));
  const sum = secti(c1, c2);
  const hodnota = sum.c / sum.j;
  const hotovo = sum.c === sum.j;
  const W = 440;
  const L = 20;
  const D = W - 40;
  const w1 = Math.min(1, m / 240) * D;
  const w2 = Math.min(1 - Math.min(1, m / 240), m / 360) * D;
  const cas = `${Math.floor(m / 60)} h ${m % 60} min`;
  return (
    <>
      <p class="ms-komentar">Táta by sám vymaloval pokoj za 4 h, syn za 6 h. Malují spolu. Celý pokoj je 1.</p>
      <svg class="ms-svg" viewBox={`0 0 ${W} 76`} role="img" aria-label={`Hotovo ${textBezTex(tex(sum))} pokoje.`}>
        <rect x={L} y={14} width={D} height={34} rx={4} fill="var(--bg-sunk)" stroke="var(--line-strong)" stroke-width={1.5} />
        <rect x={L} y={14} width={w1} height={34} fill="var(--frac-a)" />
        <rect x={L + w1} y={14} width={Math.max(0, w2)} height={34} fill="var(--frac-b)" />
        <line x1={L + D} y1={6} x2={L + D} y2={56} stroke="var(--ink)" stroke-width={2} />
        <text x={L + D} y={72} font-size={17} text-anchor="end" fill="var(--ink)">
          celý pokoj = 1
        </text>
      </svg>
      <Posuvnik id="ms-m" popis="Doba práce" min={0} max={240} krok={12} hodnota={m} onZmena={setM} text={cas} />
      <div class="ms-zapis" aria-live="polite">
        <Tex blok t={`\\begin{gathered} \\text{táta: } \\frac{x}{4} = ${tex(c1)} \\qquad \\text{syn: } \\frac{x}{6} = ${tex(c2)} \\\\ \\text{spolu: } ${tex(c1)} + ${tex(c2)} = ${tex(sum)} \\end{gathered}`} />
      </div>
      <p class="ms-komentar" aria-live="polite">
        {hotovo ? (
          <strong>Hotovo: části dají dohromady celý pokoj. Rovnice x/4 + x/6 = 1 má kořen x = 2,4 h = 2 h 24 min.</strong>
        ) : hodnota > 1 ? (
          'Součet je víc než 1: pokoj už byl vymalovaný dřív.'
        ) : (
          'Spolu jsou rychlejší než každý sám: hotovo budou dřív než za 4 h. Posouvej, dokud součet není 1.'
        )}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------

function Smes() {
  // 68% a 20% roztok, celkem 4 l 50% roztoku (Kuneš 2024); po čtvrtlitrech
  const [x, setX] = useState(1);
  const y = 4 - x;
  const c = 0.68 * x + 0.2 * y;
  const pr = (c / 4) * 100;
  const hotovo = x === 2.5;
  const W = 330;
  const sloupec = (lx: number, l: number, barva: string, popis: string) => {
    const H = 120;
    const v = (l / 4) * (H - 10);
    return (
      <g>
        <rect x={lx} y={10} width={90} height={H - 10} rx={6} fill="var(--bg-sunk)" stroke="var(--line-strong)" stroke-width={1.5} />
        <rect x={lx} y={H - v} width={90} height={v} rx={4} fill={barva} />
        <text x={lx + 45} y={H + 20} font-size={17} text-anchor="middle" fill="var(--ink)">
          {popis}
        </text>
        <text x={lx + 45} y={H + 42} font-size={17} text-anchor="middle" font-weight={700} fill="var(--ink)">
          {dt(l)} l
        </text>
      </g>
    );
  };
  return (
    <>
      <p class="ms-komentar">Máme 68% a 20% roztok soli. Chceme 4 l 50% roztoku. Kolik litrů 68% roztoku do směsi dát?</p>
      <svg class="ms-svg" viewBox={`0 0 ${W} 170`} role="img" aria-label={`${dt(x)} l 68% roztoku a ${dt(y)} l 20% roztoku dají ${dt(pr)}% roztok.`}>
        {sloupec(10, x, 'var(--frac-a)', '68% roztok')}
        {sloupec(120, y, 'var(--frac-b)', '20% roztok')}
        {sloupec(230, 4, 'var(--frac-c)', 'směs')}
      </svg>
      <Posuvnik id="ms-x" popis="68% roztoku" min={0} max={4} krok={0.25} hodnota={x} onZmena={setX} text={`${dt(x)} l`} />
      <div class="ms-zapis" aria-live="polite">
        <Tex blok t={`\\begin{gathered} \\text{čistá sůl: } 0{,}68 \\cdot ${d(x)} + 0{,}2 \\cdot ${d(y)} = ${d(c)}\\ \\text{l} \\\\ ${d(c)} : 4 = ${d(c / 4)} = ${d(pr)}\\,\\% \\end{gathered}`} />
      </div>
      <p class="ms-komentar" aria-live="polite">
        {hotovo ? (
          <strong>Přesně 50 %: ve 4 l směsi jsou 2 l čisté soli. Rovnice 0,68x + 0,2(4 − x) = 2 má kořen x = 2,5 l.</strong>
        ) : pr < 50 ? (
          'Směs je slabší než 50 %: přidej víc silnějšího roztoku.'
        ) : (
          'Směs je silnější než 50 %: silnějšího roztoku je moc.'
        )}
      </p>
    </>
  );
}
