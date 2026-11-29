-- NioCZ LOC: Stranded: Alien Dawn, vydání 28. 11. 2026.
-- Spusťte celý soubor v Supabase SQL Editoru jako poslední herní aktualizaci.
-- Vyžaduje stávající komunitní tabulky a SUPABASE-ADMIN-GAME-CONFIG.sql.
-- Zachovává původní whitelisty včetně her přidaných mimo tento checkout.
-- Nemění RLS, oprávnění, RPC ani notifikační triggery; nepřepisuje řádky.
begin;
set local lock_timeout = '5s';
set local statement_timeout = '60s';

do $migration$
declare
  target_table text;
  target_constraint text;
  old_expression text;
  slug_column smallint;
begin
  foreach target_table in array array['comments', 'bug_reports', 'game_ratings', 'download_totals'] loop
    target_constraint := target_table || '_game_slug_check';
    -- Zámek brání souběžné změně constraintu mezi načtením a nahrazením.
    execute format('lock table public.%I in access exclusive mode', target_table);
    select attnum into strict slug_column from pg_attribute
      where attrelid = format('public.%I', target_table)::regclass
        and attname = 'game_slug' and not attisdropped;
    select pg_get_expr(conbin, conrelid) into strict old_expression
      from pg_constraint
      where conrelid = format('public.%I', target_table)::regclass
        and conname = target_constraint and contype = 'c'
        and conkey = array[slug_column]::smallint[];
    -- Povolíme pouze nový slug navíc; existující podmínku zachováme celou.
    if position(quote_literal('stranded-alien-dawn') in old_expression) = 0 then
      execute format('alter table public.%I drop constraint %I', target_table, target_constraint);
      execute format('alter table public.%I add constraint %I check ((%s) or game_slug = %L) not valid',
        target_table, target_constraint, old_expression, 'stranded-alien-dawn');
      execute format('alter table public.%I validate constraint %I', target_table, target_constraint);
    end if;
  end loop;
end;
$migration$;

-- Cizí klíče oblíbených her, sledování a notifikací odkazují do game_versions.
insert into public.game_versions
  (game_slug, name, translation_version, supported_game_version, translation_updated_at, steam_app_id, verified_build_id)
values ('stranded-alien-dawn', 'Stranded: Alien Dawn', 'v0.1', 'V 1.23.250612', '2026-11-28', '1324130', '18840735')
on conflict (game_slug) do nothing;

insert into public.download_totals (game_slug, download_count)
values ('stranded-alien-dawn', 0)
on conflict (game_slug) do nothing;

commit;

-- Kontrola výsledku: přesně jeden řádek v obou výstupech.
select game_slug, name, translation_version, supported_game_version,
       translation_updated_at, steam_app_id, verified_build_id
from public.game_versions where game_slug = 'stranded-alien-dawn';
select game_slug, download_count from public.download_totals
where game_slug = 'stranded-alien-dawn';
