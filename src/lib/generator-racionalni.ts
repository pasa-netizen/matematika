// Generátor příkladů k tématu 2.12: racionální čísla a periodická čísla. Úrovně odpovídají
// metodické podpoře RVP ZV (MAT-MAT-001-ZV9-001 a ZV9-002):
//   Na začátku: „Interpretuje význam zlomku … racionální číslo“, „Zobrazuje zlomky na číselnou osu,
//               a to včetně záporných zlomků.“ „Porovnává zlomky.“ „Porovnává celá čísla …“
//   Na cestě:   „Zapíše zlomek jako desetinné číslo.“ „Sčítá a odčítá zlomky pomocí číselného zápisu.“
//               „Násobí a dělí zlomky pomocí číselného zápisu.“ „Násobí a dělí celá čísla.“
//   Splněno:    „Řeší úlohy z reálného světa …“
// Na webu:
//   1 = Na začátku – zápis záporného čísla zlomkem i desetinným číslem, opačné číslo a absolutní
//       hodnota, porovnání (různá znaménka, stejný jmenovatel), sčítání se stejným jmenovatelem nebo
//       s jedním desetinným místem, násobení a dělení celým číslem
//   2 = Na cestě   – porovnání záporných zlomků a desetinných čísel, sčítání a odčítání s různými
//       jmenovateli, odečítání záporného čísla, násobení a dělení zlomků i desetinných čísel se
//       znaménky, ryze periodické číslo na zlomek
//   3 = Splněno    – neryze periodické číslo na zlomek, seřazení čísel zapsaných různě, pořadí
//       operací a slovní úlohy (teplota, hloubka, účet, dluh)

import { nsd, zkrat, zl, type Zlomek } from './zlomky.ts';
import { texD } from './desetinna.ts';
import { rozvoj } from './prevody.ts';
import {
  desHodnota,
  absPostupQ,
  naDesetinnePostupQ,
  naZlomekPostupQ,
  opacnePostupQ,
  periodickePostup,
  porovnejPostupQ,
  prectiVyrazQ,
  q,
  resVypocetQ,
  seradPostupQ,
  texUQ,
  type ReseniQ,
} from './racionalni.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

const znam = (r: Rng) => (r.dalsi() < 0.5 ? -1 : 1);

/** Zlomek jako text pro čtení výrazu: „-3/4“, „5“, smíšené „-1 1/2“. */
function txt(z: Zlomek, smisene = false): string {
  const v = zkrat(z);
  if (v.j === 1) return String(v.c);
  if (smisene && Math.abs(v.c) > v.j) {
    const a = Math.abs(v.c);
    return `${v.c < 0 ? '-' : ''}${Math.floor(a / v.j)} ${a % v.j}/${v.j}`;
  }
  return `${v.c}/${v.j}`;
}
/** Desetinné číslo jako text: „-2,45“. */
function txtD(z: Zlomek): string {
  const d = desHodnota(z);
  if (!d) throw new Error('txtD: číslo nemá konečný zápis');
  return texD(d).replace('{,}', ',').replace(/\\,/g, '');
}
/** Číslo za znaménkem operace: záporné v závorce. */
const P = (s: string) => (s.startsWith('-') ? `(${s})` : s);

/** Náhodný zlomek v základním tvaru se jmenovatelem z výběru (čitatel 1 … max). */
function zlomek(r: Rng, jm: number[], max?: number): Zlomek {
  for (let i = 0; i < 60; i++) {
    const j = r.vyber(jm);
    const c = r.cislo(1, max ?? j - 1);
    if (nsd(c, j) === 1) return zl(c, j);
  }
  return zl(1, jm[0]);
}
/** Desetinné číslo s d místy, |x| od 1 do max (v jednotkách posledního místa). */
const desetinne = (r: Rng, d: number, max: number): Zlomek => {
  for (let i = 0; i < 30; i++) {
    const n = r.cislo(1, max);
    if (n % 10 !== 0 || d === 0) return zkrat(zl(n, 10 ** d));
  }
  return zl(1, 10 ** d);
};
const neg = (z: Zlomek): Zlomek => zl(-z.c, z.j);
const sZnam = (r: Rng, z: Zlomek, pZap = 0.5): Zlomek => (r.dalsi() < pZap ? neg(z) : z);

function odpovedZ(res: ReseniQ): Odpoved {
  if (res.rez === 'des') {
    const d = desHodnota(res.vysl);
    if (d) return { typ: 'desetinne', hodnota: d };
  }
  return { typ: 'zlomek', hodnota: res.vysl };
}

