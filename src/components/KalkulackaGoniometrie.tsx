import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import Postup from './Postup';
import TextSMat from './TextSMat';
import ObrazekGonio from './ObrazekGonio';
import { STYLY } from './KalkulackaShodnost';
import { ChybaU } from '../lib/uhly';
import { ChybaG, FCE, NAZEV_FCE, NAZEV_ROLE, ROLE, resGon, type Fce, type ObrazekG, type PresnostU, type ReseniG, type Role, type ZadaniG } from '../lib/goniometrie';

type Uloha = 'strana' | 'uhel' | 'trojuhelnik' | 'hodnota' | 'kalkulacka' | 'zpet' | 'stoupani' | 'rovnoramenny' | 'obsah';

const ULOHY: [Uloha, string][] = [
  ['strana', 'strana z úhlu a jedné strany'],
  ['uhel', 'úhel ze dvou stran'],
  ['trojuhelnik', 'celý trojúhelník: všechny strany a úhly'],
  ['hodnota', 'sin, cos nebo tg z délek stran'],
  ['kalkulacka', 'hodnota sin, cos, tg úhlu'],
  ['zpet', 'úhel z hodnoty sin, cos, tg'],
  ['stoupani', 'stoupání v procentech a ve stupních'],
  ['rovnoramenny', 'rovnoramenný trojúhelník'],
  ['obsah', 'obsah ze dvou stran a jejich úhlu'],
];

const NAPOVEDA: Record<Uloha, string> = {
  strana: 'Strany pojmenuj vzhledem k zadanému ostrému úhlu.',
  uhel: 'Vyplň právě dvě strany, třetí nech prázdnou.',
  trojuhelnik: 'Pravý úhel je u vrcholu C, přepona je c. Vyplň právě dva údaje: jednu stranu a jeden úhel, nebo dvě strany.',
  hodnota: 'Stačí dvě strany. Když chybí strana ze vzorce, dopočítá se Pythagorovou větou (musí vyjít přesně).',
  kalkulacka: 'Hodnota se zaokrouhlí na čtyři desetinná místa.',
  zpet: 'Sinus a kosinus ostrého úhlu jsou mezi 0 a 1, tangens je jakékoli kladné číslo.',
  stoupani: 'Vyplň jeden údaj, druhý nech prázdný.',
  rovnoramenny: 'Úhel je u základny. Vyplň dva údaje podle toho, co hledáš.',
  obsah: 'Úhel musí svírat obě zadané strany.',
};

const VYCHOZI = {
  uhel: '35',
  znam: 'prep' as string,
  x: '8',
  hledam: 'prot' as string,
  prot: '3',
  pril: '4',
  prep: '',
  a: '',
  b: '',
  c: '10',
  alfa: '40',
  beta: '',
  fce: 'sin' as string,
  h1: '6',
  h2: '8',
  h3: '10',
  ku: '37',
  hod: '0,6',
  procenta: '12',
  su: '',
  z: '10',
  rameno: '',
  ru: '50',
  rh: 'v' as string,
  ob: '8',
  oc: '10',
  ou: '40',
  presnost: 'stupne' as string,
  mist: '1',
};
type Hodnoty = typeof VYCHOZI;

