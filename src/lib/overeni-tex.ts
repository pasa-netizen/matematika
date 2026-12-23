// Ověřování výpočtů zapsaných v LaTeXu: najde řetězce typu „a = b = c“ nebo „a < b“
// s čísly a zlomky, každou stranu přesně vyhodnotí a zkontroluje, že vztah platí.
// Části, které nejsou čistě číselné (text, otazník, proměnné), přeskočí.

import { porovnejTex } from './mnohocleny.ts';

/** Přesné racionální číslo v BigInt: čísla jako 10²⁴ se nesmějí zaokrouhlit. */
interface Q {
  c: bigint;
  j: bigint;
}

const absB = (x: bigint) => (x < 0n ? -x : x);
function nsdB(a: bigint, b: bigint): bigint {
  a = absB(a);
  b = absB(b);
  while (b) [a, b] = [b, a % b];
  return a;
}
const q = (c: bigint | number, j: bigint | number = 1n): Q => {
  let cc = BigInt(c);
  let jj = BigInt(j);
  if (jj === 0n) throw new Error('dělení nulou');
  if (jj < 0n) [cc, jj] = [-cc, -jj];
  const d = nsdB(cc, jj) || 1n;
  return { c: cc / d, j: jj / d };
};
const P10 = (k: number) => 10n ** BigInt(k);
const plus = (a: Q, b: Q) => q(a.c * b.j + b.c * a.j, a.j * b.j);
const minus = (a: Q, b: Q) => q(a.c * b.j - b.c * a.j, a.j * b.j);
const krat = (a: Q, b: Q) => q(a.c * b.c, a.j * b.j);
const deleno = (a: Q, b: Q) => q(a.c * b.j, a.j * b.c);
const naCislo = (a: Q) => Number(a.c) / Number(a.j);

/** Goniometrické funkce úhlu ve stupních (téma 2.39). */
type Fce = 'sin' | 'cos' | 'tg';

type Token =
  | { t: 'num'; v: Q }
  | { t: 'op'; v: string }
  | { t: 'frac' }
  | { t: 'sqrt'; k: number }
  | { t: 'pi' }
  | { t: 'fce'; v: Fce }
  | { t: '^' }
  | { t: '(' }
  | { t: ')' }
  | { t: '{' }
  | { t: '}' }
  | { t: '|' };

class NelzeVyhodnotit extends Error {}
/** odmocnina, která není racionální: výraz se vyhodnotí znovu přibližně */
class Iracionalni extends Error {}
/** odmocnina ze záporného čísla: výraz nemá hodnotu */
class Neexistuje extends Error {}

function tokenizuj(s: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (s.startsWith('\\frac', i)) {
      out.push({ t: 'frac' });
      i += 5;
      continue;
    }
    if (s.startsWith('\\sqrt', i)) {
      i += 5;
      const m = s.slice(i).match(/^\s*\[\s*(\d+)\s*\]/);
      if (m) i += m[0].length;
      out.push({ t: 'sqrt', k: m ? Number(m[1]) : 2 });
      continue;
    }
    // Ludolfovo číslo (téma 2.23): iracionální, výraz s ním se vyhodnotí přibližně
    if (/^\\pi(?![a-zA-Z])/.test(s.slice(i))) {
      out.push({ t: 'pi' });
      i += 3;
      continue;
    }
    // sinus, kosinus a tangens (téma 2.39): úhel je ve stupních, hodnota se počítá přibližně
    const fce = /^\\(sin|cos|tg)(?![a-zA-Z])/.exec(s.slice(i));
    if (fce) {
      out.push({ t: 'fce', v: fce[1] as Fce });
      i += fce[0].length;
      continue;
    }
    if (s.startsWith('\\cdot', i)) {
      out.push({ t: 'op', v: '*' });
      i += 5;
      continue;
    }
    if (s.startsWith('\\times', i)) {
      out.push({ t: 'op', v: '*' });
      i += 6;
      continue;
    }
    const m = s.slice(i).match(/^\d+(\.\d+)?/);
    if (m) {
      const [cele, des = ''] = m[0].split('.');
      out.push({ t: 'num', v: q(BigInt(cele + des), P10(des.length)) });
      i += m[0].length;
      continue;
    }
    if ('+-'.includes(ch)) out.push({ t: 'op', v: ch });
    else if (ch === '·' || ch === '*') out.push({ t: 'op', v: '*' });
    else if (ch === ':' || ch === '/') out.push({ t: 'op', v: '/' });
    else if (ch === '^') out.push({ t: '^' });
    else if (ch === '(' || ch === '[') out.push({ t: '(' });
    else if (ch === ')' || ch === ']') out.push({ t: ')' });
    else if (ch === '{') out.push({ t: '{' });
    else if (ch === '}') out.push({ t: '}' });
    else if (ch === '|') out.push({ t: '|' });
    else throw new NelzeVyhodnotit(ch);
    i++;
  }
  return out;
}

/** Aritmetika, ve které se výraz vyhodnocuje: přesně (zlomky), nebo přibližně (iracionální odmocniny). */
interface Aritmetika<T> {
  cislo: (v: Q) => T;
  plus: (a: T, b: T) => T;
  minus: (a: T, b: T) => T;
  krat: (a: T, b: T) => T;
  deleno: (a: T, b: T) => T;
  abs: (a: T) => T;
  /** celé číslo, nebo null */
  cele: (a: T) => number | null;
  mocnina: (a: T, n: number) => T;
  odmocnina: (a: T, k: number) => T;
  /** číslo π */
  pi: () => T;
  /** goniometrická funkce úhlu ve stupních */
  gon: (f: Fce, a: T) => T;
}

