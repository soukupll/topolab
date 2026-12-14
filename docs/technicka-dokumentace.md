# Technická dokumentace — Topolab

## Účel a použité technologie

Topolab je frontendová SPA pro vizuální návrh síťových topologií. Uživatel vytváří projekt, skládá zařízení na pracovní plochu, propojuje je, konfiguruje a prohlíží souhrnnou analýzu. Aplikace se nepřipojuje ke skutečným síťovým zařízením a neměří ani nesimuluje síťový provoz.

Uživatelské rozhraní je vytvořené v Reactu a TypeScriptu a sestavuje ho Vite. React Router zajišťuje navigaci mezi stránkami, Zustand spravuje stav projektů a React Flow poskytuje editor s uzly zařízení a jejich propojeními. Vlastní vzhled uzlu zajišťuje komponenta `DeviceNode`. Styly jsou napsané v SCSS; ikony poskytuje Lucide. Fonty se načítají z balíčků aplikace, bez externího fontového serveru.

## Struktura projektu

- `src/` — zdrojový kód aplikace.
  - `main.tsx` a `App.tsx` — vstup Reactu, routování, společné rozložení a napojení ukládání.
  - `components/` — znovupoužitelné komponenty: aplikační rám `AppShell`, vlastní uzel React Flow `DeviceNode` a dekorativní řada značkových ikon.
  - `features/` — obrazovky a logika podle oblastí. `dashboard/` spravuje přehled projektů; `workspace/` obsahuje editor; `catalog/` zobrazuje zařízení; `configuration/` vytváří výchozí konfiguraci a validuje formuláře; `analysis/` počítá a zobrazuje souhrny; `settings/` ukazuje stav místních dat. Jednotkové testy jsou u logiky, kterou ověřují.
  - `services/` — `catalogService.ts` načítá a kontroluje katalog; `projectValidation.ts` ověřuje tvar projektů načtených z úložiště.
  - `store/` — `projectStore.ts`, globální Zustand store pro projekty a jejich zápis do LocalStorage.
  - `types/` — sdílené TypeScript typy zařízení, konfigurací, uzlů React Flow a projektů.
  - `styles/` — hlavní SCSS vstup a styly rozdělené pro shell, editor, jednotlivé stránky, formuláře a responzivní rozložení.
  - `utils/` — pomocné funkce, například vytváření identifikátorů.
- `public/` — statické soubory obsluhované Vite. `data/devices.json` obsahuje lokální mock katalog; `assets/` obsahuje video a obrázek pro úvodní obrazovku.
- `docs/` — technická dokumentace určená k odevzdání ve formátu PDF a její udržovaný Markdown zdroj.
- Kořenové konfigurační soubory — `package.json` a `package-lock.json` popisují závislosti a příkazy; `tsconfig*.json` nastavují TypeScript, `vite.config.ts` Vite, `jest.config.cjs` testy Jest a `.oxlintrc.json` pravidla Oxlintu.

## Obrazovky a komponenty

Společná komponenta `AppShell` vykresluje navigaci a rám aplikace. React Router v `App.tsx` vybírá stránku podle adresy; neznámou adresu zachytí stránka 404. Aplikace má šest hlavních pohledů:

- `/dashboard` — seznam projektů a vytvoření nového;
- `/workspace/:id` — editor uzlů a spojení v React Flow;
- `/catalog` — lokální katalog s hledáním a filtrováním zařízení;
- `/analysis/:id` — souhrn uzlů, spojení, konfigurace a katalogových hodnot;
- `/node/:nodeId` — formulář konfigurace zvoleného zařízení;
- `/settings` — přehled úložiště; tlačítka importu a exportu jsou neaktivní ukázka UI.

Editor se načítá až při otevření pracovního prostoru. Katalog zařízení se zobrazuje v samostatné stránce i v panelu editoru. Kliknutí nebo přetažení zařízení vytvoří uzel; vlastní komponenta uzlu zobrazuje jeho název, typ, IP adresu a porty.

## Stav, data a jejich uložení

