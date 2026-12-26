# Pokyny k projektu

Web pro žáky 2. stupně ZŠ, kteří se učí matematiku **samostatně doma**. Autor doučuje matematiku. Obsah je česky, žáka oslovujeme „ty“ a tvary rodu píšeme jako „sám/sama“.

## Obsahová pravidla

- Témata, ročníky a vazby na RVP jsou **jen** v `docs/osnova.md`. Po úpravě spusť `npm run osnova`. Na `src/data/*.json` ručně nesahej.
- Základem je **revidovaný RVP ZV 2025** (`docs/rvp-matematika-ovu.md`). Úrovně procvičování jsou *Na začátku / Na cestě / Splněno* podle metodické podpory RVP.
- Ověřuj z více zdrojů. Pokud uživatel dodá vlastní zdroje a řekne, ať se pracuje s nimi, pracuj výhradně s nimi.
- Každé číslo a výpočet ve výkladu musí být ověřené. Řešené příklady generuj komponentou nad knihovnou (`<ResenyPriklad>`), ne ručně, aby se výklad nerozešel s kalkulačkou.

## Struktura stránky tématu (`src/content/temata/<slug>.mdx`)

Frontmatter `tema` musí odpovídat ID v osnově. `titulek` (max. 50 znaků) a `popisHledani` (max. 160) jsou texty do vyhledávačů: piš do nich slova, která lidé hledají, a u každého tématu jiná. Pořadí sekcí:

1. box „Co se naučíš“
2. výklad v krocích (příklad ze života → obecné pravidlo), s interaktivním modelem
3. shrnutí postupu
4. slovní úlohy
5. typické chyby
6. kalkulačka s postupem
7. procvičování
8. kontrolní test
9. Kam dál

## Technika

- Astro 7 + MDX + Preact. Matematika `$…$` / `$$…$$` přes KaTeX (remark-math, rehype-katex).
- Matematika (výpočty, postupy, generátory) patří do `src/lib/*.ts` jako čisté funkce s testy `*.test.ts` (`node --test`). Generátory jsou deterministické podle semínka.
- Odkazy v rámci webu vždy přes `import.meta.env.BASE_URL` (základ adresy je `/matematika/` na github.io a `/` na vlastní doméně).
- Barvy jen přes CSS proměnné z `src/styles/global.css`; světlý i tmavý režim. Kontroluj šířku telefonu (320 px), bez vodorovného posouvání.
- Před commitem: `npm test` a `npm run build`.
