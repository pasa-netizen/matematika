import Tex from './Tex';
import { tex, type Reseni } from '../lib/zlomky';

interface Props {
  reseni: Reseni;
  /** zobrazit nahoře celý příklad s výsledkem */
  sVysledkem?: boolean;
  /** výsledek zobrazit i jako smíšené číslo */
  smisene?: boolean;
}

/** Očíslovaný postup řešení krok za krokem. */
export default function Postup({ reseni, sVysledkem = true, smisene = true }: Props) {
  const v = reseni.vysledek;
  const vysledekTex =
    v.j !== 1 && Math.abs(v.c) >= v.j && smisene ? `${tex(v)} = ${tex(v, { smisene: true })}` : tex(v);
  return (
    <div class="postup-obal">
      <ol class="postup">
        {reseni.kroky.map((k, i) => (
          <li key={i}>
            <div>{k.popis}</div>
            {k.latex && <Tex class="krok-latex" t={k.latex} blok />}
          </li>
        ))}
      </ol>
      {sVysledkem && (
        <div class="vysledek-radek">
          <strong>Výsledek: </strong>
          <Tex t={`${reseni.zadaniTex} = ${vysledekTex}`} />
        </div>
      )}
    </div>
  );
}