/** k-tá odmocnina z nezáporného celého čísla, když je celá, jinak null. */
function celaOdmocnina(n: bigint, k: number): bigint | null {
  if (n < 2n) return n;
  const K = BigInt(k);
  // Newtonova metoda v celých číslech, start nad odmocninou
  let x = 1n << BigInt(Math.ceil(n.toString(2).length / k) + 1);
  for (;;) {
    const y = ((K - 1n) * x + n / x ** (K - 1n)) / K;
    if (y >= x) break;
    x = y;
  }
  return x ** K === n ? x : null;
}

const PRESNE: Aritmetika<Q> = {
  cislo: (v) => v,
  plus,
  minus,
  krat,
  deleno,
  abs: (a) => q(absB(a.c), a.j),
  cele: (a) => (a.j === 1n && absB(a.c) <= 1000n ? Number(a.c) : null),
  mocnina: (a, n) => {
    if (n < 0) return deleno(q(1), PRESNE.mocnina(a, -n));
    if (n > 200) throw new NelzeVyhodnotit('exponent');
    return q(a.c ** BigInt(n), a.j ** BigInt(n));
  },
  odmocnina: (a, k) => {
    if (a.c < 0n && k % 2 === 0) throw new Neexistuje();
    const c = celaOdmocnina(absB(a.c), k);
    const j = celaOdmocnina(a.j, k);
    if (c === null || j === null) throw new Iracionalni();
    return q(a.c < 0n ? -c : c, j);
  },
  pi: () => {
    throw new Iracionalni();
  },
  gon: (f, a) => {
    // jediné ostré úhly s racionální hodnotou i velikostí ve stupních: sin 30° = cos 60° = 1/2, tg 45° = 1
    if (a.j === 1n && ((f === 'sin' && a.c === 30n) || (f === 'cos' && a.c === 60n))) return q(1, 2);
    if (a.j === 1n && f === 'tg' && a.c === 45n) return q(1);
    throw new Iracionalni();
  },
};

const PRIBLIZNE: Aritmetika<number> = {
  cislo: (v) => naCislo(v),
  plus: (a, b) => a + b,
  minus: (a, b) => a - b,
  krat: (a, b) => a * b,
  deleno: (a, b) => {
    if (b === 0) throw new Error('dělení nulou');
    return a / b;
  },
  abs: Math.abs,
  cele: (a) => (Number.isInteger(a) ? a : null),
  mocnina: (a, n) => a ** n,
  odmocnina: (a, k) => {
    if (a < 0 && k % 2 === 0) throw new Neexistuje();
    return k === 2 ? Math.sqrt(a) : k === 3 ? Math.cbrt(a) : Math.sign(a) * Math.abs(a) ** (1 / k);
  },
  pi: () => Math.PI,
  gon: (f, a) => {
    const x = (a * Math.PI) / 180;
    if (f === 'tg' && Math.abs(Math.cos(x)) < 1e-12) throw new Neexistuje();
    return f === 'sin' ? Math.sin(x) : f === 'cos' ? Math.cos(x) : Math.tan(x);
  },
};

