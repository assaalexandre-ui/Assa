-- Itération 4 (22 déc. 2026) : double authentification (code à 6 chiffres d'une application).
-- Dès qu'une personne a activé la double authentification, la base lui refuse tout droit
-- tant que sa session n'a pas été confirmée par le code (niveau aal2 dans le jeton).
create or replace function peut(p_menu text, p_acces text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((
    select case when p_acces = 'r' then true else rm.acces = 'w' end
    from profil p join role_menu rm on rm.role_code = p.role_code and rm.menu = p_menu
    where p.id = auth.uid() and p.actif
  ), false)
  and (coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
       or not exists (select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified'))
$$;

-- Pour l'administration : qui a activé la double authentification (sans aucun secret).
create function comptes_double_auth() returns setof uuid
language sql stable security definer set search_path = public as $$
  select distinct f.user_id from auth.mfa_factors f where f.status = 'verified' and peut('admin', 'r')
$$;
revoke execute on function comptes_double_auth() from anon, public;
grant execute on function comptes_double_auth() to authenticated;