/** Kalkulačka s postupem k tématu 2.39. */
export default function KalkulackaGoniometrie() {
  const [uloha, setUloha] = useState<Uloha>('strana');
  const [h, setH] = useState<Hodnoty>(VYCHOZI);
  const [vysl, setVysl] = useState<{ r: ReseniG; o?: ObrazekG } | null>(null);
  const [chyba, setChyba] = useState('');

  const pole = (k: keyof Hodnoty, popisek: string) => (
    <div class="kp-pole" key={k}>
      <label for={`kgf-${k}`}>{popisek}</label>
      <input id={`kgf-${k}`} class="input" value={h[k]} onInput={(e) => setH({ ...h, [k]: (e.target as HTMLInputElement).value })} autoComplete="off" spellcheck={false} />
    </div>
  );
  const vyber = (k: keyof Hodnoty, popisek: string, deti: ComponentChildren) => (
    <div class="kp-pole" key={k}>
      <label for={`kgf-${k}`}>{popisek}</label>
      <select id={`kgf-${k}`} class="input" value={h[k]} onChange={(e) => setH({ ...h, [k]: (e.target as HTMLSelectElement).value })}>
        {deti}
      </select>
    </div>
  );
  const role = (pad: 0 | 2) =>
    ROLE.map((r) => (
      <option key={r} value={r}>
        {NAZEV_ROLE[r][pad]}
      </option>
    ));
  const fce = () =>
    vyber(
      'fce',
      'Funkce',
      FCE.map((f) => (
        <option key={f} value={f}>
          {NAZEV_FCE[f]} ({f})
        </option>
      )),
    );
  const mist = () =>
    vyber(
      'mist',
      'Délky zaokrouhlit',
      ['na celé číslo', 'na desetiny', 'na setiny', 'na tisíciny'].map((t, i) => (
        <option key={i} value={String(i)}>
          {t}
        </option>
      )),
    );
  const presnost = () =>
    vyber('presnost', 'Úhly zaokrouhlit', [
      <option key="s" value="stupne">na celé stupně</option>,
      <option key="d" value="desetiny">na desetiny stupně</option>,
      <option key="m" value="minuty">na minuty</option>,
    ]);

  function zadani(): ZadaniG {
    const p = h.presnost as PresnostU;
    const m = Number(h.mist);
    switch (uloha) {
      case 'strana':
        return { typ: 'strana', uhel: h.uhel, znam: h.znam as Role, x: h.x, hledam: h.hledam as Role, mist: m };
      case 'uhel':
        return { typ: 'uhel', strany: { prot: h.prot, pril: h.pril, prep: h.prep }, presnost: p };
      case 'trojuhelnik':
        return { typ: 'trojuhelnik', a: h.a, b: h.b, c: h.c, alfa: h.alfa, beta: h.beta, mist: m, presnost: p };
      case 'hodnota':
        return { typ: 'hodnota', fce: h.fce as Fce, strany: { prot: h.h1, pril: h.h2, prep: h.h3 } };
      case 'kalkulacka':
        return { typ: 'kalkulacka', fce: h.fce as Fce, uhel: h.ku, mist: 4 };
      case 'zpet':
        return { typ: 'zpet', fce: h.fce as Fce, hodnota: h.hod, presnost: p };
      case 'stoupani':
        return { typ: 'stoupani', procenta: h.procenta, uhel: h.su };
      case 'rovnoramenny':
        return { typ: 'rovnoramenny', zaklad: h.z, rameno: h.rameno, uhel: h.ru, hledam: h.rh as 'v' | 'r' | 'uhel', mist: m, presnost: p };
      default:
        return { typ: 'obsah', b: h.ob, c: h.oc, uhel: h.ou, mist: m };
    }
  }

  function spocitej() {
    setVysl(null);
    try {
      const v = resGon(zadani());
      setVysl({ r: v.r, o: v.obrazek });
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaG || e instanceof ChybaU ? e.message : "Tomuhle zadání nerozumím. Délky piš jako čísla (4,5), úhly ve stupních (35 nebo 35° 20').");
    }
  }

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Sinus, kosinus a tangens</h3>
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
          <label for="kgf-uloha">Co počítám</label>
          <select
            id="kgf-uloha"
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
        {uloha === 'strana' && [pole('uhel', 'Ostrý úhel (°)'), vyber('znam', 'Znám', role(2)), pole('x', 'Její délka'), vyber('hledam', 'Hledám', role(2)), mist()]}
        {uloha === 'uhel' && [pole('prot', 'Protilehlá odvěsna'), pole('pril', 'Přilehlá odvěsna'), pole('prep', 'Přepona'), presnost()]}
        {uloha === 'trojuhelnik' && [pole('a', 'Odvěsna a'), pole('b', 'Odvěsna b'), pole('c', 'Přepona c'), pole('alfa', 'Úhel α (°)'), pole('beta', 'Úhel β (°)'), mist(), presnost()]}
        {uloha === 'hodnota' && [fce(), pole('h1', 'Protilehlá odvěsna'), pole('h2', 'Přilehlá odvěsna'), pole('h3', 'Přepona')]}
        {uloha === 'kalkulacka' && [fce(), pole('ku', 'Úhel (°)')]}
        {uloha === 'zpet' && [fce(), pole('hod', 'Hodnota funkce'), presnost()]}
        {uloha === 'stoupani' && [pole('procenta', 'Stoupání (%)'), pole('su', 'Úhel (°)')]}
        {uloha === 'rovnoramenny' && [
          vyber('rh', 'Hledám', [
            <option key="v" value="v">výšku na základnu</option>,
            <option key="r" value="r">rameno</option>,
            <option key="u" value="uhel">úhel u základny</option>,
          ]),
          pole('z', 'Základna z'),
          h.rh !== 'r' && pole('rameno', 'Rameno r'),
          h.rh !== 'uhel' && pole('ru', 'Úhel u základny (°)'),
          h.rh === 'uhel' ? presnost() : mist(),
        ]}
        {uloha === 'obsah' && [pole('ob', 'Strana b'), pole('oc', 'Strana c'), pole('ou', 'Úhel mezi nimi (°)'), mist()]}
        <button class="btn btn-primary kp-btn" type="submit">
          Vypočítat
        </button>
      </form>
      <p class="napoveda-vstupu">{NAPOVEDA[uloha]} Všechny délky zadávej ve stejné jednotce, s desetinnou čárkou (4,5).</p>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          <TextSMat text={chyba} />
        </div>
      )}
      {vysl && (
        <div class="kalk-vysledek" aria-live="polite">
          {vysl.o && <ObrazekGonio o={vysl.o} />}
          <Postup reseni={vysl.r} />
        </div>
      )}
      <style>{STYLY}</style>
    </div>
  );
}
