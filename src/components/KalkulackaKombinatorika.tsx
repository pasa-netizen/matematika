import { useState } from 'preact/hooks';
import Postup from './Postup';
import TextSMat from './TextSMat';
import Stepper from './Stepper';
import { ChybaK, cislaPostup, soucinPostup, vyberPostup, textVysledku, MAX_STROM, MAX_VYPIS, type PodminkaCisla, type ReseniK, type Skupina } from '../lib/kombinatorika';

type Rezim = 'skupiny' | 'vyber' | 'cisla';
const REZIMY: [Rezim, string][] = [
  ['skupiny', 'Z několika skupin'],
  ['vyber', 'Výběr z jedné sady'],
  ['cisla', 'Čísla z číslic'],
];
const POPISY: Record<Rezim, string> = {
  skupiny: 'Z každé skupiny se vybírá jedna možnost (svačina, oblečení, menu). Každou skupinu napiš na nový řádek: název, dvojtečka a možnosti oddělené čárkou.',
  vyber: 'Z jedné sady vybíráš několik prvků za sebou. Nastav, jestli se vybraný prvek vrací a jestli záleží na pořadí. Kalkulačka vypíše všechny výsledky a spočítá je.',
  cisla: 'Z daných číslic skládáš čísla. Nula nesmí být na začátku. Nastav délku čísla, jestli se číslice smějí opakovat a jestli má číslo být sudé, liché nebo dělitelné pěti.',
};
const PODMINKY: [PodminkaCisla | '', string][] = [
  ['', 'bez podmínky'],
  ['sude', 'sudé'],
  ['liche', 'liché'],
  ['delitelne5', 'dělitelné 5'],
];

/** Řádky „název: a, b, c“. */
function prectiSkupiny(s: string): Skupina[] {
  const radky = s.split('\n').map((x) => x.trim()).filter(Boolean);
  if (radky.length < 2) throw new ChybaK('Napiš aspoň dvě skupiny, každou na nový řádek.');
  if (radky.length > 5) throw new ChybaK('Napiš nejvýš 5 skupin.');
  return radky.map((r, i) => {
    const [nazev, zbytek] = r.includes(':') ? [r.slice(0, r.indexOf(':')).trim(), r.slice(r.indexOf(':') + 1)] : [`${i + 1}. skupina`, r];
    const moznosti = zbytek.split(/[,;]/).map((x) => x.trim()).filter(Boolean);
    if (!moznosti.length) throw new ChybaK(`Skupina „${nazev}“ nemá žádnou možnost. Možnosti odděl čárkou.`);
    if (moznosti.length > 12) throw new ChybaK(`Skupina „${nazev}“ má moc možností (nejvýš 12).`);
    return { nazev: nazev || `${i + 1}. skupina`, moznosti };
  });
}

function prectiPrvky(s: string): string[] {
  const p = s.split(/[,;\s]+/).map((x) => x.trim()).filter(Boolean);
  if (!p.length) throw new ChybaK('Napiš aspoň jeden prvek.');
  if (p.length > 12) throw new ChybaK('Napiš nejvýš 12 prvků.');
  return p;
}

function prectiCifry(s: string): number[] {
  const t = s.replace(/[,;\s]+/g, '');
  if (!/^\d+$/.test(t)) throw new ChybaK('Napiš číslice 0 až 9, třeba 0, 1, 2, 3.');
  return [...t].map(Number);
}

