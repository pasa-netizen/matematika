// Generátor příkladů k tématu 2.12: racionální a periodická čísla. Úrovně odpovídají metodické
// podpoře RVP ZV:
//   MAT-MAT-001-ZV9-001 Na začátku: „Interpretuje význam zlomku v širším kontextu situace – část
//     celku, racionální číslo …“, „Zobrazuje zlomky na číselnou osu, a to včetně záporných zlomků.“
//     „Porovnává zlomky.“ Na cestě: „Zapíše zlomek jako desetinné číslo.“ „Sčítá a odčítá zlomky
//     pomocí číselného zápisu.“ „Násobí a dělí zlomky pomocí číselného zápisu.“
//   MAT-MAT-001-ZV9-002 Na začátku: „Porovnává celá čísla a zobrazuje je na číselnou osu.“
//   MAT-MAT-001-ZV9-003 Splněno: „Provádí výpočty se dvěma nebo více operacemi s celými čísly,
//     desetinnými čísly, zlomky … v případě, že je třeba respektovat pořadí operací.“
// Na webu:
//   1 = Na začátku – je číslo přirozené, celé, racionální; záporný zlomek na ose; opačné číslo
//       a absolutní hodnota; porovnání (různá znaménka, stejný jmenovatel, desetinná čísla);
//       zlomek jako desetinné (i periodické) číslo
//   2 = Na cestě   – sčítání, odčítání, násobení a dělení záporných zlomků a desetinných čísel,
//       porovnání záporných zlomků s různými jmenovateli, ryze periodické číslo na zlomek
//   3 = Splněno    – pořadí operací, seřazení racionálních čísel, periodické číslo s předperiodou
//       na zlomek, výpočty s periodickými čísly a slovní úlohy

import { nsd, tex, zkrat, zl, type Zlomek } from './zlomky.ts';
import { rozvoj, textRozvoj, type Rozvoj } from './prevody.ts';
import {
  absPostupQ,
  desQ,
  naDesPostupQ,
  negQ,
  opacnePostupQ,
  osaPostup,
  perNaZlomekPostup,
  porovnejPostupQ,
  prectiVypocetQ,
  q,
  qDes,
  qPer,
  qZlomek,
  resVypocetQ,
  seradPostupQ,
  texQ,
  texU,
  zaradPostup,
  type Obor,
  type Q,
} from './racionalni.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

const znam = (r: Rng) => (r.dalsi() < 0.5 ? -1 : 1);
/** číslo za znaménkem operace: záporné v závorce (textový zápis pro čtení výpočtu) */
const p = (t: string) => (t.startsWith('-') ? `(${t})` : t);
/** text desetinného čísla s čárkou, n / 10^d, bez nul na konci */
function des(n: number, d: number): string {
  while (d > 0 && n % 10 === 0) {
    n /= 10;
    d--;
  }
  return desPevne(n, d);
}
/** text desetinného čísla s čárkou a přesně d místy (peníze: 450,50) */
function desPevne(n: number, d: number): string {
  const zn = n < 0 ? '-' : '';
  const a = Math.abs(n);
  if (d === 0) return `${zn}${a}`;
  const s = String(a).padStart(d + 1, '0');
  return `${zn}${s.slice(0, -d)},${s.slice(-d)}`;
}
/** text zlomku: „-3/4“ */
const zt = (z: Zlomek) => (z.j === 1 ? String(z.c) : `${z.c}/${z.j}`);
/** zápis čísla do slovního zadání */
const $ = (t: string) => `$${t}$`;

/** Zlomek v základním tvaru (ne celé číslo) se jmenovatelem z nabídky. */
function zlomek(r: Rng, jmenovatele: number[], maxNasobek = 1): Zlomek {
  for (let i = 0; i < 60; i++) {
    const j = r.vyber(jmenovatele);
    const c = r.cislo(1, j * maxNasobek - 1);
    if (nsd(c, j) === 1) return zl(c, j);
  }
  return zl(1, 2);
}

function vypocet(id: string, u: Uroven, zapis: string, napoveda: string, pokyn = 'Vypočítej.'): Priklad {
  const v = prectiVypocetQ(zapis);
  const res = resVypocetQ(v);
  const odpoved: Odpoved = res.desetinne ? { typ: 'desetinne', hodnota: desQ(res.vysl) } : { typ: 'zlomek', hodnota: zkrat(res.vysl.v) };
  return { id, uroven: u, pokyn, zadaniTex: texU(v), odpoved, reseni: [{ reseni: res }], napoveda };
}

