-- Spustit ručně v Supabase SQL Editoru.
-- Nový constraint se nejdříve přidá a ověří. Původní constraint zůstává
-- aktivní až do úspěšného ověření nového whitelistu.

begin;

alter table public.comments
  drop constraint if exists comments_game_slug_check_v2;

alter table public.comments
  add constraint comments_game_slug_check_v2
  check (
    game_slug in (
      'soulstone-survivors',
      'stranded-alien-dawn',
      'reshine',
      'cooking-simulator-2',
    'inzoi',
      'alchemy-factory',
      'arms-of-god',
      'astroneer',
      'ready-or-not',
      'shapez-2',
      'prince-of-persia-the-lost-crown',
      'bombanana',
      'breathedge-2',
      'hearth-and-hamlet',
      'kingdom-rush-vengeance',
      'kynseed',
      'powerwash-simulator-2',
      'bookshop-simulator',
      'catmailco',
      'cloverpit',
      'e-shop-tycoon',
      'factory-planner',
      'leafy-corner',
      'no-mans-sky',
      'scrap-mechanic',
      'parcel-simulator',
      'restory',
      'sleeping-dogs',
      'streamer-life-simulator-2',
      'the-spell-brigade',
      'the-universim',
      'timberborn',
      'vacation-cafe-simulator',
      'warhounds',
      'wanderburg',
      'tcg-card-shop-simulator',
      'kingdoms-and-castles',
      'yet-another-zombie-survivors',
      'youtubers-life-2'
    )
  ) not valid;

alter table public.comments
  validate constraint comments_game_slug_check_v2;

alter table public.comments
  drop constraint if exists comments_game_slug_check;

alter table public.comments
  rename constraint comments_game_slug_check_v2
  to comments_game_slug_check;

commit;
