import { useState } from 'preact/hooks';
import Diagram from './Diagram';
import Tex from './Tex';
import { osaOdNuly } from '../lib/grafy';
import { r, strR, texR, textR } from '../lib/mocniny-deseti';
import { halere, LISTEK, slozeneRoky, smenaPostup, tabulkaListku, texKc, textKc } from '../lib/finance';

/**
 * Interaktivní model k tématu 2.48. Režim „Vklad“: celkový úrok po letech při jednoduchém a složeném
 * úročení. Režim „Inflace“: kolik dnešních korun mají po letech peníze uložené doma v obálce. Režim
 * „Směna“: nákup a prodej cizí měny podle skutečného kurzovního lístku ČNB.
 */
type Rezim = 'vklad' | 'inflace' | 'smena';
const REZIMY: [Rezim, string, string][] = [
  ['vklad', 'Vklad', 'Jak roste úrok'],
  ['inflace', 'Inflace', 'Co udělá inflace s penězi v obálce'],
  ['smena', 'Směna', 'Nákup a prodej cizí měny'],
];

function Posuvnik({ id, popis, text, hodnota, min, max, krok, onZmena }: { id: string; popis: string; text: string; hodnota: number; min: number; max: number; krok: number; onZmena: (x: number) => void }) {
  return (
    <div class="mfi-posuvnik">
      <label for={id}>
        {popis} <strong>{text}</strong>
      </label>
      <input id={id} type="range" min={min} max={max} step={krok} value={hodnota} aria-valuetext={text} onInput={(e) => onZmena(Number((e.target as HTMLInputElement).value))} />
    </div>
  );
}

export default function ModelFinance({ vychozi }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi ?? 'vklad');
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
      {rezim === 'vklad' ? <Vklad /> : rezim === 'inflace' ? <Inflace /> : <SmenaM />}
      <style>{`
        .mfi-posuvnik { max-width: 420px; margin: 4px auto 10px; }
        .mfi-posuvnik label { display: block; color: var(--ink-2); }
        .mfi-posuvnik input { width: 100%; accent-color: var(--accent); }
        .mfi-tlacitka { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; justify-content: center; margin: 6px 0 10px; }
        .mfi-chip { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; min-width: 44px; }
        .mfi-chip[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); font-weight: 700; }
        .mfi-tab { width: 100%; max-width: 420px; margin: 8px auto 0; border-collapse: collapse; display: table; }
        .mfi-tab th, .mfi-tab td { padding: 6px; border-bottom: 1px solid var(--line); text-align: left; }
        .mfi-tab td:last-child { text-align: right; font-variant-numeric: tabular-nums; font-weight: 700; white-space: nowrap; }
        .mfi-vypocet { text-align: center; margin: 10px 0 4px; }
        .mfi-komentar { margin: 10px auto 0; max-width: 520px; text-align: center; color: var(--ink-2); }
      `}</style>
    </div>
  );
}

const let_ = (n: number) => `${n}\u00a0${n === 1 ? 'rok' : n < 5 ? 'roky' : 'let'}`;
/** celé číslo z posuvníku po polovinách procenta */
const proc = (x: number) => r(Math.round(x * 10), 10);
const koruny = (x: number) => textKc(r(Math.round(x)));

function Vklad() {
  const [p, setP] = useState(5);
  const [n, setN] = useState(10);
  const J = 100000;
  const roky = slozeneRoky(r(J), proc(p), n);
  const jedn = Array.from({ length: n + 1 }, (_, i) => Math.round((J * p * i) / 100));
  const sloz = [0, ...roky.map((x) => Math.round(Number(strR(x.konec)) - J))];
  return (
    <>
      <Posuvnik id="mfi-p" popis="Roční úroková sazba" text={`${textR(proc(p))} %`} hodnota={p} min={1} max={10} krok={0.5} onZmena={setP} />
      <Posuvnik id="mfi-n" popis="Vklad 100 000 Kč uložíš na" text={let_(n)} hodnota={n} min={2} max={20} krok={1} onZmena={setN} />
      <Diagram
        d={{
          druh: 'spojnicovy',
          // u delší doby jen každý druhý popisek, jinak by se na telefonu překrývaly
          kategorie: jedn.map((_, i) => (n > 12 && i % 2 ? '' : String(i))),
          rady: [
            { nazev: 'jednoduché úročení', hodnoty: jedn },
            { nazev: 'složené úročení', hodnoty: sloz },
          ],
          osa: osaOdNuly(sloz, 6),
          popisY: 'úrok celkem (Kč)',
          popisX: 'počet let',
        }}
      />
      <table class="mfi-tab">
        <tbody>
          <tr>
            <th scope="row">Úrok za {let_(n)} jednoduše</th>
            <td>{koruny(jedn[n])}</td>
          </tr>
          <tr>
            <th scope="row">Úrok za {let_(n)} složeně</th>
            <td>{koruny(sloz[n])}</td>
          </tr>
          <tr>
            <th scope="row">Rozdíl (úroky z úroků)</th>
            <td>{koruny(sloz[n] - jedn[n])}</td>
          </tr>
        </tbody>
      </table>
      <p class="mfi-komentar">
        Při jednoduchém úročení přibude každý rok stejně, {koruny(jedn[1])}, a tak body leží na přímce. Při složeném se úročí i dřívější úroky, a tak čára zatáčí nahoru. Čím delší doba, tím větší rozdíl. Daň tu nepočítáme.
      </p>
    </>
  );
}