function vypocet(id: string, uroven: Uroven, zapis: string, napoveda: string, pokyn = 'Vypočítej.'): Priklad {
  const u = prectiVyrazQ(zapis);
  const res = resVypocetQ(u);
  return { id, uroven, pokyn, zadaniTex: texUQ(u), odpoved: odpovedZ(res), reseni: [{ reseni: res }], napoveda };
}

const NAP_SCITANI =
  'Zlomky převeď na společného jmenovatele. Pak znaménka jako u celých čísel: stejná znaménka, sečti absolutní hodnoty a nech znaménko; různá znaménka, odečti menší absolutní hodnotu od větší a dej znaménko čísla s větší absolutní hodnotou.';
const NAP_ODCITANI = 'Odečíst číslo je totéž jako přičíst číslo opačné: $\\frac{1}{2} - \\left(-\\frac{1}{4}\\right) = \\frac{1}{2} + \\frac{1}{4}$.';
const NAP_NASOBENI = 'Nejdřív urči znaménko: stejná znaménka dají plus, různá mínus. Pak počítej bez znamének: zlomky násob čitatel čitatelem a jmenovatel jmenovatelem, dělení nahraď násobením převráceným číslem.';
const NAP_NASOBENI_DES = 'Nejdřív urči znaménko: stejná znaménka dají plus, různá mínus. Pak počítej s desetinnými čísly bez znamének jako v 6. ročníku.';
const NAP_POROVNEJ =
  'Záporné číslo je menší než každé kladné. Ze dvou záporných čísel je větší to, které je blíž nule (má menší absolutní hodnotu). Čísla zapiš stejně: se společným jmenovatelem, nebo desetinným číslem.';
const NAP_PERIODICKE =
  'Označ číslo $x$. Vynásob ho 10, 100 nebo 1 000 tak, aby se čárka posunula o celou periodu, a odečti. Opakující se číslice se odečtou a zbude celé číslo. Zkratka: perioda v čitateli, ve jmenovateli tolik devítek, kolik má perioda číslic.';

// ---------------------------------------------------------------------------
// Úroveň 1

/** Záporné desetinné číslo zlomkem, nebo zlomek desetinným číslem. */
function zapis(r: Rng, id: string, u: Uroven): Priklad {
  const z = sZnam(r, zlomek(r, u === 1 ? [2, 4, 5, 10] : [4, 5, 8, 20, 25], u === 1 ? 9 : 19), 0.75);
  if (r.dalsi() < 0.5) {
    const res = naZlomekPostupQ(q(txtD(z)));
    return {
      id,
      uroven: u,
      pokyn: 'Zapiš desetinné číslo zlomkem v základním tvaru.',
      zadaniTex: res.zadaniTex,
      odpoved: { typ: 'zlomek', hodnota: res.vysl },
      reseni: [{ reseni: res }],
      napoveda: 'Kolik desetinných míst, tolik nul ve jmenovateli: $-0{,}75 = -\\frac{75}{100}$. Pak zkrať. Znaménko minus jen opiš.',
    };
  }
  const res = naDesetinnePostupQ(q(txt(z)));
  return {
    id,
    uroven: u,
    pokyn: 'Zapiš zlomek desetinným číslem.',
    zadaniTex: res.zadaniTex,
    odpoved: { typ: 'desetinne', hodnota: desHodnota(res.vysl)! },
    reseni: [{ reseni: res }],
    napoveda: 'Rozšiř zlomek na jmenovatele 10, 100 nebo 1 000, nebo vyděl čitatele jmenovatelem. Znaménko minus jen opiš.',
  };
}

/** Opačné číslo nebo absolutní hodnota. */
function opacne(r: Rng, id: string, u: Uroven): Priklad {
  const t = r.dalsi();
  const z = sZnam(r, zlomek(r, [2, 3, 4, 5, 6, 7, 8, 9], t < 0.3 ? 20 : undefined), 0.6);
  const s = t < 0.3 ? txt(z, true) : t < 0.65 ? txt(z) : txtD(zkrat(zl(Math.round((z.c / z.j) * 10) || -3, 10)));
  const x = q(s);
  const abs = r.dalsi() < 0.45;
  const res = abs ? absPostupQ(x) : opacnePostupQ(x);
  return {
    id,
    uroven: u,
    pokyn: abs ? 'Urči absolutní hodnotu.' : 'Urči opačné číslo.',
    zadaniTex: res.zadaniTex,
    odpoved: x.zapis === 'desetinne' ? { typ: 'desetinne', hodnota: desHodnota(res.vysl)! } : { typ: 'zlomek', hodnota: res.vysl },
    reseni: [{ reseni: res }],
    napoveda: abs
      ? 'Absolutní hodnota je vzdálenost od nuly. Je vždycky kladná nebo nula: minus vynech.'
      : 'Opačné číslo leží na ose na druhé straně od nuly, stejně daleko. Změň znaménko. Pozor: $-(-a) = a$.',
  };
}

