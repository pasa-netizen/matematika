import { test } from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import { textBezTex, type Uroven } from './priklad.ts';
import { SADY } from './sady.ts';

test('matematika přepsaná do textu pro čtečku', () => {
  assert.equal(textBezTex('Narýsuj $AB$ dlouhou $2{,}5\\ \\text{cm}$.'), 'Narýsuj AB dlouhou 2,5 cm.');
  assert.equal(textBezTex('úhel $65^\\circ$, $C \\in k \\cap l$'), 'úhel 65°, C ∈ k ∩ l');
  assert.equal(textBezTex('y = \\frac{1}{2}x^{2}'), 'y = 1/2x²');
});

/** Text pro žáka: matematika jen mezi $…$, mimo ni žádný LaTeX a každý vzorec jde vykreslit. */
function overText(text: string, kde: string) {
  const casti = text.split('$');
  assert.equal(casti.length % 2, 1, `${kde}: lichý počet $ v „${text}“`);
  casti.forEach((c, i) => {
    if (i % 2) assert.doesNotThrow(() => katex.renderToString(c, { strict: false }), `${kde}: „${c}“`);
    else assert.doesNotMatch(c, /\\|\{,\}/, `${kde}: LaTeX mimo $…$ v „${text}“`);
  });
}

test('texty příkladů nemají LaTeX mimo $…$', () => {
  const overene = new Set<string>();
  for (const [sada, S] of Object.entries(SADY)) {
    for (const u of [1, 2, 3] as Uroven[]) {
      for (let seed = 1; seed <= 60; seed++) {
        const p = S.generuj(u, seed);
        const texty = [
          p.slovni,
          p.pokyn,
          p.napoveda,
          ...p.reseni.flatMap((r) => [
            r.nadpis,
            ...r.reseni.kroky.map((k) => k.popis),
            ...[...(r.reseni.uvod ?? []), ...(r.reseni.dodatky ?? [])].map((x) => x.text),
          ]),
        ];
        for (const t of texty) {
          if (!t || overene.has(t)) continue;
          overene.add(t);
          overText(t, `${sada}, úroveň ${u}, semínko ${seed}`);
        }
      }
    }
  }
});
