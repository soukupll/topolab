# Průvodce kódem Topolabu

Tento dokument je studijní mapa projektu. Nejdřív ukazuje hlavní cestu dat aplikací, potom vysvětluje zdrojové soubory podle složek. Pro první čtení není nutné otevřít všechno: začněte doporučenou cestou níže a k jednotlivým funkcím se vracejte podle potřeby.

## 1. Co aplikace dělá

Topolab je frontendová SPA pro návrh síťové topologie. Uživatel založí projekt, přidává do něj zařízení z katalogu, propojuje je na pracovní ploše, upravuje konfiguraci uzlů a prohlíží odvozenou analýzu. Projekty a jejich stav se ukládají v LocalStorage prohlížeče. Aplikace nepřipojuje skutečná síťová zařízení ani neměří síťový provoz.

## 2. Doporučená cesta studiem

1. `src/main.tsx` — vstupní bod: připojení CSS a vykreslení React aplikace.
2. `src/App.tsx` — definice URL, obrazovek, načítání editoru a automatického ukládání.
3. `src/components/AppShell.tsx` — společná navigace, hlavička, patička a upozornění na chybu úložiště.
4. `src/types/network.ts` — datové typy, podle kterých si lze vyložit projekty, uzly, spoje a konfiguraci.
5. `src/store/projectStore.ts` — hlavní stav, příkladový projekt, aktualizace a LocalStorage.
6. `src/features/workspace/WorkspacePage.tsx` — interaktivní editor; sledujte cestu přidání, propojení a uložení uzlu.
7. `src/features/configuration/configurationFactory.ts`, `networkValidation.ts` a `NodeDetailPage.tsx` — výchozí konfigurace, pravidla a formulář.
8. `src/features/analysis/analysisMetrics.ts` a `AnalysisPage.tsx` — výpočet a zobrazení souhrnu.
9. `src/features/catalog/CatalogPage.tsx` a `src/services/catalogService.ts` — načtení, filtrování a vložení katalogového zařízení.
10. Testy vedle logiky — konkrétní příklady očekávaného chování a hraničních případů.

## 3. Jak teče stav aplikací

```text
main.tsx
  └─ App.tsx: router + PersistenceBridge
       └─ AppShell.tsx: navigace + vybraná stránka
            ├─ DashboardPage: vytvoří projekt
            ├─ CatalogPage: načte zařízení a přidá uzel
            ├─ WorkspacePage: upraví uzly a spoje
            ├─ NodeDetailPage: upraví konfiguraci
            ├─ AnalysisPage: vypočítá odvozené metriky
            └─ SettingsPage: zobrazí stav lokálních dat

Změna projektu → Zustand store → revision se zvýší
  → PersistenceBridge počká 350 ms → LocalStorage

Načtení stránky → projectStore přečte LocalStorage
  → projectValidation ověří tvar uložených dat
  → stránka vybere projekt z globálního stavu
```

React Flow má při editaci vlastní lokální stav uzlů a spojů. Editor změny po krátké prodlevě předá do Zustand store; `PersistenceBridge` potom zapíše aktuální projekty do LocalStorage. Tím se zápis neprovádí při každém drobném pohybu na plátně.

## 4. Soubory aplikace

### Vstup, routování a typy

| Soubor | Role |
|---|---|
| `src/main.tsx` | Vytvoří React root, zapne `StrictMode`, načte lokální fonty, CSS React Flow a hlavní SCSS. |
| `src/App.tsx` | Definuje URL a jejich stránky. `/` přesměruje na přehled; editor se načítá líně. `PersistenceBridge` ukládá změny do úložiště se zpožděním. |
| `src/types/network.ts` | Sdílený datový slovník aplikace: katalogové zařízení, kategorie, síťová rozhraní, VLAN, DHCP, statické trasy, React Flow uzly/spoje a projekt. Začněte zde, když narazíte na neznámou vlastnost. |
| `src/utils/id.ts` | Vytváří ID s prefixem, přednostně přes `crypto.randomUUID()`. |

### Sdílené komponenty

