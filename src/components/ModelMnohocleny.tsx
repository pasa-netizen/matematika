import { useState } from 'preact/hooks';
import Tex from './Tex';
import TextSMat from './TextSMat';
import Stepper from './Stepper';
import { Legenda, ObdelnikDlazdic, SkupinaDlazdic } from './Dlazdice';
import { dvojclenText, kratMn, mn, texMn, trojclenText, upravPostup, type Dvojclen, type Trojclen } from '../lib/mnohocleny';

type Rezim = 'scitani' | 'nasobeni' | 'deleni';

const NAZVY: Record<Rezim, string> = {
  scitani: 'Sčítání a odčítání mnohočlenů z dlaždic',
  nasobeni: 'Násobení: obdélník z dlaždic',
  deleni: 'Dělení jednočlenem: známý obsah a jedna strana',
};

/**
 * Interaktivní model k tématu 2.50 s algebraickými dlaždicemi (RVP ZV9-017, Na začátku a Na cestě:
 * „pomocí vizualizace“). Podle Konrádové (2020) a Kuchaříkové (2022): sčítání = dát dlaždice
 * dohromady, zelená a červená stejného tvaru se vynulují; odčítání = přičíst opačný mnohočlen
 * (otočit dlaždice); násobení = obdélník, jehož strany jsou násobené mnohočleny; dělení = obdélník
 * se známým obsahem a jednou stranou, druhá strana je podíl.
 */
export default function ModelMnohocleny({ vychozi = 'scitani' }: { vychozi?: Rezim }) {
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
              ['scitani', 'Sčítání'],
              ['nasobeni', 'Násobení'],
              ['deleni', 'Dělení'],
            ] as [Rezim, string][]
          ).map(([k, t]) => (
            <button key={k} type="button" aria-pressed={rezim === k} onClick={() => setRezim(k)}>
              {t}
            </button>
          ))}
        </div>
      </div>
      {rezim === 'scitani' ? <ModelScitani /> : rezim === 'nasobeni' ? <ModelNasobeni /> : <ModelDeleni />}
      <Legenda />
      <style>{`
        .mm-nastaveni { display: flex; flex-wrap: wrap; gap: 10px 18px; justify-content: center; margin: 4px 0 10px; }
        .mm-mn { display: grid; grid-template-columns: auto auto; gap: 4px 8px; align-items: center; }
        .mm-mn .mm-nadpis { grid-column: 1 / -1; font-weight: 700; color: var(--ink-2); font-size: .9rem; text-align: center; }
        .mm-mn label, .mm-stitek { font-size: .85rem; color: var(--ink-2); text-align: right; }
        .mm-op { display: flex; flex-direction: column; align-items: center; gap: 4px; }
        .mm-op .seg button { min-width: 44px; }
        .mm-radek { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px 14px; margin: 8px 0; }
        .mm-znak { font-size: 1.6rem; font-weight: 700; color: var(--ink-2); }
        .mm-vypocet { text-align: center; margin: 6px 0; overflow-x: auto; overflow-y: hidden; }
        .mm-komentar { margin: 8px 0 0; color: var(--ink-2); }
        .mm-volby { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 4px 0 10px; }
        .mm-chip { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; }
        .mm-chip[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); font-weight: 700; }
        .mm-krok { font-weight: 700; color: var(--ink-2); font-size: .9rem; text-align: center; margin: 10px 0 0; }
      `}</style>
    </div>
  );
}

const zn = (n: number) => (n < 0 ? `−${-n}` : String(n));

function NastaveniTrojclenu({ t, setT, nadpis, id }: { t: Trojclen; setT: (t: Trojclen) => void; nadpis: string; id: string }) {
  return (
    <div class="mm-mn" role="group" aria-label={nadpis}>
      <div class="mm-nadpis">{nadpis}</div>
      <span class="mm-stitek" id={`${id}-a`}>
        <Tex t="x^2" />
      </span>
      <Stepper hodnota={t.a} min={-3} max={3} onZmena={(a) => setT({ ...t, a })} popis={`${nadpis}: počet velkých čtverců x²`} format={zn} />
      <span class="mm-stitek">
        <Tex t="x" />
      </span>
      <Stepper hodnota={t.b} min={-4} max={4} onZmena={(b) => setT({ ...t, b })} popis={`${nadpis}: počet obdélníků x`} format={zn} />
      <span class="mm-stitek">
        <Tex t="1" />
      </span>
      <Stepper hodnota={t.c} min={-5} max={5} onZmena={(c) => setT({ ...t, c })} popis={`${nadpis}: počet malých čtverců 1`} format={zn} />
    </div>
  );
}

