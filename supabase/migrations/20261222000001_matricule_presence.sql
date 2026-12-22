-- Itérations 2 et 3 (22 déc. 2026) : matricule des fidèles (carte de membre) et présences au culte par QR.

-- Matricule unique EMCV-00001, attribué à la création et rétroactivement aux fiches existantes.
create sequence fidele_matricule_seq;
alter table fidele add column matricule text unique;
update fidele f set matricule = 'EMCV-' || lpad(nextval('fidele_matricule_seq')::text, 5, '0')
from (select id from fidele order by cree_le, id) o where o.id = f.id;

create function fidele_matricule() returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    new.matricule := 'EMCV-' || lpad(nextval('fidele_matricule_seq')::text, 5, '0');
  else
    new.matricule := old.matricule; -- le matricule ne change jamais
  end if;
  return new;
end $$;
create trigger fidele_matricule before insert or update on fidele for each row execute function fidele_matricule();

-- Présence d'un fidèle à un culte (une seule fois par culte).
create table presence_culte (
  id uuid primary key default gen_random_uuid(),
  eglise_id uuid not null default mon_eglise() references eglise(id),
  date date not null,
  culte text not null check (culte in ('Culte du dimanche – 1er service', 'Culte du dimanche – 2e service', 'Culte de semaine', 'Veillée', 'Autre')),
  fidele_id uuid not null references fidele(id) on delete cascade,
  cree_le timestamptz not null default now(),
  maj_par uuid default auth.uid(),
  unique (date, culte, fidele_id)
);
create index presence_culte_fidele_idx on presence_culte(fidele_id, date desc);
alter table presence_culte enable row level security;
-- Lecture : l'équipe du culte, ou toute personne qui voit la fiche du fidèle (le berger voit ainsi ses brebis).
create policy lecture on presence_culte for select to authenticated
  using (eglise_id = mon_eglise() and (peut('culte', 'r') or exists (select 1 from fidele f where f.id = fidele_id)));
create policy suppression on presence_culte for delete to authenticated
  using (eglise_id = mon_eglise() and peut('culte', 'w'));

-- Pointage par matricule (carte scannée ou saisie). L'accueil n'a pas forcément accès au fichier des fidèles :
-- la fonction ne renvoie que le nom de la personne pointée.
create function pointer_presence(p_matricule text, p_date date, p_culte text) returns text
language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_nom text;
begin
  if not peut('culte', 'w') then raise exception 'Vous n''avez pas le droit de pointer les présences.'; end if;
  select id, trim(nom || ' ' || coalesce(prenoms, '')) into v_id, v_nom
  from fidele where eglise_id = mon_eglise() and matricule = upper(trim(p_matricule));
  if v_id is null then raise exception 'Matricule inconnu : %.', p_matricule; end if;
  insert into presence_culte (eglise_id, date, culte, fidele_id) values (mon_eglise(), p_date, p_culte, v_id);
  return v_nom;
exception when unique_violation then
  raise exception '% est déjà pointé(e) pour ce culte.', v_nom;
end $$;

-- Liste des présents d'un culte (noms seulement) pour l'écran de pointage.
create function presents_culte(p_date date, p_culte text) returns table (id uuid, nom text, matricule text, quand timestamptz)
language sql stable security definer set search_path = public as $$
  select p.id, trim(f.nom || ' ' || coalesce(f.prenoms, '')), f.matricule, p.cree_le
  from presence_culte p join fidele f on f.id = p.fidele_id
  where peut('culte', 'r') and p.eglise_id = mon_eglise() and p.date = p_date and p.culte = p_culte
  order by p.cree_le desc
$$;
revoke execute on function pointer_presence(text, date, text), presents_culte(date, text) from anon, public;
grant execute on function pointer_presence(text, date, text), presents_culte(date, text) to authenticated;