function Inflace() {
  const [p, setP] = useState(3);
  const [n, setN] = useState(10);
  const J = 10000;
  const sila = Array.from({ length: n + 1 }, (_, i) => Math.round(J / (1 + p / 100) ** i));
  const cena = J * (1 + p / 100) ** n;
  return (
    <>
      <Posuvnik id="mfi-i" popis="Inflace každý rok" text={`${textR(proc(p))} %`} hodnota={p} min={1} max={15} krok={0.5} onZmena={setP} />
      <Posuvnik id="mfi-in" popis="V obálce doma leží 10 000 Kč po dobu" text={n === 1 ? '1 roku' : `${n} let`} hodnota={n} min={1} max={15} krok={1} onZmena={setN} />
      <Diagram d={{ druh: 'sloupcovy', kategorie: sila.map((_, i) => String(i)), rady: [{ nazev: 'kupní síla', hodnoty: sila }], osa: [0, 10000, 2000], popisY: 'kupní síla (dnešní Kč)', popisX: 'počet let' }} />
      <table class="mfi-tab">
        <tbody>
          <tr>
            <th scope="row">Bankovky v obálce</th>
            <td>{koruny(J)}</td>
          </tr>
          <tr>
            <th scope="row">Nákup, který dnes stojí {koruny(J)}, bude stát</th>
            <td>{koruny(cena)}</td>
          </tr>
          <tr>
            <th scope="row">Peníze z obálky koupí jako dnešních</th>
            <td>{koruny(sila[n])}</td>
          </tr>
        </tbody>
      </table>
      <p class="mfi-komentar">
        Bankovek neubylo, ale koupíš za ně jen asi {textR(r(Math.round((sila[n] / J) * 100)))}&nbsp;% toho, co dnes. Zkus nastavit 2&nbsp;%, to je cíl České národní banky, a pak 15&nbsp;%, asi tolik byla inflace v roce 2022.
      </p>
    </>
  );
}

function SmenaM() {
  const [kod, setKod] = useState('EUR');
  const [kup, setKup] = useState(true);
  const [x, setX] = useState(200);
  const i = LISTEK.meny.findIndex((m) => m.kod === kod);
  const m = LISTEK.meny[i];
  const c = x * m.mnozstvi;
  const kurz = kup ? m.prodej : m.nakup;
  const vysl = smenaPostup({ smer: kup ? 'kupuji' : 'prodavam', castka: r(c), mena: kod, kurz, mnozstvi: m.mnozstvi }).vysl;
  const druhy = smenaPostup({ smer: 'prodavam', castka: r(c), mena: kod, kurz: m.nakup, mnozstvi: m.mnozstvi }).vysl;
  const text = textKc(r(c), kod);
  return (
    <>
      <div class="mfi-tlacitka" role="group" aria-label="Měna">
        {LISTEK.meny.map((y) => (
          <button key={y.kod} type="button" class="chip mfi-chip" aria-pressed={kod === y.kod} onClick={() => setKod(y.kod)}>
            {y.kod}
          </button>
        ))}
      </div>
      <div class="mfi-tlacitka" role="group" aria-label="Co děláš">
        <button type="button" class="chip mfi-chip" aria-pressed={kup} onClick={() => setKup(true)}>
          Před cestou: beru si cizí měnu
        </button>
        <button type="button" class="chip mfi-chip" aria-pressed={!kup} onClick={() => setKup(false)}>
          Po cestě: vracím cizí měnu
        </button>
      </div>
      <Posuvnik id="mfi-c" popis={`Částka (${m.nazev})`} text={text} hodnota={x} min={10} max={500} krok={10} onZmena={setX} />
      <Diagram d={tabulkaListku(LISTEK.meny, [[i, kup ? 3 : 2]])} />
      <p class="mfi-vypocet">
        <Tex t={`${texR(r(c))}${m.mnozstvi > 1 ? ` : ${m.mnozstvi}` : ''} \\cdot ${texR(kurz)} = ${texR(vysl)}`} />
      </p>
      <p class="mfi-vypocet">
        {kup ? 'Zaplatíš' : 'Dostaneš'} <strong>
          <Tex t={texKc(vysl)} />
        </strong>
      </p>
      <p class="mfi-komentar">
        {kup ? `Směnárna ti měnu ${kod} prodává, a tak platí sloupec „prodej“. Kdybys ji hned vrátil/a, dostaneš jen ${textKc(druhy)}, o ${textKc(halere(r(vysl.c * druhy.j - druhy.c * vysl.j, vysl.j * druhy.j)))} méně.` : `Směnárna od tebe měnu ${kod} nakupuje, a tak platí sloupec „nákup“, nižší z obou kurzů.`} Kurzy jsou z lístku České národní banky z {LISTEK.datum}, mění se každý den a v každé směnárně jsou jiné.
      </p>
    </>
  );
}
