import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import { nacistOperand, resPostup, texOperand, type Operace, type Reseni } from '../lib/zlomky';

/** Kalkulačka: sečte nebo odečte dva zlomky (i smíšená a celá čísla) a ukáže postup. */
export default function Kalkulacka() {
  const [a, setA] = useState('2 1/3');
  const [b, setB] = useState('3/4');
  const [op, setOp] = useState<Operace>('+');
  const [reseni, setReseni] = useState<Reseni | null>(null);
  const [chyba, setChyba] = useState('');

  const A = a.trim() ? nacistOperand(a) : null;
  const B = b.trim() ? nacistOperand(b) : null;

  function spocitej() {
    if (!A || !B) {
      setReseni(null);
      setChyba('Zkontroluj zápis. Zlomek piš jako 3/4, smíšené číslo jako 2 1/3, celé číslo jako 5.');
      return;
    }
    setChyba('');
    setReseni(resPostup(A, op, B));
  }

  const nahled = (o: ReturnType<typeof nacistOperand>, raw: string) =>
    raw.trim() ? o ? <Tex t={texOperand(o)} /> : <span class="spatny-zapis">?</span> : null;

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Sčítání a odčítání zlomků</h3>
        </div>
      </div>
      <form
        class="kalk-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <div class="kalk-pole">
          <label for="kalk-a">1. číslo</label>
          <input id="kalk-a" class="input" value={a} onInput={(e) => setA((e.target as HTMLInputElement).value)} autoComplete="off" />
          <div class="nahled">{nahled(A, a)}</div>
        </div>
        <div class="kalk-op seg" role="group" aria-label="Početní operace">
          <button type="button" aria-pressed={op === '+'} onClick={() => setOp('+')} aria-label="plus">+</button>
          <button type="button" aria-pressed={op === '-'} onClick={() => setOp('-')} aria-label="minus">−</button>
        </div>
        <div class="kalk-pole">
          <label for="kalk-b">2. číslo</label>
          <input id="kalk-b" class="input" value={b} onInput={(e) => setB((e.target as HTMLInputElement).value)} autoComplete="off" />
          <div class="nahled">{nahled(B, b)}</div>
        </div>
        <button class="btn btn-primary kalk-btn" type="submit">Vypočítat</button>
      </form>
      <p class="napoveda-vstupu">Zlomek piš jako <code>3/4</code>, smíšené číslo jako <code>2 1/3</code> (s mezerou), celé číslo jako <code>5</code>.</p>
      {chyba && <div class="fb fb-spatne" role="alert">{chyba}</div>}
      {reseni && (
        <div class="kalk-vysledek" aria-live="polite">
          <Postup reseni={reseni} />
        </div>
      )}
      <style>{`
        .kalk-form { display: grid; grid-template-columns: 1fr auto 1fr auto; gap: 12px; align-items: start; }
        .kalk-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kalk-op { margin-top: 28px; }
        .kalk-op button { font-size: 1.2rem; min-width: 44px; }
        .kalk-btn { margin-top: 28px; }
        .kalk-vysledek { margin-top: 16px; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
        @media (max-width: 640px) {
          .kalk-form { grid-template-columns: 1fr; }
          .kalk-op, .kalk-btn { margin-top: 0; }
          .kalk-op { justify-self: start; }
        }
      `}</style>
    </div>
  );
}
