// Vzájemná poloha kružnice a přímky a dvou kružnic, tečna, tětiva (téma 2.35).
//
// Poloha se rozhoduje přesným porovnáním délek (R), obrázky se kreslí ze souřadnic. Délky tětiv
// a tečen se počítají Pythagorovou větou, odmocnina přesně, nebo zaokrouhlená na desetiny.
//
// Názvy a podmínky ověřeny z více zdrojů, které se shodují:
//   - Fraus, Přehled učiva Matematika 8 (2024, skolasnadhledem.cz): „sečna (úsečka AB se nazývá
//     tětiva)“, „tečna“, „vnější přímka“; dvě kružnice: žádný společný bod (i soustředné), jeden
//     (vnitřní dotyk, vnější dotyk), dva společné body, nekonečně mnoho (k₁ = k₂);
//   - Základy planimetrie (MFF UK, karlin.mff.cuni.cz/~morava), kap. 3.2 a 3.4: „m < r … sečnou,
//     m = r … tečnou, m > r … vnější přímkou“; „Tečna t kružnice k(S, r) v bodě T je kolmá na poloměr
//     ST“; úsečka S₁S₂ je středná; „s > r₁ + r₂ … leží navzájem vně, s = r₁ + r₂ … vnější dotyk,
//     r₁ + r₂ > s > |r₁ − r₂| … protínají se, s = |r₁ − r₂| … vnitřní dotyk, s < |r₁ − r₂| … jedna
//     z kružnic leží uvnitř druhé“;
//   - pracovní list Kružnica, kruh pro 8. ročník (ucimsadoma.weblahko.sk): stejné podmínky v < r, v = r,
//     v > r; tětivy r = 10, v = 6; r = 13, v = 5; r = 17, v = 8; r = 25, v = 7; r = 15, v = 9 cm; tečny
//     z bodu Thaletovou kružnicí nad úsečkou SA, obě stejně dlouhé, délka z Pythagorovy věty;
//   - Česká televize, Pythagoras a Thalés: „Poloměr do bodu dotyku je vždy kolmý na tečnu“, tečna
//     v bodě T a z bodu M Thaletovou kružnicí; stejná konstrukce karlin.mff.cuni.cz (jole, Tečny)
//     a sbírka KMA PF JU; cs.wikipedia, Tečna: z bodu vně kružnice vedou dvě tečny.

import { STUPEN, texU } from './uhly.ts';
import { kratR, minusR, plusR, porovnejR, r, texR, textR, type R } from './mocniny-deseti.ts';
import { odmocninaR, zaokrouhlenaOdmocnina } from './pythagoras.ts';
import { ChybaS, delka, vnitrni } from './shodnost.ts';
import { krat, minus, naReseni, num, otoc, plus, prunikKK, tD, txD, vzdal, zaokr, zBod, zKruz, type Bod, type KrokK, type ObrazekKon, type PrvekK, type VysledekK } from './konstrukce.ts';
import type { Krok } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';

export { ChybaS };

type VR = ReseniZobrazeni & { zadaniTex: string };
const O: Bod = [0, 0];
const pul = (x: R) => r(x.c, x.j * 2n);
const dvoj = (x: R) => r(x.c * 2n, x.j);
const ctv = (x: R) => kratR(x, x);
const mocT = (x: R) => `${texR(x)}^2`;
const ZN = ['<', '=', '>'];
const zn = (a: R, b: R) => ZN[porovnejR(a, b) + 1];
const absR = (x: R) => r(x.c < 0n ? -x.c : x.c, x.j);

/** Vzdálenost, která smí být i nulová. */
function vzdalenost(x: string, co: string): R {
  if (/^\s*0+([,.]0+)?\s*(mm|cm|dm|km|m)?\s*$/.test(x)) return r(0);
  return delka(x, co);
}

// ---------------------------------------------------------------------------
// Kružnice a přímka

export type PolohaP = 'sečna' | 'tečna' | 'vnější přímka';
export const POLOHY_P: PolohaP[] = ['sečna', 'tečna', 'vnější přímka'];
/** Poloha přímky ve vzdálenosti v od středu kružnice s poloměrem r. */
export const polohaPrimky = (rr: R, v: R): PolohaP => POLOHY_P[porovnejR(v, rr) + 1];
export const BODU_P: Record<PolohaP, number> = { sečna: 2, tečna: 1, 'vnější přímka': 0 };
export const textSpolecnych = (n: number) => (n === 0 ? 'žádný společný bod' : n === 1 ? '1 společný bod' : `${n} společné body`);

/** Obrázek kružnice s přímkou ve vzdálenosti v; popisky délek nepovinné. */
export function obrazekPrimky(rn: number, vn: number, o: { r?: string; v?: string; t?: string; polomer?: boolean; body?: boolean; kolmice?: boolean } = {}): ObrazekKon {
  const { polomer = true, body = true, kolmice = true } = o;
  const x = vn * vn < rn * rn - 1e-9 ? Math.sqrt(rn * rn - vn * vn) : 0;
  const jeT = Math.abs(vn - rn) < 1e-9;
  const pr: PrvekK[] = [
    { t: 'kruznice', s: O, r: rn, jm: 'k' },
    { t: 'primka', a: [-1.35 * rn, -vn], b: [1.35 * rn, -vn], jm: 'p' },
  ];
  if (kolmice && vn > 0) pr.push({ t: 'usecka', a: O, b: [0, -vn], pomocna: true, popis: o.v }, { t: 'uhel', v: [0, -vn], p: [rn, -vn], q: O });
  if (x && body) {
    pr.push({ t: 'usecka', a: [-x, -vn], b: [x, -vn], popis: o.t && `|AB| = ${o.t}`, dolu: true });
    if (polomer) pr.push({ t: 'usecka', a: O, b: [-x, -vn], pomocna: true, popis: o.r });
    if (kolmice && vn > 0) pr.push({ t: 'bod', p: [0, -vn], jm: 'P', smer: [0.7, -1] });
    pr.push({ t: 'bod', p: [-x, -vn], jm: 'A', smer: [-1, -0.8] }, { t: 'bod', p: [x, -vn], jm: 'B', smer: [1, -0.8] });
  } else {
    if (polomer && !jeT) pr.push({ t: 'usecka', a: O, b: krat(otoc([1, 0], 35), rn), pomocna: true, popis: o.r });
    if (kolmice) pr.push({ t: 'bod', p: [0, -vn], jm: jeT ? 'T' : 'P', smer: [0.4, -1] });
  }
  pr.push({ t: 'bod', p: O, jm: 'S', smer: [0.3, 1] });
  const n = x ? 2 : jeT ? 1 : 0;
  return { kroky: [pr], popis: `Kružnice k se středem S a přímka p. ${n === 2 ? 'Přímka kružnici protíná ve dvou bodech.' : n ? 'Přímka se kružnice dotýká v jednom bodě.' : 'Přímka s kružnicí nemá společný bod.'}` };
}

