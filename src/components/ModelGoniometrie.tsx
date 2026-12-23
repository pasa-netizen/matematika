import { useState } from 'preact/hooks';
import ObrazekGonio from './ObrazekGonio';
import Tex from './Tex';

/**
 * Interaktivní model k tématu 2.39. Režim „Strany“: ke zvolenému ostrému úhlu se obarví protilehlá
 * a přilehlá odvěsna a přepona, u druhého úhlu si odvěsny jména vymění. Režim „Poměry“: velikost
 * trojúhelníku se mění a poměry stran zůstávají, mění je jen úhel. Režim „0° až 90°“: trojúhelník
 * s přeponou 1, sinus je jeho výška a kosinus základna, tangens roste nad všechny meze.
 */

type Rezim = 'strany' | 'pomery' | 'prubeh';
const REZIMY: [Rezim, string, string][] = [
  ['strany', 'Strany', 'Která strana je která'],
  ['pomery', 'Poměry', 'Větší trojúhelník, stejné poměry'],
  ['prubeh', '0° až 90°', 'Jak se hodnoty mění s úhlem'],
];

const cz = (x: number, m = 2) => x.toFixed(m).replace('.', ',');
const rad = (d: number) => (d * Math.PI) / 180;
const f = (x: number) => x.toFixed(1);

function Posuvnik({ id, popis, text, hodnota, min, max, krok, onZmena }: { id: string; popis: string; text: string; hodnota: number; min: number; max: number; krok: number; onZmena: (x: number) => void }) {
  return (
    <div class="mgf-posuvnik">
      <label for={id}>
        {popis} <strong>{text}</strong>
      </label>
      <input id={id} type="range" min={min} max={max} step={krok} value={hodnota} onInput={(e) => onZmena(Number((e.target as HTMLInputElement).value))} />
    </div>
  );
}