const NAP_ZNAMENKA = 'Pro zlomky a desetinná čísla platí stejná pravidla pro znaménka jako pro celá čísla.';
const NAP_SCITANI = `${NAP_ZNAMENKA} Odečíst číslo je totéž jako přičíst číslo opačné. Zlomky převeď na společného jmenovatele a s čitateli počítej jako s celými čísly.`;
const NAP_SCITANI_DES = `${NAP_ZNAMENKA} Stejná znaménka: sečti absolutní hodnoty a nech znaménko. Různá znaménka: od větší absolutní hodnoty odečti menší a dej znaménko čísla s větší absolutní hodnotou.`;
const NAP_NASOBENI = 'Nejdřív urči znaménko: stejná znaménka dají plus, různá mínus. Pak počítej bez znamének. Dělit zlomkem znamená násobit převráceným číslem.';
const NAP_NASOBENI_DES = 'Nejdřív urči znaménko: stejná znaménka dají plus, různá mínus. Pak počítej bez znamének jako v tématu 2.04: u násobení sečti desetinná místa činitelů, u dělení posuň čárku tak, aby dělitel byl celé číslo.';
const NAP_PORADI = 'Nejdřív závorky, pak násobení a dělení, nakonec sčítání a odčítání. Znaménka určuj jako u celých čísel.';
const NAP_PERIODA =
  'Do čitatele napiš periodu, do jmenovatele tolik devítek, kolik má perioda číslic. Když je mezi čárkou a periodou předperioda, rozděl číslo na konečnou a periodickou část (nebo použij zkratku: všechny číslice po první periodu minus číslice před periodou, ve jmenovateli devítky a nuly).';

// ---------------------------------------------------------------------------
// Úroveň 1

function zarad(r: Rng, id: string, u: Uroven): Priklad {
  const t = r.dalsi();
  let x: Q;
  if (t < 0.25) {
    // zlomek, který je celé číslo: 12/4, -8/2
    const j = r.cislo(2, 6);
    x = q(`${znam(r) < 0 ? '-' : ''}${j * r.cislo(2, 6)}/${j}`);
  } else if (t < 0.45) x = q(String(r.cislo(-12, 12)));
  else if (t < 0.65) {
    const z = zlomek(r, [2, 3, 4, 5, 7, 8], 2);
    x = qZlomek(zl(znam(r) * z.c, z.j));
  }
  else if (t < 0.85) x = q(des(znam(r) * r.cislo(1, 99), r.cislo(1, 2)));
  else x = qPer({ zaporne: r.dalsi() < 0.4, cele: r.cislo(0, 2), pred: '', perioda: String(r.vyber([3, 6, 1, 7, 45, 18])) });
  const obor: Obor = r.vyber(['prirozene', 'cele', 'cele', 'racionalni'] as Obor[]);
  const res = zaradPostup(x, obor);
  const nazev = { prirozene: 'přirozené', cele: 'celé', racionalni: 'racionální' }[obor];
  return {
    id,
    uroven: u,
    pokyn: `Je číslo ${nazev}?`,
    zadaniTex: texQ(x),
    zobrazeniTex: texQ(x),
    odpoved: { typ: 'anoNe', ano: res.ano },
    reseni: [{ reseni: res }],
    napoveda:
      'Přirozená čísla jsou 1, 2, 3, … Celá čísla jsou přirozená čísla, nula a čísla k nim opačná. Racionální je každé číslo, které jde zapsat zlomkem. Pozor: zlomek může být jen jiný zápis celého čísla (12/4 = 3).',
  };
}

function osa(r: Rng, id: string, u: Uroven): Priklad {
  const j = r.vyber([2, 3, 4, 5, 6, 8, 10]);
  let k = 0;
  for (let i = 0; i < 40; i++) {
    k = r.cislo(-2 * j + 1, 2 * j - 1);
    if (k % j !== 0 && (nsd(k, j) === 1 || r.dalsi() < 0.25) && (k < 0 || r.dalsi() < 0.3)) break;
  }
  if (k % j === 0) k = -1;
  const bod = zl(k, j);
  const res = osaPostup(bod, j);
  return {
    id,
    uroven: u,
    pokyn: 'Které číslo patří k bodu A na číselné ose? Zapiš ho zlomkem v základním tvaru.',
    zadaniTex: 'A',
    zobrazeniTex: 'A = \\;?',
    odpoved: { typ: 'zlomek', hodnota: res.vysl },
    osaQ: { od: -2, do: 2, j, bod, jmeno: 'A' },
    reseni: [{ reseni: res }],
    napoveda: 'Spočítej, na kolik dílků je rozdělený úsek mezi 0 a 1. Pak spočítej, o kolik dílků je bod A od nuly a na kterou stranu.',
  };
}