/** Kalkulačka s postupem k tématu 2.43: pravidlo součinu, výběr s vracením a bez, čísla z číslic. */
export default function KalkulackaKombinatorika() {
  const [rezim, setRezim] = useState<Rezim>('skupiny');
  const [skupiny, setSkupiny] = useState('pečivo: rohlík, bageta, houska\nnáplň: sýr, šunka\npití: čaj, džus');
  const [prvky, setPrvky] = useState('A, B, C, D');
  const [k, setK] = useState(2);
  const [vraceni, setVraceni] = useState(false);
  const [poradi, setPoradi] = useState(true);
  const [cifry, setCifry] = useState('0, 1, 2, 3');
  const [delka, setDelka] = useState(3);
  const [opak, setOpak] = useState(false);
  const [podminka, setPodminka] = useState<PodminkaCisla | ''>('sude');
  const [vysl, setVysl] = useState<{ r: ReseniK; vypis?: string } | null>(null);
  const [chyba, setChyba] = useState('');

  function spocitej() {
    setVysl(null);
    try {
      if (rezim === 'skupiny') {
        const r = soucinPostup(prectiSkupiny(skupiny));
        setVysl({ r, vypis: r.vysledky.length <= MAX_STROM ? r.vysledky.map(textVysledku).join(', ') : undefined });
      } else if (rezim === 'vyber') {
        const p = prectiPrvky(prvky);
        if (!vraceni && k > p.length) throw new ChybaK(`Bez vracení nejde vybrat ${k} prvky jen z ${p.length}.`);
        if (Math.max(p.length, 2) ** k > 20000) throw new ChybaK('Výsledků by bylo příliš mnoho. Zmenši počet prvků nebo kolik jich vybíráš.');
        const r = vyberPostup(p, k, { vraceni, poradi });
        setVysl({ r, vypis: r.vysledky.length <= MAX_STROM ? r.vysledky.map(textVysledku).join(', ') : undefined });
      } else {
        const r = cislaPostup(prectiCifry(cifry), delka, opak, podminka || undefined);
        setVysl({ r, vypis: r.cisla.length > 30 && r.cisla.length <= MAX_VYPIS ? r.cisla.join(', ') : undefined });
      }
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaK ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }

  const prepinac = <T,>(popis: string, hodnota: T, moznosti: [T, string][], nastav: (v: T) => void) => (
    <div class="kk-volba" role="group" aria-label={popis}>
      {moznosti.map(([v, t]) => (
        <button key={String(v)} type="button" class="chip" aria-pressed={hodnota === v} onClick={() => nastav(v)}>
          {t}
        </button>
      ))}
    </div>
  );

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Kolik je možností</h3>
        </div>
      </div>
      <div class="seg kk-seg" role="group" aria-label="Co počítat">
        {REZIMY.map(([kk, text]) => (
          <button
            key={kk}
            type="button"
            aria-pressed={rezim === kk}
            onClick={() => {
              setRezim(kk);
              setVysl(null);
              setChyba('');
            }}
          >
            {text}
          </button>
        ))}
      </div>
      <p class="kk-popis">{POPISY[rezim]}</p>
      <form
        class="kk-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        {rezim === 'skupiny' && (
          <div class="kk-pole">
            <label for="kk-skupiny">Skupiny</label>
            <textarea id="kk-skupiny" class="input" rows={4} value={skupiny} onInput={(e) => setSkupiny((e.target as HTMLTextAreaElement).value)} spellcheck={false} />
          </div>
        )}
        {rezim === 'vyber' && (
          <>
            <div class="kk-pole">
              <label for="kk-prvky">Prvky sady</label>
              <input id="kk-prvky" class="input" value={prvky} onInput={(e) => setPrvky((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
            </div>
            <div class="kk-radek">
              <span>Vybírám</span>
              <Stepper hodnota={k} min={1} max={4} popis="Kolik prvků vybírám" onZmena={setK} format={(v) => `${v} ${v === 1 ? 'prvek' : 'prvky'}`} />
            </div>
            {prepinac('Vrací se vybraný prvek?', vraceni, [[true, 's vracením (může se opakovat)'], [false, 'bez vracení']], setVraceni)}
            {prepinac('Záleží na pořadí?', poradi, [[true, 'na pořadí záleží'], [false, 'na pořadí nezáleží']], setPoradi)}
          </>
        )}
        {rezim === 'cisla' && (
          <>
            <div class="kk-pole">
              <label for="kk-cifry">Číslice</label>
              <input id="kk-cifry" class="input" value={cifry} onInput={(e) => setCifry((e.target as HTMLInputElement).value)} autoComplete="off" inputMode="numeric" spellcheck={false} />
            </div>
            <div class="kk-radek">
              <span>Délka čísla</span>
              <Stepper hodnota={delka} min={2} max={5} popis="Počet číslic čísla" onZmena={setDelka} format={(v) => `${v} ${v <= 4 ? 'číslice' : 'číslic'}`} />
            </div>
            {prepinac('Smějí se číslice opakovat?', opak, [[true, 'číslice se smějí opakovat'], [false, 'bez opakování']], setOpak)}
            {prepinac('Podmínka', podminka, PODMINKY, setPodminka)}
          </>
        )}
        <button class="btn btn-primary" type="submit">
          Spočítat
        </button>
      </form>
      <p class="napoveda-vstupu">
        {rezim === 'skupiny' ? (
          <>
            Každá skupina na nový řádek: <code>pití: čaj, džus</code>.
          </>
        ) : rezim === 'vyber' ? (
          <>
            Prvky odděluj čárkou: <code>A, B, C, D</code> nebo <code>Eva, Jan, Ota</code>.
          </>
        ) : (
          <>
            Každou číslici napiš jednou: <code>0, 1, 2, 3</code>.
          </>
        )}
      </p>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          <TextSMat text={chyba} />
        </div>
      )}
      {vysl && (
        <div class="kalk-vysledek" aria-live="polite">
          <Postup reseni={vysl.r} />
          {vysl.vypis && (
            <p class="kk-vypis">
              <strong>Všechny {rezim === 'cisla' ? 'čísla' : 'výsledky'}: </strong>
              {vysl.vypis}
            </p>
          )}
        </div>
      )}
      <style>{`
        .kk-popis { margin: 10px 0; color: var(--ink-2); }
        .kk-form { display: flex; flex-direction: column; gap: 10px; align-items: stretch; }
        .kk-form > .btn { align-self: flex-start; }
        .kk-pole { min-width: 0; }
        .kk-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kk-pole textarea { width: 100%; resize: vertical; font: inherit; min-height: 5.5em; }
        .kk-radek { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; }
        .kk-radek > span { font-weight: 600; color: var(--ink-2); font-size: .9rem; }
        .kk-volba { display: flex; flex-wrap: wrap; gap: 6px; }
        .kk-volba .chip { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .88rem; min-height: 40px; }
        .kk-volba .chip[aria-pressed='true'] { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }
        .seg.kk-seg { max-width: 100%; }
        @media (max-width: 560px) { .seg.kk-seg { display: grid; grid-template-columns: 1fr; } }
        .kk-vypis { margin-top: 10px; overflow-wrap: anywhere; }
        .kalk-vysledek { margin-top: 16px; }
      `}</style>
    </div>
  );
}
