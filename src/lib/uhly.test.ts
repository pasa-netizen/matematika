import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ChybaU,
  druhPostup,
  druhUhlu,
  dvojicePostup,
  hodinyPostup,
  prectiUhel,
  prevodPostup,
  primkyPostup,
  resU,
  rovnobezkyPostup,
  texU,
  textU,
  uhel,
  uhelRucicek,
  uhlomerPostup,
  vypocetPostup,
  vztah8,
  zkontrolujUhel,
  STUPEN,
  type ReseniU,
} from './uhly.ts';
import { zkontrolujTex } from './overeni-tex.ts';

/** všechny výpočty v krocích i v závěru platí; vrací počet ověřených vztahů */
function over(res: ReseniU): number {
  let n = 0;
  const texty = [...res.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), res.zaverTex ?? ''];
  for (const t of texty) {
    for (const k of zkontrolujTex(t)) {
      assert.ok(k.plati, `neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
      n++;
    }
  }
  return n;
}

const U = (d: number, m = 0, v = 0) => d * STUPEN + m * 60 + v;

test('zápis úhlu', () => {
  assert.equal(texU(U(37, 25)), "37^\\circ\\,25'");
  assert.equal(texU(U(90)), '90^\\circ');
  assert.equal(texU(U(0, 45)), "45'");
  assert.equal(texU(U(11, 8, 30)), "11^\\circ\\,8'\\,30''");
  assert.equal(textU(U(102, 27)), '102° 27′');
  assert.equal(uhel("37° 25'"), U(37, 25));
  assert.equal(uhel('37°25′'), U(37, 25));
  assert.equal(uhel('37 25'), U(37, 25));
  assert.equal(uhel('23,5°'), U(23, 30));
  assert.equal(uhel("420'"), U(7));
  assert.equal(uhel('11° 8′ 30″'), U(11, 8, 30));
  assert.equal(uhel('56 stupňů 87 minut'), U(57, 27));
  assert.throws(() => uhel('abc'), ChybaU);
  assert.equal(prectiUhel('101° 87′')!.normovany, false);
  assert.equal(prectiUhel('420', 'minuty')!.s, U(7));
});

test('převody (1. ZŠ Lovosice)', () => {
  // 420′ = 7°, 130′ = 2° 10′, 56° 87′ = 57° 27′, 11° 510″ = 11° 8′ 30″
  for (const [x, na, ocek] of [
    ["420'", 'stupne', U(7)],
    ["130'", 'stupne', U(2, 10)],
    ["56° 87'", 'stupne', U(57, 27)],
    ['11° 510″', 'stupne', U(11, 8, 30)],
    ['23,5°', 'stupne', U(23, 30)],
    ['0,1°', 'stupne', U(0, 6)],
    ['0,25°', 'stupne', U(0, 15)],
    ['0,75°', 'stupne', U(0, 45)],
    ['12°', 'minuty', U(12)],
    ["5° 30'", 'minuty', U(5, 30)],
    ["12° 45'", 'desetinne', U(12, 45)],
    ["54° 32'", 'vteriny', U(54, 32)],
  ] as const) {
    const res = prevodPostup(x, na);
    assert.equal(res.vysl, ocek, `${x} → ${na}`);
    assert.ok(over(res) >= 1, `${x}: nic se neověřilo`);
  }
  assert.equal(prevodPostup('12°', 'minuty').zaverTex, "12^\\circ = 720'");
  assert.equal(prevodPostup("130'", 'stupne').zaverTex, "130' = 2^\\circ\\,10'");
  assert.equal(prevodPostup("12° 45'", 'desetinne').zaverTex, "12^\\circ\\,45' = 12{,}75^\\circ");
  assert.equal(prevodPostup('23,5°', 'stupne').zaverTex, "23{,}5^\\circ = 23^\\circ\\,30'");
  // nekonečné desetinné číslo se zaokrouhlí
  assert.match(prevodPostup("10° 20'", 'desetinne').zaverTex!, /\\doteq 10\{,\}33/);
  over(prevodPostup("10° 20'", 'desetinne'));
});

test('sčítání a odčítání (1. ZŠ Lovosice, TAKTIK, poradte.cz)', () => {
  const pripady: [string, '+' | '-', string, number][] = [
    ['64°', '+', '110°', U(174)],
    ["64° 29'", '+', "110° 14'", U(174, 43)],
    ["72° 53'", '+', "29° 34'", U(102, 27)],
    ['115°', '-', "20° 15'", U(94, 45)],
    ["45° 25'", '-', "10° 50'", U(34, 35)],
    ["70° 21'", '-', "13° 48'", U(56, 33)],
    ['180°', '-', "129° 17'", U(50, 43)],
    ['180°', '-', "124° 12'", U(55, 48)],
    ["21° 47' 21''", '+', "5° 21' 59''", U(27, 9, 20)],
    ["13° 20' 11''", '-', "5° 49' 21''", U(7, 30, 50)],
    ["10° 0' 5''", '-', "2° 30' 10''", U(7, 29, 55)],
  ];
  for (const [a, op, b, ocek] of pripady) {
    const res = vypocetPostup(a, op, b);
    assert.equal(res.vysl, ocek, `${a} ${op} ${b}`);
    assert.ok(over(res) >= 2, `${a} ${op} ${b}: málo ověřeno`);
  }
  // půjčka podle TAKTIK: 70°21′ = 69°81′
  const t = vypocetPostup("70° 21'", '-', "13° 48'");
  assert.ok(t.kroky.some((k) => k.latex === "70^\\circ\\,21' = 69^\\circ\\,81'"));
  assert.throws(() => vypocetPostup('10°', '-', '20°'), ChybaU);
});

test('násobení a dělení (1. ZŠ Lovosice)', () => {
  for (const [a, op, k, ocek] of [
    ["115° 47'", '·', '3', U(347, 21)],
    ["129° 24'", ':', '4', U(32, 21)],
    ['75°', ':', '2', U(37, 30)],
    ["28° 32'", ':', '4', U(7, 8)],
    ["35° 18'", '·', '10', U(353)],
    ["23° 25'", '·', '8', U(187, 20)],
    ["27° 15'", ':', '3', U(9, 5)],
    ["78° 42'", ':', '4', U(19, 40, 30)],
    ["13° 25' 15''", '·', '4', U(53, 41)],
  ] as const) {
    const res = vypocetPostup(a, op, k);
    assert.equal(res.vysl, ocek, `${a} ${op} ${k}`);
    assert.ok(over(res) >= 2, `${a} ${op} ${k}`);
  }
});

test('druhy úhlů (RVP, Wikipedie, TAKTIK)', () => {
  assert.equal(druhUhlu(0), 'nulový');
  assert.equal(druhUhlu(U(42)), 'ostrý');
  assert.equal(druhUhlu(U(89, 59)), 'ostrý');
  assert.equal(druhUhlu(U(90)), 'pravý');
  assert.equal(druhUhlu(U(137)), 'tupý');
  assert.equal(druhUhlu(U(179)), 'tupý');
  assert.equal(druhUhlu(U(180)), 'přímý');
  assert.equal(druhUhlu(U(240)), 'nekonvexní');
  assert.equal(druhUhlu(U(360)), 'plný');
  for (const x of ['0°', '42°', '90°', '137°', '180°', '240°', '360°']) over(druhPostup(x));
  assert.equal(druhPostup('91°').zaverTex, '\\text{tupý úhel}');
});

test('úhloměr', () => {
  const r1 = uhlomerPostup(54, false);
  assert.equal(r1.vysl, U(54));
  assert.match(r1.kroky[1].popis, /vnitřní/);
  assert.match(uhlomerPostup(130, true).kroky[1].popis, /vnější/);
  assert.match(uhlomerPostup(130, true).kroky[2].popis, /50/);
});

test('dvojice úhlů (1. ZŠ Lovosice, Wikipedie)', () => {
  // vedlejší: 135° → 45°
  assert.equal(dvojicePostup('135°', 'vedlejsi').vysl, U(45));
  assert.equal(dvojicePostup("137° 23'", 'vedlejsi').vysl, U(42, 37));
  over(dvojicePostup("137° 23'", 'vedlejsi'));
  assert.equal(dvojicePostup('50°', 'vrcholovy').vysl, U(50));
  assert.equal(dvojicePostup('110°', 'souhlasny').vysl, U(110));
  assert.equal(dvojicePostup('55°', 'stridavy').vysl, U(55));
  // dvě přímky: jeden úhel 50°, zbylé tři 130°, 50°, 130°
  assert.deepEqual(([1, 2, 3] as const).map((h) => primkyPostup('50°', 0, h).vysl), [U(130), U(50), U(130)]);
  for (const h of [1, 2, 3] as const) over(primkyPostup('50°', 0, h));
});

test('rovnoběžky s příčkou (1. ZŠ Lovosice: souhlasný 110°, vedlejší 70°)', () => {
  assert.equal(vztah8(0, 4), 'souhlasny');
  assert.equal(vztah8(2, 4), 'stridavy');
  assert.equal(vztah8(3, 5), 'stridavy');
  assert.equal(vztah8(0, 6), 'stridavy');
  assert.equal(vztah8(0, 2), 'vrcholovy');
  assert.equal(vztah8(0, 1), 'vedlejsi');
  assert.equal(vztah8(0, 5), null);
  // úhel 110° a jeho souhlasný úhel, k němu vedlejší
  assert.equal(rovnobezkyPostup('110°', 1, 5).vysl, U(110));
  assert.equal(rovnobezkyPostup('110°', 1, 4).vysl, U(70));
  // všechny dvojice: úhly v sudých polohách jsou φ, v lichých 180° − φ
  for (let a = 0; a < 8; a++) {
    for (let b = 0; b < 8; b++) {
      if (a === b) continue;
      const res = rovnobezkyPostup("62° 15'", a as 0, b as 0);
      assert.equal(res.vysl, (a + b) % 2 === 0 ? U(62, 15) : U(117, 45), `${a} → ${b}`);
      over(res);
    }
  }
});

test('hodinové ručičky (RVP, 1. ZŠ Lovosice, Wikipedia)', () => {
  // RVP: ve 3:00 a v 9:00 pravý úhel, ve 3:15 a 3:45 ne
  assert.equal(uhelRucicek(3, 0), U(90));
  assert.equal(uhelRucicek(9, 0), U(90));
  assert.equal(uhelRucicek(3, 15), U(7, 30));
  assert.equal(uhelRucicek(3, 45), U(157, 30));
  assert.equal(uhelRucicek(9, 45), U(22, 30));
  // Wikipedia: 2:20 → 50°, 10:16 → 148°
  assert.equal(uhelRucicek(2, 20), U(50));
  assert.equal(uhelRucicek(10, 16), U(148));
  // 1. ZŠ Lovosice: 12.00, 17.30, 18.15, 19.01, 20.45, 24.00
  assert.equal(uhelRucicek(12, 0), 0);
  assert.equal(uhelRucicek(17, 30), U(15));
  assert.equal(uhelRucicek(18, 15), U(97, 30));
  assert.equal(uhelRucicek(19, 1), U(155, 30));
  assert.equal(uhelRucicek(20, 45), U(7, 30));
  assert.equal(uhelRucicek(24, 0), 0);
  for (const c of ['3.00', '9:00', '17.30', '18.15', '19.01', '20.45', '10:16', '2:20', '12.00', '6.00']) {
    const res = hodinyPostup(c);
    assert.ok(over(res) >= 2, c);
  }
  assert.equal(hodinyPostup('19.01').zaverTex, "\\alpha = 155^\\circ\\,30'");
  assert.throws(() => hodinyPostup('25.00'), ChybaU);
});

test('kontrola odpovědi', () => {
  const s = U(102, 27);
  assert.equal(zkontrolujUhel(s, 'stupne', "102° 27'").stav, 'spravne');
  assert.equal(zkontrolujUhel(s, 'stupne', '102 27').stav, 'spravne');
  assert.equal(zkontrolujUhel(s, 'stupne', '102°27′').stav, 'spravne');
  assert.equal(zkontrolujUhel(s, 'stupne', "101° 87'").stav, 'zkratit');
  assert.equal(zkontrolujUhel(s, 'stupne', "6147'").stav, 'zkratit');
  assert.equal(zkontrolujUhel(s, 'stupne', '102,45').stav, 'zkratit');
  assert.equal(zkontrolujUhel(s, 'stupne', "101° 27'").stav, 'spatne');
  assert.equal(zkontrolujUhel(s, 'stupne', 'ahoj').stav, 'neplatne');
  assert.equal(zkontrolujUhel(U(50), 'stupne', '50').stav, 'spravne');
  assert.equal(zkontrolujUhel(U(37, 30), 'stupne', '37,5').stav, 'zkratit');
  assert.equal(zkontrolujUhel(U(7), 'minuty', '420').stav, 'spravne');
  assert.equal(zkontrolujUhel(U(7), 'minuty', "420'").stav, 'spravne');
  assert.equal(zkontrolujUhel(U(7), 'minuty', '7°').stav, 'zkratit');
  assert.equal(zkontrolujUhel(U(12, 45), 'desetinne', '12,75').stav, 'spravne');
  assert.equal(zkontrolujUhel(U(12, 45), 'desetinne', "12° 45'").stav, 'zkratit');
  const h = zkontrolujUhel(U(45), 'stupne', '135', [{ s: U(135), zprava: 'Čteš na druhé stupnici.' }]);
  assert.equal(h.stav, 'spatne');
  assert.equal(h.zprava, 'Čteš na druhé stupnici.');
});

test('řešené příklady přes resU', () => {
  const z = [
    resU({ typ: 'prevod', x: "130'", na: 'stupne' }),
    resU({ typ: 'vypocet', a: "72° 53'", op: '+', b: "29° 34'" }),
    resU({ typ: 'druh', x: '137°' }),
    resU({ typ: 'uhlomer', velikost: 54 }),
    resU({ typ: 'dvojice', x: '135°', vztah: 'vedlejsi' }),
    resU({ typ: 'primky', x: '50°', dano: 0, hledam: 1 }),
    resU({ typ: 'rovnobezky', x: '110°', dano: 1, hledam: 4 }),
    resU({ typ: 'hodiny', cas: '17.30' }),
  ];
  for (const x of z) {
    assert.ok(x.r.zaverTex);
    assert.ok(x.titulek.length >= 1);
    over(x.r);
  }
  assert.equal(z[6].obrazek?.druh, 'rovnobezky');
});

test('čísla z textu stránky tématu', () => {
  // úloha 3 (poradte.cz): 84° 55′ + 39° 17′ = 124° 12′, 180° − 124° 12′ = 55° 48′
  assert.equal(vypocetPostup("84° 55'", '+', "39° 17'").vysl, U(124, 12));
  assert.equal(vypocetPostup('180°', '-', "124° 12'").vysl, U(55, 48));
  assert.equal(vypocetPostup("125° 30'", ':', '2').vysl, U(62, 45));
  assert.equal(vypocetPostup('140°', ':', '2').vysl, U(70));
  assert.equal(vypocetPostup('360°', ':', '8').vysl, U(45));
  assert.equal(vypocetPostup('360°', '-', '45°').vysl, U(315));
  assert.equal(vypocetPostup('180°', '-', "37° 25'").vysl, U(142, 35));
  assert.equal(rovnobezkyPostup('58°', 0, 5).vysl, U(122));
  assert.equal(hodinyPostup('18.15').vysl, U(97, 30));
  assert.equal(hodinyPostup('9:00').vysl, U(90));
  assert.equal(druhUhlu(uhelRucicek(18, 15)), 'tupý');
  assert.equal(druhUhlu(uhelRucicek(6, 0)), 'přímý');
  assert.equal(druhUhlu(U(315)), 'nekonvexní');
});
