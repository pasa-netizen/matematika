import { useState } from 'preact/hooks';
import Tex from './Tex';
import ObrazekUhel from './ObrazekUhel';
import { DRUHY, STUPEN, druhUhlu, texU, textU, uhelRucicek, vztah8, NAZEV_VZTAHU, type Vztah } from '../lib/uhly';

/**
 * Interaktivní model k tématu 2.27 (RVP ZV9-004 a ZV9-007): úhel, který roste od nulového po
 * plný (druh úhlu se mění na hranicích 0°, 90°, 180° a 360°), úhloměr se dvěma stupnicemi
 * proti sobě (čte se na té, která začíná nulou na rameni), dvě různoběžky (vedlejší úhly mají
 * součet 180°, vrcholové jsou shodné), dvě rovnoběžky s příčkou (souhlasné a střídavé úhly jsou
 * shodné) a hodiny (úhel ručiček). Velikosti počítá knihovna uhly.ts.
 */

type Rezim = 'druhy' | 'uhlomer' | 'primky' | 'rovnobezky' | 'hodiny';

const REZIMY: [Rezim, string, string][] = [
  ['druhy', 'Druhy', 'Druhy úhlů podle velikosti'],
  ['uhlomer', 'Úhloměr', 'Měření úhloměrem: dvě stupnice'],
  ['primky', 'Různoběžky', 'Vedlejší a vrcholové úhly'],
  ['rovnobezky', 'Rovnoběžky', 'Souhlasné a střídavé úhly'],
  ['hodiny', 'Hodiny', 'Úhel hodinových ručiček'],
];

export default function ModelUhly({ vychozi }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi ?? 'druhy');
  const nadpis = REZIMY.find((x) => x[0] === rezim)![2];
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{nadpis}</h3>
        </div>
        <div class="seg mu-hlseg" role="group" aria-label="Model">
          {REZIMY.map(([id, kratce]) => (
            <button key={id} type="button" aria-pressed={rezim === id} onClick={() => setRezim(id)}>
              {kratce}
            </button>
          ))}
        </div>
      </div>
      {rezim === 'druhy' && <Druhy />}
      {rezim === 'uhlomer' && <Uhlomer />}
      {rezim === 'primky' && <Primky />}
      {rezim === 'rovnobezky' && <Rovnobezky />}
      {rezim === 'hodiny' && <Hodiny />}
      <style>{`
        .mu-hlseg { max-width: 100%; flex-wrap: wrap; }
        @media (max-width: 640px) { .mu-hlseg { grid-auto-flow: row; grid-template-columns: 1fr 1fr 1fr; } .mu-volby.seg { display: grid; grid-auto-flow: row; grid-template-columns: 1fr 1fr; } }
        .mu-posuvnik { display: grid; grid-template-columns: auto 1fr auto; gap: 6px 10px; align-items: center; max-width: 440px; margin: 0 auto 10px; }
        .mu-posuvnik label { font-weight: 600; color: var(--ink-2); font-size: .9rem; }
        .mu-posuvnik input[type=range] { width: 100%; min-width: 0; }
        .mu-hodnota { font-weight: 700; font-variant-numeric: tabular-nums; min-width: 3.2em; text-align: right; }
        .mu-volby { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-bottom: 10px; }
        .mu-obrazek { max-width: 400px; margin: 0 auto; }
        .mu-obrazek svg { display: block; width: 100%; height: auto; }
        .mu-obrazek text { font-family: var(--font); }
        .mu-druhy { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 8px 0; padding: 0; list-style: none; }
        .mu-druhy li { padding: 3px 10px; border-radius: 999px; border: 1px solid var(--line); color: var(--ink-3); font-size: .9rem; }
        .mu-druhy li.mu-ted { background: var(--accent-soft); border-color: var(--accent); color: var(--ink); font-weight: 700; }
        .mu-rovnice { font-size: 1.05rem; text-align: center; overflow-x: auto; overflow-y: hidden; margin-top: 6px; }
        .mu-rovnice > * { display: block; margin: 4px 0; white-space: nowrap; }
        .mu-komentar { margin: 8px 0 0; color: var(--ink-2); text-align: center; }
      `}</style>
    </div>
  );
}

