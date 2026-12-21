import { useState } from 'preact/hooks';
import Tex from './Tex';
import ObrazekShodnost from './ObrazekShodnost';
import { bodyZeStran, PERMUTACE, premisti, ZNENI, type Bod, type TrojObr, type Trojice } from '../lib/shodnost';

/**
 * Interaktivní model k tématu 2.32 (RVP ZV9-007). Režim „Stačí tři údaje?“: žák nastaví tři
 * údaje (sss, sus, usu, dvě strany a úhel proti jedné z nich, tři úhly) a vidí, kolik různých
 * trojúhelníků z nich vznikne: právě jeden (věta platí), dva (úhel proti kratší straně), žádný,
 * nebo nekonečně mnoho různě velkých (tři úhly). Konstrukce: kružnice (oblouky) a polopřímky
 * ze strany AB. Režim „Odpovídající prvky“: shodný trojúhelník KLM je přemístěný (posunutí,
 * otočení, překlopení) a jinak pojmenovaný; vybraná strana nebo úhel se zvýrazní v obou a ukáže
 * se zápis shodnosti.
 */

type Rezim = 'kolik' | 'prirazeni';
type Udaje = 'sss' | 'sus' | 'usu' | 'ssu' | 'uuu';

const UDAJE: [Udaje, string][] = [
  ['sss', 'tři strany'],
  ['sus', 'dvě strany a úhel mezi nimi'],
  ['usu', 'strana a dva úhly u ní'],
  ['ssu', 'dvě strany a úhel proti jedné z nich'],
  ['uuu', 'tři úhly'],
];

const cz = (x: number) => String(Math.round(x * 10) / 10).replace('.', ',');
const rad = (d: number) => (d * Math.PI) / 180;

function Posuvnik({ id, popis, hodnota, min, max, krok, jednotka, onZmena }: { id: string; popis: string; hodnota: number; min: number; max: number; krok: number; jednotka: string; onZmena: (x: number) => void }) {
  return (
    <div class="msh-posuvnik">
      <label for={id}>
        {popis} = <strong>{cz(hodnota)}{jednotka}</strong>
      </label>
      <input id={id} type="range" min={min} max={max} step={krok} value={hodnota} onInput={(e) => onZmena(Number((e.target as HTMLInputElement).value))} />
    </div>
  );
}