function ModelScitani() {
  const [A, setA] = useState<Trojclen>({ a: 1, b: 2, c: -3 });
  const [B, setB] = useState<Trojclen>({ a: 2, b: -3, c: 5 });
  const [op, setOp] = useState<'+' | '-'>('+');
  const B2 = op === '-' ? { a: -B.a, b: -B.b, c: -B.c } : B;
  const soucet = { a: A.a + B2.a, b: A.b + B2.b, c: A.c + B2.c };
  // nulové páry: kolik dlaždic každého tvaru se vynulovalo (dvojice)
  const pary = (x: number, y: number) => (Math.sign(x) * Math.sign(y) < 0 ? Math.min(Math.abs(x), Math.abs(y)) : 0);
  const nuly = { a: 2 * pary(A.a, B2.a), b: 2 * pary(A.b, B2.b), c: 2 * pary(A.c, B2.c) };
  const celkemPar = (nuly.a + nuly.b + nuly.c) / 2;
  const zapis = `(${trojclenText(A)}) ${op} (${trojclenText(B)})`;
  const r = upravPostup(zapis);
  return (
    <>
      <div class="mm-nastaveni">
        <NastaveniTrojclenu t={A} setT={setA} nadpis="První mnohočlen" id="mma" />
        <div class="mm-op">
          <span class="mm-stitek">Operace</span>
          <div class="seg" role="group" aria-label="Operace">
            <button type="button" aria-pressed={op === '+'} onClick={() => setOp('+')}>
              +
            </button>
            <button type="button" aria-pressed={op === '-'} onClick={() => setOp('-')}>
              −
            </button>
          </div>
        </div>
        <NastaveniTrojclenu t={B} setT={setB} nadpis="Druhý mnohočlen" id="mmb" />
      </div>
      <div class="mm-radek">
        <SkupinaDlazdic t={A} popisek />
        <span class="mm-znak">{op === '-' ? '−' : '+'}</span>
        <SkupinaDlazdic t={B} popisek />
      </div>
      {op === '-' && (
        <>
          <p class="mm-krok">Odečíst = přičíst opačný mnohočlen: druhý mnohočlen otoč na opačnou barvu</p>
          <div class="mm-radek">
            <SkupinaDlazdic t={A} popisek />
            <span class="mm-znak">+</span>
            <SkupinaDlazdic t={B2} popisek />
          </div>
        </>
      )}
      <p class="mm-krok">Dlaždice dohromady, stejné tvary k sobě. Přerušovaně jsou vynulované páry.</p>
      <div class="mm-radek">
        <SkupinaDlazdic t={soucet} nuly={nuly} popisek />
      </div>
      <div class="mm-vypocet" aria-live="polite">
        <Tex t={r.zaverTex} blok />
      </div>
      <p class="mm-komentar">
        {celkemPar
          ? `${celkemPar === 1 ? 'Vynuloval se jeden pár' : celkemPar < 5 ? `Vynulovaly se ${celkemPar} páry` : `Vynulovalo se ${celkemPar} párů`}: zelená a červená dlaždice stejného tvaru dají dohromady nulu.`
          : 'Žádná dvojice zelené a červené dlaždice stejného tvaru tu není, nic se nevynulovalo.'}{' '}
        Sčítají se jen dlaždice stejného tvaru, tedy podobné členy: velké čtverce s velkými čtverci, obdélníky s obdélníky.
      </p>
    </>
  );
}

function NastaveniStrany({ d, setD, nadpis }: { d: Dvojclen; setD: (d: Dvojclen) => void; nadpis: string }) {
  return (
    <div class="mm-mn" role="group" aria-label={nadpis}>
      <div class="mm-nadpis">{nadpis}</div>
      <span class="mm-stitek">
        <Tex t="x" />
      </span>
      <Stepper hodnota={d.x} min={0} max={2} onZmena={(x) => setD({ x, c: x === 0 && d.c === 0 ? 1 : d.c })} popis={`${nadpis}: počet dílů x`} format={zn} />
      <span class="mm-stitek">
        <Tex t="1" />
      </span>
      <Stepper hodnota={d.c} min={-3} max={3} onZmena={(c) => setD({ x: d.x === 0 && c === 0 ? 1 : d.x, c })} popis={`${nadpis}: počet dílů 1`} format={zn} />
    </div>
  );
}

