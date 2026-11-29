import Postup from './Postup';
import Tex from './Tex';
import { nacistOperand, resPostup, type Operace } from '../lib/zlomky';

interface Props {
  a: string;
  op: Operace;
  b: string;
  nadpis?: string;
}

/** Řešený příklad v textu – postup se spočítá stejnou knihovnou jako kalkulačka. */
export default function ResenyPriklad({ a, op, b, nadpis }: Props) {
  const A = nacistOperand(a);
  const B = nacistOperand(b);
  if (!A || !B) throw new Error(`ResenyPriklad: neplatný zápis ${a} ${op} ${b}`);
  const r = resPostup(A, op, B);
  return (
    <div class="box box-postup reseny">
      <div class="box-title">
        {nadpis ?? 'Řešený příklad'}: <Tex t={r.zadaniTex} />
      </div>
      <Postup reseni={r} />
    </div>
  );
}