function nahodneCislo(r: Rng, uroven: Uroven): Q {
  if (r.dalsi() < 0.55) {
    const z = zlomek(r, uroven === 1 ? [2, 3, 4, 5, 7, 8] : [3, 4, 6, 8, 9, 12], uroven === 1 ? 2 : 3);
    return qZlomek(zl(znam(r) * z.c, z.j));
  }
  return q(des(znam(r) * r.cislo(1, uroven === 1 ? 99 : 999), r.cislo(1, 2)));
}

function opacne(r: Rng, id: string, u: Uroven): Priklad {
  const x = nahodneCislo(r, 1);
  const abs = r.dalsi() < 0.5;
  const y = abs && r.dalsi() < 0.8 && x.v.c > 0 ? negQ(x) : x;
  const res = abs ? absPostupQ(y) : opacnePostupQ(y);
  const odpoved: Odpoved = res.vysl.z === 'des' ? { typ: 'desetinne', hodnota: desQ(res.vysl) } : { typ: 'zlomek', hodnota: res.vysl.v };
  return {
    id,
    uroven: u,
    pokyn: abs ? 'Urči absolutní hodnotu.' : `Napiš číslo opačné k číslu ${$(texQ(y))}.`,
    zadaniTex: res.zadaniTex,
    zobrazeniTex: abs ? `${res.zadaniTex} = \\;?` : `${texQ(y)} \\;\\longrightarrow\\; ?`,
    odpoved,
    reseni: [{ reseni: res }],
    napoveda: abs
      ? 'Absolutní hodnota je vzdálenost čísla od nuly. Nikdy není záporná.'
      : 'Opačné číslo leží na druhé straně od nuly ve stejné vzdálenosti. Liší se jen znaménkem.',
  };
}

function porovnej(r: Rng, id: string, u: Uroven): Priklad {
  let a: Q;
  let b: Q;
  const t = r.dalsi();
  if (u === 1) {
    if (t < 0.3) {
      // různá znaménka
      a = nahodneCislo(r, 1);
      b = nahodneCislo(r, 1);
      if (a.v.c < 0 === b.v.c < 0) b = negQ(b);
    } else if (t < 0.65) {
      // záporné zlomky se stejným jmenovatelem nebo čitatelem
      const j = r.vyber([5, 7, 8, 9, 11]);
      const c1 = r.cislo(1, 2 * j - 1);
      let c2 = r.cislo(1, 2 * j - 1);
      if (c2 === c1) c2 = c1 + 1;
      a = qZlomek(zl(-c1, j));
      b = qZlomek(zl(-c2, j));
      if (r.dalsi() < 0.35) {
        const c = r.cislo(1, 4);
        a = qZlomek(zl(-c, r.cislo(c + 1, 9)));
        b = qZlomek(zl(-c, r.cislo(c + 1, 9)));
      }
    } else {
      // záporná desetinná čísla (−2,5 a −2,45)
      const cele = r.cislo(0, 9);
      const d1 = r.cislo(1, 9);
      a = q(`-${cele},${d1}`);
      b = q(`-${cele},${r.dalsi() < 0.5 ? d1 : r.cislo(0, 9)}${r.cislo(1, 9)}`);
    }
  } else if (t < 0.6) {
    // záporné zlomky s různými jmenovateli
    const z1 = zlomek(r, [2, 3, 4, 5, 6, 8, 9, 10, 12]);
    const z2 = zlomek(r, [2, 3, 4, 5, 6, 8, 9, 10, 12]);
    a = qZlomek(zl(-z1.c, z1.j));
    b = qZlomek(zl(-z2.c, z2.j));
  } else {
    // zlomek a desetinné číslo (i periodické)
    const z = zlomek(r, [3, 4, 5, 6, 8, 9]);
    a = qZlomek(zl(-z.c, z.j));
    const roz = rozvoj(z);
    if (roz.perioda && r.dalsi() < 0.25) b = qPer({ ...roz, zaporne: true });
    else b = q(des(-(Math.round((z.c * 100) / z.j) + r.cislo(-2, 2)), 2));
  }
  if (r.dalsi() < 0.5) [a, b] = [b, a];
  const res = porovnejPostupQ(a, b);
  return {
    id,
    uroven: u,
    pokyn: 'Porovnej čísla. Doplň znak <, = nebo >.',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: res.zadaniTex.replace('?', '\\square'),
    odpoved: { typ: 'porovnani', znak: res.znak },
    reseni: [{ reseni: res }],
    napoveda:
      'Na ose je větší číslo vpravo. Záporné číslo je menší než kladné. Ze dvou záporných čísel je větší to, které je blíž nule (má menší absolutní hodnotu). Zlomky převeď na společného jmenovatele, nebo všechno zapiš desetinnými čísly.',
  };
}