export function polohaPrimkyPostup(rs: string, vs: string, j = 'cm'): VR & { poloha: PolohaP } {
  const R0 = delka(rs, 'Poloměr');
  const v = vzdalenost(vs, 'Vzdálenost přímky od středu');
  const poloha = polohaPrimky(R0, v);
  const n = BODU_P[poloha];
  const kroky: Krok[] = [
    { popis: `Porovnej vzdálenost $v$ středu $S$ od přímky $p$ s poloměrem $r$.`, latex: `${texR(v)} ${zn(v, R0)} ${texR(R0)}` },
    { popis: n === 2 ? 'Přímka je ke středu blíž, než je poloměr. Zasahuje dovnitř kružnice a protne ji ve dvou bodech.' : n ? 'Vzdálenost se rovná poloměru. Přímka má s kružnicí společný jen bod dotyku $T$.' : 'Přímka je od středu dál, než je poloměr. Kružnici mine.' },
  ];
  const dodatky: { nadpis: string; text: string }[] = [];
  if (n === 2) {
    if (v.c === 0n) dodatky.push({ nadpis: 'Tětiva', text: `Přímka prochází středem. Tětiva $AB$ je průměr, měří $2 \\cdot ${texR(R0)} = ${texR(dvoj(R0))}$, tedy ${txD(dvoj(R0), j)}.` });
    else dodatky.push({ nadpis: 'Tětiva', text: `Úsečka $AB$ mezi průsečíky je tětiva. Na přesném obrázku měří asi ${zaokr(2 * Math.sqrt(num(R0) ** 2 - num(v) ** 2), j)} ${j}.` });
  }
  return {
    poloha,
    zadaniTex: `r = ${tD(R0, j)},\\ v = ${v.c === 0n ? `0\\ \\text{${j}}` : tD(v, j)}`,
    kroky,
    konstrukce: obrazekPrimky(num(R0), num(v), { r: 'r', v: 'v' }),
    dodatky,
    zaverTex: `\\text{${poloha}, ${textSpolecnych(n)}}`,
  };
}

// ---------------------------------------------------------------------------
// Dvě kružnice

export type PolohaK = 'leží vně sebe' | 'vnější dotyk' | 'protínají se' | 'vnitřní dotyk' | 'jedna leží uvnitř druhé' | 'soustředné' | 'totožné';
export const POLOHY_K: PolohaK[] = ['leží vně sebe', 'vnější dotyk', 'protínají se', 'vnitřní dotyk', 'jedna leží uvnitř druhé'];

export function polohaKruznic(r1: R, r2: R, s: R): { poloha: PolohaK; bodu: number } {
  const roz = absR(minusR(r1, r2));
  if (s.c === 0n) return roz.c === 0n ? { poloha: 'totožné', bodu: Infinity } : { poloha: 'soustředné', bodu: 0 };
  const a = porovnejR(s, plusR(r1, r2));
  if (a > 0) return { poloha: 'leží vně sebe', bodu: 0 };
  if (a === 0) return { poloha: 'vnější dotyk', bodu: 1 };
  const b = porovnejR(s, roz);
  return b > 0 ? { poloha: 'protínají se', bodu: 2 } : b === 0 ? { poloha: 'vnitřní dotyk', bodu: 1 } : { poloha: 'jedna leží uvnitř druhé', bodu: 0 };
}

export function obrazekKruznic(r1: number, r2: number, s: number, o: { stredna?: boolean; body?: boolean; popisy?: [string, string, string] } = {}): ObrazekKon {
  const { stredna = true, body = true } = o;
  const Q: Bod = [s, 0];
  const pr: PrvekK[] = [{ t: 'kruznice', s: O, r: r1, jm: 'k₁' }];
  if (s > 1e-9 || Math.abs(r1 - r2) > 1e-9) pr.push({ t: 'kruznice', s: Q, r: r2, jm: 'k₂' });
  if (stredna && s > 1e-9) pr.push({ t: 'usecka', a: O, b: Q, popis: o.popisy?.[2] });
  if (o.popisy) pr.push({ t: 'usecka', a: O, b: krat(otoc([1, 0], 240), r1), pomocna: true, popis: o.popisy[0] }, { t: 'usecka', a: Q, b: plus(Q, krat(otoc([1, 0], 300), r2)), pomocna: true, popis: o.popisy[1] });
  const P = s > 1e-9 ? prunikKK(O, r1, Q, r2) : [];
  if (body) P.forEach((p, i) => pr.push({ t: 'bod', p, jm: P.length > 1 ? 'AB'[i] : 'T', smer: P.length > 1 ? [0, i ? -1 : 1] : [0.8, 1] }));
  if (s > 1e-9) pr.push({ t: 'bod', p: O, jm: 'S₁', smer: [-0.8, 0.8] }, { t: 'bod', p: Q, jm: 'S₂', smer: [0.8, 0.8] });
  else pr.push({ t: 'bod', p: O, jm: 'S', smer: [0, 1] });
  return { kroky: [pr], popis: `Dvě kružnice k₁ a k₂. Počet společných bodů: ${s <= 1e-9 && Math.abs(r1 - r2) < 1e-9 ? 'nekonečně mnoho' : P.length}.` };
}

