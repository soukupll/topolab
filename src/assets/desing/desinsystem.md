# Topolab — design system

## Vizuální směr

**Terminál pro návrh sítí.** Rozhraní má působit technicky, přesně a klidně: černé plátno, monospaced typografie, úsporné štítky a vrstvené tmavé plochy. Oranžová označuje hlavní akci, zatímco pět síťových ikon používá samostatné teplé odstíny oranžové a žluté.

Vizuál kombinuje terminálovou strukturu s vlastním jazykem Topolabu. Nejde o doslovné převzetí cizí předlohy: značky zobrazují router, propojení, server, stanici a zabezpečení, navigace odpovídá pěti funkcím aplikace a akcenty jsou laděné pro práci se síťovou topologií.

## Barvy

Tokeny jsou CSS proměnné v `src/styles/_global.scss`; zlomy a mixiny jsou v `src/styles/_tokens.scss`.

| Název | Hodnota | Token | Použití |
|---|---|---|---|
| Void | `#000000` | `--color-void` | Základ stránky, navigace a pracovní plocha |
| Carbon | `#111111` | `--color-carbon` | Hlavní obsahové panely a boční nástroje |
| Graphite | `#191919` | `--color-graphite` | Karty projektů, uzly grafu a formulářové skupiny |
| Iron | `#202020` | `--color-iron` | Oddělovací čáry a okraje |
| Slate | `#3A3A3A` | `--color-slate` | Sekundární okraje a neaktivní ovládací prvky |
| Pewter | `#505050` | `--color-pewter` | Rezerva pro pomocné linky; v aplikaci se zatím nepoužívá |
| Steel | `#606060` | `--color-steel` | Popisky a neaktivní text |
| Ash | `#7E7E7E` | `--color-ash` | Doplňující nápověda |
| Fog | `#B4B4B4` | `--color-fog` | Sekundární text a popisy |
| Chalk | `#D9D9D9` | `--color-chalk` | Ikony a jemné světlé detaily |
| Paper | `#EEEEEE` | `--color-paper` | Hlavní text a primární ikony |
| Ember | `#DA5C2C` | `--color-ember` | Primární tlačítka a drobné zvýraznění: levá linka karet, výplň ukazatele propustnosti v analýze, uzly v minimapě editoru |
| Ember hover | `#E06A3C` | `--color-ember-hover` | Hover primárních tlačítek |

### Barvy ikon

Pět značek zařízení má vlastní barvu glyphu na neutrální tmavé ploše:

| Pozice | Hodnota | Token | Použití |
|---|---|---|---|
| 1 | `#FF664F` | `--color-icon-orange-1` | Router |
| 2 | `#FF793D` | `--color-icon-orange-2` | Propojení |
| 3 | `#FF9140` | `--color-icon-orange-3` | Server |
| 4 | `#FFAD4A` | `--color-icon-orange-4` | Pracovní stanice |
| 5 | `#FFD166` | `--color-icon-yellow` | Zabezpečení |

Barvy ikon se nepoužívají jako výplně panelů, statusových štítků ani tlačítek. Stav zařízení je označen textem `UP`/`OFF` (u `OFF` navíc tlumenější barvou Ash).

## Typografie

- **IBM Plex Mono** (`--font-ui`, `--font-display`, alias `--font-mono`): hlavní písmo aplikace, včetně navigace, nadpisů, formulářů a síťových hodnot.
- **Inter** (`--font-secondary`): pouze delší vysvětlující texty a pomocná nápověda, kde monospaced sazba zhoršuje čitelnost.
- Obě písma se načítají lokálně z balíčků aplikace; fonty nevyžadují externí požadavek. IBM Plex Mono se používá v řezech 400, 500 a 700 (`--font-weight-regular`, `--font-weight-medium`, `--font-weight-bold`), Inter pouze v řezu 400.
- Běžné ovládací prvky mají 15–16 px; malá tlačítka, filtry a popisky 12–14 px.

| Role | Velikost |
|---|---:|
| Jemný popisek | 12–14 px |
| Běžné rozhraní | 15–17 px |
| Nadpis panelu a karty | 18–21 px |
| Nadpis sekce | 22–24 px |
| Nadpis stránky | 28–32 px |
| Úvodní nadpis | 28–40 px (40 px na desktopu, 28 px na mobilu) |

Nadpisy a ovládací prvky mají být čitelné i na větší pracovní ploše. Úvodní nadpis dosahuje nejvýše 40 px a nepoužívá plakátové velikosti, které by překážely editoru.

## Rozvržení a povrchy

- Základní šířka obsahu je `1200px` (`--page-max-width`); hlavní navigace běží přes celou šířku.
- Rozhraní je výhradně tmavé. Plochy se vrství v pořadí Void → Carbon → Graphite → Iron.
- Rozestupy jsou kompaktní a nejčastěji mají 8–24 px; hlavní sekce přehledu odděluje `40px`.
- Povrchy jsou ploché. Nepoužívat přechody, dekorativní stíny ani fotografie.
- Hlavní navigace je vodorovný horní pruh s jemným spodním okrajem. Aktivní položku označuje neutrální podtržení. Nad `760px` ukazují odkazy jen ikony; popisek se rozbalí při najetí nebo zaostření klávesnicí a zůstává dostupný čtečkám.
- Hlavní hero sekce „Vaše síť. Váš plán.“ má na desktopu výšku `500px` (na mobilu se přizpůsobí obsahu) a jako pozadí používá animované ASCII video `public/assets/ascii-art.mp4` (bez zvuku, ve smyčce) s průhledností `50 %`. Video žije jen jako textura pod obsahem; horní navigace zůstává čistá a nadpis, popis a tlačítka zůstávají nad tmavým povrchem. Při `prefers-reduced-motion: reduce` se místo videa zobrazí statický obrázek `topolab-ascii-header.png`, který slouží zároveň jako poster před načtením videa.
- V editoru zůstává pracovní plocha nejtmavší (Void) s tečkovanou mřížkou v Paper s 16% krytím; panel zařízení, inspektor, minimapa a ovládací prvky plátna používají Carbon.

