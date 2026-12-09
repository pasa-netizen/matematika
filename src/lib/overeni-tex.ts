// Ověřování výpočtů zapsaných v LaTeXu: najde řetězce typu „a = b = c“ nebo „a < b“
// s čísly a zlomky, každou stranu přesně vyhodnotí a zkontroluje, že vztah platí.
// Části, které nejsou čistě číselné (text, otazník, proměnné), přeskočí.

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

type Token =
  | { t: 'num'; v: Q }
  | { t: 'op'; v: string }
  | { t: 'frac' }
  | { t: 'sqrt'; k: number }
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
      // 2\sqrt{3} je součin
      if (peek()?.t === 'sqrt') return A.krat(A.cislo(x.v), mocnina());
      return A.cislo(x.v);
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
  return s
    .replace(/\\begin\{[a-z]+\}(\{[^}]*\})?|\\end\{[a-z]+\}/g, ' ')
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
    .replace(/−/g, '-');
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
// Jednotky délky, obsahu a objemu (téma 2.16)
//
// Údaj s jednotkou (2{,}5\ \text{km}, 3\text{ cm}^2, 1\text{ l}) se převede na metry, m² nebo m³
// a porovná se ve dvou „soustavách“: s metrem jednou a s metrem sedmkrát delším (L = 7). Když
// rovnost platí v obou, sedí i hodnota, i druh veličiny (1 m = 1 m² v druhé soustavě neplatí,
// protože 7 ≠ 49). Když má jednotku jen jedna strana (S = 7^2 = 49 cm²), jednotky se vynechají.

/** Jednotky: [značka, kolik je to metrů (m², m³), mocnina délky]. */
const JEDNOTKY_OVERENI: [string, Q, number][] = [
  ['nm', q(1, P10(9)), 1],
  ['µm', q(1, P10(6)), 1],
  ['mm', q(1, 1000), 1],
  ['cm', q(1, 100), 1],
  ['dm', q(1, 10), 1],
  ['m', q(1), 1],
  ['dam', q(10), 1],
  ['hm', q(100), 1],
  ['km', q(1000), 1],
  // palec, stopa, yard, míle (mezinárodní, od roku 1959 přesně)
  ['in', q(254, 10000), 1],
  ['ft', q(3048, 10000), 1],
  ['yd', q(9144, 10000), 1],
  ['mi', q(1609344, 1000), 1],
  ['a', q(100), 2],
  ['ha', q(10000), 2],
  ['ml', q(1, P10(6)), 3],
  ['cl', q(1, P10(5)), 3],
  ['dl', q(1, P10(4)), 3],
  ['l', q(1, 1000), 3],
  ['hl', q(1, 10), 3],
];
const DELKOVE = new Set(['nm', 'µm', 'mm', 'cm', 'dm', 'm', 'dam', 'hm', 'km', 'in', 'ft', 'yd', 'mi']);

/** Jednotka podle zápisu „cm“, „cm²“, „m^3“ (mocnina jen u délkových jednotek), nebo null. */
function jednotkaOvereni(zn: string, mocnina: number): { f: Q; p: number } | null {
  const j = JEDNOTKY_OVERENI.find((x) => x[0] === zn);
  if (!j) return null;
  if (mocnina === 1) return { f: j[1], p: j[2] };
  if (!DELKOVE.has(zn)) return null;
  return { f: q(j[1].c ** BigInt(mocnina), j[1].j ** BigInt(mocnina)), p: mocnina };
}

/** \text{ cm}^2, \text{ m²}, \mathrm{l} … nahradí značkou ⟦i⟧; jiný text nechá být. */
function oznacJednotky(s: string, nalezene: { f: Q; p: number }[]): string {
  return s.replace(/\\(?:text|mathrm)\{\s*([a-zµ]+)([²³]?)\s*\}(?:\s*\^\s*(?:\{\s*([23])\s*\}|([23])))?/g, (cela, zn: string, horni: string, e1?: string, e2?: string) => {
    const mocnina = horni === '²' ? 2 : horni === '³' ? 3 : Number(e1 ?? e2 ?? 1);
    const j = jednotkaOvereni(zn, mocnina);
    if (!j) return cela;
    nalezene.push(j);
    return ` ⟦${nalezene.length - 1}⟧ `;
  });
}

/** Strana s jednotkami jako výraz: 2 ⟦m⟧ 35 ⟦cm⟧ → 2 · (1) + 35 · (1/100); L je délka metru. */
function dosadJednotky(s: string, nalezene: { f: Q; p: number }[], L: number | null): string {
  return s.replace(/⟦(\d+)⟧(\s*(?=\d))?/g, (_m, i: string, dalsi?: string) => {
    // složený údaj (2 m 35 cm) bez jednotek nedává smysl
    if (L === null) return dalsi ? ' ⟦?⟧ ' : ' ';
    const j = nalezene[Number(i)];
    const f = krat(j.f, q(BigInt(L) ** BigInt(j.p)));
    return ` \\cdot (${f.c} / ${f.j})${dalsi ? ' + ' : ' '}`;
  });
}

/** Najde v LaTeXu všechny ověřitelné vztahy a vyhodnotí je. */
export function zkontrolujTex(latex: string): Kontrola[] {
  const vysledky: Kontrola[] = [];
  // \text{…} uvnitř výrazu bereme jako oddělovač, kromě „ z “ (to znamená násobení)
  const nalezene: { f: Q; p: number }[] = [];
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
    /** hodnota strany s jednotkami převedenými na metry, když je metr dlouhý L */
    const sL = (i: number, L: number) => vyhodnotHodnotu(dosadJednotky(strany[i], nalezene, L));
    const popis = (s: string) => s.replace(/⟦(\d+)⟧/g, '[jednotka]').trim();
    for (let k = 0; k < vztahy.length; k++) {
      const a = hodnoty[k];
      const b = hodnoty[k + 1];
      if (vztahy[k] === '≐') {
        const m = strany[k + 1].match(/^\s*([\d.\s]+?)\s*⟦(\d+)⟧\s*$/);
        if (sJednotkou[k] && m) {
          // levá strana převedená na jednotku pravé strany
          const j = nalezene[Number(m[2])];
          const a1 = sL(k, 1);
          const a7 = sL(k, 7);
          if (!a1 || !a7 || !('q' in a1) || !('q' in a7)) continue;
          const v1 = deleno(a1.q, j.f);
          const v7 = deleno(a7.q, krat(j.f, q(7n ** BigInt(j.p))));
          const ok = platiPresne(v1, '=', v7) && platiZaokrouhleni({ q: v1 }, normalizujCislo(m[1]));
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
        const a1 = sL(k, 1);
        const b1 = sL(k + 1, 1);
        if (!a1 || !b1) continue;
        let ok = plati(a1, vztahy[k], b1);
        if (vztahy[k] !== '!=') {
          const a7 = sL(k, 7);
          const b7 = sL(k + 1, 7);
          ok = ok && !!a7 && !!b7 && plati(a7, vztahy[k], b7);
        }
        vysledky.push({ vlevo: popis(strany[k]), vztah: vztahy[k], vpravo: popis(strany[k + 1]), plati: ok });
        continue;
      }
      if (!a || !b) continue;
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
