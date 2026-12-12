import { useState } from 'preact/hooks';
import Tex from './Tex';
import TextSMat from './TextSMat';
import Stepper from './Stepper';
import { Legenda, ObdelnikDlazdic } from './Dlazdice';
import { type Dvojclen } from '../lib/mnohocleny';
import { vytkniPostup, vzorecPostup } from '../lib/rozklad';

type Rezim = 'vytykani' | 'ctverec' | 'rozdil';

const NAZVY: Record<Rezim, string> = {
  vytykani: 'Vytýkání: poskládej obdélník',
  ctverec: 'Druhá mocnina dvojčlenu: čtverec z dlaždic',
  rozdil: 'Rozdíl druhých mocnin',
};

/**
 * Interaktivní model k tématu 2.51 (RVP ZV9-017, Na cestě: „rozkladem a vytýkáním pomocí vizualizace“).
 * Vytýkání: dlaždice mnohočlenu se skládají do obdélníku, svislá strana je vytknutý činitel
 * (Konrádová 2020: 2x² + 6x = 2x(x + 3); Kuchaříková 2022: 4X + 2 jako 1 · (4X + 2) nebo 2 · (2X + 1)).
 * Čtverec (x ± b)²: uvnitř jsou dva obdélníky, proto 2ab (Kuchaříková: (x + 2)² ≠ x² + 2²).
 * Rozdíl druhých mocnin: (x + b)(x − b) z dlaždic s nulovými páry (Konrádová) a důkaz rozstřižením
 * čtverce a² bez čtverce b² (Wikipedie, Difference of two squares; Bílek 2014 o učebnici).
 */