## Tvary

| Prvek | Zaoblení |
|---|---:|
| Navigace, karty, tlačítka, vstupy, formulářové panely | `2px` |
| Kruhové značky ikon a malé statusové body | `9999px` |
| Textové štítky kategorií | Bez výplně, bez rámečku; kompaktní monospaced text |

## Komponenty

### Navigace

- Výška přibližně `84px` (na mobilu `72px`), Void pozadí a spodní 1px čára Iron.
- Značka Topolabu je monochromatická síťová ikona a wordmark „topolab“ v IBM Plex Mono.
- Pět odkazů odpovídá funkcím aplikace (Projekty, Pracovní plocha, Katalog, Analýza, Nastavení); mají velikost `16px` a aktivní stav používá neutrální podtržení. Wordmark má 19px a CTA tlačítko „Otevřít editor“ 16px.
- Do `760px` se odkazy schovají do jednoduchého tlačítka nabídky.

### Tlačítka

- **Primární:** Ember pozadí, Void text pro dostatečný kontrast, `2px` rohy, výška přibližně `46–50px`, text 15–16px. Bez stínu a bez posunu při hoveru; hover mění pouze odstín oranžové (`--color-ember-hover`).
- **Sekundární a ghost:** průhledné pozadí, okraj Slate, Paper text, výška `46px`, text 15px; malá varianta má `40px` a text 13px.
- **Odebrání:** neutrální varianta (okraj Slate, text Fog) bez červené; význam nese text tlačítka.
- Oranžová patří k primárním akcím. Nepoužívat ji jako dekorativní text, pozadí panelů ani univerzální barvu ikon.

### Karty a obsah

- Projektové a katalogové karty používají Graphite pozadí, Iron okraje a `2px` rohy.
- Projektová karta má 2px Ember linku vlevo jako značku typu položky; stejnou linku mají vybraný řádek zařízení a poznámka v analýze.
- Vnitřní oddělení zajišťují vlasové čáry Iron, nikoli stíny.
- Čísla, adresy a názvy rozhraní zůstávají v IBM Plex Mono.

### Síťové ikony

- Pět síťových ikon se opakuje v patičce, v nápovědě na přehledu, v úvodech katalogu a nastavení a v záhlaví detailu uzlu.
- Značky jsou kruhové malé tmavé plochy (Graphite, okraj Iron); každý glyph dostane vlastní teplý oranžový/žlutý odstín z tabulky ikon.
- Ikony zařízení v katalogu, paletě editoru a uzlech (router, switch, server, koncová stanice, bezdrátové zařízení, zabezpečení) jsou neutrální (Chalk na Carbon).
- Ikony samotné jsou dekorativní; význam zařízení musí být zároveň uveden čitelným textem.

### Editor a stav

- Uzly jsou Graphite panely s 1px okrajem Slate a `2px` rohy; vybraný uzel (i uzel pod kurzorem) má okraj a 1px obrys v Paper.
- Spoje jsou Paper (2px) a animované; Ember se na spojích nepoužívá.
- Stav se zapisuje textově (`UP`, `OFF`, `Online`, `Uloženo`) a nespoléhá na barevnou tečku; stavová tečka je jen prázdný kroužek.
- Formulářové chyby zůstávají popsány textem s předponou „!“ a neutrálním okrajem (Ash), aby nebyla barva jediným nositelem informace.

### Další prvky

- **Patička:** Carbon pozadí s horní čárou Iron; heslo „MALUJTE SÍŤ. NE TABULKY.“, pět síťových ikon a text „Data zůstávají u vás“. V editoru, analýze a detailu uzlu se nezobrazuje.
- **Dialog:** Graphite panel o šířce nejvýše `450px` s Iron okrajem a `2px` rohy nad podkladem Void s 80% krytím.
- **Formuláře:** pole na Carbon s Iron okrajem; při focusu okraj a 1px obrys v Chalk.
- **Prázdné stavy:** Carbon plocha s čárkovaným Slate okrajem, ikonou a krátkou výzvou k akci.
- **Katalog:** karty zařízení s kategorií jako textovým štítkem (Steel, verzálky, bez rámečku), vyhledávací pole a filtry kategorií.

## Přístupnost a responzivita

- Zachovat viditelný klávesnicový focus v Paper (`:focus-visible`, 2px obrys); pole formulářů používají focus v Chalk.
- Tlačítka a odkazy musí mít textový popisek nebo přístupný název.
- Barevný kontrast nesmí být jediným způsobem, jak vyjádřit výběr či stav.
- Rozhraní musí fungovat od šířky `320px`; navigace, katalog, formuláře i editor se přeskupí bez horizontálního přetékání. Zlomy jsou `1020px`, `760px` a `560px`.
- Respektovat `prefers-reduced-motion`: přechody a animace se zkrátí na minimum a hero video se nahradí statickým obrázkem.
- Pohyb je střídmý: přechody trvají 140–180 ms (`--duration-fast`, `--duration-medium`, `--ease-standard`) a mění především barvu a okraj prvku.