export default function ModelGoniometrie({ vychozi }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi ?? 'strany');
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
      {rezim === 'strany' ? <Strany /> : rezim === 'pomery' ? <Pomery /> : <Prubeh />}
      <style>{`
        .mgf-posuvnik { max-width: 420px; margin: 4px auto 10px; }
        .mgf-posuvnik label { display: block; color: var(--ink-2); }
        .mgf-posuvnik input { width: 100%; accent-color: var(--accent); }
        .mgf-obrazek { max-width: 300px; margin: 0 auto; }
        .mgf-obrazek svg { display: block; width: 100%; height: auto; }
        .mgf-tab { width: 100%; max-width: 420px; margin: 8px auto 0; border-collapse: collapse; display: table; }
        .mgf-tab th, .mgf-tab td { padding: 6px; border-bottom: 1px solid var(--line); text-align: left; }
        .mgf-tab td:last-child { text-align: right; font-variant-numeric: tabular-nums; font-weight: 700; }
        .mgf-tlacitka { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin: 4px 0 8px; }
        .mgf-legenda { list-style: none; padding: 0; margin: 8px auto 0; max-width: 430px; }
        .mgf-legenda li { display: flex; align-items: center; gap: 8px; margin: 4px 0; }
        .mgf-barva { flex: 0 0 26px; height: 6px; border-radius: 3px; }
        .mgf-komentar { margin: 10px auto 0; max-width: 520px; text-align: center; color: var(--ink-2); }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------

const POLOHY = [0, 90, 200, 340];

function Strany() {
  const [beta, setBeta] = useState(false);
  const [i, setI] = useState(0);
  const [prot, pril] = beta ? ['b', 'a'] : ['a', 'b'];
  const u = beta ? 'β' : 'α';
  return (
    <>
      <div class="mgf-tlacitka">
        <div class="seg" role="group" aria-label="Úhel">
          <button type="button" aria-pressed={!beta} onClick={() => setBeta(false)}>
            úhel α
          </button>
          <button type="button" aria-pressed={beta} onClick={() => setBeta(true)}>
            úhel β
          </button>
        </div>
        <button type="button" class="btn" onClick={() => setI((i + 1) % POLOHY.length)}>
          Otočit
        </button>
      </div>
      {/* při úhlu β se trojúhelník jen jinak obarví, zůstává na místě */}
      <ObrazekGonio
        o={{
          druh: 'troj',
          alfa: beta ? 53 : 37,
          strany: { prot, pril, prep: 'c' },
          uhly: [u],
          vrcholy: beta ? 'BAC' : 'ABC',
          otoceni: POLOHY[i] + (beta ? 90 : 0),
          zrcadlo: beta,
          barvy: true,
        }}
      />
      <ul class="mgf-legenda" aria-live="polite">
        <li>
          <span class="mgf-barva" style={{ background: 'var(--frac-b)' }} /> <span><strong>{prot}</strong> je protilehlá odvěsna: leží naproti úhlu {u}</span>
        </li>
        <li>
          <span class="mgf-barva" style={{ background: 'var(--frac-a)' }} /> <span><strong>{pril}</strong> je přilehlá odvěsna: tvoří rameno úhlu {u}</span>
        </li>
        <li>
          <span class="mgf-barva" style={{ background: 'var(--frac-c)' }} /> <span><strong>c</strong> je přepona: leží naproti pravému úhlu</span>
        </li>
      </ul>
      <p class="mgf-komentar">Přepni úhel. Odvěsny si jména vymění, přepona zůstane stejná.</p>
    </>
  );
}

// ---------------------------------------------------------------------------

function Pomery() {
  const [u, setU] = useState(35);
  const [c, setC] = useState(8);
  const [a, b] = [c * Math.sin(rad(u)), c * Math.cos(rad(u))];
  const m = 21;
  const [x0, y0] = [34, 218];
  const X = x0 + b * m;
  const Y = y0 - a * m;
  const R = 26;
  const radky: [string, string, string, string][] = [
    ['\\sin \\alpha', 'protilehlá : přepona', `${cz(a)} : ${cz(c, 1)}`, cz(Math.sin(rad(u)), 3)],
    ['\\cos \\alpha', 'přilehlá : přepona', `${cz(b)} : ${cz(c, 1)}`, cz(Math.cos(rad(u)), 3)],
    ['\\tg \\alpha', 'protilehlá : přilehlá', `${cz(a)} : ${cz(b)}`, cz(Math.tan(rad(u)), 3)],
  ];
  return (
    <>
      <Posuvnik id="mgf-c" popis="Přepona" text={`${cz(c, 1)} cm`} hodnota={c} min={3} max={10} krok={0.5} onZmena={setC} />
      <Posuvnik id="mgf-u" popis="Úhel α =" text={`${u}°`} hodnota={u} min={15} max={75} krok={1} onZmena={setU} />
      <div class="mgf-obrazek obrazek-trojuhelnik">
        <svg viewBox="0 0 300 244" role="img" aria-label={`Pravoúhlý trojúhelník s úhlem ${u}°, přepona ${cz(c, 1)} cm, protilehlá odvěsna ${cz(a)} cm, přilehlá odvěsna ${cz(b)} cm.`}>
          <polygon points={`${x0},${y0} ${f(X)},${y0} ${f(X)},${f(Y)}`} class="og-plocha" />
          <path d={`M ${x0 + R} ${y0} A ${R} ${R} 0 0 0 ${f(x0 + R * Math.cos(rad(u)))} ${f(y0 - R * Math.sin(rad(u)))}`} class="og-uhel" />
          <path d={`M ${f(X - 10)} ${y0} v -10 h 10`} class="og-pravy" />
          <line x1={x0} y1={y0} x2={f(X)} y2={y0} class="og-strana og-pril" />
          <line x1={f(X)} y1={y0} x2={f(X)} y2={f(Y)} class="og-strana og-prot" />
          <line x1={x0} y1={y0} x2={f(X)} y2={f(Y)} class="og-strana og-prep" />
          <text x={f((x0 + X) / 2)} y={y0 + 18} text-anchor="middle" class="otr-popisek">{cz(b)} cm</text>
          <text x={f(X + 6)} y={f((y0 + Y) / 2 + 5)} class="otr-popisek">{cz(a)} cm</text>
          <text x={f((x0 + X) / 2 - 8)} y={f((y0 + Y) / 2 - 6)} text-anchor="end" class="otr-popisek">{cz(c, 1)} cm</text>
        </svg>
      </div>
      <table class="mgf-tab" aria-live="polite">
        <tbody>
          {radky.map(([t, n, p, h]) => (
            <tr key={t}>
              <th scope="row">
                <Tex t={t} />
              </th>
              <td>
                {n}
                <br />
                {p}
              </td>
              <td>{h}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p class="mgf-komentar">Měň přeponu: strany se prodlužují, ale výsledky vpravo zůstávají. Teprve když změníš úhel, změní se i poměry. Délky stran jsou zaokrouhlené.</p>
    </>
  );
}

// ---------------------------------------------------------------------------

function Prubeh() {
  const [u, setU] = useState(30);
  const [s, c] = [Math.sin(rad(u)), Math.cos(rad(u))];
  const R = 190;
  const [x0, y0] = [22, 212];
  const [X, Y] = [x0 + c * R, y0 - s * R];
  const kraj = u === 0 || u === 90;
  return (
    <>
      <Posuvnik id="mgf-p" popis="Úhel α =" text={`${u}°`} hodnota={u} min={0} max={90} krok={1} onZmena={setU} />
      <div class="mgf-obrazek obrazek-trojuhelnik">
        <svg viewBox="0 0 270 240" role="img" aria-label={`Trojúhelník s přeponou 1 a úhlem ${u}°. Výška, tedy sinus, je ${cz(s)}, základna, tedy kosinus, je ${cz(c)}.`}>
          <path d={`M ${x0 + R} ${y0} A ${R} ${R} 0 0 0 ${x0} ${y0 - R}`} class="og-pomocna" />
          <line x1={x0} y1={y0} x2={x0 + R + 12} y2={y0} class="opd-zeme" />
          <line x1={x0} y1={y0} x2={x0} y2={y0 - R - 12} class="opd-zeme" />
          {!kraj && <polygon points={`${x0},${y0} ${f(X)},${y0} ${f(X)},${f(Y)}`} class="og-plocha" />}
          <line x1={x0} y1={y0} x2={f(X)} y2={y0} class="og-strana og-pril" />
          <line x1={f(X)} y1={y0} x2={f(X)} y2={f(Y)} class="og-strana og-prot" />
          <line x1={x0} y1={y0} x2={f(X)} y2={f(Y)} class="og-strana og-prep" />
          {u > 14 && u < 78 && <text x={f((x0 + X) / 2 - 7)} y={f((y0 + Y) / 2 - 5)} text-anchor="end" class="otr-popisek">1</text>}
          {u > 6 && <text x={f(X + 6)} y={f((y0 + Y) / 2 + 5)} class="otr-popisek">{cz(s)}</text>}
          {u < 78 && <text x={f((x0 + X) / 2)} y={y0 + 19} text-anchor="middle" class="otr-popisek">{cz(c)}</text>}
        </svg>
      </div>
      <table class="mgf-tab" aria-live="polite">
        <tbody>
          <tr>
            <th scope="row"><Tex t="\sin \alpha" /></th>
            <td>svislá odvěsna</td>
            <td>{cz(s, 3)}</td>
          </tr>
          <tr>
            <th scope="row"><Tex t="\cos \alpha" /></th>
            <td>vodorovná odvěsna</td>
            <td>{cz(c, 3)}</td>
          </tr>
          <tr>
            <th scope="row"><Tex t="\tg \alpha" /></th>
            <td>svislá : vodorovná</td>
            <td>{u === 90 ? 'neexistuje' : cz(Math.tan(rad(u)), 3)}</td>
          </tr>
        </tbody>
      </table>
      <p class="mgf-komentar">
        {u === 0
          ? 'Při 0° se trojúhelník zploští do vodorovné úsečky.'
          : u === 90
            ? 'Při 90° je vodorovná odvěsna nulová a nulou se dělit nedá, proto tangens 90° neexistuje.'
            : u === 45
              ? 'Při 45° jsou obě odvěsny stejně dlouhé: sinus se rovná kosinu a tangens je 1.'
              : 'Když úhel roste, sinus a tangens se zvětšují a kosinus se zmenšuje. Sinus ani kosinus ostrého úhlu nepřekročí 1, tangens ano.'}
      </p>
    </>
  );
}