function naDes(r: Rng, id: string, u: Uroven): Priklad {
  const z0 = r.vyber([zl(1, 2), zl(1, 4), zl(3, 4), zl(2, 5), zl(1, 3), zl(2, 3), zl(1, 6), zl(5, 6), zl(1, 9), zl(4, 9), zl(7, 8), zl(5, 3), zl(7, 6), zl(3, 20)]);
  const z = zl(znam(r) * z0.c, z0.j);
  const res = naDesPostupQ(z);
  return {
    id,
    uroven: u,
    pokyn: 'Zapiš číslo desetinným číslem. Periodu napiš do závorky, třeba 0,8(3).',
    zadaniTex: tex(z),
    odpoved: { typ: 'periodicke', hodnota: z },
    reseni: [{ reseni: res }],
    napoveda: 'Zlomková čára znamená dělení: vyděl čitatele jmenovatelem. Když se zbytek zopakuje, číslice podílu se začnou opakovat. Záporné číslo převeď bez minus a minus připiš.',
  };
}

// ---------------------------------------------------------------------------
// Úroveň 2: počítání

function scitani(r: Rng, id: string, u: Uroven): Priklad {
  const J = [2, 3, 4, 5, 6, 8, 10, 12];
  for (let i = 0; i < 50; i++) {
    const a = zlomek(r, J, 2);
    const b = zlomek(r, J, 2);
    const ac = znam(r) * a.c;
    const bc = znam(r) * b.c;
    if (ac > 0 && bc > 0) continue;
    const op = r.dalsi() < 0.5 ? '+' : '-';
    const s = `${zt(zl(ac, a.j))} ${op} ${p(zt(zl(bc, b.j)))}`;
    const pr = vypocet(id, u, s, NAP_SCITANI);
    if (pr.odpoved.typ === 'zlomek' && pr.odpoved.hodnota.j <= 60) return pr;
  }
  return vypocet(id, u, '-3/4 + 5/6', NAP_SCITANI);
}

function scitaniDes(r: Rng, id: string, u: Uroven): Priklad {
  for (let i = 0; i < 30; i++) {
    const pr = scitaniDes1(r, id, u);
    if (pr.zadaniTex.includes('{,}')) return pr;
  }
  return vypocet(id, u, '-2,5 + 1,75', NAP_SCITANI_DES);
}

function scitaniDes1(r: Rng, id: string, u: Uroven): Priklad {
  const d1 = r.cislo(1, 2);
  const d2 = r.cislo(1, 2);
  const a = znam(r) * r.cislo(1, d1 === 1 ? 99 : 999);
  let b = znam(r) * r.cislo(1, d2 === 1 ? 99 : 999);
  if (a > 0 && b > 0) b = -b;
  const op = r.dalsi() < 0.5 ? '+' : '-';
  return vypocet(id, u, `${des(a, d1)} ${op} ${p(des(b, d2))}`, NAP_SCITANI_DES);
}

function nasobeni(r: Rng, id: string, u: Uroven): Priklad {
  const J = [2, 3, 4, 5, 6, 7, 8, 9, 10];
  const a = zlomek(r, J, 2);
  let b = zlomek(r, J, 2);
  if (r.dalsi() < 0.2) b = zl(r.cislo(2, 6));
  let ac = znam(r) * a.c;
  const bc = znam(r) * b.c;
  if (ac > 0 && bc > 0) ac = -ac;
  const op = r.dalsi() < 0.5 ? '·' : ':';
  const s = `${p(zt(zl(ac, a.j)))} ${op} ${p(zt(zl(bc, b.j)))}`.replace(/^\((-[^)]*)\)/, r.dalsi() < 0.5 ? '$1' : '($1)');
  return vypocet(id, u, s, NAP_NASOBENI);
}

function nasobeniDes(r: Rng, id: string, u: Uroven): Priklad {
  for (let i = 0; i < 30; i++) {
    const pr = nasobeniDes1(r, id, u);
    if (pr.zadaniTex.includes('{,}')) return pr;
  }
  return vypocet(id, u, '(-0,4) · (-0,3)', NAP_NASOBENI_DES);
}

