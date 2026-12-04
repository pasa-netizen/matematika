// Ověřování výpočtů zapsaných v LaTeXu: najde řetězce typu „a = b = c“ nebo „a < b“
// s čísly a zlomky, každou stranu přesně vyhodnotí a zkontroluje, že vztah platí.
// Části, které nejsou čistě číselné (text, otazník, proměnné), přeskočí.

import { nsd } from './zlomky.ts';

interface Q {
  c: number;
  j: number;
}

const q = (c: number, j = 1): Q => {
  if (j === 0) throw new Error('dělení nulou');
  if (j < 0) [c, j] = [-c, -j];
  const d = nsd(c, j) || 1;
  return { c: c / d, j: j / d };
};
const plus = (a: Q, b: Q) => q(a.c * b.j + b.c * a.j, a.j * b.j);
const minus = (a: Q, b: Q) => q(a.c * b.j - b.c * a.j, a.j * b.j);
const krat = (a: Q, b: Q) => q(a.c * b.c, a.j * b.j);
const deleno = (a: Q, b: Q) => q(a.c * b.j, a.j * b.c);

type Token = { t: 'num'; v: Q } | { t: 'op'; v: string } | { t: 'frac' } | { t: '(' } | { t: ')' } | { t: '{' } | { t: '}' } | { t: '|' };

class NelzeVyhodnotit extends Error {}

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
      out.push({ t: 'num', v: q(Number(cele + des), 10 ** des.length) });
      i += m[0].length;
      continue;
    }
    if ('+-'.includes(ch)) out.push({ t: 'op', v: ch });
    else if (ch === '·' || ch === '*') out.push({ t: 'op', v: '*' });
    else if (ch === ':' || ch === '/') out.push({ t: 'op', v: '/' });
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

function vyhodnotTokeny(tok: Token[]): Q {
  let i = 0;
  const peek = () => tok[i];
  const ber = () => tok[i++];
  const ocekavej = (t: Token['t']) => {
    const x = ber();
    if (!x || x.t !== t) throw new NelzeVyhodnotit(t);
  };

  function vyraz(): Q {
    let v = clen();
    while (peek()?.t === 'op' && ((peek() as { v: string }).v === '+' || (peek() as { v: string }).v === '-')) {
      const op = (ber() as { v: string }).v;
      const w = clen();
      v = op === '+' ? plus(v, w) : minus(v, w);
    }
    return v;
  }
  function clen(): Q {
    let v = cinitel();
    while (peek()?.t === 'op' && ((peek() as { v: string }).v === '*' || (peek() as { v: string }).v === '/')) {
      const op = (ber() as { v: string }).v;
      const w = cinitel();
      v = op === '*' ? krat(v, w) : deleno(v, w);
    }
    return v;
  }
  function cinitel(): Q {
    const x = peek();
    if (x?.t === 'op' && x.v === '-') {
      ber();
      return minus(q(0), cinitel());
    }
    if (x?.t === 'op' && x.v === '+') {
      ber();
      return cinitel();
    }
    return zaklad();
  }
  function argument(): Q {
    // \frac{…}{…} nebo zkrácené \frac12
    const x = peek();
    if (x?.t === '{') {
      ber();
      const v = vyraz();
      ocekavej('}');
      return v;
    }
    throw new NelzeVyhodnotit('frac');
  }
  function zlomek(): Q {
    // podporuje i \frac12 (dvě jednomístné číslice)
    const x = peek();
    if (x?.t === 'num' && x.v.j === 1 && x.v.c >= 10 && x.v.c < 100) {
      ber();
      return q(Math.floor(x.v.c / 10), x.v.c % 10);
    }
    const a = argument();
    const b = argument();
    return deleno(a, b);
  }
  function zaklad(): Q {
    const x = ber();
    if (!x) throw new NelzeVyhodnotit('konec');
    if (x.t === 'num') {
      // smíšené číslo: číslo hned následované zlomkem
      if (peek()?.t === 'frac') {
        ber();
        return plus(x.v, zlomek());
      }
      return x.v;
    }
    if (x.t === 'frac') return zlomek();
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
      return q(Math.abs(v.c), v.j);
    }
    throw new NelzeVyhodnotit(x.t);
  }

  const v = vyraz();
  if (i !== tok.length) throw new NelzeVyhodnotit('zbytek');
  return v;
}

