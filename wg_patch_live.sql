-- Word Games: live updates for back-and-forth play (Pinto especially).
-- Lets the app hear about new moves the instant they happen instead of checking every few seconds.
-- Safe to run more than once. Who can see which moves is unchanged: the same privacy rules still apply.
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='wg_moves') then
    alter publication supabase_realtime add table public.wg_moves;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='wg_games') then
    alter publication supabase_realtime add table public.wg_games;
  end if;
end $$;