export function polohaKruznicPostup(a: string, b: string, st: string, j = 'cm'): VR & { poloha: PolohaK; bodu: number } {
  const [r1, r2] = [delka(a, 'Poloměr r₁'), delka(b, 'Poloměr r₂')];
  const s = vzdalenost(st, 'Vzdálenost středů');
  const { poloha, bodu } = polohaKruznic(r1, r2, s);
  const [v, m] = porovnejR(r1, r2) >= 0 ? [r1, r2] : [r2, r1];
  const [sou, roz] = [plusR(r1, r2), minusR(v, m)];
  const kroky: Krok[] = [];
  if (s.c === 0n) {
    kroky.push({ popis: 'Vzdálenost středů je nula. Kružnice mají společný střed, jsou tedy soustředné.' }, { popis: poloha === 'totožné' ? 'Mají i stejný poloměr, je to jedna a tatáž kružnice.' : 'Poloměry se liší, menší kružnice leží celá uvnitř větší.', latex: `${texR(r1)} ${poloha === 'totožné' ? '=' : '\\neq'} ${texR(r2)}` });
  } else {
    kroky.push({ popis: 'Sečti poloměry.', latex: `r_1 + r_2 = ${texR(r1)} + ${texR(r2)} = ${texR(sou)}` });
    kroky.push({ popis: 'Odečti menší poloměr od většího.', latex: `${texR(v)} - ${texR(m)} = ${texR(roz)}` });
    const t = `s = ${texR(s)}`;
    kroky.push(
      poloha === 'leží vně sebe'
        ? { popis: `Středná je delší než součet poloměrů. Kružnice na sebe nedosáhnou.`, latex: `${texR(s)} > ${texR(sou)}` }
        : poloha === 'vnější dotyk'
          ? { popis: `Středná $${t}$ se rovná součtu poloměrů. Kružnice leží vedle sebe a dotýkají se v jednom bodě.`, latex: `${texR(s)} = ${texR(sou)}` }
          : poloha === 'protínají se'
            ? { popis: 'Středná je delší než rozdíl a kratší než součet poloměrů. Kružnice se protínají ve dvou bodech.', latex: `${texR(roz)} < ${texR(s)} < ${texR(sou)}` }
            : poloha === 'vnitřní dotyk'
              ? { popis: `Středná $${t}$ se rovná rozdílu poloměrů. Menší kružnice leží uvnitř větší a dotýká se jí v jednom bodě.`, latex: `${texR(s)} = ${texR(roz)}` }
              : { popis: 'Středná je kratší než rozdíl poloměrů. Menší kružnice leží celá uvnitř větší a nedotýká se jí.', latex: `${texR(s)} < ${texR(roz)}` },
    );
  }
  return {
    poloha,
    bodu,
    zadaniTex: `r_1 = ${tD(r1, j)},\\ r_2 = ${tD(r2, j)},\\ s = ${s.c === 0n ? `0\\ \\text{${j}}` : tD(s, j)}`,
    kroky,
    konstrukce: obrazekKruznic(num(r1), num(r2), num(s)),
    zaverTex: `\\text{${poloha}, ${bodu === Infinity ? 'nekonečně mnoho společných bodů' : textSpolecnych(bodu)}}`,
  };
}

/** Dotyk dvou kružnic: ze dvou poloměrů obě středné, nebo ze středné a poloměru druhý poloměr. */
export type ZadaniDotyk = { r1: string; r2: string } | { r1: string; s: string; dotyk: 'vnější' | 'vnitřní' };

export function dotykPostup(z: ZadaniDotyk, j = 'cm'): VR & { vysledky: R[] } {
  const r1 = delka(z.r1, 'Poloměr r₁');
  if ('r2' in z) {
    const r2 = delka(z.r2, 'Poloměr r₂');
    if (porovnejR(r1, r2) === 0) throw new ChybaS('Kružnice se stejným poloměrem nemůžou mít vnitřní dotyk. Zadej různé poloměry.');
    const [v, m] = porovnejR(r1, r2) > 0 ? [r1, r2] : [r2, r1];
    const [a, b] = [plusR(r1, r2), minusR(v, m)];
    return {
      vysledky: [a, b],
      zadaniTex: `r_1 = ${tD(r1, j)},\\ r_2 = ${tD(r2, j)}`,
      kroky: [
        { popis: 'Vnější dotyk: kružnice leží vedle sebe. Bod dotyku je mezi středy, středná se skládá z obou poloměrů.', latex: `s = ${texR(r1)} + ${texR(r2)} = ${texR(a)}` },
        { popis: 'Vnitřní dotyk: menší kružnice leží uvnitř větší. Středná je rozdíl poloměrů.', latex: `s = ${texR(v)} - ${texR(m)} = ${texR(b)}` },
      ],
      zaverTex: `s_{\\text{vnější}} = ${tD(a, j)},\\ s_{\\text{vnitřní}} = ${tD(b, j)}`,
    };
  }
  const s = delka(z.s, 'Středná');
  if (z.dotyk === 'vnější') {
    if (porovnejR(s, r1) <= 0) throw new ChybaS('Při vnějším dotyku je středná delší než každý z poloměrů.');
    const x = minusR(s, r1);
    return { vysledky: [x], zadaniTex: `r_1 = ${tD(r1, j)},\\ s = ${tD(s, j)}`, kroky: [{ popis: 'Při vnějším dotyku se středná skládá z obou poloměrů.', latex: 's = r_1 + r_2' }, { popis: 'Druhý poloměr je to, co do středné zbývá.', latex: `r_2 = ${texR(s)} - ${texR(r1)} = ${texR(x)}` }], konstrukce: obrazekKruznic(num(r1), num(x), num(s)), zaverTex: `r_2 = ${tD(x, j)}` };
  }
  const vetsi = plusR(s, r1);
  const out: R[] = [];
  const kroky: Krok[] = [{ popis: 'Při vnitřním dotyku je středná rozdíl poloměrů. Druhá kružnice může být větší, nebo menší.' }];
  if (porovnejR(r1, s) > 0) {
    const mensi = minusR(r1, s);
    out.push(mensi);
    kroky.push({ popis: 'Druhá kružnice je menší a leží uvnitř první:', latex: `r_2 = ${texR(r1)} - ${texR(s)} = ${texR(mensi)}` });
  } else kroky.push({ popis: `Menší než první být nemůže, protože $${texR(r1)} ${zn(r1, s)} ${texR(s)}$ a poloměr by nevyšel kladný.` });
  kroky.push({ popis: 'Druhá kružnice je větší a první leží uvnitř ní:', latex: `r_2 = ${texR(r1)} + ${texR(s)} = ${texR(vetsi)}` });
  out.push(vetsi);
  return { vysledky: out, zadaniTex: `r_1 = ${tD(r1, j)},\\ s = ${tD(s, j)}`, kroky, konstrukce: obrazekKruznic(num(r1), num(out[0]), num(s)), zaverTex: out.map((x) => `r_2 = ${tD(x, j)}`).join('\\ \\text{nebo}\\ ') };
}

