import { useEffect, useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import TextSMat from './TextSMat';
import VstupOdpovedi from './VstupOdpovedi';
import { prectiLomRovnici } from '../lib/lomene-vyrazy';
import VolbaZnaku from './VolbaZnaku';
import VolbaAnoNe from './VolbaAnoNe';
import OsaCelych from './OsaCelych';
import Stupnice from './Stupnice';
import ObrazekPyth from './ObrazekPyth';
import ObrazekObsah from './ObrazekObsah';
import ObrazekTeleso from './ObrazekTeleso';
import ObrazekKruh from './ObrazekKruh';
import ObrazekUhel from './ObrazekUhel';
import ObrazekTrojuhelnik from './ObrazekTrojuhelnik';
import ObrazekZobrazeni from './ObrazekZobrazeni';
import ObrazekCtyruhelnik from './ObrazekCtyruhelnik';
import ObrazekShodnost from './ObrazekShodnost';
import ObrazekPodobnost from './ObrazekPodobnost';
import ObrazekGonio from './ObrazekGonio';
import ObrazekKonstrukce from './ObrazekKonstrukce';
import ZapisKonstrukce from './ZapisKonstrukce';
import VolbaBodu from './VolbaBodu';
import VolbaMrizky from './VolbaMrizky';
import JizdniRad from './JizdniRad';
import Dilky from './Dilky';
import VolbaMoznosti from './VolbaMoznosti';
import GrafUmernosti from './GrafUmernosti';
import SitProcent from './SitProcent';
import ProcentovyPruh from './ProcentovyPruh';
import VzorObrazek from './VzorObrazek';
import ObrazekObrazce, { Koralky } from './ObrazekObrazce';
import DlazdiceObrazek from './Dlazdice';
import Vahy from './Vahy';
import PohybObrazek from './PohybObrazek';
import OsaNerovnice from './OsaNerovnice';
import VolbaOsy from './VolbaOsy';
import GrafSoustavy from './GrafSoustavy';
import GrafFunkce from './GrafFunkce';
import Diagram from './Diagram';
import { popisOsy } from '../lib/nerovnice';
import { jednotkaC, ukazkaDoby } from '../lib/cas';
import { NAZVY_UROVNI, zkontrolujOdpoved, type Priklad, type Uroven } from '../lib/priklad';
import { SADY, type NazevSady } from '../lib/sady';
import { tex, type Hodnoceni } from '../lib/zlomky';

interface Skore {
  spravne: number;
  pokusy: number;
}
type SkoreVse = Record<Uroven, Skore>;
const prazdne = (): SkoreVse => ({ 1: { spravne: 0, pokusy: 0 }, 2: { spravne: 0, pokusy: 0 }, 3: { spravne: 0, pokusy: 0 } });

function nacti(klic: string): SkoreVse {
  try {
    const s = localStorage.getItem(klic);
    if (s) return { ...prazdne(), ...JSON.parse(s) };
  } catch {}
  return prazdne();
}
function uloz(klic: string, s: SkoreVse) {
  try {
    localStorage.setItem(klic, JSON.stringify(s));
  } catch {}
}

const nahodnySeed = () => Math.floor(Math.random() * 2 ** 31);

export function ZobrazReseni({ p }: { p: Priklad }) {
  return (
    <div class="reseni-obal">
      {p.obrazekReseni && <ObrazekZobrazeni o={p.obrazekReseni} />}
      {p.reseni.map((r, i) => (
        <div key={i} class="reseni-cast">
          {r.nadpis && (
            <p class="reseni-nadpis">
              <TextSMat text={r.nadpis} />
            </p>
          )}
          <Postup reseni={r.reseni} sVysledkem={p.reseni.length === 1 || i === p.reseni.length - 1} />
        </div>
      ))}
    </div>
  );
}

/** Číselná osa u zadání (téma 2.10): popsaná jen některá čísla, hledá se hodnota bodu. */
function OsaZadani({ p }: { p: Priklad }) {
  const o = p.osa;
  if (!o) return null;
  return (
    <OsaCelych
      od={o.od}
      do={o.od + o.dilku * o.krok}
      krok={o.krok}
      popsane={o.popsane}
      body={[{ hodnota: o.bod, barva: 'var(--accent)', popisek: o.jmeno ?? 'A' }]}
      popis={`Číselná osa, popsaná jsou čísla ${o.popsane.join(' a ')}. Na ose je vyznačený bod ${o.jmeno ?? 'A'}.`}
    />
  );
}

export function ZadaniPrikladu({ p }: { p: Priklad }) {
  if (p.slovni) {
    return (
      <>
        <p class="zadani-slovni">
          <TextSMat text={p.slovni} />
        </p>
        <OsaZadani p={p} />
        {p.stupnice && <Stupnice s={p.stupnice} />}
        {p.obrazek && <ObrazekPyth o={p.obrazek} />}
        {p.obrazekObsah && <ObrazekObsah o={p.obrazekObsah} />}
        {p.obrazekTeleso && <ObrazekTeleso o={p.obrazekTeleso} />}
        {p.obrazekKruh && <ObrazekKruh o={p.obrazekKruh} />}
        {p.obrazekUhel && <ObrazekUhel o={p.obrazekUhel} />}
        {p.obrazekTrojuhelnik && <ObrazekTrojuhelnik o={p.obrazekTrojuhelnik} />}
        {p.obrazekZobrazeni && <ObrazekZobrazeni o={p.obrazekZobrazeni} />}
        {p.obrazekCtyruhelnik && <ObrazekCtyruhelnik o={p.obrazekCtyruhelnik} />}
        {p.obrazekShodnost && <ObrazekShodnost o={p.obrazekShodnost} />}
        {p.obrazekPodobnost && <ObrazekPodobnost o={p.obrazekPodobnost} />}
        {p.obrazekGon && <ObrazekGonio o={p.obrazekGon} />}
        {p.zapisKonstrukce && <ZapisKonstrukce z={p.zapisKonstrukce} />}
        {p.obrazekKonstrukce && <ObrazekKonstrukce o={p.obrazekKonstrukce} />}
        {p.jizdniRad && <JizdniRad j={p.jizdniRad} />}
        {p.dilky && <Dilky d={p.dilky} />}
        {p.graf && <GrafUmernosti g={p.graf} />}
        {p.sit && <SitProcent s={p.sit} />}
        {p.pruh && <ProcentovyPruh p={p.pruh} />}
        {p.vzor && <VzorObrazek druh={p.vzor} />}
      {p.obrazce && <ObrazekObrazce {...p.obrazce} />}
      {p.koralky && <Koralky {...p.koralky} />}
        {p.dlazdice && <DlazdiceObrazek d={p.dlazdice} />}
        {p.vahy && <Vahy v={p.vahy} />}
        {p.pohyb && <PohybObrazek o={p.pohyb} />}
        {p.osaNer && <OsaNerovnice od={p.osaNer.od} do={p.osaNer.do} m={p.osaNer.m} obor={p.osaNer.obor} popis={popisOsy(p.osaNer)} />}
        {p.grafSoustavy && <GrafSoustavy g={p.grafSoustavy} />}
        {p.grafFunkce && <GrafFunkce g={p.grafFunkce} />}
        {p.diagram && <Diagram d={p.diagram} />}
      </>
    );
  }
  return (
    <>
      {p.pokyn && (
        <p class="zadani-pokyn">
          <TextSMat text={p.pokyn} />
        </p>
      )}
      <OsaZadani p={p} />
      {p.stupnice && <Stupnice s={p.stupnice} />}
      {p.obrazek && <ObrazekPyth o={p.obrazek} />}
      {p.obrazekObsah && <ObrazekObsah o={p.obrazekObsah} />}
        {p.obrazekTeleso && <ObrazekTeleso o={p.obrazekTeleso} />}
        {p.obrazekKruh && <ObrazekKruh o={p.obrazekKruh} />}
        {p.obrazekUhel && <ObrazekUhel o={p.obrazekUhel} />}
        {p.obrazekTrojuhelnik && <ObrazekTrojuhelnik o={p.obrazekTrojuhelnik} />}
        {p.obrazekZobrazeni && <ObrazekZobrazeni o={p.obrazekZobrazeni} />}
        {p.obrazekCtyruhelnik && <ObrazekCtyruhelnik o={p.obrazekCtyruhelnik} />}
        {p.obrazekShodnost && <ObrazekShodnost o={p.obrazekShodnost} />}
        {p.obrazekPodobnost && <ObrazekPodobnost o={p.obrazekPodobnost} />}
        {p.obrazekGon && <ObrazekGonio o={p.obrazekGon} />}
        {p.zapisKonstrukce && <ZapisKonstrukce z={p.zapisKonstrukce} />}
        {p.obrazekKonstrukce && <ObrazekKonstrukce o={p.obrazekKonstrukce} />}
      {p.jizdniRad && <JizdniRad j={p.jizdniRad} />}
      {p.dilky && <Dilky d={p.dilky} />}
      {p.graf && <GrafUmernosti g={p.graf} />}
      {p.sit && <SitProcent s={p.sit} />}
      {p.pruh && <ProcentovyPruh p={p.pruh} />}
      {p.vzor && <VzorObrazek druh={p.vzor} />}
      {p.obrazce && <ObrazekObrazce {...p.obrazce} />}
      {p.koralky && <Koralky {...p.koralky} />}
      {p.dlazdice && <DlazdiceObrazek d={p.dlazdice} />}
      {p.vahy && <Vahy v={p.vahy} />}
      {p.osaNer && <OsaNerovnice od={p.osaNer.od} do={p.osaNer.do} m={p.osaNer.m} obor={p.osaNer.obor} popis={popisOsy(p.osaNer)} />}
      {p.grafSoustavy && <GrafSoustavy g={p.grafSoustavy} />}
      {p.grafFunkce && <GrafFunkce g={p.grafFunkce} />}
        {p.diagram && <Diagram d={p.diagram} />}
      {p.zobrazeniTex !== '' && <Tex t={p.zobrazeniTex ?? `${p.zadaniTex} = \\;?`} blok class="zadani-vypocet" />}
    </>
  );
}

/** Pole pro odpověď podle typu příkladu: text, nebo tlačítka se znaky. */
export function PoleOdpovedi({
  p,
  hodnota,
  onZmena,
  onOdeslat,
  zakazano,
  stitek,
}: {
  p: Priklad;
  hodnota: string;
  onZmena: (v: string) => void;
  onOdeslat?: () => void;
  zakazano?: boolean;
  stitek?: string;
}) {
  const o = p.odpoved;
  if (o.typ === 'porovnani') {
    return <VolbaZnaku hodnota={hodnota} onZmena={onZmena} zakazano={zakazano} leva={o.leva} prava={o.prava} stitek={stitek} />;
  }
  if (o.typ === 'anoNe') return <VolbaAnoNe hodnota={hodnota} onZmena={onZmena} zakazano={zakazano} stitek={stitek} />;
  if (o.typ === 'bodSite') return <VolbaBodu obrazek={o.obrazek} jmeno={o.jmeno} hodnota={hodnota} onZmena={onZmena} zakazano={zakazano} stitek={stitek} />;
  if (o.typ === 'mrizka') return <VolbaMrizky sirka={o.sirka} vyska={o.vyska} smer={o.smer} hodnota={hodnota} onZmena={onZmena} zakazano={zakazano} stitek={stitek} />;
  if (o.typ === 'volba') return <VolbaMoznosti moznosti={o.moznosti} hodnota={hodnota} onZmena={onZmena} zakazano={zakazano} stitek={stitek} />;
  if (o.typ === 'hodnoty') {
    return (
      <VstupOdpovedi
        hodnota={hodnota}
        onZmena={onZmena}
        onOdeslat={onOdeslat}
        zakazano={zakazano}
        stitek={stitek}
        cteni="hodnoty"
        placeholder={o.priklad ?? (o.hodnoty.length === 1 ? 'např. 12 nebo 2,5' : o.hodnoty.length === 2 ? 'např. 48; 84' : 'např. 48; 84; 2,5')}
      />
    );
  }
  if (o.typ === 'vypis') {
    const k = [...o.vysledky[0]].length;
    return (
      <VstupOdpovedi
        hodnota={hodnota}
        onZmena={onZmena}
        onOdeslat={onOdeslat}
        zakazano={zakazano}
        stitek={stitek}
        cteni="vypis"
        vypis={{ symboly: o.symboly, k }}
        placeholder={`např. ${o.symboly.slice(0, k).join('')}, ${[...o.symboly.slice(0, k - 1), o.symboly[o.symboly.length - 1]].join('')}, …`}
      />
    );
  }
  if (o.typ === 'mnohoclen') {
    return <VstupOdpovedi hodnota={hodnota} onZmena={onZmena} onOdeslat={onOdeslat} zakazano={zakazano} stitek={stitek} cteni="mnohoclen" placeholder="např. 3x^2 - x + 2" />;
  }
  if (o.typ === 'soucin') {
    return <VstupOdpovedi hodnota={hodnota} onZmena={onZmena} onOdeslat={onOdeslat} zakazano={zakazano} stitek={stitek} cteni="mnohoclen" placeholder="např. 4x(3x - 2)" />;
  }
  if (o.typ === 'lomeny') {
    return <VstupOdpovedi hodnota={hodnota} onZmena={onZmena} onOdeslat={onOdeslat} zakazano={zakazano} stitek={stitek} cteni="lomeny" placeholder="např. (x + 3)/(2x)" />;
  }
  if (o.typ === 'korenL') {
    return <VstupOdpovedi hodnota={hodnota} onZmena={onZmena} onOdeslat={onOdeslat} zakazano={zakazano} stitek={stitek} cteni="korenL" placeholder={`např. ${prectiLomRovnici(o.rovnice).x} = 3`} />;
  }
  if (o.typ === 'koren') {
    return <VstupOdpovedi hodnota={hodnota} onZmena={onZmena} onOdeslat={onOdeslat} zakazano={zakazano} stitek={stitek} cteni="koren" placeholder={`např. ${o.tex.split(' = ')[0]} = 3`} />;
  }
  if (o.typ === 'nerovnice') {
    if (o.forma === 'osa' && o.osa) return <VolbaOsy od={o.osa.od} do={o.osa.do} hodnota={hodnota} onZmena={onZmena} zakazano={zakazano} stitek={stitek} />;
    return (
      <VstupOdpovedi
        hodnota={hodnota}
        onZmena={onZmena}
        onOdeslat={onOdeslat}
        zakazano={zakazano}
        stitek={stitek}
        cteni="nerovnice"
        placeholder={o.forma === 'interval' ? 'např. (-inf; 3) nebo <2; inf)' : o.forma === 'nerovnost' ? `např. ${o.x} <= 5` : `např. ${o.x} < 3 nebo (-inf; 3)`}
      />
    );
  }
  if (o.typ === 'dvojice') {
    return (
      <VstupOdpovedi
        hodnota={hodnota}
        onZmena={onZmena}
        onOdeslat={onOdeslat}
        zakazano={zakazano}
        stitek={stitek}
        cteni={o.popisky ? 'dvojiceS' : 'dvojice'}
        placeholder={o.popisky ? 'např. 12; 30' : `např. [2; -3] nebo ${o.nez[0]} = 2, ${o.nez[1]} = -3`}
      />
    );
  }
  if (o.typ === 'predpis') {
    return <VstupOdpovedi hodnota={hodnota} onZmena={onZmena} onOdeslat={onOdeslat} zakazano={zakazano} stitek={stitek} cteni="predpis" placeholder={`např. ${o.y} = 2${o.x} - 3`} />;
  }
  if (o.typ === 'predpisNK') {
    return <VstupOdpovedi hodnota={hodnota} onZmena={onZmena} onOdeslat={onOdeslat} zakazano={zakazano} stitek={stitek} cteni="predpisNK" placeholder={o.druh === 'neprima' ? `např. ${o.y} = 12/${o.x}` : `např. ${o.y} = 2${o.x}^2`} />;
  }
  if (o.typ === 'bod') {
    return <VstupOdpovedi hodnota={hodnota} onZmena={onZmena} onOdeslat={onOdeslat} zakazano={zakazano} stitek={stitek} cteni="bod" placeholder="např. [2; 0]" />;
  }
  if (o.typ === 'vzorec') {
    return <VstupOdpovedi hodnota={hodnota} onZmena={onZmena} onOdeslat={onOdeslat} zakazano={zakazano} stitek={stitek} cteni="vzorec" placeholder={`${o.nezname} = …`} />;
  }
  if (o.typ === 'vyraz') {
    return <VstupOdpovedi hodnota={hodnota} onZmena={onZmena} onOdeslat={onOdeslat} zakazano={zakazano} stitek={stitek} cteni="promenna" placeholder={/n/.test(o.vyraz) && !/x/.test(o.vyraz) ? 'např. 2n - 3' : 'např. 2x - 3'} />;
  }
  if (o.typ === 'pomer' || o.typ === 'casti') {
    return (
      <VstupOdpovedi
        hodnota={hodnota}
        onZmena={onZmena}
        onOdeslat={onOdeslat}
        zakazano={zakazano}
        stitek={stitek}
        jednotka={o.typ === 'casti' ? p.jednotka : undefined}
        cteni={o.typ}
        placeholder={o.typ === 'casti' ? (o.hodnoty.length === 3 ? 'např. 8; 48; 24' : 'např. 21; 35') : o.meritko ? 'např. 1 : 50 000' : o.hodnoty.length === 3 ? 'např. 2 : 3 : 5' : 'např. 3 : 4'}
      />
    );
  }
  if (o.typ === 'uhel') {
    return (
      <VstupOdpovedi
        hodnota={hodnota}
        onZmena={onZmena}
        onOdeslat={onOdeslat}
        zakazano={zakazano}
        stitek={stitek}
        cteni={o.tvar === 'minuty' ? 'uhelMin' : 'uhel'}
        placeholder={o.tvar === 'minuty' ? "např. 420'" : o.tvar === 'desetinne' ? 'např. 12,75' : o.zaokrouhleno ? 'např. 52' : "např. 37° 25' nebo 37 25"}
      />
    );
  }
  if (o.typ === 'cas' || o.typ === 'doba') {
    const jedna = o.typ === 'doba' && o.jednotky.length === 1 ? jednotkaC(o.jednotky[0]) : null;
    return (
      <VstupOdpovedi
        hodnota={hodnota}
        onZmena={onZmena}
        onOdeslat={onOdeslat}
        zakazano={zakazano}
        stitek={stitek}
        jednotka={jedna ? jedna.zn ?? jedna.tvary![2] : undefined}
        cteni={o.typ}
        placeholder={o.typ === 'cas' ? 'např. 17.25' : jedna ? 'např. 150' : `např. ${ukazkaDoby(o.jednotky)}`}
      />
    );
  }
  return (
    <VstupOdpovedi
      hodnota={hodnota}
      onZmena={onZmena}
      onOdeslat={onOdeslat}
      zakazano={zakazano}
      stitek={stitek}
      jednotka={p.slovni || o.typ === 'velicina' ? p.jednotka : undefined}
      cteni={o.typ === 'pst' ? 'pst' : o.typ === 'seznam' || o.typ === 'rozklad' ? o.typ : o.typ === 'celaSeznam' || o.typ === 'poradi' || o.typ === 'mezi' ? 'cela' : o.typ === 'poradiQ' ? 'q' : o.typ === 'presne' || o.typ === 'vedecky' || o.typ === 'mocnina' ? 'md' : o.typ === 'zavorky' ? 'vyraz' : o.typ === 'velicina' ? 'jednotky' : 'zlomek'}
      placeholder={o.typ === 'pst' ? 'např. 3/8, 0,375 nebo 37,5 %' : o.typ === 'cislo' ? 'např. 12' : o.typ === 'velicina' ? 'např. 2,5' : o.typ === 'hodnota' ? 'např. 12, 2,5 nebo 3/4' : o.typ === 'zavorky' ? 'např. (2 + 3) * 4' : o.typ === 'seznam' ? 'např. 1, 2, 4' : o.typ === 'rozklad' ? 'např. 2*2*3' : o.typ === 'desetinne' ? 'např. 3,25' : o.typ === 'desZlomek' ? 'např. 45/100' : o.typ === 'smisene' ? 'např. 2 3/4' : o.typ === 'nepravy' ? 'např. 11/4' : o.typ === 'celaSeznam' || o.typ === 'poradi' ? 'např. -2, 0, 3' : o.typ === 'poradiQ' ? 'např. -3/4; -0,5; 1/3' : o.typ === 'mezi' ? 'např. 7; 8' : o.typ === 'presne' ? 'např. 310 000' : o.typ === 'vedecky' ? 'např. 3,1*10^5' : o.typ === 'mocnina' ? 'např. 2^7' : undefined}
    />
  );
}

export default function Procvicovani({ vychoziUroven = 1, sada = 'scitani' }: { vychoziUroven?: Uroven; sada?: NazevSady }) {
  const S = SADY[sada];
  const [uroven, setUroven] = useState<Uroven>(vychoziUroven);
  const [seed, setSeed] = useState(1);
  const [odpoved, setOdpoved] = useState('');
  const [hodnoceni, setHodnoceni] = useState<Hodnoceni | null>(null);
  const [chyby, setChyby] = useState(0);
  const [napoveda, setNapoveda] = useState(false);
  const [postup, setPostup] = useState(false);
  const [skore, setSkore] = useState<SkoreVse>(prazdne);
  const [serie, setSerie] = useState(0);
  /** příklad už je započítaný mezi pokusy */
  const [zapocitan, setZapocitan] = useState(false);

  // náhodný příklad až v prohlížeči (server vykreslí vždy stejný)
  useEffect(() => {
    setSeed(nahodnySeed());
    setSkore(nacti(S.klic));
  }, []);

  const p = S.generuj(uroven, seed);
  const vyreseno = hodnoceni?.stav === 'spravne';

  function novy(u: Uroven = uroven) {
    setUroven(u);
    setSeed(nahodnySeed());
    setOdpoved('');
    setHodnoceni(null);
    setChyby(0);
    setNapoveda(false);
    setPostup(false);
    setZapocitan(false);
  }

  function zkontrolovat() {
    if (vyreseno || !odpoved.trim()) return;
    const h = zkontrolujOdpoved(p.odpoved, odpoved);
    setHodnoceni(h);
    if (h.stav === 'neplatne' || h.stav === 'zkratit') return;
    const nove = { ...skore, [uroven]: { ...skore[uroven] } } as SkoreVse;
    if (!zapocitan) {
      nove[uroven].pokusy++;
      setZapocitan(true);
    }
    if (h.stav === 'spravne') {
      // jako vyřešený se počítá jen příklad, u kterého si žák neukázal postup
      if (!postup) nove[uroven].spravne++;
      setSerie(postup || chyby > 0 ? 0 : serie + 1);
    } else {
      setChyby(chyby + 1);
      setSerie(0);
    }
    setSkore(nove);
    uloz(S.klic, nove);
  }

  const s = skore[uroven];

  return (
    <div class="card nastroj procvicovani">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Generátor příkladů</div>
          <h3>Procvičování</h3>
        </div>
        <div class="seg" role="tablist" aria-label="Úroveň obtížnosti">
          {([1, 2, 3] as Uroven[]).map((u) => (
            <button key={u} type="button" role="tab" aria-selected={uroven === u} onClick={() => novy(u)}>
              {u}. {NAZVY_UROVNI[u]}
            </button>
          ))}
        </div>
      </div>
      <p class="uroven-popis">{S.popisUrovni[uroven]}</p>

      <div class="priklad" key={p.id}>
        <ZadaniPrikladu p={p} />
        <div class="odpoved-radek">
          <PoleOdpovedi
            p={p}
            hodnota={odpoved}
            onZmena={(v) => {
              setOdpoved(v);
              if (hodnoceni && hodnoceni.stav !== 'spravne') setHodnoceni(null);
            }}
            onOdeslat={vyreseno ? () => novy() : zkontrolovat}
            zakazano={vyreseno}
          />
          {!vyreseno ? (
            <button type="button" class="btn btn-primary" onClick={zkontrolovat} disabled={!odpoved.trim()}>
              Zkontrolovat
            </button>
          ) : (
            <button type="button" class="btn btn-primary" onClick={() => novy()}>
              Další příklad →
            </button>
          )}
        </div>

        {hodnoceni && (
          <div class={`fb fb-${hodnoceni.stav}`} role="status">
            <span aria-hidden="true">{hodnoceni.stav === 'spravne' ? '✓' : hodnoceni.stav === 'zkratit' ? '!' : '✗'}</span>
            <span>
              <TextSMat text={hodnoceni.zprava} />
              {vyreseno && p.odpoved.typ === 'zlomek' && p.odpoved.hodnota.j !== 1 && Math.abs(p.odpoved.hodnota.c) > p.odpoved.hodnota.j && (
                <>
                  {' '}
                  Výsledek můžeš zapsat jako <Tex t={tex(p.odpoved.hodnota)} /> i jako <Tex t={tex(p.odpoved.hodnota, { smisene: true })} />.
                </>
              )}
              {hodnoceni.stav === 'spatne' && chyby >= 2 && !postup && ' Podívej se na postup řešení.'}
            </span>
          </div>
        )}

        <div class="radek pomoc">
          {!vyreseno && (
            <button type="button" class="btn btn-ghost" onClick={() => setNapoveda(!napoveda)} aria-expanded={napoveda}>
              💡 Nápověda
            </button>
          )}
          <button type="button" class="btn btn-ghost" onClick={() => setPostup(!postup)} aria-expanded={postup}>
            {postup ? 'Skrýt postup' : 'Ukázat postup'}
          </button>
          {!vyreseno && (
            <button type="button" class="btn btn-ghost" onClick={() => novy()}>
              Jiný příklad
            </button>
          )}
        </div>
        {napoveda && !vyreseno && (
          <div class="box box-tip">
            <TextSMat text={p.napoveda} />
          </div>
        )}
        {postup && <ZobrazReseni p={p} />}
      </div>

      <div class="skore" aria-live="polite">
        <span>
          Úroveň {uroven}: správně <strong>{s.spravne}</strong> z {s.pokusy}
        </span>
        {serie >= 2 && <span class="serie">🔥 {serie} v řadě</span>}
        <span class="skore-pozn">Příklady s ukázaným postupem se do skóre nepočítají.</span>
        {s.pokusy > 0 && (
          <button
            type="button"
            class="btn btn-ghost skore-reset"
            onClick={() => {
              const nove = { ...skore, [uroven]: { spravne: 0, pokusy: 0 } } as SkoreVse;
              setSkore(nove);
              uloz(S.klic, nove);
              setSerie(0);
            }}
          >
            vynulovat
          </button>
        )}
      </div>
      {uroven < 3 && s.spravne >= 5 && s.spravne / Math.max(1, s.pokusy) >= 0.8 && (
        <div class="box box-tip doporuceni">
          Tahle úroveň ti jde. Zkus{' '}
          <button type="button" class="odkaz-btn" onClick={() => novy((uroven + 1) as Uroven)}>
            úroveň {uroven + 1}: {NAZVY_UROVNI[(uroven + 1) as Uroven]}
          </button>
          .
        </div>
      )}

      <style>{`
        .uroven-popis { color: var(--ink-2); margin: -4px 0 12px; }
        .priklad { border-top: 1px solid var(--line); padding-top: 12px; }
        .zadani-vypocet { font-size: 1.35rem; }
        .zadani-slovni { font-size: 1.1rem; margin: 8px 0 16px; }
        .zadani-pokyn { font-weight: 600; margin: 8px 0 0; }
        .odpoved-radek { display: grid; grid-template-columns: minmax(0, 320px) auto; gap: 12px; align-items: start; margin-bottom: 12px; }
        .pomoc { margin-top: 8px; }
        .reseni-obal { margin-top: 12px; }
        .reseni-nadpis { font-weight: 600; margin-bottom: 8px; }
        .reseni-cast + .reseni-cast { margin-top: 16px; }
        .skore { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--line); color: var(--ink-2); font-size: .95rem; }
        .serie { font-weight: 700; color: var(--warn); }
        .skore-pozn { flex-basis: 100%; order: 3; font-size: .82rem; color: var(--ink-3); }
        .skore-reset { min-height: 32px; padding: 0 8px; font-size: .85rem; margin-left: auto; }
        .odkaz-btn { background: none; border: 0; padding: 0; color: var(--accent); font: inherit; font-weight: 700; text-decoration: underline; cursor: pointer; }
        @media (max-width: 560px) { .odpoved-radek { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
}
