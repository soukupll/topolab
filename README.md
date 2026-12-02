# Topolab — návrhář síťových topologií

Frontendová SPA pro návrh síťových topologií. Umožňuje skládat zařízení na pracovní plochu, propojovat je, upravovat síťovou konfiguraci a ukládat projekty lokálně v prohlížeči.

## Spuštění

Požadavky: Node.js 20.19+ nebo 22.12+ (požadavek Vite 8) a npm.

```bash
npm install
npm run dev
```

Ostatní užitečné příkazy:

```bash
npm test       # jednotkové testy (validace, analýza, import/export)
npm run lint   # Oxlint
npm run build  # typová kontrola a produkční sestavení
npm run preview
```

## Funkce

- Šest routovaných pohledů: přehled projektů, pracovní plocha, katalog zařízení, analýza projektu, konfigurace uzlu a nastavení; neznámé adresy zachytí stránka 404.
- Editor založený na React Flow: přidávání zařízení kliknutím nebo přetažením z katalogu, jejich přesouvání, propojování a odebírání a panel vlastností vybraného uzlu.
- Katalog (6 zařízení) s vyhledáváním a filtrem kategorií, načítaný přes `fetch` z `public/data/devices.json`; jde o lokální mock API bez backendu.
- Formuláře pro hostname, IPv4 rozhraní (režim access/trunk, VLAN ID), VLAN u switchů, DHCP pooly a statické trasy.
- Klientská validace hostname, IPv4 adres, masek podsítě, VLAN ID, DHCP poolů a překrývajících se podsítí na rozhraních; neplatnou konfiguraci nelze uložit.
- Stav spravuje Zustand, projekty se ukládají do LocalStorage; při prvním spuštění vznikne ukázkový projekt „Kancelářská síť“.
- Import a export aktivního projektu jako verzovaný JSON soubor; import ověřuje verzi i strukturu.
- Analýza projektu odvozená z topologie: pokrytí konfigurace, izolované uzly a katalogová propustnost zařízení.
- Vizuální styl vychází z terminálového rozhraní: lokálně načítaný IBM Plex Mono, černé vrstvené plochy, oranžové akce a pět různě zbarvených oranžovo-žlutých ikon. Hero sekce přehledu používá animované ASCII video (při `prefers-reduced-motion` statický obrázek).

## Struktura

```text
src/
  components/       společné rozhraní a vlastní uzel React Flow
  features/         přehled, katalog, editor, analýza, konfigurace a nastavení
  services/         načítání katalogu a validace importu/exportu
  store/            globální stav projektů a lokální persistence
  styles/           SCSS styly rozdělené podle částí aplikace
  types/            typy topologie a konfigurace
  utils/            generování identifikátorů
  assets/desing/    design system (desinsystem.md)
public/
  data/             mock katalog zařízení
  assets/           ASCII video a statický obrázek hero sekce
docs/               technická dokumentace
```

Podrobnosti o architektuře a datech jsou v [technické dokumentaci PDF](docs/technicka-dokumentace.pdf), jejím [Markdown zdroji](docs/technicka-dokumentace.md), [design systému](src/assets/desing/desinsystem.md) a v původním návrhu `doc.md`.

## Rozsah

Aplikace je čistě frontendová. Neodesílá data na server a nesimuluje běh paketů ani skutečný provoz sítě. Importované JSON soubory se před uložením kontrolují; LocalStorage ale není náhradou za zálohování, proto lze projekty exportovat.
