import Postup from './Postup';
import Tex from './Tex';
import { nacistOperand, precti, resPostup, type Operace, type Zlomek } from '../lib/zlomky';
import { doplnPostup, porovnejPostup, rozsirNaPostup, rozsirPostup, texDoplneni, zkratPostup } from '../lib/zlomky-zaklady';
import type { ReseniZobrazeni } from '../lib/priklad';

interface Props {
  /** sčítání a odčítání: a op b */
  a?: string;
  op?: Operace;
  b?: string;
  /** krácení na základní tvar, např. zkrat="18/24" */
  zkrat?: string;
  /** rozšíření, např. rozsir="2/3" cislem={5}, nebo rozsir="3/4" na={20} */
  rozsir?: string;
  cislem?: number;
  na?: number;
  /** porovnání, např. porovnej="3/4" s="5/7" */
  porovnej?: string;
  s?: string;
  /** doplnění, např. dopln="6/8" jmenovatel={12} (nebo citatel={…}) */
  dopln?: string;
  jmenovatel?: number;
  citatel?: number;
  nadpis?: string;
}

function zlomek(zapis: string): Zlomek {
  const p = precti(zapis);
  if (!p) throw new Error(`ResenyPriklad: neplatný zápis ${zapis}`);
  return p.hodnota;
}

/** Řešený příklad v textu: postup se spočítá stejnou knihovnou jako kalkulačka. */
export default function ResenyPriklad(props: Props) {
  let r: ReseniZobrazeni & { zadaniTex: string };
  /** titulek: střídá se text a matematika (liché položky jsou LaTeX) */
  let titulek: string[];
  if (props.zkrat) {
    r = zkratPostup(zlomek(props.zkrat));
    titulek = ['zkrať na základní tvar ', r.zadaniTex];
  } else if (props.rozsir) {
    const z = zlomek(props.rozsir);
    if (props.na) {
      const x = rozsirNaPostup(z, props.na);
      if (!x) throw new Error(`ResenyPriklad: ${props.rozsir} nejde rozšířit na jmenovatele ${props.na}`);
      r = x;
      titulek = ['rozšiř ', r.zadaniTex, ` na jmenovatele ${props.na}`];
    } else {
      r = rozsirPostup(z, props.cislem ?? 2);
      titulek = ['rozšiř ', r.zadaniTex, ` číslem ${props.cislem ?? 2}`];
    }
  } else if (props.porovnej && props.s) {
    r = porovnejPostup(zlomek(props.porovnej), zlomek(props.s));
    titulek = ['porovnej ', r.zadaniTex.replace('?', '\\square')];
  } else if (props.dopln) {
    const d = {
      zlomek: zlomek(props.dopln),
      zname: props.citatel ? { kde: 'citatel' as const, hodnota: props.citatel } : { kde: 'jmenovatel' as const, hodnota: props.jmenovatel ?? 0 },
    };
    const x = doplnPostup(d);
    if (!x) throw new Error(`ResenyPriklad: doplnění ${props.dopln} nemá řešení`);
    r = x;
    titulek = ['doplň ', texDoplneni(d, '\\square')];
  } else {
    const A = nacistOperand(props.a ?? '');
    const B = nacistOperand(props.b ?? '');
    if (!A || !B || !props.op) throw new Error(`ResenyPriklad: neplatný zápis ${props.a} ${props.op} ${props.b}`);
    r = resPostup(A, props.op, B);
    titulek = ['', r.zadaniTex];
  }
  return (
    <div class="box box-postup reseny">
      <div class="box-title">
        <span>
          {props.nadpis ?? 'Řešený příklad'}:{' '}
          {titulek.map((t, i) => (i % 2 ? <Tex key={i} t={t} /> : t))}
        </span>
      </div>
      <Postup reseni={r} />
    </div>
  );
}