function nasobeniDes1(r: Rng, id: string, u: Uroven): Priklad {
  const sa = znam(r);
  let sb = znam(r);
  if (sa > 0 && sb > 0) sb = -1;
  if (r.dalsi() < 0.5) {
    const a = r.cislo(2, 99);
    const da = a < 10 ? 1 : r.cislo(1, 2);
    const b = r.cislo(2, 12);
    const db = r.dalsi() < 0.4 ? 0 : 1;
    return vypocet(id, u, `${p(des(sa * a, da))} · ${p(des(sb * b, db))}`, NAP_NASOBENI_DES);
  }
  // dělení beze zbytku: dělenec = podíl · dělitel
  const qq = r.cislo(2, 40);
  const dq = r.cislo(0, 1);
  const b = r.cislo(2, 9);
  const db = r.cislo(0, 1) as 0 | 1;
  const a = qq * b;
  return vypocet(id, u, `${p(des(sa * a, dq + db))} : ${p(des(sb * b, db))}`, NAP_NASOBENI_DES);
}

/** Ryze periodické číslo (i s celou částí) nebo s předperiodou. */
function periodaCislo(r: Rng, predperioda: boolean): Rozvoj {
  for (let i = 0; i < 50; i++) {
    const per = r.dalsi() < 0.55 ? String(r.cislo(1, 8)) : String(r.cislo(1, 98)).padStart(2, '0');
    if (/^(\d)\1$/.test(per) || per === '9') continue;
    const pred = predperioda ? String(r.cislo(0, 9)) + (r.dalsi() < 0.25 ? String(r.cislo(0, 9)) : '') : '';
    if (pred && pred.slice(-1) === per.slice(-1)) continue;
    return { zaporne: r.dalsi() < 0.3, cele: r.dalsi() < 0.6 ? 0 : r.cislo(1, 3), pred, perioda: per };
  }
  return { zaporne: false, cele: 0, pred: predperioda ? '1' : '', perioda: '6' };
}

function periodicke(r: Rng, id: string, u: Uroven): Priklad {
  const roz = periodaCislo(r, u === 3);
  const res = perNaZlomekPostup(roz);
  return {
    id,
    uroven: u,
    pokyn: 'Zapiš periodické číslo zlomkem v základním tvaru (nepravý zlomek můžeš zapsat i smíšeným číslem).',
    zadaniTex: res.zadaniTex,
    odpoved: { typ: 'zlomek', hodnota: res.vysledek },
    reseni: [{ reseni: res }],
    napoveda: NAP_PERIODA,
  };
}

// ---------------------------------------------------------------------------
// Úroveň 3

type Sablona = (r: Rng) => string;

const PORADI: Sablona[] = [
  // (−1/2 + 3/4) · (−2/5)
  (r) => {
    const a = zlomek(r, [2, 3, 4, 6]);
    const b = zlomek(r, [2, 3, 4, 6, 8]);
    const c = zlomek(r, [3, 5, 7, 9], 2);
    return `(-${zt(a)} + ${zt(b)}) · (-${zt(c)})`;
  },
  // −0,5 · 4 + 1,2
  (r) => `${des(-r.cislo(1, 9), 1)} · ${r.cislo(2, 8)} + ${des(r.cislo(1, 30), 1)}`,
  // 3/4 − 1/2 · (−5/6)
  (r) => `${zt(zlomek(r, [2, 3, 4, 5]))} - ${zt(zlomek(r, [2, 3, 4]))} · (-${zt(zlomek(r, [3, 5, 6, 7]))})`,
  // (2,4 − 3,6) : (−0,4)
  (r) => {
    const d = r.cislo(2, 8);
    const q1 = r.cislo(1, 9);
    const a = r.cislo(1, 40);
    return `(${des(a, 1)} - ${des(a + q1 * d, 1)}) : (${des(-d, 1)})`;
  },
  // −2/3 : (1/2 − 5/6)
  (r) => `-${zt(zlomek(r, [3, 4, 5, 9]))} : (${zt(zlomek(r, [2, 4]))} - ${zt(zlomek(r, [3, 6, 8], 2))})`,
  // 0,5 − 3/4 · 2 (desetinné číslo a zlomek dohromady)
  (r) => `${des(r.cislo(1, 9) * r.vyber([1, 5]), 1)} - ${zt(zlomek(r, [3, 4, 5, 8]))} · ${r.cislo(2, 4)}`,
  // (−1,2) · (−0,5) − 2 · 0,3
  (r) => `(${des(-r.cislo(2, 30), 1)}) · (${des(-r.cislo(1, 9), 1)}) - ${r.cislo(2, 5)} · ${des(r.cislo(1, 9), 1)}`,
];