export default function ModelShodnost({ vychozi }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi ?? 'kolik');
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{rezim === 'kolik' ? 'Stačí tři údaje?' : 'Odpovídající prvky'}</h3>
        </div>
        <div class="seg" role="group" aria-label="Model">
          <button type="button" aria-pressed={rezim === 'kolik'} onClick={() => setRezim('kolik')}>
            Tři údaje
          </button>
          <button type="button" aria-pressed={rezim === 'prirazeni'} onClick={() => setRezim('prirazeni')}>
            Přiřazení
          </button>
        </div>
      </div>
      {rezim === 'kolik' ? <Kolik /> : <Prirazeni />}
      <style>{`
        .msh-volby { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin-bottom: 10px; }
        .msh-volby .btn { padding: 6px 10px; font-size: .9rem; }
        .msh-volby .btn[aria-pressed="true"] { background: var(--accent-soft); border-color: var(--accent); color: var(--ink); font-weight: 700; }
        .msh-posuvniky { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 6px 16px; margin: 4px 0 8px; }
        .msh-posuvnik label { display: block; font-size: .92rem; color: var(--ink-2); }
        .msh-posuvnik input { width: 100%; accent-color: var(--accent); }
        .msh-obrazek { max-width: 440px; margin: 0 auto; }
        .msh-verdikt { margin: 8px 0 0; text-align: center; font-weight: 700; }
        .msh-ok { color: var(--ok); }
        .msh-pozor { color: var(--accent); }
        .msh-komentar { margin: 6px 0 0; color: var(--ink-2); text-align: center; }
        .msh-zapis { text-align: center; font-size: 1.1rem; margin: 6px 0; overflow-x: auto; overflow-y: hidden; }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Stačí tři údaje?

interface Vysledek {
  troj: Trojice<Bod>[];
  kruznice: { s: Bod; r: number }[];
  paprsky: { z: Bod; uhel: number }[];
  verdikt: string;
  ok: boolean;
  komentar: string;
}

function sestroj(u: Udaje, a: number, b: number, c: number, al: number, be: number): Vysledek {
  const A: Bod = [0, 0];
  const B: Bod = [c, 0];
  const nic = (proc: string): Vysledek => ({ troj: [], kruznice: [], paprsky: [], verdikt: 'Trojúhelník nevznikne.', ok: false, komentar: proc });
  switch (u) {
    case 'sss': {
      const kruznice = [
        { s: A, r: b },
        { s: B, r: a },
      ];
      const m = Math.max(a, b, c);
      if (a + b + c - m <= m + 1e-9) return { ...nic('Strany nesplňují trojúhelníkovou nerovnost: kružnice se neprotnou.'), kruznice };
      return { troj: [bodyZeStran([a, b, c])], kruznice, paprsky: [], verdikt: 'Vznikne právě jeden trojúhelník.', ok: true, komentar: `Kružnice z bodu A (poloměr b) a z bodu B (poloměr a) se nad stranou AB protnou v jediném bodě C. ${ZNENI.sss}` };
    }
    case 'sus': {
      const C: Bod = [b * Math.cos(rad(al)), b * Math.sin(rad(al))];
      return { troj: [[A, B, C]], kruznice: [], paprsky: [{ z: A, uhel: al }], verdikt: 'Vznikne právě jeden trojúhelník.', ok: true, komentar: `Na rameno úhlu α naneseš délku b. Bod C je jediný. ${ZNENI.sus}` };
    }
    case 'usu': {
      const paprsky = [
        { z: A, uhel: al },
        { z: B, uhel: 180 - be },
      ];
      if (al + be >= 180) return { ...nic('Úhly α a β mají dohromady aspoň 180°, ramena se nad stranou AB nepotkají.'), paprsky };
      const g = 180 - al - be;
      const bb = (c * Math.sin(rad(be))) / Math.sin(rad(g));
      const C: Bod = [bb * Math.cos(rad(al)), bb * Math.sin(rad(al))];
      return { troj: [[A, B, C]], kruznice: [], paprsky, verdikt: 'Vznikne právě jeden trojúhelník.', ok: true, komentar: `Ramena úhlů u obou konců strany AB se protnou v jediném bodě C. ${ZNENI.usu}` };
    }
    case 'ssu': {
      // úhel α u A, strana a = |BC| leží proti němu; průsečíky polopřímky z A s kružnicí (B, a)
      const kruznice = [{ s: B, r: a }];
      const paprsky = [{ z: A, uhel: al }];
      const d: Bod = [Math.cos(rad(al)), Math.sin(rad(al))];
      // |t·d − B|² = a²  →  t² − 2t·c·cos α + c² − a² = 0
      const p = c * d[0];
      const D = p * p - (c * c - a * a);
      const ts = D < -1e-9 ? [] : D < 1e-9 ? [p] : [p - Math.sqrt(D), p + Math.sqrt(D)];
      const kladne = ts.filter((t) => t > 1e-6);
      const troj = kladne.map((t) => [A, B, [t * d[0], t * d[1]] as Bod] as Trojice<Bod>);
      if (!troj.length) return { ...nic('Strana a je moc krátká: kružnice z bodu B na rameno úhlu α nedosáhne.'), kruznice, paprsky };
      if (troj.length === 2)
        return { troj, kruznice, paprsky, verdikt: 'Vzniknou dva různé trojúhelníky!', ok: false, komentar: 'Úhel α leží proti kratší straně (a < c). Kružnice protne rameno úhlu dvakrát, oba trojúhelníky mají stejné strany a, c i úhel α, a přesto nejsou shodné. Proto věta Ssu chce úhel proti větší straně.' };
      return {
        troj,
        kruznice,
        paprsky,
        verdikt: 'Vznikne právě jeden trojúhelník.',
        ok: true,
        komentar: a > c + 1e-9 ? `Úhel α leží proti větší straně (a > c). Druhý průsečík kružnice leží za bodem A, na rameni úhlu není. ${ZNENI.Ssu}` : 'Kružnice se ramene úhlu jen dotkne, nebo ho protne jen jednou. Zkus zmenšit stranu a pod délku c.',
      };
    }
    case 'uuu': {
      if (al + be >= 180) return nic('Úhly α a β mají dohromady aspoň 180°, na úhel γ nic nezbude.');
      const g = 180 - al - be;
      const troj = [3, 5, 7].map((cc) => {
        const bb = (cc * Math.sin(rad(be))) / Math.sin(rad(g));
        return [A, [cc, 0], [bb * Math.cos(rad(al)), bb * Math.sin(rad(al))]] as Trojice<Bod>;
      });
      return { troj, kruznice: [], paprsky: [], verdikt: 'Trojúhelníků je nekonečně mnoho.', ok: false, komentar: `Všechny mají úhly α = ${cz(al)}°, β = ${cz(be)}°, γ = ${cz(g)}°, ale jsou různě velké. Mají stejný tvar (jsou podobné), shodné nejsou. Tři úhly ke shodnosti nestačí.` };
    }
  }
}

function Kolik() {
  const [u, setU] = useState<Udaje>('ssu');
  const [a, setA] = useState(4.5);
  const [b, setB] = useState(5);
  const [c, setC] = useState(6.5);
  const [al, setAl] = useState(40);
  const [be, setBe] = useState(60);
  const v = sestroj(u, a, b, c, al, be);
  const potrebuji: Record<Udaje, ('a' | 'b' | 'c' | 'al' | 'be')[]> = { sss: ['a', 'b', 'c'], sus: ['b', 'c', 'al'], usu: ['c', 'al', 'be'], ssu: ['a', 'c', 'al'], uuu: ['al', 'be'] };
  const pot = potrebuji[u];
  const barvy: ('a' | 'b' | 'c')[] = ['a', 'b', 'c'];
  const troj: TrojObr[] = v.troj.map((T, i) => ({
    body: T,
    v: (v.troj.length > 1 && u === 'ssu' ? ['A', 'B', `C${i + 1}`] : ['A', 'B', 'C']) as Trojice<string>,
    uhly: [pot.includes('al') ? '' : null, pot.includes('be') ? '' : null, null],
    barva: barvy[i % 3],
  }));
  // u tří úhlů jména vrcholů jen u největšího trojúhelníku
  if (u === 'uuu') troj.forEach((t, i) => i < troj.length - 1 && (t.v = ['', '', '']));
  // když trojúhelník nevznikne, ukáže se aspoň strana AB
  const obrazek = { troj: troj.length ? troj : [{ body: [[0, 0], [c, 0], [c / 2, 0.001]] as Trojice<Bod>, v: ['A', 'B', ''] as Trojice<string> }], spolecne: true };
  return (
    <>
      <div class="msh-volby" role="group" aria-label="Které tři údaje znáš">
        {UDAJE.map(([k, t]) => (
          <button key={k} type="button" class="btn btn-ghost" aria-pressed={u === k} onClick={() => setU(k)}>
            {t}
          </button>
        ))}
      </div>
      <div class="msh-posuvniky">
        {pot.includes('c') && <Posuvnik id="msh-c" popis="c = |AB|" hodnota={c} min={2} max={9} krok={0.5} jednotka=" cm" onZmena={setC} />}
        {pot.includes('b') && <Posuvnik id="msh-b" popis="b = |AC|" hodnota={b} min={2} max={9} krok={0.5} jednotka=" cm" onZmena={setB} />}
        {pot.includes('a') && <Posuvnik id="msh-a" popis="a = |BC|" hodnota={a} min={1} max={9} krok={0.5} jednotka=" cm" onZmena={setA} />}
        {pot.includes('al') && <Posuvnik id="msh-al" popis="α" hodnota={al} min={10} max={160} krok={5} jednotka="°" onZmena={setAl} />}
        {pot.includes('be') && <Posuvnik id="msh-be" popis="β" hodnota={be} min={10} max={160} krok={5} jednotka="°" onZmena={setBe} />}
      </div>
      <div class="msh-obrazek">
        <ObrazekShodnost
          o={obrazek}
          popis={`${v.verdikt} ${v.komentar}`}
          pod={(S, m) => (
            <>
              {v.kruznice.map((k, i) => {
                const s = S(k.s);
                return <circle key={`k${i}`} cx={s[0].toFixed(1)} cy={s[1].toFixed(1)} r={(k.r * m).toFixed(1)} class="osh-kruznice" />;
              })}
              {v.paprsky.map((p, i) => {
                const z = S(p.z);
                const k = S([p.z[0] + 30 * Math.cos(rad(p.uhel)), p.z[1] + 30 * Math.sin(rad(p.uhel))]);
                return <line key={`p${i}`} x1={z[0].toFixed(1)} y1={z[1].toFixed(1)} x2={k[0].toFixed(1)} y2={k[1].toFixed(1)} class="osh-paprsek" />;
              })}
            </>
          )}
        />
      </div>
      <p class={`msh-verdikt ${v.ok ? 'msh-ok' : 'msh-pozor'}`} aria-live="polite">
        {v.verdikt}
      </p>
      <p class="msh-komentar">{v.komentar}</p>
    </>
  );
}

// ---------------------------------------------------------------------------
// Odpovídající prvky

type Poloha = 'posunuti' | 'otoceni' | 'preklopeni';
const POLOHY: [Poloha, string][] = [
  ['posunuti', 'posunutí'],
  ['otoceni', 'otočení'],
  ['preklopeni', 'překlopení'],
];

const STRANY_T: Trojice<number> = [7, 5.5, 6.5];
const ABC: Trojice<string> = ['A', 'B', 'C'];
const KLM: Trojice<string> = ['K', 'L', 'M'];
const RECKE1 = ['α', 'β', 'γ'];
const RECKE2 = ['κ', 'λ', 'μ'];
type Prvek = { typ: 's' | 'u'; i: number };
const PRVKY: [Prvek, string][] = [
  [{ typ: 's', i: 2 }, 'AB'],
  [{ typ: 's', i: 0 }, 'BC'],
  [{ typ: 's', i: 1 }, 'AC'],
  [{ typ: 'u', i: 0 }, 'α'],
  [{ typ: 'u', i: 1 }, 'β'],
  [{ typ: 'u', i: 2 }, 'γ'],
];
const stranaJm = (v: Trojice<string>, i: number) => (i === 0 ? v[1] + v[2] : i === 1 ? v[0] + v[2] : v[0] + v[1]);

function Prirazeni() {
  const [poloha, setPoloha] = useState<Poloha>('otoceni');
  const [pi, setPi] = useState(3);
  const [vyber, setVyber] = useState<Prvek>({ typ: 's', i: 2 });
  const p = PERMUTACE[pi];
  const T = bodyZeStran(STRANY_T);
  const M = poloha === 'posunuti' ? T : poloha === 'otoceni' ? premisti(T, 150) : premisti(T, 20, true);
  const B: Bod[] = [];
  for (let i = 0; i < 3; i++) B[p[i]] = M[i];
  const k = p[vyber.i];
  const zv1 = vyber.typ === 's' ? { strany: [vyber.i] } : { uhly: [vyber.i] };
  const zv2 = vyber.typ === 's' ? { strany: [k] } : { uhly: [k] };
  const popis1 = STRANY_T.map((x) => cz(x)) as Trojice<string>;
  const popis2 = [0, 1, 2].map((j) => cz(STRANY_T[p.indexOf(j)])) as Trojice<string>;
  const zapis = p.map((j) => KLM[j]).join('');
  const text =
    vyber.typ === 's'
      ? `Straně ${stranaJm(ABC, vyber.i)} odpovídá strana ${stranaJm(KLM, k)}: |${stranaJm(ABC, vyber.i)}| = |${stranaJm(KLM, k)}| = ${cz(STRANY_T[vyber.i])} cm.`
      : `Úhlu ${RECKE1[vyber.i]} u vrcholu ${ABC[vyber.i]} odpovídá úhel ${RECKE2[k]} u vrcholu ${KLM[k]}.`;
  return (
    <>
      <div class="msh-volby" role="group" aria-label="Jak je trojúhelník KLM přemístěný">
        {POLOHY.map(([x, t]) => (
          <button key={x} type="button" class="btn btn-ghost" aria-pressed={poloha === x} onClick={() => setPoloha(x)}>
            {t}
          </button>
        ))}
        <button type="button" class="btn btn-ghost" onClick={() => setPi((pi + 1) % 6)}>
          jiné pojmenování
        </button>
      </div>
      <div class="msh-volby" role="group" aria-label="Vyber stranu nebo úhel trojúhelníku ABC">
        {PRVKY.map(([x, t]) => (
          <button key={t} type="button" class="btn btn-ghost" aria-pressed={x.typ === vyber.typ && x.i === vyber.i} onClick={() => setVyber(x)}>
            {t}
          </button>
        ))}
      </div>
      <ObrazekShodnost
        o={{
          troj: [
            { body: T, v: ABC, strany: popis1, zvyrazni: zv1, barva: 'a' },
            { body: B as Trojice<Bod>, v: KLM, strany: popis2, zvyrazni: zv2, barva: 'b' },
          ],
        }}
        popis={`Trojúhelník ABC a shodný trojúhelník KLM po ${POLOHY.find((x) => x[0] === poloha)![1]}. ${text}`}
      />
      <div class="msh-zapis" aria-live="polite">
        <Tex t={`\\triangle ABC \\cong \\triangle ${zapis}`} />
      </div>
      <p class="msh-komentar">
        {text} Vrchol A padne na {KLM[p[0]]}, B na {KLM[p[1]]}, C na {KLM[p[2]]}, proto v zápisu píšeš {zapis}.
      </p>
    </>
  );
}