export default function ModelRozklad({ vychozi = 'vytykani' }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi);
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{NAZVY[rezim]}</h3>
        </div>
        <div class="seg" role="group" aria-label="Model">
          {(
            [
              ['vytykani', 'Vytýkání'],
              ['ctverec', '(a ± b)²'],
              ['rozdil', 'a² − b²'],
            ] as [Rezim, string][]
          ).map(([k, t]) => (
            <button key={k} type="button" aria-pressed={rezim === k} onClick={() => setRezim(k)}>
              {t}
            </button>
          ))}
        </div>
      </div>
      {rezim === 'vytykani' ? <ModelVytykani /> : rezim === 'ctverec' ? <ModelCtverec /> : <ModelRozdil />}
      <style>{`
        .mr-volby { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 4px 0 10px; }
        .mr-chip { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; }
        .mr-chip[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); font-weight: 700; }
        .mr-stitek { font-size: .9rem; font-weight: 700; color: var(--ink-2); text-align: center; margin: 8px 0 4px; }
        .mr-radek { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px 14px; margin: 8px 0; }
        .mr-vypocet { text-align: center; margin: 6px 0; overflow-x: auto; overflow-y: hidden; }
        .mr-komentar { margin: 8px 0 0; color: var(--ink-2); }
        .mr-nejde { text-align: center; padding: 18px 8px; border: 1px dashed var(--line-strong); border-radius: var(--radius-sm); color: var(--ink-2); margin: 8px 0; }
        .mr-nastaveni { display: flex; flex-wrap: wrap; gap: 10px 18px; justify-content: center; align-items: center; margin: 4px 0 10px; }
        .mr-geo { display: block; margin: 8px auto; max-width: 100%; height: auto; }
        .mr-dil { transition: transform .7s ease; }
        @media (prefers-reduced-motion: reduce) { .mr-dil { transition: none; } }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Vytýkání

interface MnohoclenV {
  /** ax² + bx + c, kde je buď a = 0, nebo c = 0 (strany obdélníku jsou dvojčleny) */
  a: number;
  b: number;
  c: number;
  zapis: string;
}

const MNOHOCLENY: MnohoclenV[] = [
  { a: 2, b: 6, c: 0, zapis: '2x^2 + 6x' },
  { a: 0, b: 4, c: 2, zapis: '4x + 2' },
  { a: 0, b: 3, c: 9, zapis: '3x + 9' },
  { a: 1, b: 3, c: 0, zapis: 'x^2 + 3x' },
  { a: 0, b: 6, c: 4, zapis: '6x + 4' },
  { a: 4, b: 6, c: 0, zapis: '4x^2 + 6x' },
];

const nsd = (a: number, b: number): number => (b ? nsd(b, a % b) : Math.abs(a));

function ModelVytykani() {
  const [i, setI] = useState(0);
  const [k, setK] = useState(1);
  const m = MNOHOCLENY[i];
  const kvadr = m.a > 0;
  const g = kvadr ? nsd(m.a, m.b) : nsd(m.b, m.c);
  const jde = (kvadr ? m.a % k === 0 && m.b % k === 0 : m.b % k === 0 && m.c % k === 0);
  const radek: Dvojclen = kvadr ? { x: k, c: 0 } : { x: 0, c: k };
  const sloupec: Dvojclen = kvadr ? { x: m.a / k, c: m.b / k } : { x: m.b / k, c: m.c / k };
  const strana = kvadr ? (k === 1 ? 'x' : `${k}x`) : String(k);
  const druha = kvadr ? `${m.a / k === 1 ? '' : m.a / k}x + ${m.b / k}` : `${m.b / k === 1 ? '' : m.b / k}x + ${m.c / k}`;
  const nejvetsi = vytkniPostup(m.zapis, false).vysTex;
  const nejvetsiStrana = kvadr ? (g === 1 ? 'x' : `${g}x`) : String(g);
  return (
    <>
      <p class="mr-stitek">Mnohočlen</p>
      <div class="mr-volby" role="group" aria-label="Mnohočlen">
        {MNOHOCLENY.map((x, j) => (
          <button
            key={x.zapis}
            type="button"
            class="chip mr-chip"
            aria-pressed={i === j}
            onClick={() => {
              setI(j);
              setK(1);
            }}
          >
            <Tex t={x.zapis.replace(/\^2/g, '^{2}')} />
          </button>
        ))}
      </div>
      <p class="mr-stitek">Svislá strana obdélníku</p>
      <div class="mr-volby" role="group" aria-label="Svislá strana obdélníku">
        {[1, 2, 3, 4].map((x) => (
          <button key={x} type="button" class="chip mr-chip" aria-pressed={k === x} onClick={() => setK(x)}>
            <Tex t={kvadr ? (x === 1 ? 'x' : `${x}x`) : String(x)} />
          </button>
        ))}
      </div>
      {jde ? (
        <>
          <div class="mr-radek">
            <ObdelnikDlazdic radek={radek} sloupec={sloupec} popisky />
          </div>
          <div class="mr-vypocet" aria-live="polite">
            <Tex t={`${m.zapis.replace(/\^2/g, '^{2}')} = ${strana === '1' ? '1 \\cdot ' : strana}(${druha})`} blok />
          </div>
          <p class="mr-komentar">
            <TextSMat
              text={
                k === g
                  ? `Tohle je největší svislá strana, se kterou obdélník vyjde: vytkl/a jsi všechno, co mají členy společné. Rozklad je $${m.zapis.replace(/\^2/g, '^{2}')} = ${nejvetsi}$.`
                  : k === 1 && !kvadr
                    ? `S jednou řadou obdélník vyjde vždycky: to je jen $1 \\cdot (${m.zapis})$, nic jsi nevytkl/a. Zkus víc řad.`
                    : `Obdélník vyšel, ale jde to i s větší svislou stranou $${nejvetsiStrana}$. Vytkni co nejvíc.`
              }
            />
          </p>
        </>
      ) : (
        <div class="mr-nejde" aria-live="polite">
          <TextSMat text={`Se svislou stranou $${strana}$ obdélník nesložíš: ${kvadr ? `${m.a} ${m.a === 1 ? 'velký čtverec' : m.a < 5 ? 'velké čtverce' : 'velkých čtverců'} a ${m.b} obdélníků` : `${m.b} obdélníků a ${m.c} malých čtverců`} nejde rozdělit do ${k} stejných řad. Číslo ${k} nedělí všechny koeficienty.`} />
        </div>
      )}
      <Legenda />
    </>
  );
}

// ---------------------------------------------------------------------------
// Čtverec (x ± b)²

const zn = (n: number) => (n < 0 ? `−${-n}` : String(n));

function ModelCtverec() {
  const [b, setB] = useState(2);
  const strana: Dvojclen = { x: 1, c: b };
  const r = vzorecPostup(`(x ${b < 0 ? '-' : '+'} ${Math.abs(b)})^2`);
  const B = Math.abs(b);
  return (
    <>
      <div class="mr-nastaveni">
        <span class="mr-stitek">Strana čtverce: <Tex t={`x ${b < 0 ? '-' : '+'} ${B}`} /></span>
        <Stepper hodnota={b} min={-3} max={3} onZmena={(v) => setB(v === 0 ? (b > 0 ? -1 : 1) : v)} popis="Číslo ve straně čtverce" format={zn} />
      </div>
      <div class="mr-radek">
        <ObdelnikDlazdic radek={strana} sloupec={strana} popisky />
      </div>
      <div class="mr-vypocet" aria-live="polite">
        <Tex t={r.kroky[0].latex!} blok />
        <Tex t={r.zaverTex} blok />
      </div>
      <p class="mr-komentar">
        <TextSMat
          text={`Ve čtverci je velký čtverec $x^2$, ${B * B} ${B * B === 1 ? 'malý čtverec' : B * B < 5 ? 'malé čtverce' : 'malých čtverců'} ($${B}^2 = ${B * B}$) a navíc dva pruhy po ${B} ${B === 1 ? 'obdélníku' : 'obdélnících'}: jeden vodorovný a jeden svislý. Proto je ve vzorci prostřední člen $2ab = 2 \\cdot x \\cdot ${B} = ${2 * B}x$. Kdo napíše jen $x^2 + ${B * B}$, zapomene na oba pruhy.${b < 0 ? ` U rozdílu jsou obdélníky záporné (červené), ale malé čtverce kladné: $(-${B}) \\cdot (-${B}) = ${B * B}$.` : ''}`}
        />
      </p>
      <Legenda />
    </>
  );
}

// ---------------------------------------------------------------------------
// Rozdíl druhých mocnin

function ModelRozdil() {
  const [b, setB] = useState(2);
  const [presun, setPresun] = useState(false);
  const r = vzorecPostup(`(x + ${b})(x - ${b})`);
  // geometrický důkaz: a = 9, b = 4 dílků
  const u = 15;
  const A = 9;
  const Bg = 4;
  const ox = 22;
  const oy = 22;
  const dil = presun ? `translate(${ox + (A + Bg) * u}px, ${oy}px) rotate(90deg)` : `translate(${ox}px, ${oy + (A - Bg) * u}px)`;
  return (
    <>
      <p class="mr-stitek">Z dlaždic: obdélník se stranami x + b a x − b</p>
      <div class="mr-nastaveni">
        <span class="mr-stitek">
          <Tex t="b =" />
        </span>
        <Stepper hodnota={b} min={1} max={3} onZmena={setB} popis="Číslo b" />
      </div>
      <div class="mr-radek">
        <ObdelnikDlazdic radek={{ x: 1, c: b }} sloupec={{ x: 1, c: -b }} popisky />
      </div>
      <div class="mr-vypocet" aria-live="polite">
        <Tex t={r.zaverTex} blok />
      </div>
      <p class="mr-komentar">
        <TextSMat text={`Uvnitř obdélníku je $x^2$, ${b} ${b === 1 ? 'kladný obdélník' : b < 5 ? 'kladné obdélníky' : 'kladných obdélníků'} $x$, ${b} ${b === 1 ? 'záporný' : 'záporné'} a ${b * b} ${b * b === 1 ? 'záporný malý čtverec' : b * b < 5 ? 'záporné malé čtverce' : 'záporných malých čtverců'}. Kladné a záporné obdélníky tvoří nulové páry a vynulují se. Zbude jen $x^2 - ${b * b}$. Naopak: když chceš rozložit $x^2 - ${b * b}$, přidej k dlaždicím nulové páry obdélníků a poskládej obdélník.`} />
      </p>
      <Legenda />
      <p class="mr-stitek">Obecně: čtverec a² bez čtverce b²</p>
      <svg class="mr-geo" viewBox={`0 0 ${ox + (A + Bg) * u + 48} ${oy + A * u + 26}`} width={ox + (A + Bg) * u + 48} role="img" aria-label={presun ? 'Útvar po přesunutí dílu je obdélník se stranami a + b a a − b.' : 'Čtverec o straně a, ze kterého je vyříznutý čtverec o straně b. Zbylý útvar je složený ze dvou obdélníků.'}>
        {/* horní obdélník a × (a − b) */}
        <rect x={ox} y={oy} width={A * u} height={(A - Bg) * u} fill="var(--frac-a-soft)" stroke="var(--frac-a)" stroke-width={2} />
        {/* vyříznutý čtverec b × b */}
        {!presun && <rect x={ox + (A - Bg) * u} y={oy + (A - Bg) * u} width={Bg * u} height={Bg * u} fill="none" stroke="var(--ink-3)" stroke-dasharray="4 4" />}
        {/* přesouvaný díl (a − b) × b */}
        <g class="mr-dil" style={{ transform: dil, transformOrigin: '0 0' }}>
          <rect x={0} y={0} width={(A - Bg) * u} height={Bg * u} fill="var(--frac-b-soft)" stroke="var(--frac-b)" stroke-width={2} />
        </g>
        {/* popisky */}
        {!presun && (
          <>
            <text x={ox + (A * u) / 2} y={oy - 7} text-anchor="middle" font-size="13" fill="var(--ink)">a</text>
            <text x={ox - 6} y={oy + (A * u) / 2} text-anchor="end" font-size="13" fill="var(--ink)">a</text>
            <text x={ox + (A - Bg / 2) * u} y={oy + (A - Bg / 2) * u + 4} text-anchor="middle" font-size="13" fill="var(--ink-2)">b²</text>
            <text x={ox + ((A - Bg) * u) / 2} y={oy + A * u + 16} text-anchor="middle" font-size="13" fill="var(--ink)">a − b</text>
          </>
        )}
        {presun && (
          <>
            <text x={ox + ((A + Bg) * u) / 2} y={oy + (A - Bg) * u + 18} text-anchor="middle" font-size="13" fill="var(--ink)">a + b</text>
            <text x={ox + (A + Bg) * u + 6} y={oy + ((A - Bg) * u) / 2 + 4} font-size="13" fill="var(--ink)">a − b</text>
          </>
        )}
      </svg>
      <div style="text-align:center">
        <button type="button" class="btn btn-primary" onClick={() => setPresun(!presun)}>
          {presun ? 'Vrátit díl zpátky' : 'Přesunout díl'}
        </button>
      </div>
      <p class="mr-komentar">
        <TextSMat
          text={
            presun
              ? 'Spodní díl se otočil a přesunul vedle horního. Vznikl obdélník se stranami $a + b$ a $a - b$. Obsah se přesunutím nezměnil, a tak $a^2 - b^2 = (a + b)(a - b)$.'
              : 'Ze čtverce o straně $a$ je vyříznutý čtverec o straně $b$. Zbylý útvar má obsah $a^2 - b^2$ a skládá se ze dvou obdélníků. Přesuň spodní díl.'
          }
        />
      </p>
    </>
  );
}