function vyhodnotTokeny<T>(tok: Token[], A: Aritmetika<T>): T {
  let i = 0;
  const peek = () => tok[i];
  const ber = () => tok[i++];
  const ocekavej = (t: Token['t']) => {
    const x = ber();
    if (!x || x.t !== t) throw new NelzeVyhodnotit(t);
  };

  function vyraz(): T {
    let v = clen();
    while (peek()?.t === 'op' && ((peek() as { v: string }).v === '+' || (peek() as { v: string }).v === '-')) {
      const op = (ber() as { v: string }).v;
      const w = clen();
      v = op === '+' ? A.plus(v, w) : A.minus(v, w);
    }
    return v;
  }
  function clen(): T {
    let v = cinitel();
    while (peek()?.t === 'op' && ((peek() as { v: string }).v === '*' || (peek() as { v: string }).v === '/')) {
      const op = (ber() as { v: string }).v;
      const w = cinitel();
      v = op === '*' ? A.krat(v, w) : A.deleno(v, w);
    }
    return v;
  }
  function cinitel(): T {
    const x = peek();
    if (x?.t === 'op' && x.v === '-') {
      ber();
      return A.minus(A.cislo(q(0)), cinitel());
    }
    if (x?.t === 'op' && x.v === '+') {
      ber();
      return cinitel();
    }
    return mocnina();
  }
  function argument(): T {
    // \frac{…}{…}, \sqrt{…} nebo exponent ^{…}
    const x = peek();
    if (x?.t === '{') {
      ber();
      const v = vyraz();
      ocekavej('}');
      return v;
    }
    throw new NelzeVyhodnotit('argument');
  }
  function zlomek(): T {
    // podporuje i \frac12 (dvě jednomístné číslice)
    const x = peek();
    if (x?.t === 'num' && x.v.j === 1n && x.v.c >= 10n && x.v.c < 100n) {
      ber();
      return A.cislo(q(x.v.c / 10n, x.v.c % 10n));
    }
    const a = argument();
    const b = argument();
    return A.deleno(a, b);
  }
  /** základ s případným exponentem: 3^2, 0{,}2^3, (−2)^3, 10^{-2} */
  function mocnina(): T {
    const z = zaklad();
    if (peek()?.t !== '^') return z;
    ber();
    let n: number | null;
    const x = peek();
    if (x?.t === 'num') {
      // bez složených závorek patří k exponentu jen jedna číslice
      if (x.v.j !== 1n || x.v.c > 9n) throw new NelzeVyhodnotit('exponent');
      ber();
      n = Number(x.v.c);
    } else n = A.cele(argument());
    if (n === null) throw new NelzeVyhodnotit('exponent');
    return A.mocnina(z, n);
  }
  function zaklad(): T {
    const x = ber();
    if (!x) throw new NelzeVyhodnotit('konec');
    if (x.t === 'num') {
      // smíšené číslo: číslo hned následované zlomkem
      if (peek()?.t === 'frac') {
        ber();
        return A.plus(A.cislo(x.v), zlomek());
      }
      // 2\sqrt{3} i 10\pi jsou součiny
      if (peek()?.t === 'sqrt' || peek()?.t === 'pi' || peek()?.t === 'fce') return A.krat(A.cislo(x.v), mocnina());
      return A.cislo(x.v);
    }
    if (x.t === 'pi') return A.pi();
    if (x.t === 'fce') {
      // \sin^2 35^\circ je (\sin 35^\circ)^2; jiný exponent (sin^{-1}) se neověřuje
      let n = 1;
      if (peek()?.t === '^') {
        ber();
        const e = ber();
        if (e?.t !== 'num' || e.v.j !== 1n || e.v.c !== 2n) throw new NelzeVyhodnotit('exponent funkce');
        n = 2;
      }
      return A.mocnina(A.gon(x.v, zaklad()), n);
    }
    if (x.t === 'frac') return zlomek();
    if (x.t === 'sqrt') {
      const y = peek();
      if (y?.t === 'num' && y.v.j === 1n && y.v.c <= 9n) {
        ber();
        return A.odmocnina(A.cislo(y.v), x.k);
      }
      return A.odmocnina(argument(), x.k);
    }
    if (x.t === '(') {
      const v = vyraz();
      ocekavej(')');
      return v;
    }
    if (x.t === '{') {
      const v = vyraz();
      ocekavej('}');
      return v;
    }
    if (x.t === '|') {
      // absolutní hodnota |…|
      const v = vyraz();
      ocekavej('|');
      return A.abs(v);
    }
    throw new NelzeVyhodnotit(x.t);
  }

  const v = vyraz();
  if (i !== tok.length) throw new NelzeVyhodnotit('zbytek');
  return v;
}

/** Hodnota výrazu: přesná (zlomek), přibližná (je v ní iracionální odmocnina), nebo žádná (odmocnina ze záporného čísla). */
export type Hodnota = { q: Q } | { f: number } | { nic: true };

const jeNelze = (e: unknown) => e instanceof NelzeVyhodnotit || (e instanceof Error && e.message === 'dělení nulou');

/** Vyhodnotí číselný výraz v LaTeXu přesně. Vrátí null, pokud výraz není čistě číselný nebo jeho hodnota není racionální. */
export function vyhodnot(latex: string): { c: number; j: number } | null {
  const h = vyhodnotHodnotu(latex);
  return h && 'q' in h ? { c: Number(h.q.c), j: Number(h.q.j) } : null;
}

/** Vyhodnotí číselný výraz v LaTeXu, i s iracionálními odmocninami (pak přibližně). */
export function vyhodnotHodnotu(latex: string): Hodnota | null {
  let tok: Token[];
  try {
    tok = tokenizuj(latex);
  } catch (e) {
    if (jeNelze(e)) return null;
    throw e;
  }
  try {
    return { q: vyhodnotTokeny(tok, PRESNE) };
  } catch (e) {
    if (e instanceof Neexistuje) return { nic: true };
    if (!(e instanceof Iracionalni)) {
      if (jeNelze(e)) return null;
      throw e;
    }
  }
  try {
    const f = vyhodnotTokeny(tok, PRIBLIZNE);
    return Number.isFinite(f) ? { f } : null;
  } catch (e) {
    if (e instanceof Neexistuje) return { nic: true };
    if (jeNelze(e)) return null;
    throw e;
  }
}

/** ≐ je zaokrouhlení: pravá strana musí být levá strana zaokrouhlená na řád poslední platné číslice. */
type Vztah = '=' | '<' | '>' | '<=' | '>=' | '!=' | '≐';

const VZTAHY: [RegExp, Vztah][] = [
  [/^\\leq?(?![a-zA-Z])/, '<='],
  [/^\\geq?(?![a-zA-Z])/, '>='],
  [/^\\neq?(?![a-zA-Z])/, '!='],
  [/^\\doteq(?![a-zA-Z])/, '≐'],
  [/^≐/, '≐'],
  [/^\\lt(?![a-zA-Z])/, '<'],
  [/^\\gt(?![a-zA-Z])/, '>'],
  [/^≤/, '<='],
  [/^≥/, '>='],
  [/^≠/, '!='],
  [/^=/, '='],
  [/^</, '<'],
  [/^>/, '>'],
];

