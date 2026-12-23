import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import Postup from './Postup';
import TextSMat from './TextSMat';
import ObrazekPodobnost from './ObrazekPodobnost';
import { naZadani, P1, P2, PRAZDNE, STYLY, Udaje } from './KalkulackaShodnost';
import { ChybaS, PERMUTACE } from '../lib/shodnost';
import { ChybaU } from '../lib/uhly';
import { resP, type ObrazekPd, type ReseniP, type ZadaniP } from '../lib/podobnost';

type Uloha = ZadaniP['typ'];

const ULOHY: [Uloha, string][] = [
  ['rozhodni', 'jsou trojúhelníky podobné? podle které věty?'],
  ['dopocitej', 'dopočítej stranu, úhel nebo obvod z podobnosti'],
  ['obdelniky', 'jsou podobné dva obdélníky?'],
  ['zmena', 'obvod a obsah podobných útvarů'],
  ['vyska', 'výška podle stínu nebo zrcadla'],
  ['rovnobezka', 'trojúhelník proťatý rovnoběžkou'],
  ['planObsah', 'obsah podle měřítka plánu'],
];

const NAPOVEDA: Record<Uloha, string> = {
  rozhodni: 'Vyplň jen to, co znáš, ostatní pole nech prázdná. Stačí dva úhly v každém trojúhelníku, tři strany, nebo dvě strany a úhel.',
  odpovidajici: '',
  pomer: '',
  dopocitej: 'Poměr k vyplň, když ho znáš. Jinak zadej dvojici odpovídajících si stran a kalkulačka ho vypočítá. Ostatní pole nech prázdná.',
  obdelniky: 'Na pořadí stran nezáleží, kalkulačka porovná kratší s kratší a delší s delší.',
  zmena: 'Vyplň právě dva údaje, třetí se vypočítá. První útvar je vzor, druhý je jeho obraz.',
  vyska: 'Vyplň výšku a vodorovnou délku známého předmětu a jeden údaj měřeného předmětu.',
  rovnobezka: 'Zadej |SC|, jednu z délek |SA|, |CA| a jednu z délek |AB|, |CD|.',
  planObsah: 'Měřítko piš jako 1 : 200 nebo jen 200.',
};

function Pole({ id, popisek, h, set }: { id: string; popisek: string; h: string; set: (x: string) => void }) {
  return (
    <div class="kp-pole">
      <label for={id}>{popisek}</label>
      <input id={id} class="input" value={h} onInput={(e) => set((e.target as HTMLInputElement).value)} autoComplete="off" spellcheck={false} />
    </div>
  );
}

function Vyber({ id, popisek, h, set, siroke, children }: { siroke?: boolean; id: string; popisek: string; h: string; set: (x: string) => void; children: ComponentChildren }) {
  return (
    <div class={siroke ? 'kp-pole kt-siroke' : 'kp-pole'}>
      <label for={id}>{popisek}</label>
      <select id={id} class="input" value={h} onChange={(e) => set((e.target as HTMLSelectElement).value)}>
        {children}
      </select>
    </div>
  );
}

/** Hodnoty jednoduchých polí; klíč začíná jménem úlohy. */
const VYCHOZI = {
  zapis: 'KLM',
  k: '',
  hledam: 'LM',
  a1: '10',
  b1: '15',
  a2: '30',
  b2: '45',
  co: 'obsah',
  zk: '3',
  x1: '5',
  x2: '',
  druh: 'stin',
  vA: '2',
  sA: '1,5',
  vB: '',
  sB: '12',
  tvar: 'v',
  sc: '4',
  sa: '',
  ca: '6',
  ab: '',
  cd: '3',
  n: '1 : 200',
  S: '3',
  smer: 'skutecnost',
};
type Hodnoty = typeof VYCHOZI;

