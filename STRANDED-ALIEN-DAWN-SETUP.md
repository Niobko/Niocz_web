# Stranded: Alien Dawn — lokální doplnění webu

Projekt: `C:\Users\Pknio\Documents\GitHub\Niocz_web`.
Stránka: `stranded-alien-dawn.html`. Změny nebyly commitnuty, pushnuty ani nasazeny na Netlify.

## Obsah a zapojení

- Čeština v0.1, hra V 1.23.250612, Haemimont Game Engine, Funkční, texty 100 %, UI 100 %, kontrola ve hře 95 %, ZIP 1.06 MB, vydání a aktualizace 28. 11. 2026.
- Úplný původní popis přeložený do češtiny, instalace přes install.exe, ruční Prohledávat (Browse), SmartScreen pouze pro důvěryhodný ověřený soubor, odinstalace ověřením integrity přes Steam.
- Všech šest originálních příloh z odkazované konverzace je beze změny obsahu v `assets/Stranded Alien Dawn`: `Rim_hl.jpg` jako cover; `Rim1.png` až `Rim5.png` v galerii. Odstraněna pouze přípona `(1)` z názvů souborů. Shoda s originály byla ověřena SHA-256.
- Přehled, novinky, počty 38 her, sitemap, canonical, Open Graph, Twitter a JSON-LD; vyhledávání v přehledu podle názvu bez rozlišení velikosti písmen, diakritiky a interpunkce.
- Centrální stav a záložní konfigurace, automatická i ruční kontrola Steamu, administrační správa verze a kompatibility, komentáře, hlášení chyb, hvězdičky i like/dislike, počítadlo stažení, autor, sledování, notifikace a oblíbené používají stávající společné systémy a slug `stranded-alien-dawn`.

## Steam a download

App ID **1324130**: https://store.steampowered.com/app/1324130/Stranded_Alien_Dawn/

Přímý Steam PICS i SteamCMD HTTP vrátily při kontrole 29. 11. 2026 v 00:52 SEČ veřejný Build ID **18840735**, aktualizace Steamu **2025-08-27T12:59:27.000Z**. Oba výsledky se shodují. Přiložený screenshot Rim3 zobrazuje verzi **1.23.250612**. Výchozí funkčnost překladu je převzata ze zadání autora; neproběhl nezávislý herní test instalátoru. Novější Steam build vyvolá čekání na ověření a zablokuje download do potvrzení správcem.

Download: https://github.com/Niobko/NioCZ-Cestiny/releases/download/Stranded_Alien_Dawn_NioCZ/Stranded.Alien.Dawn_NioCZ.zip

Kontrola HEAD: **HTTP 200**, `application/octet-stream`, **1 115 271 bajtů** (přibližně 1,06 MiB). Instalátor nebyl spuštěn.

## Ruční krok v Supabase před zveřejněním

1. V existujícím projektu Supabase otevřete **SQL Editor → New query**.
2. Vložte a spusťte celý soubor **SQL EDITOR/SUPABASE-STRANDED-ALIEN-DAWN.sql**. Předpokládá již používané komunitní tabulky a sloupce z `SUPABASE-ADMIN-GAME-CONFIG.sql`. Novou hru do `game_versions` vkládá až tento soubor, aby byly od začátku vyplněny i oba Steam identifikátory.
3. Závěrečné kontrolní dotazy mají vrátit jeden řádek hry (v0.1, V 1.23.250612, 1324130, 18840735) a jeden řádek počítadla. Při opakovaném spuštění se již existující administrátorské hodnoty ani počet stažení nepřepisují.
4. Skript rozšíří existující povolené hry v komentářích, hlášeních, hodnocení a počítadle. Zachová i další hry z živé databáze, které nejsou v lokálním projektu. Nemění RLS, oprávnění, RPC ani notifikační triggery. Při chybě se transakce neprovede; pokud editor ponechá transakci otevřenou, spusťte `rollback;` a zkontrolujte hlášenou chybějící tabulku či constraint. Timeout zámku lze řešit zopakováním celého skriptu v klidnějším okamžiku.
5. Poté již nespouštějte starší herní SQL whitelisty, které by novou hru opět odebraly. Základní soubory pro komentáře a hodnocení jsou doplněné; jednotlivé historické migrace zůstaly zachované.
6. Po vlastním nasazení zkontrolujte přihlášeným účtem komentář, hodnocení, hlášení chyby, sledování, oblíbené, navýšení počítadla a v administraci přítomnost hry. Aktualizace verze přes stávající administraci pak používá dosavadní notifikační mechanismus.

## Ověření

- **211/211 automatických testů** prošlo; nový test ověřuje identitu hry a assety, cílenou kontrolu Steam App ID, přechod na čekání při novém buildu, potvrzení správcem a blokování/obnovení downloadu.
- Lokální PostgreSQL test (PGlite, izolované testovací tabulky): nový slug povolen ve čtyřech tabulkách; neznámé slugy a nesouvisející neplatná data odmítnuty; staré hry a počty zachovány; RLS a policy nezměněny; cizí klíče oblíbených a sledování přijaty; notifikační trigger zachován; opakování nepřepisuje administrátorskou verzi ani počítadlo a nevytváří další oznámení; chybějící schéma ukončí transakci chybou.
- Prohlížeč: desktop 1440 px, mobil 390 a 320 px; detail bez horizontálního přetečení, funkční mobilní menu, všech šest obrázků načteno, autor s datem 28. 11. 2026, funkční download odkaz, hlášení chyby s předvolenou hrou, nepřihlášené sledování vyžaduje přihlášení.
- Vyhledávání: `stranded alien` vrátí 1/38, neznámý název 0 výsledků s vysvětlením, vymazání obnoví 38/38. Mobilní vyhledávání bez přetečení.
- Kontrola syntaxe upraveného JavaScriptu a `git diff --check` bez chyb.

## Omezení

Živá databáze nebyla změněna. Zápisy přihlášených uživatelů, skutečné doručení notifikací a běh hodinové kontroly na Netlify nelze uzavřít jako živě otestované před ručním SQL a nasazením. Jejich společný kód zůstává zachován a jeho automatické testy prošly. Statický lokální server používá pro stav hry existující JSON fallback; Netlify endpoint byl testován lokálním testovacím harnesssem. Databázový test ověřuje migraci na izolovaném schématu, nikoliv produkční databázi.
