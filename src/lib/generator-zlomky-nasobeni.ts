// Generátor příkladů k tématu 2.07: násobení a dělení zlomků, převrácené číslo, složený zlomek.
// Úrovně odpovídají metodické podpoře RVP ZV (MAT-MAT-001-ZV9-001):
//   1 = Na začátku – zlomek krát celé číslo, zlomek z čísla, převrácené číslo, součin dvou
//       malých zlomků, zlomek děleno celým číslem (úlohy, které jdou vyřešit i modelem)
//   2 = Na cestě   – číselný zápis: násobení s krácením křížem, dělení zlomkem, složený zlomek
//   3 = Splněno    – smíšená čísla a slovní úlohy z reálného světa (násobení i dělení)

import { nsd, zl, zeSmiseneho, operand, tex, type Operand, type Zlomek } from './zlomky.ts';
import { nasobDelPostup, prevracenePostup, slozenyPostup, texSlozeny, vynasob, vydel, type OperaceND } from './zlomky-nasobeni.ts';
import type { Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

/** Náhodný pravý zlomek v základním tvaru se jmenovatelem z rozsahu. */
function zakladni(r: Rng, jMin: number, jMax: number): Zlomek {
  for (let i = 0; i < 100; i++) {
    const j = r.cislo(jMin, jMax);
    const c = r.cislo(1, j - 1);
    if (nsd(c, j) === 1) return zl(c, j);
  }
  return zl(1, 2);
}

/** Smíšené číslo s celou částí z rozsahu a zlomkovou částí se jmenovatelem z rozsahu. */
function smisene(r: Rng, celeMin: number, celeMax: number, jMax = 6): Zlomek {
  const f = zakladni(r, 2, jMax);
  return zeSmiseneho(r.cislo(celeMin, celeMax), f.c, f.j);
}

const op = (z: Zlomek) => operand(z, z.j === 1 ? 'cele' : 'zlomek');
const opS = (z: Zlomek) => operand(z, z.j === 1 ? 'cele' : Math.abs(z.c) > z.j ? 'smisene' : 'zlomek');
/** „3 stejné díly“, „5 stejných dílů“ */
const dily = (n: number) => (n <= 4 ? `${n} stejné díly` : `${n} stejných dílů`);
const fmt = (o: Operand) => `$${o.zapis === 'cele' ? o.hodnota.c : tex(o.hodnota, { smisene: o.zapis === 'smisene' })}$`;

function vypocet(id: string, uroven: Uroven, a: Operand, o: OperaceND, b: Operand, napoveda: string): Priklad {
  const res = nasobDelPostup(a, o, b);
  return {
    id,
    uroven,
    zadaniTex: res.zadaniTex,
    odpoved: { typ: 'zlomek', hodnota: res.vysledek },
    reseni: [{ reseni: res }],
    napoveda,
  };
}

const NAP_NASOB = 'Vynásob čitatele čitatelem a jmenovatele jmenovatelem. Než začneš násobit, zkus krátit (i křížem: čitatel jednoho zlomku se jmenovatelem druhého).';
const NAP_DEL = 'Dělení nahraď násobením převráceným číslem: první číslo opiš, druhé převrať (prohoď čitatele a jmenovatele). Pak násob.';

// ---------------------------------------------------------------------------
// Úroveň 1

/** zlomek · celé číslo (nebo obráceně) */
function celym(r: Rng, id: string): Priklad {
  for (let i = 0; i < 100; i++) {
    const z = zakladni(r, 2, 10);
    const n = r.cislo(2, 6);
    if (z.c * n > 3 * z.j) continue; // výsledek nejvýš 3
    const [a, b] = r.dalsi() < 0.5 ? [op(z), op(zl(n))] : [op(zl(n)), op(z)];
    return vypocet(id, 1, a, '·', b, 'Celé číslo zapiš jako zlomek se jmenovatelem 1. Násobíš tedy jen čitatele, jmenovatel opíšeš. Na konci zkrať.');
  }
  return vypocet(id, 1, op(zl(2, 7)), '·', op(zl(3)), 'Celým číslem násob jen čitatele.');
}

/** zlomek z čísla, např. 3/4 z 20 */
function zCisla(r: Rng, id: string): Priklad {
  const z = zakladni(r, 2, 10);
  const n = z.j * r.cislo(2, 9);
  const zadaniTex = `${tex(z)} \\text{ z } ${n}`;
  const res = nasobDelPostup(op(z), '·', op(zl(n)), {
    zadaniTex,
    uvodniKroky: [{ popis: 'Zlomek z čísla vypočítáme násobením: „z“ znamená „krát“.', latex: `${zadaniTex} = ${tex(z)} \\cdot ${n}` }],
  });
  return {
    id,
    uroven: 1,
    pokyn: 'Vypočítej.',
    zadaniTex,
    odpoved: { typ: 'cislo', hodnota: res.vysledek.c },
    reseni: [{ reseni: { ...res, zaverTex: `${zadaniTex} = ${res.vysledek.c}` } }],
    napoveda: `Vynásob zlomek číslem ${n}. Nebo nejdřív vyděl ${n} jmenovatelem ${z.j} (to je jeden díl) a výsledek vynásob čitatelem ${z.c}.`,
  };
}

/** převrácené číslo k zlomku, celému číslu (na úrovni 3 i ke smíšenému číslu) */
function prevr(r: Rng, id: string, uroven: Uroven): Priklad {
  const t = r.dalsi();
  let o: Operand;
  if (uroven === 3 || t < 0.2) o = uroven === 3 ? operand(smisene(r, 1, 4), 'smisene') : op(zl(r.cislo(2, 12)));
  else if (t < 0.45) o = op(zl(r.cislo(1, 2) === 1 ? 1 : r.cislo(2, 5), r.cislo(6, 12))); // čitatel 1 nebo malý
  else {
    const j = r.cislo(2, 9);
    const c = r.cislo(j + 1, 3 * j); // nepravý zlomek
    o = nsd(c, j) === 1 ? op(zl(c, j)) : op(zakladni(r, 2, 12));
  }
  if (o.zapis === 'zlomek' && nsd(o.hodnota.c, o.hodnota.j) !== 1) o = op(zakladni(r, 3, 12));
  const res = prevracenePostup(o)!;
  return {
    id,
    uroven,
    pokyn: 'Napiš převrácené číslo.',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: `${res.zadaniTex} \\;\\rightarrow\\; ?`,
    odpoved: { typ: 'zlomek', hodnota: res.vysledek },
    reseni: [{ reseni: res }],
    napoveda:
      o.zapis === 'smisene'
        ? 'Smíšené číslo nejdřív převeď na nepravý zlomek. Pak prohoď čitatele a jmenovatele.'
        : o.zapis === 'cele'
          ? 'Celé číslo zapiš jako zlomek se jmenovatelem 1 a prohoď čitatele a jmenovatele.'
          : 'Prohoď čitatele a jmenovatele. Číslo a jeho převrácené číslo dají po vynásobení 1.',
  };
}

/** součin dvou malých pravých zlomků (bez krácení nebo s jedním krácením) */
function dvaMale(r: Rng, id: string): Priklad {
  const a = zakladni(r, 2, 6);
  const b = zakladni(r, 2, 6);
  return vypocet(id, 1, op(a), '·', op(b), 'Vynásob čitatele čitatelem a jmenovatele jmenovatelem. Na konci zkontroluj, jestli jde výsledek zkrátit.');
}

/** zlomek : celé číslo, nebo celé číslo : jednotkový zlomek (kolikrát se vejde) */
function delCelym(r: Rng, id: string): Priklad {
  if (r.dalsi() < 0.5) {
    const z = zakladni(r, 2, 9);
    const n = r.cislo(2, 5);
    return vypocet(
      id,
      1,
      op(z),
      ':',
      op(zl(n)),
      `Rozdělit na ${dily(n)} znamená vzít ${'$'}\\frac{1}{${n}}${'$'} z čísla. Dělení číslem ${n} nahraď násobením převráceným číslem ${'$'}\\frac{1}{${n}}${'$'}.`,
    );
  }
  const n = r.cislo(1, 5);
  const j = r.cislo(2, 6);
  return vypocet(id, 1, op(zl(n)), ':', op(zl(1, j)), `Kolik ${j === 2 ? 'polovin' : j === 3 ? 'třetin' : j === 4 ? 'čtvrtin' : j === 5 ? 'pětin' : 'šestin'} se vejde do ${n}? Nebo počítej: dělení nahraď násobením převráceným číslem.`);
}

// ---------------------------------------------------------------------------
// Úroveň 2

/** násobení s krácením křížem */
function nasob2(r: Rng, id: string): Priklad {
  for (let i = 0; i < 200; i++) {
    const a = zakladni(r, 2, 15);
    const b = zakladni(r, 2, 15);
    if (r.dalsi() < 0.25) {
      // jeden nepravý zlomek
      const j = r.cislo(2, 9);
      const c = r.cislo(j + 1, 3 * j);
      if (nsd(c, j) !== 1) continue;
      b.c = c;
      b.j = j;
    }
    if (nsd(a.c, b.j) === 1 && nsd(b.c, a.j) === 1) continue; // chceme krácení křížem
    if (a.c * b.c > 400 || a.j * b.j > 400) continue;
    return vypocet(id, 2, op(a), '·', op(b), NAP_NASOB);
  }
  return vypocet(id, 2, op(zl(3, 4)), '·', op(zl(8, 9)), NAP_NASOB);
}

/** dělení zlomkem (někdy celé číslo jako dělenec nebo dělitel) */
function del2(r: Rng, id: string): Priklad {
  for (let i = 0; i < 200; i++) {
    const t = r.dalsi();
    let a: Zlomek = zakladni(r, 2, 12);
    let b: Zlomek = zakladni(r, 2, 12);
    if (t < 0.15) a = zl(r.cislo(2, 8));
    else if (t < 0.3) b = zl(r.cislo(2, 8));
    if (a.c === b.c && a.j === b.j) continue;
    const p = vydel(a, b);
    if (p.c > 60 || p.j > 60) continue;
    if (a.j !== 1 && b.j !== 1 && nsd(a.c, b.c) === 1 && nsd(a.j, b.j) === 1 && r.dalsi() < 0.6) continue; // většinou s krácením
    return vypocet(id, 2, op(a), ':', op(b), NAP_DEL);
  }
  return vypocet(id, 2, op(zl(2, 3)), ':', op(zl(4, 9)), NAP_DEL);
}

/** složený zlomek */
function slozeny(r: Rng, id: string, uroven: Uroven): Priklad {
  for (let i = 0; i < 200; i++) {
    const t = r.dalsi();
    let a: Zlomek = zakladni(r, 2, 10);
    let b: Zlomek = zakladni(r, 2, 10);
    if (t < 0.15) a = zl(r.cislo(1, 6));
    else if (t < 0.3) b = zl(r.cislo(2, 6));
    if (a.c === b.c && a.j === b.j) continue;
    const p = vydel(a, b);
    if (p.c > 40 || p.j > 40) continue;
    const res = slozenyPostup(op(a), op(b));
    return {
      id,
      uroven,
      pokyn: 'Vypočítej hodnotu složeného zlomku.',
      zadaniTex: res.zadaniTex,
      odpoved: { typ: 'zlomek', hodnota: res.vysledek },
      reseni: [{ reseni: res }],
      napoveda: 'Hlavní (nejdelší) zlomková čára znamená dělení. Horní číslo vyděl dolním: dolní číslo převrať a vynásob.',
    };
  }
  return slozeny(rng(7), id, uroven);
}

// ---------------------------------------------------------------------------
// Úroveň 3: smíšená čísla

function smisene3(r: Rng, id: string): Priklad {
  for (let i = 0; i < 200; i++) {
    const o: OperaceND = r.dalsi() < 0.5 ? '·' : ':';
    const A = smisene(r, 1, 4);
    const t = r.dalsi();
    const B = t < 0.5 ? smisene(r, 1, 3) : t < 0.8 ? zakladni(r, 2, 9) : zl(r.cislo(2, 6));
    const v = o === '·' ? vynasob(A, B) : vydel(A, B);
    if (v.c > 80 || v.j > 30) continue;
    const [a, b] = o === '·' && r.dalsi() < 0.3 ? [opS(B), opS(A)] : [opS(A), opS(B)];
    return vypocet(id, 3, a, o, b, 'Smíšená čísla nejdřív převeď na nepravé zlomky. Pak ' + (o === '·' ? 'násob (a krať křížem).' : 'nahraď dělení násobením převráceným číslem.'));
  }
  return vypocet(id, 3, opS(zeSmiseneho(2, 1, 2)), '·', opS(zeSmiseneho(1, 3, 5)), 'Převeď na nepravé zlomky.');
}

// ---------------------------------------------------------------------------
// Úroveň 3: slovní úlohy

interface Uloha {
  text: string;
  a: Operand;
  o: OperaceND;
  b: Operand;
  jednotka?: string;
  /** úvaha nad výpočtem: co je celek a proč násobíme / dělíme */
  uvaha: string;
  /** výsledek má být celé číslo (počet kusů) */
  cele?: boolean;
  napoveda: string;
}

type Sablona = (r: Rng) => Uloha | null;

const NASOBENI: Sablona[] = [
  (r) => {
    const z = r.vyber([zl(1, 4), zl(1, 2), zl(1, 8), zl(3, 4), zl(2, 5)]);
    const n = r.cislo(3, 10);
    return {
      text: `Jedno balení másla váží ${fmt(op(z))} kg. Kolik kilogramů váží ${n} balení?`,
      a: op(zl(n)),
      o: '·',
      b: op(z),
      jednotka: 'kg',
      uvaha: `${n} balení po ${fmt(op(z))} kg je ${n}krát víc, proto násobíme.`,
      napoveda: `${n} stejných balení: hmotnost jednoho balení vynásob číslem ${n}.`,
    };
  },
  (r) => {
    const a = opS(smisene(r, 1, 4, 5));
    const b = opS(r.dalsi() < 0.5 ? smisene(r, 1, 3, 4) : zakladni(r, 2, 5));
    return {
      text: `Záhon má tvar obdélníku o rozměrech ${fmt(a)} m a ${fmt(b)} m. Jaký je jeho obsah?`,
      a,
      o: '·',
      b,
      jednotka: 'm²',
      uvaha: 'Obsah obdélníku je délka krát šířka.',
      napoveda: 'Obsah obdélníku = délka · šířka. Smíšená čísla převeď na nepravé zlomky.',
    };
  },
  (r) => {
    const recept = r.vyber([zl(3, 4), zl(2, 3), zeSmiseneho(1, 1, 2), zeSmiseneho(2, 1, 4), zl(1, 2)]);
    const kolik = r.vyber([zl(1, 2), zl(1, 3), zl(2, 3), zl(3, 4), zl(3, 2)]);
    const cast = kolik.c < kolik.j ? `jen ${fmt(op(kolik))} receptu` : `${fmt(opS(kolik))} násobek receptu`;
    return {
      text: `Recept na palačinky potřebuje ${fmt(opS(recept))} hrnku mléka. Pavla dělá ${cast}. Kolik hrnků mléka potřebuje?`,
      a: opS(kolik),
      o: '·',
      b: opS(recept),
      jednotka: 'hrnku',
      uvaha: `Potřebuje ${fmt(opS(kolik))} z ${fmt(opS(recept))} hrnku. Zlomek z čísla počítáme násobením.`,
      napoveda: 'Zlomek z čísla vypočítáš násobením: „z“ znamená „krát“.',
    };
  },
  (r) => {
    const a = r.vyber([zl(2, 3), zl(3, 4), zl(3, 5), zl(4, 5), zl(5, 6), zl(1, 2)]);
    const b = r.vyber([zl(1, 2), zl(1, 3), zl(1, 4), zl(2, 3), zl(3, 4)]);
    return {
      text: `${fmt(op(a))} žáků třídy chodí na kroužek. Z nich ${fmt(op(b))} chodí na florbal. Jaká část třídy chodí na florbal?`,
      a: op(b),
      o: '·',
      b: op(a),
      jednotka: 'třídy',
      uvaha: `Florbalisté jsou ${fmt(op(b))} z ${fmt(op(a))} třídy, tedy počítáme ${fmt(op(b))} krát ${fmt(op(a))}.`,
      napoveda: 'Hledáš zlomek ze zlomku. „Z“ znamená „krát“.',
    };
  },
  (r) => {
    const v = r.vyber([12, 15, 18, 20, 24, 30, 36]);
    for (let i = 0; i < 20; i++) {
      const t = zakladni(r, 2, 6);
      if ((v * t.c) % t.j !== 0) continue;
      return {
        text: `Cyklista ujede za hodinu ${v} km. Kolik kilometrů ujede stejnou rychlostí za ${fmt(op(t))} hodiny?`,
        a: op(t),
        o: '·',
        b: op(zl(v)),
        jednotka: 'km',
        uvaha: `Za ${fmt(op(t))} hodiny ujede ${fmt(op(t))} z ${v} km.`,
        napoveda: `Vypočítej ${'$'}${tex(t)}${'$'} z ${v}: vynásob zlomek číslem ${v}.`,
      };
    }
    return null;
  },
];

const DELENI: Sablona[] = [
  (r) => {
    const objem = r.vyber([zl(1), zeSmiseneho(1, 1, 2), zl(2), zl(3, 4), zeSmiseneho(2, 1, 2), zl(3)]);
    const sklenka = r.vyber([zl(1, 4), zl(1, 8), zl(1, 5), zl(1, 10)]);
    const v = vydel(objem, sklenka);
    if (v.j !== 1) return null;
    return {
      text: `V láhvi je ${fmt(opS(objem))} litru limonády. Kolik skleniček po ${fmt(op(sklenka))} litru z ní naplníme?`,
      a: opS(objem),
      o: ':',
      b: op(sklenka),
      jednotka: 'skleniček',
      cele: true,
      uvaha: `Zjišťujeme, kolikrát se ${fmt(op(sklenka))} l vejde do ${fmt(opS(objem))} l, proto dělíme.`,
      napoveda: 'Kolikrát se sklenička vejde do láhve? Objem láhve vyděl objemem skleničky.',
    };
  },
  (r) => {
    const delka = zakladni(r, 2, 8);
    const n = r.cislo(2, 5);
    return {
      text: `Stuhu dlouhou ${fmt(op(delka))} m rozstřihneme na ${dily(n)}. Jak dlouhý je jeden díl?`,
      a: op(delka),
      o: ':',
      b: op(zl(n)),
      jednotka: 'm',
      uvaha: `Rozdělit na ${dily(n)} znamená dělit číslem ${n}.`,
      napoveda: `Délku stuhy vyděl číslem ${n}, tedy vynásob převráceným číslem ${'$'}\\frac{1}{${n}}${'$'}.`,
    };
  },
  (r) => {
    const pytel = r.vyber([6, 8, 9, 10, 12, 15, 18, 20]);
    const sacek = r.vyber([zl(1, 2), zl(3, 4), zl(2, 3), zl(3, 2), zl(5, 4)]);
    const v = vydel(zl(pytel), sacek);
    if (v.j !== 1) return null;
    return {
      text: `Pytel obsahuje ${pytel} kg mouky. Přesypeme ji do sáčků po ${fmt(opS(sacek))} kg. Kolik sáčků naplníme?`,
      a: op(zl(pytel)),
      o: ':',
      b: opS(sacek),
      jednotka: 'sáčků',
      cele: true,
      uvaha: `Zjišťujeme, kolikrát se ${fmt(opS(sacek))} kg vejde do ${pytel} kg, proto dělíme.`,
      napoveda: 'Kolikrát se jeden sáček vejde do pytle? Vyděl hmotnost pytle hmotností sáčku.',
    };
  },
  (r) => {
    for (let i = 0; i < 20; i++) {
      const t = r.vyber([zl(1, 2), zl(1, 3), zl(2, 3), zl(3, 4), zl(1, 4), zl(3, 2)]);
      const km = r.cislo(1, 12);
      const v = vydel(zl(km), t);
      if (v.j !== 1 || v.c > 30) continue;
      return {
        text: `Petr ušel za ${fmt(opS(t))} hodiny ${km} km. Kolik kilometrů by ušel stejnou rychlostí za celou hodinu?`,
        a: op(zl(km)),
        o: ':',
        b: opS(t),
        jednotka: 'km',
        uvaha: `${km} km je ${fmt(opS(t))} z toho, co ujde za hodinu. Hledáme celek, když známe jeho část, proto dělíme: ${km} : ${fmt(opS(t))}.`,
        napoveda: `Za ${'$'}${tex(t)}${'$'} hodiny ušel ${km} km. Vyděl ${km} zlomkem ${'$'}${tex(t)}${'$'}.`,
      };
    }
    return null;
  },
  (r) => {
    const deska = r.vyber([zeSmiseneho(2, 1, 4), zl(3), zeSmiseneho(4, 1, 2), zeSmiseneho(1, 1, 2), zl(6)]);
    const kus = r.vyber([zl(3, 4), zl(1, 4), zl(3, 8), zl(1, 2), zeSmiseneho(1, 1, 2)]);
    const v = vydel(deska, kus);
    if (v.j !== 1 || v.c < 2) return null;
    return {
      text: `Prkno dlouhé ${fmt(opS(deska))} m rozřežeme na kusy dlouhé ${fmt(opS(kus))} m. Kolik kusů dostaneme?`,
      a: opS(deska),
      o: ':',
      b: opS(kus),
      jednotka: 'kusů',
      cele: true,
      uvaha: `Zjišťujeme, kolikrát se kus ${fmt(opS(kus))} m vejde do ${fmt(opS(deska))} m, proto dělíme.`,
      napoveda: 'Kolikrát se jeden kus vejde do prkna? Délku prkna vyděl délkou kusu.',
    };
  },
];

function slovni(r: Rng, id: string, sablony: Sablona[]): Priklad {
  for (let i = 0; i < 50; i++) {
    const u = r.vyber(sablony)(r);
    if (!u) continue;
    const res = nasobDelPostup(u.a, u.o, u.b);
    if (u.cele && res.vysledek.j !== 1) continue;
    return {
      id,
      uroven: 3,
      slovni: u.text,
      zadaniTex: res.zadaniTex,
      odpoved: u.cele ? { typ: 'cislo', hodnota: res.vysledek.c } : { typ: 'zlomek', hodnota: res.vysledek },
      reseni: [{ nadpis: u.uvaha, reseni: u.cele ? { ...res, zaverTex: `${res.zadaniTex} = ${res.vysledek.c}` } : res }],
      jednotka: u.jednotka,
      napoveda: u.napoveda,
    };
  }
  return smisene3(r, id);
}

// ---------------------------------------------------------------------------

export type TypPrikladu = 'celym' | 'zCisla' | 'prevracene' | 'dvaMale' | 'delCelym' | 'nasob' | 'del' | 'slozeny' | 'smisene' | 'slovniNasob' | 'slovniDel';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
  /** u úrovně 3: jen slovní úlohy (true), jen výpočty (false) */
  slovni?: boolean;
}

type Gen = (r: Rng, id: string) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { celym, zCisla, prevracene: (r, id) => prevr(r, id, 1), dvaMale, delCelym },
  2: { nasob: nasob2, del: del2, slozeny: (r, id) => slozeny(r, id, 2) },
  3: {
    smisene: smisene3,
    prevracene: (r, id) => prevr(r, id, 3),
    slovniNasob: (r, id) => slovni(r, id, NASOBENI),
    slovniDel: (r, id) => slovni(r, id, DELENI),
  },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['celym', 0.25], ['zCisla', 0.2], ['prevracene', 0.15], ['dvaMale', 0.2], ['delCelym', 0.2]],
  2: [['nasob', 0.4], ['del', 0.4], ['slozeny', 0.2]],
  3: [['smisene', 0.35], ['prevracene', 0.05], ['slovniNasob', 0.3], ['slovniDel', 0.3]],
};

export function generuj(uroven: Uroven, seed: number, volby: GenVolby = {}): Priklad {
  const r = rng(seed);
  const id = `n${uroven}-${seed}`;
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
  return TYPY[uroven][typ]!(r, id);
}

export { texSlozeny };
