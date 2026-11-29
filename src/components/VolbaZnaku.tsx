import { ZNAKY } from '../lib/priklad';
import type { Znak } from '../lib/zlomky-zaklady';

interface Props {
  hodnota: string;
  onZmena: (z: Znak) => void;
  zakazano?: boolean;
  /** popisky stran u slovní úlohy, např. jména */
  leva?: string;
  prava?: string;
  stitek?: string;
}

const NAZVY: Record<Znak, string> = { '<': 'je menší než', '=': 'se rovná', '>': 'je větší než' };

/** Tři tlačítka se znaky <, =, > pro porovnávání. */
export default function VolbaZnaku({ hodnota, onZmena, zakazano, leva, prava, stitek = 'Vyber znak' }: Props) {
  return (
    <div class="volba-znaku">
      {leva && <span class="volba-znaku-strana">{leva}</span>}
      <div class="seg" role="radiogroup" aria-label={stitek}>
        {ZNAKY.map((z) => (
          <button
            key={z}
            type="button"
            role="radio"
            aria-checked={hodnota === z}
            aria-pressed={hodnota === z}
            aria-label={`${leva ? leva + ' ' : ''}${NAZVY[z]}${prava ? ' ' + prava : ''}`}
            disabled={zakazano}
            onClick={() => onZmena(z)}
          >
            {z}
          </button>
        ))}
      </div>
      {prava && <span class="volba-znaku-strana">{prava}</span>}
    </div>
  );
}