function platiPresne(a: Q, v: Vztah, b: Q): boolean {
  const d = a.c * b.j - b.c * a.j;
  return platiRozdil(d < 0n ? -1 : d > 0n ? 1 : 0, v);
}

function platiRozdil(znamenko: number, v: Vztah): boolean {
  switch (v) {
    case '=':
      return znamenko === 0;
    case '<':
      return znamenko < 0;
    case '>':
      return znamenko > 0;
    case '<=':
      return znamenko <= 0;
    case '>=':
      return znamenko >= 0;
    case '!=':
      return znamenko !== 0;
    case '≐':
      throw new Error('≐ se ověřuje funkcí platiZaokrouhleni');
  }
}

const priblizne = (h: { q: Q } | { f: number }) => ('q' in h ? naCislo(h.q) : h.f);

/** Vztah mezi dvěma hodnotami; s iracionální hodnotou porovnává přibližně (rozdíl pod 10⁻⁹ je rovnost). */
function plati(a: Hodnota, v: Vztah, b: Hodnota): boolean {
  if ('nic' in a || 'nic' in b) return v === '!=';
  if ('q' in a && 'q' in b) return platiPresne(a.q, v, b.q);
  const x = priblizne(a);
  const y = priblizne(b);
  const eps = 1e-9 * Math.max(1, Math.abs(x), Math.abs(y));
  const d = x - y;
  return platiRozdil(Math.abs(d) < eps ? 0 : Math.sign(d), v);
}

/**
 * a ≐ b, kde b je zapsané číslo: řád zaokrouhlení je řád poslední číslice za čárkou, u celého
 * čísla řád poslední nenulové číslice (26 000 → tisíce). Pětka se zaokrouhluje nahoru,
 * tedy a − b musí ležet v intervalu ⟨−u/2, u/2), kde u je jednotka řádu.
 * Vrací null, když pravá strana není jen číslo.
 */
function platiZaokrouhleni(h: Hodnota, prava: string): boolean | null {
  // zaokrouhlená procenta a promile (téma 2.40): \frac{1}{6} ≐ 16,7 % porovná 100 · 1/6 s 16,7
  const pr = prava.trim().match(/^\(\s*(\d+(?:\.\d+)?)\s*\/\s*(100|1000)\s*\)$/);
  if (pr) {
    const k = BigInt(pr[2]);
    const h2: Hodnota = 'q' in h ? { q: krat(h.q, q(k)) } : 'f' in h ? { f: h.f * Number(k) } : h;
    return platiZaokrouhleni(h2, pr[1]);
  }
  const m = prava.trim().match(/^(\d+)(?:\.(\d+))?$/);
  if (!m) return null;
  let u: Q;
  if (m[2]) u = q(1, P10(m[2].length));
  else {
    const nuly = m[1] === '0' ? 0 : m[1].length - m[1].replace(/0+$/, '').length;
    u = q(P10(nuly));
  }
  const b = q(BigInt(m[1] + (m[2] ?? '')), P10(m[2]?.length ?? 0));
  if ('nic' in h) return false;
  if ('f' in h) {
    // iracionální číslo nikdy neleží přesně na hranici
    const r = h.f - naCislo(b);
    const p = naCislo(u) / 2;
    return r >= -p && r < p;
  }
  const r = minus(h.q, b);
  const pul = q(u.c, u.j * 2n);
  // −u/2 ≤ r < u/2
  return r.c * pul.j >= -pul.c * r.j && r.c * pul.j < pul.c * r.j;
}

/** Úprava zápisu: odstraní formátování, které nemění hodnotu. */
function normalizuj(s: string): string {
  return prepisUhly(s)
    .replace(/\\begin\{[a-z]+\}(\{[^}]*\})?|\\end\{[a-z]+\}/g, ' ')
    // stupně (téma 2.40): 90^\circ je číslo 90, úhly se porovnávají jako čísla (°C zůstává jednotkou)
    .replace(/\^\s*(?:\{\s*\\circ\s*\}|\\circ)(?!\s*\\?\s*\\text\{\s*C)|°(?!\s*C)/g, ' ')
    // zalomený řetěz rovností (aligned): „a &= b \\ &= c“ je pořád jeden řetěz a = b = c
    .replace(/\\\\\s*&\s*(?=[=<>≐]|\\doteq|\\le|\\ge|\\ne)/g, ' ')
    .replace(/&\s*(?=[=<>≐]|\\doteq|\\le|\\ge|\\ne)/g, '')
    .replace(/\\(left|right|big|Big|bigg|Bigg)(?![a-zA-Z])/g, '')
    // složené závorky \{ … \} jsou při počítání obyčejné závorky
    .replace(/\\\{/g, '(')
    .replace(/\\\}/g, ')')
    .replace(/\\(dfrac|tfrac)(?![a-zA-Z])/g, '\\frac')
    .replace(/\\[lr]?vert(?![a-zA-Z])/g, '|')
    .replace(/\\(mathbf|boldsymbol|textbf|underline|boxed)\{(\d*)\}/g, '$2')
    .replace(/\\(mathbf|boldsymbol|textbf|underline|boxed|color\{[^}]*\})\{/g, '{')
    .replace(/\\text\{\s*z\s*\}/g, '\\cdot ')
    .replace(/\\(displaystyle|,|;|!|:|enspace|thinspace)/g, ' ')
    // „\ “ je mezera (ne konec řádku \\)
    .replace(/(?<!\\)\\ /g, ' ')
    .replace(/(\d) +(?=\d{3}(?!\d))/g, '$1')
    .replace(/\{,\}/g, '.')
    .replace(/(\d),(\d)/g, '$1.$2')
    // desetinná část po trojicích: 2.488 32, 0.000 06
    .replace(/\.(\d+)((?: \d{1,3})+)(?!\d)/g, (_m, a: string, b: string) => `.${a}${b.replace(/ /g, '')}`)
    .replace(/(\d+)\.(\d*)\\overline\{(\d+)\}/g, (_m, c: string, pred: string, per: string) => periodickeNaZlomek(c, pred, per))
    // procento je setina, promile tisícina (téma 2.47): 25 % = 0,25, 3 ‰ = 0,003
    .replace(/(\d+(?:\.\d+)?)\s*\\%/g, '($1 / 100)')
    .replace(/(\d+(?:\.\d+)?)\s*(?:\\text\{\s*‰\s*\}|‰)/g, '($1 / 1000)')
    .replace(/−/g, '-');
}

