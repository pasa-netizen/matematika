// Generátor příkladů k tématu 2.27 (úhel). Úrovně odpovídají metodické podpoře RVP ZV 2025:
//   Na začátku: „Přečte hodnoty ze stupnice na různých měřicích nástrojích (včetně úhloměru).“
//     (MAT-MAT-002-ZV9-004): čtení úhloměru na vnitřní i vnější stupnici, druh úhlu podle
//     velikosti, úhel ručiček v celou hodinu, jednoduché převody stupňů a minut, sčítání
//     a odčítání bez převodu;
//   Na cestě: „Rozpozná a pojmenuje typy úhlů (nulový, ostrý, pravý, tupý, přímý, nekonvexní,
//     plný).“ (MAT-MAT-003-ZV9-007): počítání se stupni a minutami s převodem (1° = 60′),
//     násobení a dělení přirozeným číslem, převody minut a desetinných stupňů, vedlejší
//     a vrcholové úhly, úloha o ručičkách podle ilustrativní úlohy RVP („Ve 3:00 svírají hodinové
//     ručičky pravý úhel. Ve který jiný čas…“);
//   Splněno: „Používá k řešení úloh vztahy mezi úhly svíranými dvěma různoběžkami, případně úhly,
//     které vzniknou, pokud příčka protne dvě rovnoběžky.“: úhly u rovnoběžek s příčkou (i přes
//     mezikrok), název dvojice úhlů, slovní úlohy (hodiny, vedlejší úhly o daný rozdíl nebo
//     k-krát větší, osa úhlu, dílky pizzy, otáčení, rovnoběžné ulice).
// Postupy počítá knihovna uhly.ts; typické chybné odpovědi (špatná stupnice úhloměru, zapomenutá
// půjčka 1° = 60′, vedlejší úhel místo shodného, nehybná hodinová ručička) dostanou radu.

import type { Krok } from './zlomky.ts';
import {
  DRUHY,
    RECKA,
  STUPEN,
  druhPostup,
  hodinyPostup,
  prevodPostup,
  resU,
  rozloz,
  texDMV,
  texU,
  textU,
  uhelRucicek,
  uhlomerPostup,
  vypocetPostup,
  vztah8,
  type ObrazekU,
  type OperaceU,
  type Poloha4,
  type Poloha8,
  type RadaUhlu,
  type ReseniU,
  type TvarUhlu,
  type Vztah,
} from './uhly.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;
type Gen = (rr: Rng, id: string, u: Uroven) => Priklad;

const U = (d: number, m = 0) => d * STUPEN + m * 60;
/** Úhel do zadání v textové podobě pro knihovnu: „37° 25'“. */
const zapis = (s: number) => {
  const { d, m, v } = rozloz(s);
  return `${d}°${m ? ` ${m}'` : ''}${v ? ` ${v}''` : ''}`;
};

function odpU(s: number, tvar: TvarUhlu = 'stupne', rady: RadaUhlu[] = []): Odpoved {
  const ok = rady.filter((r) => r.s !== s && r.s >= 0);
  const unik = ok.filter((r, i) => ok.findIndex((x) => x.s === r.s) === i);
  return { typ: 'uhel', s, tvar, tex: tvar === 'minuty' ? `${s / 60}'` : texU(s), rady: unik.length ? unik : undefined };
}

function priklad(id: string, u: Uroven, res: ReseniU, pokyn: string, odpoved: Odpoved, napoveda: string, obrazek?: ObrazekU, zobrazeniTex?: string): Priklad {
  return { id, uroven: u, pokyn, zadaniTex: res.zadaniTex, zobrazeniTex, odpoved, reseni: [{ reseni: res }], obrazekUhel: obrazek, napoveda };
}

function slovniP(id: string, u: Uroven, text: string, res: ReseniU, odpoved: Odpoved, napoveda: string, obrazek?: ObrazekU): Priklad {
  return { id, uroven: u, slovni: text, zadaniTex: res.zadaniTex, odpoved, reseni: [{ reseni: res }], obrazekUhel: obrazek, napoveda };
}

function vyberTyp<T extends string>(rr: Rng, vahy: [T, number][], typ?: string): T {
  if (typ && vahy.some(([k]) => k === typ)) return typ as T;
  const t = rr.dalsi();
  let s = 0;
  for (const [k, v] of vahy) {
    s += v;
    if (t < s) return k;
  }
  return vahy[vahy.length - 1][0];
}