function porovnejPriklad(id: string, u: Uroven, a: string, b: string): Priklad {
  const res = porovnejPostupQ(q(a), q(b));
  return {
    id,
    uroven: u,
    pokyn: 'Porovnej čísla. Doplň znak <, = nebo >.',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: res.zadaniTex.replace('?', '\\square'),
    odpoved: { typ: 'porovnani', znak: res.znak },
    reseni: [{ reseni: res }],
    napoveda: NAP_POROVNEJ,
  };
}

function porovnej(r: Rng, id: string, u: Uroven): Priklad {
  const t = r.dalsi();
  let a: string;
  let b: string;
  if (u === 1) {
    if (t < 0.35) {
      // různá znaménka
      a = txt(neg(zlomek(r, [2, 3, 4, 5, 6, 8], 9)));
      b = r.dalsi() < 0.5 ? txt(zlomek(r, [2, 3, 4, 5, 7], 5)) : txtD(desetinne(r, 1, 19));
    } else if (t < 0.7) {
      // dva záporné zlomky se stejným jmenovatelem
      const j = r.vyber([5, 7, 8, 9, 11, 12]);
      const c1 = r.cislo(1, j - 1);
      let c2 = r.cislo(1, j - 1);
      if (c2 === c1) c2 = c1 === 1 ? 2 : c1 - 1;
      a = `-${c1}/${j}`;
      b = `-${c2}/${j}`;
    } else {
      // dvě záporná desetinná čísla
      const x = desetinne(r, 1, 50);
      let y = desetinne(r, 1, 50);
      if (y.c * x.j === x.c * y.j) y = zkrat(zl(y.c * 10 + y.j, y.j * 10));
      a = txtD(neg(x));
      b = txtD(neg(y));
    }
  } else {
    if (t < 0.4) {
      // dva záporné zlomky s různými jmenovateli
      const x = zlomek(r, [3, 4, 5, 6, 7, 8, 9]);
      let y = zlomek(r, [3, 4, 5, 6, 7, 8, 9]);
      for (let i = 0; i < 20 && y.j === x.j; i++) y = zlomek(r, [3, 4, 5, 6, 7, 8, 9]);
      a = txt(neg(x));
      b = txt(neg(y));
    } else if (t < 0.75) {
      // záporný zlomek a záporné desetinné číslo, blízko u sebe
      const x = zlomek(r, [3, 4, 5, 6, 8, 9]);
      const d = Math.round((x.c / x.j) * 100) + r.vyber([-3, -1, 1, 2, 5]);
      a = txt(neg(x));
      b = txtD(neg(zkrat(zl(Math.max(1, d), 100))));
    } else {
      // smíšené číslo a desetinné číslo
      const cele = r.cislo(1, 3);
      const x = zlomek(r, [4, 5, 8]);
      const h = zl(cele * x.j + x.c, x.j);
      const d = zkrat(zl(Math.round((h.c / h.j) * 10) + r.vyber([-1, 1]), 10));
      a = `-${txt(h, true)}`;
      b = txtD(neg(d.c === 0 ? zl(1, 10) : d));
    }
  }
  if (r.dalsi() < 0.5) [a, b] = [b, a];
  return porovnejPriklad(id, u, a, b);
}