/**
 * Úhly ve stupních, minutách a vteřinách (téma 2.27): 1° = 60′, 1′ = 60″. Údaj 37^\circ\,25'
 * přepíše na (37 + 25/60), samotné minuty 87' na (87/60), vteřiny 30'' na (30/3600). Úhly se pak
 * porovnávají jako čísla ve stupních, takže platí i nenormované zápisy 101^\circ\,87' = 102^\circ\,27'.
 */
function prepisUhly(s: string): string {
  const MEZ = String.raw`(?:\\[,;:!]|\\ |\s)*`;
  const STUPNE = String.raw`(\d+)\s*\^\s*(?:\{\s*\\circ\s*\}|\\circ)`;
  const MIN = String.raw`(\d+)\s*'(?!')`;
  const VT = String.raw`(\d+)\s*''`;
  return s
    .replace(new RegExp(`${STUPNE}(?:${MEZ}${MIN})?(?:${MEZ}${VT})?`, 'g'), (cele, d: string, m?: string, v?: string) =>
      m === undefined && v === undefined ? cele : `(${d}${m !== undefined ? ` + ${m}/60` : ''}${v !== undefined ? ` + ${v}/3600` : ''})`,
    )
    .replace(new RegExp(`${MIN}(?:${MEZ}${VT})?`, 'g'), (_c, m: string, v?: string) => `(${m}/60${v !== undefined ? ` + ${v}/3600` : ''})`)
    .replace(new RegExp(VT, 'g'), (_c, v: string) => `(${v}/3600)`);
}

/**
 * Periodické číslo (celá část, předperioda, perioda) jako zlomek v závorce:
 * hodnota = celá + (předperioda a perioda jako číslo − předperioda) / (10^m · (10^n − 1)),
 * kde m je délka předperiody a n délka periody (0,8\overline{3} = 0 + (83 − 8) / 90 = 5/6).
 */
function periodickeNaZlomek(cele: string, pred: string, per: string): string {
  const jm = (10 ** per.length - 1) * 10 ** pred.length;
  const cit = Number(cele) * jm + Number(pred + per) - Number(pred || '0');
  return `(\\frac{${cit}}{${jm}})`;
}

/** Číslo bez mezer mezi trojicemi číslic (\\, je už po normalizaci mezera). */
const normalizujCislo = (s: string) => s.replace(/\s+/g, '');

/**
 * Dělení se zbytkem „14 : 5 = 2 (zb. 4)“ (jak se píše ve škole) přepíše na dva ověřitelné
 * vztahy: 14 = 2 · 5 + 4 a zbytek menší než dělitel 4 < 5.
 */
function prepisZbytky(s: string): string {
  const C = String.raw`(\d+(?:\.\d+)?)`;
  const re = new RegExp(String.raw`${C}\s*:\s*${C}\s*=\s*${C}\s*\(\s*\\text\{\s*zb\.\s*\}\s*${C}\s*\)`, 'g');
  return s.replace(re, (_m, a, b, podil, zb) => `${a} = ${podil} \\cdot ${b} + ${zb} \\qquad ${zb} < ${b}`);
}

/** Oddělovače nezávislých výpočtů v jednom bloku. */
const ODDELOVACE = /\\qquad|\\quad|\\\\|&|\\Rightarrow|\\Leftarrow|\\Leftrightarrow|\\implies|\\iff|\\text\{[^}]*\}|,|;|\\hspace\{[^}]*\}/;

export interface Kontrola {
  vlevo: string;
  vztah: Vztah;
  vpravo: string;
  plati: boolean;
}

// ---------------------------------------------------------------------------
// Jednotky délky, obsahu a objemu (téma 2.16) a času (téma 2.17)
//
// Údaj s jednotkou (2{,}5\ \text{km}, 3\text{ cm}^2, 1\text{ l}, 2\ \text{h}\ 35\ \text{min}) se převede na
// metry, m², m³, sekundy nebo měsíce a porovná se v několika „soustavách“: se základními
// jednotkami, s metrem sedmkrát delším, se sekundou jedenáctkrát delší a s měsícem třináctkrát
// delším. Když rovnost platí ve všech, sedí i hodnota, i druh veličiny (1 m = 1 m² v druhé soustavě
// neplatí, protože 7 ≠ 49; 1 h = 1 m neplatí ve třetí). Když má jednotku jen jedna strana
// (S = 7^2 = 49 cm²), jednotky se vynechají. Denní doba \text{7.45} je 7 h 45 min od půlnoci.