function poradi(r: Rng, id: string, u: Uroven): Priklad {
  for (let i = 0; i < 60; i++) {
    const s = r.vyber(PORADI)(r);
    try {
      const pr = vypocet(id, u, s, NAP_PORADI);
      const o = pr.odpoved;
      if (o.typ === 'zlomek' && o.hodnota.j <= 60 && Math.abs(o.hodnota.c) <= 200) return pr;
      if (o.typ === 'desetinne' && o.hodnota.d <= 3 && Math.abs(o.hodnota.n) <= 10000) return pr;
    } catch {
      // dělení nulou: zkusíme jinou šablonu
    }
  }
  return vypocet(id, u, '(-1/2 + 3/4) · (-2/5)', NAP_PORADI);
}

function serad(r: Rng, id: string, u: Uroven): Priklad {
  for (let i = 0; i < 50; i++) {
    const cisla: Q[] = [];
    const n = r.cislo(4, 5);
    while (cisla.length < n) {
      const t = r.dalsi();
      let x: Q;
      if (t < 0.4) {
        const z = zlomek(r, [2, 3, 4, 5, 6, 8], 2);
        x = qZlomek(zl(znam(r) * z.c, z.j));
      } else if (t < 0.8) x = q(des(znam(r) * r.cislo(1, 199), r.cislo(1, 2)));
      else if (t < 0.9) x = q(String(r.cislo(-3, 3)));
      else x = qPer({ zaporne: r.dalsi() < 0.5, cele: 0, pred: '', perioda: String(r.vyber([3, 6])) });
      if (cisla.some((y) => y.v.c * x.v.j === x.v.c * y.v.j)) continue;
      cisla.push(x);
    }
    if (cisla.filter((x) => x.v.c < 0).length < 2) continue;
    const smer = r.dalsi() < 0.7 ? 'vzestupne' : 'sestupne';
    const res = seradPostupQ(cisla, smer);
    if (res.poradi.every((x, k) => x === cisla[k])) continue;
    return {
      id,
      uroven: u,
      pokyn: `Seřaď čísla ${smer === 'vzestupne' ? 'od nejmenšího po největší' : 'od největšího po nejmenší'}. Odděluj je středníkem.`,
      zadaniTex: res.zadaniTex,
      zobrazeniTex: res.zadaniTex,
      odpoved: { typ: 'poradiQ', hodnoty: res.poradi.map((x) => x.v), texy: res.poradi.map(texQ) },
      reseni: [{ reseni: res }],
      napoveda: 'Zapiš všechna čísla desetinným číslem. Záporná čísla jsou nejmenší; ze dvou záporných je menší to, které je dál od nuly.',
    };
  }
  throw new Error('serad: nepodařilo se vybrat čísla');
}

function periodVypocet(r: Rng, id: string, u: Uroven): Priklad {
  const sablony: Sablona[] = [
    (r) => `0,(${r.vyber([3, 6])}) + ${zt(zlomek(r, [2, 4, 6, 12]))}`,
    (r) => `0,(${r.vyber([3, 6])}) - ${zt(zlomek(r, [2, 4, 5, 6], 2))}`,
    (r) => `-0,(${r.vyber([3, 6])}) · ${zt(zlomek(r, [2, 4, 5, 8]))}`,
    (r) => `0,1(6) + (-${zt(zlomek(r, [3, 4, 6]))})`,
    (r) => `0,(${r.vyber([1, 2, 4, 5, 7])}) · (-${r.cislo(2, 9)})`,
    (r) => `0,(${r.vyber([3, 6])}) - 0,${r.vyber([5, 25, 75])}`,
  ];
  return vypocet(id, u, r.vyber(sablony)(r), 'Periodické číslo nejdřív převeď na zlomek (devítky ve jmenovateli). Desetinné číslo zapiš také zlomkem. Pak počítej se zlomky.');
}

// ---------------------------------------------------------------------------
// Slovní úlohy

interface Uloha {
  text: string;
  vypocet: string;
  uvaha: string;
  jednotka?: string;
  napoveda: string;
}

const JMENA: [string, boolean][] = [
  ['Ondra', false],
  ['Klára', true],
  ['Tomáš', false],
  ['Eva', true],
  ['Marek', false],
  ['Lucie', true],
];
const la = (divka: boolean) => (divka ? 'a' : '');
const tvar = (n: number, jedna: string, dve: string, pet: string) => `${n} ${n === 1 ? jedna : n >= 2 && n <= 4 ? dve : pet}`;
/** záporné číslo do textu jako matematika, aby se minus vysázelo správně */
const $q = (t: string) => (t.startsWith('-') ? $(texQ(q(t))) : t.replace('.', ','));

