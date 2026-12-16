import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import Tex from './Tex';
import TextSMat from './TextSMat';
import Stepper from './Stepper';
import GrafFunkce from './GrafFunkce';
import VolbaAnoNe from './VolbaAnoNe';
import { GRAFY, UTVARY, cT, cX, hodnotaGrafu, jeGrafemFunkce, kresli, kresliUtvar, kruznice, prusecikySvisle, useky, rychlostUseku, type GrafZ, type Utvar } from '../lib/funkce';

type Scenar = 'teplota' | 'vylet' | 'parkovne' | 'funkce';

const SCENARE: [Scenar, string][] = [
  ['teplota', 'Teplota'],
  ['vylet', 'Výlet na kole'],
  ['parkovne', 'Parkovné'],
  ['funkce', 'Je to funkce?'],
];

/** Krok posuvníku po ose x u každého grafu. */
const KROK: Record<Exclude<Scenar, 'funkce'>, number> = { teplota: 1, vylet: 5, parkovne: 0.25 };

interface Ukol {
  text: string;
  /** splněno, když žák navštívil všechna potřebná x */
  hotovo: (navstivene: number[]) => boolean;
  proc: string;
}

const UKOLY: Record<Exclude<Scenar, 'funkce'>, Ukol[]> = {
  teplota: [
    { text: 'Posuň čas na okamžik, kdy bylo nejtepleji.', hotovo: (n) => n.includes(14), proc: 'Nejvyšší bod grafu je [14; 14]: ve 14 hodin bylo 14 °C. Víc už nikdy.' },
    { text: 'Najdi oba časy, kdy bylo 5 °C.', hotovo: (n) => n.includes(8) && n.includes(22), proc: 'Vodorovná čára ve výšce 5 °C protne graf dvakrát: ráno v 8 h, když se oteplovalo, a večer ve 22 h, když se ochlazovalo.' },
    { text: 'Najdi okamžik, od kterého teplota stoupala.', hotovo: (n) => n.includes(6), proc: 'V noci teplota klesala, od 4 do 6 h byla pořád 2 °C (vodorovný úsek) a od 6 h stoupá až do 14 h.' },
  ],
  vylet: [
    { text: 'Najdi okamžik, kdy byl Petr nejdál od domova.', hotovo: (n) => n.some((x) => x >= 75 && x <= 90), proc: 'Nejvyšší úsek grafu je vodorovný: od 75. do 90. minuty byl Petr 15 km od domova a stál.' },
    { text: 'Najdi obě zastávky.', hotovo: (n) => n.some((x) => x > 30 && x < 45) && n.some((x) => x > 75 && x < 90), proc: 'Zastávky jsou vodorovné úseky: od 30. do 45. minuty a od 75. do 90. minuty. Vzdálenost se tam nemění.' },
    { text: 'Kdy se Petr vrátil domů?', hotovo: (n) => n.includes(135), proc: 'Doma je vzdálenost 0. Graf se vrací na osu času ve 135. minutě.' },
  ],
  parkovne: [
    { text: 'Kolik zaplatíš za 1 hodinu a 15 minut? Posuň dobu na 1,25 h.', hotovo: (n) => n.includes(1.25), proc: 'Druhá hodina je započatá, a tak se platí celá: 20 + 30 = 50 Kč.' },
    { text: 'Najdi nejdelší dobu parkování, za kterou zaplatíš 50 Kč.', hotovo: (n) => n.includes(2), proc: 'Na konci druhého schodu je plný kroužek: přesně 2 hodiny stojí ještě 50 Kč. Hned po nich začíná třetí hodina.' },
  ],
};

const T_UTVARY: [string, Utvar][] = [
  ['kružnice', UTVARY.kruznice],
  ['vlnka', UTVARY.vlnka],
  ['písmeno S', UTVARY.esko],
  ['parabola', { cary: [Array.from({ length: 41 }, (_, i) => -3 + (6 * i) / 40).map((x) => [x, (x * x) / 2 - 2] as [number, number])], popis: 'křivka tvaru písmene U' }],
  ['parabola na boku', { cary: [Array.from({ length: 41 }, (_, i) => -3 + (6 * i) / 40).map((y) => [Math.round(((y * y) / 2 - 2) * 1e6) / 1e6, y] as [number, number])], popis: 'křivka tvaru písmene U položeného na bok' }],
  ['malá kružnice', { cary: [kruznice(1, 1, 2)], popis: 'kružnice se středem [1; 1] a poloměrem 2' }],
];