/** Rozměr jednotky: mocnina délky, času a kalendářního měsíce. */
interface Rozmer {
  f: Q;
  p: number;
  t: number;
  k: number;
}

/** Jednotky: [značky, kolik je to metrů (m², m³, s, měsíců), mocnina délky, času, měsíce]. */
const JEDNOTKY_OVERENI: [string[], Q, number, number, number][] = [
  [['nm'], q(1, P10(9)), 1, 0, 0],
  [['µm'], q(1, P10(6)), 1, 0, 0],
  [['mm'], q(1, 1000), 1, 0, 0],
  [['cm'], q(1, 100), 1, 0, 0],
  [['dm'], q(1, 10), 1, 0, 0],
  [['m'], q(1), 1, 0, 0],
  [['dam'], q(10), 1, 0, 0],
  [['hm'], q(100), 1, 0, 0],
  [['km'], q(1000), 1, 0, 0],
  // palec, stopa, yard, míle (mezinárodní, od roku 1959 přesně)
  [['in'], q(254, 10000), 1, 0, 0],
  [['ft'], q(3048, 10000), 1, 0, 0],
  [['yd'], q(9144, 10000), 1, 0, 0],
  [['mi'], q(1609344, 1000), 1, 0, 0],
  [['a'], q(100), 2, 0, 0],
  [['ha'], q(10000), 2, 0, 0],
  [['ml'], q(1, P10(6)), 3, 0, 0],
  [['cl'], q(1, P10(5)), 3, 0, 0],
  [['dl'], q(1, P10(4)), 3, 0, 0],
  [['l'], q(1, 1000), 3, 0, 0],
  [['hl'], q(1, 10), 3, 0, 0],
  // čas (vyhláška 264/2000 Sb.: min = 60 s, h = 3 600 s, d = 86 400 s)
  [['s'], q(1), 0, 1, 0],
  [['min'], q(60), 0, 1, 0],
  [['h'], q(3600), 0, 1, 0],
  [['den', 'dny', 'dní', 'dne', 'dnů'], q(86400), 0, 1, 0],
  [['týden', 'týdny', 'týdnů', 'týdne'], q(604800), 0, 1, 0],
  [['měsíc', 'měsíce', 'měsíců'], q(1), 0, 0, 1],
  [['rok', 'roky', 'let', 'roku'], q(12), 0, 0, 1],
];
const DELKOVE = new Set(['nm', 'µm', 'mm', 'cm', 'dm', 'm', 'dam', 'hm', 'km', 'in', 'ft', 'yd', 'mi']);

/** Jednotka podle zápisu „cm“, „cm²“, „m^3“ (mocnina jen u délkových jednotek), nebo null. */
function jednotkaOvereni(zn: string, mocnina: number): Rozmer | null {
  const j = JEDNOTKY_OVERENI.find((x) => x[0].includes(zn));
  if (!j) return null;
  if (mocnina === 1) return { f: j[1], p: j[2], t: j[3], k: j[4] };
  if (!DELKOVE.has(zn)) return null;
  return { f: q(j[1].c ** BigInt(mocnina), j[1].j ** BigInt(mocnina)), p: mocnina, t: 0, k: 0 };
}

const PISMENA = 'a-zµáčďéěíňóřšťúůýž';

/** \text{ cm}^2, \text{ m²}, \mathrm{l}, \text{7.45} … nahradí značkou ⟦i⟧; jiný text nechá být. */
function oznacJednotky(s: string, nalezene: Rozmer[]): string {
  const znacka = (j: Rozmer) => {
    nalezene.push(j);
    return `⟦${nalezene.length - 1}⟧`;
  };
  return s
    .replace(/\\text\{\s*(\d{1,2})\.(\d{2})\s*\}/g, (cela, h: string, m: string) =>
      Number(h) > 24 || Number(m) > 59 ? cela : ` ${h} ${znacka(jednotkaOvereni('h', 1)!)} ${Number(m)} ${znacka(jednotkaOvereni('min', 1)!)} `,
    )
    .replace(new RegExp(`\\\\(?:text|mathrm)\\{\\s*([${PISMENA}]+)([²³]?)\\s*\\}(?:\\s*\\^\\s*(?:\\{\\s*([23])\\s*\\}|([23])))?`, 'g'), (cela, zn: string, horni: string, e1?: string, e2?: string) => {
      const mocnina = horni === '²' ? 2 : horni === '³' ? 3 : Number(e1 ?? e2 ?? 1);
      const j = jednotkaOvereni(zn, mocnina);
      if (!j) return cela;
      return ` ${znacka(j)} `;
    });
}

/** Soustava jednotek: délka metru, sekundy a měsíce. */
interface Soustava {
  L: number;
  T: number;
  K: number;
}
const SOUSTAVY: Soustava[] = [
  { L: 1, T: 1, K: 1 },
  { L: 7, T: 1, K: 1 },
  { L: 1, T: 11, K: 1 },
  { L: 1, T: 1, K: 13 },
];
const meritko = (j: Rozmer, s: Soustava) => q(BigInt(s.L) ** BigInt(j.p) * BigInt(s.T) ** BigInt(j.t) * BigInt(s.K) ** BigInt(j.k));