`src/store/projectStore.ts` obsahuje globální stav projektů, aktivní projekt a akce pro vytvoření projektu, přidání zařízení, změnu grafu a aktualizaci konfigurace. Při prvním spuštění aplikace nabídne ukázkovou kancelářskou topologii.

Projekty, uzly, jejich konfigurace a spojení se ukládají v LocalStorage prohlížeče pod klíčem `topolab.projects.v1`. Změny uzlů a spojení se nejdřív slučují v editoru; následné zápisy do LocalStorage jsou také zpožděné. Tím se omezuje ukládání při každém pohybu zařízení. Při opuštění editoru se čekající změny grafu uloží okamžitě, aby se při rychlé navigaci neztratily. Při načtení se tvar uložených dat ověřuje; pokud jsou poškozená, aplikace zobrazí chybu a pro aktuální běh použije ukázkový projekt.

Katalog funguje jako lokální mock API. Služba `catalogService.ts` načítá `public/data/devices.json` přes `fetch`, ověřuje strukturu odpovědi a umožňuje zrušit požadavek při opuštění stránky. Katalog rozlišuje popisné texty `capabilities` od strukturovaných `configurationCapabilities`; příznak `dhcpPools` určuje, zda se zařízení smí nastavovat DHCP pooly. Tato informace se přenáší do uzlu a řídí formulář i validaci. Projekty ani konfigurace se na server neposílají. Nastavení zatím pouze ukazuje neaktivní tlačítka pro import a export; přenos projektů v aktuální verzi implementovaný není.

Typický tok přidání zařízení začíná načtením katalogu přes `catalogService.ts`. Po výběru zařízení editor vytvoří uzel a jeho výchozí konfiguraci; React Flow drží aktuální polohu a spojení. Změny grafu se následně předají do Zustand store a `PersistenceBridge` v `App.tsx` uloží změněný projekt do LocalStorage. Analýza používá uložená data jako vstup a pouze z nich počítá odvozené metriky, například počet izolovaných uzlů a pokrytí rozhraní.

## Validace a testování

Formulář zařízení kontroluje hostname, IPv4 adresy, masky podsítě, VLAN ID, DHCP pooly, statické trasy a překrývající se podsítě rozhraní. DHCP část formuláře se zobrazuje jen tehdy, když `configurationCapabilities.dhcpPools` daného zařízení má hodnotu `true`; stejnou podporu kontroluje i validace před uložením. Neplatnou konfiguraci nelze uložit. Tato pravidla jsou v `src/features/configuration/networkValidation.ts`. Při načtení LocalStorage služba `src/services/projectValidation.ts` ověřuje strukturu projektů, podporu DHCP poolů a to, zda spojení odkazují na existující uzly. Starší uložené projekty se při načtení doplní o výchozí příznaky; pooly se nepodporovaným zařízením odstraní. Jde o klientské kontroly, nikoli o zabezpečení backendu.

Jednotkové testy používají Jest a pokrývají čtyři oblasti: `networkValidation.test.ts` ověřuje síťová pravidla, `analysisMetrics.test.ts` výpočet analytických metrik, `projectValidation.test.ts` kontrolu uložených projektů a `graphSaveScheduler.test.ts` slučování a okamžité uložení čekající změny grafu. Oxlint spouští pravidla nakonfigurovaná v `.oxlintrc.json`. Příkaz `npm run build` nejprve kontroluje TypeScript a poté vytváří produkční sestavení Vite.

## Optimalizace a spuštění

Pracovní plocha se načítá líně přes `React.lazy`, filtrování katalogu je memoizované pomocí `useMemo` a nedokončené načtení lze zrušit přes `AbortController`. Změny se slučují před zápisem do LocalStorage. V repozitáři není uložen výsledek měření Lighthouse ani Chrome DevTools; uvedené postupy jsou implementační optimalizace, ne naměřené skóre.

Požadavky na spuštění: Node.js 20.19+ nebo 22.12+ a npm.

```bash
npm install
npm run dev
```