function scitani(r: Rng, id: string, u: Uroven): Priklad {
  const op = r.dalsi() < 0.5 ? '+' : '-';
  if (u === 1) {
    if (r.dalsi() < 0.55) {
      const j = r.vyber([3, 4, 5, 7, 8, 9, 11]);
      const citatel = () => {
        for (let i = 0; i < 20; i++) {
          const c = r.cislo(1, j + 3);
          if (nsd(c, j) === 1) return c;
        }
        return 1;
      };
      const a = citatel() * znam(r);
      let b = citatel() * znam(r);
      if (a > 0 && b > 0) b = -b;
      return vypocet(id, u, `${a}/${j} ${op} ${P(`${b}/${j}`)}`, 'Jmenovatelé jsou stejní, počítáš jen s čitateli. Znaménka jako u celých čísel.');
    }
    const a = sZnam(r, desetinne(r, 1, 60), 0.7);
    let b = sZnam(r, desetinne(r, 1, 60), 0.4);
    if (a.c > 0 && b.c > 0 && op === '+') b = neg(b);
    return vypocet(id, u, `${txtD(a)} ${op} ${P(txtD(b))}`, 'Počítej jako s celými čísly a desetinnou čárku nech na místě. Představ si číselnou osu.');
  }
  // úroveň 2: různí jmenovatelé, smíšená čísla, desetinná čísla s různým počtem míst
  const t = r.dalsi();
  if (t < 0.55) {
    const JM = [2, 3, 4, 5, 6, 8, 10, 12];
    let x = zlomek(r, JM);
    let y = zlomek(r, JM);
    for (let i = 0; i < 20 && (x.j === y.j || (x.j * y.j) / nsd(x.j, y.j) > 24); i++) y = zlomek(r, JM);
    x = sZnam(r, x, 0.6);
    y = sZnam(r, y, 0.5);
    if (x.c > 0 && y.c > 0 && op === '+') x = neg(x);
    return vypocet(id, u, `${txt(x)} ${op} ${P(txt(y))}`, NAP_SCITANI);
  }
  if (t < 0.75) {
    const cele = r.cislo(1, 3);
    const x = zlomek(r, [2, 3, 4, 5, 6]);
    const y = zlomek(r, [2, 3, 4, 6, 8]);
    return vypocet(id, u, `-${cele} ${x.c}/${x.j} ${op} ${P(txt(sZnam(r, y, 0.3)))}`, `${NAP_SCITANI} Smíšené číslo nejdřív převeď na nepravý zlomek.`);
  }
  const a = sZnam(r, desetinne(r, r.vyber([1, 2]), 400), 0.7);
  const b = sZnam(r, desetinne(r, r.vyber([1, 2]), 400), 0.5);
  return vypocet(id, u, `${txtD(a)} ${op} ${P(txtD(b))}`, 'Desetinná čísla zarovnej pod sebe podle čárky. Znaménka jako u celých čísel: různá znaménka, od větší absolutní hodnoty odečti menší.');
}

/** Odečítání záporného čísla a odečítání většího čísla od menšího. */
function odcitani(r: Rng, id: string, u: Uroven): Priklad {
  if (r.dalsi() < 0.6) {
    const JM = [2, 3, 4, 5, 6, 8];
    const x = sZnam(r, zlomek(r, JM), 0.5);
    let y = zlomek(r, JM);
    for (let i = 0; i < 20 && (x.j * y.j) / nsd(x.j, y.j) > 24; i++) y = zlomek(r, JM);
    return vypocet(id, u, `${txt(x)} - ${P(txt(neg(y)))}`, NAP_ODCITANI);
  }
  const a = sZnam(r, desetinne(r, r.vyber([1, 2]), 300), 0.5);
  const b = desetinne(r, r.vyber([1, 2]), 300);
  return vypocet(id, u, `${txtD(a)} - ${P(txtD(neg(b)))}`, NAP_ODCITANI.replace(/\$.*\$/, '$2{,}5 - (-1{,}2) = 2{,}5 + 1{,}2$'));
}

function nasobeni(r: Rng, id: string, u: Uroven): Priklad {
  if (u === 1) {
    if (r.dalsi() < 0.5) {
      const x = sZnam(r, zlomek(r, [2, 3, 4, 5, 6]), 0.7);
      const k = r.cislo(2, 6) * znam(r);
      return vypocet(id, u, r.dalsi() < 0.5 ? `${P(txt(x))} · ${P(String(k))}` : `${P(String(k))} · ${P(txt(x))}`, NAP_NASOBENI);
    }
    const x = sZnam(r, desetinne(r, 1, 30), 0.6);
    const k = r.cislo(2, 9) * (x.c > 0 ? -1 : znam(r));
    return vypocet(id, u, `${P(txtD(x))} · ${P(String(k))}`, NAP_NASOBENI_DES);
  }
  if (r.dalsi() < 0.6) {
    const JM = [2, 3, 4, 5, 6, 7, 8, 9, 10];
    const x = sZnam(r, zlomek(r, JM, 12), 0.6);
    let y = sZnam(r, zlomek(r, JM, 12), 0.5);
    if (x.c > 0 && y.c > 0) y = neg(y);
    return vypocet(id, u, `${P(txt(x))} · ${P(txt(y))}`, NAP_NASOBENI);
  }
  const x = sZnam(r, desetinne(r, 1, 60), 0.6);
  let y = sZnam(r, desetinne(r, r.vyber([1, 1, 2]), 40), 0.5);
  if (x.c > 0 && y.c > 0) y = neg(y);
  return vypocet(id, u, `${P(txtD(x))} · ${P(txtD(y))}`, NAP_NASOBENI_DES);
}