| Soubor | Role |
|---|---|
| `src/components/AppShell.tsx` | Obaluje stránky navigací a patičkou, odkazuje na aktivní projekt a zobrazuje chybu načtení/uložení. |
| `src/components/DeviceNode.tsx` | Vlastní vizuální uzel v React Flow: ikona, kategorie, stav, model, IP a úchyty pro spojení. |
| `src/components/BrandTileRow.tsx` | Opakovaně používaná dekorativní řada pěti ikon značky. |

### Stav a služby

| Soubor | Role |
|---|---|
| `src/store/projectStore.ts` | Hlavní Zustand store. Při prvním spuštění sestaví ukázkový projekt, při načtení ověří projekty z LocalStorage a nabízí akce pro vytvoření projektu, přidání uzlu, změnu grafu a konfigurace. Změny zvyšují `revision`. |
| `src/services/catalogService.ts` | Načte `/data/devices.json`, ověří odpověď i tvar každého zařízení a vrátí typovaný katalog. Chyby předává volajícímu; podporuje zrušení požadavku přes `AbortSignal`. |
| `src/services/projectValidation.ts` | Kontroluje, jestli neznámá hodnota z LocalStorage odpovídá tvaru projektu, uzlů, konfigurací a spojů. Ověřuje i to, že spoje odkazují na existující uzly. Neprovádí import/export souborů. |
| `src/services/projectValidation.test.ts` | Testy platného projektu, chybějících uzlů ve spoji a neplatných dat na nejvyšší úrovni. |

### Pohledy (`src/features/`)

| Soubor | Role |
|---|---|
| `src/features/dashboard/DashboardPage.tsx` | Přehled projektů a souhrnných čísel, dialog pro nový projekt, navigace do editoru a ukázková hero animace. |
| `src/features/catalog/CatalogPage.tsx` | Načtení katalogu, hledání a filtrování kategorií, chybový/prázdný stav a přidání vybraného zařízení do aktuálního projektu. |
| `src/features/workspace/WorkspacePage.tsx` | Editor React Flow. Drží dočasný stav plátna, přidává zařízení kliknutím/přetažením, vytváří spoje, spravuje výběr/odebrání a změny předává store. |
| `src/features/configuration/NodeDetailPage.tsx` | Formulář detailu uzlu. Udržuje rozpracovaný draft, zobrazuje chyby validace a uloží platnou konfiguraci do store. |
| `src/features/configuration/configurationFactory.ts` | Vyrábí výchozí rozhraní a konfiguraci podle typu/počtu portů zařízení. |
| `src/features/configuration/networkValidation.ts` | Čisté funkce pro IPv4, masky, překryvy podsítí a validaci hostname, VLAN, DHCP a statických tras. |
| `src/features/configuration/networkValidation.test.ts` | Jednotkové testy validace adres, masek, překryvů podsítí a konfigurace. |
| `src/features/analysis/AnalysisPage.tsx` | Načte projekt z URL, zavolá analytické funkce a vykreslí souhrny, stav zařízení, doporučení a odkazy do editoru/konfigurace. |
| `src/features/analysis/analysisMetrics.ts` | Odvozuje počty, pokrytí rozhraní, izolované uzly a nejnižší známou katalogovou propustnost. Nejde o měření reálné sítě. |
| `src/features/analysis/analysisMetrics.test.ts` | Testy převodu propustnosti a vypočteného souhrnu projektu. |
| `src/features/settings/SettingsPage.tsx` | Přehled LocalStorage a aktivního projektu. Tlačítka importu/exportu jsou záměrně neaktivní ukázka UI. |

## 5. Styly

Všechny styly se připojují přes `src/styles/main.scss`. SCSS je rozdělený podle částí aplikace:

| Soubor | Oblast |
|---|---|
| `src/styles/main.scss` | Vstupní soubor, který načítá jednotlivé části stylů. |
| `src/styles/_global.scss` | Základní globální pravidla a CSS proměnné pro barvy/typografii. |
| `src/styles/_tokens.scss` | Sass mixiny, opakovaně používané tokeny a pomocná pravidla. |
| `src/styles/_shell.scss` | Aplikační rám, navigace, patička a obecné prvky shellu. |
| `src/styles/_shared.scss` | Sdílené komponenty a ovládací prvky napříč pohledy. |
| `src/styles/_dashboard.scss` | Přehled a dialog vytvoření projektu. |
| `src/styles/_catalog.scss` | Katalog a jeho filtry/karty. |
| `src/styles/_workspace.scss` | Plátno, panel zařízení a editor. |
| `src/styles/_configuration.scss` | Rozvržení a panely konfigurace uzlu. |
| `src/styles/_forms.scss` | Vstupy, formulářová pole a validace. |
| `src/styles/_analysis.scss` | Metriky a doporučení analýzy. |
| `src/styles/_settings.scss` | Nastavení a informační panely. |
| `src/styles/_responsive.scss` | Mobilní a tabletové úpravy rozložení. |