/** Co se na úseku grafu děje: text pro model. */
function popisUseku(s: Scenar, g: GrafZ, x: number): string {
  if (s === 'parkovne') {
    const y = hodnotaGrafu(g, x);
    if (y === null) return 'Na začátku (0 h) ještě neparkuješ: graf tu má prázdný kroužek.';
    const h = Math.ceil(x - 1e-9);
    return `Parkuješ ${cX(x)} h, to je ${h}. započatá hodina a platí se celá: ${h === 1 ? '20 Kč za první hodinu' : `$20 + ${h - 1} \\cdot 30 = ${y}$ Kč`}.`;
  }
  const u = useky(g).find((v) => x >= v.od - 1e-9 && x < v.do - 1e-9) ?? useky(g).at(-1)!;
  if (s === 'teplota') return u.smer === 'roste' ? 'Teplota stoupá: graf jde zleva doprava nahoru.' : u.smer === 'klesa' ? 'Teplota klesá: graf jde dolů.' : 'Teplota se nemění: graf je vodorovný.';
  if (u.smer === 'stale') return 'Petr stojí: čas běží, ale vzdálenost od domova se nemění.';
  const v = rychlostUseku(g, u).v;
  return u.smer === 'roste' ? `Petr se vzdaluje od domova rychlostí ${v} km/h.` : `Petr se vrací k domovu rychlostí ${v} km/h.`;
}

/**
 * Interaktivní model k tématu 2.57. Žák posouvá nezávisle proměnnou (čas, dobu parkování) a sleduje
 * bod grafu, cestu od osy ke grafu a na druhou osu a co se právě děje (roste, klesá, stojí). Ve scénáři
 * „Je to funkce?“ posouvá svislou přímku a počítá průsečíky (VUT: „Každá rovnoběžka s osou y protne
 * graf funkce nejvýše v jednom bodě.“). RVP ZV, Na začátku: „Vyčte z tabulky nebo grafu závislosti
 * požadované informace.“
 */
