-- Accès réservé (23 déc. 2026) : interrupteur dans Paramètres de l'église qui ferme l'application
-- à tous les comptes sauf les administrateurs, sans toucher aux comptes.
alter table eglise add column acces_reserve boolean not null default false;

-- Toutes les règles d'accès passent par mon_eglise() : un compte non administrateur n'a plus d'église quand l'accès est réservé.
create or replace function mon_eglise() returns uuid
language sql stable security definer set search_path = public as $$
  select p.eglise_id from profil p join eglise e on e.id = p.eglise_id
  where p.id = auth.uid() and p.actif and (not e.acces_reserve or p.role_code = 'admin')
$$;

create or replace function peut(p_menu text, p_acces text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((
    select case when p_acces = 'r' then true else rm.acces = 'w' end
    from profil p join role_menu rm on rm.role_code = p.role_code and rm.menu = p_menu
    where p.id = auth.uid() and p.actif
  ), false)
  and mon_eglise() is not null
  and (coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
       or not exists (select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified'))
$$;

create or replace function ma_carte() returns table (nom text, matricule text, qr text)
language plpgsql security definer set search_path = public as $$
declare v_eglise uuid := mon_eglise(); v_tranche bigint := floor(extract(epoch from now()) / 30);
begin
  if v_eglise is null or not exists (select 1 from profil p join fidele f on f.id = p.fidele_id where p.id = auth.uid()) then return; end if;
  insert into cle_qr (eglise_id) values (v_eglise) on conflict do nothing;
  return query
    select trim(f.nom || ' ' || coalesce(f.prenoms, '')), f.matricule,
           f.matricule || '.' || v_tranche || '.' || signature_qr(v_eglise, f.matricule, v_tranche)
    from profil p join fidele f on f.id = p.fidele_id where p.id = auth.uid();
end $$;
