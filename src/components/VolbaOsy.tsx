import { useState } from 'preact/hooks';
import OsaNerovnice, { type NavrhOsy } from './OsaNerovnice';

interface Props {
  od: number;
  do: number;
  /** odpověď jako interval: „(-∞; 3)“, „<2; ∞)“ (prázdná, dokud není vše vybráno) */
  hodnota: string;
  onZmena: (v: string) => void;
  zakazano?: boolean;
  stitek?: string;
}

const textC = (n: number) => String(n);

/** Interval z hranice, kolečka a směru: (-∞; 3⟩, (2; ∞). */
export function intervalZNavrhu(n: NavrhOsy): string {
  if (n.h === null || n.plne === null || !n.smer) return '';
  return n.smer === 'L' ? `(-∞; ${textC(n.h)}${n.plne ? '>' : ')'}` : `${n.plne ? '<' : '('}${textC(n.h)}; ∞)`;
}

/**
 * Odpověď vyznačená na číselné ose (téma 2.54): klik na hraniční číslo, volba plného nebo prázdného
 * kolečka a směru. Výsledek se předá jako interval, a tak ho zkontroluje stejná funkce jako zápis.
 */
export default function VolbaOsy({ od, do: doo, onZmena, zakazano, stitek = 'Vyznač řešení na ose' }: Props) {
  const [n, setN] = useState<NavrhOsy>({ h: null, plne: null, smer: null });
  const zmen = (z: Partial<NavrhOsy>) => {
    if (zakazano) return;
    const nove = { ...n, ...z };
    setN(nove);
    onZmena(intervalZNavrhu(nove));
  };
  const btn = (aktivni: boolean, text: string, akce: () => void) => (
    <button type="button" aria-pressed={aktivni} disabled={zakazano} onClick={akce}>
      {text}
    </button>
  );
  return (
    <div class="volba-osy" role="group" aria-label={stitek}>
      <OsaNerovnice od={od} do={doo} navrh={n} onKlik={zakazano ? undefined : (h) => zmen({ h })} popis={`Číselná osa od ${od} do ${doo}. Klikni na hraniční číslo.${n.h !== null ? ` Vybrané je číslo ${n.h}.` : ''}`} />
      <div class="volba-osy-radek">
        <div class="seg" role="group" aria-label="Hraniční číslo">
          {btn(false, '−', () => zmen({ h: n.h === null ? 0 : Math.max(od, n.h - 1) }))}
          <button type="button" disabled aria-live="polite">
            {n.h === null ? 'číslo?' : textC(n.h).replace('-', '−')}
          </button>
          {btn(false, '+', () => zmen({ h: n.h === null ? 0 : Math.min(doo, n.h + 1) }))}
        </div>
        <div class="seg" role="group" aria-label="Kolečko">
          {btn(n.plne === true, '● patří', () => zmen({ plne: true }))}
          {btn(n.plne === false, '○ nepatří', () => zmen({ plne: false }))}
        </div>
        <div class="seg" role="group" aria-label="Směr">
          {btn(n.smer === 'L', '← doleva', () => zmen({ smer: 'L' }))}
          {btn(n.smer === 'P', 'doprava →', () => zmen({ smer: 'P' }))}
        </div>
      </div>
    </div>
  );
}
