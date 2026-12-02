# Technická dokumentace — Topolab

## Framework a struktura

Topolab je jednostránková aplikace (SPA) vytvořená v Reactu 19, TypeScriptu a Vite. Routování zajišťuje React Router. Společný shell obsahuje navigaci a pracovní stav; jednotlivé stránky jsou rozdělené podle funkčních oblastí v `src/features/`. Interaktivní plátno používá React Flow (`@xyflow/react`), ikony Lucide a responzivní vlastní styly v SCSS (`src/styles/`, rozdělené podle částí aplikace).

Vizuální systém kombinuje terminálovou strukturu s identitou síťového nástroje Topolab: používá tmavé vrstvy (`#000000`, `#111111`, `#191919`, `#202020`), ostré dvoupixelové rohy, monospaced typografii a ploché povrchy bez stínů a přechodů. Základním písmem je lokálně načítaný **IBM Plex Mono**; **Inter** zůstává pro delší vysvětlující text. Oranžová (`#da5c2c`) vyhrazuje hlavní akce. Pět síťových ikon má samostatné odstíny oranžové a žluté, zatímco panely zůstávají neutrální. Písma se načítají z balíčků aplikace, bez požadavků na externí fontový server. Úplná pravidla jsou v `src/assets/desing/desinsystem.md`.

Analýza nepředstírá živé měření: pokrytí konfigurace se počítá ze zapnutých rozhraní s platnou IPv4 adresou a maskou a propustnost se přebírá z katalogové specifikace zařízení. UI výslovně odlišuje katalogové hodnoty od telemetrie.

Aplikace obsahuje šest samostatných pohledů (neznámé adresy zachytí stránka 404):

1. `/dashboard` — přehled lokálních projektů a založení nového projektu.
2. `/workspace/:id` — editor uzlů a spojení; zařízení lze přidávat z katalogu (kliknutím nebo přetažením), přesouvat, propojovat a odebírat.
3. `/catalog` — vyhledávání a filtrování hardwaru podle kategorie.
4. `/analysis/:id` — přehled propojení, platnosti IP konfigurace a katalogových parametrů.
5. `/node/:nodeId` — formuláře konfigurace vybraného zařízení s odkazem na jeho analýzu.
6. `/settings` — import a export topologie a přehled způsobu ukládání.

## Komponenty a stav

`AppShell` poskytuje horní navigaci (odkazy na editor a analýzu míří na aktivní projekt), patičku a upozornění na chybu úložiště. Každý pohled má vlastní komponentu. Uzel editoru je vlastní React Flow komponenta; editor vedle něj zobrazuje katalog a panel vlastností.

Globální stav projektů, aktivního projektu a případné chyby ukládání spravuje Zustand (`src/store/projectStore.ts`). Při prvním spuštění vznikne ukázkový projekt Kancelářská síť. Katalog se načítá klientskou službou z `public/data/devices.json` a jeho obsah se při načtení kontroluje. Jde o lokální mock API, které lze později nahradit skutečným backendovým endpointem.

Projekty, uzly, jejich konfigurace a spojení se ukládají do LocalStorage. Změny grafu a zápis do úložiště se krátce slučují (debounce), aby se LocalStorage nepřepisovalo při každém pohybu myši. Import a export používá JSON s verzí schématu; import odmítne neplatný formát nebo odkazy na neexistující uzly. Aplikace zůstává čistě klientská a síťový provoz ani pakety nesimuluje.

## Konfigurace a validace

Konfigurace zařízení obsahuje hostname, síťová rozhraní, VLAN (definují se u switchů), DHCP pooly a statické trasy. Rozhraní podporují režimy access a trunk 802.1Q. Klientská validace kontroluje hostname, formát IPv4, souvislou masku podsítě, rozsah VLAN ID, platnost a pořadí adres v DHCP poolech, statické trasy a překrývání podsítí na rozhraních jednoho zařízení. Chybná pole jsou označena ve formuláři a neplatnou konfiguraci nelze uložit.

Importovaný JSON se považuje za nedůvěryhodný vstup: před přidáním projektu se ověřuje verze formátu, struktura zařízení a spojení. Aplikace nevykonává importovaný obsah jako kód.

## Testování a spuštění

Jednotkové testy používají Jest (tři sady): `src/features/configuration/networkValidation.test.ts` pokrývá IPv4 adresy, masky podsítě, překrývající se rozsahy a validaci konfigurace, `src/features/analysis/analysisMetrics.test.ts` výpočet analýzy a `src/services/importExport.test.ts` import a export (verze schématu, neplatný JSON, spojení na neexistující uzly). Projekt používá Oxlint pro lintování a TypeScript pro kontrolu typů.

```bash
npm install
npm run dev
npm test
npm run lint
npm run build
```

Výkon lze ověřit v Chrome DevTools nebo Lighthouse. Pracovní plocha se načítá jako samostatný dynamický chunk (`React.lazy`); katalog používá lokální JSON a nevytváří síťový požadavek na backend, jeho filtrování je memoizované (`useMemo`) a rozpracovaný požadavek se při odchodu ze stránky ruší (`AbortController`).