function Posuvnik({ id, popis, hodnota, min, max, krok = 1, onZmena, text }: { id: string; popis: string; hodnota: number; min: number; max: number; krok?: number; onZmena: (x: number) => void; text: string }) {
  return (
    <div class="mu-posuvnik">
      <label for={id}>{popis}</label>
      <input id={id} type="range" min={min} max={max} step={krok} value={hodnota} onInput={(e) => onZmena(Number((e.target as HTMLInputElement).value))} />
      <span class="mu-hodnota">{text}</span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Druhy úhlů: jeden úhel od 0° do 360°

const KOMENTAR: Record<string, string> = {
  nulový: 'Obě ramena splývají. Úhel neobsahuje žádné další body.',
  ostrý: 'Ostrý úhel je menší než pravý úhel.',
  pravý: 'Pravý úhel je polovina přímého úhlu. Značí se obloučkem s tečkou.',
  tupý: 'Tupý úhel je větší než pravý a menší než přímý.',
  přímý: 'Ramena jsou opačné polopřímky, dohromady tvoří přímku.',
  nekonvexní: 'Úhel je větší než přímý. Spojnice dvou jeho bodů nemusí ležet celá v úhlu.',
  plný: 'Celá otáčka. Ramena zase splývají, úhel je celá rovina.',
};

function Druhy() {
  const [a, setA] = useState(42);
  const D = druhUhlu(a * STUPEN);
  const V: [number, number] = [170, 112];
  const L = 86;
  const bod = (u: number, R: number): [number, number] => [V[0] + R * Math.cos((u * Math.PI) / 180), V[1] - R * Math.sin((u * Math.PI) / 180)];
  const B = bod(a, L);
  const R = a > 180 ? 24 : 32;
  const p2 = bod(a, R);
  const vypln = a >= 360 ? <circle cx={V[0]} cy={V[1]} r={R} class="ou-a-vypln" /> : a > 0 ? <path d={`M ${V[0]} ${V[1]} L ${V[0] + R} ${V[1]} A ${R} ${R} 0 ${a > 180 ? 1 : 0} 0 ${p2[0].toFixed(1)} ${p2[1].toFixed(1)} Z`} class="ou-a-vypln" /> : null;
  const tecka = bod(45, R * 0.45);
  const j = bod(a / 2, a > 180 ? 40 : 50);
  return (
    <>
      <Posuvnik id="mu-a" popis="Velikost α" hodnota={a} min={0} max={360} onZmena={setA} text={`${a}°`} />
      <div class="mu-obrazek obrazek-uhel">
        <svg viewBox="0 0 340 224" role="img" aria-label={`Úhel α měří ${a}°, je to ${D} úhel.`}>
          {vypln}
          {a > 0 && a < 360 && <path d={`M ${V[0] + R} ${V[1]} A ${R} ${R} 0 ${a > 180 ? 1 : 0} 0 ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`} class="ou-oblouk ou-a" fill="none" />}
          {a >= 360 && <circle cx={V[0]} cy={V[1]} r={R} class="ou-oblouk ou-a" fill="none" />}
          {a === 90 && <circle cx={tecka[0]} cy={tecka[1]} r="2.4" class="ou-tecka" />}
          <line x1={V[0]} y1={V[1]} x2={V[0] + L} y2={V[1]} class="ou-rameno" />
          <line x1={V[0]} y1={V[1]} x2={B[0].toFixed(1)} y2={B[1].toFixed(1)} class="ou-rameno ou-rameno-b" />
          <circle cx={V[0]} cy={V[1]} r="3" class="ou-bod" />
          {a > 0 && a < 360 && (
            <text x={j[0].toFixed(1)} y={(j[1] + 5).toFixed(1)} text-anchor="middle" class="ou-jmeno">
              α
            </text>
          )}
          <text x="170" y="218" text-anchor="middle" class="ou-popisek">
            α = {a}°
          </text>
        </svg>
      </div>
      <ul class="mu-druhy" aria-label="Druhy úhlů">
        {DRUHY.map((d) => (
          <li key={d} class={d === D ? 'mu-ted' : undefined}>
            {d}
          </li>
        ))}
      </ul>
      <p class="mu-komentar">
        <strong>{D[0].toUpperCase() + D.slice(1)} úhel.</strong> {KOMENTAR[D]}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// Úhloměr

function Uhlomer() {
  const [a, setA] = useState(54);
  const [odLeva, setOdLeva] = useState(false);
  return (
    <>
      <div class="mu-volby seg" role="group" aria-label="Rameno na nule">
        <button type="button" aria-pressed={!odLeva} onClick={() => setOdLeva(false)}>
          Rameno vpravo
        </button>
        <button type="button" aria-pressed={odLeva} onClick={() => setOdLeva(true)}>
          Rameno vlevo
        </button>
      </div>
      <Posuvnik id="mu-u" popis="Velikost úhlu" hodnota={a} min={0} max={180} onZmena={setA} text={`${a}°`} />
      <div class="mu-obrazek">
        <ObrazekUhel o={{ druh: 'uhlomer', velikost: a, odLeva }} />
      </div>
      <p class="mu-komentar">
        Rameno leží na nule {odLeva ? 'vlevo' : 'vpravo'}, tam začíná <strong>{odLeva ? 'vnější' : 'vnitřní'}</strong> stupnice. Na ní čteš <strong>{a}°</strong>. Na druhé stupnici je u ramene číslo {180 - a}.{' '}
        {a !== 90 && a > 0 && a < 180 && `Úhel je ${a < 90 ? 'ostrý, proto musí být menší' : 'tupý, proto musí být větší'} než 90°.`}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// Různoběžky

function Primky() {
  const [phi, setPhi] = useState(55);
  const [co, setCo] = useState<'vedlejsi' | 'vrcholove'>('vedlejsi');
  const b = 180 - phi;
  return (
    <>
      <div class="mu-volby seg" role="group" aria-label="Dvojice úhlů">
        <button type="button" aria-pressed={co === 'vedlejsi'} onClick={() => setCo('vedlejsi')}>
          Vedlejší
        </button>
        <button type="button" aria-pressed={co === 'vrcholove'} onClick={() => setCo('vrcholove')}>
          Vrcholové
        </button>
      </div>
      <Posuvnik id="mu-p" popis="Úhel α" hodnota={phi} min={20} max={160} onZmena={setPhi} text={`${phi}°`} />
      <div class="mu-obrazek">
        <ObrazekUhel o={{ druh: 'primky', phi, popisky: [`α = ${phi}°`, `β = ${b}°`, `γ = ${phi}°`, `δ = ${b}°`], zvyraznit: co === 'vedlejsi' ? [0, 1] : [0, 2] }} />
      </div>
      <div class="mu-rovnice">
        {co === 'vedlejsi' ? <Tex t={`\\alpha + \\beta = ${phi}^\\circ + ${b}^\\circ = 180^\\circ`} /> : <Tex t={`\\alpha = \\gamma = ${phi}^\\circ \\qquad \\beta = \\delta = ${b}^\\circ`} />}
      </div>
      <p class="mu-komentar">
        {co === 'vedlejsi'
          ? 'Vedlejší úhly mají společný vrchol a jedno rameno, zbylá ramena tvoří přímku. Dohromady dají přímý úhel 180°.'
          : 'Vrcholové úhly leží naproti sobě, jejich ramena jsou opačné polopřímky. Jsou vždy shodné.'}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// Rovnoběžky s příčkou

const DVOJICE: Record<Vztah, [number, number][]> = { souhlasny: [], stridavy: [], vedlejsi: [], vrcholovy: [] };
for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) {
  const v = vztah8(a as 0, b as 0);
  if (v) DVOJICE[v].push([a, b]);
}

function Rovnobezky() {
  const [phi, setPhi] = useState(62);
  const [co, setCo] = useState<Vztah>('souhlasny');
  const [i, setI] = useState(0);
  const seznam = DVOJICE[co];
  const [a, b] = seznam[i % seznam.length];
  const vel = (p: number) => (p % 2 === 0 ? phi : 180 - phi);
  const pop: (string | null)[] = Array(8).fill(null);
  pop[a] = `${vel(a)}°`;
  pop[b] = `${vel(b)}°`;
  const nazev = NAZEV_VZTAHU[co][1];
  return (
    <>
      <div class="mu-volby seg" role="group" aria-label="Dvojice úhlů">
        {(['souhlasny', 'stridavy', 'vedlejsi', 'vrcholovy'] as Vztah[]).map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={co === v}
            onClick={() => {
              setCo(v);
              setI(0);
            }}
          >
            {NAZEV_VZTAHU[v][1].split(' ')[0]}
          </button>
        ))}
      </div>
      <Posuvnik id="mu-r" popis="Sklon příčky" hodnota={phi} min={30} max={150} onZmena={setPhi} text={`${phi}°`} />
      <div class="mu-obrazek">
        <ObrazekUhel o={{ druh: 'rovnobezky', phi, popisky: pop, zvyraznit: [a, b] }} />
      </div>
      <div class="mu-volby">
        <button type="button" class="btn btn-ghost" onClick={() => setI(i + 1)}>
          Ukaž jinou dvojici ({(i % seznam.length) + 1} z {seznam.length})
        </button>
      </div>
      <p class="mu-komentar">
        {co === 'vedlejsi' ? (
          <>
            <strong>Vedlejší úhly</strong> mají dohromady {vel(a)}° + {vel(b)}° = 180°.
          </>
        ) : (
          <>
            <strong>{nazev[0].toUpperCase() + nazev.slice(1)}</strong> jsou shodné: oba měří {vel(a)}°.{' '}
            {co === 'souhlasny' && 'Leží u obou rovnoběžek na stejném místě.'}
            {co === 'stridavy' && 'Leží na opačných stranách příčky i svých rovnoběžek.'}
          </>
        )}{' '}
        Všechny úhly u rovnoběžek mají jen dvě velikosti: {phi}° a {180 - phi}°.
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// Hodiny

function Hodiny() {
  const [t, setT] = useState(3 * 60);
  const h = Math.floor(t / 60);
  const m = t % 60;
  const s = uhelRucicek(h, m);
  const hod = (h % 12) * 30 + m * 0.5;
  const min = m * 6;
  const cz = (x: number) => String(x).replace('.', '{,}');
  return (
    <>
      <Posuvnik id="mu-h" popis="Čas" hodnota={t} min={0} max={719} krok={5} onZmena={setT} text={`${h || 12}:${String(m).padStart(2, '0')}`} />
      <div class="mu-obrazek" style={{ maxWidth: '260px' }}>
        <ObrazekUhel o={{ druh: 'hodiny', h, m, uhel: true }} />
      </div>
      <div class="mu-rovnice">
        <Tex t={`\\text{minutová: } ${m} \\cdot 6^\\circ = ${min}^\\circ`} />
        <Tex t={`\\text{hodinová: } ${h % 12} \\cdot 30^\\circ + ${m} \\cdot 0{,}5^\\circ = ${cz(hod)}^\\circ`} />
        <Tex t={`\\text{úhel ručiček: } ${texU(s)}`} />
      </div>
      <p class="mu-komentar">
        Minutová ručička se otočí za minutu o 6°, hodinová o 0,5°. Ručičky svírají {textU(s)}, {druhUhlu(s)} úhel.
      </p>
    </>
  );
}