function zamichej<T>(rr: Rng, pole: T[]): T[] {
  const a = [...pole];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rr.dalsi() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Vlastní postup (slovní úlohy). */
const vlastni = (kroky: Krok[], zaverTex: string, vysl: number, zadaniTex = ''): ReseniU => ({ kroky, zadaniTex, zaverTex, vysl });

const RADA_PUJCKA = 'Při odčítání minut sis půjčil/a $1^\\circ = 60\'$, ale zapomněl/a jsi ho ubrat ze stupňů.';
const RADA_PRENOS = 'Minuty jsi správně převedl/a, ale převedený $1^\\circ$ jsi zapomněl/a přičíst ke stupňům.';

// ---------------------------------------------------------------------------
// Úroveň 1: Na začátku

const uhlomer: Gen = (rr, id, u) => {
  let x: number;
  do x = rr.cislo(1, 17) * 10 + rr.vyber([0, 0, 5, 2, 3, 7, 8]);
  while (x >= 180 || x === 90);
  const odLeva = rr.dalsi() < 0.5;
  const res = uhlomerPostup(x, odLeva);
  return priklad(
    id,
    u,
    res,
    'Jak velký úhel ukazuje úhloměr? Napiš velikost ve stupních.',
    odpU(U(x), 'stupne', [{ s: U(180 - x), zprava: `Čteš na druhé stupnici. Čti tu, která začíná nulou na rameni, které leží na ${odLeva ? 'levé' : 'pravé'} straně. Úhel je ${x < 90 ? 'ostrý, musí být menší' : 'tupý, musí být větší'} než 90°.` }]),
    `Najdi rameno, které leží na nule. Na které stupnici je u něj 0? Na té čti. Kontrola: je úhel menší, nebo větší než pravý?`,
    { druh: 'uhlomer', velikost: x, odLeva },
    '',
  );
};

const druh: Gen = (rr, id, u) => {
  const t = rr.vyber(['ostry', 'ostry', 'pravy', 'tupy', 'tupy', 'primy', 'nekonvexni', 'nekonvexni', 'nulovy', 'plny'] as const);
  let s: number;
  if (t === 'ostry') s = U(rr.cislo(5, 85), rr.dalsi() < 0.25 ? rr.vyber([15, 30, 45]) : 0);
  else if (t === 'tupy') s = U(rr.cislo(95, 175), rr.dalsi() < 0.25 ? rr.vyber([15, 30, 45]) : 0);
  else if (t === 'nekonvexni') s = U(rr.cislo(19, 35) * 10 + rr.vyber([0, 5]));
  else s = U({ pravy: 90, primy: 180, nulovy: 0, plny: 360 }[t]);
  // hraniční případy: 89° 59′, 90° 1′
  if (t === 'ostry' && rr.dalsi() < 0.1) s = U(89, 59);
  if (t === 'tupy' && rr.dalsi() < 0.1) s = U(90, 1);
  const res = druhPostup(zapis(s));
  const moznosti = [...DRUHY];
  const spravne = moznosti.indexOf(res.zaverTex!.match(/^\\text\{(\S+)/)![1] as (typeof DRUHY)[number]);
  return {
    id,
    uroven: u,
    pokyn: `Jaký je úhel $\\alpha = ${texU(s)}$?`,
    zadaniTex: res.zadaniTex,
    zobrazeniTex: '',
    odpoved: { typ: 'volba', moznosti, spravne },
    reseni: [{ reseni: res }],
    obrazekUhel: { druh: 'uhel', velikost: s / STUPEN, jmeno: 'α' },
    napoveda: 'Porovnej s pravým úhlem $90^\\circ$, přímým úhlem $180^\\circ$ a plným úhlem $360^\\circ$.',
  };
};

const hodinyCele: Gen = (rr, id, u) => {
  const h = rr.cislo(1, 23);
  const cas = `${h}.00`;
  const res = hodinyPostup(cas);
  const s = res.vysl;
  const d = Math.abs((h % 12) * 30);
  return priklad(
    id,
    u,
    res,
    `Jaký úhel svírají hodinové ručičky v ${h}.00? Napiš menší z obou úhlů.`,
    odpU(s, 'stupne', d > 180 ? [{ s: U(d), zprava: 'To je větší z obou úhlů. Ručičky svírají menší úhel: odečti od $360^\\circ$.' }] : []),
    'Mezi dvěma sousedními čísly na ciferníku je $360^\\circ : 12 = 30^\\circ$. Spočítej, kolik dílků je mezi ručičkami.',
    { druh: 'hodiny', h, m: 0, uhel: true },
    '',
  );
};

const prevodJednoduchy: Gen = (rr, id, u) => {
  const t = rr.vyber(['naMin', 'naMin', 'naSt', 'naMinM'] as const);
  if (t === 'naMin') {
    const d = rr.cislo(2, 12);
    const res = prevodPostup(`${d}°`, 'minuty');
    return priklad(id, u, res, 'Převeď na minuty.', odpU(U(d), 'minuty', [{ s: U(0, d * 100), zprava: 'Jeden stupeň nemá 100 minut, ale 60 minut, stejně jako hodina.' }]), 'Jeden stupeň má 60 minut: $1^\\circ = 60\'$.', undefined, `${d}^\\circ = \\;?'`);
  }
  if (t === 'naMinM') {
    const d = rr.cislo(1, 5);
    const m = rr.vyber([10, 15, 20, 30, 40, 45]);
    const res = prevodPostup(`${d}° ${m}'`, 'minuty');
    return priklad(id, u, res, 'Převeď na minuty.', odpU(U(d, m), 'minuty', [{ s: U(0, d * 100 + m), zprava: 'Jeden stupeň má 60 minut, ne 100.' }, { s: U(0, d * 60), zprava: `Nezapomeň přičíst i ${m} minut.` }]), 'Stupně vynásob 60 a přičti minuty.', undefined, `${texU(U(d, m))} = \\;?'`);
  }
  const d = rr.cislo(2, 9);
  const res = prevodPostup(`${d * 60}'`, 'stupne');
  return priklad(id, u, res, 'Převeď na stupně.', odpU(U(d)), 'Každých 60 minut je jeden stupeň. Vyděl počet minut číslem 60.', undefined, `${d * 60}' = \\;?^\\circ`);
};

const vypocetBez: Gen = (rr, id, u) => {
  const op = rr.vyber<OperaceU>(['+', '+', '-', '-']);
  let a: number;
  let b: number;
  if (rr.dalsi() < 0.4) {
    a = U(rr.cislo(20, 130));
    b = U(rr.cislo(10, 110));
  } else {
    a = U(rr.cislo(20, 130), rr.cislo(1, 5) * 5 + 25);
    b = U(rr.cislo(10, 100), rr.cislo(0, 5) * 5);
    if (op === '+' && rozloz(a).m + rozloz(b).m >= 60) b = U(rozloz(b).d, 59 - rozloz(a).m);
  }
  if (op === '-' && b > a) [a, b] = [b, a];
  if (op === '-' && rozloz(a).m < rozloz(b).m) b = U(rozloz(b).d, rozloz(a).m - (rozloz(a).m % 5));
  if (a === b) a += U(3);
  const res = vypocetPostup(zapis(a), op, zapis(b));
  return priklad(id, u, res, 'Vypočítej.', odpU(res.vysl), op === '+' ? 'Sečti zvlášť stupně a zvlášť minuty.' : 'Odečti zvlášť stupně a zvlášť minuty.');
};

// ---------------------------------------------------------------------------
// Úroveň 2: Na cestě

const scitani: Gen = (rr, id, u) => {
  let a: number;
  let b: number;
  do {
    a = U(rr.cislo(15, 120), rr.cislo(20, 59));
    b = U(rr.cislo(10, 110), rr.cislo(20, 59));
  } while (rozloz(a).m + rozloz(b).m <= 60);
  const res = vypocetPostup(zapis(a), '+', zapis(b));
  const { d: da, m: ma } = rozloz(a);
  const { d: db, m: mb } = rozloz(b);
  return priklad(id, u, res, 'Vypočítej. Výsledek zapiš ve stupních a minutách.', odpU(res.vysl, 'stupne', [{ s: U(da + db, ma + mb - 60), zprava: RADA_PRENOS }]), 'Sečti zvlášť stupně a zvlášť minuty. Když je minut 60 a víc, převeď 60′ na 1° a přičti ho ke stupňům.');
};

const odcitani: Gen = (rr, id, u) => {
  let a: number;
  let b: number;
  if (rr.dalsi() < 0.35) {
    a = U(rr.vyber([90, 180, 180, 360, rr.cislo(40, 150)]));
    b = U(rr.cislo(10, rozloz(a).d - 5), rr.cislo(1, 59));
  } else {
    do {
      a = U(rr.cislo(30, 170), rr.cislo(0, 40));
      b = U(rr.cislo(5, 120), rr.cislo(15, 59));
    } while (b >= a || rozloz(a).m >= rozloz(b).m);
  }
  const res = vypocetPostup(zapis(a), '-', zapis(b));
  const { d: da, m: ma } = rozloz(a);
  const { d: db, m: mb } = rozloz(b);
  return priklad(
    id,
    u,
    res,
    'Vypočítej. Výsledek zapiš ve stupních a minutách.',
    odpU(res.vysl, 'stupne', [
      { s: U(da - db, 60 + ma - mb), zprava: RADA_PUJCKA },
      { s: U(da - db, mb - ma), zprava: `Od $${ma}'$ neodečteš $${mb}'$ jen tak, že je prohodíš. Půjč si $1^\\circ = 60'$.` },
    ]),
    'Když je v menšenci méně minut, půjč si 1° = 60′: třeba $45^\\circ\\,25\' = 44^\\circ\\,85\'$.',
  );
};

const nasobDel: Gen = (rr, id, u) => {
  if (rr.dalsi() < 0.5) {
    const k = rr.cislo(2, 6);
    let a: number;
    do a = U(rr.cislo(10, Math.floor(300 / k)), rr.cislo(10, 59));
    while ((rozloz(a).m * k) < 60);
    const res = vypocetPostup(zapis(a), '·', String(k));
    const { d, m } = rozloz(a);
    return priklad(id, u, res, 'Vypočítej. Výsledek zapiš ve stupních a minutách.', odpU(res.vysl, 'stupne', [{ s: U(d * k, m * k - 60 * Math.floor((m * k) / 60)), zprava: RADA_PRENOS }]), 'Vynásob zvlášť stupně a zvlášť minuty. Minuty nad 60 převeď na stupně.');
  }
  const k = rr.vyber([2, 2, 3, 4, 5, 6]);
  // výsledek v celých minutách
  const vysl = U(rr.cislo(5, Math.floor(170 / k)), rr.cislo(0, 59));
  const a = vysl * k;
  const res = vypocetPostup(zapis(a), ':', String(k));
  return priklad(id, u, res, 'Vypočítej. Výsledek zapiš ve stupních a minutách.', odpU(res.vysl), 'Vyděl stupně. Zbylé stupně převeď na minuty ($1^\\circ = 60\'$), přičti je k minutám a vyděl i minuty.');
};

const prevod: Gen = (rr, id, u) => {
  const t = rr.vyber(['minNaSt', 'minNaSt', 'desNaSt', 'stNaDes', 'nenorm'] as const);
  if (t === 'minNaSt') {
    const s = U(rr.cislo(1, 9), rr.cislo(1, 59));
    const res = prevodPostup(`${s / 60}'`, 'stupne');
    return priklad(id, u, res, 'Převeď na stupně a minuty.', odpU(s, 'stupne', [{ s: U(Math.floor(s / 6000), (s / 60) % 100), zprava: 'Stupeň má 60 minut, ne 100. Vyděl číslem 60.' }]), `Vyděl 60: podíl jsou stupně, zbytek minuty. Třeba $130 : 60 = 2$ (zb. 10), tedy $130' = 2^\\circ\\,10'$.`, undefined, `${s / 60}' = \\;?`);
  }
  if (t === 'desNaSt') {
    const d = rr.cislo(1, 80);
    const [des, m] = rr.vyber([
      ['5', 30],
      ['25', 15],
      ['75', 45],
      ['1', 6],
      ['2', 12],
      ['4', 24],
      ['6', 36],
      ['8', 48],
      ['9', 54],
      ['35', 21],
      ['15', 9],
    ] as [string, number][]);
    const res = prevodPostup(`${d},${des}°`, 'stupne');
    return priklad(id, u, res, 'Převeď na stupně a minuty.', odpU(U(d, m), 'stupne', [{ s: U(d, Number(des.padEnd(2, '0'))), zprava: `Desetinná čárka neznamená minuty. $0{,}${des}^\\circ$ je ${des.length === 1 ? 'desetina' : 'setina'} stupně, vynásob ji 60.` }]), 'Desetinnou část stupňů vynásob 60, protože $1^\\circ = 60\'$. Třeba $0{,}5^\\circ = 30\'$.', undefined, `${d}{,}${des}^\\circ = \\;?`);
  }
  if (t === 'stNaDes') {
    const d = rr.cislo(1, 80);
    const m = rr.vyber([6, 12, 15, 18, 24, 30, 36, 42, 45, 48, 54]);
    const res = prevodPostup(`${d}° ${m}'`, 'desetinne');
    return priklad(id, u, res, 'Zapiš desetinným číslem ve stupních.', { typ: 'uhel', s: U(d, m), tvar: 'desetinne', tex: res.zaverTex!.split(' = ')[1] }, 'Minuty vyděl 60, protože $1\' = \\frac{1}{60}$ stupně. Třeba $45\' = 0{,}75^\\circ$.', undefined, `${texU(U(d, m))} = \\;?^\\circ`);
  }
  const d = rr.cislo(10, 150);
  const m = rr.cislo(61, 119);
  const res = prevodPostup(`${d}° ${m}'`, 'stupne');
  return priklad(id, u, res, 'Zapiš úhel správně: minut musí být méně než 60.', odpU(U(d, m)), 'Převeď 60 minut na 1 stupeň a přičti ho ke stupňům.', undefined, `${texDMV(d, m)} = \\;?`);
};

const vedlejsiVrcholove: Gen = (rr, id, u) => {
  const s = U(rr.cislo(25, 155), rr.dalsi() < 0.4 ? rr.vyber([10, 15, 20, 25, 30, 35, 40, 45, 50]) : 0);
  if (rr.dalsi() < 0.35) {
    // přímka a polopřímka
    const dano = rr.vyber<Poloha4>([0, 1]);
    const hledam = (1 - dano) as Poloha4;
    const x = resU({ typ: 'primky', x: zapis(s), dano, hledam, vedlejsi: true });
    return priklad(id, u, x.r, `Vypočítej úhel $${RECKA[hledam]}$.`, odpU(x.r.vysl, 'stupne', [{ s, zprava: 'Vedlejší úhly nejsou shodné. Dohromady dávají přímý úhel $180^\\circ$.' }]), 'Úhly leží vedle sebe na přímce. Dohromady dají přímý úhel $180^\\circ$.', x.obrazek, '');
  }
  const dano = rr.vyber<Poloha4>([0, 1, 2, 3]);
  let hledam: Poloha4;
  do hledam = rr.vyber<Poloha4>([0, 1, 2, 3]);
  while (hledam === dano);
  const x = resU({ typ: 'primky', x: zapis(s), dano, hledam });
  const vedl = (dano - hledam + 4) % 2 === 1;
  return priklad(
    id,
    u,
    x.r,
    `Dvě přímky se protínají. Vypočítej úhel $${RECKA[hledam]}$.`,
    odpU(x.r.vysl, 'stupne', [vedl ? { s, zprava: 'Tyhle úhly leží vedle sebe, jsou vedlejší. Jejich součet je $180^\\circ$.' } : { s: U(180) - s, zprava: 'Tyhle úhly leží naproti sobě, jsou vrcholové. Vrcholové úhly jsou shodné.' }]),
    'Úhly vedle sebe jsou vedlejší (součet $180^\\circ$), úhly naproti sobě jsou vrcholové (shodné).',
    x.obrazek,
    '',
  );
};

/** Ilustrativní úloha RVP: ve kterém jiném čase svírají ručičky stejný úhel? */
const hodinyVolba: Gen = (rr, id, u) => {
  const [p, q] = rr.vyber([
    [3, 9],
    [2, 10],
    [4, 8],
    [1, 11],
    [5, 7],
  ]);
  const [a, b] = rr.dalsi() < 0.5 ? [p, q] : [q, p];
  const A = uhelRucicek(a, 0);
  const druhA = A === U(90) ? 'pravý úhel' : `úhel $${texU(A)}$`;
  const kandidati = [`${a}:15`, `${a}:45`, `${b}:15`, `${b}:45`, `${a}:30`, `${(a + 3) % 12 || 12}:00`, `${(b + 1) % 12 || 12}:00`, `${(a + 6) % 12 || 12}:00`];
  const uh = (c: string) => {
    const [h, m] = c.split(':').map(Number);
    return uhelRucicek(h, m);
  };
  const spatne = zamichej(rr, kandidati.filter((c, i) => uh(c) !== A && kandidati.indexOf(c) === i)).slice(0, 3);
  const spravna = `${b}:00`;
  const moznosti = zamichej(rr, [spravna, ...spatne]).sort((x, y) => {
    const [h1, m1] = x.split(':').map(Number);
    const [h2, m2] = y.split(':').map(Number);
    return h1 * 60 + m1 - (h2 * 60 + m2);
  });
  const dilky = (h: number) => Math.min(h % 12, 12 - (h % 12));
  const kroky: Krok[] = [
    { popis: 'Mezi dvěma sousedními čísly na ciferníku je $360^\\circ : 12 = 30^\\circ$. V celou hodinu ukazuje minutová ručička na dvanáctku a hodinová přesně na číslo hodiny.' },
    { popis: `V ${a}:00 je mezi ručičkami ${dilky(a)} ${dilky(a) === 1 ? 'dílek' : dilky(a) <= 4 ? 'dílky' : 'dílků'}:`, latex: `${dilky(a)} \\cdot 30^\\circ = ${texU(A)}` },
    { popis: `V ${b}:00 je mezi ručičkami taky ${dilky(b)} ${dilky(b) === 1 ? 'dílek' : dilky(b) <= 4 ? 'dílky' : 'dílků'}, jen na druhé straně:`, latex: `${dilky(b)} \\cdot 30^\\circ = ${texU(uhelRucicek(b, 0))}` },
    ...spatne.map((c) => ({ popis: `V ${c} svírají ručičky $${texU(uh(c))}$.${/:(15|45|30)$/.test(c) ? ' Hodinová ručička se mezitím posunula, nestojí přesně na čísle.' : ''}` })),
  ];
  const res = vlastni(kroky, `\\text{${spravna}}`, 0, `\\text{${spravna}}`);
  return {
    id,
    uroven: u,
    slovni: `V ${a}:00 svírají hodinové ručičky ${druhA}. Ve který z těchto časů svírají ručičky stejně velký úhel?`,
    zadaniTex: res.zadaniTex,
    odpoved: { typ: 'volba', moznosti, spravne: moznosti.indexOf(spravna) },
    reseni: [{ reseni: res }],
    obrazekUhel: { druh: 'hodiny', h: a, m: 0, uhel: true },
    napoveda: 'Hodinová ručička se pořád pomalu posouvá: za minutu o $0{,}5^\\circ$. Přesně na čísle stojí jen v celou hodinu.',
  };
};

// ---------------------------------------------------------------------------
// Úroveň 3: Splněno

const rovnobezky: Gen = (rr, id, u) => {
  const s = U(rr.cislo(30, 150), rr.dalsi() < 0.35 ? rr.vyber([10, 15, 20, 25, 30, 40, 45, 50]) : 0);
  const dano = rr.cislo(0, 7) as Poloha8;
  let hledam: Poloha8;
  do hledam = rr.cislo(0, 7) as Poloha8;
  while (hledam === dano || (hledam < 4) === (dano < 4));
  const x = resU({ typ: 'rovnobezky', x: zapis(s), dano, hledam });
  const shodne = (dano + hledam) % 2 === 0;
  return priklad(
    id,
    u,
    x.r,
    'Přímky $p$ a $q$ jsou rovnoběžné, $r$ je příčka. Vypočítej úhel $\\beta$.',
    odpU(x.r.vysl, 'stupne', [shodne ? { s: U(180) - s, zprava: 'Tyhle dva úhly jsou shodné: jsou souhlasné nebo střídavé (nebo přes ně spojené).' } : { s, zprava: 'Tyhle úhly shodné nejsou. Najdi úhel, který je s daným shodný, a k němu vedlejší úhel.' }]),
    'Najdi úhel u druhé přímky na stejném místě (souhlasný). Úhly vedle sebe jsou vedlejší, naproti sobě vrcholové.',
    x.obrazek,
    '',
  );
};

const nazevDvojice: Gen = (rr, id, u) => {
  const vztah = rr.vyber<Vztah>(['vedlejsi', 'vrcholovy', 'souhlasny', 'stridavy', 'souhlasny', 'stridavy']);
  let a: Poloha8;
  let b: Poloha8;
  do {
    a = rr.cislo(0, 7) as Poloha8;
    b = rr.cislo(0, 7) as Poloha8;
  } while (vztah8(a, b) !== vztah);
  const phi = rr.cislo(4, 14) * 10;
  const moznosti = ['vedlejší', 'vrcholové', 'souhlasné', 'střídavé'];
  const popis: Record<Vztah, string> = {
    vedlejsi: 'Úhly mají společný vrchol a jedno rameno. Zbylá ramena tvoří přímku (jsou to opačné polopřímky). Jsou to vedlejší úhly, jejich součet je $180^\\circ$.',
    vrcholovy: 'Úhly mají společný vrchol a leží naproti sobě: jejich ramena jsou opačné polopřímky. Jsou to vrcholové úhly, jsou shodné.',
    souhlasny: 'Úhly leží u různých rovnoběžek na stejném místě: oba na stejné straně příčky i na stejné straně své rovnoběžky. Jsou to souhlasné úhly, jsou shodné.',
    stridavy: 'Úhly leží u různých rovnoběžek na opačných stranách příčky a na opačných stranách svých rovnoběžek. Jsou to střídavé úhly, jsou shodné.',
  };
  const pop: (string | null)[] = Array(8).fill(null);
  pop[a] = 'α';
  pop[b] = 'β';
  const res = vlastni([{ popis: popis[vztah] }], `\\text{${moznosti[['vedlejsi', 'vrcholovy', 'souhlasny', 'stridavy'].indexOf(vztah)]} úhly}`, 0, '\\alpha, \\beta');
  return {
    id,
    uroven: u,
    pokyn: 'Přímky $p$ a $q$ jsou rovnoběžné. Jak se nazývá dvojice úhlů $\\alpha$ a $\\beta$?',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: '',
    odpoved: { typ: 'volba', moznosti, spravne: ['vedlejsi', 'vrcholovy', 'souhlasny', 'stridavy'].indexOf(vztah) },
    reseni: [{ reseni: res }],
    obrazekUhel: { druh: 'rovnobezky', phi, popisky: pop, zvyraznit: [a, b] },
    napoveda: 'Leží úhly u stejného průsečíku, nebo každý u jiné rovnoběžky? Na stejné, nebo na opačné straně příčky?',
  };
};

// slovní úlohy
const SLOVNI: Gen[] = [
  // hodiny s minutami
  (rr, id, u) => {
    let h: number;
    let m: number;
    do {
      h = rr.cislo(1, 23);
      m = rr.vyber([10, 15, 20, 30, 30, 40, 45, 50]);
    } while (uhelRucicek(h, m) === 0);
    const cas = `${h}.${String(m).padStart(2, '0')}`;
    const res = hodinyPostup(cas);
    const bez = Math.abs(m * 6 - (h % 12) * 30);
    const bezHod = U(bez > 180 ? 360 - bez : bez);
    return slovniP(
      id,
      u,
      `Jaký úhel svírají hodinové ručičky v ${cas}? Napiš menší z obou úhlů ve stupních a minutách.`,
      res,
      odpU(res.vysl, 'stupne', [{ s: bezHod, zprava: 'Hodinová ručička nestojí na místě: za každou minutu popojede o $0{,}5^\\circ$. Přičti i tenhle posun.' }]),
      'Minutová ručička: $6^\\circ$ za minutu. Hodinová: $30^\\circ$ za hodinu a $0{,}5^\\circ$ za minutu. Úhel je rozdíl obou otočení.',
      { druh: 'hodiny', h, m, uhel: true },
    );
  },
  // vedlejší úhly o daný rozdíl
  (rr, id, u) => {
    const r = rr.cislo(2, 14) * 10 + rr.vyber([0, 0, 5]);
    const mensi = (U(180) - U(r)) / 2;
    const vetsi = mensi + U(r);
    const chci = rr.dalsi() < 0.5 ? 'větší' : 'menší';
    const kroky: Krok[] = [
      { popis: `Vedlejší úhly mají dohromady $180^\\circ$. Kdyby byly stejné, měl by každý polovinu. Větší úhel je ale o $${r}^\\circ$ větší. Ten rozdíl nejdřív odečti:`, latex: `180^\\circ - ${r}^\\circ = ${180 - r}^\\circ` },
      { popis: 'Zbytek se rozdělí na dva stejné díly. To je menší úhel:', latex: `${180 - r}^\\circ : 2 = ${texU(mensi)}` },
      { popis: 'Větší úhel je o rozdíl větší:', latex: `${texU(mensi)} + ${r}^\\circ = ${texU(vetsi)}` },
      { popis: 'Zkouška: součet je přímý úhel.', latex: `${texU(mensi)} + ${texU(vetsi)} = 180^\\circ` },
    ];
    const vysl = chci === 'větší' ? vetsi : mensi;
    const res = vlastni(kroky, `${chci === 'větší' ? '\\beta' : '\\alpha'} = ${texU(vysl)}`, vysl);
    return slovniP(
      id,
      u,
      `Jeden ze dvou vedlejších úhlů je o ${r}° větší než druhý. Jak velký je ${chci} úhel?`,
      res,
      odpU(vysl, 'stupne', [{ s: chci === 'větší' ? mensi : vetsi, zprava: `To je ${chci === 'větší' ? 'menší' : 'větší'} z obou úhlů.` }, { s: U(180 - r), zprava: 'Vedlejší úhly mají dohromady $180^\\circ$. Od toho odečti rozdíl a zbytek rozděl na dva stejné díly.' }, { s: U(90) + (chci === 'větší' ? U(r) : -U(r)), zprava: 'Rozdíl se rozdělí na oba úhly: jeden je o polovinu rozdílu nad $90^\\circ$, druhý o polovinu pod.' }]),
      'Nakresli si dva díly: menší úhel a menší úhel + rozdíl. Dohromady $180^\\circ$.',
      { druh: 'primky', phi: (vetsi / STUPEN), popisky: ['β', 'α', null, null], zvyraznit: [1, 0], vedlejsi: true },
    );
  },
  // vedlejší úhly, jeden k-krát větší
  (rr, id, u) => {
    const k = rr.vyber([2, 3, 4, 5, 7, 8, 9]);
    const mensi = U(180) / (k + 1);
    const vetsi = mensi * k;
    const kroky: Krok[] = [
      { popis: `Menší úhel je jeden díl, větší úhel ${k} takové ${k <= 4 ? 'díly' : 'dílů'}. Dohromady je to ${k + 1} ${k + 1 <= 4 ? 'díly' : 'dílů'} a ty dají přímý úhel:`, latex: `180^\\circ : ${k + 1} = ${texU(mensi)}` },
      { popis: `Větší úhel je ${k}krát větší:`, latex: `${texU(mensi)} \\cdot ${k} = ${texU(vetsi)}` },
    ];
    const res = vlastni(kroky, `\\beta = ${texU(vetsi)}`, vetsi);
    return slovniP(
      id,
      u,
      `Jeden ze dvou vedlejších úhlů je ${k}krát větší než druhý. Jak velký je větší z nich?`,
      res,
      odpU(vetsi, 'stupne', [{ s: mensi, zprava: `To je menší úhel. Větší je ${k}krát větší.` }, { s: Number.isInteger(U(180) / k) ? U(180) / k : -1, zprava: `Dílů je ${k + 1}, ne ${k}: jeden díl má menší úhel a ${k} dílů větší úhel.` }]),
      `Menší úhel je 1 díl, větší ${k} dílů. Kolik dílů dá dohromady $180^\\circ$?`,
      { druh: 'primky', phi: vetsi / STUPEN, popisky: ['β', 'α', null, null], zvyraznit: [1, 0], vedlejsi: true },
    );
  },
  // osa úhlu
  (rr, id, u) => {
    const s = U(rr.cislo(31, 170), rr.vyber([0, 10, 20, 30, 40, 50, 16, 24, 36, 48]));
    const res = vypocetPostup(zapis(s), ':', '2');
    const { d, m } = rozloz(s);
    return slovniP(
      id,
      u,
      `Osa úhlu ho dělí na dva shodné úhly. Úhel $AVB$ měří $${texU(s)}$. Jak velké jsou oba úhly, na které ho rozdělí osa?`,
      res,
      odpU(res.vysl, 'stupne', [{ s: U(Math.floor(d / 2), Math.floor(m / 2)), zprava: 'Když stupně nejdou vydělit beze zbytku, zbylý $1^\\circ$ převeď na $60\'$ a přičti k minutám.' }]),
      'Úhel vyděl dvěma. Zbylý stupeň převeď na 60 minut.',
      { druh: 'uhel', velikost: s / STUPEN, body: ['A', 'V', 'B'] },
    );
  },
  // dílky pizzy / dortu
  (rr, id, u) => {
    const n = rr.vyber([5, 6, 8, 9, 10, 12, 16]);
    const vec = rr.vyber(['Pizzu', 'Dort', 'Kruhový koláč']);
    const s = U(360) / n;
    const res = vypocetPostup('360°', ':', String(n));
    return slovniP(
      id,
      u,
      `${vec} rozkrojíme ze středu na ${n} stejných dílů. Jak velký úhel má u středu každý díl?`,
      res,
      odpU(s, 'stupne', [{ s: U(180) / n, zprava: 'Kolem středu je plný úhel $360^\\circ$, ne přímý úhel.' }]),
      'Kolem středu je plný úhel $360^\\circ$. Rozděl ho na stejné díly.',
      { druh: 'uhel', velikost: s / STUPEN, jmeno: 'α' },
    );
  },
  // otočení ručičky za dobu
  (rr, id, u) => {
    const hodinova = rr.dalsi() < 0.5;
    if (hodinova) {
      const h = rr.cislo(1, 5);
      const m = rr.vyber([10, 15, 20, 30, 40, 45, 50]);
      const s = U(h * 30) + m * 30 * 60;
      const kroky: Krok[] = [
        { popis: 'Hodinová ručička se za hodinu otočí o $30^\\circ$ a za minutu o $0{,}5^\\circ$:', latex: `${h} \\cdot 30^\\circ + ${m} \\cdot 0{,}5^\\circ = ${h * 30}^\\circ + ${texR5(m)}^\\circ = ${texR5(h * 60 + m)}^\\circ` },
      ];
      if (s % STUPEN) kroky.push({ popis: 'Desetinnou část převeď na minuty:', latex: `${texR5(h * 60 + m)}^\\circ = ${texU(s)}` });
      const res = vlastni(kroky, `\\alpha = ${texU(s)}`, s);
      return slovniP(id, u, `O jaký úhel se otočí hodinová ručička za ${h} h ${m} min?`, res, odpU(s, 'stupne', [{ s: U(h * 30), zprava: `Hodinová ručička se otáčí i během minut: za ${m} minut o další $${m} \\cdot 0{,}5^\\circ$.` }, { s: U((h * 60 + m) * 6), zprava: 'Tohle platí pro minutovou ručičku. Hodinová je 12krát pomalejší.' }]), 'Za hodinu $30^\\circ$, za minutu $0{,}5^\\circ$.', { druh: 'hodiny', h: 12, m: 0 });
    }
    const m = rr.vyber([5, 10, 12, 15, 20, 25, 35, 40, 45, 50, 55]);
    const s = U(m * 6);
    const res = vlastni([{ popis: 'Minutová ručička oběhne celý ciferník ($360^\\circ$) za 60 minut. Za minutu se otočí o $360^\\circ : 60 = 6^\\circ$:', latex: `${m} \\cdot 6^\\circ = ${m * 6}^\\circ` }], `\\alpha = ${m * 6}^\\circ`, s);
    return slovniP(id, u, `O jaký úhel se otočí minutová ručička za ${m} minut?`, res, odpU(s, 'stupne', [{ s: U(m), zprava: 'Jedna minuta není jeden stupeň. Celý ciferník má $360^\\circ$ a 60 minut.' }]), 'Za 60 minut oběhne ručička $360^\\circ$. Kolik je to za minutu?', { druh: 'hodiny', h: 12, m });
  },
  // rovnoběžné ulice
  (rr, id, u) => {
    const s = U(rr.cislo(35, 80));
    const tupy = rr.dalsi() < 0.6;
    const vysl = tupy ? U(180) - s : s;
    const kroky: Krok[] = [
      { popis: 'Ulice jsou rovnoběžky, třetí ulice je příčka. Úhly na stejném místě u obou křižovatek jsou souhlasné, a proto shodné:', latex: `\\beta' = \\alpha = ${texU(s)}` },
    ];
    if (tupy) kroky.push({ popis: 'Tupý úhel u druhé křižovatky je k němu vedlejší:', latex: `\\beta = 180^\\circ - ${texU(s)} = ${texU(vysl)}` });
    else kroky.push({ popis: 'Kontrola: úhel je opravdu ostrý, je menší než pravý úhel.', latex: `${texU(vysl)} < 90^\\circ` });
    const res = vlastni(kroky, `\\beta = ${texU(vysl)}`, vysl);
    return slovniP(
      id,
      u,
      `Dvě rovnoběžné ulice protíná třetí ulice. Na první křižovatce svírá s ulicí ostrý úhel ${textU(s)}. Jak velký je ${tupy ? 'tupý' : 'ostrý'} úhel na druhé křižovatce?`,
      res,
      odpU(vysl, 'stupne', tupy ? [{ s, zprava: 'Hledáš tupý úhel, ten musí být větší než $90^\\circ$. Je vedlejší k ostrému.' }] : [{ s: U(180) - s, zprava: 'Hledáš ostrý úhel. Souhlasné úhly jsou shodné.' }]),
      'Souhlasné úhly u rovnoběžek jsou shodné. Tupý a ostrý úhel na křižovatce jsou vedlejší.',
      { druh: 'rovnobezky', phi: s / STUPEN, popisky: [textU(s), null, null, null, tupy ? null : '?', tupy ? '?' : null, null, null], zvyraznit: tupy ? [0, 5] : [0, 4] },
    );
  },
  // otáčení robota: kolik chybí do přímého úhlu (poradte.cz)
  (rr, id, u) => {
    const a = U(rr.cislo(20, 70), rr.cislo(10, 59));
    const b = U(rr.cislo(20, 70), rr.cislo(10, 59));
    const cil = rr.vyber([180, 180, 360]);
    const soucet = a + b;
    const zbyva = U(cil) - soucet;
    const r1 = vypocetPostup(zapis(a), '+', zapis(b));
    const r2 = vypocetPostup(`${cil}°`, '-', zapis(soucet));
    const kroky: Krok[] = [{ popis: 'Nejdřív sečti obě otočení:' }, ...r1.kroky, { popis: 'Obě otočení dohromady:', latex: r1.zaverTex }, { popis: `Do ${cil === 180 ? 'obrácení čelem vzad ($180^\\circ$)' : 'celé otočky ($360^\\circ$)'} zbývá rozdíl:` }, ...r2.kroky];
    const res = vlastni(kroky, `${cil}^\\circ - ${texU(soucet)} = ${texU(zbyva)}`, zbyva);
    const { d, m } = rozloz(soucet);
    return slovniP(
      id,
      u,
      `Robot se otočil doleva o ${textU(a)} a pak ještě doleva o ${textU(b)}. O kolik stupňů se musí otočit doleva, aby ${cil === 180 ? 'stál čelem vzad (otočil se celkem o 180°)' : 'udělal celou otočku (360°)'}?`,
      res,
      odpU(zbyva, 'stupne', [{ s: U(cil - d, 60 - m), zprava: RADA_PUJCKA }, { s: soucet, zprava: 'To je, o kolik se už otočil. Spočítej, kolik mu ještě chybí.' }]),
      'Sečti obě otočení a výsledek odečti od cíle. Při odčítání si půjč $1^\\circ = 60\'$.',
    );
  },
];
const slovni: Gen = (rr, id, u) => rr.vyber(SLOVNI)(rr, id, u);

/** Desetinné stupně z půlstupňů (počet minut času · 0,5): 70{,}5. */
function texR5(pulstupne: number): string {
  return pulstupne % 2 ? `${(pulstupne - 1) / 2}{,}5` : String(pulstupne / 2);
}

// ---------------------------------------------------------------------------
// Typy a úrovně

type Tabulka = Record<Uroven, [string, number, Gen][]>;

const TAB: Tabulka = {
  1: [
    ['uhlomer', 0.25, uhlomer],
    ['druh', 0.2, druh],
    ['hodiny', 0.15, hodinyCele],
    ['prevod', 0.2, prevodJednoduchy],
    ['vypocet', 0.2, vypocetBez],
  ],
  2: [
    ['scitani', 0.17, scitani],
    ['odcitani', 0.18, odcitani],
    ['nasobDel', 0.15, nasobDel],
    ['prevod', 0.15, prevod],
    ['dvojice', 0.2, vedlejsiVrcholove],
    ['hodiny', 0.15, hodinyVolba],
  ],
  3: [
    ['rovnobezky', 0.3, rovnobezky],
    ['nazev', 0.15, nazevDvojice],
    ['slovni', 0.55, slovni],
  ],
};

export function generuj(uroven: Uroven, seed: number, volby: { typ?: string } = {}): Priklad {
  const rr = rng(seed);
  rr.dalsi();
  const typ = vyberTyp(rr, TAB[uroven].map(([k, v]) => [k, v] as [string, number]), volby.typ);
  const g = TAB[uroven].find(([k]) => k === typ)![2];
  return g(rr, `uh${uroven}-${typ}-${seed}`, uroven);
}

/** Pro testy: typy podle úrovní. */
export const TYPY = Object.fromEntries(Object.entries(TAB).map(([u, t]) => [u, t.map(([k]) => k)]));
export const POCET_SLOVNICH = SLOVNI.length;
/** Pro testy: konkrétní slovní úloha. */
export const slovniUloha = (i: number, seed: number) => SLOVNI[i](rng(seed), `uh3-slovni${i}-${seed}`, 3);
