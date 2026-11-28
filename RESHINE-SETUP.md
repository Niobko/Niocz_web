# Reshine — lokální doplnění 28. 11. 2026

Projekt: `C:\Users\Pknio\Documents\GitHub\Niocz_web`  
Detail: `reshine.html`  
Slug: `reshine`  
Canonical: `https://nioczloc.com/reshine.html`

## Steam a výchozí kompatibilita

Steam App ID **4253570** bylo ověřeno na [oficiální stránce hry](https://store.steampowered.com/app/4253570/Reshine/). Veřejný build **26976401** a čas jeho aktualizace **2026-11-27T15:16:06.000Z** byly načteny přes stávající HTTP provider i přímo ze Steam PICS. Přímé ověření proběhlo 28. 11. 2026 ve 13:56:54 UTC (14:56:54 Bratislava).

Podporovaná verze zůstává přesně **B 26976401**. Ověřená shoda veřejného buildu s touto autorem dodanou verzí a jeho označení **Funkční** jsou podkladem výchozího `verifiedBuildId: 26976401`. Nejde o nezávislé otestování češtiny ve hře. Číslo nebylo odhadnuto ani převzato z verze bez ověření.

Aktuální i ověřený build jsou v lokálním JSON a vloženém fallbacku stejné. Při zjištění novějšího buildu společná logika přepne stav na „Čeká na ověření“ a pozastaví stahování. Automatická hodinová kontrola, ruční kontrola a cache používají stávající registr; serverové funkce není nutné měnit. Administrátor následně potvrdí kompatibilitu standardním ovládáním webu.

## Jeden ruční krok před vlastním nasazením

V Supabase projektu používaném tímto webem otevřete SQL Editor a spusťte celý soubor **`SQL EDITOR/SUPABASE-RESHINE.sql`**. Produkční databáze nebyla touto úpravou změněna. Skript předpokládá stávající tabulky webu a sloupce administrace z `SUPABASE-ADMIN-GAME-CONFIG.sql`.

Skript v jedné transakci rozšíří povolené slugy tabulek `comments`, `bug_reports`, `game_ratings` a `download_totals`, zaregistruje Reshine v `game_versions` a založí počítadlo. Cizí klíče sledování a oblíbených tím získají platný cíl. Zachovává existující RLS, oprávnění, RPC a notifikační triggery. Při opakování nepřepíše již uložené verze ani počty stažení. Starší instalační SQL jednotlivých her znovu nespouštějte.

Ověření po spuštění:

```sql
select game_slug, name, translation_version, supported_game_version,
       translation_updated_at, steam_app_id, verified_build_id
from public.game_versions where game_slug = 'reshine';

select game_slug, download_count
from public.download_totals where game_slug = 'reshine';

select conrelid::regclass as tabulka, conname, pg_get_constraintdef(oid)
from pg_constraint
where conname in ('comments_game_slug_check', 'bug_reports_game_slug_check',
                  'game_ratings_game_slug_check', 'download_totals_game_slug_check');
```

U nové registrace očekávejte `reshine`, `Reshine`, `v0.1`, `B 26976401`, `2026-11-28`, `4253570`, `26976401` a počítadlo `0`. Všechny čtyři whitelisty mají obsahovat `reshine`.

Po vlastním nasazení ověřte pod přihlášeným účtem komentář, hvězdičky i reakce, sledování, oblíbené a administraci. Testovací příspěvky do produkce nebyly odesílány. Ruční tlačítko kontroly Steamu vyžaduje Netlify funkci; obyčejný lokální statický server ji neposkytuje. Samotné oba Steam providery byly ověřeny přímo a HTTP handler automatickými testy.

## Zapojení a vzhled

Detail vychází z aktuálního Cooking Simulator 2; porovnány byly také PowerWash Simulator 2 a ReStory. Používá stejné styly, fonty, navigaci a společné skripty. Globální CSS ani společná logika funkcí se neměnily. Doplněny byly pouze záznamy hry, obsah a související seznamy.

Reshine je v přehledu překladů, první v novinkách, v sitemap a v profilovém katalogu. Počty her na homepage jsou 37. Je napojeno na komentáře, reporty s předvýběrem hry, hodnocení, autora a jeho datum aktualizace, download counter, oblíbené, sledování, upozornění a administraci verzí. Samostatný changelog/recent-modification registr není součástí této architektury; novinky, data vydání a události verzí využívají dosavadní systém.

Šest původních obrázků z pracovní plochy je beze změny obsahu v `assets/Reshine/`. `Reshine_hl.jpg` je na kartách, v hero i v galerii. Galerie obsahuje všech šest obrázků; na detailu je tedy sedm obrazových elementů včetně opakovaného coveru.

## Ověření

- 208/208 automatických testů: `node --test --experimental-test-isolation=none tests/*.test.mjs`. Režim bez izolace byl použit, protože prostředí blokovalo vytváření testovacích podprocesů (`spawn EPERM`). Před změnami prošlo 205/205 testů.
- Nové testy ověřují registraci Reshine, propojení assetů/SEO, ruční Steam refresh, zachování ostatních her, přechod na neověřený build a povolení stahování pouze při načteném funkčním stavu.
- SQL spuštěno v izolovaném PostgreSQL/PGlite nad reprezentativními tabulkami a předchozí migrací. Všechny čtyři tabulky přijmou 37 platných slugů a odmítnou neznámý slug. Opakované spuštění zachová počítadla, verze, starou hru i RLS. Toto není test proti produkční databázi.
- Prohlížeč: desktop a šířky 320/375/430 px bez horizontálního přetečení. Zkontrolovány galerie, načtení všech obrázků, dlouhá odinstalační cesta, karta a odkaz na detail, informace autora, Steam panel a předvýběr Reshine v reportu.
- SHA-256 všech šesti kopií odpovídá originálům.
- Download URL přesně podle zadání: HTTP 200, 139642 bajtů; instalátor nebyl spuštěn.
- Kontrola syntaxe `script.js` a `user-system.js`, XML sitemap (43 URL) a `git diff --check` prošla.

## Přesný seznam souborů

Nové (10):

1. `reshine.html`
2. `assets/Reshine/Reshine_hl.jpg`
3. `assets/Reshine/Reshine_1.png`
4. `assets/Reshine/Reshine_2.png`
5. `assets/Reshine/Reshine_3.png`
6. `assets/Reshine/Reshine_4.png`
7. `assets/Reshine/Reshine_5.png`
8. `SQL EDITOR/SUPABASE-RESHINE.sql`
9. `tests/reshine.test.mjs`
10. `RESHINE-SETUP.md`

Upravené (12):

1. `index.html`
2. `preklady.html`
3. `sitemap.xml`
4. `script.js`
5. `user-system.js`
6. `data/game-status.json`
7. `SQL EDITOR/SUPABASE-COMMENTS-SLUGS.sql`
8. `SQL EDITOR/SUPABASE-GAME-RATINGS.sql`
9. `SQL EDITOR/SUPABASE-USER-SYSTEM.sql`
10. `tests/game-status.test.mjs`
11. `tests/e-shop-tycoon.test.mjs`
12. `tests/scrap-mechanic.test.mjs`

Tři existující testy byly aktualizovány pouze kvůli změně počtu her z 36 na 37. `bug-reports.html`, profily a serverové funkce čerpají z registrů, proto nevyžadovaly změnu. Změny zůstaly necommitnuté v lokálním projektu. Nebyl proveden git push ani Netlify deploy.