/**
 * Strana s jednotkami jako výraz: 2 ⟦m⟧ 35 ⟦cm⟧ → (2 · (1) + 35 · (1/100)). Složený údaj je
 * v závorce, aby šel odečítat (9 h 80 min − 7 h 45 min). Jednotka jinak patří k celému členu
 * před ní, jak se píše ve škole (180 : 60 h = 3 h). Výjimkou je poměr dvou veličin, kde mají
 * jednotku oba členy (2 m : 40 cm): ty se dají do závorek, aby se dělily celé veličiny.
 */
function dosadJednotky(s: string, nalezene: Rozmer[], S: Soustava | null): string {
  const U = String.raw`\d+(?:\.\d+)?\s*⟦\d+⟧`;
  const pomer = s.replace(new RegExp(String.raw`(?<![\^\d.])(${U})\s*:\s*(${U})(?!\s*\d)`, 'g'), ' ($1) : ($2) ');
  const slozene = pomer.replace(/(?:\d+(?:\.\d+)?\s*⟦\d+⟧\s*){2,}/g, (m) => ` (${m}) `);
  return slozene.replace(/⟦(\d+)⟧(\s*(?=\d))?/g, (_m, i: string, dalsi?: string) => {
    // složený údaj (2 m 35 cm) bez jednotek nedává smysl
    if (S === null) return dalsi ? ' ⟦?⟧ ' : ' ';
    const j = nalezene[Number(i)];
    const f = krat(j.f, meritko(j, S));
    return ` \\cdot (${f.c} / ${f.j})${dalsi ? ' + ' : ' '}`;
  });
}

// ---------------------------------------------------------------------------
// Poměr (téma 2.45)
//
// Dvojčlenný poměr a : b se ověřuje jako podíl (rovnost poměrů je rovnost podílů). Postupný poměr
// a : b : c ale podíl není: 6 : 3 : 1 = 12 : 6 : 2 platí, protože členy jedné strany jsou násobkem
// členů druhé strany. Když mají obě strany aspoň tři členy (dvojtečky mimo závorky), porovnají se
// členy po složkách: vᵢ · w₀ = v₀ · wᵢ pro všechna i, v každé soustavě jednotek.

/** Členy poměru: rozdělí výraz podle dvojteček, které nejsou v závorkách. */
function clenyPomeru(s: string): string[] {
  const out: string[] = [];
  let hloubka = 0;
  let akt = '';
  for (const ch of s) {
    if ('({['.includes(ch)) hloubka++;
    if (')}]'.includes(ch)) hloubka--;
    if (ch === ':' && hloubka === 0) {
      out.push(akt);
      akt = '';
    } else akt += ch;
  }
  out.push(akt);
  return out;
}

/** Postupné poměry se stejným počtem členů: jsou si rovny? null, když to nejde vyhodnotit. */
function rovnostPostupnych(a: string[], b: string[], nalezene: Rozmer[]): boolean | null {
  for (const S of SOUSTAVY) {
    const v = a.map((x) => vyhodnotHodnotu(dosadJednotky(x, nalezene, S)));
    const w = b.map((x) => vyhodnotHodnotu(dosadJednotky(x, nalezene, S)));
    if ([...v, ...w].some((x) => !x || !('q' in x))) return null;
    const vq = v.map((x) => (x as { q: Q }).q);
    const wq = w.map((x) => (x as { q: Q }).q);
    if (vq[0].c === 0n || wq[0].c === 0n) return false;
    if (!vq.every((x, i) => platiPresne(krat(x, wq[0]), '=', krat(vq[0], wq[i])))) return false;
  }
  return true;
}

/**
 * Najde v LaTeXu všechny ověřitelné vztahy a vyhodnotí je.
 * volby.promenne: ověřuje i rovnosti mnohočlenů se stejnými proměnnými na obou stranách
 * (3x + 2x = 5x, (x + 2)(x − 1) = x² + x − 2). Zapíná se jen tam, kde rovnost s proměnnými
 * znamená úpravu výrazu (téma 2.50), ne rovnici nebo vzorec.
 */