const SLOVNI: ((r: Rng) => Uloha)[] = [
  (r) => {
    const t0 = des(-r.cislo(5, 60), 1);
    const d = des(r.cislo(11, 90), 1);
    return {
      text: `V 6 hodin ráno ukazoval teploměr ${$q(t0)} °C. Do poledne se oteplilo o ${d} °C. Kolik stupňů bylo v poledne?`,
      vypocet: `${t0} + ${d}`,
      uvaha: `Oteplení přičteme k ranní teplotě.`,
      jednotka: '°C',
      napoveda: 'K ranní teplotě přičti oteplení. Čísla mají různá znaménka.',
    };
  },
  (r) => {
    const t1 = des(r.cislo(5, 80), 1);
    const t2 = des(-r.cislo(5, 80), 1);
    return {
      text: `Nejvyšší teplota dne byla ${t1} °C, nejnižší ${$q(t2)} °C. O kolik stupňů se lišily?`,
      vypocet: `${t1} - (${t2})`,
      uvaha: 'Rozdíl teplot: od vyšší teploty odečteme nižší.',
      jednotka: '°C',
      napoveda: 'Od vyšší teploty odečti nižší. Odečíst záporné číslo je totéž jako přičíst opačné.',
    };
  },
  (r) => {
    const h = des(-r.cislo(40, 200) * 5, 2);
    const v = des(r.cislo(10, 60) * 5, 2);
    return {
      text: `Potápěč je v hloubce ${$q(h)} m (místa pod hladinou zapisujeme zápornými čísly, hladina je 0). Vystoupá o ${v} m. V jaké poloze je teď? Zapiš číslem se znaménkem.`,
      vypocet: `${h} + ${v}`,
      uvaha: 'Výstup nahoru znamená přičíst kladné číslo.',
      jednotka: 'm',
      napoveda: 'K záporné poloze přičti výstup. Potápěč zůstane pod hladinou, pokud vystoupá méně, než byl hluboko.',
    };
  },
  (r) => {
    const t0 = r.cislo(-2, 6);
    const k = des(r.cislo(3, 25), 1);
    const n = r.cislo(2, 6);
    return {
      text: `Večer bylo ${$q(String(t0))} °C. Pak teplota každou hodinu klesla o ${k} °C. Kolik stupňů bylo za ${tvar(n, 'hodinu', 'hodiny', 'hodin')}?`,
      vypocet: `${t0} + ${n} · (-${k})`,
      uvaha: `Změna za hodinu je $-${k.replace(',', '{,}')}$ °C, za ${tvar(n, 'hodinu', 'hodiny', 'hodin')} je to ${n}krát víc. Změnu přičteme k večerní teplotě.`,
      jednotka: '°C',
      napoveda: 'Pokles zapiš záporným číslem a vynásob ho počtem hodin. Pak výsledek přičti k večerní teplotě.',
    };
  },
  (r) => {
    const n = r.cislo(3, 8);
    const z = zlomek(r, [2, 3, 4, 5]);
    return {
      text: `Hladina vody v nádrži klesala ${tvar(n, 'den', 'dny', 'dní')}, každý den o ${$(tex(z))} cm. Jak se hladina změnila celkem? Pokles zapiš záporným číslem.`,
      vypocet: `${n} · (-${zt(z)})`,
      uvaha: `Změna za den je $${tex(zl(-z.c, z.j))}$ cm, za ${tvar(n, 'den', 'dny', 'dní')} je to ${n}krát víc.`,
      jednotka: 'cm',
      napoveda: 'Změna za jeden den je záporný zlomek. Vynásob ho počtem dní. Výsledek můžeš zapsat i smíšeným číslem.',
    };
  },
  (r) => {
    const [j, divka] = r.vyber(JMENA);
    const dluh = r.cislo(100, 900) * 100 + r.vyber([0, 50]);
    const vklad = r.cislo(Math.ceil(dluh / 10000) + 1, 15) * 100;
    const d = desPevne(-dluh, 2);
    return {
      text: `${j} měl${la(divka)} na účtu zůstatek ${$q(d)} Kč, to znamená, že bance dlužil${la(divka)}. Pak vložil${la(divka)} ${vklad} Kč. Jaký je teď zůstatek?`,
      vypocet: `${d} + ${vklad}`,
      uvaha: 'Vklad přičteme k zůstatku.',
      jednotka: 'Kč',
      napoveda: 'Nejdřív se splatí dluh, zbytek vkladu na účtu zůstane.',
    };
  },
  (r) => {
    for (;;) {
      const t = Array.from({ length: 4 }, () => r.cislo(-60, 30));
      const s = t.reduce((a, b) => a + b, 0);
      if (s % 2 !== 0 || t.filter((x) => x < 0).length < 2) continue;
      const tt = t.map((x) => des(x, 1));
      return {
        text: `Ranní teploty ve čtyřech dnech byly ${tt.slice(0, 3).map((x) => `${$q(x)} °C`).join(', ')} a ${$q(tt[3])} °C. Jaká byla průměrná ranní teplota?`,
        vypocet: `(${tt.map((x, i) => (i === 0 ? x : `+ ${p(x)}`)).join(' ')}) : 4`,
        uvaha: 'Průměr: teploty sečteme a součet vydělíme počtem dní, tedy 4.',
        jednotka: '°C',
        napoveda: 'Sečti zvlášť kladné a zvlášť záporné teploty, pak součet vyděl čtyřmi.',
      };
    }
  },
  (r) => {
    const a = zlomek(r, [2, 4]);
    const b = zlomek(r, [4, 8], 1);
    const A = r.cislo(1, 3);
    const B = A + r.cislo(1, 2);
    return {
      text: `V zásobníku na vodu ubylo v pondělí ${$(`${B}${tex(b)}`)} hl a v úterý přibylo ${$(`${A}${tex(a)}`)} hl. O kolik se zásoba za oba dny změnila? Úbytek zapiš záporným číslem.`,
      vypocet: `-${B} ${b.c}/${b.j} + ${A} ${a.c}/${a.j}`,
      uvaha: 'Úbytek je záporná změna, přírůstek kladná. Obě změny sečteme.',
      jednotka: 'hl',
      napoveda: 'Zapiš úbytek se znaménkem minus a sečti ho s přírůstkem. Smíšená čísla převeď na nepravé zlomky.',
    };
  },
];