function ModelNasobeni() {
  const [radek, setRadek] = useState<Dvojclen>({ x: 1, c: 2 });
  const [sloupec, setSloupec] = useState<Dvojclen>({ x: 1, c: -1 });
  const zapis = `(${dvojclenText(radek)})(${dvojclenText(sloupec)})`;
  const r = upravPostup(zapis);
  const zaporne = (radek.x < 0 || radek.c < 0 ? 1 : 0) + (sloupec.c < 0 ? 1 : 0);
  return (
    <>
      <div class="mm-nastaveni">
        <NastaveniStrany d={radek} setD={setRadek} nadpis="Svislá strana" />
        <NastaveniStrany d={sloupec} setD={setSloupec} nadpis="Vodorovná strana" />
      </div>
      <div class="mm-radek">
        <ObdelnikDlazdic radek={radek} sloupec={sloupec} popisky />
      </div>
      <div class="mm-vypocet" aria-live="polite">
        {r.kroky
          .filter((k) => k.latex)
          .map((k, i) => (
            <Tex key={i} t={k.latex!} blok />
          ))}
      </div>
      <p class="mm-komentar">
        <TextSMat
          text={`Každá dlaždice uvnitř je součin jednoho dílu svislé strany a jednoho dílu vodorovné: $x \\cdot x = x^2$, $x \\cdot 1 = x$, $1 \\cdot 1 = 1$. Tak vznikne „každý člen s každým“. ${zaporne ? 'Záporný díl strany obrátí barvu celého svého řádku nebo sloupce. Dva záporné díly dají kladnou dlaždici: $(-1) \\cdot (-1) = 1$.' : 'Zkus nastavit u strany záporné číslo: co se stane s barvami?'}`}
        />
      </p>
    </>
  );
}

const DELENI: { radek: Dvojclen; sloupec: Dvojclen }[] = [
  { radek: { x: 2, c: 0 }, sloupec: { x: 1, c: 3 } },
  { radek: { x: 1, c: 0 }, sloupec: { x: 1, c: -2 } },
  { radek: { x: 0, c: 3 }, sloupec: { x: 1, c: 2 } },
  { radek: { x: 2, c: 0 }, sloupec: { x: 2, c: -1 } },
  { radek: { x: 1, c: 0 }, sloupec: { x: 2, c: 3 } },
];

function ModelDeleni() {
  const [i, setI] = useState(0);
  const [ukaz, setUkaz] = useState(false);
  const { radek, sloupec } = DELENI[i];
  const delitel = dvojclenText(radek);
  const delenec = texMn(kratMn(mn(delitel), mn(dvojclenText(sloupec))));
  const zapis = `(${delenec.replace(/\^\{(\d)\}/g, '^$1')}) : ${delitel}`;
  const r = upravPostup(zapis);
  return (
    <>
      <div class="mm-volby" role="group" aria-label="Příklad">
        {DELENI.map((d, j) => {
          const dt = dvojclenText(d.radek);
          const t = texMn(kratMn(mn(dt), mn(dvojclenText(d.sloupec))));
          return (
            <button
              key={j}
              type="button"
              class="chip mm-chip"
              aria-pressed={i === j}
              onClick={() => {
                setI(j);
                setUkaz(false);
              }}
            >
              <Tex t={`(${t}) : ${dt === 'x' ? 'x' : dt}`} />
            </button>
          );
        })}
      </div>
      <p class="mm-komentar">
        <TextSMat text={`Dělenec $${delenec}$ je obsah obdélníku. Jedna strana je dělitel $${delitel}$. Druhá strana je podíl: najdi ji, aby obdélník vyšel přesně.`} />
      </p>
      <div class="mm-radek">
        <ObdelnikDlazdic radek={radek} sloupec={sloupec} skryj={!ukaz} popisky />
      </div>
      <div style="text-align:center">
        <button type="button" class="btn btn-primary" onClick={() => setUkaz(!ukaz)}>
          {ukaz ? 'Skrýt druhou stranu' : 'Ukázat druhou stranu'}
        </button>
      </div>
      {ukaz && (
        <div class="mm-vypocet" aria-live="polite">
          <Tex t={r.kroky.find((k) => k.latex)?.latex ?? r.zaverTex} blok />
          <p class="mm-komentar">
            <TextSMat text={`Druhá strana je $${dvojclenText(sloupec).replace(/\^2/g, '^{2}')}$. Zkouška: $${delitel} \\cdot (${dvojclenText(sloupec)})$ dá zase dělenec.`} />
          </p>
        </div>
      )}
    </>
  );
}
