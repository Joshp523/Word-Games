-- Word Games: adds Pinto. Run once in Supabase (the Word Games project): SQL Editor > New query > paste > Run.
alter table wg_games drop constraint if exists wg_games_kind_check;
alter table wg_games add constraint wg_games_kind_check check (kind in ('ogle','rabble','categories','codemaster','pinto'));