export default function ModelFunkce() {
  const [scenar, setScenar] = useState<Scenar>('teplota');
  const [i, setI] = useState(10);
  const [ui, setUi] = useState(0);
  const [navstivene, setNavstivene] = useState<number[]>([10]);
  const [ut, setUt] = useState(0);
  const [odpoved, setOdpoved] = useState('');

  function zmenScenar(s: Scenar) {
    setScenar(s);
    const start = s === 'teplota' ? 10 : s === 'vylet' ? 12 : s === 'parkovne' ? 2 : 6;
    setI(start);
    setUi(0);
    setNavstivene(s === 'funkce' ? [] : [GRAFY[s].druh === 'schody' ? start * KROK[s] : GRAFY[s].body![0][0] + start * KROK[s]]);
    setOdpoved('');
  }

  if (scenar === 'funkce') {
    const [nazev, u] = T_UTVARY[ut];
    const g0 = kresliUtvar(u);
    const xs = Array.from({ length: Math.round((g0.x[1] - g0.x[0]) * 2) - 1 }, (_, k) => g0.x[0] + 0.5 + k / 2);
    const a = xs[Math.min(i, xs.length - 1)];
    const p = prusecikySvisle(u, a);
    const pocet = p === 'usecka' ? Infinity : p.length;
    const fce = jeGrafemFunkce(u).funkce;
    const g = { ...g0, pomocne: [[a, g0.y[0], a, g0.y[1]]] as [number, number, number, number][], body: p === 'usecka' ? [] : p.map((y) => ({ x: a, y, barva: 2 })) };
    return (
      <Obal scenar={scenar} zmenScenar={zmenScenar}>
        <div class="mfn-utvary" role="group" aria-label="Čára">
          {T_UTVARY.map(([n], k) => (
            <button
              key={n}
              type="button"
              class="chip"
              aria-pressed={k === ut}
              onClick={() => {
                setUt(k);
                setOdpoved('');
              }}
            >
              {n}
            </button>
          ))}
        </div>
        <div class="mfn-ovladani">
          <Tex t="x =" />
          <Stepper hodnota={Math.min(i, xs.length - 1)} min={0} max={xs.length - 1} onZmena={setI} popis="Poloha svislé přímky" format={(k) => cX(xs[k])} />
        </div>
        <GrafFunkce g={g} />
        <p class="mfn-cteni" aria-live="polite">
          Svislá přímka <Tex t={`x = ${cT(a)}`} /> protne čáru {pocet === 0 ? 'v žádném bodě' : pocet === 1 ? 'v jednom bodě' : pocet === 2 ? 've dvou bodech' : pocet === 3 ? 've třech bodech' : `v ${pocet} bodech`}.
          {pocet >= 2 && ' K jednomu x tu patří víc hodnot y.'}
        </p>
        <div class="mfn-ukol">
          <p>
            <strong>Je čára „{nazev}“ grafem funkce?</strong> Posouvej přímku a pak odpověz.
          </p>
          <VolbaAnoNe hodnota={odpoved} onZmena={setOdpoved} stitek="Je čára grafem funkce?" />
          {odpoved && (
            <p class={(odpoved === 'ano') === fce ? 'mfn-ok' : 'mfn-ne'}>
              {(odpoved === 'ano') === fce ? '✓ Správně. ' : '✗ Ne. '}
              {fce ? 'Každá svislá přímka protne čáru nejvýš jednou, a tak je to graf funkce.' : 'Najdeš svislou přímku, která čáru protne víckrát. K jednomu x by patřilo víc hodnot y, a tak to graf funkce není.'}
            </p>
          )}
        </div>
      </Obal>
    );
  }

  const g = GRAFY[scenar];
  const krok = KROK[scenar];
  const xMin = scenar === 'parkovne' ? 0 : g.body![0][0];
  const xMax = scenar === 'parkovne' ? 4 : g.body!.at(-1)![0];
  const n = Math.round((xMax - xMin) / krok);
  const ii = Math.min(i, n);
  const x = Math.round((xMin + ii * krok) * 1e6) / 1e6;
  const y = hodnotaGrafu(g, x);
  const graf = kresli(g, y === null ? {} : { body: [{ x, y, barva: 2 }], pomocne: [[x, 0, x, y], [x, y, 0, y]] });
  const ukoly = UKOLY[scenar];
  const ukol = ukoly[ui];
  const hotovo = ukol.hotovo(navstivene);
  const jx = g.x.jednotka ? `\\ \\text{${g.x.jednotka}}` : '';
  const jy = g.y.jednotka ? `\\ \\text{${g.y.jednotka}}` : '';
  return (
    <Obal scenar={scenar} zmenScenar={zmenScenar}>
      <div class="mfn-ovladani">
        <Tex t={`${g.x.zn} =`} />
        <Stepper
          hodnota={ii}
          min={0}
          max={n}
          onZmena={(v) => {
            setI(v);
            const nx = Math.round((xMin + v * krok) * 1e6) / 1e6;
            if (!navstivene.includes(nx)) setNavstivene([...navstivene, nx]);
          }}
          popis={g.x.nazev ?? 'x'}
          format={(k) => `${cX(xMin + k * krok)} ${g.x.jednotka ?? ''}`}
        />
      </div>
      <GrafFunkce g={graf} />
      <p class="mfn-cteni" aria-live="polite">
        {y === null ? (
          <>
            Pro <Tex t={`${g.x.zn} = ${cT(x)}${jx}`} /> graf není.
          </>
        ) : (
          <>
            <Tex t={`${g.x.zn} = ${cT(x)}${jx}`} /> → <Tex t={`${g.y.zn} = ${cT(y)}${jy}`} />
          </>
        )}
        <br />
        <TextSMat text={popisUseku(scenar, g, x)} />
      </p>
      <div class="mfn-ukol">
        <p>
          <strong>
            Úkol {ui + 1} z {ukoly.length}:
          </strong>{' '}
          {ukol.text}
        </p>
        {hotovo ? <p class="mfn-ok">✓ Splněno. {ukol.proc}</p> : <p class="mfn-ne">Zatím ne. Posouvej {g.x.nazev ?? 'x'} tlačítky − a +.</p>}
        <div class="mfn-tlacitka">
          <button
            type="button"
            class="btn btn-ghost"
            onClick={() => {
              setUi((ui + 1) % ukoly.length);
              setNavstivene([]);
            }}
          >
            Další úkol
          </button>
        </div>
      </div>
    </Obal>
  );
}

function Obal({ scenar, zmenScenar, children }: { scenar: Scenar; zmenScenar: (s: Scenar) => void; children: ComponentChildren }) {
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>Pokus: čtení z grafu</h3>
        </div>
      </div>
      <div class="seg mfn-seg" role="group" aria-label="Graf">
        {SCENARE.map(([k, t]) => (
          <button key={k} type="button" aria-pressed={scenar === k} onClick={() => zmenScenar(k)}>
            {t}
          </button>
        ))}
      </div>
      {children}
      <style>{`
        .seg.mfn-seg { max-width: 100%; margin-bottom: 8px; }
        @media (max-width: 560px) { .seg.mfn-seg { display: grid; grid-template-columns: repeat(2, 1fr); } }
        .mfn-ovladani { display: flex; align-items: center; justify-content: center; gap: 8px; margin: 6px 0; }
        .mfn-utvary { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 6px 0; }
        .mfn-utvary .chip { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; }
        .mfn-utvary .chip[aria-pressed='true'] { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }
        .mfn-cteni { text-align: center; margin: 6px 0; color: var(--ink-2); }
        .mfn-ukol { border-top: 1px solid var(--line); margin-top: 10px; padding-top: 8px; }
        .mfn-ukol p { margin: 4px 0; }
        .mfn-ok { color: var(--ok); font-weight: 600; }
        .mfn-ne { color: var(--ink-3); }
        .mfn-tlacitka { display: flex; justify-content: center; margin-top: 6px; }
        .mfn-tlacitka button { min-height: 40px; }
      `}</style>
    </div>
  );
}