Vizuální pravidla jsou rozepsána v `src/assets/desing/desinsystem.md` (název složky `desing` je současný název v projektu).

## 6. Veřejná data a ostatní důležité soubory

| Soubor | Role |
|---|---|
| `public/data/devices.json` | Lokální mock katalog; jednotlivé položky musí odpovídat typu `CatalogDevice`. |
| `public/assets/ascii-art.mp4` | Dekorativní animace hero sekce přehledu. |
| `public/assets/topolab-ascii-header.png` | Statický poster animace a alternativa při omezeném pohybu. |
| `index.html` | HTML dokument, do kterého Vite vloží aplikaci. |
| `vite.config.ts` | Konfigurace Vite a React pluginu. |
| `jest.config.cjs` | Nastavení Jestu a transformace TypeScript testů přes SWC. |
| `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json` | Konfigurace TypeScriptu pro projekt, aplikaci a nástroje v Node.js. |
| `package.json` | Závislosti a příkazy `dev`, `build`, `lint`, `test`, `preview`. |
| `package-lock.json` | Uzamčené verze závislostí pro opakovatelné `npm ci`. |
| `.oxlintrc.json` | Pravidla Oxlintu. |
| `.gitignore` | Soubory a výstupy ignorované Gitem. |
| `README.md` | Stručný popis, spuštění, funkce a struktura projektu. |
| `doc.md` | Původní návrh aplikace. Aktuální implementaci popisuje hlavně technická dokumentace. |
| `docs/technicka-dokumentace.md` | Stručný zdroj technické dokumentace. |
| `docs/technicka-dokumentace.pdf` | PDF verze technické dokumentace určená k odevzdání. |
| `25_BTWA2 - Požadavky na tvorbu semestrální práce.pdf` | Zadání semestrální práce. |

## 7. Jak sledovat běžné změny

### Přidání zařízení z katalogu

1. `CatalogPage` zavolá `fetchDeviceCatalog`.
2. `catalogService` načte a ověří JSON.
3. Po kliknutí stránka zavolá `createNodeForDevice` ze store.
4. `configurationFactory` vytvoří počáteční nastavení uzlu.
5. Store přidá uzel do vybraného projektu a zvýší `revision`.
6. Aplikace otevře workspace; editor si uzly načte a vykreslí.

### Přesunutí nebo propojení uzlu

1. React Flow v `WorkspacePage` upraví lokální seznam uzlů/spojů.
2. Debounce v editoru předá graf do `updateProjectGraph`.
3. Store aktualizuje projekt a zvýší `revision`.
4. `PersistenceBridge` zapíše projekty do LocalStorage.

### Uložení konfigurace zařízení

1. `NodeDetailPage` vytvoří lokální `draft` z konfigurace uzlu.
2. `networkValidation` vrátí mapu chyb podle názvů polí.
3. Při chybách je tlačítko Uložit vypnuté.
4. Platný draft předá `updateNodeConfiguration` do store.
5. Změna projektu se následně uloží do LocalStorage.

### Analýza

`AnalysisPage` předá celý projekt do `analyzeProject`. Tato funkce pouze počítá hodnoty z uzlů, spojů a konfigurace; změny do projektu nezapisuje. Katalogová propustnost je specifikace zařízení, nikoli síťový benchmark.

## 8. Příkazy pro studium a ověření

```bash
npm run dev       # lokální vývojový server
npm test           # jednotkové testy
npm run lint       # Oxlint
npm run build      # TypeScript kontrola a produkční build
```

Při čtení začněte jedním tokem dat (například vytvoření projektu nebo přidání uzlu) a sledujte, které komponenty volají store. Nesnažte se nejdřív memorovat SCSS nebo každou JSX část; pro vysvětlení architektury jsou nejdůležitější router, typy, store, editor a validace.