function slovni(r: Rng, id: string, u: Uroven): Priklad {
  const x = r.vyber(SLOVNI)(r);
  const v = prectiVypocetQ(x.vypocet);
  const res = resVypocetQ(v);
  const odpoved: Odpoved = res.desetinne ? { typ: 'desetinne', hodnota: desQ(res.vysl) } : { typ: 'zlomek', hodnota: zkrat(res.vysl.v) };
  return { id, uroven: u, slovni: x.text, zadaniTex: texU(v), odpoved, reseni: [{ nadpis: x.uvaha, reseni: res }], jednotka: x.jednotka, napoveda: x.napoveda };
}

// ---------------------------------------------------------------------------

export type TypPrikladu =
  | 'zarad'
  | 'osa'
  | 'opacne'
  | 'porovnej'
  | 'naDes'
  | 'scitani'
  | 'scitaniDes'
  | 'nasobeni'
  | 'nasobeniDes'
  | 'periodicke'
  | 'poradi'
  | 'serad'
  | 'periodVypocet'
  | 'slovni';

type Gen = (r: Rng, id: string, u: Uroven) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { zarad, osa, opacne, porovnej, naDes },
  2: { scitani, scitaniDes, nasobeni, nasobeniDes, porovnej, periodicke },
  3: { poradi, serad, periodicke, periodVypocet, slovni },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['zarad', 0.2], ['osa', 0.2], ['opacne', 0.15], ['porovnej', 0.25], ['naDes', 0.2]],
  2: [['scitani', 0.2], ['scitaniDes', 0.17], ['nasobeni', 0.18], ['nasobeniDes', 0.15], ['porovnej', 0.15], ['periodicke', 0.15]],
  3: [['poradi', 0.3], ['serad', 0.15], ['periodicke', 0.15], ['periodVypocet', 0.1], ['slovni', 0.3]],
};

export function generuj(uroven: Uroven, seed: number, volby: { typ?: string } = {}): Priklad {
  const r = rng(seed);
  const t = r.dalsi();
  let typ = volby.typ && TYPY[uroven][volby.typ as TypPrikladu] ? (volby.typ as TypPrikladu) : undefined;
  if (!typ) {
    let s = 0;
    for (const [k, v] of VAHY[uroven]) {
      s += v;
      if (t < s) {
        typ = k;
        break;
      }
    }
    typ ??= VAHY[uroven][VAHY[uroven].length - 1][0];
  }
  return TYPY[uroven][typ]!(r, `rq${uroven}-${typ}-${seed}`, uroven);
}

/** pro testy: text periodického čísla */
export const textPer = textRozvoj;