function deleni(r: Rng, id: string, u: Uroven): Priklad {
  if (u === 1) {
    if (r.dalsi() < 0.5) {
      const x = sZnam(r, zlomek(r, [2, 3, 4, 5, 6], 9), 0.7);
      const k = r.cislo(2, 5) * znam(r);
      return vypocet(id, u, `${P(txt(x))} : ${P(String(k))}`, 'Dělit číslem je totéž jako násobit převráceným číslem: $: 3$ je totéž jako $\\cdot \\frac{1}{3}$. Znaménka jako u celých čísel.');
    }
    const k = r.cislo(2, 6);
    const v = desetinne(r, 1, 20);
    const a = zkrat(zl(v.c * k, v.j));
    return vypocet(id, u, `${P(txtD(sZnam(r, a, 0.7)))} : ${P(String(k * znam(r)))}`, NAP_NASOBENI_DES);
  }
  if (r.dalsi() < 0.6) {
    const JM = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12];
    const x = sZnam(r, zlomek(r, JM, 12), 0.6);
    let y = sZnam(r, zlomek(r, JM, 12), 0.5);
    if (x.c > 0 && y.c > 0) y = neg(y);
    return vypocet(id, u, `${P(txt(x))} : ${P(txt(y))}`, NAP_NASOBENI);
  }
  // desetinná čísla, podíl vyjde konečný
  const b = desetinne(r, r.vyber([1, 2]), 30);
  const v = desetinne(r, r.vyber([0, 1]), 60);
  const a = zkrat(zl(b.c * v.c, b.j * v.j));
  const a2 = sZnam(r, a, 0.6);
  const b2 = a2.c > 0 ? neg(b) : sZnam(r, b, 0.5);
  return vypocet(id, u, `${P(txtD(a2))} : ${P(txtD(b2))}`, NAP_NASOBENI_DES + ' Když dělíš desetinným číslem, posuň čárku u dělence i dělitele o stejný počet míst doprava.');
}

// ---------------------------------------------------------------------------
// Periodická čísla

/** Zlomky s krátkou periodou: ryze periodické (jmenovatel bez 2 a 5), nebo neryze. */
function periodicke(r: Rng, id: string, u: Uroven): Priklad {
  const JM = u === 2 ? [3, 9, 11, 33, 99] : [6, 12, 15, 18, 22, 30, 36, 44, 45, 90];
  for (let i = 0; i < 80; i++) {
    const j = r.vyber(JM);
    const c = r.cislo(1, j - 1);
    if (nsd(c, j) !== 1) continue;
    const cele = r.dalsi() < 0.3 ? r.cislo(1, 3) : 0;
    const z = zl(cele * j + c, j);
    const rv = rozvoj(z);
    if (!rv.perioda || rv.perioda.length > 2 || rv.pred.length > 2) continue;
    if ((u === 2) !== (rv.pred === '')) continue;
    const zapis = `${r.dalsi() < 0.25 ? '-' : ''}${rv.cele},${rv.pred}(${rv.perioda})`;
    const res = periodickePostup(q(zapis));
    return {
      id,
      uroven: u,
      pokyn: 'Zapiš periodické číslo zlomkem v základním tvaru.',
      zadaniTex: res.zadaniTex,
      odpoved: { typ: 'zlomek', hodnota: res.vysl },
      reseni: [{ reseni: res }],
      napoveda: NAP_PERIODICKE,
    };
  }
  const res = periodickePostup(q(u === 2 ? '0,(45)' : '0,8(3)'));
  return { id, uroven: u, pokyn: 'Zapiš periodické číslo zlomkem v základním tvaru.', zadaniTex: res.zadaniTex, odpoved: { typ: 'zlomek', hodnota: res.vysl }, reseni: [{ reseni: res }], napoveda: NAP_PERIODICKE };
}

// ---------------------------------------------------------------------------
// Úroveň 3

