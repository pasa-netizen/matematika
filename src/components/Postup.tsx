import Tex from './Tex';
import TextSMat from './TextSMat';
import PisemnyVypocet from './PisemnyVypocet';
import OsaNerovnice from './OsaNerovnice';
import GrafSoustavy from './GrafSoustavy';
import GrafFunkce from './GrafFunkce';
import ObrazekTeleso from './ObrazekTeleso';
import ObrazekKruh from './ObrazekKruh';
import Diagram from './Diagram';
import { popisOsy } from '../lib/nerovnice';
import { tex } from '../lib/zlomky';
import type { ReseniZobrazeni } from '../lib/priklad';

interface Props {
  reseni: ReseniZobrazeni;
  /** zobrazit dole celý příklad s výsledkem */
  sVysledkem?: boolean;
  /** výsledek zobrazit i jako smíšené číslo */
  smisene?: boolean;
}

/** Očíslovaný postup řešení krok za krokem. */
export default function Postup({ reseni, sVysledkem = true, smisene = true }: Props) {
  let zaver = reseni.zaverTex;
  const v = reseni.vysledek;
  if (!zaver && v) {
    const vysledekTex = v.j !== 1 && Math.abs(v.c) >= v.j && smisene ? `${tex(v)} = ${tex(v, { smisene: true })}` : tex(v);
    zaver = `${reseni.zadaniTex} = ${vysledekTex}`;
  }
  return (
    <div class="postup-obal">
      <ol class="postup">
        {reseni.kroky.map((k, i) => (
          <li key={i}>
            <div>
              <TextSMat text={k.popis} />
            </div>
            {k.mrizka && <PisemnyVypocet m={k.mrizka} />}
            {k.latex && <Tex class="krok-latex" t={k.latex} blok />}
            {k.osaNer && <OsaNerovnice od={k.osaNer.od} do={k.osaNer.do} m={k.osaNer.m} obor={k.osaNer.obor} popis={popisOsy(k.osaNer)} />}
            {k.grafSoustavy && <GrafSoustavy g={k.grafSoustavy} />}
            {k.grafFunkce && <GrafFunkce g={k.grafFunkce} />}
            {k.teleso && <ObrazekTeleso o={k.teleso} />}
            {k.kruh && <ObrazekKruh o={k.kruh} />}
            {k.diagram && <Diagram d={k.diagram} />}
          </li>
        ))}
      </ol>
      {sVysledkem && zaver && (
        <div class="vysledek-radek">
          <strong>Výsledek: </strong>
          {/^\\text\{[^{}$\\]{16,}\}$/.test(zaver) ? <span class="vysledek-text">{zaver.slice(6, -1)}</span> : <Tex t={zaver} />}
        </div>
      )}
    </div>
  );
}