export function zkontrolujTex(latex: string, volby: { promenne?: boolean } = {}): Kontrola[] {
  const vysledky: Kontrola[] = [];
  // \text{…} uvnitř výrazu bereme jako oddělovač, kromě „ z “ (to znamená násobení)
  const nalezene: Rozmer[] = [];
  const casti = oznacJednotky(prepisZbytky(normalizuj(latex)), nalezene).split(new RegExp(ODDELOVACE.source, 'g'));
  for (const cast of casti) {
    // rozdělit podle vztahů
    const strany: string[] = [];
    const vztahy: Vztah[] = [];
    let akt = '';
    let i = 0;
    while (i < cast.length) {
      let nalez: [string, Vztah] | null = null;
      for (const [re, v] of VZTAHY) {
        const m = cast.slice(i).match(re);
        if (m) {
          nalez = [m[0], v];
          break;
        }
      }
      if (nalez) {
        strany.push(akt);
        vztahy.push(nalez[1]);
        akt = '';
        i += nalez[0].length;
      } else {
        akt += cast[i];
        i++;
      }
    }
    strany.push(akt);
    const sJednotkou = strany.map((s) => /⟦\d+⟧/.test(s));
    const hodnoty = strany.map((s) => (s.trim() ? vyhodnotHodnotu(dosadJednotky(s, nalezene, null)) : null));
    /** hodnota strany s jednotkami převedenými na základní jednotky soustavy S */
    const sL = (i: number, S: Soustava) => vyhodnotHodnotu(dosadJednotky(strany[i], nalezene, S));
    const popis = (s: string) => s.replace(/⟦(\d+)⟧/g, '[jednotka]').trim();
    for (let k = 0; k < vztahy.length; k++) {
      const a = hodnoty[k];
      const b = hodnoty[k + 1];
      // postupný poměr (aspoň tři členy na obou stranách)
      const ca = clenyPomeru(strany[k]);
      const cb = clenyPomeru(strany[k + 1]);
      if ((ca.length >= 3 && cb.length >= 2) || (cb.length >= 3 && ca.length >= 2)) {
        if (vztahy[k] !== '=' && vztahy[k] !== '!=') continue;
        const ok = ca.length === cb.length ? rovnostPostupnych(ca, cb, nalezene) : false;
        if (ok === null) continue;
        vysledky.push({ vlevo: popis(strany[k]), vztah: vztahy[k], vpravo: popis(strany[k + 1]), plati: vztahy[k] === '=' ? ok : !ok });
        continue;
      }
      // jednotky jen na jedné straně: podíl veličin (6 cm : 3 km = 1 : 50 000) je bezrozměrné číslo
      if (sJednotkou[k] !== sJednotkou[k + 1] && vztahy[k] !== '≐') {
        const i = sJednotkou[k] ? k : k + 1;
        const v = SOUSTAVY.map((S) => sL(i, S));
        const druha = hodnoty[i === k ? k + 1 : k];
        if (druha && v.every((x) => x && 'q' in x) && v.every((x) => platiPresne((x as { q: Q }).q, '=', (v[0] as { q: Q }).q))) {
          const [x, y] = i === k ? [v[0]!, druha] : [druha, v[0]!];
          vysledky.push({ vlevo: popis(strany[k]), vztah: vztahy[k], vpravo: popis(strany[k + 1]), plati: plati(x, vztahy[k], y) });
          continue;
        }
      }
      if (vztahy[k] === '≐') {
        const m = strany[k + 1].match(/^\s*([\d.\s]+?)\s*⟦(\d+)⟧\s*$/);
        if (sJednotkou[k] && m) {
          // levá strana převedená na jednotku pravé strany, v každé soustavě stejně
          const j = nalezene[Number(m[2])];
          const v: Q[] = [];
          for (const S of SOUSTAVY) {
            const x = sL(k, S);
            if (!x || !('q' in x)) break;
            v.push(deleno(x.q, krat(j.f, meritko(j, S))));
          }
          if (v.length < SOUSTAVY.length) continue;
          const ok = v.every((x) => platiPresne(x, '=', v[0])) && platiZaokrouhleni({ q: v[0] }, normalizujCislo(m[1]));
          vysledky.push({ vlevo: popis(strany[k]), vztah: '≐', vpravo: popis(strany[k + 1]), plati: !!ok });
          continue;
        }
        if (!a) continue;
        // jednotka jen vpravo (\sqrt{29} \doteq 5{,}4\ \text{cm}): porovnají se čísla
        const ok = platiZaokrouhleni(a, normalizujCislo(m && !sJednotkou[k] ? m[1] : strany[k + 1]));
        if (ok !== null) vysledky.push({ vlevo: popis(strany[k]), vztah: '≐', vpravo: popis(strany[k + 1]), plati: ok });
        continue;
      }
      if (sJednotkou[k] && sJednotkou[k + 1]) {
        let ok = true;
        let lze = true;
        for (const S of vztahy[k] === '!=' ? SOUSTAVY.slice(0, 1) : SOUSTAVY) {
          const aS = sL(k, S);
          const bS = sL(k + 1, S);
          if (!aS || !bS) {
            lze = S !== SOUSTAVY[0] ? lze : false;
            ok = false;
            break;
          }
          ok = ok && plati(aS, vztahy[k], bS);
        }
        if (!lze) continue;
        vysledky.push({ vlevo: popis(strany[k]), vztah: vztahy[k], vpravo: popis(strany[k + 1]), plati: ok });
        continue;
      }
      if (!a || !b) {
        if (volby.promenne && (vztahy[k] === '=' || vztahy[k] === '!=') && !sJednotkou[k] && !sJednotkou[k + 1]) {
          const r = porovnejTex(strany[k], strany[k + 1]);
          if (r !== null) vysledky.push({ vlevo: popis(strany[k]), vztah: vztahy[k], vpravo: popis(strany[k + 1]), plati: vztahy[k] === '=' ? r : !r });
        }
        continue;
      }
      vysledky.push({ vlevo: popis(strany[k]), vztah: vztahy[k], vpravo: popis(strany[k + 1]), plati: plati(a, vztahy[k], b) });
    }
  }
  return vysledky;
}

/** Najde v textu MDX všechnu matematiku mezi $…$ a $$…$$. */
export function najdiMatematiku(mdx: string): { latex: string; konec: number; radek: number }[] {
  const out: { latex: string; konec: number; radek: number }[] = [];
  const re = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(mdx))) {
    const radek = mdx.slice(0, m.index).split('\n').length;
    out.push({ latex: m[1] ?? m[2], konec: m.index + m[0].length, radek });
  }
  return out;
}