/** Seřadit 4 až 5 čísel zapsaných různě. */
function serad(r: Rng, id: string, u: Uroven): Priklad {
  for (let i = 0; i < 50; i++) {
    const n = r.cislo(4, 5);
    const cisla: string[] = [];
    const hodn: number[] = [];
    for (let k = 0; k < n; k++) {
      const druh = k % 3;
      let s: string;
      if (druh === 0) s = txt(sZnam(r, zlomek(r, [3, 4, 5, 6, 8]), 0.6));
      else if (druh === 1) s = txtD(sZnam(r, desetinne(r, r.vyber([1, 2]), 95), 0.6));
      else s = txt(sZnam(r, zlomek(r, [2, 3, 4, 5], 11), 0.5), true);
      const v = q(s).h;
      cisla.push(s);
      hodn.push(v.c / v.j);
    }
    // čísla musí být různá a ne úplně stejně daleko
    const serazene = [...hodn].sort((a, b) => a - b);
    if (serazene.some((v, k) => k > 0 && v - serazene[k - 1] < 0.004)) continue;
    if (!hodn.some((v) => v < 0) || !hodn.some((v) => v > 0)) continue;
    const res = seradPostupQ(cisla.map(q));
    return {
      id,
      uroven: u,
      pokyn: 'Seřaď čísla od nejmenšího po největší. Odděl je středníkem.',
      zadaniTex: res.zadaniTex,
      zobrazeniTex: res.zadaniTex,
      odpoved: { typ: 'poradiQ', hodnoty: res.poradi.map((x) => zkrat(x.h)), tex: res.zaverTex.replace(/ < /g, ';\\; ') },
      reseni: [{ reseni: res }],
      napoveda: 'Zapiš všechna čísla desetinným číslem. Záporná čísla jsou nejmenší, a z nich nejmenší je to nejdál od nuly.',
    };
  }
  const res = seradPostupQ(['1/3', '-0,7', '-3/4', '0,34'].map(q));
  return { id, uroven: u, pokyn: 'Seřaď čísla od nejmenšího po největší. Odděl je středníkem.', zadaniTex: res.zadaniTex, zobrazeniTex: res.zadaniTex, odpoved: { typ: 'poradiQ', hodnoty: res.poradi.map((x) => zkrat(x.h)) }, reseni: [{ reseni: res }], napoveda: '' };
}

const NAP_PORADI = 'Nejdřív závorky, pak násobení a dělení, nakonec sčítání a odčítání. Znaménka jako u celých čísel.';

const PORADI: ((r: Rng) => string)[] = [
  (r) => {
    const a = zlomek(r, [2, 3, 4, 6]);
    let b = zlomek(r, [2, 3, 4, 6]);
    if (a.c === b.c && a.j === b.j) b = zl(1, a.j === 3 ? 4 : 3);
    const k = r.vyber([2, 3, 4, 6, 12]) * -1;
    return `(${txt(a)} - ${txt(b)}) · ${P(String(k))}`;
  },
  (r) => {
    const a = sZnam(r, zlomek(r, [2, 3, 4, 5, 6]), 0.4);
    const b = zlomek(r, [2, 3, 4]);
    const c = sZnam(r, zlomek(r, [2, 3, 5]), 0.7);
    return `${txt(a)} - ${txt(b)} · ${P(txt(c))}`;
  },
  (r) => {
    const a = sZnam(r, zlomek(r, [2, 3, 4, 5, 6, 8]), 0.6);
    const b = zlomek(r, [2, 3, 4]);
    const c = sZnam(r, zlomek(r, [2, 3, 4, 6]), 0.5);
    return `${P(txt(a))} : ${txt(b)} + ${P(txt(c))}`;
  },
  (r) => {
    const a = sZnam(r, desetinne(r, 1, 40), 0.6);
    const b = desetinne(r, 1, 40);
    const k = r.vyber([2, 4, 5]);
    return `(${txtD(a)} - ${txtD(b)}) : ${P(String(-k))}`;
  },
  (r) => {
    const a = sZnam(r, desetinne(r, 1, 30), 0.5);
    const b = sZnam(r, desetinne(r, 1, 30), 0.7);
    const c = sZnam(r, desetinne(r, 1, 20), 0.5);
    return `${txtD(a)} + ${P(txtD(b))} · ${P(txtD(c))}`;
  },
  (r) => {
    const x = zlomek(r, [2, 3, 4, 5]);
    const y = zlomek(r, [2, 3, 4, 6]);
    return `-${txt(x)} · (${txt(y)} - 1)`;
  },
];