/** Vyhodnotí číselný výraz v LaTeXu. Vrátí null, pokud výraz není čistě číselný. */
export function vyhodnot(latex: string): Q | null {
  try {
    return vyhodnotTokeny(tokenizuj(latex));
  } catch (e) {
    if (e instanceof NelzeVyhodnotit || (e instanceof Error && e.message === 'dělení nulou')) return null;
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

function plati(a: Q, v: Vztah, b: Q): boolean {
  const d = a.c * b.j - b.c * a.j;
  switch (v) {
    case '=':
      return d === 0;
    case '<':
      return d < 0;
    case '>':
      return d > 0;
    case '<=':
      return d <= 0;
    case '>=':
      return d >= 0;
    case '!=':
      return d !== 0;
    case '≐':
      throw new Error('≐ se ověřuje funkcí platiZaokrouhleni');
  }
}

/**
 * a ≐ b, kde b je zapsané číslo: řád zaokrouhlení je řád poslední číslice za čárkou, u celého
 * čísla řád poslední nenulové číslice (26 000 → tisíce). Pětka se zaokrouhluje nahoru,
 * tedy a − b musí ležet v intervalu ⟨−u/2, u/2), kde u je jednotka řádu.
 * Vrací null, když pravá strana není jen číslo.
 */
function platiZaokrouhleni(a: Q, prava: string): boolean | null {
  const m = prava.trim().match(/^(\d+)(?:\.(\d+))?$/);
  if (!m) return null;
  let u: Q;
  if (m[2]) u = q(1, 10 ** m[2].length);
  else {
    const nuly = m[1] === '0' ? 0 : m[1].length - m[1].replace(/0+$/, '').length;
    u = q(10 ** nuly);
  }
  const b = q(Number(m[1] + (m[2] ?? '')), 10 ** (m[2]?.length ?? 0));
  const r = minus(a, b);
  const pul = q(u.c, u.j * 2);
  // −u/2 ≤ r < u/2
  return r.c * pul.j >= -pul.c * r.j && r.c * pul.j < pul.c * r.j;
}

/** Úprava zápisu: odstraní formátování, které nemění hodnotu. */
function normalizuj(s: string): string {
  return s
    .replace(/\\begin\{[a-z]+\}(\{[^}]*\})?|\\end\{[a-z]+\}/g, ' ')
    .replace(/\\\\\[[^\]]*\]/g, '\\\\')
    .replace(/\\(left|right|big|Big|bigg|Bigg)(?![a-zA-Z])/g, '')
    .replace(/\\(dfrac|tfrac)(?![a-zA-Z])/g, '\\frac')
    .replace(/\\[lr]?vert(?![a-zA-Z])/g, '|')
    .replace(/\\(mathbf|boldsymbol|textbf|underline|boxed)\{(\d*)\}/g, '$2')
    .replace(/\\(mathbf|boldsymbol|textbf|underline|boxed|color\{[^}]*\})\{/g, '{')
    .replace(/\\text\{\s*z\s*\}/g, '\\cdot ')
    .replace(/\\(displaystyle|,|;|!|:|enspace|thinspace)/g, ' ')
    .replace(/(\d) +(?=\d{3}(?!\d))/g, '$1')
    .replace(/\{,\}/g, '.')
    .replace(/(\d),(\d)/g, '$1.$2')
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

/** Najde v LaTeXu všechny ověřitelné vztahy a vyhodnotí je. */
export function zkontrolujTex(latex: string): Kontrola[] {
  const vysledky: Kontrola[] = [];
  // \text{…} uvnitř výrazu bereme jako oddělovač, kromě „ z “ (to znamená násobení)
  const casti = prepisZbytky(normalizuj(latex)).split(new RegExp(ODDELOVACE.source, 'g'));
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
    const hodnoty = strany.map((s) => (s.trim() ? vyhodnot(s) : null));
    for (let k = 0; k < vztahy.length; k++) {
      const a = hodnoty[k];
      const b = hodnoty[k + 1];
      if (vztahy[k] === '≐') {
        if (!a) continue;
        const ok = platiZaokrouhleni(a, normalizujCislo(strany[k + 1]));
        if (ok !== null) vysledky.push({ vlevo: strany[k].trim(), vztah: '≐', vpravo: strany[k + 1].trim(), plati: ok });
        continue;
      }
      if (!a || !b) continue;
      vysledky.push({ vlevo: strany[k].trim(), vztah: vztahy[k], vpravo: strany[k + 1].trim(), plati: plati(a, vztahy[k], b) });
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
