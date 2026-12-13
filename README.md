# Topolab — návrhář síťových topologií

Topolab je frontendová SPA pro vizuální návrh síťových topologií. Umožňuje vytvářet projekty, přidávat a propojovat síťová zařízení, upravovat jejich konfiguraci a zobrazit základní analýzu návrhu. Projekty se ukládají lokálně v prohlížeči; aplikace nemá backend ani nesimuluje skutečný síťový provoz.

## Spuštění

Požadavky: Node.js 20.19+ nebo 22.12+ a npm.

```bash
npm install
npm run dev
```

## Kontrola projektu

```bash
npm test       # jednotkové testy
npm run lint   # Oxlint
npm run build  # kontrola TypeScriptu a produkční sestavení
```

## Technická dokumentace

- [Technická dokumentace (PDF)](docs/technicka-dokumentace.pdf)
- [Markdown zdroj dokumentace](docs/technicka-dokumentace.md)