// ---------------------------------------------------------------------------
// Tětiva a tečna: Pythagorova věta

export interface VysledekD {
  hodnota: R;
  presne: boolean;
}

function odmocnina(S: R): VysledekD {
  const p = odmocninaR(S);
  return p ? { hodnota: p, presne: true } : { hodnota: zaokrouhlenaOdmocnina(S, 1), presne: false };
}
const rovno = (v: VysledekD) => (v.presne ? '=' : '\\doteq');

/** Dvě ze tří: poloměr r, vzdálenost v středu od tětivy, délka tětivy t. */
export interface ZadaniTetiva {
  r?: string;
  v?: string;
  t?: string;
}

export function tetivaPostup(z: ZadaniTetiva, j = 'cm'): VR & { vysl: VysledekD } {
  const ma = (['r', 'v', 't'] as const).filter((k) => z[k]?.trim());
  if (ma.length !== 2) throw new ChybaS('Zadej právě dva údaje ze tří: poloměr, vzdálenost tětivy od středu, délku tětivy.');
  const uvod: Krok = { popis: 'Kolmice ze středu $S$ na tětivu $AB$ ji rozpůlí v bodě $P$. Trojúhelník $APS$ je pravoúhlý a poloměr $AS$ je jeho přepona.', latex: '|AP|^2 + |PS|^2 = |AS|^2' };
  const popisky = (R0: number, v: number, zn2: { r?: string; v?: string; t?: string }) => obrazekPrimky(R0, v, zn2);
  if (!z.t?.trim()) {
    const [R0, v] = [delka(z.r!, 'Poloměr'), delka(z.v!, 'Vzdálenost tětivy od středu')];
    if (porovnejR(v, R0) >= 0) throw new ChybaS(porovnejR(v, R0) === 0 ? 'Vzdálenost se rovná poloměru, přímka je tečna a žádná tětiva nevznikne.' : 'Přímka je od středu dál než poloměr, kružnici neprotne a tětiva nevznikne.');
    const S = minusR(ctv(R0), ctv(v));
    const p = odmocnina(S);
    // celá tětiva z přesné odmocniny čtyřnásobku, aby se nezdvojila chyba zaokrouhlení
    const t = odmocnina(kratR(r(4), S));
    return {
      vysl: t,
      zadaniTex: `r = ${tD(R0, j)},\\ v = ${tD(v, j)}`,
      kroky: [uvod, { popis: 'Vypočítej polovinu tětivy, je to odvěsna.', latex: `|AP|^2 = ${mocT(R0)} - ${mocT(v)} = ${texR(S)}` }, p.presne ? { popis: 'Odmocni.', latex: `|AP| = \\sqrt{${texR(S)}} = ${texR(p.hodnota)}` } : { popis: 'Odmocni. Na kalkulačce nech nezaokrouhlené číslo.', latex: `|AP| = \\sqrt{${texR(S)}}` }, { popis: 'Celá tětiva je dvakrát delší.', latex: p.presne ? `|AB| = 2 \\cdot ${texR(p.hodnota)} = ${texR(t.hodnota)}` : `|AB| = 2 \\cdot \\sqrt{${texR(S)}} \\doteq ${texR(t.hodnota)}` }],
      konstrukce: popisky(num(R0), num(v), { r: txD(R0, j), v: txD(v, j) }),
      zaverTex: `|AB| ${rovno(t)} ${tD(t.hodnota, j)}`,
    };
  }
  const t = delka(z.t!, 'Délka tětivy');
  const p = pul(t);
  const puleni: Krok = { popis: 'Polovina tětivy je odvěsna.', latex: `|AP| = ${texR(t)} : 2 = ${texR(p)}` };
  if (z.r?.trim()) {
    const R0 = delka(z.r, 'Poloměr');
    const x = porovnejR(p, R0);
    if (x > 0) throw new ChybaS(`Tětiva nemůže být delší než průměr (${txD(dvoj(R0), j)}).`);
    if (x === 0) throw new ChybaS('Tětiva je stejně dlouhá jako průměr. Prochází středem, její vzdálenost od středu je 0.');
    const S = minusR(ctv(R0), ctv(p));
    const v = odmocnina(S);
    return {
      vysl: v,
      zadaniTex: `r = ${tD(R0, j)},\\ |AB| = ${tD(t, j)}`,
      kroky: [uvod, puleni, { popis: 'Vzdálenost $|PS|$ je druhá odvěsna.', latex: `|PS|^2 = ${mocT(R0)} - ${mocT(p)} = ${texR(S)}` }, { popis: v.presne ? 'Odmocni.' : 'Odmocni a zaokrouhli na desetiny.', latex: `|PS| = \\sqrt{${texR(S)}} ${rovno(v)} ${texR(v.hodnota)}` }],
      konstrukce: popisky(num(R0), Math.sqrt(num(S)), { r: txD(R0, j), t: txD(t, j) }),
      zaverTex: `v ${rovno(v)} ${tD(v.hodnota, j)}`,
    };
  }
  const v = delka(z.v!, 'Vzdálenost tětivy od středu');
  const S = plusR(ctv(p), ctv(v));
  const R0 = odmocnina(S);
  return {
    vysl: R0,
    zadaniTex: `v = ${tD(v, j)},\\ |AB| = ${tD(t, j)}`,
    kroky: [uvod, puleni, { popis: 'Poloměr je přepona.', latex: `r^2 = ${mocT(p)} + ${mocT(v)} = ${texR(S)}` }, { popis: R0.presne ? 'Odmocni.' : 'Odmocni a zaokrouhli na desetiny.', latex: `r = \\sqrt{${texR(S)}} ${rovno(R0)} ${texR(R0.hodnota)}` }],
    konstrukce: popisky(Math.sqrt(num(S)), num(v), { v: txD(v, j), t: txD(t, j) }),
    zaverTex: `r ${rovno(R0)} ${tD(R0.hodnota, j)}`,
  };
}

