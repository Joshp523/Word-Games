-- Word Games: a Rabble player can't move twice in a row (stops double taps and stale phones at the source).
-- The app also ignores any such move when it rebuilds the game, so old games are corrected too.
-- Run once in Supabase (the Word Games project): SQL Editor > New query > paste > Run. Safe to re-run.
create or replace function wg_rabble_turn() returns trigger
language plpgsql security definer set search_path = public as $$
declare k text; lastp uuid; n int;
begin
  if not (new.payload ? 'play' or new.payload ? 'pass' or new.payload ? 'exch') then return new; end if;
  select kind into k from wg_games where id = new.game_id;
  if k is distinct from 'rabble' then return new; end if;
  select count(*) into n from wg_game_players where game_id = new.game_id;
  if n < 2 then return new; end if;
  select player into lastp from wg_moves
   where game_id = new.game_id and (payload ? 'play' or payload ? 'pass' or payload ? 'exch')
   order by id desc limit 1;
  if lastp = new.player then raise exception 'It isn’t your turn yet.'; end if;
  return new;
end $$;
drop trigger if exists wg_rabble_turn on wg_moves;
create trigger wg_rabble_turn before insert on wg_moves for each row execute function wg_rabble_turn();
