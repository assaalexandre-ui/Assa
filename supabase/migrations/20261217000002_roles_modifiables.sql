-- Rôles et accès modifiables depuis l'écran Administration › Rôles et accès.
-- Les droits d'écriture sur role et role_menu restent réservés à l'administration (RLS du socle).
-- Garde-fous : le rôle Administrateur garde tous ses droits, les 13 rôles d'origine ne se suppriment pas.

create or replace function role_garde() returns trigger
language plpgsql as $$
begin
  if tg_op = 'DELETE' and old.code in ('admin', 'pasteur', 'secretariat', 'conseil', 'berger', 'adnh', 'resp_gc',
      'resp_dep', 'tresorier', 'formateur', 'intercession', 'moniteur', 'membre') then
    raise exception 'Les rôles d''origine ne peuvent pas être supprimés.' using errcode = 'P0001';
  end if;
  if tg_op = 'UPDATE' and new.code is distinct from old.code then
    raise exception 'Le code d''un rôle ne change pas.' using errcode = 'P0001';
  end if;
  return coalesce(new, old);
end $$;

create trigger role_garde before update or delete on role for each row execute function role_garde();

-- Le rôle Administrateur garde l'accès en modification à tous les menus (sinon plus personne ne gère le logiciel).
-- Une suppression en cascade (rôle supprimé) n'est pas concernée : le rôle admin ne peut pas l'être.
create or replace function role_menu_garde() returns trigger
language plpgsql as $$
begin
  if (tg_op in ('UPDATE', 'DELETE') and old.role_code = 'admin')
     or (tg_op = 'UPDATE' and new.role_code = 'admin' and new.acces <> 'w') then
    raise exception 'Les droits du rôle Administrateur ne se modifient pas.' using errcode = 'P0001';
  end if;
  return coalesce(new, old);
end $$;

create trigger role_menu_garde before update or delete on role_menu for each row execute function role_menu_garde();

-- Enregistre en une fois les droits d'un ou plusieurs rôles : p_droits = {"role": {"menu": "r"|"w", ...}, ...}.
-- Un menu absent n'est plus accessible. L'Accueil reste ouvert à tous ; le rôle Administrateur est ignoré.
-- Fonction exécutée avec les droits de l'appelant : la RLS (administration en écriture) s'applique.
create or replace function enregistrer_droits(p_droits jsonb) returns void
language plpgsql set search_path = public as $$
declare r text;
begin
  if not peut('admin', 'w') then
    raise exception 'Vous n''avez pas le droit de faire cette action.' using errcode = 'P0001';
  end if;
  for r in select jsonb_object_keys(p_droits) loop
    continue when r = 'admin';
    delete from role_menu where role_code = r and menu <> 'accueil';
    insert into role_menu (role_code, menu, acces)
      select r, m.key, m.value from jsonb_each_text(p_droits -> r) m
      where m.key <> 'accueil' and m.value in ('r', 'w');
    insert into role_menu (role_code, menu, acces) values (r, 'accueil', 'r') on conflict do nothing;
  end loop;
end $$;

grant execute on function enregistrer_droits(jsonb) to authenticated;
