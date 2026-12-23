import { NAZEV_POHLEDU, prectiMriz, textMrize, type Mriz, type Smer } from '../lib/pohledy';
import { TRIDA } from './ObrazekPromitani';

interface Props {
  sirka: number;
  vyska: number;
  smer: Smer;
  /** vybarvené čtverečky jako „010/111“ (řádky shora), nebo prázdný text */
  hodnota: string;
  onZmena: (v: string) => void;
  zakazano?: boolean;
  stitek?: string;
}

/**
 * Odpověď vybarvením čtverečků (téma 2.36): žák nakreslí nárys, půdorys nebo bokorys stavby.
 * Každý čtvereček je tlačítko, jde tedy ovládat i z klávesnice. Kontroluje ho zkontrolujMriz.
 */
export default function VolbaMrizky({ sirka, vyska, smer, hodnota, onZmena, zakazano, stitek }: Props) {
  const m: Mriz = prectiMriz(hodnota) ?? Array.from({ length: vyska }, () => Array.from({ length: sirka }, () => 0));
  const prepni = (i: number, j: number) => onZmena(textMrize(m.map((r, a) => r.map((v, b) => (a === i && b === j ? 1 - v : v)))));
  const pocet = m.flat().filter(Boolean).length;
  return (
    <div class="volba-mrizky" role="group" aria-label={stitek ?? `Vybarvi ${NAZEV_POHLEDU[smer]}`}>
      <div class="volba-mrizky-sit" style={{ gridTemplateColumns: `repeat(${sirka}, 44px)` }}>
        {m.flatMap((r, i) =>
          r.map((v, j) => (
            <button key={`${i}-${j}`} type="button" class={v ? `plny ${TRIDA[smer]}` : ''} aria-pressed={v ? 'true' : 'false'} aria-label={`řádek ${i + 1} shora, sloupec ${j + 1} zleva`} disabled={zakazano} onClick={() => prepni(i, j)} />
          )),
        )}
      </div>
      <div class="volba-bodu-radek">
        <span class="volba-bodu-stav" aria-live="polite">
          {pocet ? `Vybarveno čtverečků: ${pocet}` : 'Klikáním vybarvi, co v pohledu vidíš.'}
        </span>
        {!zakazano && pocet > 0 && (
          <button type="button" class="btn btn-ghost" onClick={() => onZmena('')}>
            Smazat
          </button>
        )}
      </div>
    </div>
  );
}
