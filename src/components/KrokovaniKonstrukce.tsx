import { useState } from 'preact/hooks';
import ObrazekKonstrukce from './ObrazekKonstrukce';
import TextSMat from './TextSMat';
import ZapisKonstrukce from './ZapisKonstrukce';
import { obrazekKonstrukce, type VysledekK } from '../lib/konstrukce';
import { textBezTex } from '../lib/priklad';

interface Props {
  v: VysledekK;
  /** začít hotovou konstrukcí (výchozí: prvním krokem) */
  hotova?: boolean;
}

/** Konstrukce krok za krokem: obrázek, tlačítka, slovní popis a symbolický zápis kroku (téma 2.33). */
export default function KrokovaniKonstrukce({ v, hotova }: Props) {
  const n = v.kroky.length;
  const [k, setK] = useState(hotova ? 99 : 0);
  const krok = Math.min(k, n - 1);
  const posledni = krok === n - 1;
  const o = obrazekKonstrukce(v);
  return (
    <div class="krokovani">
      <div class="krokovani-obsah">
        <div>
          <ObrazekKonstrukce o={o} krok={krok} popis={`${v.nazev}, krok ${krok + 1} z ${n}: ${textBezTex(v.kroky[krok].popis)}`} />
          <div class="krokovani-tlacitka">
            <button type="button" class="btn btn-ghost" disabled={krok === 0} onClick={() => setK(0)} aria-label="Na začátek">
              ⏮
            </button>
            <button type="button" class="btn btn-ghost" disabled={krok === 0} onClick={() => setK(krok - 1)}>
              ← Zpět
            </button>
            <button type="button" class="btn btn-primary" disabled={posledni} onClick={() => setK(krok + 1 === n - 1 ? 99 : krok + 1)}>
              Další krok →
            </button>
          </div>
        </div>
        <div class="krokovani-text">
          <p class="krokovani-popis" aria-live="polite">
            <strong>
              Krok {krok + 1} z {n}:{' '}
            </strong>
            <TextSMat text={v.kroky[krok].popis} />
          </p>
          <ZapisKonstrukce z={v.kroky.map((x) => x.zapis)} aktivni={krok} onKrok={(i) => setK(i === n - 1 ? 99 : i)} />
        </div>
      </div>
    </div>
  );
}
