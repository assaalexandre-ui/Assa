-- Règle des quatre yeux renforcée (audit du 16 déc.) :
-- 1. l'auteur d'un encaissement ou d'une dépense est toujours la personne connectée ;
-- 2. un encaissement validé, une dépense validée, payée ou refusée ne se modifie plus
--    et ne se supprime plus (seul passage permis : dépense Validée → Payée).

create or replace function controle_quatre_yeux() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  verrouille boolean;
begin
  if auth.uid() is null then
    return coalesce(new, old);     -- éditeur SQL (administration de la base)
  end if;
  if tg_op = 'INSERT' then
    new.cree_par := auth.uid();
    if tg_table_name = 'don' and new.statut <> 'Saisi' then
      perform refuser('Un encaissement est d''abord saisi, puis validé par une autre personne.');
    end if;
    if tg_table_name = 'depense' then
      new.valide_par := null;
      if new.statut <> 'Demandée' then
        perform refuser('Une dépense est d''abord demandée, puis validée par une autre personne.');
      end if;
    end if;
    return new;
  end if;

  verrouille := (tg_table_name = 'don' and old.statut = 'Validé')
             or (tg_table_name = 'depense' and old.statut <> 'Demandée');

  if tg_op = 'DELETE' then
    if verrouille then
      perform refuser('Une opération validée ne peut plus être supprimée.');
    end if;
    return old;
  end if;

  -- UPDATE
  new.cree_par := old.cree_par;
  if tg_table_name = 'depense' then
    new.valide_par := old.valide_par;
  end if;
  if verrouille then
    if (to_jsonb(new) - 'statut' - 'maj_le' - 'maj_par') <> (to_jsonb(old) - 'statut' - 'maj_le' - 'maj_par')
       or (new.statut <> old.statut and not (tg_table_name = 'depense' and old.statut = 'Validée' and new.statut = 'Payée')) then
      perform refuser('Une opération validée ne peut plus être modifiée.');
    end if;
    return new;
  end if;
  if tg_table_name = 'don' then
    if new.statut = 'Validé' and old.cree_par = auth.uid() then
      perform refuser('La validation doit être faite par une autre personne que celle qui a saisi l''encaissement.');
    end if;
  elsif new.statut <> old.statut and new.statut in ('Validée', 'Payée', 'Refusée') then
    if old.cree_par = auth.uid() then
      perform refuser('La personne qui a saisi la dépense ne peut pas la valider ni la refuser.');
    end if;
    new.valide_par := auth.uid();
  end if;
  return new;
end $$;

drop trigger don_quatre_yeux on don;
drop trigger depense_quatre_yeux on depense;
create trigger don_quatre_yeux before insert or update or delete on don for each row execute function controle_quatre_yeux();
create trigger depense_quatre_yeux before insert or update or delete on depense for each row execute function controle_quatre_yeux();