function poradi(r: Rng, id: string, u: Uroven): Priklad {
  for (let i = 0; i < 60; i++) {
    const s = r.vyber(PORADI)(r);
    const p = vypocet(id, u, s, NAP_PORADI);
    const o = p.odpoved;
    const ok = o.typ === 'desetinne' ? Math.abs(o.hodnota.n) <= 2000 && o.hodnota.d <= 3 : o.typ === 'zlomek' && Math.abs(o.hodnota.c) <= 60 && o.hodnota.j <= 36;
    if (ok && !(o.typ === 'zlomek' && o.hodnota.c === 0) && !(o.typ === 'desetinne' && o.hodnota.n === 0)) return p;
  }
  return vypocet(id, u, '(1/2 - 3/4) · (-4)', NAP_PORADI);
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

/** číslo do slovního zadání (záporné jako matematika kvůli znaménku minus) */
const $d = (z: Zlomek) => (z.c < 0 ? `$${txtD(z).replace(',', '{,}')}$` : txtD(z));

const SLOVNI: ((r: Rng) => Uloha | null)[] = [
  (r) => {
    const t0 = neg(desetinne(r, 1, 80));
    const d = desetinne(r, 1, 120);
    return {
      text: `Ráno ukazoval teploměr ${$d(t0)} °C. Do odpoledne se oteplilo o ${txtD(d)} °C. Kolik stupňů bylo odpoledne?`,
      vypocet: `${txtD(t0)} + ${txtD(d)}`,
      uvaha: 'Oteplení k ranní teplotě přičteme.',
      jednotka: '°C',
      napoveda: 'Představ si teploměr jako svislou číselnou osu. Oteplení je posun nahoru, k ranní teplotě ho přičti.',
    };
  },
  (r) => {
    const max = desetinne(r, 1, 90);
    const min = neg(desetinne(r, 1, 90));
    return {
      text: `Nejvyšší teplota dne byla ${txtD(max)} °C, nejnižší ${$d(min)} °C. O kolik stupňů se lišily?`,
      vypocet: `${txtD(max)} - ${P(txtD(min))}`,
      uvaha: 'Rozdíl spočítáme odčítáním: od vyšší teploty odečteme nižší.',
      jednotka: '°C',
      napoveda: 'Od nejvyšší teploty odečti nejnižší. Odečíst záporné číslo je totéž jako přičíst opačné.',
    };
  },
  (r) => {
    // průměr čtyř teplot s jedním desetinným místem
    const prumer = zl(-r.cislo(1, 40), 10);
    const t = [0, 1, 2].map(() => zl(r.cislo(-60, 30), 10));
    const posl = zl(prumer.c * 4 - t.reduce((s, x) => s + x.c, 0), 10);
    if (Math.abs(posl.c) > 90 || posl.c === 0 || t.some((x) => x.c === 0)) return null;
    const vse = [...t, posl].map(zkrat);
    return {
      text: `Ranní teploty během čtyř dnů byly ${vse.map((x) => `${$d(x)} °C`).join(', ').replace(/, ([^,]*)$/, ' a $1')}. Jaká byla průměrná ranní teplota?`,
      vypocet: `(${vse.map((x, i) => (i === 0 ? txtD(x) : P(txtD(x)))).join(' + ')}) : 4`,
      uvaha: 'Průměr: všechny teploty sečteme a součet vydělíme počtem dnů.',
      jednotka: '°C',
      napoveda: 'Sečti zvlášť kladné a zvlášť záporné teploty, pak součet vyděl čtyřmi.',
    };
  },
  (r) => {
    const h = neg(desetinne(r, 2, 2500));
    const nahoru = desetinne(r, 2, Math.abs(h.c * (100 / h.j)) - 1);
    if (nahoru.c <= 0) return null;
    return {
      text: `Potápěč je v hloubce ${txtD(neg(h))} m pod hladinou, jeho poloha je ${$d(h)} m. Vystoupá o ${txtD(nahoru)} m. Jakým číslem zapíšeš jeho polohu teď?`,
      vypocet: `${txtD(h)} + ${txtD(nahoru)}`,
      uvaha: 'Hladina je nula, pod hladinou jsou záporná čísla. Výstup nahoru k poloze přičteme.',
      jednotka: 'm',
      napoveda: 'Poloha pod hladinou je záporná. Výstup nahoru znamená přičítat.',
    };
  },
  (r) => {
    const dni = r.cislo(3, 8);
    const z = zlomek(r, [2, 4, 5], 4);
    return {
      text: `V suchém létě klesala hladina rybníka každý den o $${z.c === 1 ? `\\frac{1}{${z.j}}` : `\\frac{${z.c}}{${z.j}}`}$ cm. Jakým číslem zapíšeš, jak se hladina změnila za ${dni} ${dni <= 4 ? 'dny' : 'dní'}? Výsledek zapiš zlomkem nebo smíšeným číslem.`,
      vypocet: `${dni} · (-${z.c}/${z.j})`,
      uvaha: `Změna za jeden den je $-\\frac{${z.c}}{${z.j}}$ cm (pokles). Za ${dni} ${dni <= 4 ? 'dny' : 'dní'} je to ${dni}krát víc.`,
      jednotka: 'cm',
      napoveda: 'Pokles je záporná změna. Vynásob ji počtem dní.',
    };
  },
  (r) => {
    const hod = r.vyber([2, 3, 4, 5]);
    const zmena = desetinne(r, 1, 25);
    const t1 = zl(r.cislo(-10, 40), 10);
    const t2 = zkrat(zl(t1.c - zmena.c * hod * (10 / zmena.j), 10));
    if (t2.c >= 0) return null;
    return {
      text: `Teplota během ${hod} hodin rovnoměrně klesla z ${$d(zkrat(t1))} °C na ${$d(t2)} °C. O kolik se změnila za jednu hodinu? Změnu zapiš racionálním číslem.`,
      vypocet: `(${txtD(t2)} - ${P(txtD(zkrat(t1)))}) : ${hod}`,
      uvaha: 'Celková změna je konečná teplota minus počáteční. Rozdělíme ji na stejné hodinové díly.',
      jednotka: '°C',
      napoveda: 'Změna = konečná teplota − počáteční teplota. Pokles vyjde záporný. Pak ho vyděl počtem hodin.',
    };
  },
  (r) => {
    const n = r.vyber([2, 3, 4, 5]);
    const dil = zl(r.cislo(11, 150) * 10 + r.vyber([0, 5]), 100);
    const dluh = zkrat(zl(dil.c * n, dil.j));
    return {
      text: `${n === 2 ? 'Dva kamarádi mají' : n === 3 ? 'Tři kamarádi mají' : n === 4 ? 'Čtyři kamarádi mají' : 'Pět kamarádů má'} společný dluh ${txtD(dluh)} Kč a rozdělí si ho rovným dílem. Jakým číslem zapíšeš stav peněz jednoho z nich?`,
      vypocet: `(-${txtD(dluh)}) : ${n}`,
      uvaha: `Dluh zapíšeme záporným číslem $-${txtD(dluh).replace(',', '{,}')}$ Kč a vydělíme ho ${n === 2 ? 'dvěma' : n === 3 ? 'třemi' : n === 4 ? 'čtyřmi' : 'pěti'}.`,
      jednotka: 'Kč',
      napoveda: 'Dluh je záporné číslo. Vyděl ho počtem kamarádů. Záporné děleno kladným je záporné.',
    };
  },
  (r) => {
    const stav = neg(zl(r.cislo(20, 400) * 10 + r.vyber([0, 5]), 10));
    const prijem = zl(r.vyber([200, 300, 500, 1000]));
    const platba = zl(r.cislo(50, 400) * 10 + r.vyber([0, 9]), 10);
    return {
      text: `Na účtu měl Marek ${$d(zkrat(stav))} Kč, byl tedy v mínusu. Pak mu přišlo ${prijem.c === 1000 ? '1 000' : prijem.c} Kč a zaplatil nákup za ${txtD(zkrat(platba))} Kč. Kolik korun má teď na účtu?`,
      vypocet: `${txtD(zkrat(stav))} + ${prijem.c} - ${txtD(zkrat(platba))}`,
      uvaha: 'Příjem přičteme, platbu odečteme.',
      jednotka: 'Kč',
      napoveda: 'Mínus na účtu je záporné číslo. Příjem přičti, platbu odečti. Výsledek může vyjít i záporný.',
    };
  },
];

function slovni(r: Rng, id: string, u: Uroven): Priklad {
  for (let i = 0; i < 60; i++) {
    const x = r.vyber(SLOVNI)(r);
    if (!x) continue;
    const v = prectiVyrazQ(x.vypocet);
    const res = resVypocetQ(v);
    const o = odpovedZ(res);
    if (o.typ === 'desetinne' && o.hodnota.d > 2) continue;
    return {
      id,
      uroven: u,
      slovni: x.text,
      zadaniTex: texUQ(v),
      odpoved: o,
      reseni: [{ nadpis: x.uvaha, reseni: res }],
      jednotka: x.jednotka,
      napoveda: x.napoveda,
    };
  }
  return slovni(rng(7), id, u);
}

// ---------------------------------------------------------------------------

export type TypPrikladu = 'zapis' | 'opacne' | 'porovnej' | 'scitani' | 'odcitani' | 'nasobeni' | 'deleni' | 'periodicke' | 'serad' | 'poradi' | 'slovni';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
}

type Gen = (r: Rng, id: string, u: Uroven) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { zapis, opacne, porovnej, scitani, nasobeni, deleni },
  2: { zapis, porovnej, scitani, odcitani, nasobeni, deleni, periodicke },
  3: { periodicke, serad, poradi, slovni },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['zapis', 0.18], ['opacne', 0.16], ['porovnej', 0.2], ['scitani', 0.22], ['nasobeni', 0.12], ['deleni', 0.12]],
  2: [['zapis', 0.08], ['porovnej', 0.16], ['scitani', 0.2], ['odcitani', 0.14], ['nasobeni', 0.14], ['deleni', 0.14], ['periodicke', 0.14]],
  3: [['periodicke', 0.22], ['serad', 0.18], ['poradi', 0.3], ['slovni', 0.3]],
};

export function generuj(uroven: Uroven, seed: number, volby: GenVolby = {}): Priklad {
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
  return TYPY[uroven][typ]!(r, `ra${uroven}-${typ}-${seed}`, uroven);
}