/** Kalkulačka s postupem k tématu 2.38: rozhodnutí o podobnosti, dopočítání, obvod a obsah, výšky, plán. */
export default function KalkulackaPodobnost() {
  const [uloha, setUloha] = useState<Uloha>('rozhodni');
  const [d1, setD1] = useState<Udaje>({ ...PRAZDNE, s1: '4', s2: '6', s3: '8' });
  const [d2, setD2] = useState<Udaje>({ ...PRAZDNE, s1: '9', s2: '12', s3: '6' });
  const [e1, setE1] = useState<Udaje>({ ...PRAZDNE, s1: '4', s2: '5', s3: '7' });
  const [e2, setE2] = useState<Udaje>({ ...PRAZDNE, s1: '6' });
  const [h, setH] = useState<Hodnoty>(VYCHOZI);
  const [vysl, setVysl] = useState<{ r: ReseniP; o?: ObrazekPd } | null>(null);
  const [chyba, setChyba] = useState('');
  const set = (k: keyof Hodnoty) => (x: string) => setH({ ...h, [k]: x });

  function zadani(): ZadaniP {
    switch (uloha) {
      case 'dopocitej':
        return { typ: 'dopocitej', zapis: ['ABC', h.zapis], t1: naZadani(e1, P1, 'ABC'), t2: naZadani(e2, P2, 'KLM'), k: h.k, hledam: h.hledam };
      case 'obdelniky':
        return { typ: 'obdelniky', o1: [h.a1, h.b1], o2: [h.a2, h.b2] };
      case 'zmena':
        return { typ: 'zmena', co: h.co as 'obvod' | 'obsah', k: h.zk, x1: h.x1, x2: h.x2 };
      case 'vyska':
        return { typ: 'vyska', druh: h.druh as 'stin' | 'zrcadlo', vA: h.vA, sA: h.sA, vB: h.vB, sB: h.sB };
      case 'rovnobezka':
        return { typ: 'rovnobezka', tvar: h.tvar as 'v' | 'x', sc: h.sc, sa: h.sa, ca: h.ca, ab: h.ab, cd: h.cd };
      case 'planObsah':
        return { typ: 'planObsah', meritko: h.n, S: h.S, smer: h.smer as 'skutecnost' | 'plan' };
      default:
        return { typ: 'rozhodni', t1: naZadani(d1, P1, 'ABC'), t2: naZadani(d2, P2, 'KLM') };
    }
  }

  function spocitej() {
    setVysl(null);
    try {
      const v = resP(zadani());
      setVysl({ r: v.r, o: v.obrazek });
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaS || e instanceof ChybaU ? e.message : "Tomuhle zadání nerozumím. Délky piš jako čísla (4,5), úhly ve stupních (65 nebo 65° 30').");
    }
  }

  const stin = h.druh === 'stin';
  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Podobnost</h3>
        </div>
      </div>
      <form
        class="kp-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <div class="kp-pole kt-siroke">
          <label for="kpd-uloha">Co počítám</label>
          <select
            id="kpd-uloha"
            class="input"
            value={uloha}
            onChange={(e) => {
              setUloha((e.target as HTMLSelectElement).value as Uloha);
              setVysl(null);
              setChyba('');
            }}
          >
            {ULOHY.map(([k, t]) => (
              <option key={k} value={k}>
                {t}
              </option>
            ))}
          </select>
        </div>
        {uloha === 'rozhodni' && (
          <>
            <Udaje nadpis="Trojúhelník ABC" pole={P1} d={d1} setD={setD1} id="kpd1" />
            <Udaje nadpis="Trojúhelník KLM" pole={P2} d={d2} setD={setD2} id="kpd2" />
          </>
        )}
        {uloha === 'dopocitej' && (
          <>
            <Vyber id="kpd-zapis" popisek="Zápis podobnosti" h={h.zapis} set={set('zapis')}>
              {PERMUTACE.map((p) => {
                const z = p.map((k) => 'KLM'[k]).join('');
                return (
                  <option key={z} value={z}>
                    △ABC ∼ △{z}
                  </option>
                );
              })}
            </Vyber>
            <Vyber id="kpd-hledam" popisek="Hledám" h={h.hledam} set={set('hledam')}>
              {[
                ['KL', 'stranu KL'],
                ['LM', 'stranu LM'],
                ['KM', 'stranu KM'],
                ['AB', 'stranu AB'],
                ['BC', 'stranu BC'],
                ['AC', 'stranu AC'],
                ['K', 'úhel κ (u K)'],
                ['L', 'úhel λ (u L)'],
                ['M', 'úhel μ (u M)'],
                ['obvod', 'obvod KLM'],
              ].map(([k, t]) => (
                <option key={k} value={k}>
                  {t}
                </option>
              ))}
            </Vyber>
            <Pole id="kpd-k" popisek="Poměr k" h={h.k} set={set('k')} />
            <Udaje nadpis="Trojúhelník ABC" pole={P1} d={e1} setD={setE1} id="kpd3" />
            <Udaje nadpis="Trojúhelník KLM" pole={P2} d={e2} setD={setE2} id="kpd4" />
          </>
        )}
        {uloha === 'obdelniky' && (
          <>
            <Pole id="kpd-a1" popisek="1. obdélník: a" h={h.a1} set={set('a1')} />
            <Pole id="kpd-b1" popisek="1. obdélník: b" h={h.b1} set={set('b1')} />
            <Pole id="kpd-a2" popisek="2. obdélník: a" h={h.a2} set={set('a2')} />
            <Pole id="kpd-b2" popisek="2. obdélník: b" h={h.b2} set={set('b2')} />
          </>
        )}
        {uloha === 'zmena' && (
          <>
            <Vyber id="kpd-co" popisek="Veličina" h={h.co} set={set('co')}>
              <option value="obvod">obvod (cm)</option>
              <option value="obsah">obsah (cm²)</option>
            </Vyber>
            <Pole id="kpd-zk" popisek="Poměr k" h={h.zk} set={set('zk')} />
            <Pole id="kpd-x1" popisek="U 1. útvaru" h={h.x1} set={set('x1')} />
            <Pole id="kpd-x2" popisek="U 2. útvaru" h={h.x2} set={set('x2')} />
          </>
        )}
        {uloha === 'vyska' && (
          <>
            <Vyber id="kpd-druh" popisek="Způsob" h={h.druh} set={set('druh')}>
              <option value="stin">podle stínu</option>
              <option value="zrcadlo">podle zrcadla</option>
            </Vyber>
            <Pole id="kpd-vA" popisek={stin ? 'Výška tyče (m)' : 'Výška očí (m)'} h={h.vA} set={set('vA')} />
            <Pole id="kpd-sA" popisek={stin ? 'Stín tyče (m)' : 'Ty od zrcadla (m)'} h={h.sA} set={set('sA')} />
            <Pole id="kpd-vB" popisek="Výška stromu (m)" h={h.vB} set={set('vB')} />
            <Pole id="kpd-sB" popisek={stin ? 'Stín stromu (m)' : 'Strom od zrcadla (m)'} h={h.sB} set={set('sB')} />
          </>
        )}
        {uloha === 'rovnobezka' && (
          <>
            <Vyber siroke id="kpd-tvar" popisek="Obrázek" h={h.tvar} set={set('tvar')}>
              <option value="v">CD uvnitř trojúhelníku SAB</option>
              <option value="x">AC a BD se protínají v S</option>
            </Vyber>
            <Pole id="kpd-sc" popisek="|SC| (cm)" h={h.sc} set={set('sc')} />
            <Pole id="kpd-sa" popisek="|SA| (cm)" h={h.sa} set={set('sa')} />
            {h.tvar === 'v' && <Pole id="kpd-ca" popisek="|CA| (cm)" h={h.ca} set={set('ca')} />}
            <Pole id="kpd-ab" popisek="|AB| (cm)" h={h.ab} set={set('ab')} />
            <Pole id="kpd-cd" popisek="|CD| (cm)" h={h.cd} set={set('cd')} />
          </>
        )}
        {uloha === 'planObsah' && (
          <>
            <Pole id="kpd-n" popisek="Měřítko plánu" h={h.n} set={set('n')} />
            <Vyber id="kpd-smer" popisek="Znám obsah" h={h.smer} set={set('smer')}>
              <option value="skutecnost">na plánu (cm²)</option>
              <option value="plan">ve skutečnosti (m²)</option>
            </Vyber>
            <Pole id="kpd-S" popisek="Obsah" h={h.S} set={set('S')} />
          </>
        )}
        <button class="btn btn-primary kp-btn" type="submit">
          Vypočítat
        </button>
      </form>
      <p class="napoveda-vstupu">{NAPOVEDA[uloha]} Čísla piš s desetinnou čárkou (4,5){['rozhodni', 'dopocitej'].includes(uloha) ? ', úhly ve stupních (65)' : ''}.</p>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          <TextSMat text={chyba} />
        </div>
      )}
      {vysl && (
        <div class="kalk-vysledek" aria-live="polite">
          {vysl.o && <ObrazekPodobnost o={vysl.o} />}
          <Postup reseni={vysl.r} />
        </div>
      )}
      <style>{STYLY}</style>
    </div>
  );
}