/** Obrázek tečen z bodu M: S vlevo, M vpravo. */
export function obrazekTecen(rn: number, dn: number, o: { r?: string; d?: string; t?: string; uhelM?: string; uhelS?: string; obe?: boolean } = {}): ObrazekKon {
  const M: Bod = [dn, 0];
  const f = (Math.acos(rn / dn) * 180) / Math.PI;
  const [T, U] = [krat(otoc([1, 0], f), rn), krat(otoc([1, 0], -f), rn)];
  const za = (X: Bod): Bod => plus(X, krat(minus(X, M), (0.35 * rn) / vzdal(X, M)));
  const pr: PrvekK[] = [{ t: 'kruznice', s: O, r: rn, jm: 'k' }, { t: 'usecka', a: O, b: M, pomocna: true, popis: o.d }, { t: 'primka', a: M, b: za(T), jm: o.obe ? 't₁' : 't' }, { t: 'usecka', a: T, b: M, popis: o.t }, { t: 'usecka', a: O, b: T, pomocna: true, popis: o.r }, { t: 'uhel', v: T, p: O, q: M }];
  const obe = o.obe ?? false;
  if (obe) pr.push({ t: 'primka', a: M, b: za(U), jm: 't₂' }, { t: 'usecka', a: U, b: M }, { t: 'usecka', a: O, b: U, pomocna: true }, { t: 'uhel', v: U, p: O, q: M }, { t: 'bod', p: U, jm: 'T₂', smer: [0.4, -1] });
  if (o.uhelM !== undefined) pr.push({ t: 'uhel', v: M, p: T, q: obe ? U : O, popis: o.uhelM });
  if (o.uhelS !== undefined) pr.push({ t: 'uhel', v: O, p: T, q: obe ? U : M, popis: o.uhelS });
  pr.push({ t: 'bod', p: O, jm: 'S', smer: [-1, -0.4] }, { t: 'bod', p: M, jm: 'M', smer: [1, 0.2] }, { t: 'bod', p: T, jm: obe ? 'T₁' : 'T', smer: [0.4, 1] });
  return { kroky: [pr], popis: `Kružnice k se středem S, z bodu M ${obe ? 'vedou dvě tečny s body dotyku T₁ a T₂' : 'vede tečna s bodem dotyku T'}. Poloměr do bodu dotyku je k tečně kolmý.` };
}

/** Dvě ze tří: poloměr r, vzdálenost d = |SM|, délka tečny t = |MT|. */
export interface ZadaniTecnaD {
  r?: string;
  d?: string;
  t?: string;
}

/** Obrázek k délce tečny; když je M skoro na kružnici nebo hodně daleko, jen náčrtek s čitelným poměrem. */
function nacrtTecny(rn: number, dn: number, o: { r?: string; d?: string; t?: string }): Pick<VR, 'konstrukce' | 'dodatky'> {
  const pomer = Math.max(1.35, Math.min(5, dn / rn));
  if (Math.abs(pomer - dn / rn) < 1e-9) return { konstrukce: obrazekTecen(rn, dn, o) };
  return { konstrukce: obrazekTecen(1, pomer, o), dodatky: [{ nadpis: 'Obrázek', text: `Je to jen náčrtek, aby byl čitelný. Ve skutečnosti je bod $M$ ${pomer > dn / rn ? 'ke kružnici mnohem blíž' : 'od kružnice mnohem dál'}.` }] };
}

