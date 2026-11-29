import { useEffect, useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import TextSMat from './TextSMat';
import VstupOdpovedi from './VstupOdpovedi';
import { generuj, NAZVY_UROVNI, type Priklad, type Uroven } from '../lib/generator-zlomky';
import { tex, zkontroluj, type Hodnoceni } from '../lib/zlomky';

const POPIS_UROVNI: Record<Uroven, string> = {
  1: 'Stejní jmenovatelé, nebo je jeden jmenovatel násobkem druhého.',
  2: 'Různí jmenovatelé: hledáš společného jmenovatele (NSN).',
  3: 'Smíšená čísla, celá čísla a slovní úlohy ze života.',
};

const KLIC = 'procvicovani-zlomky-scitani';

interface Skore {
  spravne: number;
  pokusy: number;
}
type SkoreVse = Record<Uroven, Skore>;
const prazdne = (): SkoreVse => ({ 1: { spravne: 0, pokusy: 0 }, 2: { spravne: 0, pokusy: 0 }, 3: { spravne: 0, pokusy: 0 } });

function nacti(): SkoreVse {
  try {
    const s = localStorage.getItem(KLIC);
    if (s) return { ...prazdne(), ...JSON.parse(s) };
  } catch {}
  return prazdne();
}
function uloz(s: SkoreVse) {
  try {
    localStorage.setItem(KLIC, JSON.stringify(s));
  } catch {}
}

const nahodnySeed = () => Math.floor(Math.random() * 2 ** 31);

export function ZobrazReseni({ p }: { p: Priklad }) {
  return (
    <div class="reseni-obal">
      {p.reseni.map((r, i) => (
        <div key={i} class="reseni-cast">
          {r.nadpis && <p class="reseni-nadpis">{r.nadpis}</p>}
          <Postup reseni={r.reseni} sVysledkem={p.reseni.length === 1 || i === p.reseni.length - 1} />
        </div>
      ))}
    </div>
  );
}

export function ZadaniPrikladu({ p }: { p: Priklad }) {
  if (p.slovni) {
    return (
      <p class="zadani-slovni">
        <TextSMat text={p.slovni} />
      </p>
    );
  }
  return <Tex t={`${p.zadaniTex} = \\;?`} blok class="zadani-vypocet" />;
}

export default function Procvicovani({ vychoziUroven = 1 }: { vychoziUroven?: Uroven }) {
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
    setSkore(nacti());
  }, []);

  const p = generuj(uroven, seed);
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
    const h = zkontroluj(odpoved, p.vysledek);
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
    uloz(nove);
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
      <p class="uroven-popis">{POPIS_UROVNI[uroven]}</p>

      <div class="priklad" key={p.id}>
        <ZadaniPrikladu p={p} />
        <div class="odpoved-radek">
          <VstupOdpovedi
            hodnota={odpoved}
            onZmena={(v) => {
              setOdpoved(v);
              if (hodnoceni && hodnoceni.stav !== 'spravne') setHodnoceni(null);
            }}
            onOdeslat={vyreseno ? () => novy() : zkontrolovat}
            zakazano={vyreseno}
            jednotka={p.slovni ? p.jednotka : undefined}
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
              {hodnoceni.zprava}
              {vyreseno && p.vysledek.j !== 1 && Math.abs(p.vysledek.c) > p.vysledek.j && (
                <>
                  {' '}
                  Výsledek můžeš zapsat jako <Tex t={tex(p.vysledek)} /> i jako <Tex t={tex(p.vysledek, { smisene: true })} />.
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
        {napoveda && !vyreseno && <div class="box box-tip">{p.napoveda}</div>}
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
              uloz(nove);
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
