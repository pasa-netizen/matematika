import { useState } from 'preact/hooks';
import Postup from './Postup';
import TextSMat from './TextSMat';
import Diagram from './Diagram';
import { ChybaG, cetnosti, nejvetsiZmenaPostup, osaOdNuly, tabulkaPostup, venn2Postup, venn3Postup, type DiagramZadani, type ReseniG } from '../lib/grafy';

type Rezim = 'tabulka' | 'venn' | 'zmeny';

const REZIMY: [Rezim, string][] = [
  ['tabulka', 'Tabulka a diagramy'],
  ['venn', 'Vennův diagram'],
  ['zmeny', 'Změny v čase'],
];

const POPISY: Record<Rezim, string> = {
  tabulka: 'Zadej kategorie s četnostmi (třeba „komedie 4; akční 5“), nebo jen vypiš všechny odpovědi oddělené čárkou (třeba „pes, kočka, pes“). Kalkulačka sestaví tabulku četností, spočítá relativní četnosti a úhly výsečí a nakreslí sloupcový a kruhový diagram.',
  venn: 'Zadej celek a počty ve skupinách. Průniky jsou všichni, kdo jsou v obou skupinách (u tří množin i ti, kdo jsou ve všech třech). Kalkulačka vyplní Vennův diagram od středu ven.',
  zmeny: 'Zadej údaje v čase (třeba „7.30 208; 8.30 195; 9.30 147“). Kalkulačka nakreslí spojnicový graf a najde největší nárůst a největší pokles.',
};

/** Přečte „název číslo; název číslo“ (číslo s desetinnou čárkou). */
function prectiPary(s: string, cele: boolean): { kategorie: string[]; hodnoty: number[] } | null {
  const casti = s
    .split(/[;\n]/)
    .map((t) => t.trim())
    .filter(Boolean);
  if (!casti.length) return null;
  const kategorie: string[] = [];
  const hodnoty: number[] = [];
  for (const c of casti) {
    const m = c.match(/^(.*\S)\s*[:=]?\s+(-?\d+(?:[,.]\d+)?)$/) ?? c.match(/^(.*?)[:=]\s*(-?\d+(?:[,.]\d+)?)$/);
    if (!m) return null;
    const x = Number(m[2].replace(',', '.'));
    if (cele && (!Number.isInteger(x) || x < 0)) throw new ChybaG(`„${c}“: četnost musí být celé nezáporné číslo.`);
    kategorie.push(m[1].replace(/[:=]$/, '').trim());
    hodnoty.push(x);
  }
  if (new Set(kategorie).size !== kategorie.length) throw new ChybaG('Některá kategorie je napsaná dvakrát.');
  return { kategorie, hodnoty };
}

function cisloPole(s: string, co: string): number {
  const t = s.trim();
  if (!/^\d+$/.test(t)) throw new ChybaG(`${co}: napiš celé nezáporné číslo.`);
  return Number(t);
}