export function delkaTecnyPostup(z: ZadaniTecnaD, j = 'cm'): VR & { vysl: VysledekD } {
  const ma = (['r', 'd', 't'] as const).filter((k) => z[k]?.trim());
  if (ma.length !== 2) throw new ChybaS('Zadej právě dva údaje ze tří: poloměr, vzdálenost bodu M od středu, délku tečny.');
  const uvod: Krok = { popis: 'Tečna je kolmá k poloměru $ST$. Trojúhelník $STM$ má pravý úhel u bodu $T$ a přeponu $SM$.', latex: '|ST|^2 + |MT|^2 = |SM|^2' };
  if (!z.d?.trim()) {
    const [R0, t] = [delka(z.r!, 'Poloměr'), delka(z.t!, 'Délka tečny')];
    const S = plusR(ctv(R0), ctv(t));
    const d = odmocnina(S);
    return { vysl: d, zadaniTex: `r = ${tD(R0, j)},\\ |MT| = ${tD(t, j)}`, kroky: [uvod, { popis: 'Vzdálenost $|SM|$ je přepona.', latex: `|SM|^2 = ${mocT(R0)} + ${mocT(t)} = ${texR(S)}` }, { popis: d.presne ? 'Odmocni.' : 'Odmocni a zaokrouhli na desetiny.', latex: `|SM| = \\sqrt{${texR(S)}} ${rovno(d)} ${texR(d.hodnota)}` }], ...nacrtTecny(num(R0), Math.sqrt(num(S)), { r: txD(R0, j), t: txD(t, j) }), zaverTex: `|SM| ${rovno(d)} ${tD(d.hodnota, j)}` };
  }
  const d = delka(z.d, 'Vzdálenost |SM|');
  const [dany, jm, hl] = z.r?.trim() ? ([delka(z.r, 'Poloměr'), 'r', '|MT|'] as const) : ([delka(z.t!, 'Délka tečny'), 't', 'r'] as const);
  if (porovnejR(d, dany) <= 0) throw new ChybaS(jm === 'r' ? 'Bod M musí ležet vně kružnice, jeho vzdálenost od středu musí být větší než poloměr.' : 'Vzdálenost |SM| je přepona, musí být delší než tečna.');
  const S = minusR(ctv(d), ctv(dany));
  const x = odmocnina(S);
  const xn = Math.sqrt(num(S));
  return {
    vysl: x,
    zadaniTex: jm === 'r' ? `r = ${tD(dany, j)},\\ |SM| = ${tD(d, j)}` : `|MT| = ${tD(dany, j)},\\ |SM| = ${tD(d, j)}`,
    kroky: [uvod, { popis: jm === 'r' ? 'Délka tečny $|MT|$ je odvěsna.' : 'Poloměr je odvěsna.', latex: `${hl === 'r' ? 'r' : hl}^2 = ${mocT(d)} - ${mocT(dany)} = ${texR(S)}` }, { popis: x.presne ? 'Odmocni.' : 'Odmocni a zaokrouhli na desetiny.', latex: `${hl} = \\sqrt{${texR(S)}} ${rovno(x)} ${texR(x.hodnota)}` }],
    ...(jm === 'r' ? nacrtTecny(num(dany), num(d), { r: txD(dany, j), d: txD(d, j) }) : nacrtTecny(xn, num(d), { t: txD(dany, j), d: txD(d, j) })),
    zaverTex: `${hl} ${rovno(x)} ${tD(x.hodnota, j)}`,
  };
}

// ---------------------------------------------------------------------------
// Úhly u tečny

/** Úhel u S z úhlu SMT (nebo naopak), případně úhel poloměrů T₁ST₂ z úhlu tečen. */
export type ZadaniUhlyT = { smt: string } | { tecny: string };

export function uhlyTecnyPostup(z: ZadaniUhlyT): VR & { s: number } {
  if ('smt' in z) {
    const u = vnitrni(z.smt, 'SMT');
    if (u >= 90 * STUPEN) throw new ChybaS('Úhel SMT je v pravoúhlém trojúhelníku ostrý, musí být menší než 90°.');
    const s = 90 * STUPEN - u;
    return {
      s,
      zadaniTex: `|\\sphericalangle SMT| = ${texU(u)}`,
      kroky: [{ popis: 'Tečna je kolmá k poloměru vedenému do bodu dotyku.', latex: '|\\sphericalangle STM| = 90^\\circ' }, { popis: 'Dopočítej třetí úhel trojúhelníku $STM$.', latex: `180^\\circ - 90^\\circ - ${texU(u)} = ${texU(s)}` }],
      konstrukce: obrazekTecen(Math.sin((u / STUPEN) * (Math.PI / 180)), 1, { uhelM: `${u / STUPEN}°`.replace('.', ',') }),
      zaverTex: `|\\sphericalangle MST| = ${texU(s)}`,
    };
  }
  const u = vnitrni(z.tecny, 'tečen');
  const s = 180 * STUPEN - u;
  return {
    s,
    zadaniTex: `|\\sphericalangle T_1MT_2| = ${texU(u)}`,
    kroky: [{ popis: 'Tečny jsou kolmé k poloměrům, úhly u bodů $T_1$ a $T_2$ jsou pravé.', latex: '|\\sphericalangle ST_1M| = |\\sphericalangle ST_2M| = 90^\\circ' }, { popis: 'Součet úhlů čtyřúhelníku $ST_1MT_2$ je $360^\\circ$.', latex: `360^\\circ - 90^\\circ - 90^\\circ - ${texU(u)} = ${texU(s)}` }],
    konstrukce: obrazekTecen(Math.sin((u / STUPEN / 2) * (Math.PI / 180)), 1, { uhelM: `${u / STUPEN}°`.replace('.', ','), obe: true }),
    zaverTex: `|\\sphericalangle T_1ST_2| = ${texU(s)}`,
  };
}

// ---------------------------------------------------------------------------
// Konstrukce tečen

const kruzniceKrok = (R0: R, j: string): KrokK => ({ zapis: zKruz('k', 'S', R0, j), popis: `Narýsuj kružnici $k$ se středem $S$ a poloměrem $${tD(R0, j)}$.`, prvky: [{ t: 'kruznice', s: O, r: num(R0), jm: 'k' }, { t: 'bod', p: O, jm: 'S', smer: [-0.8, -0.8] }] });

/** Tečna v daném bodě T kružnice. */
export function tecnaVBode(rs: string, j = 'cm'): VysledekK {
  const R0 = delka(rs, 'Poloměr');
  const n = num(R0);
  const u = otoc([1, 0], 35);
  const w = otoc(u, 90);
  const T = krat(u, n);
  return {
    nazev: 'tečna kružnice k v bodě T',
    zadaniTex: `${zKruz('k', 'S', R0, j)},\\ T \\in k`,
    rozbor: ['Tečna je kolmá k poloměru vedenému do bodu dotyku. Stačí tedy narýsovat poloměr $ST$ a v bodě $T$ kolmici.'],
    kroky: [
      kruzniceKrok(R0, j),
      { zapis: 'T;\\ T \\in k', popis: 'Zvol na kružnici bod $T$.', prvky: [{ t: 'bod', p: T, jm: 'T', smer: [1, -0.1] }] },
      { zapis: '{\\mapsto}ST', popis: 'Narýsuj polopřímku $ST$, prodluž ji za bod $T$.', prvky: [{ t: 'poloprimka', z: O, k: krat(u, 1.6 * n) }] },
      { zapis: 't;\\ t \\perp ST,\\ T \\in t', popis: 'Bodem $T$ veď kolmici k polopřímce $ST$. To je tečna $t$.', prvky: [{ t: 'primka', a: plus(T, krat(w, -1.1 * n)), b: plus(T, krat(w, 1.1 * n)), jm: 't' }, { t: 'uhel', v: T, p: O, q: plus(T, w) }] },
    ],
    utvary: [],
    vrcholy: [],
    pocet: 1,
    diskuse: 'V bodě kružnice existuje právě jedna tečna. Každý jiný bod přímky $t$ je od středu dál než $T$, protože nejkratší vzdálenost se měří po kolmici. Leží tedy vně kružnice.',
    kontrola: 'Přilož k bodu $T$ úhloměr: úhel mezi tečnou a poloměrem má mít 90°.',
  };
}

