### Technická dokumentace: Webový návrhář síťových topologií

**1. Zvolený framework a struktura projektu**
*   **Základní technologie:** Aplikace bude postavena jako Single Page Application (SPA) v knihovně React. Pro rychlou inicializaci projektu a optimalizaci sestavení bude využit nástroj Vite.
*   **Jazyk:** Bude využit TypeScript pro zajištění typové bezpečnosti u komplexních datových struktur (např. konfigurace síťových rozhraní).
*   **UI/UX struktura:** Komponentový přístup s tmavým terminálovým rozhraním. Základ tvoří vrstvené černé a grafitové plochy, lokálně načítaný monospaced font IBM Plex Mono a oranžové primární akce (#DA5C2C). Pět síťových ikon používá rozdílné odstíny oranžové a žluté; stav zařízení je navíc popsaný textem, ne pouze barvou.
*   **Klíčové knihovny:** `react-router-dom` pro SPA navigaci a `@xyflow/react` (React Flow) pro interaktivní node-based editor bez nutnosti manuální obsluhy HTML Canvasu.

**2. Architektura komponent a navigace**
Aplikace je logicky rozdělena do 6 samostatných zobrazení (views), přičemž každé má vlastní komponentu a je přístupné přes React Router:
1.  **`/dashboard` (Přehled projektů):** Výpis uložených síťových topologií s možností založit novou.
2.  **`/workspace/:id` (Interaktivní plocha):** Hlavní pracovní plocha (React Flow plátno). Umožňuje drag-and-drop umisťování routerů/switchů a jejich propojování.
3.  **`/catalog` (Katalog prvků):** Seznam dostupného hardwaru se specifikacemi (počet portů, propustnost, podporované funkce).
4.  **`/analysis/:id` (Analýza projektu):** Přehled zapojení, správnosti IP konfigurace, izolovaných uzlů a katalogových parametrů zařízení. Nejde o živou telemetrii.
5.  **`/node/:nodeId` (Konfigurace uzlu - Detail):** Zobrazení s formuláři pro detailní nastavení konkrétního zařízení. Bude obsahovat klientskou validaci vstupů (např. kontrola správného formátu IPv4) pro funkce jako jsou DHCP pooly, režimy portů access/trunk s VLAN, definice VLAN u switchů nebo statické routování.
6.  **`/settings` (Globální nastavení):** Zobrazení pro export nakreslené topologie aktivního projektu, její import a přehled způsobu ukládání dat.

**3. Způsob správy stavu a dat**
*   **Globální stav (State Management):** Klientský stav bude spravován pomocí knihovny Zustand. Stav bude udržovat pole uzlů (nodes), spojů (edges) a konfigurační parametry jednotlivých síťových prvků.
*   **Perzistence dat (Storage):** Vzhledem k tomu, že backend není součástí hodnocení, bude pro ukládání projektů využito klientské úložiště `LocalStorage`. Celá topologie se bude serializovat do formátu JSON a ukládat lokálně v prohlížeči.
*   **Mockování dat:** Katalog hardwarových prvků bude načítán z lokálního JSON souboru simulujícího externí API.

**4. Použité nástroje a metody testování**
*   **Testování:** Framework Jest bude využit pro jednotkové (unit) testy logiky na straně klienta. Testována bude především kritická validace – například funkce pro ověřování správného překryvu IP rozsahů. Testy pokrývají také výpočet analýzy a import/export projektu.
*   **Optimalizace:** K profilování výkonu frontendu bude použit nástroj Lighthouse integrovaný v prohlížeči. Navíc budou využity React DevTools pro odhalení zbytečných překreslování komplexních grafů na interaktivní ploše.