/** Kalkulačka k tématu 2.40: tabulka četností a diagramy, Vennův diagram dvou a tří množin, změny v čase. */
export default function KalkulackaGrafy() {
  const [rezim, setRezim] = useState<Rezim>('tabulka');
  const [znak, setZnak] = useState('druh filmu');
  const [data, setData] = useState('komedie 4; akční 5; romantický 6; drama 1; sci-fi 4');
  const [tri, setTri] = useState(false);
  const [jmena, setJmena] = useState(['fotbal', 'florbal', 'tenis']);
  const [pocty, setPocty] = useState<Record<string, string>>({ celkem: '28', a: '15', b: '10', c: '6', ab: '4', ac: '2', bc: '1', abc: '1' });
  const [rada, setRada] = useState('7.30 208; 8.30 195; 9.30 147; 10.30 122; 11.30 81; 12.30 76; 13.30 164');
  const [vysl, setVysl] = useState<{ nadpis: string; r: ReseniG; d?: DiagramZadani }[] | null>(null);
  const [chyba, setChyba] = useState('');

  function spocitej() {
    setVysl(null);
    try {
      if (rezim === 'tabulka') {
        const pary = prectiPary(data, true);
        let k: { kategorie: string[]; cetnosti: number[] };
        let surova: string[] | undefined;
        if (pary) k = { kategorie: pary.kategorie, cetnosti: pary.hodnoty };
        else {
          surova = data
            .split(/[,;\n]/)
            .map((t) => t.trim())
            .filter(Boolean);
          if (/\d/.test(data) && surova.every((t) => /\d/.test(t))) throw new ChybaG('Četnosti piš za název kategorie: „komedie 4; akční 5“.');
          k = cetnosti(surova);
        }
        if (!k.kategorie.length) throw new ChybaG('Napiš aspoň jednu kategorii.');
        if (k.kategorie.length > 6) throw new ChybaG('Napiš nejvýš 6 kategorií, víc se do kruhového diagramu přehledně nevejde.');
        if (k.cetnosti.reduce((a, b) => a + b, 0) === 0) throw new ChybaG('Aspoň jedna četnost musí být větší než nula.');
        setVysl([{ nadpis: '', r: tabulkaPostup(znak.trim() || 'kategorie', k.kategorie, k.cetnosti, { data: surova, procenta: true, uhly: true, diagram: 'oba' }) }]);
      } else if (rezim === 'venn') {
        const n = (k: string, co: string) => cisloPole(pocty[k] ?? '', co);
        const [A, B, C] = jmena.map((j, i) => j.trim() || 'ABC'[i]);
        if (tri) {
          setVysl([{ nadpis: '', r: venn3Postup({ mnoziny: [A, B, C], univerzum: 'celek', celkem: n('celkem', 'Celkem'), a: n('a', A), b: n('b', B), c: n('c', C), ab: n('ab', `${A} i ${B}`), ac: n('ac', `${A} i ${C}`), bc: n('bc', `${B} i ${C}`), abc: n('abc', 'Všechny tři') }) }]);
        } else {
          setVysl([{ nadpis: '', r: venn2Postup({ mnoziny: [A, B], univerzum: 'celek', celkem: n('celkem', 'Celkem'), a: n('a', A), b: n('b', B), ab: n('ab', `${A} i ${B}`) }) }]);
        }
      } else {
        const p = prectiPary(rada, false);
        if (!p) throw new ChybaG('Napiš údaje jako „čas hodnota“ oddělené středníkem, třeba „7.30 208; 8.30 195; 9.30 147“.');
        if (p.hodnoty.length < 3) throw new ChybaG('Napiš aspoň tři údaje.');
        if (p.hodnoty.length > 12) throw new ChybaG('Napiš nejvýš 12 údajů.');
        const lo = Math.min(0, ...p.hodnoty);
        if (lo < 0) throw new ChybaG('Kalkulačka kreslí jen nezáporné hodnoty.');
        const g: DiagramZadani = { druh: 'spojnicovy', kategorie: p.kategorie, rady: [{ nazev: 'hodnota', hodnoty: p.hodnoty }], osa: osaOdNuly(p.hodnoty), hodnoty: true };
        setVysl([
          { nadpis: 'Největší nárůst', r: nejvetsiZmenaPostup(g, 'narust'), d: g },
          { nadpis: 'Největší pokles', r: nejvetsiZmenaPostup(g, 'pokles') },
        ]);
      }
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaG ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }

  const pole = (id: string, popis: string, hodnota: string, nastav: (v: string) => void, male = false) => (
    <div class={`kgr-pole${male ? ' kgr-male' : ''}`}>
      <label for={id}>{popis}</label>
      <input id={id} class="input" value={hodnota} onInput={(e) => nastav((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} inputMode={male ? 'numeric' : undefined} />
    </div>
  );
  const pocet = (k: string, popis: string) => pole(`kgr-${k}`, popis, pocty[k] ?? '', (v) => setPocty({ ...pocty, [k]: v }), true);
  const [A, B, C] = jmena.map((j, i) => j.trim() || 'ABC'[i]);

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Grafy a diagramy</h3>
        </div>
      </div>
      <div class="seg kgr-seg" role="group" aria-label="Co počítat">
        {REZIMY.map(([k, text]) => (
          <button
            key={k}
            type="button"
            aria-pressed={rezim === k}
            onClick={() => {
              setRezim(k);
              setVysl(null);
              setChyba('');
            }}
          >
            {text}
          </button>
        ))}
      </div>
      <p class="kgr-popis">{POPISY[rezim]}</p>
      <form
        class="kgr-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        {rezim === 'tabulka' && (
          <>
            {pole('kgr-znak', 'Co se zjišťovalo', znak, setZnak)}
            {pole('kgr-data', 'Kategorie a četnosti, nebo všechna data', data, setData)}
          </>
        )}
        {rezim === 'venn' && (
          <>
            <div class="seg kgr-pocet" role="group" aria-label="Počet množin">
              <button type="button" aria-pressed={!tri} onClick={() => setTri(false)}>
                2 množiny
              </button>
              <button type="button" aria-pressed={tri} onClick={() => setTri(true)}>
                3 množiny
              </button>
            </div>
            {pole('kgr-ja', 'Název 1. množiny', jmena[0], (v) => setJmena([v, jmena[1], jmena[2]]), true)}
            {pole('kgr-jb', 'Název 2. množiny', jmena[1], (v) => setJmena([jmena[0], v, jmena[2]]), true)}
            {tri && pole('kgr-jc', 'Název 3. množiny', jmena[2], (v) => setJmena([jmena[0], jmena[1], v]), true)}
            <div class="kgr-zlom" />
            {pocet('celkem', 'Celkem')}
            {pocet('a', A)}
            {pocet('b', B)}
            {tri && pocet('c', C)}
            {pocet('ab', `${A} i ${B}`)}
            {tri && pocet('ac', `${A} i ${C}`)}
            {tri && pocet('bc', `${B} i ${C}`)}
            {tri && pocet('abc', 'všechny tři')}
          </>
        )}
        {rezim === 'zmeny' && pole('kgr-rada', 'Údaje v čase', rada, setRada)}
        <button class="btn btn-primary" type="submit">
          Spočítat
        </button>
      </form>
      <p class="napoveda-vstupu">
        {rezim === 'venn' ? (
          <>Do políček piš celá čísla. Průnik dvojice zahrnuje i ty, kdo jsou ve všech třech skupinách.</>
        ) : (
          <>
            Dvojice odděluj středníkem: <code>komedie 4; akční 5</code>. Desetinnou čárku piš čárkou (<code>2001 5,8</code>).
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
          {vysl.map((v, i) => (
            <div key={i} class="kgr-cast">
              {v.nadpis && <p class="reseni-nadpis">{v.nadpis}</p>}
              {v.d && <Diagram d={v.d} />}
              <Postup reseni={v.r} sVysledkem={rezim !== 'tabulka'} />
            </div>
          ))}
        </div>
      )}
      <style>{`
        .kgr-popis { margin: 10px 0; color: var(--ink-2); }
        .kgr-form { display: flex; flex-wrap: wrap; gap: 10px 12px; align-items: flex-end; }
        .kgr-pole { flex: 1 1 240px; min-width: 0; }
        .kgr-male { flex: 1 1 120px; }
        .kgr-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; overflow-wrap: anywhere; }
        .kgr-zlom { flex-basis: 100%; height: 0; }
        .kgr-pocet { flex-basis: 100%; max-width: max-content; }
        .seg.kgr-seg { max-width: 100%; }
        @media (max-width: 560px) { .seg.kgr-seg { display: grid; grid-template-columns: 1fr; } }
        .kgr-cast + .kgr-cast { margin-top: 18px; padding-top: 12px; border-top: 1px solid var(--line); }
        .reseni-nadpis { font-weight: 600; margin-bottom: 6px; }
        .kalk-vysledek { margin-top: 16px; }
      `}</style>
    </div>
  );
}