/** Tečny z bodu M ve vzdálenosti d od středu (Thaletova kružnice nad SM). */
export function tecnyZBodu(rs: string, ds: string, j = 'cm'): VysledekK {
  const R0 = delka(rs, 'Poloměr');
  const d = delka(ds, 'Vzdálenost |SM|');
  const [n, D] = [num(R0), num(d)];
  const M: Bod = [D, 0];
  const Q: Bod = [D / 2, 0];
  const c = porovnejR(d, R0);
  const kroky: KrokK[] = [kruzniceKrok(R0, j), { zapis: `M;\\ |SM| = ${tD(d, j)}`, popis: `Vyznač bod $M$ ve vzdálenosti $${tD(d, j)}$ od středu a narýsuj úsečku $SM$.`, prvky: [{ t: 'usecka', a: O, b: M, pomocna: true }, { t: 'bod', p: M, jm: 'M', smer: [1, 0.3] }] }];
  const vys: VysledekK = {
    nazev: 'tečny z bodu M ke kružnici k',
    zadaniTex: `r = ${tD(R0, j)},\\ |SM| = ${tD(d, j)}`,
    rozbor: ['Bod dotyku $T$ neznáš, víš ale, že úhel $STM$ je pravý. Bod $T$ proto leží na Thaletově kružnici nad průměrem $SM$ a zároveň na kružnici $k$.'],
    kroky,
    utvary: [],
    vrcholy: [],
    pocet: c > 0 ? 2 : c === 0 ? 1 : 0,
    diskuse: '',
  };
  if (c <= 0) {
    if (c === 0) {
      kroky.push({ zapis: 't;\\ t \\perp SM,\\ M \\in t', popis: 'Bod $M$ leží na kružnici a je to přímo bod dotyku. Stačí v něm vést kolmici k $SM$.', prvky: [{ t: 'primka', a: [D, -1.1 * n], b: [D, 1.1 * n], jm: 't' }, { t: 'uhel', v: M, p: O, q: [D, n] }] });
      vys.rozbor = [`Vzdálenost bodu $M$ od středu se rovná poloměru ($${texR(d)} = ${texR(R0)}$), bod leží na kružnici.`];
      vys.diskuse = 'Bodem na kružnici prochází jediná tečna.';
    } else {
      vys.rozbor = [`Bod $M$ je ke středu blíž, než je poloměr ($${texR(d)} < ${texR(R0)}$), leží uvnitř kružnice.`];
      vys.diskuse = 'Každá přímka vedená bodem uvnitř kružnice ji protne ve dvou bodech, je to sečna. Tečna bodem $M$ neprochází žádná.';
    }
    return vys;
  }
  const P = prunikKK(O, n, Q, D / 2);
  const za = (X: Bod): Bod => plus(X, krat(minus(X, M), (0.5 * n) / vzdal(X, M)));
  kroky.push(
    { zapis: 'O;\\ O \\text{ je střed } SM', popis: 'Najdi střed $O$ úsečky $SM$.', prvky: [{ t: 'bod', p: Q, jm: 'O', smer: [0, -1] }] },
    { zapis: 'l;\\ l(O;\\ |OS|)', popis: 'Narýsuj Thaletovu kružnici $l$ se středem $O$, která prochází body $S$ a $M$.', prvky: [{ t: 'kruznice', s: Q, r: D / 2, jm: 'l' }] },
    { zapis: 'T_1, T_2;\\ T_1, T_2 \\in k \\cap l', popis: 'Průsečíky obou kružnic jsou body dotyku $T_1$ a $T_2$.', prvky: P.map((p, i): PrvekK => ({ t: 'bod', p, jm: i ? 'T₂' : 'T₁', smer: [-0.2, i ? -1 : 1] })) },
    { zapis: 't_1, t_2;\\ t_1 = {\\leftrightarrow}MT_1,\\ t_2 = {\\leftrightarrow}MT_2', popis: 'Přímky $MT_1$ a $MT_2$ jsou hledané tečny.', prvky: P.flatMap((p, i): PrvekK[] => [{ t: 'primka', a: plus(M, krat(minus(M, p), (0.2 * n) / vzdal(M, p))), b: za(p), jm: i ? 't₂' : 't₁' }, { t: 'usecka', a: O, b: p, pomocna: true }, { t: 'uhel', v: p, p: O, q: M }]) },
  );
  vys.diskuse = 'Bod $M$ leží vně kružnice, obě kružnice se protnou ve dvou bodech. Z bodu vně kružnice vedou vždy dvě tečny, jsou souměrné podle přímky $SM$.';
  const t = Math.sqrt(D * D - n * n);
  vys.kontrola = `Změř úsečky $MT_1$ a $MT_2$: jsou stejně dlouhé, má vyjít asi ${zaokr(t, j)} ${j}.`;
  return vys;
}

/** Tečny kružnice rovnoběžné s přímkou p. */
export function tecnyRovnobezne(rs: string, vs: string, j = 'cm'): VysledekK {
  const R0 = delka(rs, 'Poloměr');
  const v = delka(vs, 'Vzdálenost přímky od středu');
  const [n, V] = [num(R0), num(v)];
  const L = 1.5 * n;
  const [T, U]: Bod[] = [[0, n], [0, -n]];
  const jeT = porovnejR(R0, v) === 0;
  return {
    nazev: 'tečny kružnice k rovnoběžné s přímkou p',
    zadaniTex: `r = ${tD(R0, j)},\\ |S, p| = ${tD(v, j)}`,
    rozbor: ['Poloměr do bodu dotyku je kolmý k tečně, a tedy i k přímce $p$. Body dotyku leží na kolmici k $p$ vedené středem $S$.'],
    kroky: [
      { ...kruzniceKrok(R0, j) },
      { zapis: `p;\\ |S, p| = ${tD(v, j)}`, popis: `Narýsuj přímku $p$ ve vzdálenosti $${tD(v, j)}$ od středu.`, prvky: [{ t: 'primka', a: [-L, -V], b: [L, -V], jm: 'p' }] },
      { zapis: 'm;\\ m \\perp p,\\ S \\in m', popis: 'Středem $S$ veď kolmici $m$ k přímce $p$.', prvky: [{ t: 'primka', a: [0, -Math.max(V, n) - 0.3 * n], b: [0, 1.35 * n], jm: 'm' }, { t: 'uhel', v: [0, -V], p: [L, -V], q: O }] },
      { zapis: zBod('T_1, T_2', 'm', 'k'), popis: 'Kolmice protne kružnici v bodech dotyku $T_1$ a $T_2$.', prvky: [{ t: 'bod', p: T, jm: 'T₁', smer: [0.8, 0.8] }, { t: 'bod', p: U, jm: 'T₂', smer: [0.8, -0.8] }] },
      { zapis: 't_1, t_2;\\ t_1 \\parallel p,\\ T_1 \\in t_1,\\ t_2 \\parallel p,\\ T_2 \\in t_2', popis: 'Body $T_1$ a $T_2$ veď rovnoběžky s přímkou $p$. To jsou hledané tečny.', prvky: [{ t: 'primka', a: [-L, n], b: [L, n], jm: 't₁' }, { t: 'primka', a: [-L, -n], b: [L, -n], jm: 't₂' }] },
    ],
    utvary: [],
    vrcholy: [],
    pocet: 2,
    diskuse: `Kolmice $m$ prochází středem, protne kružnici vždy ve dvou bodech. Tečny jsou dvě.${jeT ? ' Přímka $p$ je sama tečnou, jedna z tečen s ní proto splyne.' : ''}`,
    kontrola: `Změř vzdálenost obou tečen: má se rovnat průměru, tedy ${txD(dvoj(R0), j)}.`,
  };
}

// ---------------------------------------------------------------------------
// Zadání pro řešené příklady a kalkulačku

export type ZadaniKP =
  | { typ: 'primka'; r: string; v: string; jednotka?: string }
  | { typ: 'dve'; r1: string; r2: string; s: string; jednotka?: string }
  | ({ typ: 'dotyk'; jednotka?: string } & ZadaniDotyk)
  | ({ typ: 'tetiva'; jednotka?: string } & ZadaniTetiva)
  | ({ typ: 'delkaTecny'; jednotka?: string } & ZadaniTecnaD)
  | ({ typ: 'uhly' } & ZadaniUhlyT)
  | { typ: 'tecnaVBode'; r: string; jednotka?: string }
  | { typ: 'tecnyZBodu'; r: string; d: string; jednotka?: string }
  | { typ: 'tecnyRovnobezne'; r: string; v: string; jednotka?: string };

export type KonstrukceKP = Extract<ZadaniKP, { typ: 'tecnaVBode' | 'tecnyZBodu' | 'tecnyRovnobezne' }>;

export function sestrojKP(z: KonstrukceKP): VysledekK {
  if (z.typ === 'tecnaVBode') return tecnaVBode(z.r, z.jednotka);
  if (z.typ === 'tecnyZBodu') return tecnyZBodu(z.r, z.d, z.jednotka);
  return tecnyRovnobezne(z.r, z.v, z.jednotka);
}

export function resKP(z: ZadaniKP): { r: VR; titulek: string[] } {
  switch (z.typ) {
    case 'primka': {
      const x = polohaPrimkyPostup(z.r, z.v, z.jednotka);
      return { r: x, titulek: ['jakou polohu mají kružnice a přímka, když ', x.zadaniTex, '?'] };
    }
    case 'dve': {
      const x = polohaKruznicPostup(z.r1, z.r2, z.s, z.jednotka);
      return { r: x, titulek: ['jakou polohu mají dvě kružnice, když ', x.zadaniTex, '?'] };
    }
    case 'dotyk': {
      const x = dotykPostup(z, z.jednotka);
      return { r: x, titulek: ['r2' in z ? 'jak daleko od sebe mají středy, když se kružnice dotýkají, ' : `druhá kružnice má s první ${z.dotyk} dotyk, `, x.zadaniTex] };
    }
    case 'tetiva': {
      const x = tetivaPostup(z, z.jednotka);
      return { r: x, titulek: [z.t?.trim() ? (z.r?.trim() ? 'vzdálenost tětivy od středu, ' : 'poloměr kružnice s tětivou ') : 'délka tětivy, ', x.zadaniTex] };
    }
    case 'delkaTecny': {
      const x = delkaTecnyPostup(z, z.jednotka);
      return { r: x, titulek: [z.t?.trim() ? (z.r?.trim() ? 'vzdálenost bodu od středu, ' : 'poloměr kružnice, ') : 'délka tečny z bodu ke kružnici, ', x.zadaniTex] };
    }
    case 'uhly': {
      const x = uhlyTecnyPostup(z);
      return { r: x, titulek: ['úhly u tečny, ', x.zadaniTex] };
    }
    default: {
      const v = sestrojKP(z);
      const zakladni = z.typ === 'tecnaVBode';
      return { r: naReseni(v, zakladni) as VR, titulek: [`sestroj ${v.nazev.replace(/^tečna /, 'tečnu ')}: `, v.zadaniTex] };
    }
  }
}

export { textR };
